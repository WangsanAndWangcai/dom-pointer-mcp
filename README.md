<img width="1774" height="887" alt="DOM Pointer banner" src="https://github.com/user-attachments/assets/e948b838-7ee5-4a24-90d7-a2b733d82f75" />

[![CI](https://github.com/ymxfl/dom-pointer-mcp/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ymxfl/dom-pointer-mcp/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/github/license/ymxfl/dom-pointer-mcp)](./LICENSE)

**语言：** **简体中文** · [English](./README.en.md)

# DOM Pointer

在浏览器中圈选元素，把「能定位到元素的最小信息」复制到剪贴板，再粘贴给任意编码 Agent。

1. 在网页中按住 `Option`，Windows 使用 `Alt`，点击一个或多个元素。
2. 写下说明。
3. 点击「复制」，粘贴到 Agent 中。

DOM Pointer 现在只是一个 Chrome 扩展：没有守护进程、没有本地服务、也不直接向 Agent 传递数据。

## 安装

从 [GitHub Releases](https://github.com/ymxfl/dom-pointer-mcp/releases) 下载 zip，或直接构建仓库：

```bash
pnpm install
pnpm build
```

在 Chrome 的「扩展程序」页面开启开发者模式，选择「加载已解压的扩展程序」，加载 `packages/chrome-extension/dist/`。

## 复制内容

复制结果是最小化的 JSON，只包含定位元素所需的信息：

```json
{
  "url": "https://example.com",
  "timestamp": 1760000000000,
  "userNote": "把这个按钮改成主色",
  "elements": [
    {
      "selector": "#save",
      "tagName": "button",
      "id": "save",
      "classes": ["primary"],
      "attributes": { "data-testid": "save-button" },
      "text": "保存",
      "position": { "x": 120, "y": 80, "width": 96, "height": 32 }
    }
  ]
}
```

不会包含 `outerHTML`、内联 `style` 属性或浏览器计算后的 `computedStyles`。需要样式时由 Agent 自行读取页面计算。

## 使用

- 按住触发键（默认 `Alt`）点击元素进行多选。
- 浮动面板中可以填写说明、移除单个选区。
- 方向键可调整最后选中的元素，`↑` 是父级，`↓` 是子级，`←` 与 `→` 在同级间移动。
- `⌘/Ctrl+Enter` 或「复制」按钮把结果写入剪贴板。
- 扩展图标弹窗中可以修改触发键、语言和「复制后清除选区」。

React 18 及以下、Vue 2 和 Vue 3 的组件信息提取为实验性功能，会作为 `componentInfo` 附在结果里。

## 开发

仓库有两个 workspace：`@dom-pointer-mcp/chrome-extension` 和 `@dom-pointer-mcp/shared`。

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

开发扩展时运行 `pnpm -C packages/chrome-extension dev`，并在 Chrome 中加载 `packages/chrome-extension/dev/`。

更多细节见 [CONTRIBUTING.zh-CN.md](./CONTRIBUTING.zh-CN.md)、[RELEASING.md](./RELEASING.md) 和 [PRIVACY_POLICY.md](./PRIVACY_POLICY.md)。

## 致谢

DOM Pointer 源自 [MCP Pointer](https://github.com/etsd-tech/mcp-pointer)，感谢作者 [Elie](https://github.com/Eliethesaiyan) 的开创性工作。灵感也来自 [Click-to-Component](https://github.com/ericclemmons/click-to-component)。

MIT License，详见 [LICENSE](./LICENSE)。
