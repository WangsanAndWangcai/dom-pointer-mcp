import { LogLevel } from '@dom-pointer-mcp/shared/logger';
import { Locale } from '../i18n/types';

export type ModifierKey = 'Alt' | 'Ctrl' | 'Meta';
export type { Locale } from '../i18n/types';

export interface ExtensionConfig {
  enabled: boolean;
  locale: Locale;
  logger: {
    enabled: boolean;
    level: LogLevel;
  };
  behavior: {
    clearAfterCopy: boolean;
  };
  trigger: {
    modifierKey: ModifierKey;
  };
}

const config: ExtensionConfig = {
  enabled: true,
  locale: 'zh',
  logger: {
    enabled: IS_DEV,
    level: LogLevel.DEBUG,
  },
  behavior: {
    clearAfterCopy: true,
  },
  trigger: {
    modifierKey: 'Alt',
  },
};

export default config;
