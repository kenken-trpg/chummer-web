# Changelog

Notable changes. Format follows [Keep a Changelog](https://keepachangelog.com/);
self-hosters can pin to a tag instead of tracking `main`.

## [0.5.53] — 2026-12-26

### Added

- **英語版プレイヤーガイド**を追加しました。英語画面の「How to use」から、画像付きの作成手順、保存・移行、共有、Foundry VTT への書き出しを確認できます。

## [0.5.52] — 2026-12-25

### Added

- **表示言語**を URL の `?lang=en`・`?lang=ja` で指定できます。共有リンクにも表示言語を含め、指定と保存設定がない場合はブラウザの第一言語から自動選択します。

## [0.5.51] — 2026-12-14

### Fixed

- **Chummer との互換性** 日本語版で保存した精霊とスプライトを読み込めるようにし、ヴィークルやドローンの搭載武器を再出力・再読込しても搭載先との関連付けを保持するよう修正しました。

## [0.5.50] — 2026-12-12

### Changed

- **依存関係** Next.js、Python ライブラリ、Workers の型定義、CI とビルド環境を更新。

- **無料品目の取り込み** Chummer の実セーブで無料の衣服と搭載品の価格を往復検証するテストを追加。

### Security

- **Cloudflare の開発ツール** 両 Worker の Wrangler を 4.173.1 に更新し、Miniflare が使う ws の脆弱性（GHSA-37g9-w4hg-h9qr）を解消しました。

- **フロントエンドの開発環境** cross-spawn を 7.1.2、minimatch を 11.0.12、happy-dom が使う ws を 8.23.2 に更新しました。

## [0.5.49] — 2026-12-12

### Fixed

- **無料購入の表示** プログラム、オートソフト、アプリ、ヴィークル内の装備で、無料購入した品目に「無料購入」と表示します。
- **装備の取り込み** セーブ内の数量が無限大などの不正な値でも、数量を 1 として読み込みを続けます。

## [0.5.48] — 2026-11-30

### Added

- **マニュアルに図を 4 枚足し、古くなっていた画面を撮り直しました**：Karma 方式のタレントとカルマ→新円のスライダー、
  ライフモジュールの経歴パネル、イニシエーションタブ、「?」を開いたところの 4 枚です。ほかの図は、ツールバーの下に
  検索欄やキャラクター一覧が増えた今の画面に撮り直しました。キャリアの動画は確認画面を通る今の流れにしました。
  サイドバーのような細い図が本文の幅まで引き伸ばされ、何画面分もの縦長でぼやけて見えていたのも直しました。
- **マニュアルの装備・キャリア・共有の節に図を 4 枚足しました**：武器にアクセサリーを付けたところ（先頭の「マトリックスで使う機器」も
  写っています）、保管場所、キャリアへ移る前の確認画面、共有リンクを開いた読み取り専用のページです。書き出しの節には、
  チャットパレットの「未修得技能も」「マトリックス系詳細チャットパレット」のチェックが何を足すかを書き足しました。

### Fixed

- **Karma 方式のカルマ→新円のスライダーの目盛りの数字が重ならないようにしました**：スライダーが「?」の枠に収められて
  200px ほどに縮み、0〜235 の数字が潰れて読めませんでした。今は枠の幅いっぱいに伸び、「?」は見出しの横に付きます。
  あわせて、どのスライダーでも、今の値と両端の数字が近くの目盛りの数字に重ならないようにしました（たとえば 10 と 19、
  228 と 235）。
- **ライフモジュールの「超過分」の欄で、移し替え先のプルダウンの初期表示を日本語にしました**：英語の「Choose an option」が
  出ていました。この欄は日本語表示の方針（#565）なので、「選択してください」にしました。

## [0.5.47] — 2026-11-29

### Fixed

- **マトリックス系詳細チャットパレットの「アイコンを追跡する」にデータ処理のリミットを付けました**：
  ココフォリアとユドナリウムの両方で、ほかの 20 動作と同じく `@リミット` が付きます。

## [0.5.46] — 2026-11-19

### Changed

- **「?」の説明は、マウスを少し止めてから開くようにしました**：表の上を通り過ぎるだけで、行ごとに説明が開いては消えていました。今はマウスを 0.3 秒止めると開きます。開いたあとで隣の「?」へ移ると、待たずにすぐ開きます。キーボードのフォーカスとタップでは、これまでどおりすぐ開きます。
- **未修得技能のデフォルティングの説明を、技能名の「?」に移しました**：「デフォルティング 4」にマウスを重ねたときだけ出ていた説明（関連能力値から −1 して振る）を、技能名の「?」に出します。キーボードとスマートフォンでも読めます。

### Fixed

- **「?」の説明を Esc やもう一度のタップで閉じられるようにしました**：これまでは、キーボードで開いて Esc を押しても、「?」をもう一度押しても、ボタンにフォーカスが残っている間（iOS ではタップした後も）説明が出たままでした。今は Esc・もう一度のタップ・外側のタップで閉じます。マウスを「?」から説明の上へ動かしても、途中の隙間で消えなくなりました。「?」は見た目の大きさを変えずに、押せる範囲を 24px 四方に広げました。サイドバーの下端などで下に入りきらないときは、説明を上に出します。

## [0.5.45] — 2026-11-10

### Fixed

- **プログラム保持の効果を計算に入れました**：プログラム保持（Program Carrier, DT p.65）は、製造時に選んだプログラムを 1 本持つデッキ・モジュールです。そのプログラムは、デッキの同時実行枠とは別に常時実行され、価格はモジュールの値段に含まれます。これまでは、名前を手で入れる欄があるだけで、計算には何も反映されませんでした。今は、買うときに一覧からプログラムを選び、後から変えられません（変えるときは買い直します）。デッキの行には「プログラム保持で常時実行（枠の外）」と出ます。Toolbox などの能力値 +1 も付きます。同じプログラムをデッキでも作動させているときは、+1 は 1 回だけです。

## [0.5.44] — 2026-11-08

### Fixed

- **`.chum5` の無料購入（ウェア・防具）**: Chummer で無料にしたサイバーウェア・バイオウェア・防具・防具の改造が、取り込み後に通常価格で計算される問題を修正しました。無料の状態を JSON と `.chum5` に保持し、画面には「無料購入」と表示します。エッセンス・容量・取り外しは通常の購入品と同じで、中に入れた品目は自分の価格のままです。防具の価格から決まる改造（YNT Softweave Armor）は、Chummer と同じく防具が無料なら 0 新円になります。`Variable` 価格の品目は、範囲の下限が 0 より大きいときだけ、保存された 0 を無料購入とみなします（テスト用セーブ Draught の Clothing 2 着が該当）。
- **`.chum5` の無料購入（装備・ヴィークル）**: Chummer で無料にした装備（コムリンク・サイバーデッキ・RCC・センサー・光学機器・プログラム・アプリを含む）とヴィークル・ドローンが、取り込み後に通常価格で計算される問題を修正しました。無料の状態を JSON と `.chum5` に保持し、画面には「無料購入」と表示します。中に入れた品目は自分の価格のままですが、親の価格から決まる品目（`Parent Cost` の薬物のグレード、`Vehicle Cost` のヴィークルの改造）は、Chummer と同じく親が無料なら 0 新円になります。

## [0.5.43] — 2026-11-08

### Fixed

- **`.chum5` の無料購入**: Chummer で無料にした武器と武器アクセサリーが、取り込み後に通常価格で計算される問題を修正しました。無料の状態を JSON と `.chum5` に保持し、武器画面には「無料購入」と表示します。付属品とは区別し、取り外しや装着箇所・効果は通常の購入品と同じ扱いです。

## [0.5.42] — 2026-11-08

### Changed

- **開発文書**: `.chum5` 取り込みの TODO を再検証し、Gangerbean の修正済み 3 件と、ヴィークル改造以外の無料品目の残件を分けました。実セーブ 34 件の往復・書き出し検査と取り込みテスト 79 件の成功を記録しました。アプリの動作変更はありません。

## [0.5.41] — 2026-11-08

### Added

- **画面内ヘルプ**: キャラクター一覧、一括バックアップと取り込み、キャラクター内検索、編集履歴、取り込み結果、キャリア移行前の確認、コンタクトの詳細に、日本語と英語の「?」説明を追加しました。

## [0.5.40] — 2026-11-08

### Fixed

- **画面の読み上げと文字の見やすさを直しました**：axe で全タブを検査し、見つかったものを直しました。
  - サイバー・バイオの分類と等級、知識技能の分類、サイバーウェアの差し込み先の選択欄に、読み上げ用の名前を付けました。
  - 作成完了前の確認の「該当タブへ」は、読み上げでも「該当タブへ（カルマ）」のように見えている文字から始まるようにしました。
  - 品目の行の数量・レーティングなどの入力欄と、シートの説明欄の値は、薄い灰色から本文の色にしました（背景との比が WCAG AA の 4.5:1 に届いていませんでした）。技能のスライダーの目盛りの数字も少し明るくしました。

## [0.5.39] — 2026-11-08

### Added

- **マトリックスで使う機器を選べるようにしました**：コムリンク・サイバーデッキ・RCC・生体ペルソナを 2 つ以上持つと、装備タブの先頭で「マトリックスで使う機器」を選べます。マトリックス・イニシアティブとシートのマトリックス欄は、選んだ機器で計算します。「自動」のままなら、これまでどおりデータ処理が最大のものを使います。Chummer のセーブで使用中（Active Commlink）になっている機器も取り込むようにしました。これまでは捨てていたので、予備の機器を使用中にしていたキャラクターは、マトリックス・イニシアティブが Chummer と違っていました（テスト用セーブ 34 件のうち 4 件）。

### Fixed

- **Living Persona の表記を「生体ペルソナ」にそろえました**：導師精霊の効果の説明だけが、中黒入りの片仮名のまま用語集と違っていました。

## [0.5.38] — 2026-11-08

### Added

- **JSONバックアップの案内を追加しました**：キャラクターごとにJSONの書き出し日時と、その後の変更回数をブラウザ内に記録します。10回以上変更したとき、または前回から7日以上たち変更があるときに、画面上部で保存を案内します。「JSONでバックアップ」からそのまま保存できます。

- **全キャラクターの一括バックアップに対応しました**：「キャラクター一覧」から、保存済みの全キャラクターの現在の状態を1つのJSONファイルにまとめて保存できます。通常の「取り込み」でこのファイルを開くと、追加するキャラクターを選べます。選んだ全員の読み込みと計算に成功してからまとめて保存し、同名のキャラクターも新しいキャラクターとして追加します。

- **キャラクター一覧に検索・絞り込み・並べ替えを追加しました**：画面上部の「キャラクター一覧」で名前検索、作成中／キャリアの絞り込み、更新順／名前順の並べ替えができます。メタタイプ・作成方式・最終更新日時・未バックアップの変更の有無を確認し、そのままキャラクターを開けます。再計算だけでは最終更新日時を変えないようにしました。

- **キャリアへ移行する前の確認画面を追加しました**：「作成完了（キャリア）」を押すと、残りの能力値点・技能点・カルマ・新円などと、作成チェックのエラー・警告・未確定項目をまとめて確認できます。指摘から編集タブへ戻れます。「確認してキャリアへ移行」を押して初めてキャリアになります。確認中に編集やキャラクターの切り替えがあれば、もう一度確認します。

- **編集履歴と取り込み結果の確認を追加しました**：キャラクターの変更前の状態を直近10件、ブラウザ内に保存し、「編集履歴・復元」から日時を選んで復元できるようにしました。復元前の状態も残ります。取り込み後は、警告の有無にかかわらずキャラクター名と取り込まれた技能・資質・コンタクト・装備などの件数を表示します。

- **シート内容をタブをまたいで検索できるようにしました**：画面上部の「シート内容を検索」で、所持品・資質・呪文・技能・コンタクト・経歴やメモなどを名前・呼び名・備考・保管場所から探せます。入れ物や機器の中身も検索し、結果を選ぶと該当するタブと装備カテゴリーを開いて対象行を強調表示します。

### Fixed

- **作成中のコンタクトの忠誠度を削らないようにしました**：コネ値＋忠実値が作成時の上限 7 を超えるコンタクトは、再計算のたびに忠実値が削られ、Chummer の作成中のセーブを読み込んで書き出すと値が変わっていました（テスト用セーブ Yeti の Ralph は 5／4 が 5／2 に）。いまは Chummer と同じく値はそのまま残し、警告だけを出します。入力欄の上限も、いまの値より下がらないようにしました。

## [0.5.37] — 2026-11-07

### Fixed

- **グループ・コンタクトが Chummer で「敵」として開かれないようにしました**：`.chum5` に書き出すと、グループ・コンタクトの種類が Chummer の知らない値になっていて、Chummer で開くと敵（Enemy）になり、グループの印も消えていました。今は Chummer と同じく、種類は「コンタクト」のまま、グループの印を別に書きます。Chummer のセーブにあるグループの印も取り込むようにしました（これまでは、資質から付くもの以外は普通のコンタクトとして入っていました）。このアプリの前の版で書き出したファイルも、そのまま読めます。

## [0.5.36] — 2026-11-07

### Added

- **品物の保管場所を書き留められるようにしました**：装備タブのカテゴリーの最後に「保管場所」を足しました。バックパック・車・隠れ家などの場所を作って名前を付け、品物ごとにどこに置いてあるかを選べます。場所ごとに中身が一覧で出ます。装備と防具で場所は別々です。計算には使いません。Chummer のセーブにある保管場所は、これまで取り込むと消えていましたが、今は取り込みでも `.chum5` の書き出しでもそのまま残ります（Chummer のテスト用セーブ 34 件のうち 9 件にある 49 か所と、そこに置かれた 198 行が元どおりに戻ることを確かめました）。

## [0.5.35] — 2026-11-07

### Added

- **ほかの品目の中に入れた品目と氣収束具にも、備考を書けるようにしました**：コムリンク・サイバーデッキ・RCC に入れたアプリ・プログラム・アクセサリー・モジュール、ヴィークルやドローンのオートソフトと車内の装備、入れ物の中身、光学機器やセンサーに組み込んだもの、どこにも入っていないアプリやプログラム、氣収束具の各行に、「呼び名・備考」の欄を付けました。これまでは一番上の品目にしか欄がありませんでした。氣収束具の備考と呼び名は、取り込みでも `.chum5` の書き出しでもそのまま残ります（中に入れた品目の備考は、前から残っていました）。

## [0.5.34] — 2026-11-07

### Fixed

- **編集が知らないうちに消えないようにしました**：サイバーデッキのプログラムの「作動中」を、1 つ目の保存が終わる前に続けて 2 つ付けると、2 つ目が消えていました。今は両方とも残ります。また、サーバーから応答が返らない保存があると、その後の編集が何も言わずにすべて捨てられていました。今は 30 秒で諦めて「サーバーから応答がありませんでした」と表示し、続けて編集できます。

## [0.5.33] — 2026-11-07

### Added

- **資質・パワー・呪文・精霊・スプライト・フォーカス・ウェア・防具・武器・アクセサリー・装備・ヴィークル・ドローン・ライフスタイルの各行に、備考を書けるようにしました**：各行の「備考」を開くと書けます。防具・装備・ヴィークル・ドローン・精霊・スプライト・フォーカスには、自分で付ける「呼び名」の欄もあります。何か書いてある行は、最初から開いています。計算には使いません。Chummer のセーブにある備考と呼び名は、これまで取り込むと消えていましたが、今は取り込みでも `.chum5` の書き出しでもそのまま残ります（Chummer のテスト用セーブ 34 件にある 129 件のうち 122 件が元どおりに戻ることを確かめました。残る 7 件は、アプリが取り込まない精霊と、ほかの品目に最初から付いてくる品目に書かれたものです）。

## [0.5.32] — 2026-11-07

### Added

- **コンタクトの所在地・メタタイプ・性別・年齢・種類・支払い方法・趣味・悪癖・私生活・備考を書けるようにしました**：コンタクトのタブで、各コンタクトの「詳しい情報」を開くと書けます。何か書いてあるコンタクトは、最初から開いています。計算には使いません。Chummer のセーブにあるこれらの欄は、これまで取り込むと消えていましたが、今は取り込みでも `.chum5` の書き出しでもそのまま残ります（Chummer のテスト用セーブ 34 件の 402 欄が、すべて元どおりに戻ることを確かめました）。ライフモジュールで付くコンタクトには、まだ書けません。

## [0.5.31] — 2026-11-07

### Added

- **Overclocker で上げるマトリックス値を、デッキごとに選べるようにしました**：Overclocker（RF p.148）を持つと、装備タブのデッキの行に「オーバークロック」の欄が出て、ATK・SLZ・DP・FW・なしから選べます。これまでは、いちばん性能の高いデッキのアタックに決まっていました。選ばなければ今までどおりです。配列を並べ替えたデッキでも、選んだ値に +1 されます。`.chum5` では Chummer と同じ `<overclocked>` に書き、取り込むときも読みます。

## [0.5.30] — 2026-11-07

### Added

- **使い方動画（YouTube、約 2 分）へのリンクを足しました**：キャラクター作成の流れを、ナレーションつきで紹介する動画です。アプリのフッター（「使い方」の隣）、利用マニュアルの冒頭、README から開けます。

- **作動中の Toolbox・Encryption・Decryption・Stealth が、デッキの属性を 1 上げるようにしました**：それぞれデータ処理・ファイアウォール・アタック・スリーズを 1 上げます（SR5 p.245）。「作動中」のチェックを外すと元に戻ります。上がった値は、装備タブ・シート・マトリックスのイニシアティブ（データ処理を使う）、ココフォリア・ユドナリウム・FVTT への書き出しに反映されます。プログラムの行には「（作動中は DP +1）」のように、どの属性が上がるかを表示します。Chummer はこの効果を計算しないので、`.chum5` の書き出しは今までどおりです。

## [0.5.29] — 2026-11-07

### Fixed

- **編集の保存が終わってから、別のキャラクターに切り替えるようにしました**：編集は、サーバーで再計算してからブラウザ内（IndexedDB）に保存します。その途中で別のキャラクターを開くと、遅れて返ってきた前のキャラクターの結果で、開いたばかりのキャラクターが画面上で置き換わることがありました。今は、保存が終わるのを待ってから切り替えます。切り替えを続けて何度か頼んだときは、最後に選んだキャラクターが開きます。取り込み・複製・削除して別のキャラクターに移るときも同じです。

- **`.chum5lz` の取り込みで、展開に使うメモリにも上限を設けました**：展開後の大きさ（32 MiB）は前から制限していましたが、LZMA のヘッダーが求める辞書の大きさは制限しておらず、小さなファイルでも展開の前に大量のメモリを確保させられました。今は LZMA・XZ のどちらでも、展開に使うメモリを 128 MiB までにしています。通常の圧縮設定（preset 0〜9）で作ったセーブは、今までどおり読めます。

## [0.5.28] — 2026-11-06

### Fixed

- **キャリアで、後から買ったウェアにだけ掛かるエッセンスの倍率を、ウェアごとに覚えるようにしました**：`cyberwaretotalessmultipliernonretroactive` などの倍率（カスタムデータ Adapsin Applied as Multiplier, Not Grade の Adapsin など）は、Chummer では、キャリアに入った時点か、キャリアで買った時点の値をウェアごとに持ち、その後に倍率の元を足したり外したりしても変わりません。このアプリは、キャリアでもその時の倍率を全部のウェアに掛けていたので、キャリアで Adapsin を外すと、それまでのウェアのエッセンスまで戻っていました。Chummer のキャリアのセーブを取り込むときも、書き出すときも、この値（`<extraessadditivemultiplier>`・`<extraessmultiplicativemultiplier>`）を扱います。作成中は、今までどおり全部のウェアに掛かります。

- **ファイル名の途中に名前が入ったカスタムデータのファイルが、読み飛ばされていたのを直しました**：Chummer は、データファイル（たとえば `bioware.xml`）ごとに、`amend_AdapsinMultiplier_bioware.xml` のような「`amend_`・`custom_`・`override_` ＋ 任意の名前 ＋ `_bioware.xml`」のファイルも読みます。このアプリは名前の入らない `amend_bioware.xml` の形しか見ておらず、Chummer に同梱のカスタムデータでも 15 のフォルダの 18 のファイル（Adapsin Applied as Multiplier, Not Grade・Exclude German sourcebooks・Orks Have Natural Weapon Tusks など）を「このアプリが読まないデータ」として読み飛ばしていました。
  あわせて、Adapsin Applied as Multiplier, Not Grade が使うエッセンスの合計の倍率（`cyberwaretotalessmultipliernonretroactive` など）と、バイオウェアの合計の倍率に対応しました。テスト用セーブの Bastion は、このカスタムデータを読み込むと、エッセンスが Chummer と同じ 1.00 になります（読み込まなければ 1.04 で、今のデータの Adapsin では、これが正しい値です）。

- **マトリックス値の `データプロセシング` を、用語集どおり「データ処理」にしました**：マトリックス値の「?」の説明だけが片仮名で、シートや Home Node の表示（データ処理）と食い違っていました。あわせて、Fuchi Cyber-N・Cyber-Ex の能力値の「?」で英語のままだった Attack・Sleaze・Data Processing・Firewall を、アタック・スリーズ・データ処理・ファイアウォールにしました。

- **値段を自分で決める品目の価格も、打ち込みで途中の値にできるようにしました**：v0.5.24 で数値の欄を直したときに、価格の欄が残っていました。服・バイオスカルプティング・整形・情報の品目など、価格の範囲が 0 より上から始まる品目では、欄を空にすると下限に戻り、続けて打った数字が後ろに付いて、上限に丸められていました。今は範囲内の数になったときだけ送り、範囲の外や空のときは欄を離れたときに範囲内に収めます。

## [0.5.27] — 2026-11-06

### Fixed

- **キャリアで、作成時の専門化・エキゾチック技能を消しても、カルマが戻らないようにしました**：v0.5.26 で能力値・技能を作成時の値に戻すようにしましたが、消された専門化と、カルマで作ったキャラクターのエキゾチック技能は戻せず、作成時に払ったカルマが戻っていました（専門化 7、エキゾチック技能はレーティング分）。今は、キャリアに移ったときの値段を記録し、消しても払ったままにします。キャリアで足した専門化を消したとき、キャリアで上げた分を消したときは、これまでどおり戻ります。
  プライオリティで作成時に専門化をカルマで買っていると、キャリアに移った時点でそのカルマが戻っていたのも直しました。

## [0.5.26] — 2026-11-06

### Fixed

- **キャリアで、能力値・技能を作成時の値より下げた状態を読み込んでも、カルマが戻らないようにしました**：v0.5.22 で画面のスライダーは作成時の値で止めましたが、計算は持っている値からカルマを出し直すので、JSON の取り込みや API で低い値を書き込むと、作成時に払ったカルマが戻っていました。今は計算の側でも、能力値・技能・技能グループ・知識技能・エキゾチック技能を作成時の値に戻し、そうしたことを警告に出します。消された作成時の知識技能も戻します。

## [0.5.25] — 2026-11-06

### Fixed

- **武器の個数・ライフスタイルの月数・調合したドラッグの個数・キャリアのストリート・クレッド／悪名／知名度の欄も、打ち込みで値を変えられるようにしました**：v0.5.24 で直した数値の欄と同じく、欄を空にすると 1 や 0 に戻り、続けて打った数字が後ろに付いていました（「1」の後ろに「3」で 13）。悪名の追加分は「-」を打った時点で 0 に戻っていたので、負の値を打ち込めませんでした。

## [0.5.24] — 2026-11-06

### Fixed

- **レーティング・フォース・レベルなどの数値の欄も、打ち込みで途中の値にできるようにしました**：v0.5.23 でサイバーウェアのレーティングを直したのと同じ症状が、ほかの欄にもありました。欄を空にすると最小値に戻り、続けて打った数字が後ろに付いて、最大値に丸められていました。装備・防具・コムリンク・デッキ・RCC・プログラム・センサー・光学機器・ヴィークルのレーティングや個数、呪文・精霊・収束具・アデプトパワーのフォースやレベル、コンタクトのコネクションと忠誠度、ライフスタイルの追加点、能力値・技能のカルマ分、エッセンス割引の欄です。範囲の外や空のときは、欄を離れたときに範囲内に収めます。

## [0.5.23] — 2026-11-06

### Fixed

- **Fuchi Cyber-N・Cyber-Ex で、能力値を 1 つずつ買えるようにしました**：この 2 つのデッキ（Kill Code）は能力値がすべて 0 で、Attack・Sleaze・Data Processing・Firewall を別々に買います。これまでは能力値を買う部品がカタログに無く、機器レーティングしか選べず、能力値は 0 のままでした。今は、デッキの行に能力値ごとの選択欄が出て、0 からデッキのレーティングまで選べます。価格は Attack と Firewall がレーティングの 3 乗 × 500¥、Sleaze と Data Processing が 2 乗 × 500¥ です。Chummer 形式の書き出しと読み込みでも、デッキの中の部品として残ります。

- **データジャック・プラスに、プログラムを入れられるようにしました**：データジャック・プラス（Kill Code）は、レーティングと同じ本数のコモン・ハッキングのプログラムを入れておけます。これまでは、ウェアの「中に入れる装備」にプログラムが出ず、Chummer のセーブで入っていたプログラムも、読み込むと外れていました。今は、サイバーウェアのタブの行から入れられ、入っている本数と上限が出ます（超えると警告）。Chummer 形式の書き出しと読み込みでも、ジャックの中に残ります。

- **サイバーウェア・バイオウェアのレーティングを、欄に打ち込んで途中の値にできるようにしました**：これまでは 1 文字打つたびに値を送っていたので、欄を空にすると 0 が送られて最小値に戻り、続けて打った数字がその後ろに付いて（「1」の後ろに「3」で 13）最大値に丸められていました。そのため、打ち込みでは 1 か最大値しか入りませんでした。今は、範囲内の数になったときだけ送り、範囲の外や空のときは欄を離れたときに範囲内に収めます。矢印のボタンでの変更は今までどおりです。

## [0.5.22] — 2026-11-06

### Added

- **借金の残りを、キャラシートとテキストのシートにも出すようにしました**：キャリアのキャラクターに借金（In Debt）があると、キャリア欄（卓用 A4 を含む）とテキストのシートに「借金の残り」が出ます。Excel の書き出しでは、返済を成長ログに「In Debt」の行として書き出し、読み込むと返済として戻ります。サイドバーの新円消費の内訳にも「借金の返済」を出します。これまでは、返済額が内訳に入っていませんでした。Foundry VTT には借金の欄が無いので、新円の残り（返済後）だけを渡します。

- **キャリアで借金（In Debt）の返済を記録できるようにしました**：借金のあるキャラクターは、キャリアのサイドバーに「借金の残り」が出ます。残りは、段階ぶん借りた新円から返済した分を引いた額です。「返済する」で入れた額は新円の残りから引かれ、行ごとに取り消せます。Chummer 形式では「In Debt」という名目の支出として書き出し、読み込むと返済として戻ります。Chummer で保存し直したセーブからも戻ります。利子はまだ扱いません。

- **Prototype Transhuman で無料にするバイオウェアを、自分で選べるようにしました**：作成中のバイオウェアのタブで、行ごとにチェックを付けます。中に入れたものも一緒に無料になります。何もチェックしなければ、今までどおり、いちばん多く無料になる組み合わせを自動で選びます。上限を超えてチェックすると、作成中はエラーになります。Chummer のセーブの選択も読み込み、書き出しにも残します（テスト用セーブの Blindfire のエッセンスが Chummer と一致しました）。

### Changed

- **キャリアでは、能力値と技能を作成時の値より下げられなくしました**：Chummer にはキャリアで能力値や技能を下げる操作がありません。これまでは下げられて、作成時に払ったカルマが戻っていました。能力値・技能・知識技能・技能グループ・エキゾチック技能のスライダーは作成時の値で止まり、作成時に持っていた知識技能・エキゾチック技能は消せません。キャリアで覚えた技能は今までどおり下げたり消したりできます。

- **キャリアでは、作成時に持っていた専門化を消したり替えたりできなくしました**：能力値・技能と同じく、Chummer には戻す操作がありません。これまでは消すとカルマが戻っていました。キャリアで覚えた専門化は今までどおり替えられます。

### Fixed

- **キャリアで消した A.I. のプログラム・格闘技のスタイルと技法で、カルマが戻らないようにしました**：Chummer は消してもカルマを返しません。これまでは、作成時に払ったカルマがそのまま戻っていました。キャリアで足したものは、今までどおり作成時と同じ値段を払います。

- **キャリアでコンタクトや精霊を外しても、作成時のカルマが戻らないようにしました**：Chummer は、作成時に払ったカルマを品目を消しても返しません。このアプリは持ち物からカルマを計算し直すので、作成時に無料の点を超えて取ったコンタクトを外す、精霊の奉仕を使う、精霊を帰すと、そのカルマが戻っていました。キャリアに移ったときの各行のカルマを記録し、それを払ったままにします。あわせて、キャリアで足したコンタクトや上げたコネクション・忠誠度にカルマを取らないようにしました（Chummer と同じく、コンタクトの点は作成時だけのもの）。

- **キャリアで消したイニシエーション・サブマージョンの段、外した収束具の結合で、カルマが戻らないようにしました**：Chummer は段を消しても、結合を外しても、カルマを返しません。これまでは、作成時に払ったカルマがそのまま戻っていました。キャリアで新しく結ぶ収束具や上げる段は、今までどおりカルマを払います。

- **キャリアで覚えた呪文・複合体に、無料枠を使わないようにしました**：無料の呪文・複合体は作成時の枠です。これまでは、作成時に使い切らなかった枠や、キャリアで消した無料の呪文の枠に、キャリアで覚えた呪文が 0 カルマで入っていました。今は Chummer と同じく、キャリアで覚えた呪文は 5 カルマ、複合体は 4 カルマを払います（資質がくれるものは無料のまま）。作成時にカルマで覚えた呪文・複合体をキャリアで消しても、カルマは戻りません。

- **キャリアで格闘技の最初の技法を消したとき、次の技法が無料に見えないようにしました**：作成時に払ったカルマは合計に残っているのに、表では次の技法が 0 カルマと出ていました。今は作成時に払った値で出し、表と合計が合います。

- **サイバーウェア・バイオウェアのエッセンスを Chummer と同じ計算にしました**：Biocompatibility などの倍率はグレードに掛けていましたが、Chummer はグレードに足します。例えば Used に Biocompatibility (Cyberware) なら 1.25 × 0.9 ではなく 1.25 − 0.1 です。品目ごとのエッセンスも、小数 1 桁への切り捨てをやめ、Chummer と同じく小数 2 桁に丸めます（倍率が無いときも、Used の Datajack は 0.125 ではなく 0.13）。グレードが None に決まっているバイオウェアには倍率を掛けません。Chummer のテスト用セーブ 34 件のうち、残りエッセンスが合わなかった 13 件中 10 件が一致するようになりました（BLUE は 1.3 → 0.94）。

## [0.5.21] — 2026-11-05

### Added

- **カスタムデータで足した品目を含む Chummer のセーブも、品目を残したまま取り込めるようにしました**：Chummer のセーブには、使った設定ファイルの名前しか入っておらず、その設定がどのカスタムデータを使うかは入っていません。そのため、カスタムデータの品目は「カタログに無い」として飛ばされていました。このブラウザで同じ名前のセッティングと、その settings と customdata が入ったフォルダを読み込んだことがあれば、そのカスタムデータを使って読み直すようにしました。読み込んだことがなければ、取り込みの報告に、どのセッティングのフォルダを読み込めばよいかを出します。

- **.chum5 を Chummer 用の設定ファイルと一緒に書き出せるようにしました**：書き出しの前の確認で、Chummer で保存し直すと使用ルールブックや設定のルールが失われると出たときに、「Chummer 用の設定ファイルと一緒に書き出す」を選べます。設定ファイル（chummer-web-….xml）を Chummer の settings フォルダに入れておくと、Sum-to-Ten で作った Prime Runner やキャラクター自身の使用ルールブックが、Chummer で保存し直しても残り、このアプリに読み戻しても戻ります。

- **.chum5 の書き出しで、Chummer で保存し直すと失われる設定を知らせるようにしました**：Chummer は使用ルールブック・入手値上限・プリセットのルールをキャラクターではなく設定ファイルに持たせるので、Chummer で開いて保存すると、同梱の設定の分だけになります。外れるルールブック、変わる上限、Sum-to-Ten で作った Prime Runner のように同梱の設定がない組み合わせで変わるルールと残り新円を、書き出しの前の確認に出します。

- **Role&Roll vol.232〜241 を本として選べるように**：資質（Forbidden Arcana・Run Faster・Chrome Flesh・Data Trails ほか）、Street Grimoire の伝統と儀式、Chrome Flesh のドラッグなど 121 行を追加。vol.211〜231 の既存行には誌面の頁を入れ、和訳名を誌面に合わせた。

- **シートの戦闘・マトリックス・魔法の節にも「?」の説明を付けました**：これまでシートで「?」があったのはイニシアティブ・コンディションモニター・リミットだけでした。防具・武器・マトリックスの表と、アデプトパワー・呪文・精霊・収束具・イニシエーションの見出しに、編集タブと同じ説明が出ます。マトリックスの表では CM（8 ＋ DR ÷ 2）も説明します。近接武器の精度や DV がデータの式（`Physical`、`({STR}+2)P` など）から決まるときは、その式を「武器」の「?」にも出します。これまではマウスを重ねたときしか見えず、スマートフォンでは読めませんでした。卓用 A4 のレイアウトは紙の見本なので「?」を出しません。

### Changed

- **Chummer 形式の書き出しが速くなりました**：書き出しのたびに Chummer のデータ XML を十数ファイル読み直していたのを、一度読んだら使い回すようにしました。手元の測定で、キャラ 1 体の書き出しが 76 ms から 12 ms になりました。データファイルが更新されたときは、次に読むときに読み直します。

### Fixed

- **外してある武器アクセサリが、読み込みと書き出しで付いた状態に戻るのを直しました**：Chummer では、アクセサリを買ったまま武器から外しておけます。外したアクセサリは、値段には入りますが、精度や反動修正などの値は武器に足されません。これまで chummer-web はこの状態を持っておらず、読み込むと付いた状態になり、書き出しても付いた状態で開かれていました。外した状態を読み込みと書き出しで保ち、外したアクセサリの値を武器に足さないようにしました。

- **サーバが再起動した直後でも、カスタムデータの品目が書き出しや JSON 取り込みで消えないようにしました**：サーバがカスタムデータを持っていないとき、編集（再計算）だけは「データを送って」と返し、ブラウザが送り直していました。書き出し（Chummer・Excel・Foundry VTT・Chummer 用設定ファイル）、書き出しの確認、JSON の取り込みは、元のデータだけで続けていました。そのため、カスタムデータで足した品目は、名前の無いまま書き出されるか、取り込みで消えていました。これらも編集と同じように、カスタムデータを受け取ってから処理するようにしました。

- **書き出したキャラを Chummer で開くと、起動中のコムリンクが無くなるのを直しました**：Chummer は、コムリンクを買ったときにだけ起動中の機器を決め、開くときには決め直しません。そのため、マトリックス・イニシアティブにデータ処理が入らず、キャラシートのマトリックス属性も空になっていました。chummer-web がマトリックス・イニシアティブに使っている機器を、起動中として書き出すようにしました。選ぶのはデータ処理が一番高い機器です。テクノマンサーの場合は、生体ペルソナのほうが高ければ生体ペルソナを選びます。

- **手榴弾・盾・Fangs などが、Chummer の武器欄に出ないのを直しました**：手榴弾やサバイバルキット、盾、Fangs のような資質のように、装備・防具・資質に付いてくる武器のことです。Chummer はこれらの武器を、品物を買ったときに 1 回だけ作り、開くときには作り直しません。これまで書き出していなかったので、Chummer では投げることも振るうこともできませんでした。この武器を、元の品物と結び付けて書き出すようにしました。

- **書き出したヴィークル・ウェア・防具改造で、改造の枠や中に入れられる品が Chummer で欠けるのを直しました**：Chummer は、これらを品物を買ったときにデータから作り、開くときにはセーブの値だけを読みます。書き出すようにしたのは次の値です。ドローンの組み込み改造が足す枠、部位ごとの改造の枠、Rigger 5.0 のドローン改造の枠（データに無ければ車体の値）、サイバーアイやヴィークル改造の中に入れられる品の種類、ヴィークル改造のダメージ欄、防具改造に入れられる装備の量。

- **書き出した複合形態が Chummer で対象・持続時間・フェーディング値なしで開かれるのを直しました**：呪文と同じく、Chummer はこれらをデータから引き直さず、セーブに書かれた値を使います。データの各項目も書き出すようにしました。

- **カスタムデータで足した品目が、Chummer 形式の書き出しで名前も価格も無くなるのを直しました**：計算ではカスタムデータを使っていましたが、書き出しでは使っていませんでした。そのため、カスタムデータの品目は `<name />` で、価格・入手性も無いまま書き出され、Chummer では名前の無い 0¥ の品目として開いていました。書き出しでもキャラのカスタムデータを使うようにしました。Excel と Foundry VTT の書き出しには、この問題はありません。

- **他の資質が付けた資質が、Chummer でポジティブ扱いになるのを直しました**：Prototype Transhuman で選んだ資質や、Pie Iesu Domine が付ける High Pain Tolerance などです。Chummer は資質の種別をセーブからだけ読むため、書いていなかった Insomnia や Wanted などのネガティブ資質がポジティブとして開かれ、資質の上限にも数えられていました。種別・カルマ 0・上限に数えないこと・出典と頁を書き出すようにしました。

- **書き出したアデプトパワーが Chummer でレベル 1 になるのを直しました**：Chummer はセーブを開くときにパワーのデータを引き直さず、セーブに書かれた「レベルを持つか」「1 レベルあたりのパワーポイント」などをそのまま使います。これらを書いていなかったため、Combat Sense 4 や Improved Reflexes 3 がレベル 1・消費 0 のパワーとして開かれていました。データの各項目と Adept Way の割引も書き出し、割引は読み込みでも引き継ぐようにしました。

- **Prototype Transhuman のキャラが、Chummer でエッセンスを多く失って開かれるのを直しました**：Chummer は、資質で無料にするバイオウェアをセーブの印で見分けます。この印を書いていなかったため、すべてのバイオウェアのエッセンスが全額数えられていました。資質の枠で丸ごと無料になるバイオウェアに、印を書き出すようにしました。

- **書き出した呪文が Chummer でドレイン・射程・持続時間なしで開かれるのを直しました**：Chummer はセーブを開くときに呪文のデータを引き直さず、セーブに書かれたカテゴリー・種別・射程・ダメージ・持続時間・ドレイン値・効果の種類をそのまま使います。これらを書いていなかったため、どの呪文も空欄で開かれていました。データの各項目も書き出すようにしました。

- **Chummer で保存し直したキャラの性別が読み込みで消えるのを直しました**：今の Chummer は性別を `<sex>` ではなく `<gender>` に保存します。`<gender>` を先に読み、無いときは `<sex>` を読むようにしました。

- **Chummer で保存し直したキャラの設定が読み込みで消えるのを直しました**：今の Chummer はセーブに設定のプリセット名と入手可能度の上限を書かず、プリセットの ID だけを残します。名前でしか照合していなかったため、Prime Runner などで作ったキャラが標準のルールで判定されていました。ID でもプリセットを探し、入手可能度の上限はプリセットの値で補うようにしました。あわせて、画面で Prime Runner を選んだときも入手可能度の上限が 15 になるようにしました。

- **Prototype Transhuman が、バイオウェアを 1 個ずつ丸ごと無料にするようになりました**：これまでは、エッセンスの小さい順に枠を使い切り、最後の 1 個を一部だけ無料にしていました。Chummer では、選んだバイオウェアは丸ごと無料になり、選んだ分の合計が枠を超えてはいけません。枠に収まる組み合わせのうち、無料になるエッセンスがいちばん多いものを選ぶようにしました。最後の 1 個の一部が無料になっていたキャラクターは、エッセンスがその分だけ下がります。

## [0.5.20] — 2026-11-04

### Added

- **フッターに版を表示しました**：画面下のフッターに、動いている chummer-web の版（例: v0.5.19）を出します。押すとその版の GitHub Release（変更点の一覧）が開きます。

### Fixed

- **保存や再計算がまれに 502 で失敗するのを直しました**：サーバー内部の中継が、閉じられたばかりの接続を使い回すことがあり、送信がごくまれに失敗していました（本番では 30 日で約 3,200 件中 1 件）。中継側が先に接続を閉じるようにしました。

- **FVTT 書出のヘルプを今の中身に合わせました**：メタタイプの生得パワーは書き出すようになりましたが、ツールバーのヘルプはまだ「品目にならない」と書いていました。書き出す前に一覧で知らせるのは A.I. のプログラムだけです。

## [0.5.19] — 2026-11-03

### Added

- **ココフォリアのチャットパレットにDPの計算式を追加しました。** マトリックス動作、技能・専門化、武器攻撃、呪文・召喚などに技能と能力値の値、修正、合計を添え、計算済みDPの内訳を確認できます。

- **ココフォリア用のドローン・ヴィークルコマ書き出し**：所有する機体ごとにコマをコピーできます。能力値、身体・マトリックスCM、操縦・搭載武器・搭載オートソフトの判定を含みます。

- **FVTT 書き出しに収束具・クリッターパワー・秘術を追加しました**：収束具（気の収束具を含む）は装備として、感染者・クリッター・ケンタウロスなどのパワーはクリッターパワーとして、秘術とエコーはそれぞれの項目として書き出します。これまでは FVTT に取り込むと、どれも入っていませんでした。生得パワーが書き出されるようになったため、書き出し前の確認画面で「生得パワーが含まれない」とは表示しなくなりました。

- **使い方のページに操作の動画**：作り始めの流れ（優先度・メタタイプ・能力値）、書き出しメニューからのコピー、キャリアモードの報酬と成長を、短い動画で載せました。動きを抑える設定のブラウザでは最後の場面だけを表示します。動画は `scripts/capture-manual.mjs` が写真と一緒に撮り直します。

- マニュアルに、書き出した .chum5 を「読込」で戻す操作の短い動画を足しました。

- **マトリックス系詳細チャットパレットを選べるようにしました。** 書き出しメニューのチェックをONにすると、ココフォリア・ユドナリウム・チャットパレットコピーに21種類の動作を、DP・リミット・動作種別・日本語版参照ページ付きで出力します。既定はOFFで、設定はブラウザーに保存します。

- **Role&Roll Vol.210–229 translation coverage.** Add the available catalog
  entries and issue-specific Japanese names from Masaki Nishigami’s published
  list for Vol.210–214 and 217–229, including weapon modifications, echoes,
  adept powers, spirits, spells, and Matrix equipment. Preserve previously
  entered magazine pages and names; record the 38 headings, rules, and items
  without a catalog counterpart as unresolved rather than inventing game data.

- **Role&Roll Vol.230–231 translations.** Add Chrome Flesh’s eight implants
  from Vol.230 and Kill Code’s eight listed items from Vol.231, including both
  Fuchi Cyber N/EX models and the grenade’s gear and weapon records. Keep the
  source article’s planned-publication status for Vol.231 in the data notes
  and leave unreported magazine pages blank.

### Fixed

- **Critter Powers タブで買ったパワーの効果を .chum5 に書き出すようにしました**：これまでは Chummer で開いても、買ったパワーが効いていませんでした（Bandersnatch の Evolved Reflexes でイニシアティブのダイスが増えない、など）。Chummer は開くときにパワーの効果を作り直さないため、資質が付けるパワーと同じく、効果そのものを書き出すようにしました。

- **.chum5 を Chummer で開いたときの「Orphaned Improvements」を直しました**：ドワーフの生活費やシェイプシフターの能力値など、種族そのものが持つ効果の持ち主（種族の id）を書き出していませんでした。そのため Chummer が開くときに、これらを孤立した改良として消すかどうか尋ねていました。

- **.chum5 の書き出しに生来の武器を含めるようにしました**：感染者の牙と爪、シェイプシフターの噛みつき、クリッターパワーの爪などを、Chummer が自分で作るときと同じ形（武器と、その持ち主を指す改良）で書き出します。これまでは Chummer で開くと、これらの武器がありませんでした。

- **Chummer の .chum5 にある説明欄の文字化けを直しました**：Chummer では描写・背景・コンセプト・メモ・GM メモを RTF 形式で保存します。これまではその RTF をそのまま読み込んでいたため、画面と FVTT 書き出しに `{\rtf1…` のような文字列が出ていました。読み込み時に平文へ変換するようにしました。すでに読み込んだキャラクターは、.chum5 を読み込み直すと直ります。

- **書き出しメニューからのコピーが見えるように**：ココフォリア・チャットパレット・召喚体やドローンのコマをコピーすると、「書き出し ▾」ボタン自体に 2 秒ほど「コピー ✓」が出ます。これまでは押した項目の上に出ていましたが、メニューがすぐ閉じるので見えませんでした。ボタンの幅は変わらないので、周りのボタンもずれません。

- シートタブで「書き出し ▾」を開くと、メニューが画面の右からはみ出して最後の項目が切れていたのを直しました。はみ出すときはボタンの右端に揃えて開きます。

- **FVTT 0.36.3 以降で武器のダメージが 0 になるのを直し、素手攻撃を追加しました**：FVTT の取り込み処理は 0.36.3 からダメージを読む項目を変えたため、こちらが書き出した武器はダメージ 0 で入っていました。新旧どちらの項目にも書き出すようにしました。あわせて、Chummer と同じく素手攻撃（Unarmed Attack）を武器として書き出します。素手と生来の武器は、FVTT 側で筋力が変わるとダメージも追従します。

- **感染者の牙と爪が武器タブに出るようにしました**：ヴァンパイアの噛みつきやグールの爪など、感染者の資質（30 件）が持つ生来の武器を読んでいませんでした。資質を取ると武器タブに並び、FVTT 書き出しにも含まれます。

## [0.5.18] — 2026-11-01

### Added

- **A focus can be made for a tradition.** Power, Spellcasting, Counterspelling,
  Sustaining and the other foci Chummer asks a tradition for on bonding get a
  tradition box on the Foci tab. The pick is kept, written to Chummer as it
  writes it (the focus's extra and a Tradition improvement), and read back on
  import. It changes no number, in Chummer either.

- **Qi foci, enhancements and the Black Market Pipeline get a '?'.** The Qi
  focus one gives the price, the binding karma and how much power a Force
  holds; the enhancement one, its karma and the Way and power it needs; the
  pipeline one, the Availability bonus, the per-item discount and that both
  picks are needed. Until both are picked, the pipeline says so.

- **Powers that name a sense, an element or a toxin take it.** Improved Sense,
  Toxic Strike, Elemental Strike, Elemental Weapon and Elemental Body get a
  text box on their row (the elements are offered as suggestions); the word
  is kept on the sheet and written to Chummer. A mentor that gives one free
  (Dog, Raccoon, Pollution) no longer has nowhere to put it asked for.

### Changed

- **The manual covers mentor spirits.** The section on qualities says where the
  mentor spirit (or paragon) picker appears, which of its effects count, and why
  it gives the page instead of the advantage and disadvantage text.

### Fixed

- **Bioware is no longer lost when an exported character is opened in
  Chummer.** Chummer keeps bioware among the cyberware, marked as bioware,
  and has no separate list for it. The export wrote one, so in Chummer every
  piece of bioware was gone, with its price and its essence.

- **精霊コマをココフォリアに貼り付けられるようにしました。** 束縛済み精霊と登録
  スプライトを 1 つの JSON 配列でコピーしていましたが、ココフォリアは 1 回の貼り付けで
  1 コマしか受け取らず、配列は 1 体でも拒否します。書き出しメニューに 1 体につき
  1 つ `精霊コマ：<名前>` のボタンを出し、1 体ずつコピーするようにしました。

- **Critical Strike works.** The power now asks for its melee skill (Astral
  Combat, Blades, Clubs, Exotic Melee Weapon or Unarmed Combat) and adds 1 to
  the DV of that skill's weapons. It used to offer no pick and add nothing.
  With Death Dealer (Adept) on the same skill the two add up, as in Chummer.

- **Enhanced Accuracy (skill) works.** The power now asks for its combat
  skill (Unarmed Combat excluded, as in the data) and adds 1 to the accuracy
  of that skill's weapons. It used to offer no pick and add nothing, whether
  bought or given free by a mentor (Dragonslayer); the mentor's choice now
  offers the skills too.

- **Chummer no longer treats an exported character as an old save.** The
  export wrote "Chummer Web" as the Chummer version, which Chummer reads as
  0.0.0, so it ran every fix-up meant for old saves on the file. It now writes
  the Chummer version the export is made for (5.226.0).

- **Gear, weapons, armor, ware and vehicles open in Chummer with their prices
  and numbers.** Chummer reads an item's price, availability, essence, armor,
  damage, AP, accuracy and vehicle stats from the save only, never from its
  data, and the export did not write them. They are now written as Chummer's
  own saves have them, from the data. A price you set yourself is kept, and a
  piece that came with its parent is written free, as Chummer writes it.

- **An exported lifestyle keeps its price in Chummer.** Chummer reads a
  lifestyle's cost, dice and multipliers, and a lifestyle quality's
  multipliers, from the save alone. It filled them in from its data only for
  saves older than 5.197, so once the export said 5.226 its lifestyles opened
  at 0 nuyen. The export now writes them as Chummer's own save does.

- **Rated gear, ware and vehicle mods keep their price and essence in
  Chummer.** Chummer saves an item's highest rating as `maxrating`, which its
  data calls `rating`, and caps the chosen rating at it. The export did not
  write it, so in Chummer an Orthoskin R2 came out at rating 0, free and with
  no essence cost. A vehicle's off-road handling, acceleration and speed are
  written too.

- **An exported metatype keeps its own bonus in Chummer.** Chummer runs a
  metatype's bonus once, when the character is made, and keeps what it made
  instead of running it again on load. The export wrote none of it, so a Dwarf
  opened without its +20% lifestyle cost (Rez0luti0n paid 317 nuyen less in
  Chummer than here) and a Troll without its reach. It now writes those
  improvements as Chummer's own save has them.

- **More adept powers work when the export is opened in Chummer.** A power's
  effects are written at its levels bought plus its free ones, as Chummer
  makes them, and a power a mentor gives free (Berserker's Pain Resistance,
  Shark's Killing Hands) gets its effects too, not only its row. Master
  Archer's dice for bows and Critical Strike's DV for the picked skill are
  written as well. Chummer's test saves: 69 of 75 power effects, up from 62.

- **An exported quality keeps its karma in Chummer.** Chummer reads what a
  quality cost and whether it is negative from the save alone, so the export's
  qualities opened free and all positive (Soma came out 8 karma short). The
  export now writes the karma, the type and a quality's discount the way
  Chummer's own save does.

- **A style's free specialization stays free in Chummer.** With "free
  martial art specialization" on, the specialization a style offers is
  written free and tied to the style, so Chummer neither charges for it nor
  keeps it once the style is removed. Styles that offer theirs for several
  skills (Firefight, Gun Kata, The Cowboy Way, Kreussler Fencing) now make
  it free on each of them, and list it in the martial arts picker.

- **A vehicle mod Chummer was told is free stays free**: Chummer's "free item" tick saves a mod at a
  cost of 0, and the `.chum5` import charged the catalogue price for it instead (a GridLink, 750¥).
  It is read as free, shown as free on the vehicle, and written back the same way.

- **Gear inside an optic is kept**: a Polychromic Lens in Contacts, or other gear that names an optic as
  its host, stays there on import, is charged for and shows under the optic, where it can be added and
  removed. It used to vanish without a word. Gear that does not go in an optic is carried on its own,
  and the import says so.

- **The Qi focus note gives the right binding karma**, Force × 2 — the number
  the engine charges and Chummer's default. It still said Force × 1.

- **A character built by Sum to Ten or Point Buy no longer stops Chummer with
  a settings question.** A save often names its settings Standard whichever
  way it was built, and the export pointed Chummer at its Standard preset,
  which is for Priority. It now points at the preset for the character's own
  build method (Sum-to-Ten, Point Buy).

- **A focus bought but not bonded is no longer lost on import.** Chummer
  keeps such a focus in the gear list with no bonding, and the import dropped
  it with its price and said nothing. It now comes in as a focus not bonded:
  its price is counted, but it costs no bonding karma, gives no bonus and does
  not count against Magic. A "Bonded" tick on the Foci tab (and on a Qi focus
  that carries a power) bonds it, and the export writes it back unbonded.

- **The gear a vehicle comes with reaches Chummer.** The Medkit in a
  Shiawase Caduceus or a CrashCart Medicart, and the autosofts a drone is
  sold with, now leave in the `.chum5` the improvements Chummer makes when it
  buys the vehicle. Gear put in a vehicle afterwards still leaves none, as in
  Chummer.

- **A weapon an implant or a metatype grants carries its data in the export
  too.** Spurs, claws and a centaur's kick now go to Chummer with their
  availability, concealability and book, from the data file, still at no cost.

## [0.5.17] — 2026-10-26

### Added

- **The mentor and paragon picker lists what the mentor does**, as the engine
  applies it: the advantage's fixed effects (`トラッキング +2`,
  `ダメージ抵抗 +2`), and with the disadvantage the negative qualities it
  grants (Eagle's allergy, Gambler's Distinctive Style, Tohu Wa-Bohu's
  Driven).

### Changed

- **Mentor spirits and paragons no longer show the advantage and disadvantage
  text.** That text is the rulebook's own, so the picker gives the page (the
  English edition's), says the advantage is applied, and points to the
  rulebook for the disadvantage.

## [0.5.16] — 2026-10-26

### Added

- **Role&Roll Vol.224: Invocation and Summon Great Form Spirit.** With the
  issue ticked they show as 大召霊術門 and グレートフォーム召喚, and the
  ritual can be picked with Street Grimoire off.

- **Role&Roll Vol.228: Data Trails' cyberdeck modules and device
  modifications.** Ticking the issue lets you pick the six modules, the
  electronic parts and the 31 device modifications with Data
  Trails off, and shows them by the magazine's names.

### Changed

- **Only the Role&Roll issues with data are in the book list.** The folded
  Role&Roll group now lists an issue once it has a translated item — for
  now Vols. 224, 228 and 229 — instead of all 29 checkboxes, most of which
  did nothing. Other issues appear as their data is typed in.

## [0.5.15] — 2026-10-25

### Added

- **A spell's or a complex form's pick explains itself with "?".** Increase
  [Attribute]'s attribute, a spell's typed pick and Infusion of [Matrix
  Attribute]'s attribute say that each pick is a spell or form of its own,
  taking its own free slot or karma, and that a second one with the same pick
  is dropped.
- **The manual walks through life-module creation.** The new section on the
  priority tab takes the five stages, the module's choices and where the
  skill overflow goes, and says what is not done yet. The spell and complex
  form sections say how a spell that picks something is counted.

- **ライフモジュール:** 知識・言語技能の上限超過分を、別の知識・言語技能へ無償で配分できるようにしました。配分の検証と保存復元にも対応します（本アプリの独自ルール）。

- **呪文の選択**: 呪文の欄で、Increase [Attribute] の能力値や [Element] Wall の対象を選べるようにしました。
  選ぶ呪文は覚えたあとも一覧に残り、能力値ごとに別の呪文として足せます。
  呪文名には選んだものを括弧で添えます（ココフォリアのチャットパレットと Foundry VTT 書き出しの fullname も同じ）。

### Changed

- **Nine critter powers read in Japanese.** From the core rulebook:
  顕現, 動物制御(Insect Type), 強化感覚(生体ソナー) and 念動(Infected) — the
  book has no word for the insect variant, and Infected stays English. The
  five hidden powers that grant a skill take the rulebook's skill category
  names (戦闘系能動技能 and the rest).

- **The nine homunculi read in Japanese.** Each takes the core rulebook's
  word for its material from the barrier rating table (p.197), so
  Homunculus (Fragile) reads ホムンクルス(壊れやすい素材) and Homunculus
  (Hardened Material) ホムンクルス(特殊硬化材).

- **Names from books with no Japanese edition read in English.** 241 of our
  own translations reached only such books — 97 spells, the supplements'
  mentor spirits, lifestyles, martial arts, complex forms, most of their adept
  powers and echoes, and a few spirits, traditions and magic arts — and they
  now read in English like the rest of those books, as does Run Faster's
  Metavariant on the metatype tab. Three category names that are core terms
  (加速値, 強靱力, 助力) keep their Japanese.

### Fixed

- **Armor and its mods take effect when Chummer opens the export.** A piece
  of armor or an armor mod now leaves the improvements its bonus makes at its
  rating (Fire Resistance, Nonconductivity, Chemical Protection, a mask's
  limit modifier), under its guid, which the export now writes. Armor not
  worn leaves them disabled, as Chummer keeps them. A bonus's `unique` name
  now goes on its improvements too, so two pieces of the same protection do
  not stack. Over Chummer's 34 test saves the export now reproduces 61 of 95
  armor improvements; the rest are limit modifiers whose rows those saves
  never kept, and YNT Softweave, which today's data gives no bonus.

- **.chum5 のフォーカスと専門化**: フォーカスを結ぶカルマの割引（The Artisan's Way、The Warrior's Way など）と、格闘技スタイルや Electroception が選ばせる専門化を、.chum5 書出の改善効果に書くようにしました。
  これまでは Chummer でキャリアを進めると、割引や専門化の選択肢がありませんでした。

- **A drake's Hardened Armor counts when Chummer opens the export.** Chummer
  never runs a bonus on load, and the `.chum5` carried none of the
  improvements the powers a quality grants make, so the armor, a picked
  element and Dual Natured's astral skills did nothing there. They are now
  written as Chummer itself writes them, checked against a file Chummer
  5.226.177 saved. The quality's own effects (attribute raises and the like)
  are still not written; the export guide says so.

- **Bonded foci take effect when Chummer opens the export.** A focus now
  leaves the improvements bonding it makes, at its force: a Weapon Focus's
  dice on the weapon it is bound to, a Power Focus's, a Spellcasting
  Focus's, an Alchemical Focus's skill. A Qi focus gives an adept's power
  its free points, on a rating 0 power row when the power was not bought.
  The `<focus>` pointer now has a guid of its own rather than its gear's,
  as in Chummer's saves. A focus's tradition is not written yet: this app
  does not record one.

- **Free power levels land in Chummer.** A mentor spirit's, a quality's or
  a Qi focus's free levels name a power by name; when the character had not
  bought it, Chummer had no power to put them on. The export now adds the
  power at rating 0, as Chummer itself does: Eagle's Combat Sense,
  Dragonslayer's Danger Sense. A free power's own pick (Dragonslayer's
  Enhanced Accuracy skill) now goes out as its extra, and comes back from a
  file Chummer wrote. Over Chummer's 34 test saves the export now writes the
  same rating 0 powers in six of the seven that have any.

- **Gear takes effect when Chummer opens the export.** An item now leaves
  the improvements its bonus makes at its rating, with its extra as the
  pick: a Fake License's license, a Fake SIN's or an autosoft's text, a
  magical supply's tradition, a Gas Mask's immunities, a Medkit's limit
  modifier. What armor carries is disabled while the armor is not worn.
  Over Chummer's 34 test saves the export now reproduces 180 of 208 gear
  improvements; the rest are limit modifiers whose rows those saves never
  kept, foci, gear in a vehicle and items the import cannot read.

- **Chummer 書き出し**: ライフスタイル資質の選択テキストの改善効果を `.chum5` に保存し、Chummer で開いたときにも選択内容が反映されるようにしました。

- **A Made Man from a Chummer save keeps its own contact.** The import looked
  for the quality's data id in `<sourceid>` and `<guid>`, but Chummer saves it
  in `<id>`, so the contact Made Man added came back as a paid contact and
  the quality added a made-up second one (Ushi Resub). The export now also
  writes what Made Man's bonus makes for Chummer: the contact's forced
  loyalty, free and group flags, and the Made Man improvement.

- **.chum5 の魔法の制限**: 使えなくなる技能（Null Wizard、Dedicated Spellslinger、Chain Breaker など）、呪文・精霊の種別の制限（Elementalist、Apprentice、伝統 Toxic など）、呪文の種別ごとのドレインとダメージ（Death Dealer、Hedge Witch/Wizard）、資質が足す精霊（Chain Breaker、Dark Ally）を、.chum5 書出の改善効果に書くようにしました。
  これまでは Chummer で開くと、これらの制限が外れていました。
- **.chum5 の伝統**: 伝統の効果（Pariah の使えない技能、Missionist の呪文の種別など）を .chum5 書出に書くようにしました。
- **呪文の種別を選ぶ資質の .chum5**: Apprentice・Elementalist・Hedge Witch/Wizard の `<extra>` を、Chummer と同じく「選んだ呪文の種別, 精霊」（例 `Combat, Spirit of Air`）で書くようにしました。Elementalist の種別は改善効果の側にも書きます。これまでの形のファイルも読めます。

- **Adept powers and the mentor spirit take effect when Chummer opens the
  export.** An adept power now leaves the improvements its bonus makes at
  its rating (Improved Reflexes, Improved Ability, Combat Sense and the
  rest), and its guid, which they name. The mentor spirit leaves its own
  bonus's and each picked choice's, free power levels included for an
  adept. Over Chummer's 34 test saves the export now reproduces 62 of 75
  power and 37 of 51 mentor improvements; the rest come from older Chummer
  data.

- **Exceptional Attribute, Impaired Attribute, Infirm and Metagenic
  Improvement change attribute limits when Chummer opens the export, and a
  quality that opens MAG or RES says so.** `specificattribute`,
  `selectattributes` (each pick, an Infected's four included) and
  `enableattribute` now leave their Attribute improvements. The import no
  longer takes the MAG a vampire's `enableattribute` opens for one of its
  attribute picks. Over Chummer's 34 test saves the export now reproduces
  323 of the 342 quality improvements; the rest come from older Chummer data
  or import limits.

- **A Magician's or Adept's export opens with its tab and skills unlocked in
  Chummer, and a Wanted keeps its text.** The talent priority's quality was
  missing from the `.chum5`, and no quality wrote the improvements its bonus
  makes, which Chummer reads instead of running the bonus on load. The
  talent's quality is now written as Chummer's priority form adds it, and a
  quality's tabs, unlocked skills, picked text and skill bonuses leave their
  improvements. Over Chummer's 34 test saves the export now reproduces 127 of
  the 342 quality improvements Chummer saved, up from 5.

- **A mentor spirit, notoriety and an essence multiplier from a quality take
  effect when Chummer opens the export.** Mentor Spirit now leaves the
  improvement that ties it to the `<mentorspirit>` row, and a quality's
  notoriety and cyberware / bioware essence multipliers leave theirs —
  Gremlins' from its first take only, as Chummer does. A quality the metatype
  grants (an Uneducated) leaves its improvements too. Over Chummer's 34 test
  saves the export now reproduces 167 of the 342 quality improvements.

- **Many more quality effects work when Chummer opens the export: Celerity's
  speed, Quick Healer's recovery, Consummate Professional's street cred,
  Shiva Arms' limbs, Fame, Ambidextrous and the like.** Every
  `AddImprovementCollection` tag that is one number (86 of them) now leaves
  its improvement, as do condition monitor, movement, sprint, limb, lifestyle
  cost, skill category / group, restricted gear, living persona and seeker
  bonuses. A quality `<addqualities>` grants (Pie Iesu Domine's High Pain
  Tolerance) is now written as a quality of its own, tied back to the
  granting one. Over Chummer's 34 test saves the export now reproduces 265 of
  the 342 quality improvements.

- **A Technomancer's export carries the Living Persona in Chummer, and
  Impassive and Prototype Transhuman take effect there.** A quality's
  `addgear` now writes the gear it gives along with the Gear improvement
  that ties it to the quality, `limitmodifier` writes the limit modifier and
  its improvement, and `prototypetranshuman` leaves its improvement. A Dead
  SIN's Fake SIN is left out: this app stocks that gear, so it would read
  back as bought. Over Chummer's 34 test saves the export now reproduces 276
  of the 342 quality improvements.

- **College Education, School of Hard Knocks, Uneducated and Jack of All
  Trades change skill costs when Chummer opens the export.** A quality's
  karma and point cost tags (all 27 Chummer has, from attributes to skill
  specializations) now leave their improvements with the bounds and the
  condition Chummer reads. Over Chummer's 34 test saves the export now
  reproduces 206 of the 342 quality improvements.

- **.chum5 の Neural Amplifiers など**: 能力値に結びついた技能をまとめて上げるウェア（Neural Amplifiers、PuSHed、Qualia）の効果を、.chum5 書出の改善効果に書くようにしました。これまでは Chummer で開くと技能が上がっていませんでした。

- **Chummer 書き出し**: Resonant Stream: Technoshaman の「スプライトを縛れる」改善効果を `.chum5` に保存し、Chummer で開いたあともスプライトを縛れるようにしました。

- **Implants take effect when Chummer opens the export.** Wired Reflexes'
  reaction and initiative, muscle and cerebral boosters, a Mnemonic
  Enhancer's limits and skills, toxin and pathogen resistances and the rest
  now leave the improvements their bonus makes, worked out at the implant's
  rating, with the skill picked for a Reflex Recorder or a Cyberlimb
  Optimization. Over Chummer's 34 test saves the export now reproduces 51 of
  85 cyberware and 112 of 113 bioware improvements; the rest come from older
  Chummer data.

- **複合体の選択**: Infusion / Diffusion of [Matrix Attribute] を、マトリックス能力値ごとに別の複合体として覚えられるようにしました。
  これまでは 2 つめ以降が重複として外れ、一覧からも足せませんでした。

- **A long catalog category no longer runs off a phone screen.** The armour
  category 高級ファッション志向のアーマー・クロージング was one unbroken chip
  wider than a 320px screen; category chips now wrap inside themselves.

- **A mentor spirit gives one choice per box, as in Chummer.** Every choice
  but `set="2"` is one pick: Berserker's adept now takes one of its three
  "Adept:" choices instead of all three, and a mystic adept one of the
  Magician / Adept pair. The picker clears the other choices of the box.

- **Mentor's Mask**: 2019 年より前の Chummer で導師精霊に印を付けて取った Mentor's Mask を、資質 Mentor's Mask として取り込むようにしました。
  これまでは印が読まれず、パワーポイント +1 が数えられずに「パワーポイントの使いすぎ」が誤って出ていました。
- **.chum5 のドレインとフェイディング**: 資質などが呪文のドレインや複合体のフェイディングを変える効果（Mentor's Mask、Resonant Stream: Machinist など）を、.chum5 書出の改善効果に書くようにしました。

- **Data Trails' Redundancy reads in English, and Mystic Adept takes its
  middle dot.** The complex form, the A.I. quality and the A.I. metatype of
  that name showed our own coinage 冗長化; Data Trails has no Japanese edition,
  so they now read Redundancy like the rest of the book. The talent picker,
  its help and an engine message wrote `ミスティックアデプト` where the data
  and the Excel import/export print ミスティック・アデプト.
- **A duration reads 効果時間, as the glossary has it.** The spell and complex
  form help and a drug's duration on the sheet, the text export and the
  custom drug form wrote `持続`.

- **呪文の選択**: Increase [Attribute] の能力値や Detect [Life Form] の対象など、呪文を覚えるときに選ぶものを持つようにしました。
  能力値ごとに別の呪文として覚えられ、.chum5 の読み込みで 2 つめ以降が重複として外れることはなくなりました（Chummer のテスト用セーブ resub では 8 件中 2 件が外れていた）。
  書き出しは選んだものを `<extra>` に書き、Chummer が呪文から作る改善効果も書きます。

- **Chummer 取り込み:** Serpent などのセーブで端末に入っていない Mapsoft 等のアプリを、価格と対象を保ったまま取り込みます。装備画面から端末へ配置できます。

- **.xlsx の呪文の選択**: .xlsx書出で、Increase [Attribute] の能力値や Detect [Life Form] の対象を呪文名の後ろに括弧で書くようにしました（複合体のマトリックス能力値も同じ）。
  これまでは選んだものが落ちていました。読込でも括弧を外して読み戻し、能力値は日本語名（筋力）でも略号（STR）でも読めます。

## [0.5.14] — 2026-10-24

### Added

- **The attributes tab shows what essence loss left of Magic and Resonance.**
  With cyberware, the MAG / RES row now gives the lowered minimum and
  maximum beside the total (for example "/3, essence loss: min 0, max 3"),
  and its help explains why. The slider stays on what was bought.

- **Three more "?" tips.** A critter power's stats line (which value is which,
  and why some are blank), an A.I. program's row (what the category prices,
  what "requires" asks, the autosoft target, why a program a quality gave
  cannot be removed) and the mentor spirit picker (what is computed, and that
  the disadvantage is not).

- **"?" tips for electronic parts and two checkboxes.** The parts panel says
  how parts are counted (quarter-packs, remaining, reserved), what each source
  gives and what the history keeps; each electronic modification explains its
  status and how many packs it needs. The Home Node and black-market boxes
  now explain themselves with a "?" instead of a hover-only `title`.

- **The sheet tab and two quality pickers explain themselves with "?".**
  Initiative, condition and limits on the sheet open the same breakdown the
  sidebar gives. A quality's expertise says that the specialization is free,
  counts +3, needs the skill at 1 or more and replaces the one already there;
  a Matrix-action pick says where its bonus goes and that an unlisted action
  can be typed.

- **Two life modules can each name their own megacorp for Records on File.**
  Corp Teen and Mr. Johnson, say, now give two takes of the quality, each
  with the target its module chose, instead of a conflict error. The takes
  sit as separate rows on the qualities tab and survive a `.chum5` round
  trip.

- **Buy more levels of a quality a Life Module gave.** A module's free
  High Pain Tolerance 2 used to make buying a third level an error. Now the
  bought level stacks on the granted ones, as in Chummer: only it costs
  karma, and the quality's limit counts both. The picker leaves only the rest
  of the cap to buy and says how many free levels are held.

- **The manual explains career mode and a table's own settings.** Career mode
  gets a screenshot of the reward log and the spend breakdown, how raises,
  qualities, MAG / RES and Street Cred are paid for in play, and what going
  back to creation does to the starting point. A new section shows how to load
  a Chummer settings file or a whole settings-and-customdata folder. Every
  screenshot was retaken so the "?" tips added since v0.5.13 show.

- **The manual now covers the tabs only some characters see.** Spells, adept
  powers, spirits, foci, complex forms, sprites, an A.I.'s programs and critter
  powers each get a screenshot and a short guide, with a table of which talent
  opens which tab. The other screenshots were retaken on v0.5.13.

- **Each take of a quality keeps its own text.** Records on File taken
  against two megacorps used to share one name between the takes. Now each
  take has its own box and its own row, as in Chummer: Records on File,
  Pilot Origins, Close Combat Mage, Illusionist and Busted Cyberware. Deleting
  one take keeps the others' texts, and a `.chum5` writes and reads each
  take's `<extra>`.

- **Innate qualities that can go, go.** During creation the qualities tab can
  take off a metatype's removable quality (a shapeshifter's Uneducated, a
  Wakyambi's Celerity) for its value the other way round, as Chummer does:
  Uneducated costs 8 karma to lose, Celerity gives 6 back. The `.chum5` keeps
  it as Chummer's own "removed at chargen" row, and "Restore" brings it back.

- **Switch a shapeshifter between its two forms.** The attributes tab has a
  "Current form" choice. In the metahuman form, dice pools, limits,
  condition monitors, initiative and movement are worked out from that
  form's attributes; the animal's own values stay beside them on the tab and
  the sheet. Points and karma are unchanged, since both forms share them.

### Changed

- **Attribute and skill rows say everything on their "?".** The hover-only
  hints on the sliders repeated what the row's "?" already said and are gone.
  What "of which karma" means, a specialization bought with karma and a
  knowledge or exotic skill's creation cap are now lines on that "?". A
  skill group's karma field no longer shows the single-skill price.

- **The gear tab's hover-only hints are "?" tips now.** A player-set price,
  stacking armor, a drug's "in use" box, putting gear into a container and
  raising a lifestyle's points explain themselves with a "?" that opens on
  tap and is read out. The generic rating, quantity and wireless hints are
  dropped rather than given a "?" on every row.

- **Magic, ware, priority and sidebar hints are "?" tips.** A ware's essence
  discount and grade, the karma-to-nuyen slider and the sidebar's "Chummer
  difference" explain themselves with a "?". Hover-only hints that repeated
  a tip already on screen (initiation / submersion grade and discounts, an
  adept's bought points) or only said what Force and Level are, are gone.

- **Each tab says what it is for, in a line at its top.** The tab bar and the
  gear kinds used to explain themselves only on hover; the open one's line is
  now visible text. Five of those lines were also corrected (Rigger, essence,
  Force, binding, vehicle skills).
- **Buttons in the tabs explain themselves where it matters.** The four build
  methods share one "?", and the priority table's "?" says picking a taken
  letter swaps it. Burning Street Cred and rebaselining qualities have a
  "?"; an A.I. program says in words why it cannot be added yet. A quality's
  remove / restore buttons are named after the quality for screen readers.
  Hover hints that only repeated the button are gone.

- **The toolbar, the settings and the export menu explain themselves with
  "?".** Import, share, career, print, the sheet-URL import, every export
  format, loading a settings file or folder and the rulebook switches each
  have a "?" that opens on tap and is read out. Opening one inside the export
  menu keeps the menu open. Undo and redo announce their shortcuts. Hover
  hints that only repeated a button (duplicate, delete, the footer links) are
  gone. With this, hover-only `title=` explanations are gone from the app.

### Fixed

- **A career raise of Magic or Resonance is priced from the value after
  essence loss.** An adept with cyberware at MAG 1 out of 3 bought paid for
  the next level as if raising MAG 4 (20 karma); Chummer charges the next
  value, MAG 2 (10 karma). The loss is the one on entering career, so
  cyberware installed later gives no karma back for raises already paid.

- **Each career raise of Magic or Resonance keeps the essence loss of its
  own day.** Cyberware installed between two raises now makes only the later
  raise cheaper, as in Chummer, instead of being ignored until the next
  creation. Characters already in career keep the price they had for the
  levels raised so far.

- **Essence loss lowers the minimum of Magic and Resonance, as in Chummer.**
  An adept or technomancer with cyberware paid for karma levels of MAG or RES
  as if they sat on the talent's full minimum. Chummer stacks them on the
  minimum that essence loss lowered, so they cost less: one level above a
  minimum of 2 with 2 points of loss is 5 karma, not 15. And a loss deeper
  than the minimum no longer takes the bought levels with it. Three of
  Chummer's test characters (Gangerbean, SCSi, Bastion) now agree on their
  karma and their Magic or Resonance.

- **A shapeshifter's bite says whose it is.** Bite (Vulpine Form) on a
  Vulpine in Human form was listed as coming from Human. It now names the
  animal, Shapeshifter: Vulpine.

## [0.5.13] — 2026-10-23

### Security

- **A formula in uploaded custom data can no longer write warnings to the
  server log.** A string literal with an invalid escape made the parser print
  a `SyntaxWarning`; the expression was refused, but the warning reached
  stderr. The evaluator also refuses an operator it has no rule for instead of
  computing it as `%` (`2**3` came out as 2), although no caller allowed one.

## [0.5.12] — 2026-10-21

### Added

- **The Cyberware tab explains its own lines.** The summary says which
  figures are the cyberware's and which are totals, the limb-average line
  says how the body's STR / AGI is averaged over six locations, and the
  Redliner boxes say what they add to the limb count.

- **The contact, spell and complex form point lines explain themselves.** The
  "?" says where the free points or slots come from (Charisma × the settings
  multiplier, the talent picked in the priority table, what qualities add) and
  that anything past them is bought with karma.

- **The Life Module panel explains its karma, caps and overflow.** The module
  karma line says the cost comes out of the creation karma and what the free
  quality points do; the skill-cap line and each overflow say how far module
  grants count and where the excess can go. A "?" stays usable on a career
  character, whose history is read-only.

- **An owned quality's karma explains itself.** The "?" says that a
  positive quality costs the karma and a negative one gives it back, and,
  where they apply, why the price differs from the table, that an attached
  quality is free and cannot be removed here, and what career play charges.

### Fixed

- **Ticking two rulebooks in quick succession keeps both.** The second tick
  was built from a list the first had not reached yet, and saving it unticked
  the first book again. Each tick is now applied to the list as saved.

- **A complex form past the free ones shows the karma the settings file
  charges.** The Complex Forms tab said "× 4 karma" whatever
  `karmanewcomplexform` was set to, while the karma actually spent followed
  the setting.

- **A quality's bonus to a spell no longer reads as a book.** A character
  with Quick Healer was warned that Heal came from a book called "Quick
  Healer", because the dice-pool row it adds names the quality as its
  `source`. The out-of-book check now counts only book codes, and keeps every
  source a name has rather than the last one it walked past.

- **Two quick adds to the same list no longer undo each other.** An edit made
  while the previous one was still being saved could be taken for "the same
  control, one step on" when both added a different item to a list, and
  saving it removed the first item. Such an edit is now dropped instead, as
  any other edit that would undo the one in front of it.

### Security

- **API answers keep their `Referrer-Policy: no-referrer` behind the bundled
  Caddy, and pages no longer say `X-Powered-By: Next.js`.** Caddy set the page
  referrer policy on every response, overwriting the API's stricter one; it is
  now only a fallback. Next's `X-Powered-By` header is switched off.

## [0.5.11] — 2026-10-21

### Changed

- **複合体の効果時間 Instant を、呪文と同じ「即時」と表示するようにしました。**
  これまでは「瞬間」でした。コアルールブックの効果時間は即時・維持・永続の 3 つで、
  呪文と複合体で同じ語を使います。呪文のヘルプの「持続（瞬間／維持／永続）」も
  「即時」に直しました。

- **技能タブの見出しを、コアルールブックどおり「戦闘系能動技能」「身体系能動技能」などにしました。**
  これまでは「肉体技能」「対人技能」「操縦技能」など、本と違う語が混じっていました。
  社交・技術・魔法・共振力・ヴィークルも「〜系能動技能」です。購入一覧などに出る技能の分類名
  （「戦闘能動」など）も同じ語にそろえました。

- **ヴィークルの武器マウントとリガー・コマンド・インターフェースを、コアルールブック（p.467）の名前で表示するようにしました。**
  武器マウントの大きさ Standard と Heavy は「武器マウント」「大型武器マウント」、改造の Rigger
  Interface は「リガー・コマンド・インターフェース」（これまでは「リガーインターフェイス」）です。
  HK 227・AK-97・FN HAR・RPK HMG は、本と同じく英字の名前のままです。

- **The translation glossary lists a critter power's durations.** 常時 and
  特殊 join 維持 and 永続, as the core rulebook gives them (p.401); the sheet
  already showed these words.
- **The translation glossary gives a critter power's Auto action as 自動,**
  beside 複雑 and 単純, as the core rulebook prints it; the sheet already
  showed 自動.
- **The translation glossary heads a power's action 動作, not タイプ.** In the
  core rulebook タイプ is the マナ／物理 field.

- **The translation glossary gives a spell's Instant duration as 即時.** It
  said インスタント, from the Foundry VTT translation; the core rulebook says
  即時, which the sheet already showed.

- **導師精霊の「長所」「短所」を、コアルールブックの見出しどおり「利点」「欠点」にしました。**
  あわせて、利点の日本語を本の文にするという方針をやめ、利点・欠点とも自前の要約にしました。
  本文を再録しないという NOTICE の約束に合わせるためです。本の文はまだ 1 件も入っていません。

- **呪文の射程 LOS を、コアルールブックどおり「視界内」と表示するようにしました。**
  これまでは「視認」（ヘルプでは「視線」）でした。範囲つきは「視界内（範囲）」です。
  あわせて「接触（範囲）」「自身（範囲）」の括弧も全角にそろえました。

### Fixed

- **Commlink dongles cite Shadowrun Codex p.202, not p.200.** The attack,
  stealth and stun dongles, the cable tap and the receiver are printed on
  p.202, after the weapon modifications on p.201.

## [0.5.10] — 2026-10-20

### Fixed

- **The "?" on the skills tab opens again.** Its box was cut off by the
  cell that shortens long skill names, so hovering showed nothing; it also
  wraps on a phone instead of running off the edge. The attribute rows get
  their one-line layout back (name, slider and total side by side), lost in
  the content-visibility change.

## [0.5.9] — 2026-10-20

### Added

- **Role&Roll issues as rulebooks.** Some issues of the Japanese magazine
  Role&Roll translate, under licence, parts of SR5 supplements that have no
  Japanese edition. Vol.213–241 now sit at the end of the settings' book list,
  folded under "Role&Roll" with how many are ticked. A ticked issue makes the
  items it reprints buyable even with their own supplement off, and shows
  their Japanese names — only while it is ticked, newest issue first; an item
  the Shadowrun Codex also prints keeps the Codex's name. A reprint whose page
  is not known shows its book alone ("RF / RR229").

- **Role&Roll vol.229: Oni and Koborokuru.** The first data: with the issue
  ticked, the two Run Faster metavariants read オニ and コロボックル.

- **Typing in an issue.** Rows go into
  `backend/data/role_and_roll/entries.tsv` as read off the magazine; the
  English name and the original book may be left empty, and
  `scripts/rr_resolve.py` finds the Chummer entry, or lists candidates. See
  `docs/role-and-roll.md`.

## [0.5.8] — 2026-10-19

### Changed

- **The toolbar's "Other formats" menu is now "Export" (書き出し).** Everything
  behind it exports a file or copies to the clipboard, so the label says what
  pressing it does. The manual's text and screenshots follow.

### Fixed

- **Threshold, Resonance and Health read as the glossary has them.** A drug's
  addiction threshold says 目標値, the skill category and the sheet say 共振力,
  and the spirit role says 身体. Banned-term checks and a context-aware
  glossary check keep them from drifting back.

- **The life-module notice says what actually happens.** A module is
  unavailable only when it uses unsupported mechanics, and every
  life-module character saved in Chummer, not only a resave of an export,
  imports as a career snapshot.

## [0.5.7] — 2026-10-18

### Added

- **The sidebar's other "+N" rows explain themselves too.** Fatigue resistance,
  memory, composure, judge intentions, dodge, surprise, unarmed DV and each
  action dice pool now have a "?" with the test's formula and the modifier,
  and the total dice where the attributes make up the rest of the pool.

- **The sidebar explains its spell resistance and damage resistance rows.** The
  "?" on each spell defence line gives that kind's formula, its modifier and
  the total dice. The one on damage resistance breaks the pool into BOD (an
  A.I.'s vehicle Body), armor and the modifier.

### Fixed

- **Judge Intentions reads 意図を測る and Composure 冷静, as the glossary has
  them.** The sidebar, the print sheet and the Cocofolia palette said 意図看破,
  and the print sheet alone said 沈着. Both are now banned terms.

### Security

- **HSTS now lasts a year.** The five-minute `max-age` the Worker started with
  becomes `max-age=31536000`, once the live site had been seen to work with it.

- **The public site asks browsers to come back over HTTPS only.** The
  Cloudflare Worker in front of Cloud Run adds `Strict-Transport-Security`,
  starting at five minutes so a mistake cannot stick. Self-hosted copies are
  unaffected: the header is set at the production edge alone.

## [0.5.6] — 2026-10-18

### Added

- **「クリッター・パワー」タブを足しました。** Infected・Dracoform の資質を持つキャラクターに出ます。資質が決めた分類（Infected・Drake）のクリッター・パワーを、それぞれのカルマで買えます。Chummer の Critter Powers タブと同じ扱いです。
  - 一覧に出るのは、前提条件（Infected の種類や、持っているほかのパワー）を満たしたものだけです。作成中は、前提を満たさないものや分類違いのものをエラーで知らせます。
  - 買ったパワーの効果は計算に入ります（Evolved Reflexes はイニシアティブのダイス +1 など）。カルマの内訳に「クリッター・パワー」の行が出ます。
  - Mystic Armor (Infected) はレーティングを、Animal Control などは対象を入力します。
  - シートとテキスト出力のクリッター・パワーの欄に並び、`.chum5` の読み書きにも対応しました。
  - その資質を外すと、買ったパワーも外れます。
  - Heavy Scales・Improved Natural Armor の「ほかのパワーのレベルを上げる」効果は、計算に入れていません。Chummer でもパワーの表示上のレーティングが上がるだけで、防具の値は変わらないためです。

- **導師精霊の短所を、長所と並べて表示するようにしました。** 導師精霊を選ぶと「長所：…」「短所：…」が出ます。これまで短所はどこにも出ていませんでした。コアルールブックの導師精霊は、長所を本の文、短所をその要約で日本語にできるようになりました（訳はこれから入れます）。サプリの導師精霊と英語表示では、Chummer のデータの文のままです。

### Fixed

- **パワーの行が語の途中で改行されないようにしました。** 「Shift (Metahuman Form)（マナ・複雑・自身・特殊）」のような行で、欄が狭いと「複／雑」のように語の途中で切れていました。括弧の部分はひとまとまりで次の行に送ります。メタタイプ・資質・精霊・スプライトのパワーと、シートのパワー欄が対象です。

- **Shapeshifter とメタサピエント（Centaur・Naga・Pixie・Sasquatch）に、空の「クリッター・パワー」タブが出なくなりました。** これらのメタタイプはタブを開く指定を持っていますが、買える分類を決めていないため、タブの中身は空でした。タブは、資質が買える分類を決めたとき（Infected・Dracoform）か、読み込んだセーブに買ったパワーが入っているときだけ出ます。
  - Chummer は、分類が決まっていないと、ほぼすべてのパワーを選べるようにします。その多くはデータに値段が無く、0 カルマで足せてしまいます。このアプリはそれを真似しません。
  - `.chum5` の書き出しは今までどおりで、タブを開く指定もそのまま書きます。

- **クリッター・パワーを条件にする資質・メタマジックを、正しく判定するようにしました。** これまでは、パワーを条件とする前提や禁止を判定できず、いつも「満たさない」と扱っていました。
  - Soul Swallower は、Essence Drain を持っていれば取れます（Infected: Nosferatu など）。これまでは常に前提エラーでした。
  - Infected の任意パワーで選んだパワーと同じ「Infected Optional Power」は、禁止になります。
  - Enhanced Mist Form（メタマジック）は、Mist Form パワーを持っていれば取れます。
- **資質の前提・禁止を、その資質を取る前の状態で判定するようにしました。** Chummer と同じ扱いです。これまでは Infected: Mutaqua が自分自身を禁止していて、Infected Optional Power は自分が与えるパワーで自分を禁止しかねませんでした。

- **資質で得るクリッター・パワーの効果を、計算に入れるようにしました。** Infected・Dracoform・Free Insect Spirit などの資質は、クリッター・パワーを持たせます。これまでは、そのパワーが資質の欄に並ぶだけで、効果は計算に入っていませんでした。Chummer と同じく、資質が決めたレーティングでパワーの効果を適用します。
  - Dracoform の Hardened Armor（レーティング 2）が防具に入ります。
  - Infected の Armor パワーも防具に入ります。Fomoraig は、資質そのものの防具 1 とパワーの防具 1 で、合わせて 2 です。
  - Regeneration パワーで、サイバーウェア・バイオウェアの等級の制限がかかります。
  - Dual Natured などの技能の解禁も入ります。
  - 任意パワーは、選んだときだけ効果が入ります（Chummer と同じくレーティング 0 で作るので、任意の Armor は防具を増やしません）。

- **資質で得るクリッター・パワーを、Chummer と同じ形で `.chum5` に書き出すようにしました。** Infected・Dracoform・Free Insect Spirit などのパワーに、種別・行動・射程・持続・出典と効果を書き、資質と結び付ける記録も残します。Chummer で資質を外すと、そのパワーも一緒に外れる見込みです（Chummer での確認はまだです）。

## [0.5.5] — 2026-10-18

### Added

- **A.I.（Data Trails）の作成時の計算に対応しました。** Chummer で作った A.I.（E-Ghost・Xenosapient・Protosapient を含む）の `.chum5` を読み込むと、Chummer と同じ値になります。
  - 深度（DEP）を特殊能力値として扱います。開始値は Talent の深度（Karma 方式では 1）で、特殊能力値点とカルマで上げられます。
  - Priority・Sum to Ten では、能力値点が優先度の値の半分（切り捨て）になります。
  - EDG の上限は DEP になります（Lucky などの上限ボーナスはその上に乗ります）。
  - A.I. は A.I. の Talent しか取れず、資質は種族の一覧にあるものだけ取れます。

- **A.I.（Data Trails）を作成画面で選べるようにしました。** 使用ルールブックで DT を有効にすると、メタタイプの候補に A.I. が出ます（Priority では Heritage A〜C）。E-Ghost・Xenosapient・Protosapient はメタバリアントとして選べます。
  - タレントの選択肢は、選んだメタタイプが取れるものだけになります。A.I. は A.I. のタレントだけ、ほかのメタタイプには A.I. のタレントが出ません。
  - 能力値タブ・サイドバー・シートに Depth（DEP）が出ます。A.I. の能力値タブには、肉体能力値（BOD〜STR）の行が出ません。
  - A.I. の資質の選択肢は、種族の一覧にあるものだけになります。

- **A.I. の Home Node を選べるようにしました。** A.I. のときは、コムリンク・サイバーデッキ・RCC の各行に「Home Node」のチェックが出ます。選んだ機器のデータ処理がマトリックス・イニシアティブと精神・社交リミットに入り、その機器のマトリックス・コンディション・モニターが精神ダメージトラックの代わりになります。.chum5 の `<homenode>` も読み書きします。

- **A.I. のプログラムを VTT 向けの書き出しに出すようにしました。** ユドナリウムはチャットパレットの末尾、ココフォリアはコマのメモに一覧が出ます。FVTT 書出は Foundry 側が読まないため書かず、書き出し前の確認に出します。

- **A.I. のプログラム（Data Trails）を取れるようにしました。** A.I. には「プログラム」タブが出ます。1 つにつき 5 カルマ、Advanced Programs は 8 カルマです（設定ファイルの値に従います）。前提のプログラムを持っていないものは追加できません。
  - 資質 Inherent Program（Protosapient の生得資質を含む）で、一般プログラムかハッキングプログラムを 1 つ選べます。選んだものは無料で付きます。
  - `.chum5` の書き出しと読み込みに対応しました。シートのマトリックスの節とテキスト出力にも出ます。

- **A.I. の Home Node に、ヴィークル・ドローンも選べるようにしました。** 選ぶと、身体ダメージトラックはヴィークルのもの、身体リミットは Handling になり、Pilot と Sensor もリミットとマトリックス・イニシアティブに入ります。Chummer はヴィークルに Persona Firmware を求めますが、このアプリでは付けられないため、警告で知らせます。
- **ヴィークル・ドローンのダメージトラックを Chummer と同じにしました。** ドローンは 6（人型は 8）から始まり、Drone Arm などの改造の分も足します。これまではどれも 12＋Body÷2 でした。

- **ヘッドウェアの Commlink・Cyberdeck に、コムリンク・サイバーデッキを入れられるようにしました。** サイバーウェアの行から入れたり取り出したりでき、装備タブにはどこに埋め込んであるかが出ます。値段はこれまでどおりコムリンク・サイバーデッキの欄に入ります。.chum5 のサイバーウェアの中にあるコムリンク・デッキも、捨てずに読み書きします。A.I. の Home Node にも選べます。

- **シートに「呪文防御」の節を足しました。** Chummer と同じ 10 種類の呪文防御（間接の回避・ダメージ抵抗、直接マナ・物理、探知、能力値減少、幻影、操作）のダイス数を出します。A.I. は、ヴィークル・ドローンを Home Node にしているとき、BOD・STR の代わりにその Body で防御します。

- **ココフォリア・ユドナリウムのチャットパレットに、呪文防御のロールを足しました。** シートの「呪文防御」と同じ値で、間接・直接・探知・能力値減少・幻影・操作を並べます。

### Changed

- **A.I. の用語を、日本語表示でも英語のままにしました。** Data Trails は日本語版の無いサプリなので、「ホームノード」「コア」と訳していたところを Home Node・Core（Core CM、Core Damage Track）に戻しました。あわせて、A.I. まわりの文言の Data Processing・Device Rating を用語集どおり「データ処理」「機器レーティング」に、「メンタル・社交リミット」を「精神・社交リミット」に、「マトリックスイニシアティブ」を「マトリックス・イニシアティブ」にそろえました。ユドナリウムの変数「センサ」も「センサー」にしました。ヴィークルの Body は、コアルールブック（pp.198-199）どおりキャラクターと同じ「強靱力」、Cold Sim／Hot Sim は p.231 どおり「コールド・シム」「ホット・シム」にしました。格闘技の「流派」「技」は、ラン＆ガン（p.128）の本文どおり「格闘技スタイル」「技法」にしました。

- **英語表示で Fading を「fade」と書いていたところを「fading」にそろえました。** 複合体・スプライトの説明と、シートのフェイディング抵抗の表示です。

- **英語表示のヘルプで、ダメージトラックの呼び方を Chummer にそろえました。** 「Physical monitor」「Stun monitor」「Core monitor」を、用語集の英語どおり「Physical track」「Stun track」「Core damage track」にしました。Home Node の「Matrix monitor」は「Matrix condition monitor」です。

- **Data Trails の追加エコーとコムリンクのドングルの訳語を、シャドウラン・コデックス（p.204）に合わせました。** Mathemagics は「マスマジックス」、Resonance Riding は「共振接続」、Fight or Flight Filter はコデックスの表記どおり「FFF」です。コムリンクのドングル（p.202）も、アタック・ドングル、ケーブル・タップ、ステルス・ドングル、スタン・ドングル、レシーバーと日本語で表示します。メタマジックの Flexible Signature は、古い SR4 の訳「霊紋偽装術」をやめ、コアルールブック（p.331）どおり「霊紋操作術」に、Power Point は p.332 どおり「パワー・ポイント」にしました。

- **ヴィークルの改造スロットの系統名を、日本語表示でも英語にしました。** 系統は Powertrain・Protection・Weapons・Body・Electromagnetic・Cosmetic の 6 つです。Rigger 5.0 には日本語版が無く、シャドウラン・コデックスにも入っていないため、本に無い訳語を作らない方針に合わせています。ヘルプでは別の訳語（駆動系・武装・車体）が使われていたので、これもそろえました。スロット超過の通知は「Americar の Powertrain スロット超過」と読めるように空白を入れています。

### Fixed

- **Talent の種族制限を守るようにしました。** Technomancer はメタヒューマンだけが取れます。これまではケンタウロスやシェイプシフターでも選べていました。今は選ぶとエラーになります。
- **同じ生得資質を複数持つ種族で、その数だけ付くようにしました。** Gnome の Arcane Arrester は 2 つ付き、呪文抵抗が 2 ではなく 4 になります。

- **A.I. のダメージトラックとマトリックス・イニシアティブを Chummer と同じにしました。** A.I. には身体・精神ダメージトラックの代わりに、Core Damage Track（8＋DEP÷2）が 1 本だけあります。マトリックス・イニシアティブは、機器が無くても常に INT＋4D6 です。身体リミットは 0 になります。シート・印刷・テキスト出力・ユドナリウム・ココフォリアにも反映しました。

- **A.I. の Depth がエッセンスの減少で下がるようにしました。** Chummer と同じく、A.I. もサイバーウェアなどを買えます。エッセンスが減ると、魔力・共振力と同じ計算で Depth（DEP）が下がり、EDG の上限も下がります。

- **メタタイプが付ける資質の選択を `.chum5` に残すようにしました。** A.I. の Codeslinger のアクションなど、生まれつきの資質で選んだ値が、これまでは書き出しと読み込みで消えていました。

- **ユドナリウム書き出しの複合体の節見出しを、用語集の訳語「複合体」に直しました。** 誤った訳語が残っていました。

- **ダメージ抵抗をエンジンで計算するようにしました。** A.I. は、ヴィークル・ドローンを Home Node にしているときはその Body、それ以外は 0 で抵抗します（これまでは A.I. の BOD 0 のまま出ていました）。ココフォリア・ユドナリウムのダメージ抵抗には、資質などのダメージ抵抗ボーナスも入るようになりました。

- **`.chum5` で Inherent Program の資質とプログラムを結ぶようにしました。** Chummer と同じ形で書き出すので、Chummer で資質を外すと、無料で付いたプログラムも一緒に消えます。

- **ヘルプの訳語を 2 か所直しました。** ドレイン抵抗の説明で Tradition を「流派」と書いていたのを、用語集どおり「様式」にしました。複合体の「FV（フェイディング値）」は、呪文の「ドレイン」と同じ書き方で「フェイディング」にしました。

## [0.5.4] — 2026-10-16

### Added

- **シェイプシフターを新規作成の種族候補に追加しました。** 動物 11 種（Bovine〜Vulpine。Phocine の出典は SAG、ほかは RF）から選べます。
  - 優先度方式と SumToTen では Heritage A/B/C（特殊点 8/6/4）、Karma 方式では種族の値段（100〜160 カルマ）で選べます。
  - メタタイプ画面の「人間形態」で人の姿（Human・Elf・Dwarf ほか）を選びます。形態ごとに値段が違うので、選択肢に添えて表示します。
  - 使用ルールブックで出典の本が無効なら、ケンタウロスと同じく候補に出しません。作成済みのキャラクターはそのまま残ります。

- **シェイプシフターの人間形態の能力値と移動を表示するようにしました。** シート・テキスト出力・能力値タブで、動物の姿と人間形態を並べて出します。
  - 能力値は動物の姿の範囲で振ります。人間形態の値は、同じポイントを人間形態の範囲に当てたものです（Chummer と同じ扱い。例：Vulpine の敏捷 4 は人間形態で 3、エッジ 1 は 2）。
  - 人間形態の移動は、データにある人間形態の移動率（`<walk alt="…">`）と人間形態の敏捷から計算します。

### Fixed

- **連絡先の役割と、キャラクターの性別・年齢を日本語で出すようにしました。** Fixer → フィクサー、Street Doc → ストリートドク、Female → 女性 など、Chummer の候補にある語（62 件）を、シート・テキスト出力・連絡先タブで訳します。保存される値は英語のままで、Chummer の候補にない、自分で書いた役割は書いたとおりに出します。連絡先タブの役割の候補にも日本語を添えました。

- **シェイプシフターの能力値を動物の姿の範囲で計算するようにしました。** これまでは人の姿（Human など）の範囲で計算していて、Chummer のセーブ（`Mittens Chargen`）を読むと、能力値ポイントの超過と上限到達の誤ったエラーが出ていました。Chummer の作成処理と同じく、能力値の範囲を動物の姿から、値段・資質・パワー・bonus を人の姿から取ります。人の姿を選んでいなければ Human として扱います。あわせて次の 2 点も直しました。
  - 外せる生まれつきの資質（Uneducated）を、`.chum5` に Chummer と同じ `MetatypeRemovable` として書き出すようにしました。
  - 種族を変えたときに、前のメタヴァリアントが残ることがあった問題を直しました。

- **偽造免許の種類と、生活様式の資質の選択値を日本語で出すようにしました。** 偽造免許の種類（Firearms License → 火器ライセンスなど 36 件）は、Chummer の日本語データでは属性の形（`translate="…"`）で書かれていて、これまで読み込んでいませんでした。生活様式の資質の選択値（Grid Subscription の Public Grid → 公共グリッドなど）は、シート・印刷・生活様式の画面で訳を通していませんでした。

- **シートに残っていた英語を日本語にしました。** Chummer のテスト用キャラ 34 件で確かめ、次の英語が表示されなくなりました。
  - ヘッダーのタレント名（Adept → アデプトなど。テキスト出力も同じです）
  - ウェアのグレード（Used → 中古、Alphaware → アルファウェア）と部位（Left / Right → 左 / 右）。グレードが `None` のときは何も出しません
  - 表の見出し（武器の `Acc` → 精度、マトリックスの `Prog` / `M.CM` / `M.Init` → プログラム / CM / イニシアティブ）
  - 呪文のドレインの `Special` → 特殊
  - 報酬履歴の `Starting Karma` / `Starting Nuyen` → 初期カルマ / 初期新円（表示だけ訳し、保存される値は Chummer が書いたままです）

- **技能の専門化を日本語で出すようにしました。** Chummer の日本語データにある約 1100 件の専門化の訳を、技能ごとに読み込みます（同じ英語でも技能によって訳が違うためです。例：アストラル戦闘の Spirits は「対精霊」）。シート・テキスト出力・技能タブの選択肢・ココフォリア／ユドナリウムの書き出しに使います。Chummer のテスト用キャラ 34 件では、英語のまま出ていた専門化が 166 件から 49 件に減りました（残りは自作の専門化か、データに訳がないもの）。条件リミットの「知覚〈Visual〉」なども「知覚〈視覚〉」などにしました。

## [0.5.3] — 2026-10-16

### Changed

- **利用マニュアルの画面を更新しました。** 用語を整えた現在の画面で全18枚のスクリーンショットを撮り直し、本文と画像説明を揃えました。専門化の購入方法とライフモジュールの書き出しに関する説明も更新しています。

### Fixed

- **「コピーしました」の表示が早く消えることがあった問題を直しました。** 2 秒以内に続けてコピーすると、前のコピーのタイマーで表示が早く消えていました。画面を離れた後に残ったタイマーが発火することもなくなりました（CI でテストがまれに `window is not defined` で落ちる原因でした）。

## [0.5.2] — 2026-10-15

### Fixed

- **イニシアチブ → イニシアティブ**: 用語集（`docs/translation-glossary.md`）の表記に揃えました。
  サイドバー・ヘルプ・シート・ココフォリア書き出しの 18 箇所が長音なしでした。マニュアルの
  用語も総点検し、`クリッターパワー`→`クリッター・パワー`、`入手可能度`→`入手値`、
  `生活水準`→`ライフスタイル` を直しています。

- **訳語をルールブックに合わせました**: 日本語版ルールブックで 1 語ずつ確認し、用語集
  （`docs/translation-glossary.md`）を補ったうえで、画面・マニュアル・VTT 書き出しを揃えました。
  主なもの:
  - 能力値・判定まわり: `判定`→`テスト`（防御テスト・対抗テスト）、`直感`→`直観`、
    `デフォルト`→`デフォルティング`、Defense は `防御`（`回避` は Dodge）、`完全回避`→`防御`、
    `フル防御`→`全力防御`、`身体モニター`→`身体ダメージトラック`、身体側のダメージは
    `物理ダメージ`→`身体ダメージ`
  - 装備・ヴィークル: `ギア`→`装備`、`値段`→`価格`、`入手可能度`→`入手値`、`デバイス`→`機器`、
    `通信機`→`コムリンク`、`車両`→`ヴィークル`、能力値は `操縦値／最高速度／加速値／強靱力／
    装甲値／パイロット／センサー／乗員数`、装甲の値は `装甲`、`中毒`→`依存症`（`肉体的`／`精神的`）
  - 魔法・共振: `術式`→`呪文`（呪文の製法 Formula は `術式` のまま）、`伝統`→`様式`、
    `焦点`→`収束具`、`パワー点`→`パワーポイント`、`試薬`→`原質`、`サービス`→`助力`、
    `メンタースピリット`→`導師精霊`、`フェード`→`フェイディング`、`リビングペルソナ`→`生体ペルソナ`、
    `複合フォーム`→`複合体`、英字の `Force`→`フォース`
  - 評判・技能など: `周知度`→`公的認知度`、`ストリートクレド`→`ストリートの評判`、
    `監視スコア`→`監視指数`、`アクティブ技能`→`能動技能`、`武道`→`格闘技`、`カテゴリ`→`カテゴリー`

  用語集の側も `階梯`→`イニシエーション`、`オバーフロー`→`オーバーフロー` などを直しました。
  装備タブ内の種別タブは、上段のタブと名前が重ならないよう `一般装備` にしています。

## [0.5.1] — 2026-10-14

### Added

- **実画面つきの利用マニュアル**: キャラクター作成の 9 ステップと書き出し・共有・印刷を、実際の
  画面のスクリーンショット付きで説明するページを追加しました。アプリのフッター「使い方」、または
  <https://kenken-trpg.github.io/chummer-web/> から読めます。

### Fixed

- **コンタクトの訳語**: 〈つながり〉〈忠誠〉〈コネクション〉〈ロイヤリティ〉〈接続度〉〈忠誠度〉と
  ばらついていた表記を、正典（`docs/translation-glossary.md`）の **コネ値**・**忠実値** に統一しました。
  コンタクトタブの入力欄は英語のままだったので、ここも日本語化しています。

- **修正:** 身体・社交リミットの基礎計算をSR5の公式式に合わせ、ヘルプの式と内訳表示も修正しました。

### Security

- **セキュリティ:** カタログやカスタムデータの数式を、演算量に上限のあるAST評価器で安全に処理します。

## [0.5.0] — 2026-10-13

### Added

- **コピー経路のブラウザテストを追加しました。**
  共有リンク・ココフォリアのコマ・チャットパレットが実際にクリップボードへ
  渡るところまでを e2e で確認します（ユニットでは `navigator.clipboard` が
  モックで、書き込めたかは確かめられませんでした）。

- **テストのなかった 4 つの画面にテストを入れました。**
  電子部品パネル（41%→100%）・スプライト（35%→100%）・デッキモジュール
  （39%→100%）・キャリア報酬ログ（31%→97%）。いずれも `patch` でキャラクターを
  書き換えるのにアサートが無く、親タブ経由で描画されていただけでした。
  frontend 全体は 行 88.3%→89.7%・分岐 70.4%→72.2% になり、カバレッジの下限も
  85/70/79/87 へ引き上げています。

- **ライフモジュール技能上限とキャリア成長**: Run Faster の上限7/9と技能超過分の移し替え、無償付与後の購入価格、キャリア開始時の技能値固定、カルマ成長と最後の成長の取り消しに対応しました。JSON・共有リンク・chum5 の保存も更新しました。

- **本番の入口の Worker にテストを入れました。**
  `deploy/cloudflare-proxy`（Cloud Run の前に立ち、OIDC トークンを発行する
  Worker）はこれまで `tsc --noEmit` だけでした。署名した JWT の中身と検証、
  audience の取り違え、トークンの使い回しと期限前の再発行、交換失敗時の扱い、
  ヘッダの差し替え（authorization／cf-connecting-ip／x-forwarded-host／host）、
  keepalive cron の 11 件を vitest で押さえます。CI の `workers` ジョブで走ります。

### Changed

- **ライフモジュールの候補比較を改善**: プルダウンを候補一覧と詳細欄に置き換え、長い前提条件を折り返して比較できるようにしました。候補の説明・費用・追加選択件数を確認してから追加でき、条件不一致や未対応の候補も追加できない理由を確認できます。

- **Life Moduleの作成画面を英語表記に統一しました。** 日本語環境でも未訳のルール用語と説明文を英語で表示します。

- **ライフモジュール画面の配置を整理**: 作成方式・基本設定を経歴一覧より上に配置し、人生段階の選択状態と経歴ごとの枠を追加しました。説明文は開閉式にし、追加選択欄は画面幅に合わせて整列します。

- **出典にページ番号を表示**: カタログの行で「SR5」とだけ出ていた出典が「SR5 p.463」になりました。ページはほぼ全品目のデータに入っていたのに、表示していたのはライフモジュールなど数か所だけでした。所持品の行はセーブにページを持たないものが多いため、従来どおり書名だけを出します。

- **ツールバーの書き出しを「他の形式」にまとめました。**
  毎回使う JSON保存・読込・共有リンク・印刷はボタンのまま、.chum5／.xlsx／FVTT／
  ココフォリア／ユドナリウム／チャットパレット／お供のコマと「未修得技能も」は
  ドロップダウンに移しました。ツールバーの要素は 20 から 11 になります。

### Fixed

- **ギア画面の「説明」欄が 3 つとも同じラベルだったのを分けました。**
  調達の説明／訂正の理由／施工・支払確認の説明。同じ画面に並ぶのに読み上げが
  区別できませんでした。施工側は改造ごとに出るので、改造名を冠した名前になります。

- **ライフモジュールのChummer連携**: キャラクターと作成方式が一致する設定XMLを手順書とともにZIPで出力し、Life Modulesの有効化と設定ファイルの設置を案内します。Chummerで再保存されて選択・移し替え履歴が消えたファイルは、確定値を保つキャリアスナップショットとして取り込み、読み込み時の技能・能力値をキャリア成長の基準にします。元の選択履歴を復元できないことを通知し、モジュール名は参照用アーカイブに保持します。

- **ライフモジュール**: 同一経歴・同じ親の派生版の重複取得を防止。読み込み済みの重複は作成エラーにし、後続分の効果と費用を加算せず、画面から削除して修復できるようにしました。

- **ライフモジュールの選択画面を改善**: 名前・派生元・説明・出典で候補を検索でき、選択済みの経歴の説明を表示します。保存データ内の不明な経歴も表示し、作成中は後続の追加選択を保ったまま削除できます。

- **リミット修正の条件が日本語で出るようになりました**: 社交リミット用のスーツを着ると「社交リミット +2（LimitCondition_Visible）」のように Chummer 内部のトークンがそのまま出ていました（英語 UI でも同じ）。同梱データが使う条件 55 種すべてに日本語・英語の文言を用意し、「社交リミット +2（要目視）」のように表示します。サイドバー・防具の行・シート・印刷の 4 箇所が対象です。

## [0.4.0] — 2026-10-12

### Added

- **`/api/version` で動いている版が読めるようになりました。** `{"version":"0.4.0"}` を返します。
  コンテナは `/api/*` だけをバックエンドへ通しているため、版が書かれている FastAPI の
  `/docs` と `/openapi.json` は公開先からは見えず、リリースが載ったかの確認は
  イメージのダイジェスト照合に頼っていました。

- **バイオウェアのタブの合計行に説明を付けました。** 先頭の 1 行にある Essence は残っている合計で、括弧内がバイオウェアで減った分、消費¥は装備や資質も含めた支出の合計です。どちらもバイオウェアだけの数字ではないので、「?」から読めるようにしました。

- **書き出しガイド（`docs/exports.md`）を追加しました。** ユドナリウム・ココフォリア・Foundry VTT・`.chum5`・キャラシテンプレートの各書き出しについて、何が出るか・相手側での取り込み手順・既知の制限をまとめた使う側の文書です。これまでは `docs/plans/` の設計計画書しかありませんでした。あわせて `FVTT書出` のツールチップが「能力値・技能・資質のみ」と古いままだったのを直しました（実際は装備・魔法・乗り物・ポートレートまで出ます）。

- **ツールチップヘルプの抜けを検知するテストを追加しました。** タブとサイドバーの各節が
  ヘルプを出していること、「?」ボタンの読み上げ名が `help.open` で統一されていること、
  定義済みのヘルプ文がすべてどこかで使われていることを検証します。最初の実行で、
  熟達（Expertise）の説明が宙に浮いていたのが分かったため、技能行のツールチップ
  （その技能に熟達があるときだけ）に出すようにしました。

- **Azanian Confederation の言語・都市選択に対応しました。** General Azania、Pretoria (PWV Metroplex)、
  Zulu Nation が選択可能になり、同地域の SINless を含めて母語と追加言語を反映します。欠落した
  言語カテゴリは固定XMLの候補名・値を根拠に当該親モジュールだけ補完します。単数形 `option` の候補を
  読み取り、Zulu Nation の都市は候補表示付き自由入力で指定できます。言語候補外の入力と
  プレースホルダーの直接入力はエラーにします。

- **ライフモジュールの `.chum5` 入出力に対応しました。** 経歴は Chummer と同じ形（`qualitytype` / `qualitysource` / `stage`）で書き出すため Chummer で開けます。Chummer は経歴が付与した結果だけを保存し、どの選択肢を選んだかを残さないため、選択の答えはこのアプリ独自の `<lifemodulechoices>` に併記し、読み込みはそこから復元します。Chummer 本体が保存したライフモジュールのキャラクターは、選択を逆算できないため従来どおり拒否します。
- **`.chum5` の読み込みが、メタタイプの持たない能力値の行を取り込まないようにしました。** Chummer は `MAGAdept` や DEP を常に書き出します。`compute` がそれらを捨てるためこれまで実害はありませんでしたが、ライフモジュールのキャラクターは複製上で計算されるため、取り込んだ行がそのまま残っていました。
- **`.chum5` の読み込みがエッセンスを取り込まないままだったのを直しました。** エッセンスは購入するレーティングではなくメタタイプの初期値で、ウェアによる減少は計算で求めます。Priority では `compute` が状態に書き戻すため実害はありませんでしたが、ライフモジュールのキャラクターは複製上で計算されるため、書き出しのたびに失われていました。

- **知識カテゴリの選択と技能内の専門化に対応しました。** Corp College Student が選択可能になり、
  書籍の5 Karma指定に基づく Day Job (10 hrs)、Academic / Professional の知識カテゴリ選択、
  Etiquette (Academic) の専門化を反映します。あわせて各経歴の技能内に記載された固定・自由入力の
  専門化と知識技能の専門化を無償付与し、競合を報告するようにしました。

- **`addqualities` 内に記述された資質レベル付与に対応しました。** Fugitive、Gang Warfare、Ganger、
  Organized Crime、Political Activist、Terrorist、Framed、Corp Silver Spooner を選択できます。
  同じ資質グループの付与は最高レベルに統合します。
- **Organized Crime などの資質から生成されるコンタクトのIDを安定させました。** 同じキャラクターを
  再計算すると結果が変わる問題を修正しています。

- **経歴が付与する資質の追加指定に対応しました。** 文章指定、Codeslinger の行動選択、データ内の固定指定を
  反映します。追加指定は経歴ごとに保存し、資質名・選択肢は日本語設定でも英語で表示します。
  同じ資質への異なる指定は競合として報告します。あわせて Mr. Johnson の無料コンタクトについて、
  無料分の計算と再計算時のIDを修正しました。

- **元データの既知の資質名表記を解決しました。** Have You Heard The Good Word?、Matrix Royalty、
  Dock Rat、Poor Kid の4候補に対応します。Home Ground の固定指定 You Know A Guy を保持し、
  Phobia の対象は入力できます。`addquality` 内の資質候補選択にも対応しました。読み替えるのは
  表記差が確認できたものだけで、一致しない名前の類似検索や不明な段階の自動選択は行いません。

- **レベル数付きの資質付与と技能グループ指定に対応しました。** Incompetent の技能グループ指定、
  High Pain Tolerance の2レベル付与、In Debt の5レベル付与、資質IDによる付与指定を反映し、
  6候補が新たに選択可能になります。付与レベルの上限超過と、同じ資質の手動取得との併用は
  作成エラーとして報告します。

- **Warm Body を選択できるようにし、固定データの325候補すべてが選択可能になりました。** 段階の指定がない
  Corporate Pariah は I / II を候補として利用者が選び、選んだ段階の文章指定も入力します。
  読み替えは当該モジュールIDに限り、未選択・候補外・プレースホルダーの直接入力はエラーにします。

- **ライフモジュール方式の試験対応を追加しました。** 5段階の経歴選択、対応する付与効果とカルマ計算、
  ブラウザ保存・JSON 復元を提供します。資質選択、資質レベル、資質の無料ポイント、メタタイプ・資質による
  前提条件、候補制限付き技能選択、固定専門化、追加資金、固定値のコンタクト付与にも対応します。
  未対応の効果を持つ経歴は選択不可とし、ライフモジュールの `.chum5` 入出力はデータ欠落を防ぐため
  明示的に拒否します。対応範囲は `docs/life-modules.md` を参照してください。

### Changed

- **Cloudflare Worker の依存監査を CI に追加しました。** 既知の脆弱性を見る `npm audit` はフロントエンドだけを対象にしていたため、`deploy/cloudflare` と `deploy/cloudflare-proxy`（wrangler・@cloudflare/containers）は Dependabot しか見ていませんでした。3 つとも毎回監査します。

- **変更履歴の断片が箇条書きになっているかを CI で検査するようになりました。** `collect` は断片を
  そのまま貼り込むので、箇条書きでない断片は `CHANGELOG.md` の節の中で箇条書きの間に裸の段落として
  並びます。実際に 1 ブランチが 10 件そう書いていました。先頭の `- ` と 2 スペースのぶら下げだけを
  見て、太字の導入文は書く人に任せます。

- **クリッターの .chum5 を読み込んだとき、クリッターだからだと言うようになりました。** これまでは
  「メタタイプ「{name}」がこのアプリのデータにないため…（カスタムデータのメタタイプかもしれません）」
  と出ていて、探しても見つからないカスタムデータを探させる文面でした。クリッターは Chummer の
  `critters.xml` から作られ、このアプリはそのデータを読み込みません。なお Shapeshifter は
  `<critter>` フラグが立っていても通常のメタタイプなので、これまでどおり読み込めます。

- **フロントのテストが 2.4 倍速くなりました。** vitest の DOM 実装を jsdom から happy-dom に差し替え、1303 件の実行が平均 39 秒から 17 秒になりました。実行時間の半分はファイルごとの DOM 起動そのもので、テスト本体やフィクスチャを削っても届かない部分でした。アサーションの中身は変えていません（`confirm`・`prompt`・`print` は happy-dom にないため `frontend/tests/setup.ts` で補い、エクスポート XML を読み直す 1 ファイルだけは本物の `DOMParser` が要るので jsdom のままです）。

- **初回に読み込む JavaScript をさらに 12% 減らしました。** これまでは日本語の訪問者も英語のカタログを、英語の訪問者も日本語のカタログを毎回ダウンロードしていました（2 枚で 83 KiB gzip、クライアント最大の塊）。バンドルに入るのは基準ロケールの `ja` だけにし、他のロケールはそれを表示する要求が出たときに取りに行くようにしました。`/` の JS は 1038 KiB → 916 KiB（gzip 314 KiB → 276 KiB）。言語を切り替えたときだけカタログの取得が 1 回入り、届くまでは日本語のまま待って一度で切り替わります（「en のはずの画面が日本語」という中途半端な表示は出ません）。

- **人生段階の名前も英語で表示するようにしました。** ライフモジュールは未訳の Run Faster 由来なので、
  モジュール名・派生元名・選択肢は日本語設定でも英語で出していましたが、段階名だけが翻訳キーを持ち
  `国籍`・`幼少期`・`少年・少女期`・`追加教育`・`実生活` と出ていました。段階は XML の `<stage>` の値、
  つまりデータなので、翻訳キーを廃してそのまま `Nationality`・`Formative Years`・`Teen Years`・
  `Further Education`・`Real Life` と表示します。作成エラーの文中も同じです。

- **メタタイプタブで生得資質とクリッター・パワーを分けて表示** — 「種族パワー」の節にはクリッター・パワーしか並んでおらず、ケンタウロスでは低光量視野・熱映像視野・魔法感知が見えないまま「種族パワー＝捜索」と読めていました。生得資質の節を足し、パワー側は資質ではないと明記しています。

- **`docs/plans/` の各計画書に状態の 1 行を付けました。** 27 本のうち現役の計画は日本語化（`translation-plan.md`）だけで、残りは履歴です。これまでは `docs/plans/README.md` にしか「履歴である」と書いておらず、検索やリンクから 1 本だけ開いた人には現役の計画と見分けが付きませんでした。索引から漏れていたユドナリウム関連の 2 本も追加し、古くなっていた記述（`cloud-run-plan.md` の「残っている 2 件」、`udonarium-vehicles-plan.md` の「実装はまだしない」）には現状を書き添えています。

- 公開スクリプトをコミット済みブランチから実行・失敗後に再開できるようにしました。
  詳細ログをファイルへ保存し、デプロイ成功と公開URLの確認結果を分けて表示します。
  Chummer用の呼び出しスクリプトで、プッシュ前の変更履歴チェックと公開URL確認を設定します。

- **資質の追加選択を一段下げて表示** — 依存症の対象や技能選択など、資質そのものではなく「その資質に対して決めること」が同じ段に並んでいて別の行に見えていました。罫線付きのひとまとまりにして所属を示しています。

- **使用ルールブックの設定で項目が隠れていることが読めるようになりました。** 購入一覧の脚注に
  「ルールブック設定で N 件は一覧に出ません」が付きます。これまでは検索して出てこない項目が、
  このアプリに無いのか、セッティングで書籍がオフなのか区別できませんでした。種族の候補も同様に、
  その条件の種族が何件書籍設定で外れているかを出します。

- **バックエンド内部の整理（動作は変わりません）。** 最大のモジュールだった `improvements/effects.py` を責務ごとに分け、エフェクトの集計辞書の定義（`effects.py`）・派生出力向けの集約（`compactors.py`）・precedence の解決（`precedence.py`）に切りました。行の型定義 `effect_rows.py` もグループごとのパッケージにしました。

- **バックエンド内部の整理（動作は変わりません）。** 大きくなっていた `app/rules.py` をパッケージに分け、印字値とルールの参照（`core.py`）・Chummer の設定ファイルの反映（`settings.py`）・フォーカスの結合カルマ（`foci.py`）に切りました。`.chum5` 書き出しの `chummer_export/identity.py` も、取り込み側と同じ区切りで `identity` / `build` / `skills` に分けました。

- **フロントエンド内部の整理（動作は変わりません）。** 最大の実装ファイルだった `lib/udonarium.ts`（1025 行）を、バックエンドの `fvtt_export/` と同じようにドメイン別のモジュールに分けました（チャットパレット・本人のコマ・精霊とスプライト・乗り物とドローン）。

- **初回に読み込む JavaScript を 9% 減らしました。** 一度に画面に出るタブは 1 つなのに、23 枚すべてが初回バンドルに入っていました。キャラ作成の道筋（優先度 → メタタイプ → 能力値 → 技能 → 資質）はそのまま先読みし、重いタブ（装備・サイバーウェア）と魔法／共振系のようにキャラクターによっては存在しないタブ、それにシート表示は、開いたときに読み込むようにしました。`/` の JS は 1206 KiB → 1038 KiB（gzip 345 KiB → 314 KiB）。分割したタブを初めて開くときだけ「読み込み中…」が一瞬出ます。

- **未対応のハウスルールが日本語の一文で並ぶようになりました。** これまでは
  `specialkarmacostbasedonshownvalue, essenceformat` のような Chummer のタグ名が
  そのまま列挙されるだけで、資質の値段を書き換えるノブと、エッセンスの小数桁数という
  Chummer の表示設定だけのノブを見分けられませんでした。数値や選択肢がずれるものは
  警告として箇条書きで、このアプリの計算に関係しないものは別の行に分けて出します。

### Fixed

- 未訳のRun Fasterに収録されたメタタイプ名を、日本語UIでも原語の `Centaur` で表示するよう修正しました。SR4の参考訳から取り込まれていた「ケンタウロス」を置き換え、翻訳データの再生成でも原語を保持します。

- **`.chum5` の読み込みが蔵書リストを取り込むようにしました。** Chummer は有効な書籍を `<sources>` として保存しており（手元の実セーブ 34 件すべてに存在）、書き出しも以前から書いていましたが、読み込みだけが無視して設定名からプリセットを引き当てていました。そのため、プリセットに含まれない書籍を有効化したキャラクターは往復で書籍を失っていました。ライフモジュールのキャラクターでは Run Faster が外れます。`<sources>` が無いファイルは従来どおり設定名から復元します。

- **Chummer EXEからの読み込み**：日本語表記のベータウェア等級と、保存データIDを持つアデプトパワーを正しく取り込むよう修正。
- **感染種の能力値選択**：複数の選択枠、選択可能な能力値、能力値へのボーナスを反映し、Chummerからの選択復元と書き出し後の再取り込みに対応。
- **イニシエイト**：Artの前提を基本ルールのみの環境や `ignoreart` 設定に合わせて判定し、擬態術の前提を「Artまたはアデプト系」と表示。インプラントの等級選択肢にも設定の禁止等級を反映。

- **e2e の取り込み上限** — Playwright の 4 ワーカーは `127.0.0.1` を共有するため、取り込み経路を使うテストが揃うとバックエンドの 20/分 の上限に当たり、予算を使ったテストではなく偶然その時に走っていたテストが 429 で落ちていました。e2e のバックエンドにだけ上限を緩めて渡すようにしました（本番の値は Worker 側で別に設定されており、上限値そのものはバックエンドのテストが検証しています）。

- **メタタイプの生得資質を全種族で付与** — 低光量視野（エルフ・オーク）、熱映像視野（ドワーフ・トロール）、病原体／毒への耐性（ドワーフ）が資質タブに出ていませんでした。生得付与の解決がケンタウロス決め打ちだったためで、全メタタイプと亜種に広げました。ドワーフの病原体／毒の抵抗ダイスも実際に +2 されます。

- **日本語UIの Quality と Grade の訳語を正典に揃え、再発を検査するようにしました。** Quality は
  `資質` ですが、ライフスタイル・武道・コンタクト・周知度・イニシエーションの文言が `品質` のままで、
  ヘルプ文だけが正しい状態でした。Grade は `等級` で、イニシエーション／サブマージョンは正しく、
  ウェアとドラッグだけが `グレード`／`品質` でした。
- **使ってはいけない訳語の表（`docs/translation-banned-terms.md`）を追加しました。** 正典との照合は
  全自動にできません（日本語の文からどの英語用語の訳かは復元できない）。そこで一度直した誤りだけを
  記録し、`scripts/check_ja_terms.py` が `frontend/lib/i18n/locales/ja/` を走査して再発で落とします。
  過去にユーザーの指摘で直した `マトリクス`・`朦朧`・`物理リミット`・`社会リミット` も入れました。

- **タブのテストが混雑時に落ちる問題を直しました。** `vitest.config.mts` は負荷時を見込んで
  `testTimeout` を 15 秒にしていましたが、`waitFor` 自身の締め切り（`asyncUtilTimeout`、
  既定 1 秒）はそのままでした。タブが動的 import になってからは、初回の `waitFor` が Vite の
  変換も待つため、ここが実際の締め切りになっていました。`frontend/tests/setup.ts` で
  5 秒に引き上げています。

## [0.3.0] — 2026-10-11

### Added

ケンタウロスの開発向けブラウザー回帰検証に、キャリア移行、MAG・筋力の成長費用、undo/redo、JSON往復後の成長基準と生得能力の保持を追加しました。

- **新規作成の種族候補にケンタウロスを追加しました。** RF（Run Faster）が有効なときに選択できます。
  Priority／Sum to Tenはメタタイプ優先度A・B・Cで特殊点6・3・0と追加25カルマ、Karma式は種族費用60カルマです。
  RFを無効にすると候補から外れますが、作成済みキャラクターは保持されます。

- **ケンタウロス対応の基盤**: 生得資質4件・固定パワー2件・蹴りの導出を追加し、無料付与・由来・固定選択値を画面とシートへ表示。購入記録との重複、種族変更、JSON往復、由来付きの`.chum5`出力とWeb内往復を検証。作成候補の公開は生得魔力・四脚・水泳・Chummer実機保存との互換確認などの対応後に行います。

Centaurの義脚を左2本・右2本まで個別に保持し、能力値平均とRedlinerへそれぞれ反映できるようになりました。追加画面の左右割当、枠数超過の判定、子パーツの左右継承、JSON・Web内.chum5往復に対応しています。通常の二脚と腕の片側1本制限は維持します。Centaurの作成候補公開は引き続き開発中です。

移動の派生値に地上・水泳・飛行の率と計算値を追加し、通常・印刷・テキストシートに利用できる水泳・飛行を表示するようにしました。Centaurの水泳、追加脚の義肢平均、生活費補正と支出内訳を検証しました。Centaurの新規作成候補への公開は、生得MAGなどの残件が完了するまで保留しています。

ケンタウロスの生得MAG1を種族・Talent変更後も保持し、特殊点・カルマ購入、キャリア成長、エッセンス損失と保存へ接続。生得MAGだけでは魔法Talent用のタブを解放しません。作成候補への公開は引き続き仕様・実機確認後です。

- **検索エンジン向けメタデータ**: canonical URL、robots.txt、トップページのサイトマップを追加。
  公開URLは PUBLIC_ORIGIN を優先し、未設定時はプロキシ・リクエストのホストから判定。
  共有ページは noindex を読めるようクロールを許可し、サイトマップには含めない。
  同梱プロキシでは公開ホストのポート番号も保持。

ドローンや乗り物の項目に**最初から付いてくる武器とオートソフト**が作られるようになりました。これまでは組み込みのマウント・改造・センサーだけで、たとえば F-B Bumblebee は「Stoner-Ares M202 を重マウントに搭載し、その照準用オートソフト評価 3 を積んだ状態」でカタログに載っているのに、武器もオートソフトもどこにも現れませんでした。どちらも無料で、外すにはドローンごと外します。マウントに別の武器を載せている場合は、元から付いてくる武器は置き場所が無いので作られません。

あわせて、項目が短い書き方（`<gear rating="3" select="...">名前</gear>`）で持っている評価と対象も読むようになりました。ゲームデータ中 69 件が評価を、32 件が対象をこの形で持っており、これまでは評価 1・対象なしに潰れていました。

サイバーウェア画面で購入済みモジュラー義肢の接続先変更・切り離しに対応し、購入記録を保持したまま接続状態と義肢内の装備を表示する。

- **ユドナリウムに精霊とスプライトのコマも出せます**。束縛した精霊と登録した
  スプライトが、1 体 1 コマの `.zip` にまとまって落ちます。ユドナリウムは zip の中の
  xml を全部読むので、1 回のドロップで全部が卓に出ます。フォース（スプライトは
  レベル）は変数なので、卓で上げ下げすればリミットが全部追従します。

- **ユドナリウム書き出し**: ツールバーの「ユドナリウム」でキャラクターコマを `.zip`
  （`data.xml` 1 枚）として保存できます。そのまま卓にドロップすると、BCDice の `ShadowRun5` を向いた
  チャットパレット付きのコマになります。能力値・武器・魔法・マトリックスは
  `//敏捷力=5` と `{敏捷力}` の変数方式なので、卓で修正値を書き換えればそれを使う
  ロール全部に効きます。技能一覧や各種判定は確定値で出ます。
- **ユドナリウム書き出しは複合プログラムも載せます**。テクノマンサーのスレッディング
  判定は、エンジンが出したプールとレベルをそのまま確定値で出します。同じ武器が複数行
  （両腕のスパーなど）あるときは 1 つにまとめます。

- **ユドナリウム書き出しにポートレートが乗ります**。キャラクターに設定した立ち絵が
  `.zip` に同梱され、そのままコマの絵になります。絵が無ければ今までどおり既定の
  シルエットです。

ユドナリウム書き出しに**乗り物とドローンのコマ**が加わりました。「ユドナリウム（お供のコマ）」ボタンひとつで、束縛した精霊・登録したスプライト・乗り物・ドローンが、種類ごとの .zip で落ちます。

コマのチャットパレットは SR5 の 3 通りの操り方をそれぞれ別のセクションに持ちます — 自分で操る（反応力＋操縦技能）、遠隔操作・ジャンプイン（論理力が反応力の代わり）、自律（パイロット＋オートソフト／リミットはセンサ）。搭載武器があれば、その 3 通りそれぞれの攻撃も出ます。操縦値・センサ・パイロット・装甲値・操縦技能は変数なので、卓で書き換えられます。

操縦技能は変数ひとつにまとめ、修得している中で最も高いものを初期値にしています。どのドローンがどの操縦技能を要るかはデータに無い（Chummer はドローンをサイズで分類していて、地上を走るのか飛ぶのかを持っていない）ためで、ほかの操縦技能も定義してあるので、卓では 1 行書き換えれば切り替わります。

車両・ドローン改造内のコネクタへモジュラー義肢を接続し、切り離し・身体への再接続を行えるようになりました。車両内の義肢を子装備まで表示し、内蔵武器と保持gearを所有車両へ分けて出力します。義肢内蔵武器は本人の攻撃候補と独立した車両武器マウントの候補から除外します。

### Changed

- **`/api/catalog` をエッジにキャッシュしない理由を `docs/deploy.md` に書いた。**
  Cache Rule・Response Header Transform・Worker の `cf.cacheEverything` がそれぞれ
  別の理由で効かないこと（`Vary: Origin`、キャッシュ判定がヘッダ変換より前、
  `Authorization` 付きは対象外）と、Cache API なら動くが ETag の 304 を壊すので
  採らなかったことを、次に測り直す人が同じ道を辿らないよう残している。

- **Cloudflare Worker の設定に実際のホスト名と Cloud Run の URL を入れた。**
  `cr.millionskenken.org` で先に立てて、トークンの発行・ホストヘッダの差し替え・
  `/api/ready`・cron を確かめてから本番名に移している。`RUN_URL` は Cloud Run が
  報告する `status.url` そのもので、minted token の audience にもなるため一字も違えられない。

- **CONTRIBUTING.md に「Debugging」節を追けた。** `backend/.venv` と
  イメージが同じライブラリ版を持たないこと（`starlette` 1.6.0 / 1.7.0 で
  `CORSMiddleware` の挙動が逆になり、手元の原典で本番を説明しようとして 3 回誤った）と、
  Cloudflare → Worker → Cloud Run → Caddy → uvicorn を上から剥がして原因の層を
  絞るコマンドを置いている。
- **`docs/deploy.md` のキャッシュの規則を、ルートに依らない形に書き直した。**
  `Vary`・ヘッダ変換の評価順・`Authorization`・Cache API の 4 つを先に挙げ、
  `/api/catalog` を落とした経緯はその適用例にしている。

### Fixed

.chum5再読込時に過去の成長費用を残高調整へ移す処理を、書出確認で具体的に説明します。ケンタウロスのキャリア往復後も生得能力と残りカルマを保持し、追加成長だけに費用を計上することを検証しました。

Foundry向けJSONの書き出し前に、ケンタウロスのSearch・Natural Weaponなど、出力されない生得パワーの名称・固定選択・出典を表示します。

ケンタウロスの蹴りを含む素手技能の武器について、Chummer設定の`unarmedimprovementsapplytoweapons`を読み込み、素手DV・AP・Reach修正を設定が有効な場合に適用するよう修正しました。STR変更、他の自然武器との併用、設定切替・保存後の再計算も検証しています。

ケンタウロスの四脚を含む義肢計算で、XMLのスロットに基づいて部分義肢と全脚置換を区別し、モジュラーコネクタが子義肢のAGI・STRを継承するよう修正しました。Redliner適用後の再継承、親子の二重集計防止、義肢スロット・継承・マウント情報の`.chum5`保存も追加しました。

能力値などのスライダー確定後にフォーカスを外すと同じ変更が再送され、元に戻す操作が一度で効かない問題を修正しました。共有シートも共有元のカスタムデータに合うカタログを使用します。ケンタウロスの共有・取り込み・再読込・undo/redo・JSON往復を実ブラウザーで検証しました。

RedlinerとCyber-Singularity Seekerの義肢集計へ種族の追加肢を反映し、全脚置換をCentaurでは4肢として計算するよう修正しました。ボーナスは最大2、Redlinerの身体ダメージ欄の減少はボーナス1点につき3枠となります。再計算・保存往復・種族変更を検証しました。Centaurの作成候補公開と四脚の個別指定は引き続き開発中です。

XLSX書出・再読込で失われる種族の生得資質・パワー・自然武器を、名称と出典付きで事前通知します。ケンタウロスの無料の蹴りが、Humanとしての再読込後に通常の購入武器へ変わる問題も修正しました。

- **Cloud Run の公開URL**: デプロイ時に PUBLIC_URL をコンテナの PUBLIC_ORIGIN に反映し、
  canonical・サイトマップ・CSPレポートが内部の run.app ドメインを指す問題を修正。

- **サイバーデッキのプログラム・モジュール・電子改造** — プログラムの搭載と作動を分離し、新規購入時は停止、作動中だけを同時実行上限と比較するよう修正。通常／Deck Builder枠とAdd Module直結枠を分け、モジュールの所有・装備指定を保持しながら搭載先に効果を限定。電子改造に部品の購入・調達・予約・施工履歴を追加し、材料不足時の効果適用と、消費による購入費の返金を防止。旧改造は履歴未確認として扱い、JSONは全履歴、外部形式は対応可能な残量と装備状態を保存する。

義肢内蔵武器のアクセサリと弾薬が再計算で消える問題を修正しました。同梱品・選択弾薬・数量を保持し、着脱とJSON/`.chum5`のWeb内保存往復に対応します。内蔵武器の装填操作は所有元の義肢へ保存します。`.chum5`の弾薬管理にはWeb独自拡張を使います。

- **「自信喪失」の補正処理** — レーティング4以上の習得済み特殊技能を、武器などの対象ごとに選択できるよう修正。
  選んだ技能の専門化の効果を無効化し、取得内容と消費ポイントを保持する。
  シートとココフォリアの技能ダイスにも−2補正を反映する。

- **作成チェック**: 導師精霊・パラゴンを選択済みでも未選択エラーが残る問題を修正。

種族変更で他種族の亜種指定が残った際、選択中の種族とは別の能力値・生得能力を使ってしまう問題を修正しました。不整合な亜種指定は警告付きで解除します。

モジュラー義肢を接続から外したとき、子パーツを含む通常・無線・ペア・技能選択の改善効果を無効にし、全身能力値平均から除外するよう修正しました。購入記録と選択値は保持し、再接続時に効果を復元します。

切り離したモジュラー義肢の保持装備・技能ソフトの改善効果を無効にし、内蔵武器を所有一覧に残したままシートとチャットパレットの攻撃候補から除外する。Foundry出力にも非装備状態を反映する。

モジュラーマウントを妨げる装備の部位占有を作成チェックで検出するようにしました。四脚の左右2枠、全脚置換、通常の子パーツとモジュラー接続の境界を考慮し、blocksmountsを.chum5へ保存します。

モジュラー義肢の接続先マウント種別、グレード、1コネクタへの過剰接続を作成チェックで検出するようにしました。四脚のコネクタは個別に数え、取外し状態の部品と購入記録は保持します。

- **資質のLv取得・表示**: Chummer5aに従い全34件のレベル付き資質でLvを指定・変更できるようにし、所持欄とシートの重複行をLv・合計カルマ付きの1行に集約。共有上限とLvを持たない反復取得を区別し、既存セーブとChummer形式の互換性を維持。

- **資質の対象技能の選択を改善** — 「自信喪失」などの技能選択欄を取得済み資質の各行に移動。
  必要な技能レーティングを表示し、候補がない場合は「技能」タブでの設定を案内する。

メタタイプの新規選択候補にない既存種族を読み込んだとき、現在の種族名・出典と、別の種族を選ぶまで保持する旨を表示します。ケンタウロスのRF切替・再読込・undo/redoで種族と生得能力を保持する回帰検証も追加しました。

ヴィークルの武器マウントに載った武器が、インポートで黙って捨てられていました。Chummer はマウントの中に武器を入れ子で持ちますが、読み手は存在しないタグ（`<mountedweaponname>`）を見ていました。さらに、マウントが受ける武器カテゴリの一覧を「許可された武器名」の欄に取り込んでいたため、仮に読めていても全部はじかれていました。Chummer 付属のテスト用セーブ 1 件では、ドローン 7 台に載っていた武器 8 挺が戻ります。ドローンの項目に最初から付いてくる武器（`<parentid>` 付き）は、以前どおり買い直しません。

車両改造内の義肢が保持するgearと子gearの改善効果・技能ソフトを、キャラクター本人へ加算しないよう修正しました。モジュラー接続状態と所有記録は保持し、身体側への再接続で効果を復元します。

### Security

- **Dependencies** — update Next.js to 16.3.8 to address published security advisories, update FastAPI to 0.142.2, and refresh frontend, Python tooling and Cloudflare Worker build dependencies (Wrangler 4.149.0, addressing sharp advisories).

- **`sharp` の librsvg 由来の脆弱性（GHSA-wq5f-xc86-pv6w / CVE-2026-96889、high）を解消。**
  `next` → `sharp` 経由で 0.35.4 が入っていた。`next` の要求は `^0.35.4` なので
  lockfile を 0.35.5 に上げるだけで済み、`package.json` は変えていない。

## [0.2.2] — 2026-10-06

### Added

- **ルールブック選択に「全部オン」「全部オフ」のボタンを付けた。** 全部オフは基本ルールブック（SR5）だけを残します（チェックが 0 個だと「制限なし」になるため）。

- **プレイヤー名と GM 用メモを持てるようにしました。** シートの「記述」パネルで編集でき、`.chum5` の
  `<playername>` / `<gamenotes>` と相互変換します。これまでは取り込みで捨てていたので、Chummer で
  書いた text が往復で消えていました。

- **Cloudflare だけで公開できるようにした（Cloudflare Containers）。** `deploy/cloudflare/` に Worker と `wrangler.jsonc` を置き、`npx wrangler deploy` で今と同じイメージが独自ドメインで動きます。公開用のレート制限と、WAF・請求アラートなど公開前の設定手順は `docs/deploy.md` にあります。

Cloud Run を認証必須のまま置き、Cloudflare Worker だけが呼べる構成を `deploy/cloudflare-proxy/` に追加。`*.run.app` は 403 のままなので、ゾーンの WAF が唯一の入口の前に立ち、`TRUST_CLOUDFLARE_IP=1` も迂回されない。

- **Cloud Run の設定を宣言ファイルにした。** `deploy/cloudrun/service.yaml` に起動プローブ・メモリ・オートスケール・環境変数をまとめ、`gcloud run services replace` で適用できます。数値には根拠（実測値）をコメントで添えてあり、イメージはタグではなく CI が署名した digest を差し込む形なので、テストが見たものがそのまま動きます。

- **CI から Cloud Run に配る下ごしらえの手順を書いた。** `docs/deploy.md` › Deploying from CI に、Workload Identity 連携（鍵 JSON を置かない）のプール・プロバイダ・サービスアカウント作成と、配布に必要な最小権限 3 つ、リポジトリ変数、そして配布を試す前に連携だけを確かめる方法をまとめました。

ルールブック選択に「シャドウラン・コデックス」を追加しました。チェックを入れると、コデックス（pp.198-204）が引用翻訳している資質・武器の改造・ドングル・サイバーリム・バイオウェア・エコーが、元の英語サプリをオフにしたままでも選べます。出典には「SRCX p.198」のようにコデックスの頁も並び、まだ日本語名のない品目にはコデックスの訳名が付きます。

- **`v*` タグを打つと Cloud Run に出るようにした。** CI が署名・SBOM まで通したイメージの digest をそのまま Artifact Registry に複写し、`deploy/cloudrun/service.yaml` の設定で新しいリビジョンを**トラフィックなし**で作ります。起動プローブ（`/api/ready`）が通らなければそこで失敗し、いま配信中のリビジョンは触られません。通ってから初めてトラフィックを移します。GCP の設定（`vars.GCP_PROJECT`）がないリポジトリではこのジョブは動かず、skip されます。

- **ドローン改造ルール（Rigger 5.0 p.122）に対応した。** 設定ファイルの `<dronemods>` がオンか、ルールブックで Rigger 5.0 (R5) にチェックが入っていれば（設定ファイルで明示的にオフにしていない限り）、`(Drone)` の改造と武器マウントを選べます。下げ改造・Immobile・Fragile のような 0¥ の改造も選べます。ドローンの改造スロットは 1 つにまとめて数えます（オフなら、ほかの車両と同じくカテゴリ別）。装甲の上限はなくなり、装甲が Body の 3 倍を超えると 3 点ごとに速度とハンドリングが 1、6 点ごとに加速が 1 下がります。下げ改造で能力値が下限（速度は 0、ほかは 1）を割るとエラーにします。`<dronemodsmaximumpilot>` がオンなら Pilot も元の値の 2 倍までです。ほかの能力値を上げる改造は、設定にかかわらず元の値の 2 倍まで（R5 p.123）。chum5 の取り込みでは、後から付けた `(Drone)` の改造があれば、このルールをオンにします。

- **書き出す前に「確認待ちの装備行が N 件ある」と伝えるようにした。** 確認待ちの装備行はこのブラウザだけに置く決まりなので、確定させないまま書き出すとその行はファイルに入りません。これまでは何も言わずに落ちていました。往復チェックもこの行を見られません（サーバーに送っていないので、チェックはその行を持たないキャラクターを見ています）。そのため、確認待ちの行があるときは往復チェックが何も見つけなくても確認パネルを出します。送信の決まりは変えていません — 行は今もこのブラウザの外に出ません。

- **Foundry VTT 向けの書き出し（「FVTT書出」）を足した。** shadowrun5e システム 0.34.5 の Chummer/Data Import にそのまま貼れる JSON（Chummer の Export → JSON と同じ形）を書き出します。今のところ能力値・イニシアティブ・カルマ・新円・評判・魔法の伝統・経歴・技能・資質・コンタクト・生活様式・呪文（儀式呪文を含む）・アデプトパワー・コンプレックスフォーム・防具（改造は品目の説明欄に一覧で入ります）・サイバーウェア／バイオウェア・装備（コムリンク、SIN とライセンス、弾薬、プログラムを含む）・武器（アクセサリー、射程、一緒に持っている弾と装填中の弾を含む）・乗り物とドローン（改造、積んだ装備、マウントの武器、ドローンの腕や脚に組み込んだウェアを含み、Foundry では別のアクターになります）・ポートレートが対象です。名前は画面の言語（日本語／英語）で出し、技能や品目は英語名と GUID でシステム側の品目に結び付きます。

- **Foundry VTT（shadowrun5e 0.34.5）のキャラクターを読み込めるようにした。** アクターの「Export Data」で書き出した JSON を「読込」で選ぶと、名前・メタタイプ・能力値・技能（知識技能・言語・技能グループ・専門化）・資質・呪文・アデプトパワー・コンプレックスフォーム・イニシエートグレード・経歴に加え、防具（改造を含む）・武器（アクセサリを含む）・サイバーウェア／バイオウェア（グレード付き）・装備（コムリンク・デッキ・プログラムなどの区分へ振り分け）・コンタクト・生活様式・伝統・評判（ストリート・クレド、悪名、知名度）を取り込みます。品目は FVTT が残している Chummer の GUID で照合し、無ければ英語名で照合します。FVTT にはプライオリティが無いので、カルマ作成の作成済みキャラとして取り込み、残りのカルマと新円、評判は FVTT の値に合わせます。伝統は FVTT が抵抗の能力値しか持たないので、そこから推定します（論理ならヘルメティック、魅力ならシャーマニック）。乗り物はまだ取り込みません。

- **ドラッグ・センサー・視覚機器・車両の内訳・電子改造に「?」の説明を足した。** 中毒判定のプールが BOD＋WIL（または LOG＋WIL）であること、括弧内が「すでに中毒の場合」であること、センサーが筐体 → センサー → 機能の 3 段であること、武器マウントに載せられるのは武器タブで買ってある武器だけであること、電子改造がデッキでは配列の点を移すだけで合計は増えないこと — 数字や略語だけ出ていて説明のなかったところを、他のタブと同じ形で埋めました。

- **メタタイプ・収束具・サブマージョンの 3 タブに「?」の説明を足した。** 特殊点が何に使えるのか、収束具の「同時 n/m ・ Force合計 n/m」がどこから来る数なのか、サブマージョン 1 等級あたりのカルマがいくらなのか — 画面に数字だけ出ていて説明のなかったところを、他のタブと同じ形で埋めました。

- **サイドバーの数字と、技能タブの「ついてくる技能」に「?」の説明を足した。** 能力値点・技能点・コンタクト `4/6 +2`・武術 `1/1 ・ 3/5` の分母が何か、`Ex-Con` `FiHP` `TF3` `−10%` といった略語が何の資質か、タレントでもらえる技能は選び直すと前の技能から無料分だけ下がること、ウェアが中に抱える装備の値段は別に掛かること — 数字と略語だけ出ていて説明のなかったところを、他のタブと同じ形で埋めました。

- 車輛・ドローンの武器マウントで搭載できる武器が一つもないとき、「搭載できる武器がありません。先に［武器］タブで武器を購入してください」と行内に表示し、選択欄を無効にしました（空の選択欄だけでは理由が分からないため）。

`/api/ready` を追加。カタログのウォームアップが終わるまで 503 を返すので、プラットフォームの起動プローブが「まだ使えない」コンテナにトラフィックを流さない。`/api/health` は従来どおり liveness。

- Google スプレッドシートの URL から「［SR5］キャラシテンプレート」を直接取り込めるようにしました（ツールバーの「URLから読込」）。「リンクを知っている全員」で共有されたシートだけ読めます。貼られた URL は使わず文書 ID だけを取り出して住所を組み立て直し、リダイレクトは 1 ホップずつ https と Google のホストを検査し、環境変数のプロキシを無視し、読み取りはアップロードと同じ上限で打ち切ります。この機能だけはサーバーから docs.google.com への外向き HTTPS が必要です。

- **技能グループに説明のツールチップを付けた。** 技能タブの技能グループ名の「?」から、そのグループに含まれる技能、作成時とカルマでのコスト（新しいレーティング × 5）、グループとして扱えなくなる条件が読めます。これまではマウスを乗せたときの `title` だけで、スマホやスクリーンリーダーでは読めませんでした。

**技能の専門化を、技能点ではなくカルマで買えるようにしました**
  技能タブの専門化の横に「カルマで」のチェックを足しました（プライオリティ作成中のみ）。チェックすると専門化は技能点（知識技能点）を使わず、7 カルマかかります。chum5 の `<buywithkarma>` として読み込み・書き出しします。

- **プライオリティのタレントでもらえる技能を選べるようにした。**
  マジシャンの魔法技能 2 つ、テクノマンサーの技能 3 つ、アデプトの技能 1 つ、アスペクト・マジシャンの技能グループ 1 つなどです。選んだ技能は決まった評価値まで無料で上がり、技能ポイントもカルマもかかりません。技能タブの一番上で選べます。
  chum5 の読み込みでも、Chummer がこの無料分を別に持っていたために技能の評価値が 2〜6 低く読まれていたのを直しました。書き出しでも Chummer と同じ形で残します。

キャラシテンプレートの更新を追いかける開発用スクリプト（`make template-watch`）。公開中のシートを取り込み、シート名・入力規則の選択肢とその範囲・見出し行の列ラベル・固定セルの見出し・ブロックの行数・技能名の一覧という、.xlsx 取り込みが当てにしている点だけを基準ファイルと比べ、差分を直すべき定数の名前付きで並べます。基準ファイルにない現状の取りこぼし（対応表にない選択肢、読めていない行）も同時に報告します。

ポートレートを 3 枚まで持てるようにした。.chum5 の mugshot も 3 枚まで読み書きする（メイン画像が先頭）。

Neon Anarchy のように設定ファイルでウェアの ESS 割引（`<allowcyberwareessdiscounts>`）が許されていると、サイバーウェアとバイオウェアの各行に「ESS 割引 %」（−100〜100）の欄が出る。入れた割引はそのウェアのエッセンスに掛かり、chum5 の `<essdiscount>` で往復する。

Worker に Cron Trigger を足し、10 分ごとに `/api/ready` を叩いて Cloud Run のインスタンスを 1 つ生かしておく。アイドルのインスタンスは課金されないので、コールドスタートの約 11 秒を実質ゼロ円で避けられる。

- **キャラシテンプレートと同じ形の .xlsx で書き出せるようにしました。**（`POST /api/characters/xlsx`、ツールバーの「.xlsx書出」）テンプレート自体は音の兔 様の著作物なので同梱せず、シート名と入力セルの位置だけを合わせたブックをゼロから組み立てます（テンプレートの .xlsx は Google スプレッドシート由来で計算式が全部 `__xludf.DUMMYFUNCTION` に化けているため、仮に配っても中身を書き換えると前のキャラクターの数字が残ってしまいます）。**取り込みと往復します**——サンプル4キャラクター（アッシュ・ララ・日本鬼・日本帝国オカルト探偵）は書き出して読み直しても差分ゼロでした。書き出す前に「このファイルで何が失われるか」を .chum5 と同じ形で出します（`POST /api/characters/xlsx/check`）。テンプレートは固定の枠なので資質10件・呪文20件・インプラント30件などの上限があり、選択肢もメタタイプ5種・覚醒者6種・グレード5種しかないので、はみ出した分と置き換えた分をそれぞれ報告します。実際に書き出して読み直して比べる作りなので、シートを増やしても報告が古くならずに済みます。

- **キャラシテンプレートの「成長ログ」を取り込むようにした** — セッションごとの報酬（新円・カルマ・
  日付・備考）が報酬履歴として入り、ログに行があるキャラクターはキャリアモードで開く。
  キャリアの基準値は取り込んだ時点のレーティングなので、シートで払った分が二重に請求されることはない。
  マイナスの行は報酬ではなく消費の履歴として残す。.xlsx 書き出しも同じシートに書き戻すので、
  往復しても失われない。

- **キャラシテンプレート（.xlsx）の取り込みを始めました。** 音の兔 様の Google スプレッドシート「［SR5］キャラシテンプレート」を .xlsx で書き出したものから、優先度・メタタイプ・覚醒者の種別・能力値・資質・能動技能・技能グループ・知識技能／言語技能・呪文／儀式・複合体・アデプト・パワー・導師精霊・インプラント・コムリンク／サイバーデッキ・装備・コンタクト・換金したカルマを読みます（`POST /api/characters/import-xlsx`）。テンプレートは日本語の名前を手で打ち込む作りなので、カタログの訳語と突き合わせ、当たらなかったものは警告として返します（`規制品(アレス…)`・`依存症／中度／クラム`・`軽度の依存症（…）`・`SIN持ち（国家SIN）`・`導師精霊（…）　メモ`・`導師精霊　鮫`・`アストラルビーコン`（中黒なし）・`国家SIN（日本帝国）`・`サイバーアイ[9]`／`└視覚強化R3[3]`／`（大光量補正）`（装飾と入れ子）・`非偽装型サイバーリム右腕全体`・`予備クリップ*12`／`医療キットR3`／`コムリンク: レンラク・センセイ`／`ライフスタイル（下流）一か月分` といった手打ちの書き方を解きます）。装備シートは名前を自由に書ける表なので機械的には 67% しか決まりません。残りは「近いものを選ぶか飛ばす」確認パネルに出し、シートに書かれていた個数・レーティング・備考と、名前の似ている品目の候補を添えます（先頭の候補が正解であることが多く、4サンプルで 89% まで1クリックで確定できました）。確認待ちの行はこのブラウザに残るので、途中でリロードしても残りが消えません。1件も黙って落としません。また、カタログに日本語訳のない項目は英語名のまま照合するようになりました（`Restricted Gear` のように空白を含む名前が、空白で切られて当たらなくなっていました）。

- **chum5 を書き出すと、読み込み直したときに変わる点を知らせるようにした。**
  ダウンロードした後、書き出したファイルをこのアプリで読み込み直し、武器や資質などが減る・増える、残りカルマや新円が変わるといった差があれば一覧で表示します。
  Chummer.exe 側の解釈の違いまでは分かりませんが、書き出しで取りこぼす項目には気付けます。

- **`make reconcile` が、書き出したファイルで何を言い落としているかを言うように
  なった。** `--fidelity` で、Chummer 自身が書いたセーブとこの app の書き出しを
  項目ごとに突き合わせます。今までの `--roundtrip` は**この app 自身の取り込み**で
  読み直すだけなので、「Chummer は要るのにこの app は読まない項目」には構造的に
  気づけませんでした —— どちらも見ていない項目は、どちらも見ていないから無傷で
  戻ってくるのです。Chummer が書いたセーブこそが「Chummer が何を期待するか」の
  唯一の言明なので、そちらと比べます。比べるのはキャラクター自身の頭（誰か、何で
  組んだか、何をいくらまで使えたか）だけです。持ち物の一覧はこの app がカタログから
  組み直すもので、違って当然だからです。テスト用セーブ 34 件すべてで、`sumtoten`・
  `special`・`totalspecial`・`maxkarma`・`gameplayoption` などが落ちていることが
  分かりました（Chummer.exe で読み直すと能力値がマイナスになる、という報告の出どころ）。
- **資質・ウェア・アデプト能力・メンター精霊が連れてくる技能を、技能タブから選べる
  ようになった。** 買うのではなく**名前を決める**だけの技能 —— 資質の技能枠、
  リフレックス・レコーダの対象、アデプト能力〈能力向上〉の対象、メンターの選択が
  連れてくる能力の対象 —— は、それぞれを与えている側（資質、サイバーウェア、アデプトの
  各タブと、メンターの選択欄の中）に選択欄がありました。変えに行く場所としては正しいの
  ですが、**見つける**場所としては誤りで、技能タブには枠があること自体どこにも出て
  いませんでした。知っている人にしか選べない設定です。同じ選択欄を技能タブの先頭にも
  並べ、どれが何から来ているかを併記しました。どちらで選んでも同じものです。

- **スタイル一式を `.zip` でも読み込めるようになった。** Android の Chrome には
  `webkitdirectory` が無く、**フォルダを渡す手段自体が存在しません** ―― スマホや
  Chromebook では、カスタムデータを参照するセッティングがそもそも読み込めませんでした。
  同じフォルダを固めた zip を、通常のファイル選択（「セッティングを読み込む」）から
  渡せるようにしました。展開後のパスはフォルダ選択のときと同じなので、以降の処理は共通です。
  依存は増やしていません（`DecompressionStream` は共有リンクの符号化で既に使っているもの）。
  日本語版 Windows が書く Shift_JIS のファイル名にも対応しています ―― 日本語で書かれた
  スタイルのディレクトリ名は日本語なので、これはこの app では例外ではなく通常のケースです。
- **使用ルールブック外の持ち物を、作成チェックが名指しするようになった。** ブックを外すと
  購入一覧からは消えますが、**すでに持っているもの**は消えません（GM が途中でブックを
  落としても装備を没収したわけではないし、Chummer から取り込んだセーブは来たものが来ます）。
  今まではその手掛かりが「2 つ目が買えない」しか無かったので、品名とブック記号を挙げる
  警告を出すようにしました。止めはしません ―― 卓で確認するためのものです。

- **`Permissions-Policy` と `Cross-Origin-Resource-Policy` を送るようにし、
  セキュリティヘッダの送り手 3 つを 1 つの表に揃えた。** ブラウザに届く経路は
  Caddy（同梱コンテナ）・Next（分割デプロイ）・FastAPI（`/api`）の 3 つで、
  それぞれが自分でヘッダを立てていて、揃っている保証が無かった（COOP は Caddy に
  無く、CORP は API にしか無かった）。Caddyfile・TypeScript の設定・Python の
  dict にまたがる 1 つのリテラルは置き場所が無いので、3 つを読んで比べるテストを
  共通の置き場所にした。カメラ・マイク・位置情報・決済など、このアプリが一切
  使わない機能は `()`（誰にも許さない）で切ってある。`Referrer-Policy` が API
  だけ厳しいのは意図的（JSON の本文にリンクは無い）で、そこもテストに書いてある。
- **CSP 違反の受け口（`/api/csp-report`）。** これまではポリシーは効いていても、
  違反しても誰も知りようが無かった: 厳しすぎる指示は機能を黙って壊し、緩すぎる
  指示は悪用した人だけが気づく。ページの CSP が `report-uri` と `report-to` の
  両方でこの URL を名指し（Safari は前者しか実装していない）、違反は `info` 1 行に
  なる。公開先ではブラウザ拡張が常に少し出すので、warning ではなく info。
  自分のクライアント以外が本文を書く唯一の経路なので、既知のフィールドだけを
  切り詰めて残し、改行は落とし（ログ行の偽造防止）、何が来ても 204 を返す。
- **公開するイメージに署名と SBOM を付けた。** どちらもマニフェストリスト
  （`docker pull` が解決する digest）に付くので、1 回の確認で両アーキテクチャを
  カバーする。署名は鍵なし（keyless）で、配る公開鍵も回すものも無く、証明書には
  署名したワークフロー・ref・コミットが記録される。SBOM は syft がイメージの
  レイヤーそのものを読むので、ロックファイルが要求した物ではなく実際に入っている
  物の一覧になる。確認の手順は `docs/deploy.md` に。リリースは署名が済むまで
  公開されない。
- **アップロード経路のファジングを 4 つ目の扉と圧縮層まで広げ、週 1 で深く回すように
  した。** これまで性質テストが見ていたのは `.chum5`・JSON・設定ファイルの 3 つで、
  `.chum5lz` の圧縮層（5 つの形式を順に試し、ファイルが申告したサイズで確保しかけ
  られる唯一の場所）と customdata のマージ（他人のツリーがこちらのデータファイルを
  書き換える経路）は素通りだった。エンドポイント越しに 4xx しか返らないことも
  1 本で固定した。PR では 1 性質 120 例のまま（回帰検査）で、5,000 例の本番の探索は
  `audit.yml` の週次に置いた — 分単位かかるものは PR に載せるものではないし、
  Hypothesis が見つける反例は「そのコミット」ではなく「コードそのもの」の話なので。

- **カタログの行の形を守るテスト。** `/api/catalog` の**トップレベルのキー**は
  以前から突き合わせていたが、行の中身（`WeaponCatalogItem` など 23 個の型）は
  手で保つしかなかった。実際の応答と型を比べるようにしたところ、2 件ずれていた:
  上の収束具と、`programs` が返している `cost_range` がどの型にも無かった件。
- **未処理の `<bonus>` タグが増えたらテストで出るようにした。** カタログ全体の
  約 3,600 ノード・230 種のタグは、現状すべて実装済みか意図的に黙らせてあるかの
  どちらかで、未処理は 0 件。`CHUMMER_REF` を上げて新しいタグが入ったとき、
  数か月後に誰かの `unimplemented_bonuses` で気づくのではなく、その場で赤くなる。
  ついでに、ヴィークルのステータス系のタグが黙っている理由（ヴィークル側の
  `_apply_vehicle_bonus` が「4/3」の舗装／不舗装の組で自分で処理している）を
  `SILENT_TAGS` に書き足した。他の group には全部理由が書いてあったので。

- **クリッター・パワーの訳語 36 件。** `data.json` は生成物なのに、生成器を走らせると
  差分が出る状態だった（カタログがクリッター・パワーを持つようになって、chumJA の
  名前が新たに一致するようになっていた）。生成器と中身を合わせ直したので、
  `regen_ja.sh` を走らせても差分が出なくなった。`Mundane` だけは英語のまま:
  クリッター・パワーのカテゴリ（非魔法）と優先度表のタレント（魔法を持たない）が
  同じ英語名で、訳語表は名前だけが鍵なので区別できない。

- **「ルールブックを選ぶ」の書名を日本語にした。** 日本語版が出ている 2 冊だけ、その版の
  題名で表示する（`Shadowrun 5th Edition` → 「シャドウラン 第5版」、`Run and Gun` →
  「ラン＆ガン」）。残り 61 冊は英語のままにしてある。音訳は結局こちらの当て推量に
  なるし、書名の隣にはもともと略号が併記されているので、英語版を持っている人には
  それで足りる（サプリメントの装備を英語で残しているのと同じ方針）。
- **装備・プログラム・ヴィークル改造の行にも「?」の説明を付けた。** 残っていた
  `title=` のレーティング説明を HelpTip に置き換える分で、touch とスクリーン
  リーダーでも読めるようになる。装備の行は容量 n/m と個数の扱い、プログラムは
  「1 本ごとに搭載先のスロットを 1 つ使う」「どこにも積んでいなければ働かない」、
  ヴィークルの改造は車体から食うスロットと標準装備の扱いを説明する。ヴィークル
  本体の説明にはスロットの上限も足した: 車両は R5 の 6 系統ごとに別枠で上限が
  BOD ＋ 車種の追加枠、ドローンは系統に分けず上限が BOD の 1 プール。

- **`make reconcile` が、資質の値段のズレでカルマが合わない分を切り分けるようになった。**
  セーブは資質に払ったカルマを値段表への参照ではなく数値で持つので、古い
  `qualities.xml` で書かれたセーブは今の値段では再現できない値を主張する。その差は
  そのまま「残りカルマ」に出る。`-v` でズレている資質を並べ、カルマの差がちょうど
  その分だけの行は `qdrift` と印を付ける。Miko の 1 カルマ差は
  `Functional Tail (Prehensile)`（セーブ 7、今のカタログ 6）だけが原因だった。

- **優先度表・アデプト・マーシャルアーツ・コムリンク／RCC にも説明を付けた。** 優先度表は
  セルの読み方（「6 (2)」は能力値点 6 と特殊能力値点 2、「24/2」は技能点 24 と技能
  グループ点 2）、アデプトはパワー点が魔力と同数であること・ミスティックアデプトの
  1 点 5 カルマ・Way 割引の総量が魔力÷4、マーシャルアーツは流派 7 カルマ・技 5 カルマ・
  作成時は流派 1 つと技 5 つまで、コムリンクと RCC は DR／A／S／DP／FW。

- **ウェア・複合フォーム・スピリット・スプライト・イニシエーション・ライフスタイルにも
  説明を付けた。** ウェアの行は ESS の減り方（グレードの倍率がかかった後の値）と
  キャパシティ、複合フォームは FV の読み方（L は唱えるときのレベル）とレベルが共振力を
  超えると物理ダメージになること・フェード抵抗、スピリットはフォースとサービスと束縛の
  違い、スプライトはレベルとタスクと登録の違い、イニシエーションは 1 等級あたり
  10＋等級×3 カルマとグループ・オーディール・師事の 10% 引き、ライフスタイルは月額の
  組み立てと総額と LP。

- **武器・防具・コンタクト・呪文にも説明を付けた。** 武器の行の「？」には Acc・DV・AP・RC・
  発射モード・装弾数・Reach のうち**その武器が実際に持つものだけ**が出る（ナイフに
  フルオートの説明は出ない）。防具は装甲値の足し方と「装甲値が最大の 1 着だけが効く」
  決まり、キャパシティ、装備していない場合。コンタクトはコネクションとロイヤリティの
  意味と、作成時の値段がその合計であること。呪文はドレインの読み方（F は唱えるときの
  フォース、F−3 ならフォース −3 で最低 2）、フォースが魔力を超えると物理ダメージに
  なること、ドレイン抵抗、射程と持続。

- **資質・エッセンス・乗り物にも説明を付けた。** 資質タブのカルマ行には有利・不利の
  カルマの決まりとキャリアの 2 倍、サイドバーのエッセンスには 6 から減ること・魔力と
  共振力への影響・0 で死亡、乗り物と機械の行には HND / SPD / ACC / BOD / ARM / PLT / SNR
  の読み方が出る。
- **知識技能と Exotic 技能にも説明を付けた。** 技能名の「？」に、関連能力値に加えて、
  知識技能は無料枠 (INT + LOG) × 2 と母語 1 つ無料・カルマ 1 点で 1 レーティング、
  Exotic 技能は対象ごとに別の技能でデフォルト不可、という決まりが出る。
- **技能に用語の説明を付けた。** アクティブ技能の技能名の「？」に、その行の関連能力値・
  区分・作成上限に加えて、判定ダイスの出し方、専門化（+2 ダイス、作成時カルマ 1 点）、
  未習得のデフォルト（能力値 −1）、作成上限の決まりが出る。
- **マトリックス値に説明を付けた。** サイバーデッキの配列（ATK / SLZ / DP / FW）の
  「？」に、それぞれ何の判定に使うかと、1 ターンに 1 回・無料行動で 2 つを入れ替えられる
  ことが出る。
- **`scripts/merge_chain.sh`**：PR を順番にリベース・検査・マージするスクリプト。
  CHANGELOG とテストのぶつかりは両方残す（`scripts/keep_both_sides.py`）。
- **入手可能度とグレードに説明を付けた。** サイドバーの「入手制限」「デバイスレーティング」の
  「？」に、入手可能度の意味（R / F の区別、作成時の上限）とデバイスレーティング上限が出る。
  ウェアのグレード欄にはマウスを乗せると、エッセンス・値段への影響と作成時の制限が出る。
- **計算値の修正を出どころ別に出す。** サイドバーのリミット・コンディションモニター・
  イニシアチブの「？」で、「修正 +N」をどの資質・ウェア・装備・パワーから来たかに分けて
  出す（例：Wired Reflexes +2）。重複しない強化などで名前の分と合計が合わないときは、
  差を「その他（重複しない分など）」の 1 行にまとめる。エンジンの計算結果に
  `stat_sources` を足した。
- **能力値に用語の説明を付けた。** 能力値タブの各能力値名の「？」に、その能力値が何に
  効くか（判定・モニター・リミットなど）と、作成時の範囲が出る。
- **入力欄に説明を付けた。** レーティング・Force・レベル・数量の欄にマウスを乗せると、
  何を決める欄か（ヒットの上限、値段や入手可能度への影響）が出る。あわせて、
  20 か所で英語のまま残っていた「Rating」「Force」「Level」の見出しを辞書に移し、
  日本語表示では「レーティング」「レベル」と出るようにした。
- **サイバーデッキと RCC にもアプリを入れられるようにした。** Chummer では `Software` を
  コムリンク以外にも入れられる（BLUE の RCC の Swarm）。このアプリはコムリンクにしか
  入れられず、デッキや RCC に入ったアプリは警告して計算から外していた。デッキ・RCC の
  画面にもアプリの一覧と追加欄を出し、機器を削除すると中のアプリも消える。
- **計算値にヘルプ（？）を付けた。** サイドバーのリミット・コンディションモニター・
  イニシアチブの横の「？」に、式・基本値・修正・合計が出る。マウスを乗せる・キーボードで
  フォーカスする・タップするのどれでも開き、スクリーンリーダーも読み上げる。
  文面は新しい `help.*` 辞書（日英）に置いた。
- **ウェアの中にギアを入れられるようにした。** Chemical Gland の薬品や Auto Injector の
  薬など、データの `<allowgear>` / `<allowdrug>` が許す種類だけを入れられる。
  サイバー／バイオの画面で追加・取り外しができ、.chum5 のウェアの `<gears>` と往復する。
  腺の値段 `20000 + (99 * Gear Cost)` にも中身の値段が入る（SCSi の Psyche で 19,800¥）。
  これまでは取り込みで中身を捨てて「取り込めませんでした」と警告していた。入れられない
  ウェアの中にあったものは、ほかのギアと同じく外に出して持たせる。

- **オートソフトをドローンや車両に直接入れられるようにした。** これまでは RCC にしか
  入らず、Chummer のセーブでドローンに入っていたオートソフトは取り込めずに捨てていた
  （Serpent の F-B Bumblebee）。ドローン・車両の画面で追加・取り外しができ、.chum5 の
  車両の `<gears>` と往復する。Chummer と同じく個数の上限は設けていない。
- **どこにも入れていないプログラムを持てるようにした。** Chummer では買ったプログラムを
  所持品に置いておけるが、このアプリは「付け先が要る」として計算から落としていた
  （Serpent では 12 件のオートソフト）。値段に入れて残し、デッキ・RCC の画面に
  「どこにも入っていないプログラム」として出し、入れる先を選べる。合わない機器に
  入っているもの（RCC のハッキングプログラム、コムリンクのオートソフトなど）も、
  警告したうえで同じように残す。
- **CI の Windows ジョブを frontend にも広げた。** `backend-windows` は入れてあったが、
  frontend 側は Linux でしか回していなかった。Node は Python ほど OS に左右されない
  ので狙いは狭く、リテラルの `/` で組んだパス、大文字小文字だけ違う import、
  CRLF で読むと結果が変わるツール — といったあたり。`format:check` が鋭い:
  prettier は LF 前提の設定なので、CRLF で checkout されたツリーでは落ちる。
  つまりこのジョブは `.gitattributes` が効いているかの実地試験も兼ねる。
- **CI に Windows のジョブを足した。** Chummer5a は Windows のソフトなので、
  これを手元で動かす人にも Windows は多い。それまで CI は全ジョブ Linux で、
  そこでしか壊れない書き方を誰も見ていなかった。`windows-latest` で
  バックエンドのテストだけ回す（ruff・mypy・型生成チェックはどの OS でも
  同じファイルを読むので、もう一度回しても得るものがない）。
- **CodeQL を CI に入れた。** 依存の既知脆弱性は `audit.yml` が見ているが、
  このリポジトリ自身のコードは誰も静的解析していなかった。バックエンドは
  設計上、他人のブラウザから来る信用できない XML を解析するので、テストでは
  出ない種類の穴（リクエスト由来の値で組み立てたパス、後戻りする正規表現、
  素通りする比較）を拾う余地がある。Python と TypeScript の両方を
  `security-and-quality` のクエリで解析し、結果は Security タブに出る。
  マージはゲートしない — このコードベースでの誤検出率が分かるまでは、
  読む価値はあってもリリースを止める価値はない。
- **電子機器の改造（Electronic Modification）を扱えるようにした。** Data Trails
  p.66 の改造 — Increase Attack や Modify Matrix Attribute、Add Module など
  32 件 — をカタログに載せ、コムリンク・サイバーデッキ・RCC のそれぞれに
  付けられるようにした。無料で、付けた機器のマトリックス属性を 1 点動かす。
  デッキのように属性が配列になっている機器では、`<modattributearray>` の
  とおり枠ごとに増減する（1 枠目 +1、2 枠目 -1 など）。.chum5 の読み書きにも
  対応し、Chummer 自身のテスト用セーブで「取り込めない品目」だった 3 件が
  なくなった。マトリックスの負傷ボックスへの影響（`<matrixcmbonus>`）は、
  そもそもこのアプリがまだ負傷ボックスを持っていないので入れていない。
- **車両に積んだギアを読み書きできるようにした。** メディキットやカメラなど、
  車両の `<gears>` にあるものを車両の持ち物として読み込み、同じ場所へ書き出す。
  Chummer が車両のセンサー評価から作る Sensor Array は、こちらは評価値で
  持っているので読み飛ばす。車両は入れ物として扱い、ほかのホストに差す品目
  以外は積める。
- **キャリアのセーブの支出履歴を読み込むようにした。** `<expenses>` のマイナスの
  行（家賃・購入・資質の取得など）を履歴として持ち、サイドバーの内訳に出す。
  値段はキャラ本体から計算しているので二重には数えず、書き出しでは元の
  マイナスの行として戻す。「Chummer との差」の中身を追う手がかりになる。
- **防具に入れたセンサーに、機能を付け外しできるようにした。** ヘルメットの
  Single Sensor に付くセンサー機能（カメラなど）が、防具の画面に出て、追加も
  取り外しもできる。読み込みと計算は前からできていて、画面だけができなかった。
- **防具にセンサーと視覚・聴覚強化を入れられるようにした。** ヘルメットや
  マスクの Single Sensor・Vision Magnification・Audio Enhancement なども、
  `<armorcapacity>` の分だけ防具の容量を使う。.chum5 の防具の `<gears>` から
  読み込み（これまでは取り込めないと警告して捨てていた、16 件）、同じ場所へ
  書き出す。防具の画面の「ギアを入れる」でも選べる。
- **値段を自分で決める品目を扱えるようにした。** Chummer のデータで値段が
  `Variable(下限-上限)` の品目 — カスタム品目（Custom Item）、Clothing、
  コムリンクアプリ（Theme Music など）、Uniforms など — をカタログに載せ、範囲内
  で値段を入力できる。カスタム品目には名前も付けられる。.chum5 の `<cost>` と
  名前とも往復するので、Chummer で作った「Wine」「Golden Lotus Flower」のような
  品目が取り込めずに消えることがなくなった。
- **防具にギアを入れられるようにした（ホルスター・メディキット・トロードなど）。**
  `<armorcapacity>` を持つギアは防具の容量をその分（数量ぶん）使い、改造と
  合わせて容量を超えるとエラーになる（Chummer の `Armor.CapacityRemaining`）。
  容量 0 の防具（帽子など）は調べない。防具の画面から入れ外しでき、防具を
  削除すると中のギアも消える。.chum5 では防具の `<gears>` から読み込み、同じ
  場所へ書き出す。古いセーブが改造の欄に入れていた Personal Drone Rack も
  ギアとして読む。センサーや視覚・聴覚強化は防具に入れられないので、読み込み
  時に取り込めなかったと警告する（これまでは何も言わずに捨てていた）。
- **ライフスタイルの快適さ・地域・防犯を上げられるようにした（RF p.219）。**
  1 段ごとに LP 1 と基本額の 10%（段の値段があればそれも）がかかり、上げ
  られるのはライフスタイルごとの上限まで。.chum5 の `<comforts>` / `<area>` /
  `<security>` とも往復する。ライフスタイル品質の選択肢は、LP を使わない
  ライフスタイルの一覧（allowed）で絞り込まなくなった。
- **Priority / Sum-to-Ten の作成中に、技能の上の何レベルかをカルマで買える
  ようにした。** 能力値（前の変更）の技能版。技能タブの各技能に「うちカルマ」
  欄が増え、その分は技能点（知識技能点）を使わず、上げた後の値×2（知識技能は
  ×1）カルマかかる。Chummer の `<base>` / `<karma>` とも往復するので、作成中に
  技能をカルマで上げた Chummer のキャラクターを読み込んでも「技能点の超過」に
  ならない。
- **`<prioritytable>` に対応した。** `priorities.xml` は Standard /
  Prime Runner / Street Level の 3 表を持っているのに、この app は Standard
  固定で、しかも未対応としても報告していなかった。セッティングが指定した表で
  計算・表示する。プライムランナー卓なら優先度 A の資金は 450,000¥ ではなく
  500,000¥ になる。データにない表を指定された場合は Standard に落として
  作成を続ける。
- **`critters.xml` のような「この app が読まないデータ」を未適用と分けた。**
  コデックス系のパックはどれも `amend_critters.xml` を含むため、毎回
  「未適用 1 件」が出ていた。パックに問題はなく卓にできることもないので、
  別の行で静かに知らせる。
- **customdata が何を変えたのか内訳を出す。** これまでは「217 件適用」と
  件数だけだった。ファイル・操作・書き換えたフィールドでまとめ、項目名まで
  並べる。`qualities.xml ・ source, page を変更 ・ 21 件` なら既存項目の
  出典差し替え、`martialarts.xml ・ 追加 ・ 57 件` なら新しいゲーム内容 —
  配布物が何をするものなのか、卓の側で検算できる。
- **スタイル一式をフォルダごと読み込めるようになった。** 配布されている
  ルールセットは `settings/` と `customdata/` が横並びの 1 フォルダなので、
  そのフォルダを選ぶだけで中のセッティングが全部プルダウンに入り、選んだ
  ものに合わせてカスタムデータが結合される。セッティングを切り替えるたびに
  フォルダを選び直す必要はない（同じフォルダの中身はこのブラウザに残る）。
  `sheets/` など残りの中身はデータセットに含めない。
- **customdata に対応した。** セッティングが参照している `customdata/`
  フォルダを読み込むと、追加の格闘技・武器・資質や、シャドウラン・コデックス
  向けの出典付け替えがそのまま効く。マージはローダより上流の XML に対して
  行うので、追加された項目は最初から同梱されていたものと区別がつかない。
  ファイルはブラウザに残り、サーバーはマージ結果だけを内容ハッシュの下に
  一時的に持つ（再起動で消え、次のリクエストが自動で送り直す）。
  適用できなかったルールは件数と理由を出す。
- 手元の Chummer セッティングファイル（`settings/*.xml`）を読み込めるように
  なった。優先度タブの「セッティングを読み込む」から選ぶと、使用ルールブック・
  作成方式に加えて、カルマ価格表・作成時の各種上限・カルマ→新円レート・
  禁止ウェア等級までそのファイルの値で計算される。読み込んだファイルは
  このブラウザにだけ残り、どこにも送信・保存されない。
- **未対応のハウスルールを明示する。** Chummer のセッティングは約 160 項目
  あり、この app が実装しているのはその一部。Chummer 標準から値を変えていて、
  かつ未実装の項目だけを名指しで警告に出す。黙って無視はしない。
- セッティング（ルールセット）の選択。優先度タブの先頭にプルダウンが増え、
  Chummer 同梱のセッティングを選ぶと、使用ルールブックと作成方式がまとめて
  切り替わる。ルールブックは個別にチェックしても変えられる。
  無効にしたルールブックの項目は購入一覧から消えるが、**すでに所持している
  装備・資質は消えない** — カタログ本体は絞らず、購入一覧だけを絞っている。
  初期状態は「制限なし」なので、既存キャラの見え方は変わらない。
- `.chum5` はセッティング名を書き出し / 読み込みする。Chummer は使用書籍を
  セッティングファイル側に持つのでセーブには入っておらず、読み込み時は
  同梱プリセット名と照合して復元する。知らない名前は名前だけ復元し、
  ルールブックは無制限のままにする。

まだ入っていないのは式で書かれたハウスルール（コンタクト点・知識点など）と、
Chummer の amend エンジンのうち実データが使っていない部分。段取りは
`docs/plans/settings-plan.md`。

### Changed

- **アデプトタブのテストを埋めた。** 導入済みパワーの行（割引後の値段・無料レベル・合計レーティング）、Way 割引のチェック、ミスティック・アデプトのスライダー、気焦点の結合と編集 — 画面には出ているのに一度も走っていなかった経路にテストを付けました。振る舞いは変えていません。

- **bonus タグの処理を、`if/elif` の連鎖からタグ → ハンドラの表に置き換えた。** 4 つのドメインモジュールに散っていた 148 分岐を、`@handles("...")` で自分のタグを宣言する 1 タグ 1 関数にしています。実装済みタグの一覧（`IMPLEMENTED`、手書き 188 行）は表のキーから導出されるようになったので、ハンドラと一覧がずれる余地が無くなりました。振る舞いは変えていません（カタログ内の bonus ノード 3,574 件で出力の一致を確認済み）。

- **キャリアのカルマ計算とアデプトパワー選択にテストを追加した。** 知識技能・専門化・エキゾチック技能の karma spend 70 行と、`<selectpowers>` の選択が未記入・選択肢外・未知のパワーだったときの 3 種類の警告は、どのテストも通っていませんでした。`engine/compute/_career.py` が 84% → 98%、`engine/qualities/_binders.py` が 71% → 91% になります。

- 開発の手順: 変更履歴は PR ごとに `changelog.d/<名前>.<種別>.md` へ書き、リリース時に `make changelog` で `CHANGELOG.md` にまとめるようにした。
  PR どうしが `[Unreleased]` の同じ行を書き換えなくなるので、毎回の競合がなくなります。コードを変える PR で書き忘れると CI が知らせます。

- **書き出した `.chum5` が Chummer の読む欄を落としていないか、CI で見張るようにしました。**
  Chummer 自身のテスト用キャラ 34 件と項目ごとに突き合わせ（`make reconcile` の `--fidelity`）、
  Chummer が読み戻す欄が欠けていれば落ちます。Chummer が書くだけで読まない欄（読み込み時に計算し直す
  `totalvalue` など）と 5.202 時代の綴りは、理由つきで一覧に分けました。あわせて、魔法があるのに
  伝統を持たないキャラ（アデプト）にも Chummer と同じ空の Custom `<tradition>` を書きます。

- **デプロイがトラフィックをどう動かすかをテストで固定した。** 新しいリビジョンは誰にも応答しないまま作られ、切り替えるまで現行が全リクエストを受ける —— 本番に触る唯一のスクリプトの、この判断が検証されていなかった。

`/api/ready` 起動プローブのコールドスタートを実測し、`docs/deploy.md` と計画ドキュメントを実測値に差し替えた。

- **テストのカバレッジに下限を入れ直した。** frontend の閂を実測（statements 83.6 / branches 67.0 / lines 85.3）の少し下へ上げ、backend には下限が無かったので `fail_under = 92`（実測 94.1）を入れました。目標値ではなく、テストの無い機能が入ったり、通すためにテストが消されたときに CI が気づくための閂です。

新規キャラの既定のルールセットを「日本語環境」にしました。日本語版のある基本ルールブックとラン＆ガンに、シャドウラン・コデックスを加えた 3 冊から選べます。設定の選択肢の先頭からいつでも選び直せ、Chummer への書き出しでは Standard として扱われます。

CI の Docker ビルドキャッシュを `mode=max` から `mode=min` に変えた。中間ステージのレイヤーを全部書き出していたため、リポジトリの Actions キャッシュ 10 GB のうち 6.59 GB（428 件）を占めていた。

- **キャリアモードの往復を E2E に足した。** 報酬の記帳・作成完了の切替・能力値の昇格が、エンジンが作成時ベースラインに対して付ける値段どおりに課金され、リロード後も同じ値段のままであることをブラウザで確認します。ベースラインは IndexedDB のキャラクター記録に載って往復するので、unit（`lib/api` をモックするのでエンジンが値段を付けるところを見ない）と pytest（ブラウザを通らない）のどちらからも届かない継ぎ目でした。

- **装甲値・ダメージコード・精度の文字列演算にテストを追加した。** `engine/formulas.py` は `Rating * 2`・`Physical-1`・`—`・`Special` のような「先頭が整数でない」書き方を扱う関数の集まりですが、ちょうどその非整数の分岐 30 行がどのテストも通っていませんでした（79%）。設定ファイル由来の知識ポイント式（`eval_attribute_expression`）が `**` や `__import__` を拒んで `None` を返すことも併せて固定しています。`engine/qualities/_picks.py` も、所有していないクオリティの選択が `quality_extras` に残ったときに捨てられることを含めて 80% → 100% にしました。

- **chum5 の書き出しで、読み込み直すと変わる点があれば、ファイルを書く前に確認するようにした。**
  差の一覧の下に「このまま書き出す」「やめる」を出します。差がなければ、今までどおりすぐ保存されます。確認中にキャラクターを編集すると、一覧は古くなるので消えます。

- **保存するファイルの名前に日時が入るようになった。** これまでは `名前.chum5` だったため、同じキャラクターを 2 回書き出すとブラウザの採番（`名前 (1).chum5`）になり、どちらが新しいのか名前からは分かりませんでした。`Ghile Mear_20261003-191230.chum5` のように、書き出した日時（手元の時刻、秒まで）を入れます。.chum5・.xlsx・JSON・FVTT の 4 つすべてが対象です。拡張子が同じ JSON と FVTT は `-fvtt` で区別できるようにし、ファイル名に使えない文字や末尾のピリオドも整えています。

キャラクターの再計算が約 3 分の 1 速くなった（テスト用キャラ 34 体の平均で 4.9 ms → 3.2 ms）。

- **フロントエンドの依存をまとめて上げた（Next.js 16.3.6 ほか）。** 出荷される Next 本体が動くので断片を残します。振る舞いは変わりません。

- **Foundry VTT 書き出しのコードを読める大きさに割った。** 977 行の 1 ファイルだったものを、取り込み側と同じ並び（skills / life / magic / combat / gear / vehicles / _common）に分けました。書き出される内容は 1 バイトも変わりません。

- **入れ物に入れたギアを、入れたまま持てるようにしました。** 予備クリップの弾薬、メディキットの補充品、
  ハードシェルケースの手榴弾、携帯注入器のドラッグなど。`gear.xml` は容量も `<addoncategories>` も
  書いていないので、これまでは取り込みのたびに中身を全部取り出して「別に持たせました」と言っていました
  （Chummer のテスト用キャラ 34 件で 33 件の警告 → 1 件）。持つことは、データの裏づけを要する規則では
  ないという扱いに変えました。コムリンクの差し込み口・防具・武器の弾・ウェアの `<allowgear>` のように
  規則が決めている場所は今までどおりです。あわせて、ギアタブで入れ物の中身を深さに関わらず表示し、
  「…に入れる」「取り出す」で入れ替えできるようにしました。

入力のたびに届く計算結果に、オートソフト・アプリ・ギアで選べる候補の一覧を載せないようにしました。一覧はもともとカタログにあるので、画面はそちらから読みます。大きなキャラ（Chummer のテスト用セーブの Serpent）では、1 回の返答が 304 KB から 182 KB に（圧縮後は 42 KB から 27 KB に）減りました。

- **スキルソフト・アプリ・センサーの検証経路にテストを追加した。** どれも「正常系は通っているが拒否側は誰も読んでいない」状態でした。スキルワイヤなしのアクティブソフトがレーティングをそのまま与えてしまわないこと、スキルジャックの定格で頭打ちになること、コムリンクに同じアプリを 2 つ積んだら指摘されること、センサー機能がハウジング・アーマー・ビークルのどこに載せられるかの 4 種類の拒否を固定しています。`engine/skills/_skillsofts.py` が 74% → 91%、`engine/gear/apps.py` が 79% → 84%、`engine/gear/sensors.py` が 82% → 88%。

- **日本語リテラルの抽出が完了したので、残数を数える仕組みを畳んだ。** `eslint-suppressions.json` は中身が `{}` になっており、最後まで残っていた `metadata` の 2 件も辞書経由になっていました。抑制ファイルと `lint:suppress` / `lint:prune` を削除し、設定とドキュメントの「残り約 1,200 件」という記述を実態に合わせています。新規の日本語リテラルを止める `no-restricted-syntax` はそのまま残ります（むしろ抑制で通す道が無くなりました）。

- **ファイルを読み込んだときに「引き継げなかったもの」を一覧のパネルで見せるようにした。** これまでは赤いエラー欄に 15 件ぶんをスラッシュでつないだ 1 行として出ていました。読み込みは失敗しておらず（キャラクターは開いています）、1 行につないだ 15 件は誰も読めないので、書き出し前の確認と同じ見た目のパネルにして 1 件 1 行で並べ、自分で閉じるまで残るようにしました。件数は実際の総数で、並べるのは先頭 20 件までです（残りは「ほか N 件」）。.chum5・Foundry VTT・キャラシテンプレート（ファイルと URL の両方）すべてに効きます。

- **インポート系ルートの最後の防波堤にテストを追加した。** 5 つのインポートルートはいずれも「インポータが想定外の例外を投げたら 500 ではなく、ユーザーが対処できる通知を載せた 400 にする」という同じ形を持っていますが、この分岐はどのテストも通っていませんでした（`NoticeError` 側だけがテストされていた）。あわせて `customdata` の空・サイズ超過の 2 つのガードも押さえています。`api/import_routes.py` が 75% → 96% になります。

.chum5 と settings ファイルのアップロードについて、成功したときの応答の形をテストで押さえた。これまで両エンドポイントは失敗する入力でしか叩かれておらず、応答のキーが欠けてもテストは緑のままだった。

- **「読込」と「URLから読込」が何を読めるのかを書いた。** 「読込」ボタンには説明が 1 つも付いておらず、ラベルの `(JSON/.chum5/.xlsx)` だけでは「Excel なら何でも」「どの JSON でも」と読めました。読める 4 種類（このアプリの JSON ／ Foundry VTT（shadowrun5e）のアクターを Export Data した JSON ／ Chummer5a の .chum5・.chum5lz ／ シャドウラン5th 日本版非公式wiki で紹介されている、音の兔（ねのうさ）様の「［SR5］キャラシテンプレート」の .xlsx）と、読めないもの（一般の Excel ブック、他の JSON、他サイトのシート URL）を明記しました。「URLから読込」も、貼れるのが `https://docs.google.com/spreadsheets/d/…` だけであることを欄の横に出します。

- **新円の表記を統一した。** 「ニューヨン」「ヌーヤン」「ニューエン」と揺れていた 6 箇所（画面に出る「残り新円が…」の文言を含む）を用語集どおり「新円」に直し、用語試験の禁止語にこの 3 つを加えて戻らないようにしました。

- **`scripts/chum5_reconcile.py` を章ごとのパッケージに割った。** 828 行 1 枚だったものを
  `scripts/reconcile/`（`_saves` / `prices` / `balance` / `roundtrip` / `fidelity` / `cli`）に。
  答えを返す側と印字する側が分かれ、比較そのものは stdout を捕まえずに呼べる。
  コマンドの使い方・各不一致の読み方は従来どおり `chum5_reconcile.py` の説明書きにある。

技能タブで画面の外にある実践技能のカテゴリをレイアウト・描画しないようにし、タブを開く時間を 1 割ほど縮める。

- **`useCharacterEditor` を 4 つに割った。** 581 行の 1 フックに取り込み・書き出し・
  カタログ再取得が同居していたのを、`useCharacterImport` / `useCharacterExport` /
  `useCatalogReload` に切り出し、中核は 300 行に。返す形は同じなので画面側は無変更。
  3 箇所あった「blob をリンクにして click」の重複は `offer()` にまとめた。

- **キャラクターのルートを役目ごとに 3 つのファイルに分けた。** 取り込み（JSON・.chum5・.xlsx・URL・Foundry・設定・customdata）・書き出し（.chum5・.xlsx・Foundry と往復チェック）・状態計算が 1 ファイル 323 行に同居していました。`api/import_routes.py` と `api/export_routes.py` に割り、`api/characters.py` は状態のルートだけにしました。URL もレート制限も答えの形も変えていません（OpenAPI のパス一覧が分割の前後で一致することを確かめました）。

- **資質・サイバーウェア・バイオウェア・ギアなどの一覧が、縦に長い画面で下を余らせていたのを直した。** 一覧の高さが画面の 58%（最大 760px）で頭打ちになっていたので、上に載っているタブ行や検索欄のぶんを除いた残り全部を使うようにしました。狭い画面での高さは変わりません。

- **ツールバーのボタン配線にテストを追加した。** ココフォリア出力・チャットパレット・共有リンク・各書出・キャリア移行・レイアウト切替・読込は、描画のテストはあってもクリックされたことが一度もなく、`Toolbar.tsx` の文カバレッジは 26.7% でした。`lib/cocofolia.ts` 側は 94% あるので、引数の取り違えや `copied` キーの取り違えはビルダーが緑のまま通り抜けます。ハンドラを一通り押すテストを足して 96.9% になりました。

- **API サーバ（uvicorn）を 0.54 系に上げた。** 出荷するイメージが載せる依存なので断片を残します。振る舞いは変わりません。

- **フロントエンドのテストをスレッド実行にして、CI を少し短くした。** vitest の既定はワーカーごとに Node を起動する子プロセスで、その起動ぶんがそのまま待ち時間になっていた。手元で約 10%、プロセス起動が最も高くつく Windows の実行（PR のクリティカルパス）ではそれ以上縮む。テストの中身は変えておらず、1034 件すべて通ったままです。

- サーバーの起動時にカタログを先に用意するようにした。再起動後に最初に開いた人が待つ時間が 0.4 秒ほど縮む。

- **装備シートの「名前をカタログに当てる」部分を別ファイルに分けた（内部の整理）。** 356 行あった `xlsx_import/gear.py` は「表を読む」処理と「名前を推測する」処理が混ざっていました。後者（`split_row`・`build_index`・`resolve`・`suggest`）を `xlsx_import/_match.py` に移し、単体の試験を 16 件足しました。振る舞いは変わりません（移した行は 1 つの改名を除いて元のままです）。

- **キャラシテンプレートのアデプト・パワー枠をシートの実寸に合わせた** — 20 行と決め打ちしていたところを、
  シート自身の書式が示す 19 行（27〜45 行目）に。読み込みは枠の下の罫線行を見なくなり、
  書き出しもそこへはみ出さなくなる。

- `.xlsx` の書き出し前に出る確認で、設定（使用ルールブック・ハウスルール）が引き継げないことを「その他が変わります」ではなく具体的に伝えるようにしました。キャラシに設定欄がないため必ず出る報告なので、毎回同じ曖昧な文が出て読み飛ばされるのを避けます。

- 内部整理: `engine/compute/economy.py`（728 行）を段階ごとの 4 ファイル（優先度・技能・カルマ・社会）に分けた。計算結果は変わりません。

- **カスタムデータが足りないときの案内に、その場で直す手段を付けた。** セッティング
  ファイル単体を読み込んでもカスタムデータは付いてこない ―― `settings` と `customdata`
  が並んだフォルダを、フォルダごと選ぶ必要があります。今までの薄字 1 行は「無い」とだけ
  言っていて、「別に選ぶものがある」とは言っていなかったので、**この app はハウスルールを
  読めない**と読めてしまっていました。警告色にし、参照している件数を出し、フォルダ選択を
  その行のボタンから開けるようにしました。あわせて、読み込んだ**後**に何が起きるかも
  正確に言うようにしました。
- **購入一覧の既定表示が、使用ルールブックの設定に従うようになった。** 検索欄が空のとき、
  一覧は設定と無関係に SR5 だけを出していました。見えている絞り込みの下に、もう一枚見えない
  絞り込みが敷かれていたことになります ―― 全ルールブックを有効にしても防具は 202 件中 12 件
  しか出ず、ルールブックを**有効にしても**検索するまで何も変わりませんでした。これを外し、
  ルールブック設定だけが既定表示を決めるようにしました（Standard なら今までどおり 12 件、
  Full House なら 172 件中 120 件＋「他 52 件」）。カテゴリのチップも、選ぶと空になる
  ものが出なくなります。ライフスタイルとドラッグの「よく使うものだけ先に出す」一覧は
  ルールではなく利便なので、そのまま残しています。
- **資質とメンターの精霊にも、使用ルールブックの制限が掛かるようになった。** ブック絞り込みは
  `CatalogPicker` / `PickerList` を通る一覧にしか効いていませんでした。資質タブは自前で一覧を
  組んでいたため、Chrome Flesh を外したセッティングでも「プロトタイプ・トランスヒューマン」が
  検索に出て、そのまま取得できました。メンターの一覧も同様です。取得済みの資質は
  「取得済み」節に残り、選択中のメンターはプルダウンに残ります（自分の選択値を黙って落とす
  `<select>` は「メンター無し」に見えるため）。
- **装甲値や値段の行が読めるようになった。** 品名の下の詳細行 ―― `装甲 12 / 1,000¥ /
  入手 2` ―― は、ヒントや脚注と同じ薄いグレーの 0.8rem でした。そこに並んでいるのは
  シートを作っている数値そのものなので、専用の色（`--muted-stat`、背景とのコントラスト
  6.95 → 10.99）に上げ、桁が縦に揃う等幅数字にしました。`.muted` 全体も 0.8rem →
  0.85rem。
- **タブバーが画面の上に留まるようになった。** ギアの一覧を下まで見てから別のセクションに
  移るのに、いちいち一番上まで戻る必要がありました。タブバーを `<header>` の外に出して
  `position: sticky` にしています（sticky は自分の入れ子の中でしか効かないので、ヘッダーの
  中にいる限り留まれませんでした）。狭い画面ではタブを折り返さず横 1 行にします ―― 20 個を
  折り返すと 5 段になり、スマホの画面の 1/4 を常時占有してしまうためです。
- **`make reconcile` が、金額の差がどこにあるかを言うようになった。** `--locate NAME` で、
  セーブ自身が記録している品目の値段と我々の請求額を並べ、「他の費目が全部正しいなら
  この費目はいくらでなければならないか」を出します。全品目がセーブと一致する費目は
  候補から外れるので、たいてい 1 つに絞れます。手作業だった絞り込みがコマンド 1 つに
  なりました。品目の値段がカタログと違うセーブには `gdrift` 印（`qdrift` のギア版）。
- **印刷シートが 2 ページに収まらないときの崩れを直した。** `break-inside: avoid`
  が節ごと（技能表なら 40 行まとめて）に掛かっていました。1 ページより高い塊に
  「割るな」と言っても縮みはせず、残りのページを白紙にしてから結局途中で割れます。
  約束を守れる大きさ ―― **行・リスト項目・ステータス欄** ―― に移し、節は次ページへ
  続いてよいことにして、見出しは `break-after: avoid` で本文に連れて行くようにしました。
  `<thead>` を持つ 5 節では、続きのページで見出し行が繰り返されます。
- **印刷の 2 ページ目にキャラクター名を入れた。** プリンタから出てくるのはばらの紙で、
  今までその 1 枚には誰のシートかを示すものが何もありませんでした。
- **日本語の行分割を印刷シートのセルに指定した。** `line-break: strict` で行頭の
  「、」「。」を止め、`overflow-wrap: anywhere` で長い英語の装備名が列をページ幅より
  広げる代わりに折り返るようにしました。
- **黙らせているボーナスタグの根拠を、データに結び直した。** `SILENT_TAGS` は
  一度入れたら永久に黙る集合でした。5 つ（`addgears` / `knowsoft` / `limit` /
  `linguasoft` / `selectpower`）は**データに 1 件も無く**、何も黙らせていなかったので
  外しました。残りのうち「その 1 つの資質にしか無いから」という理由のもの
  （`limitcritterpowercategory` 26・`metageniclimit` 3・他 8 件が各 1）は
  `SILENT_TAG_SITES` に件数を固定し、`CHUMMER_REF` の更新で別の場所に増えたら
  テストが気づくようにしました。`limitcritterpowercategory` が表示に影響しないことも
  確かめました — 26 件すべて Infected と Dracoform にあり、どちらも能力を隣の
  `<critterpowers>` で名指ししているので、カテゴリは何も決めていません。

- **`Mundane` の読みを「マンディン」に決めた。** カタログはこの英語名を 2 つの意味で
  使っています — 優先度表の才能（魔法を一切持たないキャラクター）と、非魔法のクリッター
  能力のカテゴリ。翻訳テーブルは英語名だけをキーにするので両方を同時に満たせず、今まで
  英語のままにしていました。**プレイヤーが見るのは前者だけ**（クリッター能力は
  name/type/action/range/duration で配信され、カテゴリは配信されていない）なので、
  用語集の「マンディン」を採ります。chumJA の「通常生物」だと、作成時に選ぶセルに
  「通常の生物」と出ていました。
- **ファジングの深さをイベントごとに決めるようにした。** 5,000 例の探索を
  `audit.yml` に置いたとき、このワークフローが `pull_request` にも応答することを
  見落としていて（上の依存監査はそうである必要がある）、**全 PR で 3.3 分**
  払っていました。PR は 500 例の浅い追加パス、それ以外は 5,000 例の本探索に。
  PR の回帰検出は元々 ci.yml が 120 例で見ています。
- **CI のゲートを 1 つに畳んだ。** 必須チェックはリポジトリの外（Settings）で
  **名前の文字列一致**で指定するので、そこに書かれていないジョブはゲートになりません。
  実際に必須だったのは `frontend` / `backend (3.13)` / `e2e` の 3 つだけで、
  `backend-windows` も `frontend-windows` も `docker-build` も素通りでした（#276 が
  Windows で赤いままマージされたのがこれ）。ci.yml の末尾に、他の全ジョブが success
  でなければ落ちる `ci-ok` を置き、**何がマージを止めるかをリポジトリの中で**
  管理できるようにしました。ジョブを足すときは `needs` に足すだけです。
- **`merge_chain.sh` が、全チェックの green を見てから auto-merge を掛けるようにした。**
  逆順だったので、スクリプトが `STOP` で止まっても GitHub 側に渡した指示は残り、
  必須でないチェックが落ちた PR がそのままマージされていました。マージされなかった
  場合は auto-merge を解除して終わります。
- **日本語訳の突き合わせパスが、書籍ごとに走らせられるようになった。**『ラン＆ガン』
  専用だった台帳の仕組み（`make_rg_worksheet.py` / `import_rg_worksheet.py`）を
  `make_ja_worksheet.py --book` / `import_ja_worksheet.py --book` に一般化し、
  どの本をどの資料で答えるかは `backend/scripts/ja_books.py` の登録表に置いた。
  日本語版が無い Run Faster・Street Grimoire・Data Trails を、3 冊の内容を再録した
  『シャドウラン・コデックス』由来として登録（＝「その 1 冊の翻訳」ではなく訳語源）。
  カタログのページ番号はコデックスでは通用しないので、台帳がその旨を出す。台帳の
  健全性テストは書籍ごとの `DECIDED_FLOOR` を持つ `test_book_coverage.py` に。
  **3 冊の読み込み作業自体は未着手**で、`data.json` はバイト単位で不変。実測では
  RG は 506 件のうち 488 件が既に日本語（＝突き合わせ）だったのに対し、RF は
  732 件中 91 件、DT は 188 件中 27 件しか無く、こちらは大半が打ち込みになる。
- **コンテナが「開ける URL」を自分で言うようになった。** `docker compose logs` には
  Next の `http://127.0.0.1:3000` が出ますが、それは公開されていません（外に出ている
  のは Caddy の 8080 だけ）。Windows で `docker compose up -d` から入った人は、その行を
  見て 3000 を開こうとします。`make up` は最後に正しい URL を表示していましたが、
  `make` の無い環境には何も無かったので、/api/health が実際に応答するまで待ってから
  `ready → http://localhost:8080/` を出す一発実行のプログラムをコンテナ側に入れました。
- **README の貼り付け用ブロックから行末コメントを外した。** 端末によってはブロックを
  貼ったときに改行が 1 つ落ち、次の行が直前の行のコメントに飲み込まれて**エラーも出さず
  実行されません**（`docker compose up -d` がまさにその位置にいました）。コメントは
  ブロックの外に出し、Windows 節に 3000 の行についての注意も書きました。
- **mypy がオフラインツール（`backend/scripts/`）も見るようになった。** 手で読んで
  たまに走らせるだけのコードは、間違った注釈が一番生き残る場所で、実際
  `chum5_to_state` は警告の型を `list[str]` と名乗っていた（本当は
  `list[Notice]`）。`scripts/` に `__init__.py` が無く、テストからは
  `scripts.foo`・スクリプト同士からは `foo` に見えるので、
  `explicit_package_bases` を足して二重に見つからないようにしてある。
- **`economy.py` の 484 行の関数を、フェーズごとの 4 つに割った。** 優先度表の配点
  （12）・技能の支出（13）・カルマ台帳（14）・社交と内訳（15）で、docstring が
  もともと名乗っていた区切りそのまま。互いのやり取りは全部 `ctx` 経由だったので
  機械的に割れた（境界を越えていたローカルは 2 つだけで、どちらも純粋な射影なので
  必要な側で作り直している）。振る舞いは不変: テスト 1045 件に加えて、
  `make reconcile` の 27 体分の出力がバイト単位で一致することも確認した。

- **`frontend/next-env.d.ts` を git の管理から外した。** `next dev` は中の import を
  `.next/dev/types/` に、`next build` と `next typegen` は `.next/types/` に向けて
  書き換えるので、追跡していると最後に走らせたコマンド次第で差分が行き来していた。
  Next 自身のドキュメントも「バージョン管理に入れるべきではない」と言っており、
  木に無くても困らない: `npm run typecheck` が先に `next typegen` を走らせて
  生成する（0.4 秒ほど）。おまけに、これまで型チェックが見ていなかった
  ルート型（`.next/types/routes.d.ts`）も実際に見るようになる。

- **CI を速くした。** 全体の壁時計が 4 分から 2 分台に縮む。イメージのビルドは
  テストと同じソースを読むだけなのでテスト待ちをやめ、公開だけを別ジョブに分けて
  ゲートを残した（赤いコミットは今も公開されない）。frontend の typecheck・lint・
  prettier は vitest を待たない別ジョブ `frontend-static` にし、`next build` の
  キャッシュを追加。Playwright のブラウザもキャッシュする。Windows の frontend
  からは、どこで動かしても結果が同じ typecheck と lint を外した。coverage の計測は
  main の push だけにしたので、下限割れは PR ではなくマージコミットで赤くなる。

- **`make reconcile` が書き出し→読み直しの往復も確かめるようにした。** Chummer の
  テスト用セーブを 1 件ずつ書き出して読み直し、持ち物（ギアの区分・ウェア・車両改造と、
  それぞれ親の中にあるか）と使った新円が変わらないかを見る（`--roundtrip`）。
  新円が合わないときに 1 件の品目ごとの値段を並べる `--items NAME` も足した。

- **取り込み経路で素の `xml.etree` / `minidom` を使えないようにした。** 信頼できない
  XML は `parse_untrusted`（defusedxml）で読む決まりだが、それを破るコードが入っても
  誰も気づけなかった。ruff の `S313` / `S314` / `S318` / `S319` を有効にし、違反は
  CI が落とす。同梱ファイルしか読まないローダー・テスト・スクリプトは除外し、
  個別の例外（同梱の `settings.xml`、書き出しの自前出力の整形など）は理由付きの
  `noqa` にした。`customdata.py` のツリー複製は再パースをやめて `copy.deepcopy` に。
- **`derived.ts`（1,245 行）の行型を `lib/types/rows/` に分野ごとに分けた。**
  `Derived` が並べる行の型 38 個を `character` / `magic` / `gear` / `lifestyle` /
  `vehicles` / `ware` に移し、`derived.ts` は再エクスポートするだけにした（`Derived`
  本体は契約テストが直接読むので残した）。型の中身は変えていない。
- **`app/models.py`（678 行）を `app/models/` パッケージに分割した。** `gear` /
  `magic` / `social` / `settings` / `career` / `character` と共通ガードの `_common`。
  `from app.models import ...` は無変更。型生成スクリプトは `models.__all__` の順に
  出力し、コメントをパッケージ内の全ファイルから拾うようにした（`generated.ts` の
  差分はヘッダ 1 行のみ）。
- **`engine/gear/vehicles.py`（624 行）を `gear/vehicles/` パッケージに分割した。**
  `gear/weapons/` と同じ形で、能力値の `stats`、改造スロット勘定の `slots`、
  `equipment`、`mods`、`drones` に割った。関数の中身は移動のみ。
- **タブのテストが `TabPanelProps` の 9 個の props を毎回並べるのをやめた。**
  30 ファイル 42 か所にあった重複を `tests/fixtures.ts` の `panelProps()` にまとめ、
  既定値と違う props だけが残るようにした。アサーションは変えていない（−496 行）。

- **CSP から `script-src 'unsafe-inline'` を外した。** これまでは Next が埋め込む
  起動用スクリプトに nonce が付かなかったので、インラインのスクリプトを丸ごと
  許していた。つまり XSS が 1 箇所でもあれば、そのまま実行されていた。
  `frontend/proxy.ts` がリクエストごとに nonce を作って CSP に入れ、Next が
  描画時にそれを自分のスクリプトタグに付ける。nonce はリクエスト時にしか
  作れないので、ページはビルド時に作らずリクエストごとに描画する（ローカルで
  1 ページ 16ms 程度）。`style-src` の `'unsafe-inline'` は残した — React は
  `style={...}` を属性で書き、属性に nonce は付けられず、nonce があると
  ブラウザは `'unsafe-inline'` を無視するので、入れるとアプリ中のスタイルが
  全部止まる。CSP の設定場所は `proxy.ts` の 1 箇所になり、`next.config.ts` と
  `deploy/Caddyfile` の静的な CSP は消した（Caddy には、上流が何も付けなかった
  ときだけ使う厳しい既定値を残した）。開発サーバーにも CSP が掛かるように
  なった（`'unsafe-eval'` と HMR 用の `ws:` だけ緩める）。
- **派生データの入れ子の型も、サーバーとフロントエンドで突き合わせるようにした。**
  これまでは上位のキーの集合だけを照合していた。サーバー側で `TypedDict` に
  なっている値（`points`・`karma_chargen`・`metatype_info` など 30 ほど）は
  中身のキーも照合する。これで 4 か所のずれが見つかり、`derived.ts` を直した:
  `movement.sprint_bonus`、`metatype_info.parent` / `.source`、
  `action_dice_pools[].needs_action` が未宣言だった。`points` は
  `Record<string, …>` から名前付きのキーにし、テスト用のデータに抜けていた
  `contacts` を足した。
- **CodeQL の指摘のうち、直す価値のある 3 件を直した。** 用語集生成スクリプトで
  行を折り返していた文字列リテラルを括弧で囲んだ — 意図した連結とカンマの打ち忘れは
  見た目で区別できず、そこが指摘の主旨なので、人にも解析器にも分かる形にした
  （出力は 1 文字も変わらない）。ほかに読まれない代入が 1 つ（`economy.py` の
  作成時ブランチは合計で `state.karma_nuyen` を直接読んでいる）と、
  `key=lambda v: _sort_key(v)` を `key=_sort_key` に。
- **公開イメージを arm64 でもビルドするようにした。** これまで CI が作っていたのは
  `linux/amd64` だけで、Apple Silicon や arm のサーバーで引くと QEMU による
  エミュレーションになり、手元でビルドするより遅かった。アーキテクチャごとに
  ジョブを分け、それぞれのネイティブランナーでビルドして施錠状態で起動を確認し、
  両方が通ってから digest をまとめて 1 つのタグ（マニフェストリスト）にする。
  QEMU を使わないのは、`npm ci` と `next build` がエミュレーション下では数十分
  かかるため。arm64 ランナーは公開リポジトリなら無料。
  副次的に、公開の順序が直った。以前はビルドしたイメージを push してから
  スモークテストしていたので、起動しないイメージが `:latest` になりえた。
  いまは起動を確認してからでないとタグが付かない。
  必須チェックの名前は `docker` のまま保っている。マトリクスのチェック名は
  パラメータ込みになるので、そのままだとマトリクスを触るたびにブランチ保護の
  ルールが誰にも一致しなくなり、全 PR がマージ不能になる。実ビルドは
  `docker-build` に改名し、それを束ねる `docker` ジョブが名前を固定している。
- **`engine/qualities.py`（635 行）を `engine/qualities/` パッケージに分割した。**
  docstring が既に5つの役割を並べていたので、その軸で割った: 何を持っているかを
  組み立てる `_gather`、まだプレイヤーの選択が要るかを見る `_picks`、その選択を
  効果の行に結びつける `_binders`、要件木を評価する土台の `_context`、資質側の
  `<selectside>` を扱う `_sides`、割引と上限の `_limits`、エラーを出す `_validate`。
  `__init__.py` が全ての名前を再エクスポートするので、ここから import している
  14 のモジュールは無変更。最大でも 160 行になった。出力は一切変えていない
  （981 テスト・`make reconcile` の警告2／エラー63 とも分割前と同じ）。
- **`chummer_export.py`（971 行）を `chummer_export/` パッケージに分割した。**
  インポート側と同じ軸（`identity` / `qualities` / `gear` / `lifestyles` /
  `magic` / `_common`）に割り、往復の両側が並ぶようにした。`<spells>`・
  `<powers>`・`<complexforms>` はクオリティの出力から `magic` に、トラディション
  とメンターは連絡先の出力から切り出している。出力は Chummer のテストセーブ
  34 件すべてでバイト単位で変わらない（uuid と日時を伏せて全文を突き合わせた）。
- **フロントの状態の型を `app/models.py` から生成するようにした。**
  キャラクターの状態は JSON で行き来するので、同じ形が Pydantic と
  `frontend/lib/types/` に二重に書かれていて、実際にずれていた——
  `SpellInstall` の `alchemical` と `source_quality_id`、5 種類の
  `discounted`、`chargen_attributes_at_max`、`career_baseline`、`options` の
  計 11 個がブラウザ側の型に存在しなかった。`backend/scripts/
  gen_frontend_types.py` が `generated.ts` を書き、`--check` で古くなって
  いれば CI と pytest が落ちる。`character.ts` はなくなり、中にあった
  460 行の無名の `derived: {...}` は `derived.ts` の `Derived` になった。
  エンジンの出力とカタログは Python 側もただの dict なので、これまで通り
  手書きのまま。
- **ギアのタブで一番大きかった二つの画面を分解した。** `VehicleDroneGear.tsx`
  （626 行）と `MiscDrugsGear.tsx`（583 行）が、それぞれ 150 行・65 行の
  組み立て役と、意味のある単位のコンポーネントになった。車両側では
  「選んで装着」の同じ 20 行が 4 か所に写っていたので `SlotPicker` に
  まとめている。画面の見た目と操作は変えていない（ただし車内に積める
  ものが一つもないときは、これまで空の選択肢だけが出ていた欄が消える）。
- **1,800 行あったロケールファイルを分野別に割った。** `locales/ja.ts` /
  `en.ts` は分野別の 8 枚（`app` / `engine` / `sheet` / `sidebar` / `rules` /
  `chargen` / `gear` / `magic`）をまとめるだけの入口になった。キーも文言も
  1 行も変えていない（1,550 キー、全行が元のまま）。スプレッドは同じキーが
  あっても黙って後勝ちになるので（TS1117 は 1 つのオブジェクトリテラルの
  中でしか出ない）、`lib/i18n/locales.test.ts` が「どのキーもちょうど 1
  ファイルにしかない」ことを見張る。

### Fixed

- **実装済みと宣言されながら、実際には何もしていなかった bonus タグ 4 件を明示した。** `selectskill` / `hardwires` / `selectcyberware` / `selectlimit` は、一覧には載っているのにハンドラが無く、パイプラインに受け入れられたうえで黙って捨てられていました（未実装としても報告されない状態）。4 件とも実際の処理はこのパイプラインの外（`engine/skills/_picks.py`、`engine/ware/resolve.py`、`engine/magic/powers.py`）にあるため、振る舞いは正しいままです。どこで処理されるかを書いた明示的な no-op ハンドラを置き、宣言と実体を一致させました。

- **ルールブックを選ぶ一覧で、未訳サプリ『Lockdown』が「ロックダウン」とカタカナで出ていたのを直した。** 同じ英語名の基本ルールブックのプログラムの訳が当たっていました。本の名前は、本の一覧の訳から取るようにしました。

- 知識技能の Fashion・Entertainment が呪文の訳（仕立て/ファッション、見世物/エンターテインメント）で、アデプトパワーの Combat Sense が呪文の訳（戦闘感覚/コンバットセンス）で出ていたのを、それぞれの訳にした。

- **キャリアモードでエキゾチック技能を伸ばすと、カルマが二重に請求されていた。** 技能フェーズはエキゾチック技能を `Name (extra)` という合成名で `skill_totals` に載せますが、キャリアのベースラインには その名前のキーが無いため、通常技能のループが「レーティング 0 から買った」と見なして満額を請求し、その上でエキゾチック専用のループが差分を請求していました。レーティング 2 → 4 が 14 カルマではなく 34 カルマになります。合成名は専用ループの担当なので通常技能のループから除外しました。あわせて明細の名前が常に `Exotic` になっていた（モデルのフィールドは `skill_name` で、参照していた `name` / `skill` が存在しなかった）のを実名に直しています。

- **冷えたカタログに同時到着したリクエストが、同じビルドを人数分走らせていたのを直した。** `lru_cache` には「いま計算している呼び出し元を待つ」仕組みがなく、最初の呼び出しが返る前に来たリクエストにはもう一度関数を走らせます。カタログのビルドは XML 24 本の再パースなので、vCPU 1 個のうえでは互いを食い合います（起動時の競合は `/api/ready` で塞いでありましたが、カスタムデータの overlay key では今も起こり得ました）。overlay key ごとの再入可能ロックを `catalog()` の手前に置き、`/api/catalog` のシリアライズにも同じ扱いをしました。

- **Worker のツールチェーン更新で CI が止まらないようにした。** `wrangler` の版を上げるだけの dependabot PR が変更履歴の断片を要求されて赤くなっていた。出荷される依存が動いたときは従来どおり求める。

Cloud Run + Cloudflare Worker 構成の「公開前」手順を `docs/deploy.md` に追加した。
WAF のレート制限ルールは、この構成では二重の備えではなく、課金される前にトラフィックを
止める唯一の蛇口になる（`maxScale: 1` は CPU とメモリの上限であって、下り転送は
その外にある）。GCP の予算アラートが通知であって停止ではないことも明記した。
あわせて `deploy/cloudrun/service.yaml` に `RATE_LIMIT` と `IMPORT_RATE_LIMIT` を
明示し、Containers 側の Worker と同じ値が同じ形で読めるようにした。

- **コンディション・モニターの表記を用語集どおりに揃えた。** 同じダメージトラックが画面によって `物理CM`／`物理モニター`／`スタン`／`朦朧モニター`／`精神CM` と 5 通りに書かれていました。本アプリの正典としている用語集では Physical Track が `身体ダメージトラック`、Stun Track が `精神ダメージトラック` なので、シート・印刷・ココフォリア出力・ヘルプを `身体`／`精神` に統一し、見出しも `コンディション・モニター`（中黒あり）にしました。ダメージタイプとしての `物理`／`朦朧` は用語集どおり据え置きです。

- **CSP 違反レポートがどのデプロイでも届いていなかったのを直した。** Next が返す `Reporting-Endpoints` は絶対 URL を載せる必要があるのに、コンテナの内側から見えるオリジンは Caddy が proxy 先にしている `127.0.0.1:3000` だけで、本番のレスポンスが `csp="http://localhost:3000/api/csp-report"` を返していました。ブラウザから到達できないので、レポートは一通も送信されていません。公開オリジンは `X-Forwarded-Host` から組むようにし、Caddy と Cloudflare Worker の両方がそのヘッダを（通過させるのではなく）上書きで付けるようにしました。どちらも置けない構成向けに `PUBLIC_ORIGIN` も読みます。値はレスポンスヘッダに入るため、ホスト名以外の形は受け付けません。

- **Cloud Run へのデプロイが GHCR を匿名で読んでいた。** イメージを Artifact
  Registry に写す段で `MANIFEST_UNKNOWN` になり、ダイジェストの誤りに見えて実は
  資格情報がなかった。GHCR パッケージは作成時 private なので、公開設定に依存しない
  よう `packages: read` と GHCR へのログインを追加した（他の GHCR ジョブ 3 つと同じ形）。

- スマートフォンを縦に持った幅（414px 以下）で、技能・サイバー・バイオ・ギア・コンタクトの各タブと優先度表が画面からはみ出し、ページ全体が横スクロールしていたのを直した。技能・能力値・知識の各行は名前を上の行に送り、削除ボタンは折り返し、6 列ある優先度表は表の中だけを横スクロールさせる。600px 以上の表示は変わらない。

- **イニシエート／サブマージョンのグレードに巨大な値を書いたキャラを読み込むと、サーバーが止まったままになるのを直した。** グレードの上限を 100 にしました（JSON 読込は検証エラーで断り、Foundry VTT 読込は 100 に揃えます）。あわせて、Foundry VTT 読込で欄の型が違うとき（オブジェクトの代わりに文字列など）や数値が無限大のときに、理由の出ないエラーで失敗しないようにし、数量はモデルの上限（999）に揃えるようにしました。

- **Foundry VTT の読込で、細工した JSON にサーバーが長く止められないようにした。** 品目名の括弧と経歴の HTML を正規表現で処理していたところ（CodeQL の ReDoS 警告 2 件）を、文字列の切り出しと HTML パーサーに置き換えました。

- **`scripts/` と `deploy/` の Python も CI で検査するようにした。** ruff も mypy も `backend/` 起点だったため、すべての PR を通す変更履歴チェックと、本番のトラフィック配分を決めるデプロイ用スクリプトだけが誰にも検査されていなかった。

`deploy/` の Cloudflare Worker 2 つを CI のゲートに載せた。`check-frontend` は
`frontend/` から走るので、全リクエストの前に立つコンテナクラスと、private な
Cloud Run に届くトークンを鋳造する proxy の TypeScript は、一度も tsc に
かかっていなかった。`make check-workers` と CI の `workers` ジョブを追加し、
`deploy/cloudflare` に不足していた typescript と `typecheck` を足した。

あわせて Dependabot の対象に両ディレクトリを追加した。セキュリティ勧告は届いて
いたが通常の更新は届いておらず、2 つが勝手にずれていた —— `cloudflare-proxy` の
wrangler は `npm audit` で high 1 件・moderate 2 件が出る版のままだったので、
もう片方に揃えて上げた（いずれも開発時のみ動くもので、出荷物ではない）。

ギアタブでソフトウェアに付ける技能名が、同じ名前のギアの訳で出ていたのを直した。Knowsoft の History が英語のまま、Activesoft の Medicine が「医術」でなく知識技能の訳になっていた。

- **ツールチップの説明文の改行位置を直した。** 吹き出しの幅はサイドバーの幅（304px）で決まるため説明文は折り返しますが、その位置が日本語として不適切でした。「切り上げ」が語中で割れ（`÷ 3（切 / り上げ）`）、計算式が演算子と被演算子の間で切れ（`÷ / 3`）、`（SR5 p.47）` の出典も分断されていました。日本語は文節境界で折り返すようにし（`word-break: auto-phrase` と `line-break: strict`）、計算式の演算子と出典の中の空白は改行させないようにしました。折り返しは「=」の後や開き括弧の前に落ちます。

- **Chummer のセーブを読み込むと、2 回以上取ったクオリティが 1 つにまとめられていたのを直した。** Gremlins を 2 レベル、Favored を 2 つの相手に取ったキャラで、その分のカルマがずれていました。
- **Chummer で「無料」にしたコンタクトを、読み込み時にも無料として扱い、書き出しにも残すようにした。** これまでは有料として数えていました。

- **巨大な数値を送るとサーバーエラー（500）になっていた穴を塞いだ。** レーティングや月数などに 10 の 400 乗のような数を入れると、計算の途中で溢れてエラーになっていました。入力の整数は ±1 兆までとし、それを超える値は入力エラー（422）として断ります。 読み込んだ .chum5 / Foundry VTT のファイルに手書きで巨大な数が入っていたときは、断るのではなく上限まで丸めて読み込みます。

- **ヴァンパイア・マッチ・噴霧器・スラブ・ラエー・レアル・カメレオン・コーティングの 7 つが英語で出ていたのを直した。** 同じ品目を載せた未訳サプリが、英語のままの名前で日本語訳を上書きしていました。

- **リミットの訳語を用語集どおりに直し、印刷でのはみ出しを直した。** リミットの名前を `物理`／`社会` と出していましたが、本アプリの正典としている用語集（2021 版 Chummer 日本語化）では Physical Limit は `身体リミット`、Social Limit は `社交リミット` です。`物理` は裸の Physical（ダメージタイプ）の訳なので、シート・サイドバー・印刷・ココフォリア出力・ヘルプの表記を揃えました。あわせて、キャラクターシートと印刷用レイアウトの条件リミット行がリミット名を Chummer のデータ名のまま（"physical"）出していたのを日本語にし、印刷用の数値欄は見出しが枠内で折り返すよう、条件付きリミットの行は条件の文字数に見合うよう 1 行をまるごと使うようにしています。

- **エラーと通知が読み上げ環境に届くようにした。** 取り込みの失敗も保存完了の知らせも、これまでは読み上げソフトに何も伝えていませんでした（`role="alert"` も `aria-live` も一つもありませんでした）。しかも画面の上端に出るので、下の方を操作している人の目にも入りません。エラーは `role="alert"`、成功の知らせは `role="status"` を持つ領域に置きました。画面を操作したときに出るものは、あらかじめ置いた空の領域の中に差し込みます（文字と一緒に role を付けても読み上げは安定しないため）。見た目は変わっていません。

- **JSON ログが Cloud Logging で重大度どおりに並ぶようにした。** `LOG_FORMAT=json` の出力に `severity` を併記します。Cloud Logging はこのキーしか見ないため、これまでは警告もトレースバックも既定の重大度で並び、アクセスログの中からエラーだけを拾えませんでした。`level` は従来どおり残してあります（Loki・CloudWatch のクエリはこちら）。

- **マトリックスアクションが日本語で表示されるようになった。** コードスリンガーの選択プルダウンと、キャラクターシートのアクションDP 欄が、マトリックスアクションを英語名のまま出していました（`Matrix: Brute Force`）。これらはカタログの行ではなくアプリ側が持っている一覧なので、翻訳表に引くものが無かったためです。28 件のアクション名と、同じ欄に出るスレッディングを UI 文字列として用意しました。保存される値は従来どおり英語名なので、既存のセーブや判定には影響しません。

- **「マトリクス」と「朦朧」の表記を用語集に合わせた。** ココフォリア出力・サイドバー・資質の選択欄などに残っていた `マトリクス`（長音なし）を、用語集と同梱の公式日本語データが使う `マトリックス` に揃えました。ダメージタイプの `朦朧` も、用語集の Stun = `精神` に合わせて `精神ダメージ` としています（武器の DV 末尾 S の説明、呪文のフォース、複合体のレベル）。エコー「頑丈」の括弧内も `身体`／`精神` に直しました。

- Python 3.12 / 3.13 で mypy が依存ライブラリ (`deprecated` 3.0.0) の中で構文エラーを報告して CI が落ちていたのを直しました。あわせて、資質名から程度を切り出す正規表現を後戻りの起きない形に書き換え、数値セルの NaN 判定を `math.isfinite` に寄せました。

- **名前を変えた直後の操作が黙って消えるのを直した。** エディタは変更を 1 本ずつサーバに送っており、送信中に来た変更は「同じコントロールが 1 目盛り進んだだけ」でなければ捨てていました。そのため、キャラクター名を変えた直後に「作成完了（キャリア）」を押すと、移行が捨てられてボタンは無反応・エラーも出ないままでした。互いに別の項目を指す変更（名前とキャリア状態など）は後から送っても相手を踏まないので、順番に待たせるようにしました。

- **処理中に来た編集が黙って消えるのをやめた。** 編集は 1 本ずつ送られ、その最中に
  来たものは落とされていた。数値欄は値がキャラ由来なので、落ちると**打った数字が戻る**。
  「同じ操作を 1 手進めただけ」（葉 1 つの違い）なら待たせて次に送るようにした。
  別の操作・行の増減・複数欄の同時変更は、先の編集を巻き戻す恐れがあるので従来どおり落とす。
  往復が 150ms の環境で、60ms 間隔の 10 変更のうち最後の値が届かなかったのが、届くようになる。

- **印刷シートで車両・ドローンのパラメータが見えなかったのを直した。** 車両とドローンのパラメータ欄だけが画面用テーマの暗い背景を持ち越していたため、印刷側で値が黒に変わった結果、黒地に黒字になっていました（選択とコピーはできる）。「卓用 A4」レイアウトと `@media print` の両方で背景を紙の色に上書きしています。あわせて、印刷シートの中に暗い背景が残っていないかを実ブラウザで走査する e2e を足しました。

- **自由入力の資質で、何を書く欄なのかが分かるようになった。** `<selecttext>` を持つ資質は 107 件ありますが、入力欄の案内文が全件で共通のうえアレルギーの例（「花粉、日光など」）を名指ししていたため、依存症 (軽度) や行動規範でも花粉を聞かれていました。依存症・アレルギー・恐怖症・偏見・勤め口・SIN 持ち・階級・ホームグラウンド・自制心の欠如・ブランド信仰・手配中など、資質の名前から主題が一意に決まる系統には専用の案内文を出し、それ以外は例を作らずに内容を尋ねる文にしました。読み上げ時の名前も同じ文になります。

アクティブ技能の評点を 0 に戻せるようにしました。これまではスライダーが 1 で止まり、振り間違えた技能を取り消せませんでした（技能グループは 0 にできていました）。

Cloud Run の起動プローブの例で `timeoutSeconds` が `periodSeconds` 以上になっていた。この組み合わせはデプロイ時に拒否される。

- **同じ英語名の別のものの訳が当たっていた 13 件を直した。** 技能 Binding は「束縛」（これまで「接着」）、言語 Sioux は「スー語」、アデプトパワー Mystic Armor は「魔力装甲」、サイバーアイの熱映像視野・低光量補正、プログラム Defuse は「解除」、Fork は「並列動作」などです。未訳の防具 Cloak やプログラム Swarm は、別のものの訳ではなく英語で出ます。実践技能と知識技能の Medicine／Chemistry／Cybertechnology は、医術／医学のように別々の訳で出ます。

- **値段を自分で決めるサイバーウェア・バイオウェア（バイオスカルプティング、整形手術など 8 品目）の値段を入力できるようにした。** これまでは 0¥ として数えられ、Chummer のセーブを読み込むと、そこで決めた値段が落ちていました。グレードの倍率もかかります。

- 書き出し確認パネルの見出しが、`.xlsx` を書き出すときも「書き出した chum5 を…」と表示していたのを直しました。あわせて、`.xlsx` を書き出してブラウザから読み込み直すところまでを通す e2e テストを足しました。

キャラシテンプレートの取り込みで、「その他カルマ消費」欄の 11 行目以降（シート上の 37〜45 行）を読み落としていた。欄は 19 行あるので、下まで埋めた場合に後半が何も言われずに消えていた。

- **カスタムデータで足した呪文・アデプトパワー・メンタースピリット・複合フォーム・メタマジックなどが、一覧に出なかった問題を直した。**
  魔法まわりの読み込みだけがデータファイルを直接読んでいて、カスタムデータの追加や修正を通っていませんでした。
  ほかの読み込みと同じ入口に揃え、ruff の XML 読み込み禁止（S314）の例外も外して、同じ抜け道が再びできないようにしました。
- **書き出した .chum5 を Chummer.exe で開くと、特殊能力値の点がマイナスになる問題を直した。**
  優先度の魔力（アデプト B の MAG 6 など）を「最小値 1 ＋ 基本値 5」と書いていたため、Chummer はその 5 を特殊能力値の点で買ったものとして数えていました。
  Chummer 自身のセーブと同じく、MAG / RES の最小値に優先度の値を書き、基本値には買い足した分だけを書きます。
- **車両・ドローンの装甲に、Body + Armor の上限をかけた（Rigger 5.0 p.159、Chummer の `MaxArmor`）。**
  装甲の改造（Armor (Drone) など）のレーティングと、改造込みの装甲値をこの上限で止めます。これまでは上限なしで通していました。
  設定ファイルの `<dronearmormultiplierenabled>` / `<dronearmorflatnumber>` を読み、有効ならドローンだけ上限を (Body + Armor) × 倍率にします。
  `<maximumarmormodifications>` と `<nosinglearmorencumbrance>` は Chummer 本体でも計算に使われていないので、変更されていても警告を出しません。
- **設定ファイルの `<alternatemetatypeattributekarma>` を読むようになった。**
  有効にすると、能力値のカルマの値段をメタタイプの最小値ではなく 1 から数えます（トロールの BOD 5→7 が、人間の 1→3 と同じ 25 カルマ）。
  Karma 作成の能力値、Priority / Sum-to-Ten 作成でカルマで買った能力値、キャリアでの上昇のすべてに効きます。MAG / RES は Chummer と同じく対象外です。
- **旧形式の `<allow2ndmaxattribute>` を読むようになった。** `<maxnumbermaxattributescreate>` がないファイルでこれが True なら、作成中に最大値の能力値を 2 つまで許します（Chummer の読み込みと同じ）。
  `<unclampattributeminimum>` は、Chummer のデータでは計算結果が変わらないので、変更されていても警告を出しません。
- **設定ファイルの `<exceedpositivequalitiescostdoubled>` を、変更されていても未対応の警告に出さないようにした。**
  Chummer 本体では、この設定は上限を超えた長所の分を「長所 X/25」の表示の数字でだけ 2 倍にします。
  使ったカルマの計算と上限超過のチェックは変わらないので、この app で再現すべき違いはありません。
- **設定ファイルの `<compensateskillgroupkarmadifference>` を読むようになった。**
  有効にすると、作成中に技能グループの技能をグループではなく 1 つずつカルマで上げたとき、全員がそろっているレベルをグループの値段に置き換えます（Chummer の `Skill.RangeCost`）。
  計算式は Chummer のものをそのまま使います（例: 火器の 3 技能をそれぞれ 2 まで上げると 2 カルマ安くなる）。グループ自体にレーティングがあるときは対象外です。
  キャリアでのグループの組み直し（`<allowskillregrouping>`）は、上げた順番の履歴がないと再現できないので、これまでどおり変更されていれば未対応の警告に出ます。
- **Improved Ability のレベルの上限を Chummer に合わせた。**
  これまでは MAG ÷ 2 でしたが、Chummer と同じく「選んだ技能の素のレーティング ÷ 2（切り上げ）」、ただし MAG までにしました。技能を選ぶ前は MAG だけが上限です。
  設定ファイルの `<increasedimprovedabilitymodifier>` を有効にすると、上限は「レーティング + レーティング ÷ 2（切り上げ）」になります。
- **設定ファイルの `<mysaddppcareer>` を読むようになった。** 無効（Standard）のとき、キャリアでミスティックアデプトのパワーポイントを増やすとエラーにします。判定は、今回から記録するキャリア開始時のパワーポイント数と比べて行うので、キャリア開始が今回より前のキャラクターは対象外です。
  `<freespiritpowerpointsmag>` は Chummer 本体でも使われていないので、変更されていても警告を出しません。
  `<mysadeptsecondmagattribute>`（ミスティックアデプトの MAG を 2 本に分ける）はまだ読みません。変更されていれば未対応の警告に出ます。
- **精霊のフォースの上限を、Chummer と同じく強化前の MAG で決めるようにし、設定ファイルの `<spiritforcebasedontotalmag>` を読むようになった。**
  Chummer の Standard ではこの設定がオフで、フォースの上限は強化前の MAG（`CharacterAttrib.Value`）から決まります。有効にすると、強化込みの MAG で決めます。
  これまでは常に強化込みの MAG を使っていました。Chummer 付属のデータで両者が食い違うのは、MAG を下げるサイバーウェアなどに限られます。
  `<allowhigherstackedfoci>` は Chummer 本体でも使われていないので、変更されていても警告を出しません。
- 設定ファイルの `freemartialartspecialization`（格闘術が提供する専門化を取ると無料）と `redlinerexclusion`（Redliner が数えない部位。既定は頭蓋と胴体）を読むようにしました。
- ライフスタイルの無料グリッド購読を、Hard Targets が有効か設定ファイルの `allowfreegrids` がオンのときだけ付けるようにしました（Chummer と同じ）。`ignorecomplexformlimit` と `allowtechnomancerschooling` は Chummer でも使われていないため、未対応扱いにしないようにしました。
- **キャラ作成中のイニシエーション・サブマージョンを、設定ファイルの `<allowinitiationincreatemode>` に合わせた。**
  Chummer の Standard ではこの設定がオフで、等級はキャリアでしか上げられません。これまでは作成中でも
  そのまま通していましたが、設定が許可していなければエラーを出すようにしました。カルマの計算は変わりません。
- **設定ファイルのメタタイプのカルマ倍率 `<metatypecostskarmamultiplier>` を読むようになった。**
  Karma 作成では、メタタイプのカルマにこの倍率をかけます。Priority 作成と Sum-to-Ten 作成には効きません（Chummer と同じ）。
  `<metatypecostskarma>` は Chummer 本体でも計算に使われていないので、無視しても警告を出しません。
- **キャラ作成中の技能グループの扱いを、設定ファイルの `<usepointsonbrokengroups>` / `<breakskillgroupsincreatemode>` に合わせた。**
  Chummer の Standard では、技能グループに技能グループ点が入っている間、そのグループの技能を技能点で個別に上げることはできません
  （カルマでなら上げられます）。これまでは通していましたが、エラーを出すようにしました。`<usepointsonbrokengroups>` を有効にすると許可します。
  `<breakskillgroupsincreatemode>` を有効にすると、作成中はレーティングのあるグループの技能を一切個別に上げられません。
  キャリアの再グループ化（`<allowskillregrouping>`）とカルマ差の補填（`<compensateskillgroupkarmadifference>`）は、まだ読みません。
- **キャラ作成時に持っている精霊・スプライトに、サービス 1 回あたり `<karmaspirit>`（既定 1）カルマを払うようにした。**
  Chummer と同じで、キャリアで新たに縛った分はカルマがかかりません。カルマの内訳に「精霊・スプライトのサービス」の行が加わります。
- **作成中に残したカルマが `<karmacarryover>`（既定 7）を超えると警告を出すようにした。** nuyen の持ち越し警告と同じ扱いです。
  そのほかの `karma*` タグ（AI プログラム、敵、隷属、イニシエーション集団への加入・脱退、作成後のメタマジック、複合体のオプションなど）は、
  この app にまだない機能にしか効かないので、これまでどおり変更されていれば未対応の警告に出ます。
- **設定ファイルのサイバーリムの設定を読むようになった。**
  `<cyberlimbattributebonuscap>`（既定 4）を、サイバーリムの STR / AGI が Customization から
  上がる量の上限にした。Enhancement と Redliner / Cyberseeker の上乗せを合わせてこの上限で止める。
  Enhancement が 2 つ付いているときは、Chummer と同じく足さずに高いほうを使う。
  `<dontusecyberlimbcalculation>` を有効にすると、サイバーリムの平均で体の STR / AGI を置き換えない。
- **設定ファイルの知識技能点の式を読むようになった。**
  `<knowledgepointsexpression>`（既定 `({INTUnaug} + {LOGUnaug}) * 2`）で無料の知識技能点を計算する。
  使えるのは能力値のトークン（`{INT}` は強化込み、`{INTUnaug}` は強化なし）、数字、`+ - * /`（XPath の `div`）、
  括弧だけで、結果は Chummer と同じく切り上げる。それ以外の書き方の式は、未対応の設定として報告する。
- **同じ RC グループの反動補正アクセサリは、一番高いものだけ数えるようにした。**
  Chummer は `<restrictrecoil>`（どのプリセットでも有効）のもとで、同じ `<rcgroup>` に入るアクセサリ
  （二脚・三脚・ジャイロマウント・フォアグリップなど）の RC を足さずに、一番高いものだけを数える。
  この app はこれまで全部を足していた。設定で `<restrictrecoil>` を無効にすると、今までどおり全部を足す。
- **設定ファイルの容量チェックと新円の上限の設定を読むようになった。**
  `<enforcecapacity>` を無効にすると、防具・装備・サイバーウェアの容量超過がエラーにならない。
  `<unrestrictednuyen>` を有効にすると、作成時に新円に回すカルマの上限がなくなる。
  `<licenserestricted>` は Chummer でも偽造免許の対象を選ぶリストが変わるだけなので、読んだものとして扱う。

- **設定ファイルの資質のハウスルールを読むようになった。**
  `<dontdoublequalities>` を有効にすると、キャリアで取るポジティブ資質が 2 倍ではなく表の値段になります。
  `<dontdoublequalityrefunds>` を有効にすると、ネガティブ資質の買い消しが 2 倍ではなく
  もらったカルマの分になります。`<exceedpositivequalities>` を有効にすると、キャラ作成で
  ポジティブ資質が上限を超えてもエラーになりません。
  `<exceedpositivequalitiescostdoubled>` は、Chummer 本体でも上限チェックの数字を変えるだけで
  カルマの支払いには効かないので、読みません。`<karmaquality>` と `<enemykarmaqualitylimit>` は、
  この app が扱っていない機能（キャリアでの資質の段階上げ、敵）にしか効かないので、対象外です。
- **エッセンスの減り方の設定を読むようになり、MAG / RES の減り方の丸めを Chummer に合わせた。**
  残りのエッセンスを小数 2 桁に丸めてから MAG / RES を減らすようにした（4.995 は 5 として扱い、減るのは 1 点）。
  `<esslossreducesmaximumonly>` が有効なら、エッセンスの減少は MAG / RES の最大値だけを下げ、買った値は最大値を超えたときだけ下がる。
  `<donotroundessenceinternally>` が有効なら、エッセンスを丸めずに計算する。
  `<unclampattributeminimum>` は読まない（この app には能力値の最低値を下げる効果がなく、何も変わらないため）。
- **設定ファイルの制限品・禁止品の値段の倍率を読むようになった。**
  `<multiplyrestrictedcost>` / `<multiplyforbiddencost>` が有効なら、キャリアに入ってから買った入手可能度 R / F の品物に `<restrictedcostmultiplier>` / `<forbiddencostmultiplier>` 倍の値段がかかる（Chummer と同じく、キャラ作成で買った品物にはかからない）。
  割増分は新円の内訳に「制限品・禁止品の割増」として出る。
  この変更より前にキャリアに入ったキャラは、どの品物がキャリアで買われたかの記録がないため割増しない。
- **設定ファイルの防具のハウスルールを読むようになった。**
  `<noarmorencumbrance>` を有効にすると、重ねた防具で AGI・REA が下がらなくなります。
  `<uncappedarmoraccessorybonuses>` を有効にすると、アクセサリーや重ね着の上乗せが
  筋力で打ち切られなくなります。ただし、重量ペナルティはこれまでどおり上乗せ全体で数えます
  （Chummer と同じ）。`<nosinglearmorencumbrance>` と `<maximumarmormodifications>` は
  Chummer 本体でも計算に使われていないので、読みません。`<armordegredation>` は
  防具の損傷をこの app が記録していないため、対象外です。

- **イニシアチブのダイスに上限がついた。** Chummer の `InitiativeDice` は
  「設定の下限 ＋ 強化の分」を上限（標準 5 個）で打ち切りますが、この app は
  打ち切っていなかったので、強化を重ねると 5 個を超えていました。上限・下限と、
  VR のコールドシム（3〜5）・ホットシム（4〜5）のダイス数を、設定ファイルの
  `<maxinitiativedice>` ほか 6 キーから読みます。

- **周知度（Public Awareness）を、Chummer と同じ出し方にした。** Chummer の
  周知度は「GM が付けた数 ＋ 資質の修正」で、ストリートクレッドと悪名から
  ⌊(SC + 悪名) / 3⌋ を足すのは設定 `<usecalculatedpublicawareness>` が有効な
  ときだけです（出荷プリセットはすべて無効）。この app は常にその式で出して
  いたので、Chummer のセーブと食い違っていました。GM 付与分をキャリアの
  サイドバーから入力でき、`.chum5` の `<publicawareness>` として読み書き
  します。設定ファイルのそのキーも読みます。

- **フォーカスの結合カルマが、フォースそのままではなくなった。** Chummer の
  `Focus.BindingKarmaCost` は「フォース × その種類ごとの倍率」で、倍率 1 の
  種類は一つもありません（武器フォーカス 3、パワーフォーカス 6、気フォーカス
  2 …）。この app はフォース分しか請求していなかったので、フォース 3 の武器
  フォーカスが 9 カルマではなく 3 カルマで済んでいました。16 種類ぶんの
  設定キー（`<karmaweaponfocus>` ほか）も読むようにしています。

- **技能の 1 レベル目の値段を、設定ファイルから読むようになった。**
  `<karmanewactiveskill>` / `<karmanewknowledgeskill>` / `<karmanewskillgroup>`。
  Chummer の `RangeCost` は「何も無いところから買う最初の 1 レベル」だけ別の
  値段で請求します。出荷プリセットはどれも改善カルマと同額なので、効くのは
  ハウスルールのときだけです（技能グループは、Chummer と同じく「合計が 1
  レベル分のとき」＝レーティング 1 のときだけ新規価格になります）。

- **書き出した `.chum5` で、メンター精霊（パラゴン）が消えなくなった。**
  Chummer は `mentorspirits/mentorspirit` を探して読み込みますが、この app は
  `<mentorspirit>` を最上位に書いていたので、一度も見つけてもらえていません
  でした。Chummer 自身が書く場所と項目 —— `sourceid` / `guid` / `name` /
  `mentortype`（メンター精霊かパラゴンか。どちらのデータファイルで id を
  引くかがこれで決まります）/ 出典 / 利点 / 欠点 —— で書きます。

- **書き出しの測定器が、Chummer が一つだけ持つものの中も見るようになった。**
  `--fidelity` は `<character>` 直下の葉要素だけを比べていたので、伝統が
  まるごと落ちていても 34 件すべてを「忠実」と数えていました（実際に 1 件の
  不具合を見逃していました）。Chummer が一つだけ持ち、項目ごとに読み込むもの
  —— 伝統とメンター精霊 —— の中も比べます。一覧（装備・資質・ヴィークル）は
  これまでどおり見ません。この app が自前のカタログから組み直すもので、
  違って当然だからです。あわせて `make reconcile` から毎回走らせるようにし、
  失敗するのは「両方が書いていて食い違う」場合だけにしました —— 書き落として
  いる項目は、埋めていく先を数えたものであって合否ではないからです。

- **書き出した `.chum5` で、魔法の伝統が消えなくなった。** Chummer の
  `Tradition.Load` は `<traditiontype>` を最初に読み、**無ければその場で伝統ごと
  捨てます**。この app が書いていたのは `<guid>` と `<name>` の 2 つだけで、しかも
  `<guid>` があるために Chummer はまさにこのローダーに渡していました —— つまり
  **ここから書き出した魔法使いは、exe で伝統なしとして開いていました**（ドレイン
  抵抗の能力値も、精霊の種別も無し）。Chummer 自身の `Tradition.Save` と同じ
  一式（`traditiontype` `sourceid` `spiritform` `drain` `source` `page` と
  5 種の精霊）を書くようにしました。テクノマンサーのストリームも Chummer と同じく
  `RES` 型の `<tradition>` として書きます（精霊欄は空、コンパイルできる
  スプライトが `<spirits>`）。旧綴りの `<stream>` は、両方あると Chummer が
  そちらを優先してしまい名前しか運べないため、書くのをやめました。
  伝統を持つテストセーブ 12 件のうち 11 件が項目まで一致します（残る 1 件は
  名前のない Custom 伝統で、この app は扱いません）。あわせて、憑依系の伝統
  （〈精神〉など）の `spiritform` を `traditions.xml` から読むようにしました。

- **書き出した `.chum5` に、Chummer が探す能力値行が全部そろうようになった。**
  Chummer は決まった名前の一覧（`AttributeStrings`）を順に見て、**セーブに無い名前は
  その場で作り直します**。この app が一度も書いていなかったのが `MAGAdept` で、
  Chummer 自身のテストセーブ 34 件すべてが持っている行でした。これはハウスルール
  （`mysadeptsecondmagattribute`）を使うときだけ「2 つめの〈魔法〉」になる能力値で、
  この app はそのルールを扱わないため、数字は Chummer 自身が保存しているのと同じ
  既定値（`1 / 6 / 10`・base と karma は 0）です。ミスティックアデプトが実際に
  割り振った分は、これまでどおり `<magsplitadept>` が運びます。書き出しの
  言い落としは 70 項目から 67 項目になりました。

- **書き出した `.chum5` が、Chummer.exe で能力値マイナスにならなくなった（1/2）。**
  Chummer は作成時の持ち点を**計算し直さずに保存値から読みます**（`Character.Load` が
  `special` `totalspecial` `totalattributes` `contactpoints` `spelllimit` `metatypebp`
  `startingnuyen` を読み戻す）。この app はそれを 1 つも書いていなかったので、exe で開くと
  **払った先はあるのに、払う原資が無い**キャラクターになりました —— 能力値と特殊能力値が
  マイナスになる、という報告の正体です。Chummer 自身のテストセーブ 34 件と突き合わせ、
  31 件で数字まで一致します。残り 3 件は、今の `settings.xml` にもう載っていない
  5.202 当時の Prime Runner の数字と、予算超過で 0 と保存されたセーブです。
  セッティングの読み込み失敗（もう 1 つの報告）も、同じリリースで直しています ——
  そちらは**この症状のもう 1 つの原因**でもありました。

- **書き出した `.chum5` で、アデプトがアデプトとして読まれるようになった（2/2）。**
  Chummer は「このキャラクターが何者か」を保存されたフラグから読みます（`magenabled`
  `adept` `magician` `technomancer` `resenabled` `depenabled` `critter`、それに
  秘伝位階・沈降位階、種族の移動レート、`cfplimit` など）。この app はどれも書いて
  いなかったので、**アデプトはマンディンとして開き**、払ったはずの〈魔法〉が認められ
  ませんでした。この app のタブと同じ根拠（`enabled_tabs`）から書くので、2 つの読み手が
  食い違うことはありません。Chummer 自身のテストセーブ 34 件のうち 33 件で一致します
  （残る 1 件はシェイプシフターの `critter` で、この app がまだメタタイプの
  `<enabletab>` を見ていないため）。あわせて、種族の移動レートはメタタイプのものを
  書くようにしました ―― ミノタウロスはトロールの脚で走ります。

- **書き出した `.chum5` で、セッティングファイルの読み込みに失敗しなくなった。**
  `<settings>` は画面に出る名前ではなく、Chummer が**読み込み済みセッティングを引く
  ときのキー**でした ―― 同梱プリセットなら `<id>` の GUID、自作ならファイル名です。
  この app は表示名（`Standard`）を書いていたので、どちらにも当たらず、Chummer は
  「セッティングファイルを読み込めません」と、**拡張子を落とした名前**を挙げて
  答えます ―― 「同じファイル名はあるはずなのに」の正体です。名前のほうは
  `<gameplayoption>`（5.202 当時の置き場所で、この app の取り込みが最初に読む欄）に
  書きます。あわせて、使用ルールブックを `<sources>` に、カスタムデータの参照先を
  `<customdatadirectorynames>` に書き出すようにしました ―― キーが当たらなかったとき、
  Chummer が「手持ちのどのセッティングで代用するか」を採点する材料です。
  なお、**この失敗はそれ自体が能力値を壊していました**: 代用されたセッティングの
  作成方式が優先度表を使わないものだと、読み込み時に全能力値の `<base>` が 0 に
  されます。

- **メタヴァリアントの種族カルマを、二重に取らなくなった。** 優先度表では
  メタヴァリアントの行が**メタタイプの行を置き換える**もので、足すものではありません。
  「シェイプシフター（狐）」は優先度 C で 5 カルマ、その「人間」ヴァリアントも同じ 5 で、
  合わせて 10 ではありません。この app は両方を足していたので、メタヴァリアントの
  キャラクターは種族に 2 回払わされていました（Chummer 自身のセーブ `Mittens Chargen`
  は 5 と書いています。この app は 10 と言っていました）。
- **偽造 SIN に、偽造免許を何枚でも付けられるようになった。** 装着品の選択肢は
  **すでに付いているものを隠す**ようになっていました。同じ視覚倍率を 2 つ付けても
  意味がないので、その一律の規則は大半の品には正しいのですが、偽造免許は**何の免許か**を
  1 枚ずつ名付けて持つもので、Fake SIN は普通に何枚も抱えます。結果、2 枚目以降が
  選択肢から消えて取得できませんでした。用途を名指しする品（免許、オートソフトの機種、
  スキルソフトの技能）は、隠す対象から外しました。装備・コムリンク・防具の中・
  ヴィークルの車内の 4 か所に同じ規則が書かれていたので、4 か所とも同じ判断に揃えています。

- **装着品の一覧にも、使用ルールブックの設定が効くようになった。** 「改造を追加」「アクセサリを
  追加」のような行ごとの一覧は `<CatalogPicker>` を通らないので、代わりに**ブックの記号が
  コードに直接書かれて**いました（`mod.source === "SR5"`、ときどき `|| "R5"`）。設定から
  一切届かないルールブック一覧です。Ares Predator V に付けられるアクセサリは 29 件から
  120 件に、ビークル改造は 132 件から 151 件になりました。ドラッグの精製度は本ではないので
  常に出ます。

- **カスタムデータが追加した項目が、購入一覧にも出るようになった。** `/api/catalog` は
  カスタムデータを知らず、プロセス寿命でキャッシュした素のカタログを返すだけでした。
  オーバーレイはキャラクターの `compute()` の中でしか掛からないので、**マージしたパックは
  シートには届くのに一覧には届かず**、ハウスルールの武道は「計算できて、印刷できて、
  買えない」状態でした。カタログをデータセット単位で投影し、フロントはデータセットが
  変わったときだけ取り直します。サーバが持っていないデータセットは、キャラクターの
  ときと同じ 409 を返すので、既存の再送がそのまま効きます。

- **収束具の一覧で「近接武器指定」が出なかった。** 武器収束具かどうかを表す
  `needs_weapon` / `weapon_type` をカタログの射影が落としていたため、買う前の
  一覧では他の収束具と見分けが付かなかった（買った後の行には出ていた）。
  カタログの行の形をフロントエンドの型と突き合わせるテストを足したら出てきた。

- **`make dev` の画面が「読み込み中…」のまま動かなかった。** `next dev` は起動時の
  ホスト名と `localhost` 以外からの要求を `Unauthorized` で弾く。HMR の WebSocket も
  その対象で、つながらないと dev バンドルがアプリを mount しないため、
  `http://127.0.0.1:3000` を開くと永久に読み込み中のままになる（コンソールに出るのは
  ハンドシェイク失敗だけで、原因が分からない）。`allowedDevOrigins: ["127.0.0.1"]` を
  足して、どちらの URL でも動くようにした。本番の挙動には影響しない。

- **説明の吹き出しが画面の外にはみ出して読めなかった。** サイドバーは横にはみ出した分を
  切るので、右端の項目では文字が読めなかった。開くときに、切り取る親の幅を測って、
  収まる位置と幅に合わせる。ブラウザでの見え方・キーボード操作・印刷は e2e で見張る。

- **ドローンの腕や脚に入れたサイバーウェアを、取り込みで黙って捨てていた。** 車両改造の
  `<cyberwares>` を読んでおらず、書き出しにも書く場所がなかった。取り込み・書き出しとも
  改造の中に読み書きし、中のウェアの能力値の式は Chummer と同じくドローンの Body と
  Pilot から取る（Pilot 4 のドローンの Customized Agility は 5 から）。
  Mittens の差が 48,490¥ から 1,490¥ に。

- **ドローンに最初から付いている Quicksilver Camera を 2,500¥ で買い直していた。**
  Telestrian Shamus のデータは `<gear>Quicksilver Camera</gear>` と名前を直接書くが、
  付属品の判定が `<usegear>` の形しか見ていなかった。
- **年額の契約（DocWagon Contract など）の月額を 0¥ にしていた。** 値段 `5000 div 12` の
  `div`（XPath の割り算）を式の計算が読めなかった。月額は 416.67¥ のように端数まで持つ。

- **サイバーウェアを 1 つ削除すると、関係のないギアや武器アクセサリまで消えていた。**
  削除したウェアにぶら下がっているものだけを消すはずが、「親がサイバーウェアに
  残っていないもの」をすべて消していたので、防具やギアの中のギア、普通の武器に付けた
  アクセサリも巻き込んでいた。
- **ギア代の数え方を 4 つ Chummer に合わせた。**
  - ギアとして買った手榴弾などを、取り込みで武器としても買い直していた。Chummer が
    `<weapons>` に書く、ギア・防具・ウェアから作った行（`<parentid>` あり）は読まない。
  - ギアの中のギアの値段に、親の数量を掛けていなかった（Chummer の `Gear.TotalCost`）。
    ガス手榴弾 3 個に入れた CS/Tear Gas は 3 個分になる。弾の箱は発数で数える。
  - ギアの数量を 99 で切っていた。上限をコムリンクと同じ 999 にした（2,000 枚の Datachip は 200 箱）。
  - 車両のタイヤ（`<rating>qty</rating>`）を本数として扱わず、1 本分の値段にしていた。
    Chummer と同じく 1〜50 本を選べ、画面でも買えるようにした。
  テスト用キャラでは SCSi の差が 20,445¥ から 20,000¥（残りはウェアの中のギア）になり、
  BLUE・Gangerbean・Monomax・Popstar が保存値に近づいた。Blindfire・Gentle Earthquake・
  Spirit_Warden・Ushi Resub は遠ざかったが、どれも Chummer の式どおりの結果。

- **画面で Prime Runner などのプリセットを選んでも、優先度表・資質カルマの上限・
  カルマで買える新円の上限が変わらなかった。** 本と作成方法しか設定に入れておらず、
  Prime Runner を選んでも Standard の資源表（E = 6,000¥）、資質 25 カルマ、新円 10 点の
  ままだった。取り込みと同じく、プリセットが既定から動かすものだけを入れる。
- **防具に最初から付いている Holster を、取り込みで 150¥ のギアとして買い直していた。**
  Ares Victory: Wild Hunt などはデータで `<usegear>Holster</usegear>` と名前を直接書くが、
  付属品の判定が `<name>` 要素しか見ていなかった。Barrett の差が 1,450¥（Holster 3 本と Generic CCOB の Medkit）から 0 に。
- **資質による生活費の増減を、Chummer と違う方法で掛けていた。** Chummer
  （`Lifestyle.GetTotalMonthlyCost`）は、扶養家族と種族の分をそれぞれ足し、それ以外の
  資質の分は掛け合わせる（+10% と +10% で 1.21 倍）。しかも外出・サービス・契約の定額を
  足す前に掛ける。このアプリは全部を足してから、定額込みの合計に掛けていた。

- **中身の無い Chemical Gland を 0¥ にしていた。** 値段 `20000 + (99 * Gear Cost)` の
  `Gear Cost`（入れた薬品の値段）を解釈できず、式全体を 0 にしていた。このアプリの
  ウェアはギアを持たないので 0 として計算し、Chummer の空の腺と同じ値段になる
  （Ghile Mear の 2 個で 40,000¥）。
- **義肢の中の Customized Agility / Strength を 1 個あたり 10,000¥ 高く数えていた。**
  値段 `(Rating - MinRating + 1) * 5000` の下限を、Chummer は親の義肢の基本値 3 から
  取る（`Cyberware.ProcessAttributesInXPath`）が、このアプリはキャラクターの種族の
  最小値（人間なら 1）を使っていた。Chummer のテスト用キャラ 4 件で数万¥の赤字に
  なっていた（Bastion の -60,015¥ が -15¥ に）。レーティングの下限も 4 からになる。
- **Prime Runner のセーブを取り込むと、Standard の優先度表で新円を配っていた。**
  取り込みがプリセットの `<prioritytable>` を引き継いでおらず、資源 E が 100,000¥ でなく
  6,000¥ になっていた（Apex Predator、prime）。
- **Prime Runner のセーブを取り込むと、カルマで買える新円が 10 点までになっていた。**
  取り込みがプリセットの `<nuyenmaxbp>`（Prime Runner は 25）を引き継いでおらず、
  25 点分買っていた prime が 30,000¥ 足りなくなっていた。
- **入らない場所に入れてあったギアを、取り込みで捨てずに別に持たせるようにした。**
  Chummer ではギアを別のギアへドラッグで入れられるので、Spare Clip の中の弾や
  Hard-Shell Briefcase の中の手榴弾のようなセーブがある。このアプリはそこに入れられない
  品目を計算で落としていて、中身があればそれだけが親を失って残り、書き出しで消えていた
  （Serpent の Narcoject）。取り込みで親から外して所持品の一番上に置き、そう警告する。
  コムリンク・サイバーデッキ・RCC の中や、容量の指定が無いのに防具に入れてあった品目も
  同じように扱う（Wesson の Hermes Ikon の Biometric Reader）。ほかの機器に付けないと
  使えない品目（`requireparent`）は、外に出しても持てないので、元の場所に残して警告する。
  テスト用セーブでは 11 件が該当し、作成中の 5 件はどれも新円の残りが Chummer の
  保存値に近づいた（Gentle Earthquake 2,455 → 215、保存値 90 など）。
- **キャリアのセーブを書き出して読み直すと、作成時の能力値の記録が変わっていたのを直した。**
  Chummer のセーブには全員に `MAGADEPT` の行があり、覚醒していないキャラの RES は 0 で
  入っている。キャリアの成長分を数える基準（`career_baseline`）をこの読み込んだままの値から
  取っていたので、`MAGADEPT` が残り、書き出しでは RES を 1 として書いていたため読み直すと
  0 → 1 に変わった（テスト用セーブ 7 件）。基準と成長分のカルマはエンジンが確定させた
  能力値から数え、書き出しでは持っていない MAG / RES の下限を 0 と書く。34 件の
  カルマ・新円の計算結果は変わらない。
- **資質が加えたコンタクト（Made Man など）が、`.chum5` の往復で 2 人になっていたのを直した。**
  書き出しがコンタクトと資質のつながりを残していなかったので、読み込むと普通の
  コンタクトになり、資質がもう 1 人加えていた（Ushi Resub で 3 人が 4 人、カルマも
  4 ずれた）。Chummer と同じ `AddContact` の improvement を書き、読み込みでは
  Chummer のセーブ（資質を `<id>` で指す）も含めてたどる。
- **ギアの `<extra>`（何のための品目か）を読み書きするようにした。** オートソフトの
  車種・武器や Fake License の対象などが取り込みで抜けていたので、テスト用セーブ
  27 件で「選んでください」の警告が出ていた。
- **Survival Kit の Matches に「入らない」と警告していたのを直した。** キットが最初から
  持っている品目でも、カタログ上の区分（Matches は Tools）が親の受け付ける区分に無いと
  警告し、いったん落としてから付け直していた。親がギアのときも、付属品は区分を問わず
  入るものとして扱う。テスト用セーブ 10 件で誤った警告が 1 件ずつ消えた。
- **武器アクセサリの取り付け条件を、Chummer と同じ読み方で判定するようにした。**
  `<weapondetails>` は AND / OR の入れ子に `NOT` と比較（`contains`・`greaterthan` など）が
  付いた木だが、これを平たく読んでいた。そのため Chameleon Coating (Rifle) の
  「ピストルでも隠匿性 0 以下でもない」が「ピストルか隠匿性 0 以下」に反転していたほか、
  弾倉系（弾の種類が `(c)` を含む）や銃身下の装備（隠匿性 0 より大）の条件が
  効いていなかった。サーバーと画面の選択肢の両方で、木をそのまま評価する。
  あわせて、武器や防具が最初から持っている品目（Browning Phantom の Electronic Firing、
  Ares Victory の Liner）には、取り付け位置や区分で「入らない」と警告しない。
  テスト用セーブでは 5 件で誤った警告が消え、Popstar の新円の残りは 3,619 → 2,619
  （保存値 1,203）に近づいた。
- **エッセンスを失った魔法使い・テクノマンサーの MAG / RES が、編集するたびに下がっていたのを直した。**
  エンジンはエッセンス減少を引いた後の値を state に書き戻していたので、次の再計算で
  もう一度引かれた（MAG 6・減少 1 なら 6 → 5 → 4 → … と、才能の下限 − 1 まで）。
  state には購入した値を残し、減少は合計（`totals`）にだけ出す。ポイントとカルマも
  購入した値から数えるので、減少で 0 まで下がっていた RES のカルマ分（Bastion・SCSi の
  20 カルマ）が計上されるようになった。`.chum5` の往復で MAG が 1 減っていた
  （Draught・Gangerbean）のも同じ原因。
- **`.chum5` の書き出しで落ちていた 4 種類の値を書くようにした。** Chummer の
  テスト用セーブ 34 件を往復させて見つけたもの。
  - 一覧にある知識技能の種別が `Academic` になっていた（Street なら能力値が
    INT → LOG に変わる。20 件）。一覧の種別を使い、一覧に無ければエンジンと同じ
    `Street` にする。
  - 防具と武器アクセサリの `<rating>` を書いておらず、レーティングが 1 に戻って
    nuyen も変わっていた（Apex Predator・Barrett など）。
  - 複合フォームの `<extra>`（Firewall / Sleaze）と、呪文の `<alchemical>` を
    書いていなかった（Bastion・Yeti・Draught）。
- **カルマで買った技能グループと、カルマだけで上げた技能の特化を扱えるようにした。**
  - 技能グループも、上のレベルをカルマで買った分（`skill_group_karma`）を
    グループポイントから外し、新しいレベル × 5 カルマで数える。`.chum5` の
    `<karma>` との読み書きにも対応し、技能タブのグループ行に「うちカルマ」の
    入力を付けた。
  - 自分のポイントを持たず、カルマのレベルだけで持っている技能の特化は、
    ポイントではなくカルマ（7、知識技能は 7）で払う。Chummer の
    `Skill.ForcedBuyWithKarma` で、設定 `<allowpointbuyspecializationsonkarmaskills>`
    が有効なら従来どおりポイントで払える（Standard は無効）。
  `make reconcile` では Rez0luti0n2.0 がカルマまで Chummer と一致し、Yeti の
  技能ポイント超過が消えた。一方、この規則が入る前の 5.202 系で保存された
  4 体（Tenshi など）は、今の Chummer と同じくカルマが 7 ずつ足りなくなる。
- **技能ポイントの数え方を Chummer に合わせた（4 件）。** Chummer 自身のテスト用
  キャラで「技能ポイント超過」と出ていたうち、3 体（Fuzzy・Munin・Soma）は
  こちらの数え間違いだった。
  - **同名の資質を取り違えていた。** "College Education" は 2 つあり、SASS 版は
    限界値の修正、Run Faster 版は Academic の知識ポイントを半額にする。取り込みが
    名前で先に見つかる SASS 版を選んでいたので、半額が効いていなかった。Chummer が
    `<id>` に書くデータ ID を先に見るようにした。
  - **倍率を特化にも掛ける。** Chummer は（ポイント＋特化）に倍率を掛けて 1 回だけ
    切り上げる。こちらはレベルだけに掛けて、特化を満額で足していた。
  - **カタログにある知識技能でも、選んだカテゴリを使う。** Chummer は作成中なら
    カタログにある知識技能のカテゴリも変えられ、変えると能力値もそのカテゴリの
    既定値になる。こちらはカタログの値で上書きしていた。
  - **知識ポイントの上限は強化前の INT・LOG で決める**（Chummer の
    `({INTUnaug} + {LOGUnaug}) * 2`）。Cerebral Booster で増えていた。
  Soma はカルマの残りも Chummer と一致するようになった。`make reconcile` の
  エラーは 49 → 46。
- **取り込みを壊れた入力で叩くテストを入れ、見つかった 3 件を直した。**
  `.chum5`・JSON・設定ファイルの 3 つの入口に、実際の保存データを少しずつ
  壊した入力（要素の削除・複製・改名、数値欄への `1e309` や `NaN`、途中で
  切れたファイル、圧縮）を流し込む hypothesis のテストを追加した。API は
  あらゆる例外を 400 で包むので 500 にはならないが、その包みが、項目 1 つが
  おかしいだけの保存データを「取り込めませんでした」とだけ言って丸ごと断る
  原因を隠していた。
  - 数値欄の `1e309` が `OverflowError` で取り込み全体を止めていた。`NaN` と
    無限大は既定値として扱う（`NaN` が応答まで届くと JSON 化で落ちる）。
    設定ファイルの数値も同様。
  - カタログに無いメタタイプが、エンジンの奥で `KeyError` になっていた。
    カスタムデータのメタタイプを使った保存データなら普通に起きる。メタタイプ名を
    示す通知で断るようにし、API 共通で 400 として返す。新規作成（`/new`）では
    これまで 500 になっていた。
  ローカルでは `FUZZ_EXAMPLES=5000` で、Chummer 本物のテスト用保存データも種に
  して回せる。
- **e2e が Windows の venv を見つけられなかった。** `playwright.config.ts` の
  `webServer` が uvicorn を `.venv/bin/` 決め打ちで起動していた。`Makefile` と
  `scripts/*.sh` は直したのに、playwright が直接読むこの設定だけ漏れていた。
  同じ要領で `Scripts/` も見る。あわせて「Windows は Git Bash か WSL で」と
  書いていた箇所を直した — Git for Windows に `make` は同梱されていないので、
  Git Bash で手に入るのはシェルだけで、ターゲットは `Makefile` の1行を直接
  叩くことになる。
- **Windows で clone すると Docker ビルドが失敗していた。** `.gitattributes` が
  無かったので、Git for Windows の既定（`core.autocrlf=true`）が clone 時に
  `scripts/retry.sh` を CRLF へ書き換える。このスクリプトはイメージに入って
  ビルド中に実行されるため、shebang 末尾の `\r` で `docker compose up` が
  最初のビルドから失敗していた — README が Windows に勧めている経路そのもの。
  `* text=auto eol=lf` でツリー全体を LF に固定した（現状 CRLF のファイルは
  無いので、他プラットフォームでの中身は変わらない）。あわせて README に
  Windows 節を、CONTRIBUTING に「開発は WSL か Git Bash で」を書いた。
- **README.en.md の Docker の説明が古いままだった。** 「公開イメージがあれば
  pull する」と書いてあったが、いまは常にチェックアウトからビルドする
  （`pull_policy: build`）。日本語版だけ直っていた。
- **Windows でテストとスクリプトが文字化け・例外になっていた。** `read_text()` /
  `write_text()` に `encoding=` が無い箇所が 7 つあり、Python の既定のテキスト
  エンコーディングは Windows では UTF-8 ではなく ANSI コードページ（US 環境なら
  cp1252）なので、日本語を含むファイル — ロケール辞書やコメント入りのソース —
  を読んだ時点で `UnicodeDecodeError` になる。`gen_frontend_types.py` は
  `generated.ts` をそのコードページで**書いて**もいた。アプリ本体の `open()` は
  以前から全て `encoding` 付きなので、影響はテストと開発用スクリプトに閉じる。
- **`make` の各ターゲットが Windows の venv を見つけられなかった。** virtualenv は
  POSIX では `bin/`、Windows では `Scripts/`（しかも `.exe` 付き）にコマンドを置くが、
  `Makefile` と `scripts/{dev,doctor}.sh` は `bin/` を決め打ちしていた。実際にある方を
  見て選ぶようにしたので、Git Bash や WSL の中からなら Windows のチェックアウトでも
  同じターゲットが使える。`python3` が無い環境では `python` に落ちる。
- **ゲームデータが無いときの応答が、サーバのファイルパスを漏らしていた。**
  `str(FileNotFoundError)` は開こうとした絶対パスを含み、この応答はポートに
  届く相手なら誰でも受け取れる。運用者が必要としているのは足りないファイルの
  名前で、ディレクトリの構成ではない。名前だけを返し、全文はサーバ側のログへ
  回すようにした。CodeQL（#188）が入って最初に見つけた指摘。
- **Prime Runner のキャラを標準ルールで裁いていた。** セーブの `<settings>` は
  ルールの入った**ファイル名**で、Prime Runner として作ったキャラでも `default.xml`。
  こちらはそれでプリセットを探していたので一致せず、資質カルマの上限が
  Prime Runner の 35 ではなく標準の 25 で判定されていた。プリセット名は
  `<gameplayoption>` にあるので、そちらを先に読む。`<qualitykarmalimit>` も
  プリセットから取り込むようにした（変えているプリセットのときだけ。設定は
  「変える点」を言うもので、既定値を書き戻すと未設定と設定済みの区別が消える）。
- **資質の前提条件を、キャリアのキャラで再判定していた。** Chummer は資質を
  **追加する瞬間**に `RequirementsMetAsync` を呼ぶだけで、作成時の検証スイープに
  資質要件の再チェックは無い。つまり前提は購入時の関門であって恒常的な制約では
  なく、Arcana 6 で取った Apt Pupil はその後ポイントを動かしても残る。毎回
  再判定していたため、Chummer 自身のキャリアセーブ2件を不正としていた。作成中は
  こちらが唯一の関門なので、そちらの判定は残す。
- **記入欄が空の資質を不正扱いしていた。** `<selecttext>` 単独の資質（Big Regret、
  Wanted）が持つのは散文で、どのルールもそれを読まない。空でもビルドは不正に
  ならず、実際 Chummer は自身のテストキャラ3件で空のまま保存している。警告に
  下げた。技能や熟達など**機構を伴う**選択は、無いとボーナスを適用できないので
  エラーのまま。
- **メタジェネティック資質の「チェンジリング限定」を強制していた。** RF p.106 の
  ルールだが、Chummer はデータではなく購入画面のフィルタで担保しており、検証は
  `if (intMetagenicLimit > 0)` の中にしか無い。SURGE 無しで持っているセーブも
  Chummer にとっては合法なので、警告に下げた。
- **短い綴りで保存された精霊の選択を無効と判定していた。** Chummer は Spirit Bane の
  選択を `Man` と保存するが、こちらがクリッターデータから作る選択肢は
  `Spirit of Man`。取り込み時に対応付けるようにした。
- **ドローンのダウングレードが改造スロットを返していなかった。** R5 のダウングレードは
  性能を1段落とす代わりにスロットを1つ空ける（`Vehicle.DroneModSlots`）。こちらは
  スロットの負値を 0 に潰していたので、その1枠が永久に返ってこなかった。Chummer の
  規則はもう少し細かく、ダウングレードは**何個付けても返るのは1枠だけ**
  （"You receive only one additional Mod Point from Downgrades"）で、ダウングレード
  以外の負値スロット mod にはこの制限がない。そのとおりに実装した。Chummer の
  テストセーブ 34 件のうち3件で出ていた「改造スロット超過」が、いずれも
  ちょうど上限ぴったりに収まって消えた。
- **車両のセンサーが、キャラクターのデバイス評価上限に引っかかっていた。** 車両に
  積んだ Sensor Array の評価は車両のセンサー値そのもの（Telestrian Shamus なら 8）で、
  人が買った機器ではない。作成時のデバイス評価上限 6 はそこに掛けるものではないのに
  読んでいたため、合法な車両を違法と判定していた。装備由来・サイバーウェア由来を
  除外しているのと同じ扱いにした。
- **古いイメージが残っていると、コンテナが起動しなくなっていた。** `compose.yaml` は
  手元にイメージがあればそれを使う設定だったので、コンテナの権限を落とす変更
  （`--cap-drop ALL` など）だけが新しく、対応する Dockerfile 側の変更を含まない
  イメージ、という組み合わせが起こりえた。この状態では caddy を exec できず
  (`EPERM`)、supervisord が再試行を諦めてコンテナは永久に unhealthy になる。
  毎回チェックアウトからビルドするようにして、イメージと `compose.yaml` が
  ずれないようにした。キャッシュが効くので通常は数秒で、`make up` の挙動は変わらない。
  あわせて、GHCR のパッケージはリポジトリが公開でも初回作成時は private のため
  `docker compose pull` が `unauthorized` で落ちることを README と `docs/deploy.md`
  に明記した。
- **`.dockerignore` が `.env` を完全一致でしか除外していなかった。** Dockerfile は
  `COPY frontend/ ./` でフロントエンドを丸ごとイメージに入れ、Next はビルド時に
  `frontend/.env.production` を読んで `NEXT_PUBLIC_*` をクライアントのバンドルに
  焼き込む。つまり置いた覚えのないファイルが、公開イメージから読める状態で
  出ていきうる。しかもレイヤは消せないので、後から気づいても取り消せない。
  `**/.env*` ＋ `!**/.env.example` にした。実際にダミーを置いてビルドし、
  修正前は Next が `- Environments: .env.production` と読み込んでいたこと、
  修正後はイメージ内にファイルも値も残らないことを確認した。
- **`.gitignore` が `.env` を完全一致でしか除外していなかった。** `.env` を編集した
  ついでにできる `.env.bak` や、`.env.production` は素通りする。中身は同じ秘密なので
  `.env*` で除外し、`.env.example` だけ戻す形にした。
- **サイドバーの「支出の内訳」が合計と合っていなかった。** 何かに付けたものは、
  付けた先の行に値段が畳み込まれる（サイバースパーはインプラントの行に、弾薬は
  銃の行に、プレートはジャケットの行に）。内訳は公開された行を費目ごとに足し直して
  作っていたので、その金額を二度数えていた。Chummer のテストセーブ 34 件のうち
  **29 件で内訳の合計が総額を上回り**、最悪のもので 61,910¥ ずれていた。
  gear エンジンが数えながら持っている費目別の集計をそのまま出すようにしたので、
  各行は必ず総額に戻る（34/34 で一致）。自作ドラッグは内訳に行が無く、
  払っているのに出てこなかったのもこれで直った。
- **作成時の可用性の上限を、セーブが持っている値で見るようにした。** `<maxavail>` は
  `.chum5` が自分で運んでくる数少ないハウスルールで、ゲームプレイオプションが
  決める（Standard 12、Prime Runner 15）うえ、卓が任意に動かせる。これを読まずに
  プリセットの 12 を当てていたので、Chummer 自身のテストキャラ 4 人が、
  そのキャラの上限内に収まっている装備 7 点を「入手可能度超過」と言われていた。
  書き出しでも同じタグに戻す。

- **依存のインストールが一過性のレジストリ障害で落ちるのをやめた。** PyPI も npm も
  常時可用が保証されたサービスではなく、インデックスが一瞬空を返すと pip は
  それを「指定が満たせない」と同じ形で報告する（`(from versions: none)`）。
  実際 PR #179 がこれで赤くなったが、見えなかったはずの wheel は全インタプリタ
  ぶん存在していて、`requirements.txt` のバージョン指定をどう変えても防げない
  たぐいのものだった。`scripts/retry.sh` が 15 秒・60 秒あけて 3 回まで試す。
  CI・Dockerfile・`make setup` の各インストールに噛ませた。**バージョン指定は
  これまで通りゆるいまま**（`pydantic>=2.13.5` などを締めてはいない）。

- **`cf-connecting-ip` を無条件に信じるのをやめた（レート制限の回避）。** この
  ヘッダを上書きするのは Cloudflare だけで、その後ろでない配置では呼び出し側が
  好きな値を書ける。リクエストごとに別の値を送れば、レート制限を素通りできた。
  `TRUST_CLOUDFLARE_IP=1` を設定したときだけ読む（`TRUSTED_PROXY_HOPS` と同じ扱い）。
- **API の応答にもセキュリティヘッダを付けた。** 同梱の構成では Caddy と Next が
  付けているが、バックエンドを直接公開する構成では何も付いていなかった。
  `nosniff`・`X-Frame-Options: DENY`・`Referrer-Policy`・COOP/CORP と、
  文書ではないことを示す CSP を付ける。
- **コンテナを読み取り専用で動かすようにした。** 実行中に image へ書き込む
  ものは無い（状態を持たず、Caddy と supervisord の書き込みは /tmp、Python は
  pyc を書かない）ので、compose では `read_only` にし、Linux の権限を全部落とし、
  権限の獲得も禁じ、/tmp と Next のキャッシュだけ tmpfs にした。CI でも同じ形で
  起動して確かめる（これまで image は作るだけで動かしていなかった）。
- **依存のインストールでスクリプトを実行しないようにした。** `npm ci
  --ignore-scripts`（Dockerfile・CI・make setup）。乗っ取られた依存が
  インストール時に任意のコードを動かす経路を断つ。この構成では必要な
  インストール時スクリプトは無く、ビルドもテストも通る。
- **サイバーウェアとバイオウェアの行にも「闇市」のチェックを出した。** 品目ごとの
  割引（#172）で、ウェアだけ画面から選べないままだった。
- **闇市の割引を、品目ごとに選ぶようにした（Chummer の `<discountedcost>`）。**
  Black Market Pipeline は分類の全部が安くなる資質ではなく、その分類の品目を
  1 つずつ選んで 10% 引きにするもの。これまでは対象分類を丸ごと自動で
  引いていた。.chum5 とも往復する。
- **Made Man では値段が変わらないようにした。** Chummer の Made Man は
  コンタクトを 1 人足すだけで、制限品の値引きはしない（`ImprovementType.MadeMan`
  は値段に使われていない）。Dealer Connection は Chummer と同じく自動のまま。
- **キャリアのセーブのカルマと新円を、残高として読み書きするようにした。**
  Chummer の `<karma>` / `<nuyen>` は使える残りだが、稼いだ合計として読んで
  いたので、読み込むと残りが大きくずれていた。今は履歴（`<expenses>`）の稼ぎを
  報酬として読み（Street Cred もこれで数える）、構成と報酬から出る残りと
  セーブの残高との差（払った家賃や別の値段での購入など）を「Chummer との差」
  として持つので、残高が保存どおりになる。書き出しも残りを書く。差はサイド
  バーに出て、消すこともできる。
- **最初から付いている品目を、入手可能度の上限で調べないようにした。** デザイナー
  防具の Ruthenium Polymer Coating（16F）など、防具・武器・車両・ギア・ウェアに
  付属する品目は親の入手可能度に含まれるので、Chummer の `CheckRestrictedGear`
  と同じく単独では数えない。
- **コムリンクの数量を読み書きするようにした。** Meta Link を 2 台持つセーブが
  1 台分しか払っていなかった。画面でも数量を変えられる。
- **コムリンクに最初から入っているアプリを無料にした。** Nixdorf Sekretar の
  Agent（評価値 3）を、古いセーブの読み込みで別に 3,000¥ 払わせていた。
- **マウントを記録していない古い .chum5 の武器アクセサリーで「空きマウント
  なし」が出ていた。** Chummer の「None」マウントは枠を使わない。セーブが
  None と書いた付属品はそのまま付け、書き出しでもマウントの無い付属品は
  None と書く。旧名の「Silencer」は今の Silencer/Suppressor として読む。
- **武器に最初から付いている付属品が、アクセサリーマウントを埋めていた。**
  Chummer は付属品を武器の「Internal」マウントに置き（武器のデータがその付属品の
  マウントを指定しているときだけ、そのマウントを使う）、Ingram Smartgun X の
  内蔵ガスベントがバレルを塞いで Electronic Firing を付けられない、という
  ことは起きない。同じく扱う。
- **ライフスタイルの資質と費用を Chummer に合わせた。** .chum5 からライフ
  スタイルの資質を読み込み、書き出すようにした。費用は Chummer と同じ段階計算
  （倍率は足さずに掛け合わせる、娯楽の資産 → それ以外の資質 → 契約の順）にした。
  資質の「allowed」は取得できるライフスタイルの制限ではなく、そのライフスタイル
  では LP を使わないという意味なので、Low でも Grid Subscription を買え、Medium の
  Gym も LP を使わずにお金を払う。ライフスタイルに最初から付く Grid Subscription
  だけが無料。
- **セッティングの技能の上限が効いていなかった。** 作成時は 6 に固定されていて
  `maxskillratingcreate` / `maxknowledgeskillratingcreate` を無視し、キャリアの
  `maxknowledgeskillrating`（知識技能の上限）は技能グループの上限として読まれて
  いた。Chummer と同じく、行動技能と技能グループは技能の上限、知識技能は
  知識技能の上限に従う。
- **知識技能点を超えた分をエラーにしていた。** Chummer は Priority /
  Sum-to-Ten で、知識技能点で足りない分を行動技能の技能点から払う。同じく
  技能点から払い、その旨を注意として出す。技能点も尽きたときだけエラーになる。
- **Chummer が書いた .chum5 のバイオウェアが一切読み込まれていなかった。**
  Chummer はバイオウェアも `<cyberwares>` に `<cyberware>` として書き、
  `<improvementsource>Bioware</improvementsource>` でだけ区別する。サイバー
  ウェアとして読んだ結果、値段・エッセンス・効果ごと落ちていた。
- **.chum5 の弾薬などの数量を 10 倍で読んでいた。** Chummer の `<qty>` は個数
  （100 発）で、この app の数量は値段の単位（10 発入り 1 箱）で数える。
  取り込みでは `costfor` で割り、書き出しでは掛ける。弾薬を持つ実キャラの
  新円が数万単位で多く出ていた。
- **「作成時にレーティング 6 の技能は 1 つまで」のエラーを外した。** SR4 の作成
  ルール（6 を 1 つ、または 5 を 2 つ）が紛れ込んでいた。SR5 の上限は各技能 6
  （Aptitude で 7）だけで、個数の制限は無く、Chummer も咎めない。上限そのものは
  これまでどおり守られる。
- **書き出した .chum5 を Chummer で開くと、技能が一つも無かった。** 技能を
  `<skills><skills>` に名前で書いていたが、Chummer は `<newskills>` を読み、
  行動技能は skills.xml の id（`<suid>`）が無いと捨てる。Chummer と同じ形で
  書く。取り込みでは知識技能の専門化も読むようにした。
- **Chummer が書いた .chum5 の技能が一切読み込まれていなかった。** Chummer は
  技能を `<newskills>` に、行動技能は名前でなく skills.xml の id（`<suid>`）で
  書く。この app は自分の書き出し形式（`<skills>`・名前）しか読まず、行動技能・
  技能グループ・知識技能・専門化がすべて落ちていた。Chummer 5.212.72 より前の
  セーブにある、フラグの無い母語（点を振っていない言語）も Chummer と同じく
  母語として読む。
- **.chum5 のウェアの子品目を、すべて無料で読み込んでいた。** サイバーリムに
  入れた Customized Agility や Biomonitor のように、利用者が買って入れたものも
  「親に付属」扱いになり、値段 0 だった。Chummer と同じく `<parentid>` で
  見分け、親のデータが自分で付けたものだけを付属として読む。書き出しも
  `<guid>` / `<parentid>` を書く。
- **.chum5 の 3 段以上に入れ子になったウェアの親子関係が崩れていた。**
  モジュラーコネクタ → アーム → 強化部品のような入れ子で、孫以下がすべて
  最上位の子として読み込まれていた。強化部品の入手可能度や容量が最上位に
  積まれ、コネクタが入手可能度 22（正しくは 8）、アームが容量超過（18/15）と
  誤って出ていた。
- **最初から付いている付属品の入手可能度を、親に足していた。** Ares Predator V
  や Ares Alpha の内蔵スマートガン（`+2R`）のように品目に含まれているものは、
  その品目の入手可能度にすでに入っている。Chummer と同じく、武器の付属品・
  防具の改造・車両の改造・武器マウント・ギアの子品目では足さない（ウェアの
  子品目は Chummer でも足すのでそのまま）。Predator V は 7R ではなく 5R になり、
  入手可能度 12 を超えたと誤って出ていた Ares Alpha（13F）なども通る。
- **テクノマンサーのストリームが .chum5 から読めていなかった。** 今の
  Chummer はストリームを `<tradition>`（`<traditiontype>RES</traditiontype>`）
  に書くが、この app は旧形式の `<stream>` しか読まず、`Default` を知らない
  流派として捨てていた。
- **Chummer が綴りを直した品目を、古い保存ファイルの旧名でも読む。**
  `Biocompatability`→`Biocompatibility`、`Dishevelled`→`Disheveled`、
  `Rapelling Gloves`、`Ondanstron`、`Metagenetic Improvement`、
  `Spirit of Guidance` など。古い保存ファイルにはこれらの sourceid が無く、
  名前でしか照合できない。
- **Prototype Transhuman で選んだネガティブ資質を .chum5 で往復させる。**
  Chummer は選んだ資質を別の資質行（`<qualitysource>Improvement</qualitysource>`、
  `<sourcename>` に親の名前）として持ち、親の `<extra>` は空にする。この
  app はその行を読み飛ばして「選択が必要」と出し、書き出しでは親の
  `<extra>` にしか書かず Chummer 側で選択が消えていた。子の行と、親子を
  結ぶ SpecificQuality の改善を読み書きし、子の選択（Allergy の対象、
  Wanted の相手）も保つ。

### Security

`.chum5` を書き出す前の往復チェックにも、書き出し本体と同じ 1 分 20 回の上限をかける。

カスタムデータのカタログを作り直すとき（キャッシュにないとき）だけ、読み込みと同じ 1 分 20 回の上限をかける。キャッシュ済みのものは数えない。

- **カスタムデータのアップロードで、有効ディレクトリの一覧に上限（500 件・1 件 256 文字）を設け、同じディレクトリは 1 回だけ合成するようにした。**
  同じ名前を大量に並べると、そのたびにパック全体を読み直して合成させられました。

- **保存・再計算 API の上限 2000 件を、行の中や設定の中の一覧にも効かせた。**
  調合ドラッグの材料、ギアの並び順、使う本の一覧などです。これまでは一番外側の一覧にしか上限がありませんでした。

- **同梱 XML の読み込みも defusedxml を通す。** `vendor/` の data / lang /
  settings.xml は `make data` が網越しに取ってくるものなので、素の
  `ET.parse` では DTD の実体参照が展開されてしまう。読み込み口を
  `parse_vendored` 一つにまとめ、7 箇所の `# noqa: S314` をなくした。
  取り込みファイルと違い要素数・深さの上限はかけない（同梱データはそれより大きい）。

- ポートレート画像: 3 MB（画面から選べる上限）を超える画像は、chum5 や JSON の読み込み、API から直接送られた場合も保存しないようにした。
  chum5 の読み込みで捨てたときは、警告で知らせます。

- **URL からのシート取り込みに、通信全体の制限時間を足した。** これまでの `timeout=20` はソケット操作ごとの待ち時間で、通信の総時間ではありませんでした。1 バイトずつ 19 秒おきに返してくる相手には無期限に付き合ってしまい、バックエンドが唯一持つ外向きの経路がワーカーを 1 本占有し続けます。接続・TLS・リダイレクト・本文を通しての上限を 60 秒にし、超えたら「時間がかかりすぎました」と伝えます。実際の書き出し（数 MB）はこの何分の一かで終わります。

- **Google スプレッドシート URL からの取り込みに、他の取り込みとは別の、より厳しいレート制限をかけた。** この経路だけはサーバーから外（`docs.google.com`）へ HTTPS を出すので、制限が緩いと「他人のサーバーに代わりに取りに行かせる中継」として使えてしまいます。1 人あたり `SHEET_URL_RATE_LIMIT`（既定 5/分）と、全員で共有する `SHEET_URL_TOTAL_RATE_LIMIT`（既定 60/分）の二段構えです。後者があるのは、1 人あたりの制限が IP ごとの数え方なので、多数のアドレスを持つ相手には効かないからです。制限にかかったときは取りに行く前に断り、「少し待つか、.xlsx で保存したファイルを選ぶ」と伝えます。

- **`source-map-js` の event-loop DoS（GHSA-68fv-2mgg-jv7q、high）を解消。**
  `next` → `postcss` 経由で 1.2.1 が入っていた。`postcss` の要求は `^1.2.1` なので
  lockfile を 1.2.2 に上げるだけで済み、`package.json` は変えていない。

- **アップロードされた XML に、要素数（25 万）と入れ子の深さ（64）の上限を設けた。**
  .chum5・設定ファイル・カスタムデータは、12 MB 以内でも小さな要素を何百万個も詰めればメモリを食い、深い入れ子は読み込み処理の再帰を溢れさせられました。
  上限は Chummer の実セーブ（最大で約 1.3 万要素・深さ 14）の 10 倍以上あるので、普通のファイルには影響しません。
- **.chum5 の書き出しと往復チェックにも、読み込みと同じレート制限（`IMPORT_RATE_LIMIT`）をかけた。** どちらも 1 回ごとに XML を組み立てるので、既定の制限では重すぎました。

上限を超える件数のリストは、1 行ずつ確かめる前に断るようにしました。あわせて、422 のエラーは最大 20 件までしか返さないようにしました。これまでは、中身が空の行を 4 MB ぶん送るとサーバーが約 5 秒かかり、89 MB のエラーを返していました。

入力の形が合わないときのエラーに、送られた値をそのまま載せて返さないようにした。入れ子の深すぎるデータを送られても、500 エラーで落ちずに 422 で断る。

- **キャラシテンプレート（.xlsx）の読み込みを、壊れたファイル・敵対的なファイルで試す試験を足した。** これまで `.chum5`・JSON・Foundry VTT・設定ファイル・customdata の 5 つの入口を守っていたファジングに、いちばん新しい入口である .xlsx を加えました。壊した zip・切り詰めた部品・数値欄に入れた文字列などを自動生成して、理由の出ないエラーで落ちないこと、確認待ちの装備行が画面が期待する形で返ることを確かめます。小さな zip が巨大に展開される「zip 爆弾」と、ファイル自身の共有文字列表の範囲外を指すセルも、明示的に試験しました。

- **.xlsx の取り込みに「項目数」と「合計展開量」の上限を足した。** これまでの上限は 1 部品あたり 32 MB だけで、部品の数と読んだ量の合計には制限がありませんでした。項目が十万件ある zip は中央ディレクトリだけでメモリを食い、32 MB の部品を百個持つファイルは上限内の部品を順に百回読んで 3.2 GB を通します。項目は 512 件まで、1 ファイルを通して展開するのは 64 MB までにしました。キャラシテンプレートは項目 14 件・実寸で 12 MB ほどなので、まともなファイルには届きません。

## [0.2.1] — 2026-09-05

### Security

Dependency-only release. `0.2.0` ships a frontend build with five known
advisories in it; the image published for that tag is not rebuilt, so
self-hosters on `:0.2.0` should move to `:0.2.1` (or `:0.2`, which now points
here). Nothing else changed — no rules, no API, no UI.

- `sharp` 0.34.5 → 0.35.4, for four libvips CVEs (GHSA-f88m-g3jw-g9cj).
- `postcss` 8.4.31 → 8.5.28, for arbitrary `.map` file disclosure via an
  attacker-controlled `sourceMappingURL` (CVE-2026-45623, CVE-2026-73646) and
  two lesser issues (CVE-2026-41305, CVE-2026-69153). Pinned through an
  `overrides` entry so Next stays on 15.x: the automated fix wanted Next 16,
  which is a migration rather than a patch.
- `next` 15.5.23 → 15.5.25.

Neither package is reachable from a request — `postcss` reads this project's
own CSS at build time and `sharp` backs Next's image optimisation, which this
app does not use on user input — so the practical exposure was low. `npm audit`
now reports zero.

## [0.2.0] — 2026-09-05

### Added

- **Read-only share links.** A character is encoded into the URL fragment and
  opened at `/share#c=…`. The fragment never reaches the server, so nothing is
  uploaded and nothing is stored; the view is `noindex`. Long links and dropped
  portraits are reported as a notice on a link that worked, not as an error.
- **English UI.** Every string is in `lib/i18n` behind a language switch, and
  the SR5 vocabulary tables, the formatters, the text sheet and the error copy
  all follow the locale. A locale that is missing a key fails the build.
- **Build-check panel** — the chargen errors and warnings in one place.
- Accessibility pass: every control has a name, the tab bar is a named `<nav>`
  with `aria-current`, there is a skip link ahead of the toolbar, and focus is
  visible. `eslint-plugin-jsx-a11y` is enforced.
- Catalog pickers say why a list stops where it does — how many rows were cut
  off, and that an empty search box lists core-rulebook entries only.
- `X-Request-ID` on every response, and `LOG_FORMAT=json` for one structured
  log line per request (`LOG_LEVEL` to go with it).
- End-to-end tests (Playwright) and coverage reporting for both halves.

### Changed

- **Japanese Run & Gun entry names.** 31 names that had no Japanese at all are
  now translated, and four existing ones were corrected (`コーティング`, not
  `コーディング`). Three entries stay in Latin script because the book prints
  them that way. Bracket and colon conventions in the overlay are now linted.
- `GET /api/catalog` is served with an ETag, so a reload revalidates into a 304
  instead of re-transferring ~2.9 MB.
- Addon dropdowns (armor mods, commlink accessories, vehicle mods, lifestyle
  qualities) no longer widen when the unrelated catalog search box below them
  has text in it; the narrowing is unconditional.
- Docker base images are pinned by digest and the image ships a baseline CSP.
- Collections sent by a client are size-capped in the models.
- A `v*` tag now publishes a GitHub Release from this file, and the image gets
  a `{major}.{minor}` tag to pin against.

### Fixed

- The knowledge-skill picker cut its list to 40 rows **before** removing the
  skills you already had, so a character with many knowledge skills was shown
  an empty list.
- A truncated catalog list now says it is truncated instead of looking complete.
- The per-IP rate limiter no longer trusts a client-supplied
  `X-Forwarded-For`, which let one caller present as many.
- Two `specialArmorBits` implementations had drifted; the sheet now uses one.

### Internal

No behaviour change, but this is most of the diff: `store.py`, the catalog
projection, the `.chum5` reader and writer, the weapons engine and the magic
loader were each split along their own seams, and the seven copies of the
catalog picker became one component. Test coverage went from ~49% to ~76% on
the frontend and ~91% to ~92% on the backend, with the panels that patch a
character — gear, weapons, vehicles, skills, qualities, lifestyles — and the
editor hook that owns the only copy of it covered for the first time.

## [0.1.0] — 2026-09-02

First tagged release.

### Character builder

- Build methods: Priority / Sum-to-Ten / Life Modules.
- Metatype + metavariants, attributes, active / knowledge / exotic skills and
  skill groups, positive & negative qualities.
- Augmentations (cyber- and bioware, grades, nested), armor + mods, weapons +
  accessories + ranges + recoil, commlinks / cyberdecks / RCCs / programs,
  drones & vehicles + mods + weapon mounts, lifestyles, contacts, martial arts.
- Magic: spells, spirits, foci, adept powers, mentor spirits, traditions,
  initiation + metamagics. Resonance: complex forms, sprites, submersion + echoes.
- Career mode: karma / nuyen reward ledger, chargen baseline diff, street cred.
- Derived-stat engine (`compute()`), chargen validation with errors / warnings.

### Import / export

- Chummer5a `.chum5` / `.chum5lz` import (best-effort; unresolved items become
  warnings) and `.chum5` export.
- JSON save / load.
- Cocofolia コマ + BCDice chat-palette export; conjured spirits / sprites as
  separate コマ.
- Character sheet: standard / compact / text / print (A4) layouts.

### Platform

- Japanese-first UI; terminology overlay on top of the Chummer JA translations.
- **Stateless backend** — characters live in the browser (IndexedDB); the
  server only computes and transforms.
- Import path hardened: `defusedxml`, request-size cap, `.chum5lz`
  decompression-bomb cap, per-IP rate limiting.
- chummer5a game data pinned to a commit and fetched at build time.
- One-container Docker image (Caddy + uvicorn + Next standalone) published to
  GHCR; `make up` / `compose.yaml` for local self-hosting.

[Unreleased]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.53...HEAD
[0.5.53]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.52...v0.5.53
[0.5.52]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.51...v0.5.52
[0.5.51]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.50...v0.5.51
[0.5.50]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.49...v0.5.50
[0.5.49]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.48...v0.5.49
[0.5.48]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.47...v0.5.48
[0.5.47]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.46...v0.5.47
[0.5.46]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.45...v0.5.46
[0.5.45]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.44...v0.5.45
[0.5.44]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.43...v0.5.44
[0.5.43]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.42...v0.5.43
[0.5.42]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.41...v0.5.42
[0.5.41]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.40...v0.5.41
[0.5.40]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.39...v0.5.40
[0.5.39]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.38...v0.5.39
[0.5.38]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.37...v0.5.38
[0.5.37]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.36...v0.5.37
[0.5.36]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.35...v0.5.36
[0.5.35]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.34...v0.5.35
[0.5.34]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.33...v0.5.34
[0.5.33]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.32...v0.5.33
[0.5.32]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.31...v0.5.32
[0.5.31]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.30...v0.5.31
[0.5.30]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.29...v0.5.30
[0.5.29]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.28...v0.5.29
[0.5.28]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.27...v0.5.28
[0.5.27]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.26...v0.5.27
[0.5.26]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.25...v0.5.26
[0.5.25]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.24...v0.5.25
[0.5.24]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.23...v0.5.24
[0.5.23]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.22...v0.5.23
[0.5.22]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.21...v0.5.22
[0.5.21]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.20...v0.5.21
[0.5.20]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.19...v0.5.20
[0.5.19]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.18...v0.5.19
[0.5.18]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.17...v0.5.18
[0.5.17]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.16...v0.5.17
[0.5.16]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.15...v0.5.16
[0.5.15]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.14...v0.5.15
[0.5.14]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.13...v0.5.14
[0.5.13]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.12...v0.5.13
[0.5.12]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.11...v0.5.12
[0.5.11]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.10...v0.5.11
[0.5.10]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.9...v0.5.10
[0.5.9]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.8...v0.5.9
[0.5.8]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.7...v0.5.8
[0.5.7]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.6...v0.5.7
[0.5.6]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.5...v0.5.6
[0.5.5]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.4...v0.5.5
[0.5.4]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.3...v0.5.4
[0.5.3]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.2...v0.5.3
[0.5.2]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/kenken-trpg/chummer-web/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/kenken-trpg/chummer-web/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/kenken-trpg/chummer-web/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/kenken-trpg/chummer-web/compare/v0.2.2...v0.3.0
[0.2.2]: https://github.com/kenken-trpg/chummer-web/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/kenken-trpg/chummer-web/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/kenken-trpg/chummer-web/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/kenken-trpg/chummer-web/releases/tag/v0.1.0
