import { PointedElementInfo } from '@dom-pointer-mcp/shared/types';
import { requestComponentInfo } from '../isolated-world/request-component-info';

function escapeIdentifier(value: string): string {
  return window.CSS?.escape ? window.CSS.escape(value) : value.replace(/[^a-zA-Z0-9_-]/g, '\\$&');
}

function escapeAttributeValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function buildElementSelector(element: HTMLElement): string {
  if (element.id) {
    return `#${escapeIdentifier(element.id)}`;
  }

  const path: string[] = [];
  let current: Element | null = element;

  while (current && current instanceof HTMLElement && current !== document.body) {
    const node = current;
    let segment = node.tagName.toLowerCase();
    const stableAttr = ['data-testid', 'data-test', 'data-cy', 'name', 'aria-label']
      .find((attr) => node.hasAttribute(attr));

    if (node.id) {
      segment += `#${escapeIdentifier(node.id)}`;
      path.unshift(segment);
      break;
    }

    if (stableAttr) {
      const value = node.getAttribute(stableAttr);
      if (value) {
        segment += `[${stableAttr}="${escapeAttributeValue(value)}"]`;
      }
    } else {
      const classes = Array.from(node.classList).slice(0, 3);
      if (classes.length > 0) {
        segment += `.${classes.map(escapeIdentifier).join('.')}`;
      }
      const parent = node.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children)
          .filter((child) => child.tagName === node.tagName);
        if (siblings.length > 1) {
          segment += `:nth-of-type(${siblings.indexOf(node) + 1})`;
        }
      }
    }

    path.unshift(segment);
    current = current.parentElement;
  }

  return path.join(' > ');
}

function getAttributes(element: HTMLElement): Record<string, string> {
  const attributes: Record<string, string> = {};

  Array.from(element.attributes).forEach((attr) => {
    // class and id already have dedicated fields; style is deliberately dropped.
    if (attr.name === 'class' || attr.name === 'id' || attr.name === 'style') return;
    attributes[attr.name] = attr.value;
  });

  return attributes;
}

export function getVisibleText(element: HTMLElement): string {
  const text = element.innerText ?? element.textContent ?? '';
  return text.trim();
}

export async function extractPointedElement(element: HTMLElement): Promise<PointedElementInfo> {
  const rect = element.getBoundingClientRect();
  const pointed: PointedElementInfo = {
    selector: buildElementSelector(element),
    tagName: element.tagName.toLowerCase(),
    id: element.id || undefined,
    classes: Array.from(element.classList),
    attributes: getAttributes(element),
    text: getVisibleText(element),
    position: {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
    },
  };

  const componentInfo = await requestComponentInfo(element);
  if (componentInfo) pointed.componentInfo = componentInfo;

  return pointed;
}

export function dedupeElements(elements: HTMLElement[]): HTMLElement[] {
  return [...new Set(elements)];
}
