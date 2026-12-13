# open-library
personnal library projet

# 赛博图书馆 · Cyber Library

本2兔的赛博书架：推荐书单、评价与资源，支持中文 / English / Français。

- 纯静态页面：`index.html` + `style.css` + `app.js` + `books.js`，无需构建，直接用浏览器打开或放到任何静态托管上。
- **加书只改 `books.js`**：复制一个书的块，填写 zh / en / fr 三种语言的内容。文件开头有字段说明。
- `LIBRARY_CONFIG.homeUrl` 设置“返回主页”按钮的地址。
- 每本书可用 `#书的id` 直接打开，例如 `index.html#three-body`。
- 目前的书籍都是示例条目（`sample: true`），评价为占位文字。
