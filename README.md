# open-library

本2兔的书房：一间低多边形的温暖书房，书架上是推荐书单，点开每本书能看到简介、本2兔写道、详细评价和资源下载。中文 / English / Français。

线上版本在个人主页：https://bentootoo.com/library.html

## 本地预览

纯静态页面，不需要构建：

- 直接双击 `index.html` 用浏览器打开；或者
- 在这个文件夹里运行 `npx serve .`（或 `python -m http.server`），然后打开终端里给出的地址。改完文件刷新浏览器即可。

## 加书

只改 `library/books.js`：复制一个书的块，填 zh / en / fr 三种语言的内容。文件开头有字段说明。现在的 6 本是示例条目（`sample: true`），评价为占位文字。

## 文件

- `index.html` 独立页面
- `library/library.js` 3D 书房（three.js r158，放在 `library/vendor/`）
- `library/library.css` 样式
- `library/books.js` 书籍数据

主页仓库 `bentootoo.github.io` 里的 `library/` 文件夹与这里保持一致。
