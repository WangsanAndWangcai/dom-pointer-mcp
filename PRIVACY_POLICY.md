# Privacy Policy for the DOM Pointer Chrome Extension

**Last updated:** 2026-12-03

## Overview

DOM Pointer is a developer extension that lets you select browser DOM elements and copy minimal locator information to your clipboard.

## Data collection and handling

DOM Pointer does not collect, track, or send personal data to any external service. It does not use analytics, cookies, browsing-history collection, or credential collection.

When you point at an element, the extension reads its tag, id, classes, attributes, visible text, position, URL, optional note, and available framework component details. It deliberately excludes `outerHTML`, inline `style` attributes, and browser `computedStyles`.

The resulting JSON is written to your clipboard only when you press Copy. DOM Pointer does not transmit it anywhere. A page, browser extension, coding agent, or other software you choose to paste it into may have its own separate network behavior and privacy policy.

## Preferences and local data

DOM Pointer stores preferences in `chrome.storage.sync`, including enablement, trigger key, interface language, and behavior settings. If you are signed in to Chrome and have Chrome Sync enabled, Chrome may sync these preferences through your Chrome Sync account and browser infrastructure.

DOM Pointer does not place selection payloads in `chrome.storage.sync`. Selections are kept in page memory and are cleared when you close the panel or enable "clear after copy".

## Permissions

- `storage` saves preferences in Chrome storage.
- `tabs` lets the popup check whether the trigger key conflicts with the active page.
- `<all_urls>` allows the content script to work on pages you choose. It cannot run on browser-internal pages that prohibit content scripts.

## Changes and contact

Policy updates change the date above. Questions can be filed at https://github.com/ymxfl/dom-pointer-mcp/issues.

DOM Pointer is open source under the MIT License: https://github.com/ymxfl/dom-pointer-mcp
