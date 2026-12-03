# 发布流程

本项目使用 [Changesets](https://github.com/changesets/changesets) 管理版本。两个 workspace 为 `@dom-pointer-mcp/chrome-extension` 和 `@dom-pointer-mcp/shared`。

| 包 | 发布方式 |
| --- | --- |
| `@dom-pointer-mcp/chrome-extension` | GitHub Release zip 附件 |
| `@dom-pointer-mcp/shared` | 私有包，随扩展内联构建 |

扩展是 `private: true`，不发布到 npm。

1. 从 `origin/main` 创建分支。
2. 使用发布助手创建 Changeset：

   ```bash
   pnpm release:prepare --package extension --type patch --summary "修复说明"
   ```

   类型为 `patch`、`minor` 或 `major`。
3. 提交 PR，CI 必须通过 `pnpm lint`、`pnpm typecheck`、`pnpm build` 和 `pnpm test`。
4. 合并 PR 后，审核并合并 Changesets 创建的 Version Packages PR。
5. 扩展版本变更会创建纯数字 tag 与 `@dom-pointer-mcp/chrome-extension@<version>` tag，并上传 zip。

发布前检查 README 是否需要更新。
