import { dedupeElements, extractPointedElement, getVisibleText } from '../../utils/element';

jest.mock('../../isolated-world/request-component-info', () => ({
  requestComponentInfo: jest.fn().mockResolvedValue(undefined),
}));

describe('dedupeElements', () => {
  it('returns same list when no duplicates', () => {
    const a = document.createElement('div');
    const b = document.createElement('span');
    expect(dedupeElements([a, b])).toEqual([a, b]);
  });

  it('removes duplicate references keeping first occurrence order', () => {
    const a = document.createElement('div');
    const b = document.createElement('span');
    expect(dedupeElements([a, b, a])).toEqual([a, b]);
  });

  it('returns a new array (does not mutate input)', () => {
    const a = document.createElement('div');
    const input = [a, a];
    const result = dedupeElements(input);
    expect(result).not.toBe(input);
    expect(result).toEqual([a]);
    expect(input).toEqual([a, a]);
  });

  it('handles empty list', () => {
    expect(dedupeElements([])).toEqual([]);
  });
});

describe('getVisibleText', () => {
  it('returns trimmed visible text', () => {
    const element = document.createElement('div');
    element.textContent = '  Visible text  ';
    expect(getVisibleText(element)).toBe('Visible text');
  });
});

describe('extractPointedElement', () => {
  it('keeps locator fields but drops outerHTML and styles', async () => {
    const element = document.createElement('button');
    element.id = 'save';
    element.className = 'primary large';
    element.setAttribute('data-testid', 'save-button');
    element.setAttribute('style', 'color: red; padding: 8px');
    element.textContent = 'Save';

    const pointed = await extractPointedElement(element);

    expect(pointed).toMatchObject({
      selector: '#save',
      tagName: 'button',
      id: 'save',
      classes: ['primary', 'large'],
      attributes: { 'data-testid': 'save-button' },
      text: 'Save',
    });
    expect(pointed).not.toHaveProperty('outerHTML');
    expect(pointed).not.toHaveProperty('computedStyles');
  });
});
