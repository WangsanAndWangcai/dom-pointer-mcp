# DOM Pointer 使用指南

运行 `pnpm install` 与 `pnpm build` 后，构建产物位于：

| 包 | 产物 |
| --- | --- |
| `@dom-pointer-mcp/chrome-extension` | `packages/chrome-extension/dist/` |

在 Chrome 的 `chrome://extensions/` 开启开发者模式，选择「加载已解压的扩展程序」，再选 `packages/chrome-extension/dist/`。刷新网页后，按住 `Alt`（macOS 为 `Option`）点击元素，填写说明并点击「复制」。

复制结果为最小 JSON，包含：

- `url`、`timestamp`、`userNote`
- 每个元素的 `selector`、`tagName`、`id`、`classes`、`attributes`、`text`、`position`
- 可选的 `componentInfo`

不包含 `outerHTML`、内联样式或浏览器计算后的样式。需要样式时由接收方自行读取页面计算。

扩展弹窗支持修改触发键、语言和「复制后清除选区」。开发时运行 `pnpm -C packages/chrome-extension dev` 并加载 `packages/chrome-extension/dev/`。
