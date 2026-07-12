# 無料サーバー（ホスティング環境）への配置手順書

本アプリケーションは、ビルドが不要な静的HTML/CSS/JavaScriptのみで構築されているため、以下の無料ホスティングサービスを使用して簡単にWeb上に公開できます。

---

## 選択肢1: GitHub Pages（推奨・最も手軽）

GitHubリポジトリを作成し、ソースコードをプッシュするだけで数秒で公開できます。

1. **GitHubリポジトリの作成**
   - GitHubにログインし、新規リポジトリを作成します（例：`elephant-surface-area`）。
2. **ローカルからプッシュ**
   - 本プロジェクトフォルダでターミナルを起動し、以下を実行します：
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin https://github.com/あなたのユーザー名/リポジトリ名.git
     git push -u origin main
     ```
3. **GitHub Pagesの設定**
   - リポジトリの **Settings** > **Pages** に移動します。
   - **Build and deployment** の Source に `Deploy from a branch` を選択します。
   - Branch を `main` (`/root`) に設定し、**Save** をクリックします。
   - 数分後、`https://あなたのユーザー名.github.io/リポジトリ名/` にて公開されます。

---

## 選択肢2: Vercel

開発者向けの非常に高速なホスティングサービスです。

1. [Vercel公式サイト](https://vercel.com/) にアクセスし、無料アカウントを作成します。
2. ターミナルで `npx vercel` を実行します（ブラウザでの初回認証後、指示に従うだけで即座にデプロイURLが発行されます）。
3. あるいは、GitHub連携を行うことで、`git push` を行うたびに自動でビルド＆更新されるようになります。

---

## 選択肢3: Netlify

ドラッグ＆ドロップでデプロイできる、直感的で分かりやすいサービスです。

1. [Netlify公式サイト](https://www.netlify.com/) にログインします。
2. 管理画面の「Add new site」から「Deploy manually」を選択します。
3. 今回作成したプロジェクトフォルダ（`index.html` や `style.css` があるディレクトリ）をブラウザ上にドラッグ＆ドロップします。
4. 数秒でデプロイが完了し、公開URLが生成されます。
