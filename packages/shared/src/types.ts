export interface ElementPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ComponentInfo {
  name?: string;
  sourceFile?: string;
  framework?: 'react' | 'vue' | 'angular' | 'svelte';
  ancestors?: ComponentAncestor[];
}

export interface ComponentAncestor {
  name: string;
  sourceFile?: string;
}

// Minimal element descriptor copied to the clipboard. It intentionally omits
// outerHTML and computed styles: the agent can inspect the element itself when
// it needs more detail.
export interface PointedElementInfo {
  selector: string;
  tagName: string;
  id?: string;
  classes: string[];
  attributes: Record<string, string>;
  text: string;
  position: ElementPosition;
  componentInfo?: ComponentInfo;
}

export interface PointedSelection {
  url: string;
  timestamp: number;
  userNote: string;
  elements: PointedElementInfo[];
}
