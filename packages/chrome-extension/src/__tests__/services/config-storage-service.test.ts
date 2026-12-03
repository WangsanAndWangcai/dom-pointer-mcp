import defaultConfig from '../../utils/config';
import ConfigStorageService from '../../services/config-storage-service';

const NEW_STORAGE_KEY = 'dom_pointer_config';
const LEGACY_STORAGE_KEY = 'dom_pointer_mcp_config';

function installChromeStorage(stored: Readonly<Record<string, unknown>>): jest.Mock {
  const set = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(globalThis, 'chrome', {
    configurable: true,
    value: {
      storage: {
        sync: {
          get: jest.fn().mockResolvedValue(stored),
          set,
        },
        onChanged: { addListener: jest.fn() },
      },
    },
  });
  return set;
}

describe('ConfigStorageService migration', () => {
  it('migrates the legacy storage key', async () => {
    const set = installChromeStorage({
      [LEGACY_STORAGE_KEY]: {
        ...defaultConfig,
        trigger: { modifierKey: 'Ctrl' },
      },
    });

    const config = await ConfigStorageService.load();

    expect(config.trigger.modifierKey).toBe('Ctrl');
    expect(set).toHaveBeenCalledWith({
      [NEW_STORAGE_KEY]: expect.objectContaining({ trigger: { modifierKey: 'Ctrl' } }),
    });
  });

  it('prefers the new storage key when both keys exist', async () => {
    const set = installChromeStorage({
      [NEW_STORAGE_KEY]: { ...defaultConfig, behavior: { clearAfterCopy: false } },
      [LEGACY_STORAGE_KEY]: { ...defaultConfig, behavior: { clearAfterCopy: true } },
    });

    const config = await ConfigStorageService.load();

    expect(config.behavior.clearAfterCopy).toBe(false);
    expect(set).not.toHaveBeenCalled();
  });
});
