import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const requiredFragments = Object.freeze([
  ['README.md', 'pnpm -C packages/chrome-extension dev'],
  ['README.en.md', 'pnpm -C packages/chrome-extension dev'],
  ['README.md', 'outerHTML'],
  ['README.en.md', 'outerHTML'],
  ['PRIVACY_POLICY.md', '`storage`'],
  ['PRIVACY_POLICY.md', '`tabs`'],
  ['PRIVACY_POLICY.md', '<all_urls>'],
  ['PRIVACY_POLICY.md', 'chrome.storage.sync'],
  ['PRIVACY_POLICY.md', 'does not transmit it anywhere'],
  ['RELEASING.md', 'pnpm release:prepare --package extension --type patch --summary'],
]);
const documentationFiles = Object.freeze([
  'README.md',
  'README.en.md',
  'USAGE.md',
  'RELEASING.md',
  'PRIVACY_POLICY.md',
  'CONTRIBUTING.md',
  'CONTRIBUTING.zh-CN.md',
]);
const forbiddenFragments = Object.freeze([
  'browser navigate --url',
  'CLI and extension repair an unavailable daemon automatically',
  'CLI 和扩展会自动修复不可用的守护进程',
]);

async function main() {
  const contents = new Map(await Promise.all(documentationFiles.map(async (relativePath) => [
    relativePath,
    await readFile(path.join(rootDirectory, relativePath), 'utf8'),
  ])));
  const failures = [];

  for (const [relativePath, fragment] of requiredFragments) {
    if (!contents.get(relativePath)?.includes(fragment)) {
      failures.push(`${relativePath} is missing required contract fragment: ${fragment}`);
    }
  }

  for (const [relativePath, content] of contents) {
    for (const fragment of forbiddenFragments) {
      if (content.includes(fragment)) {
        failures.push(`${relativePath} contains forbidden contract fragment: ${fragment}`);
      }
    }
  }

  if (failures.length > 0) {
    process.stderr.write(`${failures.join('\n')}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write('Documentation contract check passed.\n');
}

await main();
