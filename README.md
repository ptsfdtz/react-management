# React 后台管理演示

这是我的第一个 React 项目。线上演示：[react-management](https://ptsfdtz.github.io/react-management/)。

## 开发

推荐 Node.js 24（也支持 Node.js 22.12+）。

```sh
npm ci
npm start
npm test
npm run build
```

使用 React、Redux Toolkit、React Router、Ant Design、ECharts 和 Vite。用户列表和图表使用浏览器中的模拟数据，不请求后端；用户编辑仅在当前页面会话里有效，刷新后会重置。

生产构建输出到 `build/`，默认部署到 GitHub Pages 的 `/react-management/` 子路径。构建同时生成 `404.html`，让项目内的前端路由直达或刷新时仍可以渲染；GitHub Pages 对此类路径仍可能返回 HTTP 404。

## 项目结构

- `src/api/`：演示数据和用户列表操作
- `src/components/`：侧边栏、头部、标签等组件
- `src/pages/`：首页、用户、商品等页面
- `src/store/`：Redux 状态
- `src/router/`：前端路由
