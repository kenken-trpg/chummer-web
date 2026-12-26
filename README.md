_[English version / 英語版はこちら](README.en.md) · [English player guide](https://kenken-trpg.github.io/chummer-web/en/)_

# Chummer Web

非公式の シャドウラン 5th Edition キャラクター作成 Web アプリです。Catalyst Game Labs / The Topps Company とは無関係です。

ゲームデータと基礎翻訳は [chummer5a/chummer5a](https://github.com/chummer5a/chummer5a)（GPL-3.0）の `Chummer/data` と `Chummer/lang` を使います。このプロジェクトも GPL-3.0 です。日本語用語オーバーレイ（`backend/data/ja_overrides/`）は SR5 用語集に照らした手訳を主とし、一部の固有名は chumJA（Chummer の SR4 期日本語訳）由来、用語の裏取りに [shadowrun5eja](https://github.com/MiyabiRouga/shadowrun5eja)（Foundry VTT SR5e 日本語化）を参照しています。出典の詳細は [`NOTICE.txt`](NOTICE.txt) を参照してください。

キャラクターデータは**ブラウザ内（IndexedDB）に保存**されます。サーバーは計算と `.chum5` 変換をするだけで、キャラを保存しません。バックアップは JSON / `.chum5` で書き出してください。

## 言語について

[英語](https://chummer-web.millionskenken.org/?lang=en) ・ [日本語](https://chummer-web.millionskenken.org/?lang=ja) ・ [自動選択](https://chummer-web.millionskenken.org/)

表示言語は URL の `lang`（`en` または `ja`）、保存済みの手動選択、ブラウザの第一言語の順に決まります。第一言語が `ja` または `ja-*` なら日本語、それ以外や判定できない場合は英語です。従来は指定も保存設定もない場合、一律で日本語でした。

リンクを開くだけでは保存設定は変わりません。手動で切り替えると設定と現在の URL が更新されます。新しい閲覧専用の共有リンクには、発行時の表示言語が含まれます。

UI は日本語と英語を切り替えられます（上部のセレクタ）。**基準ロケールは日本語**で、
完全なのはこちらです。

英語ではアプリ側の文言（タブ、ボタン、パネル、シート・印刷レイアウト、作成チェックの
指摘文）が英語になり、カタログ項目は Chummer のデータファイル本来の英語名で出ます。
ルールエンジンの指摘文はキーとパラメータで返ってくるので、文言はフロントの辞書にあり、
言語切替に追従します。

ココフォリアとユドナリウム（`.zip`）の書き出しも言語切替に追従します。ただし**既定は日本語**です
（どちらも日本語の VTT で、コマは日本語卓の部屋に貼られるため）。ダイスコマンド自体は
BCDice の記法なので、どちらの言語でもそのままです。

詳細は [`docs/i18n.md`](docs/i18n.md) を参照してください。

## 使い方（Docker）

必要なのは Docker（Docker Desktop など）だけです。

```bash
git clone https://github.com/kenken-trpg/chummer-web.git
cd chummer-web
cp .env.example .env
make up
```

3 行目は任意です（ポートや制限を変えたいときだけ）。起動したら **http://localhost:8080/** を
開きます。**コマンド行に `#` のコメントを付けていないのは意図的です** — 端末によっては
ブロックを貼り付けたときに改行が 1 つ落ちて次の行がコメントの中に入り、その 1 行が
黙って実行されないことがあります。

`make up` はこのチェックアウトからイメージをビルドして起動します。初回は数分かかりますが、2回目以降は
レイヤキャッシュが効くので数秒です。`make` が無い環境では `docker compose up -d` でも同じです。

毎回ビルドするのは、`compose.yaml` とイメージがずれないようにするためです。ここを「手元にイメージが
あれば使う」にしていたところ、古いイメージがそのまま使われ、コンテナが `caddy: EPERM` で起動しなく
なる事故がありました（コンテナの権限剥奪と、それに対応する Dockerfile 側の変更はセットで入っています）。

| コマンド      | 内容                                     |
| ------------- | ---------------------------------------- |
| `make up`     | 起動（`http://localhost:8080`）          |
| `make down`   | 停止                                     |
| `make logs`   | ログ追尾                                 |
| `make update` | `git pull` ＋ 再ビルド ＋ 再起動         |
| `make doctor` | 起動前チェック（Docker / ポート空き 等） |

Chummer のゲームデータはイメージのビルド時に取得して同梱されます（実行時のネットワーク不要、特定コミットに固定）。

### Windows で動かす

Docker Desktop（WSL2 バックエンド）を入れれば、そのまま動きます。PowerShell から:

```powershell
git clone https://github.com/kenken-trpg/chummer-web.git
cd chummer-web
Copy-Item .env.example .env
docker compose up -d
```

3 行目は任意です。起動したら **http://localhost:8080/** を開きます。

ブロックごと貼り付けて動かないときは 1 行ずつ実行してください。PowerShell のコンソールは
貼り付けたテキストの改行を取りこぼすことがあり、そうなると直前の行の続きとして解釈されます
（だからこの 4 行には `#` のコメントを付けていません — コメント行に飲み込まれた
`docker compose up -d` は、エラーも出さずに実行されません）。

なお **`docker compose logs` には `http://127.0.0.1:3000` という行が出ますが、そこは開けません。**
コンテナの中で Next が名乗っている番号で、外に公開されているのは Caddy の 8080 だけです。
起動が完了すると最後に `ready → http://localhost:8080/` と出るので、それが開く先です。

`make` は Windows に無いので、上表のターゲットは直接叩いてください
（`docker compose down` / `logs -f` / `up -d --build`）。`make doctor` に相当するものはありません。

**clone 前に一度だけ**、改行コードの自動変換を切っておいてください:

```powershell
git config --global core.autocrlf input
```

このリポジトリには `.gitattributes` があるので新しい Git なら不要ですが、既に CRLF で
clone 済みのチェックアウトは直りません。その場合は `git rm --cached -r . && git reset --hard`
で入れ直します。CRLF のままだとビルド中に走るシェルスクリプトの shebang が壊れ、
イメージのビルドが失敗します。

Docker なしの開発環境（次節）は `bash` を前提にしているので、Windows では
**WSL** の中で作業するのが一番素直です。Git Bash でもシェルは手に入りますが、
Git for Windows に `make` は同梱されていないため、各ターゲットは `Makefile` の
1行コマンドを直接叩く形になります（venv が `Scripts/` にある Windows のレイアウトは
`make` と `playwright.config.ts` が見分けます）。

## Web に公開する（localhost ＋ Cloudflare Tunnel）

自宅の PC やサーバーで動かしたまま、ポートを開けずにインターネットへ公開する手順です。
`cloudflared` が外向きの 443 だけでつなぐので、ルーターの設定は要りません。

### 1. localhost で起動する

上の「使い方（Docker）」のとおり起動し、http://localhost:8080 で開けることを確かめます。
`compose.yaml` はポートを `127.0.0.1` だけに公開しているので、LAN からは直接届きません（トンネル経由だけ）。

公開するときは、ローカル向けに緩めてある制限を元に戻しておきます。`.env` に：

```bash
RATE_LIMIT=120/minute
IMPORT_RATE_LIMIT=20/minute
# URL 取り込みは外へ出る唯一の経路なので別枠（1 人あたり／全体）
SHEET_URL_RATE_LIMIT=5/minute
SHEET_URL_TOTAL_RATE_LIMIT=60/minute
# Cloudflare の後ろなら TRUST_CLOUDFLARE_IP=1（cf-connecting-ip を使う）
# 自前のプロキシの後ろなら TRUSTED_PROXY_HOPS を 1 か 2 に
```

書き換えたら `make up` をもう一度実行すると反映されます。

### 2. cloudflared を入れる

```bash
brew install cloudflared            # macOS
# Linux / Windows: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
cloudflared --version
```

### 3a. お試し：一時 URL で公開（アカウント不要）

```bash
cloudflared tunnel --url http://localhost:8080
```

表示される `https://<ランダム>.trycloudflare.com` がそのまま公開 URL です。Ctrl-C で止まり、
起動のたびに URL が変わります。卓の当日だけ共有する、といった用途向けです。

### 3b. 常設：自分のドメインで公開（Cloudflare アカウント＋ドメインが必要）

ドメインを Cloudflare の DNS で管理している前提です。以下 `chummer.example.com` を自分のホスト名に置き換えます。

```bash
cloudflared tunnel login                                   # ブラウザで認証 → ~/.cloudflared/cert.pem
cloudflared tunnel create chummer                          # トンネル ID と ~/.cloudflared/<ID>.json ができる
cloudflared tunnel route dns chummer chummer.example.com   # DNS に CNAME を作る
```

`~/.cloudflared/config.yml` を作ります（`<ID>` と `<ユーザー名>` は置き換え）：

```yaml
tunnel: <ID>
credentials-file: /Users/<ユーザー名>/.cloudflared/<ID>.json # Linux なら /home/<ユーザー名>/...
ingress:
  - hostname: chummer.example.com
    service: http://localhost:8080
  - service: http_status:404
```

```bash
cloudflared tunnel run chummer      # 前面で起動 → https://chummer.example.com
```

動いたら、OS 起動時に自動で立ち上がるようにします：

```bash
sudo cloudflared service install    # config.yml を読んでサービス登録（macOS: launchd / Linux: systemd）
```

Linux の systemd 版は `/etc/cloudflared/config.yml` を読むので、`config.yml` と `<ID>.json` をそこへコピーし、
`credentials-file` のパスも合わせてください。アプリ側は `restart: unless-stopped` なので、Docker が起動すれば一緒に上がります。

### 4. 確認と後片付け

- `https://chummer.example.com/api/health` が `{"ok":true}` を返せば疎通しています。
- 身内だけで使うなら、Cloudflare ダッシュボードの **Zero Trust → Access** でそのホスト名にログイン（メール認証など）を掛けるのがおすすめです。匿名アクセスがなくなります。
- 止めるとき：`cloudflared` を Ctrl-C（サービス化したなら `sudo cloudflared service uninstall`）、アプリは `make down`。
  トンネル自体を消すなら `cloudflared tunnel delete chummer` と、DNS の CNAME を削除します。

キャラクターはブラウザ側に保存されるので、公開してもサーバーにキャラは残りません。
環境変数や他のデプロイ先は [`docs/deploy.md`](docs/deploy.md) を参照してください。

## 使い方（Docker なし・開発向け）

Python 3.11+ と Node 22.12+ が必要です（CI と Docker は 24 系。Windows は Docker を推奨）。

```bash
make setup       # backend venv ＋ npm install
make data        # Chummer ゲームデータ取得（backend/vendor/、git 管理外）
make dev         # API(:8000) と Next dev サーバ(:3000) を同時起動。Ctrl-C で両方停止
```

ブラウザで http://localhost:3000 を開きます。`make` が無ければ各ターゲットは `Makefile` の1行コマンドです。

## `.chum5` の取り込み

Chummer5a の `.chum5` / `.chum5lz` セーブを取り込めます（best-effort。カタログで解決
できないアイテムはスキップし、読込時に一覧表示）。`.chum5lz` が展開できない場合は
Chummer で非圧縮 `.chum5` に保存し直してください。

## VTT への書き出し

ココフォリアとユドナリウムに、キャラをコマとして持ち出せます。どちらもダイスコマンドは
BCDice の `ShadowRun5` 記法です。

- **ココフォリア**: クリップボードへコピー。部屋に貼ると駒になります。テストはすべて
  確定した数値で並びます。
- **ユドナリウム**: `.zip` で書き出します。盤面にドロップしても「ZIP読込」からでも
  読めます（xml 単体はドロップでしか読めないので zip にしています）。立ち絵があれば
  同梱され、そのままコマの絵になります。
  チャットパレットは**変数方式との併用**で、能力値・武器・魔法・マトリックスは
  `//敏捷力=5` と定義して `{敏捷力}` で読むので、卓で修正値をいじれます。技能一覧と
  その他のテストは確定値です。
- **お供のコマ**: 束縛した精霊・登録したスプライト・ヴィークル・ドローンを、1 体 1 コマで
  書き出します。種類ごとに別の `.zip` です。
  ヴィークルとドローンのコマは、SR5 の 3 通りの操り方（自分で操る／遠隔操作・ジャンプイン／
  自律）をそれぞれ別のセクションに持ち、搭載武器があればその 3 通りの攻撃も出ます。
  操縦技能は変数ひとつにまとめ、修得している中で最も高いものを初期値にしています
  （どのドローンにどの操縦技能が要るかはデータに無いため。ほかの操縦技能も定義して
  あるので、1 行書き換えれば切り替わります）。
- **Foundry VTT**: `shadowrun5e` システムの Chummer インポータ向け JSON。

## キャラシテンプレートの取り込み / 書き出し

シャドウラン5th 日本版非公式wiki で紹介されている、音の兔（ねのうさ）様の
「［SR5］キャラシテンプレート」に対応しています。**対応しているのはこのテンプレート
だけ**で、一般の Excel ブックや他のキャラクターシートは読めません。

- **ファイルから**: シートの「ファイル > ダウンロード > .xlsx」で保存したものを読込。
- **URL から**: ツールバーの「URLから読込」に `https://docs.google.com/spreadsheets/d/…`
  を貼ります（Google スプレッドシートの URL のみ）。**「リンクを知っている全員」で
  共有されたシートだけ**読めます（アカウントなしで読むため）。非公開のままなら上の
  ファイル経路を使ってください。
- **書き出し**: 「.xlsx書出」。テンプレートは同梱していないので、シート名と入力
  セルの位置だけを合わせたブックを組み立てます。書き出す前に、読み込み直した
  ときに変わるものを一覧で確認できます。

装備シートは自由記入なので、確定できなかった行は取り込み後に候補付きで確認を求めます。

「成長ログ」に行があるキャラクターは、**キャリアモード**として取り込みます（報酬履歴は
サイドバーに出ます）。作成時の計算は変わりません — キャリアの基準値は取り込んだ時点の
レーティングなので、シートで払ったものは作成時の価格のまま二重に請求されません。
ログが空なら、これまでどおり作成中のキャラクターとして入ります。

テンプレートは随時更新されるので、取り込み側が追随できているかを確かめる開発用
スクリプトを同梱しています（`make template-watch`）。セルの位置・入力規則の選択肢・
見出しの位置など、取り込みが当てにしている点だけを記録した
`backend/scripts/template_baseline.json` と、いま公開されているシートを比べ、差分を
「直すべきコード」の名前付きで並べます。変化を取り込んだら `--update` で基準を更新
します。

> URL からの取り込みだけは、サーバーから `docs.google.com` への外向き HTTPS が
> 必要です。egress を絞っている場合はこの機能だけが使えません（他は影響しません）。

## テスト / チェック

```bash
make check       # CI と同じ: ruff / pytest / mypy / tsc / eslint / prettier / build
```

## 構成 / 開発ドキュメント

```
backend/    FastAPI + ルールエンジン（app/engine/compute の compute() が中心）。ステートレス
frontend/   Next.js 16 App Router + React 19。キャラは IndexedDB
deploy/     Caddyfile + supervisord.conf（コンテナ内のプロセス構成）
docs/       作成手順の案内・アーキテクチャ・データパイプライン・デプロイ・ルール追加手順
```

- [`CONTRIBUTING.md`](CONTRIBUTING.md) — セットアップ、コーディング規約、PR の作法
- [`SECURITY.md`](SECURITY.md) — 脆弱性の報告方法（GitHub の private vulnerability reporting）
- [`docs/chargen.md`](docs/chargen.md) — キャラクター作成の手順（どの画面で何をするか）
- [使い方動画](https://www.youtube.com/watch?v=apdx_Ii-y9k)（YouTube、約 2 分）— キャラクター作成の流れ。アプリからはフッターの「使い方動画」。
  録り方は [`scripts/README.md`](scripts/README.md#youtube-walkthrough)
- [利用マニュアル](https://kenken-trpg.github.io/chummer-web/) — 実画面のスクリーンショット付きの使い方。
  アプリからはフッターの「使い方」。実体は [`frontend/public/manual/`](frontend/public/manual/) で、`/manual/` として配信されます
- [`docs/life-modules.md`](docs/life-modules.md) — ライフモジュール方式の操作・試験対応の範囲
- 作成方式・種族ごとの対応状況（Chummer との照合結果と残る項目）:
  [`docs/ai-chargen.md`](docs/ai-chargen.md)（A.I.）・
  [`docs/shapeshifter-chargen.md`](docs/shapeshifter-chargen.md)（シェイプシフター）・
  [`docs/centaur-chargen.md`](docs/centaur-chargen.md)（ケンタウロス）
- [`docs/role-and-roll.md`](docs/role-and-roll.md) — Role&Roll の各号を 1 冊の本として選ぶ仕組みと訳語の優先順位
- [`docs/cyberdeck-construction.md`](docs/cyberdeck-construction.md) — デッキのプログラム・モジュール・電子改造
- [`docs/quality-levels.md`](docs/quality-levels.md) — Lv 付き資質の扱いと Chummer5a での確認結果
- [`docs/translation-glossary.md`](docs/translation-glossary.md) — 日本語訳の用語集（自動生成）。
  関連する報告は [`docs/translation-banned-terms.md`](docs/translation-banned-terms.md)・
  [`docs/translation-glossary-mismatches.md`](docs/translation-glossary-mismatches.md)・
  [`docs/translation-import-report.md`](docs/translation-import-report.md)
- [`docs/TODO.md`](docs/TODO.md) — 開発候補と保留中の項目
- [`docs/architecture.md`](docs/architecture.md) — データフロー、`<bonus>` ノードと `effects`、API 一覧
- [`docs/deploy.md`](docs/deploy.md) — Docker、Cloud Run / Fly / Cloudflare Containers / 自宅 + Cloudflare Tunnel
- [`docs/adding-rules.md`](docs/adding-rules.md) — 新しい modifier / アイテム項目 / タブ / 検証の追加レシピ
- [`docs/data-pipeline.md`](docs/data-pipeline.md) — fetch → vendor → 翻訳オーバーレイ
- [`docs/i18n.md`](docs/i18n.md) — UI 文言の 2 レイヤーと `ja`/`en` の増やし方
- [`docs/exports.md`](docs/exports.md) — 書き出しガイド（何が出るか・取り込み手順・既知の制限）
- [`docs/share-link.md`](docs/share-link.md) — 読み取り専用の共有リンク（`/share?lang=en#c=…`）の形式と検証
- [`docs/plans/`](docs/plans/) — 実施済みリファクタリングの作業記録（現状の説明ではなく履歴）

コントリビュート歓迎です。ゲームルールの変更は SR5（またはサプリメント）のページ番号を添え、
ルールブック・サプリメントでは曖昧な箇所は Chummer5a の挙動に合わせてください。
