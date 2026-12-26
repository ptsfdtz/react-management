# React 后台管理演示

这是我的第一个 React 项目。线上演示：[react-management](https://ptsfdtz.github.io/react-management/)。

## 本地演示

首页图表和列表全部使用浏览器内的模拟数据，无需登录或连接后端。所有变更只在当前页面会话中有效，刷新后恢复初始数据。请使用虚构的测试信息。

- 用户管理提供 200 条示例记录。支持分页、按姓名或地址搜索、新增、编辑和确认删除。选择出生日期后自动计算年龄。
- 商品管理支持按商品名称、编码、分类和上架状态筛选，可新增、编辑、上下架和确认删除。编码不区分大小写，重复编码会提示错误并保留已填写的表单。
- 点击库存提醒可查看库存不超过 5 件的商品。补货时输入本次增加的件数，补足后商品会移出提醒列表，原上架状态保持不变。
- 操作记录保留最近 200 条成功的变更，可按对象、名称或编码查询。上下架、补货都计为商品编辑。

## 开发

推荐 Node.js 24（也支持 Node.js 22.12+）。

```sh
npm ci
npm start
npm test
npm run build
```

使用 React、Redux Toolkit、React Router、Ant Design、ECharts 和 Vite。首页图表按需加载。

生产构建输出到 `build/`，默认部署到 GitHub Pages 的 `/react-management/` 子路径。构建同时生成 `404.html`，让项目内的前端路由直达或刷新时仍可以渲染；GitHub Pages 对此类路径仍可能返回 HTTP 404。

## 项目结构

- `src/api/`：演示数据、用户和商品操作、操作记录
- `src/components/`：侧边栏、头部、标签等组件
- `src/pages/`：首页、用户、商品等页面
- `src/store/`：Redux 状态
- `src/router/`：前端路由
