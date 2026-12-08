import type { BlockColor } from '../types';

/** Colors for the 3D scene, read from the design tokens at runtime. */
export interface ScenePalette {
  ink: string;
  inkRaised: string;
  paper: string;
  surface: string;
  muted: string;
  border: string;
  primary: string;
  secondary: string;
  marker: string;
  success: string;
  blocks: Record<BlockColor, string>;
}

const BLOCK_COLORS: BlockColor[] = ['red', 'orange', 'beige', 'blue', 'green', 'purple'];

/** Reads the tokens from tokens.css, so brand values stay defined in one place. */
export function readPalette(element: Element = document.documentElement): ScenePalette {
  const style = getComputedStyle(element);
  const token = (name: string) => style.getPropertyValue(name).trim() || '#888888';
  return {
    ink: token('--surface-inverse'),
    inkRaised: token('--surface-inverse-raised'),
    paper: token('--surface-background'),
    surface: token('--surface-raised'),
    muted: token('--surface-muted'),
    border: token('--border-default'),
    primary: token('--brand-primary'),
    secondary: token('--brand-secondary'),
    marker: token('--brand-marker'),
    success: token('--state-success'),
    blocks: Object.fromEntries(BLOCK_COLORS.map((color) => [color, token(`--case-${color}`)])) as Record<BlockColor, string>,
  };
}
