# 読み取り専用の共有リンク

キャラクターを **URL だけで** 他人に見せる仕組み。サーバーにも DB にも何も保存しない
ので、「アカウントなし・サーバー側にユーザー状態を持たない」という本プロジェクトの
非目標（`CONTRIBUTING.md`）を崩さずに共有できる。

```
https://<host>/share?lang=en#c=<base64url(deflate-raw(JSON))>
```

`lang` は発行時の表示言語（`en` または `ja`）。従来の `/share#c=…` も利用できる。

## なぜフラグメントなのか

`#` 以降は **ブラウザがサーバーに送らない**。つまり

- バックエンド・リバースプロキシ・アクセスログのどこにもキャラクターは残らない
- Referer ヘッダにも乗らない
- 永続ボリュームもクリーンアップのバッチも不要

`?c=`（クエリ）にすると全部がログに残るので、必ずフラグメントを使うこと。

## 送る側

`lib/character/share.ts`

| 関数 | 役割 |
| --- | --- |
| `toSharePayload(ch)` | `derived` / `id` / `portrait` を落とす |
| `encodeShare(ch)` | `{v, s}` を JSON → `deflate-raw` → base64url |
| `buildShareUrl(ch, href, locale)` | 同一オリジンの `/share?lang=en#c=…` を組み立てる |

`derived` はバックエンドが再計算するので送らない（エンジンが更新されても古いリンクが
正しく開ける）。`id` は受け側で振り直す（ロースターの既存キャラと衝突させない）。
`portrait` は 3MB 画像 → base64 約 4MB で、圧縮も効かず URL に乗らないため除外。

圧縮は `CompressionStream("deflate-raw")` — ブラウザ標準で、依存パッケージは増えない。
非対応ブラウザでは `shareSupported()` が `false` を返し、明示的なエラーになる。

UI はツールバーの「共有リンク」ボタン（`useCharacterEditor.copyShareLink`）。
URL が `SHARE_URL_WARN`（8,000 文字）を超えたときはコピーした上で警告を出す
— チャットやメールで途中改行・切断されることがあるため。

## 受け取る側

`app/share/page.tsx`（静的ルート。サーバーは `/share` を返すだけ）

1. `readShareValue(location.hash)` → `decodeShare(value)`
2. ペイロードを `POST /api/characters/import` に投げて `derived` を得る
   （`api.preview` — **ローカルロースターには書かない**）
3. `CharacterSheet` を描画。エディタは一切出さない＝構造的に読み取り専用

「自分のロースターに取り込む」を押すと `api.import` で新しい `id` を発行して
IndexedDB に保存し、`lastCharacterId` を立てて `/` に遷移する。

## 受け取ったデータの扱い

共有リンクの中身は **第三者が作れる入力** なので、多段で絞っている。

| 層 | 防いでいるもの |
| --- | --- |
| `/^[A-Za-z0-9_-]+$/` | base64url 以外の文字 |
| `MAX_SHARE_BYTES`（4MB）で展開を打ち切り | 解凍爆弾（短い URL → 巨大 JSON） |
| エンベロープの型チェック（`{v, s}`、`s` はオブジェクト） | 配列・プリミティブ・null |
| `v !== SHARE_VERSION` を拒否 | 将来形式を古いページが誤読すること |
| `derived` / `id` を再度剥がす | 手書きリンクによる差し込み |
| バックエンドの Pydantic `CharacterState`（コレクション長上限つき） | 本命の検証 |

シートはテキストしか描画せず、`portrait` は共有されないので `data:` URL の
差し込み経路もない。

## クローラ避け

URL そのものがキャラクターなので、`app/share/layout.tsx` で
`robots: { index: false, follow: false, nocache: true }` を宣言している。
フラグメントはサーバーに届かないが、公開ページに貼られたリンクをクローラが
たどれば **URL 自体**（＝ビルド）がインデックスに載りうるため。

`robots.txt` では `/share` を拒否しない。クローラが `noindex` を読むには
ページの取得が必要で、クロールを拒否すると URL だけが検索結果に残りうる。
サイトマップにはトップページ `/` だけを載せ、共有ページは含めない。
共有ページの canonical はフラグメントを含まない `/share` とする。
これらは検索掲載を制御する指定であり、共有リンクのアクセス制限ではない。

## エラー文言とロケール

`share.ts` は文章ではなく **コード**（`ShareError` の `corrupt` / `future` /
`too-large` / `unsupported` / `empty`）を throw する。共有リンクは
「相手のロケールで開かれる唯一の画面」なので、表示側（`app/share/page.tsx`、
`useCharacterEditor`）が `shareErrorMessage(e, ui, fallback)` で
`SHARE_ERROR_KEYS` を引いて文字列にする。

新しいコードを足したら `SHARE_ERROR_KEYS` と `locales/ja.ts`・`locales/en.ts` の**両方**に
キーを追加すること（`share.test.ts` が両方の存在を検査している。app chrome の
他のキーと違い、ここは `en` の ja フォールバックに頼らない）。

なお共有リンクのコピー成功時に出る「リンクが長い」「ポートレートは含まれない」は
**エラーではない**ので、赤い `.errors` ではなく `notice`（`.notice`）に出す。

## 形式を変えるとき

`SHARE_VERSION` を上げる。古いリンクを生かすなら `decodeShare` にバージョン別の
変換を足す（`local-store.ts` の `migrate()` と同じ考え方）。上げないまま
ペイロードの意味を変えると、古いリンクが黙って壊れる。

## 対象外

- 編集可能な共有 / 同時編集（サーバー状態が必要。非目標）
- 短縮 URL（保存が必要になる。長さが問題ならファイル共有か `.chum5` 書き出しで）
- ポートレート（上記のとおりサイズで断念）
