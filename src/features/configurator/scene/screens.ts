import type { ProjectTypeId, TierId } from '../types';
import type { ScenePalette } from './palette';

/** What the screen needs to know about one selected feature. */
export interface ScreenFeature {
  id: string;
  label: string;
  tier: TierId;
  /** Resolved hex color of the feature's module and wire. */
  color: string;
}

/** Where a feature is drawn on the screen canvas, for hit testing. */
export interface ScreenTile {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ScreenKind = 'monitor' | 'phone';

export const SCREEN_SIZE: Record<ScreenKind, { width: number; height: number }> = {
  monitor: { width: 1600, height: 1000 },
  phone: { width: 640, height: 1300 },
};

export const screenKind = (type: ProjectTypeId): ScreenKind => (type === 'app' ? 'phone' : 'monitor');

const FONT = '"Familjen Grotesk", ui-sans-serif, system-ui, sans-serif';
const MONO = 'ui-monospace, "Cascadia Code", Consolas, monospace';

interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Small drawing vocabulary on top of the 2D context. */
class Painter {
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly palette: ScenePalette,
  ) {}

  rect(x: number, y: number, w: number, h: number, r: number, fill: string, alpha = 1) {
    if (w <= 0 || h <= 0) return;
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  outline(x: number, y: number, w: number, h: number, r: number, color: string, width: number) {
    const { ctx } = this;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    ctx.stroke();
  }

  bar(x: number, y: number, w: number, h: number, fill: string, alpha = 1) {
    this.rect(x, y, w, h, h / 2, fill, alpha);
  }

  circle(cx: number, cy: number, r: number, fill: string, alpha = 1) {
    const { ctx } = this;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(r, 0), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  text(value: string, x: number, y: number, size: number, color: string, options: { weight?: number; align?: CanvasTextAlign; mono?: boolean } = {}) {
    const { ctx } = this;
    ctx.font = `${options.weight ?? 600} ${Math.round(size)}px ${options.mono ? MONO : FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = options.align ?? 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(value, x, y);
  }

  line(points: [number, number][], color: string, width: number) {
    const { ctx } = this;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  }

  clip(area: Area, draw: () => void) {
    const { ctx } = this;
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.x, area.y, area.w, area.h);
    ctx.clip();
    draw();
    ctx.restore();
  }
}

const level = (tier: TierId) => (tier === 'bas' ? 1 : tier === 'pro' ? 2 : 3);

// --- Widgets: one small "screen" per feature -------------------------------

type Widget = (p: Painter, a: Area, f: ScreenFeature) => void;

const fontFor = (a: Area) => Math.max(13, Math.min(26, Math.min(a.h / 6, a.w / 11)));

const widgets: Record<string, Widget> = {
  // Website
  cms: (p, a, f) => {
    const s = fontFor(a);
    for (let i = 0; i < 5; i++) p.rect(a.x + i * (s * 1.6), a.y, s * 1.2, s * 1.2, 4, p.palette.muted);
    for (let i = 0; i < 3; i++) p.bar(a.x, a.y + s * 2.1 + i * s * 1.1, a.w * (0.9 - i * 0.15), s * 0.5, p.palette.border);
    p.rect(a.x + a.w - s * 6.5, a.y + a.h - s * 1.8, s * 6.5, s * 1.8, 8, f.color);
    p.text('Publicera', a.x + a.w - s * 3.25, a.y + a.h - s * 0.9, s * 0.8, '#ffffff', { align: 'center' });
    if (level(f.tier) > 1) p.rect(a.x, a.y + a.h - s * 1.8, s * 6, s * 1.8, 8, p.palette.muted);
  },
  shop: (p, a, f) => {
    const s = fontFor(a);
    const count = a.w > a.h * 1.6 ? 3 : 2;
    const gap = s * 0.7;
    const w = (a.w - gap * (count - 1)) / count;
    const prices = ['499 kr', '1 290 kr', '349 kr'];
    for (let i = 0; i < count; i++) {
      const x = a.x + i * (w + gap);
      const imageH = a.h - s * 2.6;
      p.rect(x, a.y, w, imageH, 10, f.color, 0.28);
      p.circle(x + w / 2, a.y + imageH / 2, Math.min(w, imageH) * 0.22, f.color, 0.8);
      if (level(f.tier) === 3 && i === 0) {
        p.rect(x + 8, a.y + 8, s * 2.6, s * 1.2, 6, p.palette.marker);
        p.text('−20 %', x + 8 + s * 1.3, a.y + 8 + s * 0.6, s * 0.65, p.palette.ink, { align: 'center' });
      }
      p.text(prices[i] ?? '', x, a.y + imageH + s * 0.9, s * 0.85, p.palette.ink);
      if (level(f.tier) > 1) p.rect(x + w - s * 2.6, a.y + imageH + s * 0.3, s * 2.6, s * 1.3, 6, p.palette.ink);
    }
  },
  blog: (p, a, f) => {
    const s = fontFor(a);
    const rows = Math.max(1, Math.min(3, Math.floor(a.h / (s * 2.6))));
    const rowH = a.h / rows;
    for (let i = 0; i < rows; i++) {
      const y = a.y + i * rowH;
      p.rect(a.x, y + 4, rowH * 1.3, rowH - 12, 8, f.color, 0.35 + i * 0.15);
      p.bar(a.x + rowH * 1.5, y + rowH * 0.25, a.w * 0.5, s * 0.6, p.palette.ink);
      p.bar(a.x + rowH * 1.5, y + rowH * 0.55, a.w * 0.35, s * 0.45, p.palette.border);
      if (level(f.tier) > 1) p.bar(a.x + a.w - s * 3, y + rowH * 0.3, s * 3, s * 0.9, f.color, 0.5);
    }
  },
  i18n: (p, a, f) => {
    const s = fontFor(a);
    const r = Math.min(a.h * 0.42, a.w * 0.2);
    const cx = a.x + r + 4;
    const cy = a.y + a.h / 2;
    p.circle(cx, cy, r, f.color, 0.25);
    p.ctx.strokeStyle = f.color;
    p.ctx.lineWidth = 3;
    p.ctx.beginPath();
    p.ctx.arc(cx, cy, r, 0, Math.PI * 2);
    p.ctx.ellipse(cx, cy, r * 0.45, r, 0, 0, Math.PI * 2);
    p.ctx.moveTo(cx - r, cy);
    p.ctx.lineTo(cx + r, cy);
    p.ctx.stroke();
    const languages = ['SV', 'EN', 'DE', 'FI', 'NO'].slice(0, level(f.tier) + 1);
    languages.forEach((code, i) => {
      const x = cx + r + s + i * s * 2.6;
      if (x + s * 2.2 > a.x + a.w) return;
      p.rect(x, cy - s * 0.8, s * 2.2, s * 1.6, 8, i === 0 ? p.palette.ink : p.palette.muted);
      p.text(code, x + s * 1.1, cy, s * 0.75, i === 0 ? '#ffffff' : p.palette.ink, { align: 'center' });
    });
  },
  booking: (p, a, f) => {
    const s = fontFor(a);
    const cols = 7;
    const rows = 4;
    const buttonH = a.h > s * 6 ? s * 1.6 : 0;
    const cell = Math.min((a.w - 6 * 6) / cols, (a.h - buttonH - 8 - 3 * 6) / rows);
    const picked = level(f.tier) === 1 ? [9, 10] : [3, 9, 10, 17, 24];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        p.rect(a.x + c * (cell + 6), a.y + r * (cell + 6), cell, cell, 5, picked.includes(i) ? f.color : p.palette.muted);
      }
    }
    if (buttonH) {
      p.rect(a.x, a.y + a.h - buttonH, s * 6, buttonH, 8, p.palette.ink);
      p.text('Boka tid', a.x + s * 3, a.y + a.h - buttonH / 2, s * 0.75, '#ffffff', { align: 'center' });
    }
  },
  forms: (p, a, f) => {
    const s = fontFor(a);
    const fields = level(f.tier) === 3 ? 3 : 2;
    const fieldH = Math.min(s * 1.6, (a.h - s * 2) / (fields + 1.2));
    for (let i = 0; i < fields; i++) {
      p.outline(a.x + 1, a.y + i * (fieldH + 8) + 1, a.w - 2, fieldH, 8, p.palette.border, 2);
      p.bar(a.x + 12, a.y + i * (fieldH + 8) + fieldH / 2 - 4, a.w * 0.25, 8, p.palette.border);
    }
    p.rect(a.x, a.y + a.h - s * 1.6, s * 5.5, s * 1.6, 8, f.color);
    p.text('Skicka', a.x + s * 2.75, a.y + a.h - s * 0.8, s * 0.75, '#ffffff', { align: 'center' });
  },
  seo: (p, a, f) => {
    const s = fontFor(a);
    p.outline(a.x + 1, a.y + 1, a.w - 2, s * 1.5, s * 0.75, p.palette.border, 2);
    p.text('webbyrå jönköping', a.x + s * 0.8, a.y + s * 0.78, s * 0.65, p.palette.ink, { weight: 400 });
    const top = a.y + s * 2.4;
    if (level(f.tier) > 1) {
      p.rect(a.x, top, s * 1.8, s * 1.3, 6, p.palette.marker);
      p.text('#1', a.x + s * 0.9, top + s * 0.65, s * 0.7, p.palette.ink, { align: 'center' });
    }
    const x = a.x + (level(f.tier) > 1 ? s * 2.4 : 0);
    p.text('dinsajt.se › tjanster', x, top + s * 0.4, s * 0.6, p.palette.success, { weight: 400 });
    p.text('Din tjänst i Jönköping', x, top + s * 1.25, s * 0.85, p.palette.primary);
    p.bar(x, top + s * 2, a.w * 0.6, s * 0.4, p.palette.border);
    p.bar(x, top + s * 2.65, a.w * 0.45, s * 0.4, p.palette.border);
  },
  analytics: (p, a, f) => {
    const s = fontFor(a);
    const chartTop = a.y + (level(f.tier) > 1 ? s * 1.8 : 0);
    if (level(f.tier) > 1) p.text('+38 % besök', a.x, a.y + s * 0.6, s * 0.9, p.palette.ink);
    const h = a.y + a.h - chartTop;
    const values = [0.3, 0.45, 0.4, 0.6, 0.55, 0.75, 0.9];
    const step = a.w / (values.length - 1);
    const points = values.map((v, i): [number, number] => [a.x + i * step, chartTop + h - v * h * 0.9]);
    p.ctx.globalAlpha = 0.18;
    p.ctx.fillStyle = f.color;
    p.ctx.beginPath();
    p.ctx.moveTo(a.x, chartTop + h);
    points.forEach(([x, y]) => p.ctx.lineTo(x, y));
    p.ctx.lineTo(a.x + a.w, chartTop + h);
    p.ctx.fill();
    p.ctx.globalAlpha = 1;
    p.line(points, f.color, 4);
    points.forEach(([x, y]) => p.circle(x, y, 5, f.color));
  },

  // App
  login: (p, a, f) => {
    const s = fontFor(a);
    const r = Math.min(a.h * 0.38, s * 2.2);
    p.circle(a.x + r, a.y + a.h / 2, r, f.color);
    p.circle(a.x + r, a.y + a.h / 2 - r * 0.25, r * 0.38, '#ffffff', 0.9);
    p.rect(a.x + r * 0.45, a.y + a.h / 2 + r * 0.25, r * 1.1, r * 0.55, r * 0.3, '#ffffff', 0.9);
    p.text('Hej, Anna!', a.x + r * 2 + s * 0.8, a.y + a.h / 2 - s * 0.5, s * 1.05, p.palette.ink);
    p.bar(a.x + r * 2 + s * 0.8, a.y + a.h / 2 + s * 0.5, a.w * 0.3, s * 0.45, p.palette.border);
    if (level(f.tier) > 1) {
      p.rect(a.x + a.w - s * 4.2, a.y + a.h / 2 - s * 0.7, s * 4.2, s * 1.4, 8, p.palette.muted);
      p.text('Face ID', a.x + a.w - s * 2.1, a.y + a.h / 2, s * 0.65, p.palette.ink, { align: 'center' });
    }
  },
  push: (p, a, f) => {
    const s = fontFor(a);
    const cards = level(f.tier) > 1 && a.h > s * 5 ? 2 : 1;
    const h = (a.h - (cards - 1) * 8) / cards;
    const texts = ['Din order är skickad', 'Ny kampanj idag'];
    for (let i = 0; i < cards; i++) {
      const y = a.y + i * (h + 8);
      p.rect(a.x, y, a.w, h, 14, p.palette.muted);
      p.rect(a.x + 12, y + h / 2 - s * 0.9, s * 1.8, s * 1.8, 8, f.color);
      p.text('!', a.x + 12 + s * 0.9, y + h / 2, s, '#ffffff', { align: 'center', weight: 700 });
      p.text(texts[i] ?? '', a.x + s * 2.8, y + h / 2 - s * 0.35, s * 0.75, p.palette.ink);
      p.bar(a.x + s * 2.8, y + h / 2 + s * 0.5, a.w * 0.4, s * 0.35, p.palette.border);
    }
  },
  payments: (p, a, f) => {
    const s = fontFor(a);
    const cardW = Math.min(a.w * 0.55, (a.h - 8) * 1.58);
    const cardH = cardW / 1.58;
    p.rect(a.x, a.y, cardW, cardH, 12, f.color);
    p.rect(a.x + cardW * 0.1, a.y + cardH * 0.28, cardW * 0.16, cardH * 0.2, 4, p.palette.marker);
    p.text('•••• 4242', a.x + cardW * 0.1, a.y + cardH * 0.72, cardW * 0.09, '#ffffff', { mono: true });
    const bx = a.x + cardW + s * 0.8;
    const bw = a.w - cardW - s * 0.8;
    p.rect(bx, a.y + cardH / 2 - s, bw, s * 2, 10, p.palette.ink);
    p.text(level(f.tier) > 1 ? 'Swish' : 'Betala', bx + bw / 2, a.y + cardH / 2, s * 0.8, '#ffffff', { align: 'center' });
  },
  offline: (p, a, f) => {
    const s = fontFor(a);
    const cx = a.x + s * 2.4;
    const cy = a.y + a.h / 2;
    p.circle(cx - s * 0.8, cy + s * 0.2, s * 0.9, f.color, 0.5);
    p.circle(cx + s * 0.2, cy - s * 0.3, s * 1.2, f.color, 0.5);
    p.circle(cx + s * 1.1, cy + s * 0.3, s * 0.8, f.color, 0.5);
    p.line(
      [
        [cx - s * 0.5, cy],
        [cx, cy + s * 0.5],
        [cx + s * 0.8, cy - s * 0.4],
      ],
      p.palette.ink,
      4,
    );
    p.text('Sparat offline', cx + s * 2.6, cy - s * 0.4, s * 0.85, p.palette.ink);
    p.text(level(f.tier) > 1 ? 'Synkas automatiskt' : 'Synkas vid uppkoppling', cx + s * 2.6, cy + s * 0.55, s * 0.6, p.palette.inkRaised, { weight: 400 });
  },
  chat: (p, a, f) => {
    const s = fontFor(a);
    const bubbles = Math.max(2, Math.min(4, Math.floor(a.h / (s * 1.9))));
    const h = (a.h - (bubbles - 1) * 8) / bubbles;
    for (let i = 0; i < bubbles; i++) {
      const mine = i % 2 === 1;
      const w = a.w * (0.5 + ((i * 7) % 3) * 0.08);
      p.rect(mine ? a.x + a.w - w : a.x, a.y + i * (h + 8), w, h, h / 2, mine ? f.color : p.palette.muted);
    }
  },
  maps: (p, a, f) => {
    p.clip(a, () => {
      p.rect(a.x, a.y, a.w, a.h, 12, p.palette.muted);
      p.rect(a.x + a.w * 0.55, a.y + a.h * 0.1, a.w * 0.3, a.h * 0.35, 10, p.palette.blocks.green, 0.35);
      p.line(
        [
          [a.x, a.y + a.h * 0.6],
          [a.x + a.w * 0.4, a.y + a.h * 0.55],
          [a.x + a.w, a.y + a.h * 0.8],
        ],
        '#ffffff',
        10,
      );
      p.line(
        [
          [a.x + a.w * 0.35, a.y],
          [a.x + a.w * 0.42, a.y + a.h],
        ],
        '#ffffff',
        8,
      );
      const px = a.x + a.w * 0.42;
      const py = a.y + a.h * 0.45;
      const r = Math.min(a.w, a.h) * 0.11;
      p.ctx.fillStyle = f.color;
      p.ctx.beginPath();
      p.ctx.moveTo(px - r * 0.7, py);
      p.ctx.lineTo(px + r * 0.7, py);
      p.ctx.lineTo(px, py + r * 1.5);
      p.ctx.fill();
      p.circle(px, py - r * 0.2, r, f.color);
      p.circle(px, py - r * 0.2, r * 0.4, '#ffffff');
    });
  },
  admin: (p, a, f) => {
    const s = fontFor(a);
    const rows = Math.max(1, Math.min(4, Math.floor(a.h / (s * 1.8))));
    const h = a.h / rows;
    for (let i = 0; i < rows; i++) {
      const y = a.y + i * h + h / 2;
      p.bar(a.x, y - s * 0.22, a.w * 0.45, s * 0.45, p.palette.border);
      const on = i % 2 === 0;
      p.bar(a.x + a.w - s * 2.6, y - s * 0.6, s * 2.6, s * 1.2, on ? f.color : p.palette.muted);
      p.circle(on ? a.x + a.w - s * 0.6 : a.x + a.w - s * 2, y, s * 0.45, '#ffffff');
    }
  },

  // System
  roles: (p, a, f) => {
    const s = fontFor(a);
    const roles = ['Admin', 'Säljare', 'Läsare', 'Ekonomi'];
    const rows = Math.max(1, Math.min(level(f.tier) + 1, Math.floor(a.h / (s * 1.8))));
    const h = a.h / rows;
    for (let i = 0; i < rows; i++) {
      const y = a.y + i * h + h / 2;
      p.circle(a.x + s * 0.8, y, s * 0.75, p.palette.blocks[(['blue', 'orange', 'green', 'purple'] as const)[i] ?? 'blue'], 0.8);
      p.bar(a.x + s * 2, y - s * 0.22, a.w * 0.3, s * 0.45, p.palette.border);
      const chipW = s * 4.4;
      p.rect(a.x + a.w - chipW, y - s * 0.65, chipW, s * 1.3, 8, i === 0 ? f.color : p.palette.muted);
      p.text(roles[i] ?? '', a.x + a.w - chipW / 2, y, s * 0.62, i === 0 ? '#ffffff' : p.palette.ink, { align: 'center' });
    }
  },
  dashboard: (p, a, f) => {
    const s = fontFor(a);
    const kpis = [
      ['Försäljning', '128 tkr'],
      ['Ordrar', '342'],
      ['Nöjdhet', '94 %'],
    ].slice(0, level(f.tier) === 1 ? 2 : 3);
    const gap = s * 0.6;
    const w = (a.w - gap * (kpis.length - 1)) / kpis.length;
    kpis.forEach(([label, value], i) => {
      const x = a.x + i * (w + gap);
      p.rect(x, a.y, w, a.h, 10, i === 0 ? f.color : p.palette.muted, i === 0 ? 0.2 : 1);
      p.text(label ?? '', x + s * 0.6, a.y + s * 1, s * 0.6, p.palette.inkRaised, { weight: 400 });
      p.text(value ?? '', x + s * 0.6, a.y + s * 2.3, s * 1.2, p.palette.ink, { weight: 700 });
      p.line(
        [0.7, 0.5, 0.6, 0.35, 0.2].map((v, j): [number, number] => [x + s * 0.6 + j * ((w - s * 1.2) / 4), a.y + a.h - s * 0.6 - v * (a.h - s * 3.6)]),
        f.color,
        3,
      );
    });
  },
  reports: (p, a, f) => {
    const s = fontFor(a);
    const rowH = s * 1.3;
    const rows = Math.max(1, Math.floor((a.h - s * 2) / rowH));
    p.rect(a.x, a.y, a.w, rowH, 6, p.palette.muted);
    for (let i = 1; i < rows; i++) {
      const y = a.y + i * rowH + rowH / 2;
      p.bar(a.x + 8, y - 4, a.w * 0.3, 8, p.palette.border);
      p.bar(a.x + a.w * 0.5, y - 4, a.w * 0.15, 8, p.palette.border);
      p.bar(a.x + a.w * 0.78, y - 4, a.w * 0.15, 8, f.color, 0.6);
    }
    p.rect(a.x + a.w - s * 5.5, a.y + a.h - s * 1.5, s * 5.5, s * 1.5, 8, p.palette.ink);
    p.text(level(f.tier) > 1 ? 'Excel + PDF' : 'Exportera', a.x + a.w - s * 2.75, a.y + a.h - s * 0.75, s * 0.62, '#ffffff', { align: 'center' });
  },
  integrations: (p, a, f) => {
    const s = fontFor(a);
    const cx = a.x + a.w / 2;
    const cy = a.y + a.h / 2;
    const names = ['ERP', 'CRM', 'Lager', 'Ekonomi'].slice(0, level(f.tier) + 1);
    const r = Math.min(a.w * 0.36, a.h * 0.4);
    names.forEach((name, i) => {
      const angle = (i / names.length) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(angle) * r * 1.2;
      const y = cy + Math.sin(angle) * r * 0.8;
      p.line(
        [
          [cx, cy],
          [x, y],
        ],
        f.color,
        3,
      );
      p.rect(x - s * 1.8, y - s * 0.7, s * 3.6, s * 1.4, 8, p.palette.muted);
      p.text(name, x, y, s * 0.6, p.palette.ink, { align: 'center' });
    });
    p.circle(cx, cy, s * 0.9, f.color);
  },
  api: (p, a, f) => {
    const s = fontFor(a) * 0.9;
    p.rect(a.x, a.y, a.w, a.h, 10, p.palette.ink);
    const lines = ['GET  /api/orders', '200  OK  · 42 ms', '{ "id": 1042,', '  "status": "paid" }'];
    lines.forEach((line, i) => {
      const y = a.y + s * 1.1 + i * s * 1.3;
      if (y > a.y + a.h - s * 0.5) return;
      p.text(line, a.x + s * 0.8, y, s * 0.75, i === 0 ? f.color : i === 1 ? p.palette.success : p.palette.paper, { mono: true, weight: 500 });
    });
  },
  automation: (p, a, f) => {
    const s = fontFor(a);
    const steps = ['Order', 'Faktura', 'Mejl', 'Lager'].slice(0, level(f.tier) + 1);
    const w = (a.w - (steps.length - 1) * s * 1.4) / steps.length;
    const y = a.y + a.h / 2;
    steps.forEach((step, i) => {
      const x = a.x + i * (w + s * 1.4);
      p.rect(x, y - s * 1.1, w, s * 2.2, 10, i === 0 ? f.color : p.palette.muted, i === 0 ? 0.3 : 1);
      p.text(step, x + w / 2, y, s * 0.6, p.palette.ink, { align: 'center' });
      if (i < steps.length - 1)
        p.line(
          [
            [x + w + 4, y],
            [x + w + s * 1.4 - 4, y],
          ],
          f.color,
          3,
        );
    });
  },
  ai: (p, a, f) => {
    const s = fontFor(a);
    p.rect(a.x + a.w * 0.35, a.y, a.w * 0.65, s * 1.6, s * 0.8, p.palette.muted);
    const top = a.y + s * 2.2;
    p.rect(a.x, top, a.w * 0.8, a.h - s * 2.2, 14, f.color, 0.22);
    p.text('✦ AI', a.x + s * 0.7, top + s * 0.9, s * 0.75, p.palette.ink);
    for (let i = 0; i < 2; i++) p.bar(a.x + s * 0.7, top + s * (1.9 + i * 0.9), a.w * (0.6 - i * 0.15), s * 0.4, f.color, 0.7);
  },
  audit: (p, a, f) => {
    const s = fontFor(a);
    const rows = Math.max(1, Math.min(5, Math.floor(a.h / (s * 1.3))));
    const h = a.h / rows;
    const times = ['09:41', '09:38', '09:12', '08:57', '08:30'];
    for (let i = 0; i < rows; i++) {
      const y = a.y + i * h + h / 2;
      p.circle(a.x + 6, y, 5, i === 0 ? f.color : p.palette.border);
      p.text(times[i] ?? '', a.x + s * 0.9, y, s * 0.6, p.palette.inkRaised, { mono: true, weight: 400 });
      p.bar(a.x + s * 4, y - 4, a.w * 0.5, 8, p.palette.border);
    }
  },
};

const genericWidget: Widget = (p, a, f) => {
  for (let i = 0; i < 3; i++) p.bar(a.x, a.y + i * 22, a.w * (0.8 - i * 0.2), 10, i === 0 ? f.color : p.palette.border);
};

/** A labelled card on the screen with the feature's widget inside. */
function drawTile(p: Painter, area: Area, feature: ScreenFeature, selected: boolean) {
  const header = Math.max(30, Math.min(46, area.h * 0.2));
  p.rect(area.x, area.y, area.w, area.h, 14, '#ffffff');
  p.outline(area.x, area.y, area.w, area.h, 14, selected ? p.palette.primary : p.palette.border, selected ? 6 : 2);
  p.rect(area.x + 14, area.y + header / 2 - 6, 12, 12, 3, feature.color);
  p.text(feature.label, area.x + 34, area.y + header / 2 + 1, header * 0.5, p.palette.ink);
  if (feature.tier !== 'bas') {
    const badge = feature.tier === 'pro' ? 'PRO' : 'ENTERPRISE';
    const size = header * 0.36;
    p.ctx.font = `700 ${size}px ${FONT}`;
    const w = p.ctx.measureText(badge).width + 14;
    p.rect(area.x + area.w - w - 12, area.y + header / 2 - size * 0.8, w, size * 1.6, 6, p.palette.marker);
    p.text(badge, area.x + area.w - w / 2 - 12, area.y + header / 2 + 1, size, p.palette.ink, { align: 'center', weight: 700 });
  }
  const pad = Math.max(12, Math.min(22, area.w * 0.05));
  const inner = { x: area.x + pad, y: area.y + header + 6, w: area.w - pad * 2, h: area.h - header - 6 - pad };
  if (inner.w > 20 && inner.h > 16) p.clip(inner, () => (widgets[feature.id] ?? genericWidget)(p, inner, feature));
}

/** Lays tiles out in a grid inside an area. */
function layoutTiles(area: Area, count: number, columns: number, gap: number): Area[] {
  if (count === 0) return [];
  const cols = Math.min(columns, count);
  const rows = Math.ceil(count / cols);
  const w = (area.w - gap * (cols - 1)) / cols;
  const h = (area.h - gap * (rows - 1)) / rows;
  return Array.from({ length: count }, (_, i) => ({
    x: area.x + (i % cols) * (w + gap),
    y: area.y + Math.floor(i / cols) * (h + gap),
    w,
    h,
  }));
}

function emptyHint(p: Painter, area: Area, text: string) {
  p.ctx.setLineDash([12, 10]);
  p.outline(area.x, area.y, area.w, area.h, 16, p.palette.border, 3);
  p.ctx.setLineDash([]);
  p.text(text, area.x + area.w / 2, area.y + area.h / 2, Math.min(30, area.w / 18), p.palette.inkRaised, { align: 'center', weight: 500 });
}

function drawTiles(p: Painter, areas: Area[], features: ScreenFeature[], selectedId: string | null): ScreenTile[] {
  return features.flatMap((feature, i) => {
    const area = areas[i];
    if (!area) return [];
    drawTile(p, area, feature, feature.id === selectedId);
    return [{ id: feature.id, ...area }];
  });
}

// --- Screens -----------------------------------------------------------------

function drawWebsite(p: Painter, features: ScreenFeature[], selectedId: string | null): ScreenTile[] {
  const { width, height } = SCREEN_SIZE.monitor;
  const has = (id: string) => features.some((f) => f.id === id);
  p.rect(0, 0, width, height, 0, p.palette.paper);
  let y = 0;

  if (has('cms')) {
    p.rect(0, 0, width, 40, 0, p.palette.ink);
    p.text('✎  Redigera sida', 24, 20, 18, p.palette.paper, { weight: 500 });
    p.text('Publicerad', width - 24, 20, 16, p.palette.marker, { align: 'right', weight: 500 });
    y = 40;
  }

  // Navigation
  p.rect(0, y, width, 84, 0, '#ffffff');
  p.circle(60, y + 42, 18, p.palette.primary);
  p.bar(88, y + 34, 120, 16, p.palette.ink);
  ['Tjänster', 'Om oss', 'Kontakt'].forEach((label, i) => p.text(label, 560 + i * 150, y + 42, 22, p.palette.ink, { weight: 500 }));
  let right = width - 40;
  p.rect(right - 150, y + 20, 150, 44, 10, p.palette.primary);
  p.text('Kontakta oss', right - 75, y + 42, 18, '#ffffff', { align: 'center' });
  right -= 170;
  if (has('shop')) {
    p.outline(right - 44, y + 24, 44, 36, 8, p.palette.ink, 3);
    p.circle(right - 2, y + 24, 12, p.palette.marker);
    p.text('2', right - 2, y + 25, 14, p.palette.ink, { align: 'center', weight: 700 });
    right -= 70;
  }
  if (has('i18n')) {
    p.rect(right - 100, y + 24, 100, 36, 18, p.palette.muted);
    p.text('SV · EN', right - 50, y + 42, 16, p.palette.ink, { align: 'center' });
  }
  y += 84;

  // Hero shrinks as the page fills up.
  const heroH = features.length === 0 ? 480 : features.length <= 3 ? 360 : features.length <= 6 ? 250 : 180;
  const scale = heroH / 360;
  p.rect(0, y, width, heroH, 0, '#ffffff');
  p.text('Välkommen till', 60, y + heroH * 0.3, 64 * scale, p.palette.ink, { weight: 700 });
  p.text('ditt nya projekt', 60, y + heroH * 0.3 + 70 * scale, 64 * scale, p.palette.primary, { weight: 700 });
  p.bar(60, y + heroH * 0.3 + 130 * scale, 420, 14 * scale, p.palette.border);
  p.rect(60, y + heroH * 0.3 + 165 * scale, 200 * scale + 40, 52 * scale, 10, p.palette.ink);
  const imageX = width * 0.56;
  p.rect(imageX, y + 24, width - imageX - 40, heroH - 48, 18, p.palette.secondary);
  p.circle(width - 160, y + heroH * 0.32, heroH * 0.1, p.palette.marker);
  p.ctx.fillStyle = p.palette.primary;
  p.ctx.beginPath();
  p.ctx.moveTo(imageX + 40, y + heroH - 24);
  p.ctx.lineTo(imageX + 260, y + heroH * 0.35);
  p.ctx.lineTo(imageX + 480, y + heroH - 24);
  p.ctx.fill();
  y += heroH;

  const main = { x: 40, y: y + 24, w: width - 80, h: height - y - 48 };
  if (features.length === 0) {
    emptyHint(p, main, 'Lägg till funktioner så fylls sidan');
    return [];
  }
  const columns = features.length <= 3 ? 3 : features.length <= 6 ? 3 : 4;
  return drawTiles(p, layoutTiles(main, features.length, columns, 20), features, selectedId);
}

function drawSystem(p: Painter, features: ScreenFeature[], selectedId: string | null): ScreenTile[] {
  const { width, height } = SCREEN_SIZE.monitor;
  p.rect(0, 0, width, height, 0, p.palette.paper);

  // Sidebar with one menu item per feature.
  p.rect(0, 0, 270, height, 0, p.palette.ink);
  p.rect(28, 30, 40, 40, 10, p.palette.marker);
  p.text('Plattform', 84, 50, 24, p.palette.paper, { weight: 700 });
  const items = features.length > 0 ? features : [];
  p.rect(16, 110, 238, 48, 10, p.palette.inkRaised);
  p.text('Översikt', 40, 134, 20, p.palette.paper, { weight: 500 });
  items.forEach((feature, i) => {
    const y = 172 + i * 56;
    if (feature.id === selectedId) p.rect(16, y, 238, 48, 10, p.palette.inkRaised);
    p.rect(40, y + 18, 12, 12, 3, feature.color);
    p.text(feature.label, 66, y + 25, 20, p.palette.paper, { weight: 500 });
  });

  // Top bar
  p.rect(270, 0, width - 270, 80, 0, '#ffffff');
  p.rect(300, 20, 420, 40, 20, p.palette.muted);
  p.text('Sök …', 324, 40, 18, p.palette.inkRaised, { weight: 400 });
  p.circle(width - 50, 40, 20, p.palette.primary);

  p.text('Översikt', 300, 125, 36, p.palette.ink, { weight: 700 });
  const main = { x: 300, y: 165, w: width - 330, h: height - 195 };
  if (features.length === 0) {
    emptyHint(p, main, 'Lägg till funktioner så byggs systemet upp');
    return [];
  }
  const columns = features.length <= 2 ? 2 : features.length <= 4 ? 2 : features.length <= 6 ? 3 : 4;
  return drawTiles(p, layoutTiles(main, features.length, columns, 20), features, selectedId);
}

function drawPhone(p: Painter, features: ScreenFeature[], selectedId: string | null): ScreenTile[] {
  const { width, height } = SCREEN_SIZE.phone;
  p.rect(0, 0, width, height, 0, p.palette.paper);
  p.text('9:41', 44, 36, 24, p.palette.ink, { weight: 700 });
  p.rect(width - 84, 26, 44, 20, 5, p.palette.ink);
  p.rect(width / 2 - 70, 18, 140, 36, 18, p.palette.ink);

  p.text('Min app', 36, 110, 44, p.palette.ink, { weight: 700 });
  if (features.some((f) => f.id === 'login')) p.circle(width - 64, 110, 28, p.palette.blocks.blue);

  const tabH = 110;
  p.rect(0, height - tabH, width, tabH, 0, '#ffffff');
  [0, 1, 2, 3].forEach((i) => p.rect(70 + i * 150, height - tabH + 30, 44, 36, 10, i === 0 ? p.palette.primary : p.palette.border));

  const main = { x: 28, y: 160, w: width - 56, h: height - 160 - tabH - 24 };
  if (features.length === 0) {
    emptyHint(p, main, 'Lägg till funktioner');
    return [];
  }
  const gap = 16;
  const tileH = Math.min(300, (main.h - gap * (features.length - 1)) / features.length);
  const areas = features.map((_, i) => ({ x: main.x, y: main.y + i * (tileH + gap), w: main.w, h: tileH }));
  return drawTiles(p, areas, features, selectedId);
}

/** Paints the device screen for a configuration and returns where each feature is. */
export function drawScreen(
  ctx: CanvasRenderingContext2D,
  type: ProjectTypeId,
  features: ScreenFeature[],
  selectedId: string | null,
  palette: ScenePalette,
): ScreenTile[] {
  const painter = new Painter(ctx, palette);
  if (type === 'app') return drawPhone(painter, features, selectedId);
  if (type === 'system') return drawSystem(painter, features, selectedId);
  return drawWebsite(painter, features, selectedId);
}
