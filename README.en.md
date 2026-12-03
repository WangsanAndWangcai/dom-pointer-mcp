<img width="1774" height="887" alt="DOM Pointer banner" src="https://github.com/user-attachments/assets/e948b838-7ee5-4a24-90d7-a2b733d82f75" />

[![CI](https://github.com/ymxfl/dom-pointer-mcp/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ymxfl/dom-pointer-mcp/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/github/license/ymxfl/dom-pointer-mcp)](./LICENSE)

**Language:** [简体中文](./README.md) · **English**

# DOM Pointer

Point at elements in the browser and copy the minimal locator information to your clipboard, then paste it into any coding agent.

1. Hold `Option` (`Alt` on Windows) and click one or more elements.
2. Write a note.
3. Click **Copy** and paste into your agent.

DOM Pointer is now just a Chrome extension: no daemon, no local service, and no direct delivery to an agent.

## Install

Download the zip from [GitHub Releases](https://github.com/ymxfl/dom-pointer-mcp/releases), or build the repository:

```bash
pnpm install
pnpm build
```

Open Chrome's Extensions page, enable Developer mode, choose **Load unpacked**, and select `packages/chrome-extension/dist/`.

## Copied data

The clipboard contains minimal JSON with only the information needed to locate an element:

```json
{
  "url": "https://example.com",
  "timestamp": 1760000000000,
  "userNote": "Make this button use the primary color",
  "elements": [
    {
      "selector": "#save",
      "tagName": "button",
      "id": "save",
      "classes": ["primary"],
      "attributes": { "data-testid": "save-button" },
      "text": "Save",
      "position": { "x": 120, "y": 80, "width": 96, "height": 32 }
    }
  ]
}
```

It does not include `outerHTML`, inline `style` attributes, or browser `computedStyles`. An agent can inspect the page when it needs styling.

## Usage

- Hold the trigger key (`Alt` by default) and click elements to multi-select.
- Use the floating panel to write a note or remove a single selection.
- Arrow keys adjust the last selected element: `↑` parent, `↓` child, `←`/`→` siblings.
- Press `⌘/Ctrl+Enter` or **Copy** to write the result to the clipboard.
- The extension popup lets you change the trigger key, language, and **Clear selection after Copy**.

React 18 and below, Vue 2, and Vue 3 component extraction is experimental and appears as `componentInfo` in the result.

## Development

The repository has two workspaces: `@dom-pointer-mcp/chrome-extension` and `@dom-pointer-mcp/shared`.

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

For extension development, run `pnpm -C packages/chrome-extension dev` and load `packages/chrome-extension/dev/`.

See [CONTRIBUTING.md](./CONTRIBUTING.md), [RELEASING.md](./RELEASING.md), and [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) for details.

## Acknowledgements

DOM Pointer originated from [MCP Pointer](https://github.com/etsd-tech/mcp-pointer). Thanks to [Elie](https://github.com/Eliethesaiyan) for the original work. Inspiration also came from [Click-to-Component](https://github.com/ericclemmons/click-to-component).

MIT License. See [LICENSE](./LICENSE).
