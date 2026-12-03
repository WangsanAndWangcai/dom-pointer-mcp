# Contributing to DOM Pointer

**Language:** **English** · [简体中文](./CONTRIBUTING.zh-CN.md)

## Requirements

- Node.js 21+
- pnpm
- Chrome or another Chromium browser for extension verification

Run every workspace command with pnpm:

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

## Repository layout

The monorepo has two workspaces:

- `packages/chrome-extension`, the unpacked Chrome extension released as a zip
- `packages/shared`, shared element and component info types

The extension only selects elements and copies minimal locator info to the clipboard. It does not connect to a daemon or deliver data directly to an agent.

## Development

Run `pnpm -C packages/chrome-extension dev`, load `packages/chrome-extension/dev/` in Chrome, and reload the extension after changes. Confirm that Option or Alt click selects elements and that the copied JSON contains only locator fields, without `outerHTML` or styles.

## Pull requests

Keep one topic per pull request, add tests for behavior changes, and update documentation when behavior changes. Before opening a PR, run:

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

Add a Changeset for releasable changes. See [RELEASING.md](./RELEASING.md).

## Getting help

When filing an issue, include reproduction steps, your OS, Node version, command output, and relevant errors. DOM Pointer preserves attribution to [MCP Pointer](https://github.com/etsd-tech/mcp-pointer). Contributions are licensed under the MIT License.
