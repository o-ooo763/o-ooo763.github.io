# 公開時の確認

新規公開・更新・再公開のたびに、公開用の全ゲーム本体のHTMLを点検する。各ページの head 内に次のスクリプトを1回だけ読み込む。未設置なら公開前に追加する。

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5427367819792800" crossorigin="anonymous"></script>
```

ゲーム一覧のプレイ先と今回の公開対象を照合し、未設置・重複・発行者IDの違いがないことを確認する。デプロイ後は公開先でも変更対象の読み込みタグを確認する。トップと一覧の既存タグも維持する。

非公開中の転送ページには広告を入れず、公開状態を維持する。手元の確認用HTMLや配布用ファイルは対象外。
