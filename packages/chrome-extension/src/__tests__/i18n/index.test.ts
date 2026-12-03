import { t, setLocale, getLocale } from '../../i18n';

describe('i18n', () => {
  beforeEach(() => {
    setLocale('zh');
  });

  it('defaults to zh locale', () => {
    expect(getLocale()).toBe('zh');
  });

  it('returns Chinese text for zh locale', () => {
    expect(t('popup.save')).toBe('保存设置');
  });

  it('returns English text for en locale', () => {
    setLocale('en');
    expect(t('popup.save')).toBe('Save Settings');
  });

  it('interpolates params', () => {
    expect(t('notePanel.copyFailed', { error: 'denied' }))
      .toBe('复制失败: denied');
  });

  it('interpolates params in English', () => {
    setLocale('en');
    expect(t('notePanel.copyFailed', { error: 'denied' }))
      .toBe('Copy failed: denied');
  });

  it('returns key as fallback for unknown key', () => {
    expect(t('nonexistent.key' as any)).toBe('nonexistent.key');
  });

  it('setLocale switches language', () => {
    setLocale('en');
    expect(getLocale()).toBe('en');
    expect(t('popup.title', { version: '1.7.0' })).toBe('DOM Pointer 1.7.0');
  });
});
