# LUMINA 晴光睡眠科技

五幕渐进式恐怖营销静态网站，已内置 GitHub Actions 自动部署到 GitHub Pages（个人主域名 `https://<用户名>.github.io/`）。

## 发布到 GitHub Pages 步骤

1. 在 GitHub 新建公开仓库，仓库名填写为：`<你的GitHub用户名>.github.io`（**不要**勾选初始化 README / .gitignore）。
2. 在本目录执行以下命令关联远程并推送：
   ```powershell
   cd D:\Java\lumina-horror
   git remote add origin https://github.com/<你的GitHub用户名>/<你的GitHub用户名>.github.io.git
   git push -u origin main
   ```
3. 打开仓库的 **Settings → Pages → Build and deployment → Source**，将发布源切换为 **GitHub Actions**。
4. 打开仓库的 **Actions** 页签，等待 `Deploy LUMINA to GitHub Pages` 工作流运行变为绿色对勾（也可点击 **Run workflow** 手动触发）。
5. 访问 `https://<你的GitHub用户名>.github.io/` 即可查看。
