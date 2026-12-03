# 贡献 DOM Pointer

**语言：** [English](./CONTRIBUTING.md) · **简体中文**

## 环境要求

- Node.js 21+
- pnpm
- 用于扩展验证的 Chrome 或其他 Chromium 浏览器

所有 workspace 命令都使用 pnpm：

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

## 仓库结构

该 monorepo 有两个 workspace：

- `packages/chrome-extension`，可解压加载的 Chrome 扩展，以 zip 独立发布
- `packages/shared`，共享元素与组件信息类型

扩展只负责圈选元素并把最小定位信息复制到剪贴板。它不连接守护进程，也不直接向 Agent 传递数据。

## 开发

运行 `pnpm -C packages/chrome-extension dev`，在 Chrome 加载 `packages/chrome-extension/dev/`，修改后重新加载扩展。确认 Option 或 Alt 点击能圈选元素，复制出的 JSON 只包含定位字段，不含 `outerHTML` 或样式。

## PR

一个 PR 只处理一个主题，为变更行为添加测试，行为变化时同步更新文档。提交 PR 前运行：

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

需要发布的变更添加 Changeset，见 [RELEASING.md](./RELEASING.md)。

## 求助

提交 issue 时附上复现步骤、操作系统、Node 版本、命令输出和相关错误信息。DOM Pointer 保留对其来源项目 [MCP Pointer](https://github.com/etsd-tech/mcp-pointer) 的致谢。贡献按 MIT License 授权。
