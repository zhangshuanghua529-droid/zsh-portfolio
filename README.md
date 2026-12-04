# ZSH 作品集：GitHub Desktop 发布说明

整理日期：2026-12-04。采用当前已发布网站的最新内容，包含固定顶部导航、全站暗调、半透明视频标题、真实项目实践封面，以及移除个人照片后的网页和简历。

## 你只需要上传哪个文件夹？

把「01-上传到GitHub仓库」里面的全部内容复制到 GitHub Desktop 创建的本地仓库最外层。

仓库最外层应直接看到 index.html、assets、work、tools、.github、.nojekyll、README.md 等文件。

其中 .github 是发布配置文件夹，请一起复制。完整 ZIP 不作为网页文件上传；「02-工程源码」供你留存和后续修改，不需要上传到网站仓库。

## 本包的 Pages 设置

本包已经附带自动发布配置。GitHub 网页的 Settings → Pages → Build and deployment → Source 请选择「GitHub Actions」。

域名、图片和视频路径会在发布时自动适配，不用手动全局替换旧域名，也不用在电脑上安装 Python。

## 第一次发布：按顺序操作

1. 将 ZIP 完整解压到电脑文件夹。
2. 打开 GitHub Desktop 并登录你的 GitHub 账号。
3. 点击 File → New repository，Name 建议填 zsh-portfolio。Local path 选择你方便找到的位置；可勾选 Initialize this repository with a README。点击 Create repository。
4. 在 GitHub Desktop 中选择 Repository → Show in Explorer，打开刚创建的仓库文件夹。
5. 把「01-上传到GitHub仓库」中的全部内容复制进这个仓库。README.md 如果提示同名，使用本包的说明文件。确认仓库最外层直接有 index.html 和 .github，而不是再嵌套一个「01-上传到GitHub仓库」或 dist 文件夹。
6. 回到 GitHub Desktop，在 Summary 填「发布 ZSH 作品集」，点击 Commit to main（如果分支名字不同，按钮显示该分支名）。
7. 点击 Publish repository，取消勾选 Keep this code private，将仓库发布为公开仓库，点击 Publish Repository。
8. 点击 Repository → View on GitHub，进入网页端仓库。
9. 进入 Settings → Pages，在 Source 选择 GitHub Actions。
10. 打开仓库顶部 Actions，选择 Publish ZSH Portfolio。若第一次运行发生在第 9 步之前而失败，点击 Run workflow，选择默认分支后运行；也可以在最近的运行中点击 Re-run all jobs。
11. 等该次运行显示绿色对勾，进入 Settings → Pages，点击 Visit site。把这里显示的网页地址发给别人即可。

## 网址是什么？

仓库名为 zsh-portfolio 时，网址通常是 https://你的用户名.github.io/zsh-portfolio/。

如果你希望网址为 https://你的用户名.github.io/，仓库名称应为「你的用户名.github.io」。本包同时兼容这两种形式，发布过程会自动处理路径。

以上是格式示例；请以 Settings → Pages 或 Actions 发布结果中显示的实际链接为准。

## 以后怎么更新？

修改本地仓库文件并保存，回到 GitHub Desktop：填写 Summary → Commit to 当前分支 → Push origin。推送到默认分支后会自动重新发布。

如果使用「02-工程源码」重新生成了网页，把生成后的 index.html、work 和有变动的 assets 文件同步到实际仓库，再提交和推送。

## 常见情况

| 情况 | 检查方式 |
|---|---|
| 提示 Get Pages site failed 或没有部署网址 | 先确认 Settings → Pages → Source 已选择 GitHub Actions，再重新运行工作流。 |
| Actions 没出现 Publish ZSH Portfolio | 检查仓库是否含有 .github/workflows/pages.yml，且已提交并发布到 GitHub。 |
| 首页 404 | 检查仓库最外层是否有 index.html，并确认最近的 Actions 运行已成功。 |
| 图片、视频或项目页面打不开 | 检查 assets 和 work 是否完整上传；确认正在使用 GitHub Actions 发布。 |
| 打开本地 index.html 缺少样式或视频 | 本包按网站服务器路径组织。请使用发布后的 Pages 地址查看；工程说明提供了本地服务器预览方法。 |
| 网页看不到最新修改 | 检查 GitHub Desktop 是否已经 Push origin、Actions 是否已完成，再刷新浏览器。 |

## 内容和权限

本包包含完整网站页面、网页用视频、海报、图片、字体、无个人照片的下载简历和自动发布配置；不含旧版照片、过时大文件、平台登录信息或原站的托管配置。

网页保留原有作品与权利说明。访客可以浏览公开网站；公开仓库也允许查看和下载文件。修改你原仓库需要你的授权。

## 官方操作参考

- GitHub Desktop：https://github.com/apps/desktop
- GitHub Desktop 创建和发布仓库：https://docs.github.com/en/desktop/overview/creating-your-first-repository-using-github-desktop
- GitHub Pages 发布设置：https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- GitHub Pages 静态发布工作流：https://github.com/actions/starter-workflows/blob/main/pages/static.yml
