import { PointedSelection } from '@dom-pointer-mcp/shared/types';
import { ModifierKey } from '../utils/config';
import logger from '../utils/logger';
import TriggerMouseService from './trigger-mouse-service';
import TriggerKeyService from './trigger-key-service';
import OverlayManagerService from './overlay-manager-service';
import SelectionStoreService from './selection-store-service';
import ArrowNavigationService from './arrow-navigation-service';
import NotePanelService from './note-panel-service';
import ConfigStorageService from './config-storage-service';
import { extractPointedElement, dedupeElements } from '../utils/element';

const POINTING_CLASS = 'dom-pointer-mcp--is-pointing';

export default class ElementPointerService {
  private triggerKeyService: TriggerKeyService;

  private triggerMouseService: TriggerMouseService;

  private overlayManagerService: OverlayManagerService;

  private store: SelectionStoreService;

  private arrowNavigationService: ArrowNavigationService;

  // eslint-disable-next-line no-unused-vars
  private notePanel: NotePanelService;

  private pointing: boolean = false;

  private hoveredElement: HTMLElement | null = null;

  constructor(modifierKey: ModifierKey) {
    this.triggerKeyService = new TriggerKeyService({
      onTriggerKeyStart: this.startPointing.bind(this),
      onTriggerKeyEnd: this.stopPointing.bind(this),
      modifierKey,
    });
    this.triggerMouseService = new TriggerMouseService({
      onHover: this.onHover.bind(this),
      onClick: this.onClick.bind(this),
    });
    this.overlayManagerService = new OverlayManagerService();
    this.store = new SelectionStoreService();
    this.arrowNavigationService = new ArrowNavigationService(this.store);
    this.notePanel = new NotePanelService(
      this.store,
      (els, note) => this.buildSelectionJson(els, note),
      () => this.handleCopySuccess(),
    );
    this.store.subscribe(this.syncOverlays.bind(this));
  }

  private onHover(target: HTMLElement): void {
    if (this.hoveredElement === target) return;

    if (this.store.getAll().includes(target)) {
      this.overlayManagerService.clearHover();
      this.hoveredElement = null;
    } else {
      this.overlayManagerService.overlayHover(target);
      this.hoveredElement = target;
    }
  }

  private onClick(target: HTMLElement): void {
    logger.debug('🎯 Option+click detected on:', target);
    this.store.toggle(target);
  }

  private syncOverlays(elements: HTMLElement[]): void {
    const current = this.overlayManagerService.getSelectionElements();
    current.filter((e) => !elements.includes(e))
      .forEach((e) => this.overlayManagerService.clearSelection(e));
    elements.filter((e) => !current.includes(e))
      .forEach((e) => this.overlayManagerService.overlaySelection(e, elements.indexOf(e) + 1));
    this.overlayManagerService.updateSelectionIndexes(elements);
    if (this.hoveredElement && elements.includes(this.hoveredElement)) {
      this.overlayManagerService.clearHover();
      this.hoveredElement = null;
    }
  }

  public setModifierKey(key: ModifierKey): void {
    this.triggerKeyService.setModifierKey(key);
  }

  public enable(): void {
    this.triggerKeyService.registerListeners();
    this.arrowNavigationService.registerListeners();
    logger.info('✅ Element pointer enabled');
  }

  public disable(): void {
    this.overlayManagerService.clearHover();
    this.overlayManagerService.clearAllSelections();
    this.store.clear();
    this.hoveredElement = null;
    this.triggerKeyService.unregisterListeners();
    this.arrowNavigationService.unregisterListeners();
    logger.info('⏸️ Element pointer disabled');
  }

  private startPointing(): void {
    if (this.pointing) return;
    this.triggerMouseService.registerListeners();
    document.body.classList.add(POINTING_CLASS);
    this.pointing = true;
    logger.debug('Pointing started');
  }

  private stopPointing(): void {
    if (!this.pointing) return;
    this.triggerMouseService.unregisterListeners();
    this.overlayManagerService.clearHover();
    document.body.classList.remove(POINTING_CLASS);
    this.pointing = false;
    logger.debug('Pointing stopped');
  }

  private async buildSelectionJson(elements: HTMLElement[], note: string): Promise<string> {
    const payload = await this.buildCopyPayload(elements, note);
    return JSON.stringify(payload, null, 2);
  }

  private async buildCopyPayload(
    elements: HTMLElement[],
    note: string,
  ): Promise<PointedSelection> {
    const uniqueElements = dedupeElements(elements);
    const pointedElements = await Promise.all(
      uniqueElements.map((el) => extractPointedElement(el)),
    );

    return {
      url: window.location.href,
      timestamp: Date.now(),
      userNote: note,
      elements: pointedElements,
    };
  }

  private async handleCopySuccess(): Promise<void> {
    try {
      const config = await ConfigStorageService.load();
      if (config.behavior.clearAfterCopy) {
        this.store.clear();
      }
    } catch (err) {
      logger.warn('Failed to read clearAfterCopy setting; leaving selection intact:', err);
    }
  }
}
