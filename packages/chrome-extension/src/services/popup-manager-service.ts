import defaultConfig, { ExtensionConfig, ModifierKey, Locale } from '../utils/config';
import { getModifierLabel } from '../utils/platform';
import logger from '../utils/logger';
import ConfigStorageService from './config-storage-service';
import { checkExtensionUpdate, UpdateCheckResult, UpdateChannel } from './update-check-service';
import { t, setLocale } from '../i18n';

const ALL_MODIFIER_KEYS: ModifierKey[] = ['Alt', 'Ctrl', 'Meta'];

export default class PopupManagerService {
  private enabledInput: HTMLInputElement;

  private clearAfterCopyInput: HTMLInputElement;

  private triggerKeySelect: HTMLSelectElement;

  private localeSelect: HTMLSelectElement;

  private conflictWarning: HTMLElement;

  private aboutLink: HTMLAnchorElement;

  private saveBtn: HTMLButtonElement;

  private resetBtn: HTMLButtonElement;

  private status: HTMLElement;

  private updateStatus: HTMLElement;

  private updateText: HTMLElement;

  private updateLink: HTMLAnchorElement;

  private checkUpdateBtn: HTMLButtonElement;

  private updateMenu: HTMLElement;

  private updateMenuItems: HTMLButtonElement[];

  private titleEl: HTMLElement;

  constructor() {
    this.enabledInput = document.getElementById('enabled') as HTMLInputElement;
    this.clearAfterCopyInput = document.getElementById('clearAfterCopy') as HTMLInputElement;
    this.triggerKeySelect = document.getElementById('triggerKey') as HTMLSelectElement;
    this.localeSelect = document.getElementById('locale') as HTMLSelectElement;
    this.conflictWarning = document.getElementById('conflictWarning') as HTMLElement;
    this.aboutLink = document.getElementById('aboutLink') as HTMLAnchorElement;
    this.saveBtn = document.getElementById('saveBtn') as HTMLButtonElement;
    this.resetBtn = document.getElementById('resetBtn') as HTMLButtonElement;
    this.status = document.getElementById('status') as HTMLElement;
    this.updateStatus = document.getElementById('updateStatus') as HTMLElement;
    this.updateText = document.getElementById('updateText') as HTMLElement;
    this.updateLink = document.getElementById('updateLink') as HTMLAnchorElement;
    this.checkUpdateBtn = document.getElementById('checkUpdateBtn') as HTMLButtonElement;
    this.updateMenu = document.getElementById('updateMenu') as HTMLElement;
    this.updateMenuItems = Array.from(
      this.updateMenu.querySelectorAll<HTMLButtonElement>('.update-menu-item'),
    );
    this.titleEl = document.getElementById('title') as HTMLElement;

    this.populateTriggerKeyOptions();
    this.setupEventListeners();
    this.loadConfig();
  }

  private applyLocaleToUI(): void {
    const currentVersion = chrome.runtime.getManifest().version;
    this.titleEl.textContent = t('popup.title', { version: currentVersion });

    document.getElementById('enabledLabel')!.textContent = t('popup.enabled');
    document.getElementById('clearAfterCopyLabel')!.textContent = t('popup.clearAfterCopy');
    document.getElementById('triggerKeyLabel')!.textContent = t('popup.triggerKey');
    document.getElementById('triggerKeyHint')!.textContent = t('popup.triggerKeyHint');
    document.getElementById('localeLabel')!.textContent = t('popup.language');
    this.saveBtn.textContent = t('popup.save');
    this.resetBtn.textContent = t('popup.reset');

    this.checkUpdateBtn.title = t('popup.checkUpdate');
    this.checkUpdateBtn.setAttribute('aria-label', t('popup.checkUpdate'));
    document.getElementById('updateChannelAuto')!.textContent = t('popup.updateChannelAuto');
    document.getElementById('updateChannelStore')!.textContent = t('popup.updateChannelStore');
    document.getElementById('updateChannelGithub')!.textContent = t('popup.updateChannelGithub');
    this.aboutLink.title = t('popup.aboutTitle');
    this.aboutLink.setAttribute('aria-label', t('popup.aboutTitle'));
  }

  private populateTriggerKeyOptions(): void {
    this.triggerKeySelect.innerHTML = '';
    ALL_MODIFIER_KEYS.forEach((key) => {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = getModifierLabel(key);
      this.triggerKeySelect.appendChild(option);
    });
  }

  private setupEventListeners(): void {
    this.saveBtn.addEventListener('click', () => this.saveConfig());
    this.resetBtn.addEventListener('click', () => this.resetToDefaults());
    this.checkUpdateBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      this.toggleUpdateMenu();
    });
    this.updateMenuItems.forEach((item) => {
      item.addEventListener('click', () => {
        const channel = (item.dataset.channel as UpdateChannel) || 'auto';
        this.closeUpdateMenu();
        this.checkForUpdates(channel);
      });
    });
    document.addEventListener('click', (event) => {
      if (this.updateMenu.hidden) return;
      const target = event.target as Node;
      if (!this.updateMenu.contains(target) && !this.checkUpdateBtn.contains(target)) {
        this.closeUpdateMenu();
      }
    });
  }

  private async loadConfig(): Promise<void> {
    try {
      const config = await ConfigStorageService.load();

      setLocale(config.locale);
      this.applyLocaleToUI();

      this.enabledInput.checked = config.enabled;
      this.clearAfterCopyInput.checked = config.behavior.clearAfterCopy;
      this.triggerKeySelect.value = config.trigger.modifierKey;
      this.localeSelect.value = config.locale;
      this.checkConflict(config.trigger.modifierKey);
    } catch (error) {
      this.showStatus(t('popup.loadError'), 'error');
      logger.error('Error loading config:', error);
    }
  }

  private async saveConfig(): Promise<void> {
    try {
      const newLocale = this.localeSelect.value as Locale;

      const config: ExtensionConfig = {
        enabled: this.enabledInput.checked,
        locale: newLocale,
        logger: {
          enabled: defaultConfig.logger.enabled,
          level: defaultConfig.logger.level,
        },
        behavior: {
          clearAfterCopy: this.clearAfterCopyInput.checked,
        },
        trigger: {
          modifierKey: this.triggerKeySelect.value as ModifierKey,
        },
      };

      await ConfigStorageService.save(config);

      setLocale(newLocale);
      this.applyLocaleToUI();

      this.showStatus(t('popup.savedSuccess'), 'success');
    } catch (error) {
      this.showStatus(t('popup.saveError'), 'error');
      logger.error('Error saving config:', error);
    }
  }

  private async resetToDefaults(): Promise<void> {
    try {
      await ConfigStorageService.save(defaultConfig);
      await this.loadConfig();
      this.showStatus(t('popup.resetSuccess'), 'success');
    } catch (error) {
      this.showStatus(t('popup.resetError'), 'error');
      logger.error('Error resetting config:', error);
    }
  }

  private checkConflict(currentKey: ModifierKey): void {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]?.id) return;

      chrome.tabs.sendMessage(
        tabs[0].id,
        { type: 'CHECK_CONFLICT' },
        (response) => {
          if (chrome.runtime.lastError || !response) {
            this.conflictWarning.classList.remove('visible');
            return;
          }

          if (response.hasConflict) {
            const currentLabel = getModifierLabel(currentKey);
            const suggestedLabel = response.suggestedKey
              ? getModifierLabel(response.suggestedKey)
              : null;
            const text = suggestedLabel
              ? t('conflict.warning', { key: currentLabel, suggested: suggestedLabel })
              : t('conflict.warningNoSuggestion', { key: currentLabel });
            this.conflictWarning.textContent = text;
            this.conflictWarning.classList.add('visible');
          } else {
            this.conflictWarning.classList.remove('visible');
          }
        },
      );
    });
  }

  private showStatus(message: string, type: 'success' | 'error'): void {
    this.status.textContent = message;
    this.status.className = `status ${type} visible`;

    setTimeout(() => {
      this.status.classList.remove('visible');
    }, 3000);
  }

  private toggleUpdateMenu(): void {
    if (this.updateMenu.hidden) {
      this.updateMenu.hidden = false;
      this.checkUpdateBtn.setAttribute('aria-expanded', 'true');
    } else {
      this.closeUpdateMenu();
    }
  }

  private closeUpdateMenu(): void {
    this.updateMenu.hidden = true;
    this.checkUpdateBtn.setAttribute('aria-expanded', 'false');
  }

  private async checkForUpdates(channel: UpdateChannel = 'auto'): Promise<void> {
    this.checkUpdateBtn.disabled = true;
    this.updateStatus.hidden = false;
    this.updateStatus.className = 'update-status checking';
    this.updateText.textContent = t('popup.updateChecking');
    this.updateLink.hidden = true;

    try {
      const result = await checkExtensionUpdate(channel);
      this.renderUpdateResult(result);
    } catch (error) {
      this.updateStatus.hidden = false;
      this.updateStatus.className = 'update-status error';
      this.updateText.textContent = t('popup.updateError');
      logger.error('Error checking updates:', error);
    } finally {
      this.checkUpdateBtn.disabled = false;
    }
  }

  private renderUpdateResult(result: UpdateCheckResult): void {
    this.updateStatus.hidden = false;

    if (result.status === 'update-available') {
      this.updateStatus.className = 'update-status available';
      this.updateText.textContent = result.messageKey === 'popup.updateCwsAvailable'
        ? t('popup.updateCwsAvailable')
        : t('popup.updateAvailable', {
          latest: result.latestVersion || '',
          current: result.currentVersion,
        });
      if (result.updateUrl) {
        this.updateLink.hidden = false;
        this.updateLink.href = result.updateUrl;
        this.updateLink.textContent = result.channel === 'chrome-web-store'
          ? t('popup.updateOpenStore')
          : t('popup.updateOpen');
      }
      return;
    }

    if (result.status === 'error') {
      this.updateStatus.className = 'update-status error';
      this.updateText.textContent = result.detail
        ? `${t('popup.updateError')}: ${result.detail}`
        : t('popup.updateError');
      this.updateLink.hidden = true;
      return;
    }

    this.updateStatus.className = result.status === 'throttled'
      ? 'update-status'
      : 'update-status ok';
    this.updateText.textContent = result.status === 'throttled'
      ? t('popup.updateThrottled')
      : t('popup.updateUpToDate');
    this.updateLink.hidden = true;
  }
}
