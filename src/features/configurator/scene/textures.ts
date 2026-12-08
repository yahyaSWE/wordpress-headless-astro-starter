import { CanvasTexture, SRGBColorSpace } from 'three';
import type { ScenePalette } from './palette';

const FONT_FAMILY = '"Familjen Grotesk", ui-sans-serif, system-ui, sans-serif';

export const MODULE_TEXTURE = { width: 520, height: 248 };

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is not available');
  return { canvas, context };
}

export function toTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Face of a module card: color tile with initial, name, level dots. */
export function createModuleTexture(
  label: string,
  tierLabel: string,
  level: number,
  color: string,
  selected: boolean,
  palette: ScenePalette,
): CanvasTexture {
  const { width, height } = MODULE_TEXTURE;
  const { canvas, context } = createCanvas(width, height);
  const inset = 8;

  context.fillStyle = '#ffffff';
  context.beginPath();
  context.roundRect(inset, inset, width - inset * 2, height - inset * 2, 36);
  context.fill();
  if (selected) {
    context.strokeStyle = palette.primary;
    context.lineWidth = 12;
    context.stroke();
  }

  context.fillStyle = color;
  context.beginPath();
  context.roundRect(40, height / 2 - 52, 104, 104, 24);
  context.fill();
  context.fillStyle = '#ffffff';
  context.font = `700 58px ${FONT_FAMILY}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label.charAt(0).toUpperCase(), 92, height / 2 + 4);

  let size = 46;
  context.font = `700 ${size}px ${FONT_FAMILY}`;
  const maxWidth = width - 176 - 28;
  while (context.measureText(label).width > maxWidth && size > 28) {
    size -= 2;
    context.font = `700 ${size}px ${FONT_FAMILY}`;
  }
  context.textAlign = 'left';
  context.fillStyle = palette.ink;
  context.fillText(label, 176, height / 2 - 26);

  for (let i = 0; i < 3; i++) {
    context.fillStyle = i < level ? color : palette.border;
    context.beginPath();
    context.arc(186 + i * 26, height / 2 + 36, 9, 0, Math.PI * 2);
    context.fill();
  }
  context.font = `500 30px ${FONT_FAMILY}`;
  context.fillStyle = palette.inkRaised;
  context.fillText(tierLabel, 186 + 3 * 26 + 6, height / 2 + 38);

  return toTexture(canvas);
}
