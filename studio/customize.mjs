#!/usr/bin/env node
/*! T3 Theme Studio · Copyright (c) 2026 mako (https://github.com/mako-code) · SPDX-License-Identifier: MIT */
// Make any theme in this collection your own: recolour it, turn its glow, backdrop and motion up or down,
// change its corners, add CSS of your own. One file, no dependencies. The Studio's page runs this same
// code in the browser; in a terminal:
//
//   node studio/customize.mjs hanami --hue 40 --glow 0.2 --name "My Hanami"
//   node studio/customize.mjs --help
//
// Palette shifts preserve relative luminance. Explicit colour overrides, layers and custom CSS
// can change contrast, so check both appearances in the Studio.

export const REPO = 'mako-code/t3code-themes';
export const RAW = `https://raw.githubusercontent.com/${REPO}/main`;
export const CSS_LIMIT = 100_000; // THEME_CSS_MAX_LENGTH in T3 Code v0.1.16
/** T3 Code leaves out a theme whose name, or whose file name, is longer than this */
export const NAME_LIMIT = 48;
/** the longest of `names` that T3 Code shows; failing all, the last cut to fit */
const fitName = (...names) => names.find((n) => n.length <= NAME_LIMIT) ?? names.at(-1).slice(0, NAME_LIMIT).trim();
const unbrand = (n) => n.replace(/^[^·]+ · /, '');
/** how many theme files T3 Code reads from its themes folder (the first so many by name) */
export const THEME_FILES = 32;

/** every setting, with its range; `null` means "as the theme ships" */
export const OPTIONS = {
  hue: { kind: 'number', min: -180, max: 180, step: 1, default: 0, unit: '°', label: 'Hue shift', help: 'turn every colour round the colour wheel' },
  saturation: { kind: 'number', min: 0, max: 2, step: 0.05, default: 1, unit: '×', label: 'Saturation', help: '0 is greyscale, 1 as shipped, 2 twice as vivid' },
  accent: { kind: 'color', default: null, label: 'Accent', help: 'a new accent colour (its hue and vividness are used; brightness stays as designed)' },
  accent2: { kind: 'color', default: null, label: 'Second accent', help: 'a new second accent colour' },
  tint: { kind: 'color', default: null, label: 'Tint', help: 'the hue of the greys: canvas, surfaces, borders, text' },
  colors: { kind: 'string', default: null, label: 'Single colours', help: 'replace single colours exactly as given, per appearance: dark.canvas=#101014,light.text=#222222 (the roles: --roles)' },
  tokens: { kind: 'string', default: null, label: 'Individual roles', help: 'set only the named roles, e.g. dark.terminalForeground=#98efab,light.border=#30303045' },
  effects: { kind: 'string', default: null, label: 'Presets', help: 'a comma-separated mix of individual presets (see --effects-list) or none' },
  layers: { kind: 'string', default: null, label: 'Background layers', help: 'a JSON list of Studio fills, placements and blend modes' },
  glow: { kind: 'number', min: 0, max: 1, step: 0.05, default: null, unit: '', label: 'Glow', help: 'how strongly lit things glow: 0 none, 0.5 soft, 1 bright' },
  trail: { kind: 'number', min: 0, max: 1, step: 0.05, default: null, unit: '', label: 'Trail', help: 'the light that travels round the chat bar while the agent works: 0 off' },
  wash: { kind: 'number', min: 0, max: 30, step: 1, default: null, unit: '%', label: 'Accent wash', help: 'how much of the accent washes down from the top of the conversation: 0 none' },
  shadows: { kind: 'number', min: 0, max: 2, step: 0.05, default: 1, unit: '×', label: 'Shadows', help: 'how deep the shadows of cards, menus and buttons are: 0 flat' },
  lines: { kind: 'number', min: 0, max: 2.5, step: 0.05, default: 1, unit: '×', label: 'Hairlines', help: 'how strongly borders and dividers are drawn: 0 none' },
  backdrop: { kind: 'number', min: 0, max: 1.5, step: 0.05, default: 1, unit: '×', label: 'Backdrop strength', help: '0 hides the backdrop, 1 as shipped; above 1 it can get in the way of text' },
  speed: { kind: 'number', min: 0.25, max: 4, step: 0.05, default: 1, unit: '×', label: 'Backdrop speed', help: 'how fast the backdrop moves' },
  emblem: { kind: 'boolean', default: true, label: 'Emblem', help: 'the small animated picture above a new thread', off: 'leave out the small animated picture above a new thread' },
  motion: { kind: 'boolean', default: true, label: 'Motion', help: 'off holds everything still, as with the reduce-motion setting of your system', off: 'hold everything still, as with the reduce-motion setting of your system' },
  pace: { kind: 'number', min: 0.5, max: 2, step: 0.05, default: 1, unit: '×', label: 'Interface pace', help: 'how fast menus, messages and buttons move' },
  bounce: { kind: 'number', min: 0, max: 0.6, step: 0.05, default: null, unit: '', label: 'Spring', help: 'how far things overshoot when they move: 0 settles calmly, 0.6 bounces' },
  corners: { kind: 'number', min: 0, max: 2, step: 0.05, default: 1, unit: '×', label: 'Corners', help: '0 square, 1 as shipped, 2 twice as round' },
  cardCorners: { kind: 'number', min: 0, max: 32, step: 1, default: null, unit: 'px', label: 'Card corners', help: 'the corner radius of the chat bar, cards, menus and your messages' },
  controlCorners: { kind: 'number', min: 0, max: 24, step: 1, default: null, unit: 'px', label: 'Control corners', help: 'the corner radius of inputs, rows and code blocks' },
  buttonCorners: { kind: 'number', min: 0, max: 24, step: 1, default: null, unit: 'px', label: 'Button corners', help: 'the corner radius of buttons' },
  pills: { kind: 'boolean', default: false, label: 'Pill buttons', help: 'buttons with fully round ends' },
  glass: { kind: 'boolean', default: false, label: 'Frosted glass', help: 'the chat bar and the header blur what scrolls under them' },
  glaze: { kind: 'boolean', default: false, label: 'Glaze', help: 'a soft sheen on the chat bar, your messages and menus' },
  outline: { kind: 'boolean', default: false, label: 'Ink outline', help: 'an outline and a hard shadow on your messages' },
  font: { kind: 'font', default: null, label: 'Interface font', help: 'the font of the interface: system, serif, rounded, humanist, geometric, slab, mono, or the name of a font installed on your computer' },
  readingFont: { kind: 'font', default: null, label: 'Reading font', help: 'the font of the conversation: replies and your messages' },
  headingFont: { kind: 'font', default: null, label: 'Heading font', help: 'the font of headings in replies' },
  codeFont: { kind: 'font', mono: true, default: null, label: 'Code font', help: 'the font of code, diffs and keys' },
  textSize: { kind: 'number', min: 0.85, max: 1.4, step: 0.05, default: 1, unit: '×', label: 'Reading size', help: 'the size of running text in replies and your messages' },
  leading: { kind: 'number', min: 1.2, max: 2, step: 0.05, default: null, unit: '', label: 'Line spacing', help: 'the line height of the conversation' },
  tracking: { kind: 'number', min: -0.04, max: 0.12, step: 0.005, default: 0, unit: 'em', label: 'Letter spacing', help: 'spacing in replies and messages' },
  weight: { kind: 'number', min: 300, max: 800, step: 50, default: null, unit: '', label: 'Reading weight', help: 'font weight of the conversation' },
  codeSize: { kind: 'number', min: 10, max: 24, step: 1, default: null, unit: 'px', label: 'Code size', help: 'size of code in replies and code blocks' },
  ligatures: { kind: 'boolean', default: true, label: 'Code ligatures', help: 'allow the code font’s ligatures', off: 'disable ligatures in code' },
  messageWidth: { kind: 'number', min: 40, max: 100, step: 1, default: null, unit: '%', label: 'Message width', help: 'maximum width of your messages' },
  messagePad: { kind: 'number', min: 0, max: 32, step: 1, default: null, unit: 'px', label: 'Message padding', help: 'space around the text of your messages' },
  composerCorners: { kind: 'number', min: 0, max: 40, step: 1, default: null, unit: 'px', label: 'Composer corners', help: 'radius of the message composer' },
  rowCorners: { kind: 'number', min: 0, max: 20, step: 1, default: null, unit: 'px', label: 'Sidebar corners', help: 'corner radius of sidebar rows' },
  name: { kind: 'string', default: null, label: 'Name', help: `the name shown in T3 Code (at most ${48} characters)` },
  css: { kind: 'string', default: '', label: 'Your own CSS', help: 'added after the theme’s CSS' },
};
export const DEFAULTS = Object.fromEntries(Object.entries(OPTIONS).map(([k, o]) => [k, o.default]));

/** looks to start from */
export const PRESETS = {
  shipped: { label: 'As shipped', options: {} },
  quiet: { label: 'Quiet', options: { glow: 0.2, trail: 0, backdrop: 0.55, speed: 0.6, wash: 0 } },
  still: { label: 'Still', options: { motion: false, trail: 0 } },
  vivid: { label: 'Vivid', options: { saturation: 1.3, glow: 0.9, backdrop: 1.3 } },
  mono: { label: 'Mono', options: { saturation: 0 } },
  sharp: { label: 'Sharp', options: { corners: 0.3, bounce: 0 } },
  soft: { label: 'Soft', options: { corners: 1.6, pace: 0.8 } },
  flat: { label: 'Flat', options: { shadows: 0, glow: 0, lines: 1.5 } },
  glassy: { label: 'Glassy', options: { glass: true, glaze: true, shadows: 1.3 } },
  editorial: { label: 'Editorial', options: { readingFont: 'serif', headingFont: 'serif', textSize: 1.05, leading: 1.7 } },
  playful: { label: 'Playful', options: { bounce: 0.5, corners: 1.5, pills: true } },
  terminal: { label: 'Terminal', options: { font: 'mono', readingFont: 'mono', headingFont: 'mono', corners: 0, shadows: 0 } },
};

/** font stacks by name: only fonts that computers come with. Any other value is the name of a font installed on yours. */
export const FONTS = {
  system: '-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif',
  serif: '"Iowan Old Style",Charter,"Bitstream Charter",Georgia,ui-serif,serif',
  rounded: 'ui-rounded,"SF Pro Rounded","Hiragino Maru Gothic ProN",Quicksand,Nunito,system-ui,sans-serif',
  humanist: 'Seravek,"Gill Sans Nova",Ubuntu,Calibri,"DejaVu Sans",sans-serif',
  geometric: 'Avenir,"Avenir Next",Montserrat,Corbel,"URW Gothic",sans-serif',
  slab: 'Rockwell,"Rockwell Nova","Roboto Slab","DejaVu Serif",serif',
  mono: 'ui-monospace,"SF Mono",SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace',
};
const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-serif|ui-sans-serif|ui-monospace|ui-rounded|-apple-system|BlinkMacSystemFont)$/;
/** the CSS font stack of a font setting: a stack by name, or the fonts named, with `fallback` behind them */
export const fontStack = (value, fallback = 'system') => {
  const v = String(value).trim();
  if (FONTS[v.toLowerCase()]) return FONTS[v.toLowerCase()];
  const names = v.split(',').map((n) => n.replace(/["'`;:{}()<>\\\n\r]/g, '').trim().slice(0, 60)).filter(Boolean);
  if (!names.length) throw new Error(`not a font: ${value}`);
  return [...names.map((n) => (GENERIC.test(n) ? n : `"${n}"`)), FONTS[fallback]].join(',');
};

// ───────────────────────────── colour ─────────────────────────────
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const toLab = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromLab = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};
const lumOf = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0');

/** '#rgb', '#rrggbb', '#rrggbbaa' or 'rgb(r g b / a)' → [r, g, b] (0–255), or null */
export const parseColor = (s) => {
  if (typeof s !== 'string') return null;
  let m = s.trim().match(/^#([0-9a-f]{3,8})$/i);
  if (m) { const h = m[1]; if (h.length === 3 || h.length === 4) return [0, 1, 2].map((i) => parseInt(h[i] + h[i], 16)); if (h.length === 6 || h.length === 8) return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return null; }
  m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  return m ? [+m[1], +m[2], +m[3]] : null;
};
export const toHex = ([r, g, b]) => `#${hex2(r)}${hex2(g)}${hex2(b)}`;
/** relative luminance (WCAG) of [r, g, b] */
export const luminance = (rgb) => lumOf(rgb.map((v) => lin(v / 255)));
/** contrast ratio (WCAG) between two colours given as [r, g, b] */
export const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** lightness, chroma and hue (degrees) of [r, g, b], in OKLCH */
export const lch = (rgb) => { const [L, a, b] = toLab(rgb.map((v) => lin(v / 255))); return { L, C: Math.hypot(a, b), h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 }; };
const turn = (a, b) => ((a - b + 540) % 360) - 180; // signed difference between two hues

/** the colour with relative luminance y, chroma C and hue h (degrees); chroma gives way if sRGB cannot show it */
function withLuminance(y, C, h) {
  const cos = Math.cos((h * Math.PI) / 180), sin = Math.sin((h * Math.PI) / 180);
  for (let c = C; ; c = c < 0.003 ? 0 : c * 0.93) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 26; i++) { const mid = (lo + hi) / 2; if (lumOf(fromLab([mid, c * cos, c * sin])) < y) lo = mid; else hi = mid; }
    const out = fromLab([(lo + hi) / 2, c * cos, c * sin]);
    if (c === 0 || out.every((v) => v > -0.002 && v < 1.002)) return out.map((v) => Math.round(gam(Math.min(1, Math.max(0, v))) * 255));
  }
}

// ───────────────────────────── reading a theme ─────────────────────────────
const PICTURE = /url\("data:image\/svg\+xml,[^"]*"\)/g;
const SEMANTIC = /^(error|warning|update)/; // red, amber and green keep their meaning: they are never recoloured
// where a theme's accent lives by name: used when the accent is a grey, which has no hue to find it by
const ACCENT_ROLES = ['accent', 'focus', 'messageAction', 'messageActionHover', 'terminalCursor', 'accentSurface', 'accentSurfaceForeground'];
const NAMED = /(--sx-(?:accent|accent-ink|accent-fill|ring|glow|rim-c|tint|pc|accent-2)):([^;}]*)/g;
const UI_ANIMATIONS = new Set(['sx-dot', 'sx-arrive', 'sx-caret', 'sx-card-in', 'sx-rise', 'sx-flow', 'sx-hero-in']);
const UI_PICTURES = new Set(['--sx-rim', '--sx-wave']);
const num = (v, d = 3) => String(+(+v).toFixed(d));

/** the colour roles of both appearances: [[mode, roles], …] */
const palettes = (theme) => [[theme.appearance || 'dark', theme.colors || {}], ...Object.entries(theme.variants || {})];
const prop = (css, name) => [...css.matchAll(new RegExp(`${name}:(#[0-9a-fA-F]{3,8}|rgb\\([^)]*\\))`, 'g'))].map((m) => parseColor(m[1])).filter(Boolean);

/** what a theme ships with: the values the Studio shows before anything is changed */
export function describe(theme) {
  const css = theme.css || '';
  const one = (re) => { const m = css.match(re); return m ? +m[1] : null; };
  const accents = palettes(theme).map(([, c]) => parseColor(c.accent)).filter(Boolean);
  return {
    name: theme.name, appearance: theme.appearance || 'dark', modes: palettes(theme).map(([m]) => m),
    glow: one(/--sx-glow-k:([\d.]+)/), trail: one(/--sx-rim-o:([\d.]+)/), wash: one(/--sx-ambient:([\d.]+)%/),
    bounce: (() => { const m = css.match(/--sx-sp-pop:(linear\([^)]*\))/); return m ? +bounceOf(m[1]).toFixed(2) : null; })(),
    accent: accents[0] ? toHex(accents[0]) : null, accent2: prop(css, '--sx-accent-2')[0] ? toHex(prop(css, '--sx-accent-2')[0]) : null,
    canvas: parseColor(theme.canvas) ? toHex(parseColor(theme.canvas)) : null,
    corners: { card: one(/--sx-r-card:(\d+)px/), control: one(/--sx-r-md:(\d+)px/), button: one(/--sx-r-btn:(\d+)px/) },
    cssLength: css.length,
  };
}

// ───────────────────────────── the changes ─────────────────────────────
/**
 * A function (rgb, role) → rgb that applies the colour settings, or null when there are none. `role` is 'accent' or
 * 'accent2' for a colour that is the theme's accent by name ('accent?' for its glow, trail and particles, which
 * follow only when the theme has no coloured accent at all). Every colour comes out exactly as bright as it went
 * in, with one exception: a grey accent given a colour takes that colour's own brightness, but never less contrast
 * than the theme's secondary text has.
 */
function recolourer(theme, o) {
  const pick = (v) => { const c = parseColor(v); if (v && !c) throw new Error(`not a colour: ${v} (use #rrggbb)`); return c ? { ...lch(c), y: luminance(c) } : null; };
  const to = { accent: pick(o.accent), accent2: pick(o.accent2) }, tint = pick(o.tint);
  if (!o.hue && o.saturation === 1 && !to.accent && !to.accent2 && !tint) return null;
  const css = theme.css || '';
  const keep = new Set();
  // how dark a colour may be in the dark appearance and how light in the light one: as bright as the theme's own
  // secondary text, which the theme keeps readable on all of its surfaces and over its backdrop
  let floor = 0.45, ceiling = 0.06;
  for (const [mode, roles] of palettes(theme)) {
    for (const [k, v] of Object.entries(roles)) { const c = parseColor(v); if (c && SEMANTIC.test(k)) keep.add(c.join()); }
    const muted = parseColor(roles.textMuted);
    if (muted && mode === 'dark') floor = luminance(muted);
    if (muted && mode === 'light') ceiling = luminance(muted);
  }
  // the families a new accent replaces: colours close in hue to the theme's own accents
  const centres = {
    accent: [...palettes(theme).map(([, c]) => parseColor(c.accent)).filter(Boolean), ...prop(css, '--sx-accent')].map(lch).filter((c) => c.C >= 0.03),
    accent2: prop(css, '--sx-accent-2').map(lch).filter((c) => c.C >= 0.03),
  };
  const memo = new Map();
  return (rgb, role) => {
    const key = `${rgb.join()}${role || ''}`;
    if (keep.has(rgb.join())) return rgb;
    if (memo.has(key)) return memo.get(key);
    const was = lch(rgb);
    let { C, h } = was, y = luminance(rgb), best = null;
    if (C >= 0.03) for (const name of ['accent', 'accent2']) if (to[name]) for (const c of centres[name]) { const d = Math.abs(turn(h, c.h)); if (d <= 28 && (!best || d < best.d)) best = { d, c, to: to[name] }; }
    if (best) { h = best.to.h + turn(h, best.c.h); C *= Math.min(3, Math.max(0.2, best.to.C / best.c.C)); }
    else if (role && to[role.replace('?', '')] && C < 0.03 && (!role.endsWith('?') || !centres.accent.length)) { const t = to[role.replace('?', '')]; h = t.h; C = t.C; y = y > 0.4 ? Math.max(t.y, floor) : y < 0.12 ? Math.min(t.y, ceiling) : y; }
    else if (tint && C < 0.045) { h = tint.h; C = tint.C < 0.02 ? 0 : Math.min(0.04, tint.C * 0.2); }
    else { h += o.hue; C *= o.saturation; } // a colour you picked is taken as picked
    const out = Math.abs(C - was.C) < 1e-6 && Math.abs(turn(h, was.h)) < 1e-6 ? rgb : withLuminance(y, C, h);
    memo.set(key, out);
    return out;
  };
}

/** every colour written in `text` passed through `f`; pictures keep their encoding */
function mapColours(text, f, role, pictures = true) {
  const hex = (h, r) => { const c = parseColor(`#${h}`); const out = f(c, r); return out === c ? null : toHex(out).slice(1) + (h.length === 4 ? h[3] + h[3] : h.length === 8 ? h.slice(6) : ''); };
  const colours = (s, r) => s
    .replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g, (m, h) => { const out = hex(h, r); return out ? `#${out}` : m; })
    .replace(/rgb\((\d+) (\d+) (\d+)/g, (m, x, y, z) => { const c = [+x, +y, +z], out = f(c, r); return out === c ? m : `rgb(${out.join(' ')}`; });
  // declarations that hold the accent by name are told so
  const plain = (s) => { let out = '', at = 0; for (const m of s.matchAll(NAMED)) { out += `${colours(s.slice(at, m.index), role)}${m[1]}:${colours(m[2], m[1] === '--sx-accent-2' ? 'accent2' : /-(glow|rim-c|tint|pc)$/.test(m[1]) ? 'accent?' : 'accent')}`; at = m.index + m[0].length; } return out + colours(s.slice(at), role); };
  const picture = (s) => s.replace(/(url\(|href=')?%23([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g, (m, ref, h) => { if (ref) return m; const out = hex(h); return out ? `%23${out}` : m; });
  let out = '', at = 0;
  for (const m of text.matchAll(PICTURE)) { out += plain(text.slice(at, m.index)) + (pictures ? picture(m[0]) : m[0]); at = m.index + m[0].length; }
  const mapped = out + plain(text.slice(at));
  // Keep the editable inks aligned with the SVG and CSS after a palette swap.
  if (!mapped.includes('/* Studio mix ')) return mapped;
  return mapped.replace(/\/\* Studio mix ([\w,:-]+) \*\//g, (_, recipe) => {
    const picks = readEffects(recipe);
    for (const pick of picks) {
      for (const key of ['one', 'two']) if (pick[key]) pick[key] = hex(pick[key]) || pick[key];
    }
    return '/* Studio mix ' + writeEffects(picks) + ' */';
  });
}

const scaleTimes = (s, k) => s.replace(/(\d*\.?\d+)(ms|s)\b/g, (m, n, u) => `${num(n / k)}${u}`);

/** the backdrop's speed: its CSS animations and the animations inside its pictures */
function respeed(css, k) {
  css = css.replace(/animation:([^;}]+)/g, (m, v) => { const name = (v.match(/sx-[a-z0-9-]+/) || [''])[0]; return !name || UI_ANIMATIONS.has(name) ? m : `animation:${scaleTimes(v, k)}`; });
  return css.replace(/(?:(--sx-[a-z0-9-]+):)?url\("data:image\/svg\+xml,[^"]*"\)/g, (m, name) => (UI_PICTURES.has(name) ? m : m.replace(/\b(dur|begin)='([^']*)'/g, (x, a, v) => `${a}='${scaleTimes(v, k)}'`)));
}

/** the backdrop's strength: the pictures and translucent colours of the two scene blocks, and the accent wash */
function restrength(css, k) {
  const alpha = (s) => s.replace(/(rgb\(\d+ \d+ \d+ \/ )([\d.]+)\)/g, (m, a, v) => `${a}${num(Math.min(1, v * k))})`);
  const picture = (s) => {
    if (k === 0) return 'none';
    // Responsive drawings can have encoded percentages (width='100%25') before the closing tag.
    const root = s.match(/%3Csvg\b.*?%3E/);
    if (!root) return s;
    const has = root[0].match(/ opacity='([\d.]+)'/);
    if (k <= 1 || has) { const was = has ? +has[1] : 1, now = Math.min(1, was * k); return s.replace(root[0], has ? root[0].replace(has[0], now >= 1 ? '' : ` opacity='${num(now)}'`) : root[0].replace('%3Csvg', `%3Csvg opacity='${num(now)}'`)); }
    return s.replace(/\b((?:fill-|stroke-|stop-)?opacity)='([\d.]+)'/g, (m, a, v) => `${a}='${num(Math.min(1, v * k))}'`);
  };
  css = css.replace(/((?:\.dark|:root:not\(\.dark\))\{--sx-canvas:[^;]+;)([^}]*)\}/g, (m, head, body) => `${head}${body.split(/;(?=--sx-)/).map((d) => {
    if (d.startsWith('--sx-hero:')) return d;
    const i = d.indexOf(':'), v = d.slice(i + 1);
    return d.slice(0, i + 1) + (v.startsWith('url("data:image/svg+xml,') ? picture(v) : alpha(v));
  }).join(';')}}`);
  return css.replace(/--sx-ambient:([\d.]+)%/g, (m, v) => `--sx-ambient:${num(Math.min(40, v * k), 2)}%`);
}

// ───────────────────────────── shadows, lines, springs, single colours ─────────────────────────────
const layers = (v) => v.split(/,(?![^(]*\))/);
/** every colour in `v` with its alpha times k; an opaque colour only gains an alpha when it is weakened */
const fade = (v, k) => v
  .replace(/rgb\((\d+ \d+ \d+)(?: \/ ([\d.]+))?\)/g, (m, rgb, a = 1) => { const n = Math.min(1, a * k); return n >= 1 ? `rgb(${rgb})` : `rgb(${rgb} / ${num(n)})`; })
  .replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g, (m, h) => {
    if (h.length < 6) h = [...h].map((c) => c + c).join('');
    const n = Math.min(1, (h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1) * k);
    return `#${h.slice(0, 6)}${n >= 1 ? '' : hex2(n * 255)}`;
  });
const RING = /^(inset )?0 0 0 \S+ /; // a line drawn as a shadow: no offset, no blur

/** the shadows (times k) and the drawn lines (times l) of the theme's surfaces; the lit top edges stay */
function reshade(css, k, l) {
  css = css.replace(/(--sx-(?:card|pop|seg|pill|btn|edge):)([^;}]+)/g, (m, name, v) => name + layers(v).map((x) => { const t = x.trim(); return t === 'none' || t.endsWith('transparent') ? x : fade(x, RING.test(t) ? l : t.startsWith('inset ') ? 1 : k); }).join(','));
  return l === 1 ? css : css.replace(/(--sx-line(?:-3)?:)([^;}]+)/g, (m, name, v) => name + fade(v, l));
}

/** a spring that overshoots by `bounce` (0 none), as a CSS linear() curve, and how long it takes to settle in periods */
function spring(bounce) {
  const z = 1 - bounce, w = 2 * Math.PI, wd = w * Math.sqrt(Math.max(0, 1 - z * z));
  const at = (t) => 1 - Math.exp(-z * w * t) * (wd > 1e-6 ? Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t) : 1 + w * t);
  let end = 4;
  while (end > 0.3 && Math.abs(at(end) - 1) < 0.002) end -= 0.01;
  const n = 36, points = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? '0' : i === n ? '1' : num(at((end * i) / n))));
  return [`linear(${points.join(',')})`, end];
}
/** how far a linear() spring curve overshoots, as a bounce */
function bounceOf(curve) {
  const over = Math.max(...curve.slice(7, -1).split(',').map((x) => parseFloat(x))) - 1;
  return over > 0.002 ? 1 + Math.log(over) / Math.hypot(Math.PI, Math.log(over)) : 0;
}
/** every spring of the theme with a new bounce; each keeps its pace */
function respring(css, bounce) {
  const [curve, end] = spring(bounce), ratios = {};
  return css.replace(/(--sx-sp-([a-z]+):)(linear\([^)]*\)|var\(--sx-sp-([a-z]+)\));(--sx-sp-\2-dur:)(\d+)ms/g, (m, a, name, v, alias, b, ms) => {
    const ratio = (ratios[name] = alias ? ratios[alias] ?? 1 : end / spring(bounceOf(v))[1]);
    return `${a}${alias ? v : curve};${b}${Math.round(ms * ratio)}ms`;
  });
}

/** the colour roles a single colour can be given to: every role of the theme file */
export const roles = (theme) => Object.fromEntries(palettes(theme).map(([mode, c]) => [mode, c]));
/**
 * Single colours replaced exactly as given: "dark.canvas=#101014,light.text=#222222" (no appearance: both). The
 * role takes the colour, and so does everything else of that appearance that had the role's colour: the other
 * roles, the theme's own surfaces, its backdrop. A colour's translucency stays as it was. This is the one
 * setting that can cost readability: the colour is taken as given.
 */
function repaint(out, css, list) {
  const main = out.appearance || 'dark', sets = {};
  for (const item of String(list).split(/[,;\s]+/).filter(Boolean)) {
    const m = item.match(/^(?:(dark|light)\.)?([A-Za-z0-9]+)=(.+)$/);
    if (!m) throw new Error(`not a colour setting: ${item} (write dark.canvas=#101014)`);
    const to = parseColor(m[3]);
    if (!to) throw new Error(`not a colour: ${m[3]} (use #rrggbb)`);
    for (const mode of m[1] ? [m[1]] : palettes(out).map(([x]) => x)) {
      const of = mode === main ? out.colors : out.variants?.[mode], was = parseColor(of?.[m[2]]);
      if (!of) throw new Error(`the theme has no ${mode} appearance`);
      if (!was) throw new Error(`no colour role named ${m[2]} (see: --roles)`);
      const set = (sets[mode] ||= { map: new Map(), given: {} });
      set.map.set(was.join(), to);
      set.given[m[2]] = to;
    }
  }
  for (const [mode, { map, given }] of Object.entries(sets)) {
    const f = (c) => map.get(c.join()) || c, of = mode === main ? out.colors : out.variants[mode];
    for (const [k, v] of Object.entries(of)) if (typeof v === 'string') of[k] = mapColours(v, given[k] ? () => given[k] : f);
    if (mode === main) for (const k of ['canvas', 'accent']) if (out[k]) out[k] = mapColours(out[k], given[k] ? () => given[k] : f);
    const head = mode === 'dark' ? '.dark' : ':root:not(.dark)';
    css = css.replace(/(\.dark|:root:not\(\.dark\))(?![\w-])([^{}]*)\{([^}]*)\}/g, (m, sel, more, body) => (sel === head ? `${sel}${more}{${mapColours(body, f)}}` : m));
  }
  return css;
}

/** the CSS of the settings that add to a theme and change nothing in it: fonts, text, surface styles */
function additions(o, css) {
  const add = [], vars = [];
  if (o.font) vars.push(`--font-sans:${fontStack(o.font)}`);
  if (o.codeFont) vars.push(`--font-mono:${fontStack(o.codeFont, 'mono')}`);
  if (vars.length) add.push(`:root{${vars.join(';')}}`);
  const text = [];
  if (o.readingFont) text.push(`font-family:${fontStack(o.readingFont)}!important`);
  if (o.textSize !== 1) text.push(`font-size:${num(o.textSize)}em`);
  if (o.leading !== null) text.push(`line-height:${num(o.leading)}`);
  if (o.tracking) text.push(`letter-spacing:${o.tracking}em`);
  if (o.weight !== null) text.push(`font-weight:${o.weight}`);
  if (o.codeSize !== null) add.push(`pre,pre code,.chat-markdown code{font-size:${o.codeSize}px!important}`);
  if (!o.ligatures) add.push('pre,code{font-variant-ligatures:none!important}');
  if (o.messageWidth !== null) add.push(`[data-user-message-bubble]{max-width:${o.messageWidth}%!important}`);
  if (o.messagePad !== null) add.push(`[data-user-message-bubble]{padding:${o.messagePad}px!important}`);
  if (o.composerCorners !== null) add.push(`[data-slot="composer-host"],[data-slot="composer-shell"]{border-radius:${o.composerCorners}px!important}`);
  if (o.rowCorners !== null) add.push(`[data-sidebar-row]{border-radius:${o.rowCorners}px!important}`);
  if (text.length) add.push(`.chat-markdown,[data-user-message-bubble]{${text.join(';')}}`);
  if (o.headingFont) add.push(`.chat-markdown :is(h1,h2,h3,h4),h1:has([data-draft-project-trigger]){font-family:${fontStack(o.headingFont)}!important}`);
  if (o.pills) add.push(':root:root{--control-radius:999px}[data-slot="button"],[data-slot="select-trigger"]{border-radius:999px!important}');
  if (o.glass) add.push(':is([data-slot="composer-host"],[data-chat-header]){-webkit-backdrop-filter:blur(22px) saturate(1.7);backdrop-filter:blur(22px) saturate(1.7)}[data-slot="composer-host"]{background-color:color-mix(in srgb,var(--sx-card-bg) 80%,transparent)!important}');
  if (o.glaze && !css.includes('--sx-glaze')) add.push(':root:not(.dark){--sx-glaze:linear-gradient(180deg,rgb(255 255 255 / .7),rgb(255 255 255 / 0) 46%)}.dark{--sx-glaze:linear-gradient(180deg,rgb(255 255 255 / .06),rgb(255 255 255 / 0) 46%)}[data-slot="composer-host"],[data-user-message-bubble],[data-slot="popover-popup"],[data-slot="menu-popup"],[data-slot="dialog-popup"],[data-slot="command-dialog-popup"]{background-image:var(--sx-glaze)!important}');
  if (o.outline) add.push('[data-user-message-bubble]{box-shadow:0 0 0 1.5px var(--sx-fg),3px 3px 0 var(--sx-fg)!important}');
  return add.join('\n');
}

const stripComments = (css) => css.replace(/\/\*(?! Studio mix | End mix )[\s\S]*?\*\/\n?/g, '');
/** `f` applied to the CSS between the pictures */
const outside = (css, f) => { let out = '', at = 0; for (const m of css.matchAll(PICTURE)) { out += f(css.slice(at, m.index)) + m[0]; at = m.index + m[0].length; } return out + f(css.slice(at)); };

// Exact role overrides are intentionally independent of palette recolouring. A terminal
// can share a colour with the editor initially and still be edited on its own.
function overrideRoles(theme, input) {
  const available = roles(theme), overrides = {dark: [], light: []};
  const vars = {canvas:'canvas',text:'fg',textMuted:'fg-2',accent:'accent',accentForeground:'accent-fg',
    sidebar:'side-base',sidebarRowSelected:'selected',border:'line',focus:'ring',surfaceRaised:'raised',toolbar:'bar'};
  for (const edit of input.split(/[,;\s]+/).filter(Boolean)) {
    const [, mode, key, value] = /^(dark|light)\.([A-Za-z0-9]+)=(#[\da-f]{6}(?:[\da-f]{2})?)$/i.exec(edit) || [];
    if (!available[mode] || !Object.hasOwn(available[mode], key)) throw new Error(`Invalid role override ${edit}. Use dark.canvas=#101014`);
    available[mode][key] = value;
    if (vars[key]) overrides[mode].push(`--sx-${vars[key]}:${value}`);
    if (mode === theme.appearance && (key === 'canvas' || key === 'accent')) theme[key] = value;
  }
  return Object.entries(overrides).map(([m, vars]) => vars.length ? `${m === 'dark' ? '.dark' : ':root:not(.dark)'}{${vars.join(';')}}` : '').join('');
}

export const TARGET_VIEWS={
 working:{
 'Sidebar container':'[data-slot="sidebar"]','Sidebar':'[data-slot="sidebar-inner"]','Thread':'[data-thread-item]','Thread card':'[data-sidebar-row]','Selected thread':'[data-sidebar-row][aria-current="page"]','Project monogram':'[data-slot="project-monogram"]','Header':'[data-chat-header]','Conversation':'[data-workspace-area="conversation"]','Timeline':'.messages-timeline-scroll','Timeline row':'[data-timeline-row-kind]','Your turn':'[data-message-role="user"]','Messages':'[data-user-message-bubble]','Assistant turn':'[data-message-role="assistant"]','Markdown':'.chat-markdown','Headings':'.chat-markdown :is(h1,h2,h3)','Streaming reply':'.chat-markdown[data-streaming]'
 },
 draft:{
 'New thread title':'h1:has([data-draft-project-trigger])','Project picker':'[data-draft-project-trigger]','Composer form':':is([data-chat-composer-form], [data-slot="composer-shell"])','Composer':'[data-slot="composer-host"]','Composer text':'.composer-tiptap','Send button':'[data-slot="composer-host"] button[type="submit"]','Model picker':'[data-chat-provider-model-picker]','Permissions':'[data-composer-permissions-trigger]'
 },
 program:{
 'Details card':'[data-thread-details-card]','Code block':'.chat-markdown-codeblock','Source code':':is(.chat-markdown pre,.chat-markdown-codeblock)','Inline code':'.chat-markdown :not(pre) > code','Terminal':'[data-thread-terminal-drawer]'
 },
 controls:{
 'Settings':'[data-settings-page-scroll]','Button':'[data-slot="button"]','Input':'[data-slot="input"]','Switch':'[data-slot="switch"]','Select':'[data-slot="select-trigger"]','Dialog':'[data-slot="dialog-popup"]','Popover':'[data-slot="popover-popup"]','Menu':'[data-slot="menu-popup"]','Tooltip':'[data-slot="tooltip-popup"]','Scrollbar':'[data-slot="scroll-area-scrollbar"]','Scrollbar thumb':'[data-slot="scroll-area-thumb"]'
 }
}
export const TARGETS = Object.assign({}, ...Object.values(TARGET_VIEWS));
export const FILLS = ['Aurora', 'Gradient', 'Spotlight', 'Sweep', 'Grid', 'Dots', 'Stripes', 'Image'];
export const BLENDS = ['normal', 'screen', 'multiply', 'soft-light', 'overlay', 'color', 'difference', 'luminosity'];
export function parseLayers(input) {
  const list = JSON.parse(input || '[]');
  if (!Array.isArray(list)) throw new Error('Expected a list of background layers.');
  return list.map((l) => {
    if (!l || !FILLS.includes(l.kind) || typeof l.target !== 'string' || !Object.hasOwn(TARGETS, l.target) || !BLENDS.includes(l.blend) ||
        !['both', 'light', 'dark'].includes(l.mode) || ![l.a, l.b].every(v => typeof v === 'string' && /^#[\da-f]{6}$/i.test(v)) ||
        ![l.x,l.y,l.opacity].every(v => Number.isInteger(v) && v >= 0 && v <= 100) ||
        !Number.isInteger(l.size) || l.size < 2 || l.size > 300 || !Number.isInteger(l.angle) || l.angle < 0 || l.angle > 360 ||
        (l.kind === 'Image' && (typeof l.src !== 'string' || !/^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(l.src)))) {
      throw new Error('Invalid background layer. Check the fill, colours and placement.');
    }
    return l;
  });
}

// Fills compile to CSS backgrounds, ordered front to back. Alpha lives in the
// gradient stops so neither the text nor controls inherit layer opacity.
export function layerFill(l) {
  const pct = l.opacity / 100, a = l.a + hex2(Math.round(255*pct)), b = l.b + hex2(Math.round(255*pct));
  const size = l.size + 'px', pos = `${l.x}% ${l.y}%`, angle = l.angle + 'deg';
  switch (l.kind) {
    case 'Gradient': return `linear-gradient(${angle},${a},${b})`;
    case 'Spotlight': return `radial-gradient(ellipse ${l.size}% ${l.size}% at ${pos},${a},${b} 45%,transparent)`;
    case 'Aurora': return `radial-gradient(ellipse ${l.size}% ${l.size}% at ${pos},${a},transparent),radial-gradient(ellipse ${l.size}% ${l.size}% at ${100-l.x}% ${100-l.y}%,${b},transparent)`;
    case 'Sweep': return `conic-gradient(from ${angle} at ${pos},${a},${b},${a})`;
    case 'Stripes': return `repeating-linear-gradient(${angle},${a} 0 ${l.size/2}px,${b} ${l.size/2}px ${size})`;
    case 'Dots': return `radial-gradient(${a} 1px,transparent 1.4px) ${pos}/${size} ${size}`;
    case 'Grid': return `linear-gradient(${a} 1px,transparent 1px) ${pos}/${size} ${size},linear-gradient(90deg,${b} 1px,transparent 1px) ${pos}/${size} ${size}`;
    case 'Image': {
      const shade = `color-mix(in srgb,var(--sx-canvas,var(--background,transparent)) ${100-l.opacity}%,transparent)`;
      return `linear-gradient(${shade},${shade}),url("${l.src}") ${pos}/${l.size === 100 ? 'cover' : l.size+'% auto'} no-repeat`;
    }
  }
}
function layersCSS(input) {
  const list = parseLayers(input).filter(l => !l.hidden);
  let css = '';
  for (const [target, selector] of Object.entries(TARGETS)) {
    const group = list.filter(l => l.target === target);
    if (!group.length) continue;
    const rule = (items) => {
      if (!items.length) return '';
      const blends = items.flatMap(l => ['Grid','Aurora','Image'].includes(l.kind) ? [l.blend,l.blend] : [l.blend]);
      return `${selector}{background:${items.map(layerFill).join(',')}!important;background-color:${target==='Conversation'?'var(--sx-canvas,var(--background,transparent))':'var(--background,var(--sx-canvas,transparent))'}!important;background-blend-mode:${blends.join(',')}!important}`;
    };
    if (group.every(l => l.mode === 'both')) css += rule(group);
    else for (const m of ['dark','light']) {
      const r = rule(group.filter(l => l.mode === 'both' || l.mode === m));
      if (r) css += (m === 'dark' ? '.dark ' : ':root:not(.dark) ') + r;
    }
  }
  return css;
}


// Individual presets. A mix is a short list of named effects, with one choice
// per component. The same renderer supplies Studio samples, preview and JSON.
export const EFFECT_SLOTS = {
  inlay: ['Inside the box','Composer','draft'], rim: ['Edge lights','Composer','draft'],
  halo: ['Outer glow','Composer','draft'], companion: ['Companions','Composer','draft'],
  box: ['Box motion','Composer','draft'], send: ['Send button','Composer','draft'],
  field: ['Landscapes','Backgrounds','draft'], weather: ['Atmosphere','Backgrounds','draft'],
  message: ['Your messages','Motion','resting'], reply: ['Replies','Motion','working'],
  caret: ['Streaming cursor','Motion','working'], title: ['New thread','Motion','draft'],
  row: ['Sidebar hover','Motion','working'], pop: ['Menus','Motion','controls'],
  type: ['Typography','Finishes','resting'], code: ['Code blocks','Finishes','program'],
  print: ['Message paper','Finishes','resting'], glass: ['Surfaces','Finishes','controls'],
};
export const EFFECTS = [];
const effectsById = new Map();
const addEffect = (slot, label, art, ink = '', tags = '') => {
  const id = slot + '-' + label.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const entry = { id, slot, label, tags, ink: ink.split(' ').filter(Boolean).map(v => '#'+v), art };
  if (effectsById.has(id)) throw Error('Duplicate effect '+id);
  EFFECTS.push(entry); effectsById.set(id,entry);
};
export function readEffects(text = '') {
  if (text === 'none') return [];
  const slots = new Set();
  return String(text || '').split(',').filter(Boolean).map(item => {
    const [id,rate='100',amount='100',one='',two='',trigger='all',...rest] = item.split(':');
    const entry = effectsById.get(id);
    if (!entry || rest.length || !Number.isInteger(+rate) || +rate < 20 || +rate > 300 ||
      !Number.isInteger(+amount) || +amount < 5 || +amount > 180 ||
      ![one,two].every(v => !v || /^[0-9a-f]{6}$/i.test(v)) ||
      !['all','focus','working'].includes(trigger)) throw new Error('Invalid preset: '+id);
    if (slots.has(entry.slot)) throw new Error('Choose one preset for '+EFFECT_SLOTS[entry.slot][0]);
    slots.add(entry.slot);
    return { id, slot:entry.slot, rate:+rate, amount:+amount, one, two, trigger };
  });
}
export function writeEffects(mix) {
  return mix.map(({id, rate=100, amount=100, one='', two='', trigger='all'}) =>
    rate===100 && amount===100 && !one && !two && trigger==='all' ? id :
    [id,rate,amount,one,two,trigger].join(':')).join(',');
}

const series = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const fxRand = i => { const x = Math.sin(i*42.1+76.5)*9781.9; return x-Math.floor(x); };
const fxPath = (d,c,a=1) => `<path d="${d}" fill="${c}" opacity="${a}"/>`;
const fxStroke = (d,c,w=1,a=1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`;
const fxDot = (x,y,r,c,a=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}"/>`;
const fxGroup = (x,y,inside,attrs='') => `<g transform="translate(${x} ${y}) ${attrs}">${inside}</g>`;
const fxRect = (x,y,w,h,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
function fxImage(body,box='0 0 320 128',opacity=1,repeat=false) {
  const canvas=repeat?'0 0 640 128':box;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${canvas}" preserveAspectRatio="none"><g id="a" opacity="${opacity}">${body}</g>${repeat?'<use href="#a" x="320"/>':''}</svg>`;
  return 'url("data:image/svg+xml,'+svg.replaceAll('"',"'").replaceAll('%','%25').replaceAll('#','%23').replaceAll('<','%3C').replaceAll('>','%3E')+'")';
}
// Tile edges share endpoints. Each panorama moves by exactly one period.
function panorama(style,a,b,n) {
  const path=fxPath,line=fxStroke,dot=fxDot,rect=fxRect,r=fxRand;
  const defs=`<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="h"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient></defs>`;
  const sun=(x,y,radius)=>dot(x,y,radius*2,'url(#h)')+dot(x,y,radius,a);
  const stars=series(14,i=>dot(Math.round(312*r(i))+4,5+Math.round(r(i+22)*68),i%4?1:2,a));
  const wave=(y,q,h)=>`M0 ${y}q${q} ${h} ${2*q} 0`+'t'+Array(160/q-1).fill(2*q+' 0').join(' ');
  const tide=(y,q,h,c,op)=>path(wave(y,q,h)+'V128H0Z',c,op);
  const peaks='M0 94L52 28 76 61 108 42 150 98 225 25 245 51 264 40 320 94V128H0Z';
  const trees=series(17,i=>fxGroup(10+i*18,104-Math.round(27*r(i)),path('M0 0L-6 15H-3L-10 29H-6L-13 43H-2V56H2V43H13L6 29H10L3 15H6Z',i%3?a:b)));
  let s='';
  switch(style){
    case 'peaks': s=sun(151,57,27)+path(peaks,'url(#g)')+path('M28 58L52 28 76 61 57 47 53 53 48 45ZM197 52L225 25 245 51 227 42 215 54 217 42Z',a)+tide(107,80,28,b,.85);break;
    case 'pines': s=stars+sun(207,45,21)+tide(69,80,49,b,.8)+trees+path('M0 116H320V128H0Z',b);break;
    case 'mesa': s=sun(80,60,37)+path('M0 110L35 98 48 76 53 40H89L93 77 103 83 145 94 197 79 208 51H216L218 26H241L246 79 265 98 320 110V128H0Z','url(#g)')+tide(111,80,22,b,1);break;
    case 'dunes': s=sun(245,44,28)+tide(65,80,-53,a,.6)+tide(84,80,44,b,.9)+tide(107,40,-23,a,.5);break;
    case 'lake': s=stars+sun(190,42,26)+path(peaks,b,.67)+path('M0 81H320V128H0Z',b)+series(6,i=>line(`M${147+i*4+(i%2)*14} ${84+i*7}h${81-i*9}`,a,3));break;
    case 'city': case 'roofs': case 'arcade': {
      const blocks=style==='arcade'?16:10,w=320/blocks;
      s=stars+sun(243,39,23)+series(blocks,i=>{
        const y=30+Math.round(r(i+n)*60);
        return fxGroup(i*w,y,rect(0,0,w-2,108,b)+(style==='roofs'?path(`M-2 0L${w/2} -16 ${w} 0Z`,a):rect(4,-9,6,9,b))+
          line('M4 10h6m4 0h3m-12 9h5m5 7h3m-14 6h9',a,4,.9));
      });break;
    }
    case 'cloud': s=sun(145,53,33)+series(8,i=>fxGroup(i*40,24+Math.round(r(i)*80),path('M-28 0q1 -13 14 -11c4 -22 31 -21 34 -4q14 -1 16 15Z',i%2?a:b,.85)));break;
    case 'coast': s=sun(227,54,30)+path('M55 92L58 35H70L75 92M52 32L64 18 76 32Z',b)+rect(58,33,12,8,a)+path('M70 37L220 10V54Z',a,.28)+tide(93,40,-23,a,.8)+tide(109,40,28,b,1);break;
    case 'waves':s=series(8,i=>tide(16+i*15,40,i%2?-21:24,i%2?b:a,.62));break;
    case 'sails':s=sun(135,51,33)+series(3,i=>fxGroup(i*103+39,i===1?101:83,path('M-24 0H25L17 9H-15ZM-2 -5H-24L-2 -54Z',b)+path('M2 -5V-42L19 -5Z',a)))+tide(101,20,10,b,.83);break;
    case 'eclipse': s=stars+sun(156,65,56)+dot(165,61,51,b)+line('M44 86Q146 125 267 37',a,2);break;
    case 'orbit':s=stars+dot(160,63,38,'url(#g)')+series(5,i=>`<ellipse cx="160" cy="63" rx="${55+i*21}" ry="${12+i*4}" stroke="${a}" stroke-width="2" fill="none" transform="rotate(-16 160 63)"/>`);break;
    case 'bloom':s=series(18,i=>fxGroup(160,65,`<ellipse cy="-44" rx="13" ry="43" fill="${i%2?b:a}" opacity=".72"/>`,`rotate(${20*i})`))+dot(160,65,27,'url(#h)');break;
    case 'traces':s=series(10,i=>line(`M0 ${12+i*11}H${40+i*6}l34 -10H186l28 22H${250+i*4}l21 -12H320`,i%2?a:b,1.8)+dot(186,2+i*11,2.9,b));break;
    case 'spectrum':s=series(40,i=>{const h=Math.round(76*r(i))+12;return line(`M${4+8*i} ${64-h/2}v${h}`,i%4?a:b,5)});break;
    case 'tunnel':s=series(14,i=>`<ellipse cx="160" cy="64" rx="${18+i*11}" ry="${6+i*5}" fill="none" stroke="${i%3?b:a}" stroke-width="${1+i*.25}"/>`);break;
    case 'silk':s=series(16,i=>line(`M0 ${i*6+19}C98 ${i*13-116} 171 ${208-i*4} 320 ${i*6+19}`,i%4?b:a,3.8,.82));break;
    case 'terrain':s=series(16,i=>line(wave(i*8,40,Math.round(45*Math.cos(i*.38))),i%3?a:b,2));break;
    case 'fans':s=series(8,i=>fxGroup(i*40+20,0,path('M-19 0H19L-19 128H19Z',i%2?a:b,.75)));break;
    case 'rays':s=series(21,i=>path(`M160 112L${i*16-60} 0h10Z`,i%3?b:a));break;
    case 'arches':s=series(9,i=>line(`M${10+i*8} 128V96a${78-i*8} ${78-i*8} 0 1 1 ${156-i*16} 0V128M${166+i*8} 128V96a${72-i*8} ${72-i*8} 0 1 1 ${144-i*16} 0V128`,i%2?a:b,4));break;
    case 'prism':s=series(8,i=>fxGroup(i*40,0,path('M0 0H40L20 64ZM0 128H40L20 64Z',a,.78)+path('M0 0L20 64 0 128ZM40 0L20 64 40 128Z',b,.8)));break;
    case 'cubes':s=series(8,i=>fxGroup(4+i*40,62+Math.round(Math.sin(i*1.57)*33),path('M0 0L16 -9 32 0 16 9Z',a)+path('M0 0L16 9V27L0 18Z',b)+path('M16 9L32 0V18L16 27Z','url(#g)')));break;
    case 'lattice':s=series(4,i=>series(12,j=>path(`M${j*28} ${i*34}l13 15 -13 15 -13 -15Z`,i%2?a:b,(i+j)%3?.5:1)));break;
    case 'ribbons':s=series(6,i=>line(wave(22+i*16,80,i%2?-57:51),i%2?a:b,9,.78));break;
    case 'dots':s=series(4,i=>series(12,j=>dot(10+j*27,15+i*32,2+(j+i)%7,i%2?a:b)));break;
    case 'equinox':s=series(7,i=>dot(25+i*45,64,18,i%2?a:b)+dot(9+i*50,59,15,b,.72));break;
    case 'night':s=stars+path('M0 107Q30 77 66 86L112 104 155 86 209 121 269 75 320 107V128H0Z',b)+path('M92 11a37 37 0 1 0 39 61A44 44 0 0 1 92 11',a);break;
    case 'braid':s=series(7,i=>line(wave(38+i*9,40,i%2?50:-50),i%2?a:b,5));break;
    case 'pulse':s=series(3,i=>line('M0 70H48L70 45 85 80 99 23 126 116 147 54 175 70H212L229 34 245 97 268 70H320',i?b:a,i===1?8:3,i===1?.37:1))+dot(99,23,5,a);break;
    case 'rails':s=series(5,i=>fxGroup(3+i*64,62,rect(0,0,60,23,b)+line('M3 9H56',a,8)+rect(0,24,60,3,a)))+stars+line('M0 94H320M0 98H320',b,2);break;
    case 'forest':s=series(12,i=>fxGroup(14+i*27,85+Math.round(32*r(i)),line('M0 64V-22',b,4)+dot(0,-29,i%2?14:20,i%3?b:a)+dot(0,-38,11,a,.65)));break;
    case 'koi':s=series(5,i=>fxGroup(i*62+35,20+Math.round(80*r(i)),path('M-23 0Q-7 -18 13 -4L24 -10 22 9 13 4Q-7 18 -23 0Z',i%2?b:a)+dot(-14,-1,1.7,b),`rotate(${i%2?14:-18})`));break;
    case 'alpine':s=path(peaks,b,.75)+sun(148,35,23)+line('M0 38H320',a,1.6)+series(3,i=>fxGroup(42+i*100,38,line('M0 0V11',b,3)+rect(-15,10,30,19,a)+rect(-12,13,24,8,b)));break;
    default: throw Error('Unknown landscape '+style);
  }
  return defs+s;
}
const sceneRecipes = [
 ['Alpine lake','lake','ffcc8d 5470ba'],['Night train','rails','ffcc6d 7863ae'],['Cabins in the sky','alpine','ff8767 748ed4'],
 ['Celestial rings','orbit','f6b6ff 7872fe'],['Seabreeze','sails','fff0b0 287eae'],['Cedar grove','pines','95eaba 268c86'],
 ['Lunar ridge','night','fbefa4 7368b8'],['Vermilion canyon','mesa','ffb653 ba3842'],['Paper peaks','peaks','ffe1d0 8cabdd'],
 ['Sand sea','dunes','ffc58f c96851'],['High tide','waves','59ead7 4652ae'],['Across town','city','e980ff 514b9c'],
 ['Cloud bank','cloud','f8ced9 84a9ee'],['Low sun','eclipse','ffb758 a33965'],['Breakwater','coast','fcac89 3f93b6'],
 ['Night garden','forest','e8c588 39875b'],['River koi','koi','fb7e4c ffd67c'],['Rooftops','roofs','fab499 7c599e'],
 ['Vector paths','traces','7af7cb 408e95'],['Afterimage','silk','f978ba 7c79fc'],['Vinyl','tunnel','f5a66f c34f89'],
 ['Frequency','spectrum','89d7fe 2674cf'],['Glass blocks','cubes','87dbdf 9147d1'],['Topographic','terrain','70ebba 4a8fcb'],
 ['Folded paper','fans','fa905c ce3f71'],['Daybreak','rays','ffe29c e89264'],['Scallop','arches','ffc77c af5944'],
 ['Kaleidoscope','prism','86e7fc 9375e3'],['Jacquard','lattice','f6dfad c16a6e'],['Woven silk','ribbons','fa85bc 7874ed'],
 ['Risograph','dots','ff9787 ffcb7c'],['Moon phases','equinox','d7baff 8279f6'],['Twine','braid','fa8e69 e74d9a'],
 ['Heartbeat','pulse','64fad2 4292dc'],['Dahlia','bloom','ffc39f eb6199'],['Pixel avenue','arcade','ebb065 d3607a'],
];
for(const [label,style,inks] of sceneRecipes) addEffect('field',label,style,inks,'animated background scene '+style);
// The box can use any print independently of the panorama, even with no scene selected.
for(const [label,style,inks] of [...sceneRecipes.slice(18),...sceneRecipes.slice(0,18)]) addEffect('inlay',label,style,inks,'chat artwork illustration '+style);


const weatherPaths = [
 ['Shooting stars','M-12 9L0 0 -7 8Z'],['Cherry petals','M0 5Q-10 -2 -3 -6L0 -4 3 -6Q9 -1 0 5'],
 ['Flurries','M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0'],['Monsoon','M0 0L6 -28 3 -24Z'],
 ['Bubbles','M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M-5 0a5 5 0 1 1 10 0a5 5 0 1 1 -10 0'],
 ['Cinders','M0 4Q-4 0 1 -9Q6 -1 0 4'],['Kites','M-6 0L0 -6 6 0 0 10Z'],
 ['Stardust','M0 -7L2 -2 6 0 2 2 0 7 -2 2 -6 0 -2 -2Z'],
 ['Autumn','M-7 6Q-8 -7 8 -6Q5 8 -7 6'],['Streamers','M-3 -8Q5 -2 -1 5L3 7Q9 0 0 -8Z'],
 ['Digital rain','M0 -12h3v7H0ZM0 -2h3v3H0ZM0 5h3v9H0Z'],
 ['Sparrows','M-12 -3Q-4 -5 0 0Q5 -5 12 -3Q4 -2 0 4Q-4 -2 -12 -3'],
 ['Pollen','M-7 0H7V2H-7ZM-1 -6H1V8H-1Z'],['Paper planes','M-11 -7L14 0 -6 8 -2 1 9 0 -4 -1Z'],
 ['Sugar cubes','M-4 -4H4V4H-4Z'],['Moondust','M-5 0A6 6 0 1 0 4 -5A5 5 0 0 1 -5 0'],
 ['Heartbeats','M0 6L-5 0Q-7 -7 0 -4Q7 -7 5 0Z'],['Dandelions','M0 8V-2L-6 -5 0 -4 0 -9 2 -4 7 -6 2 -2 1 8Z'],
];
weatherPaths.forEach(([label,path],i)=>addEffect('weather',label,path,sceneRecipes[i][2],'floating particles animated sky'));
const companions = [
 ['Siamese','M7 39V7L20 16Q32 12 44 16L57 7V39Z','M9 10L18 17 10 20ZM54 10L47 17 54 20ZM25 28L32 20 39 28 32 36Z'],
 ['Frog pond','M6 39V23C2 4 25 3 26 17H38C42 2 61 5 58 23V39Z','M13 39Q32 25 51 39Z'],
 ['Ghost','M9 39V27A23 23 0 0 1 55 27V39L45 34 39 39 32 34 24 39 17 34Z','M20 13Q23 6 34 8L30 12Z'],
 ['Desk bot','M6 39V16H58V39ZM30 16V4H34V16Z','M11 20H53V34H11ZM27 3H37V10H27Z'],
 ['Sprout','M26 18Q3 19 6 2Q25 2 30 17H34Q39 0 58 2Q60 20 37 18L50 22 46 39H18L14 22Z','M13 18H51V23H13Z'],
 ['Bunny','M12 39Q9 25 19 18C6 -5 25 -4 28 16H36C39 -4 58 -5 45 18Q55 25 52 39Z','M19 5L23 14 22 6ZM45 5L41 14 42 6Z'],
 ['Puffer','M9 24L0 13 3 37 11 31Q25 -5 59 23Q58 39 25 39Z','M13 22L17 14 24 18 27 9 35 14 39 8 45 15Z'],
 ['Crown','M11 39L3 7 22 20 32 2 42 20 61 7 53 39Z','M11 35H53V39H11ZM29 16L32 10 35 16 32 20Z'],
 ['Raccoon','M4 39L10 15 7 4 25 14H39L57 4 54 15 60 39Z','M10 19L28 21 32 28 36 21 54 19 46 34 32 30 18 34Z'],
 ['Croissant','M4 37Q3 4 32 9Q61 4 60 37L43 32 32 39 21 32Z','M12 16L20 33 23 30 18 11ZM52 16L44 33 41 30 46 11Z'],
 ['Stargazer','M15 39A22 22 0 1 1 49 39Z','M14 28V22Q32 10 50 22V28Q32 40 14 28Z'],
 ['Toadstool','M17 39V23H3Q12 -14 61 20L47 23V39Z','M3 22Q14 -16 61 22Z'],
 ['Bear cub','M9 39L11 21C-7 4 22 0 24 15H40C42 0 71 4 53 21L55 39Z','M21 39Q22 25 32 28Q42 25 43 39Z'],
 ['Blue whale','M2 39Q5 4 54 23L61 13V36L53 30 49 39Z','M20 39Q34 28 50 39ZM30 13Q14 5 28 4L32 12 36 4Q50 5 34 13Z'],
 ['Sugar bowl','M8 39V19H56V39Z','M5 18Q9 9 18 10Q32 -8 44 10Q56 8 59 18Z'],
 ['Jelly','M9 31Q9 5 32 5Q55 5 55 31L49 39 42 31 37 39 30 31 23 39 17 31 12 39Z','M17 18Q18 10 32 9L24 15Z'],
];
const buddyInks=['ffaf72 964f48','9bd486 53915c','c7aff5 fbf9ec','83bfdc 254872','f4aa73 54b589','f9c4d2 e47886','ffd87d f68a54','ffcd55 f79049','a5b0d7 514d78','f2af59 b05736','d8dced 6170b2','fff0be ed5d54','d59168 f3c896','65c1db 2766b0','e6a3b2 fff3ca','d798ec f6bdec'];
companions.forEach(([name,body,detail],i)=>addEffect('companion',name,[body,detail],buddyInks[i],'perched mascot friend pet'));
const rimInks=['ff885e f7cf62','7bf3fb ab72fc','ff65ac 9558fc','6dfff5 27c794','e9c775 fbf2d8','ff442a ffccae','9dbbff 4663ef','fceaf0 f93198','74eb96 f1ff9f','67e3fd 5279f7','c699ff 693fef','ff7c64 66e3ff','f3cf92 fe532e','90a4ae e1e8ed','e783ff 82eac4','7baaef ffb08a','f26b4a bff599','95eeda 5c6eae'];
const rims=['Comet','Northern arc','Disco ball','Twin trails','Gilt edge','Lava lamp','Searchlight','Rose wire','Binary clock','Sea glass','Spectral','Split beam','Mercury','Steel cable','Prism shift','Sundown','Neon circuit','Cold front'];
rims.forEach((label,i)=>addEffect('rim',label,i,rimInks[i],'animated border orbit edge'));
['Hearth','Ice bloom','Orchid mist','Mint haze','Candlelight','Sparks','Ultraviolet','Heartbeat','Lime soda','Underwater','Amethyst','Polar flare','Firelight','Soft silver','Iridescence','Magic hour','Solar wind','Blue hour'].forEach((label,i)=>addEffect('halo',label,i,rimInks[i],'outer light shadow glow'));
const loops = {
  box: [
    ['Levitate','translate:0 -4px'],['Breathe','scale:1.009'],['Heartbeat','scale:1.012 1.018','scale:.998'],
    ['Rocking chair','rotate:-.32deg','rotate:.32deg'],['Swing','translate:3px -2px;rotate:.2deg','translate:-3px -2px;rotate:-.2deg'],
    ['Typewriter','translate:3px 0','translate:-3px 0'],['Nod','scale:1 .985;translate:0 1px'],
    ['Rise','translate:0 -6px;scale:1.004','translate:0 -3px'],['Soft landing','scale:1.005 .985;translate:0 2px','translate:0 -2px'],
    ['Weightless','rotate:.16deg;translate:1px -5px','rotate:-.16deg;translate:-1px -3px'],
    ['Accordion','scale:.992 1.007','scale:1.003 .995'],['Ripple','translate:0 -1px;scale:1 1.025','scale:1 .993']
  ],
  send: [
    ['Liftoff','translate:0 -3px','translate:0 1px'],['Windup','rotate:-24deg','rotate:7deg'],['Compass','rotate:45deg'],
    ['Elastic','scale:1.24','scale:.9'],['Flip','rotate:y 180deg'],['Spindle','rotate:180deg','rotate:360deg'],
    ['Paper dart','translate:2px -2px;rotate:26deg'],['Pop','scale:1.26;translate:0 -2px'],['Fuel','scale:1 1.3;translate:0 -1px'],
    ['Arrow dance','translate:-2px -1px;rotate:-16deg','translate:2px -1px;rotate:16deg'],['Beacon','filter:drop-shadow(0 0 3px currentColor)'],
    ['Pendulum','rotate:-18deg','rotate:18deg']
  ],
  caret: [
    ['Pulse','opacity:.24'],['Hop','translate:0 -.34em'],['Metronome','rotate:-25deg','rotate:25deg'],['Bar graph','scale:1 .24'],
    ['Wink','scale:1 .25;opacity:.5'],['Glint','filter:drop-shadow(0 0 4px currentColor)'],['Ball','translate:0 -.32em;scale:1.12','scale:1 .78'],
    ['Diamond','rotate:135deg'],['Drift','translate:.38em 0;opacity:.5'],['Ripple','box-shadow:0 0 0 4px color-mix(in srgb,currentColor 22%,transparent)'],
    ['Flipbook','rotate:y 150deg'],['Beat','scale:1.26','scale:.72']
  ],
};
for(const [slot,items] of Object.entries(loops))for(const [label,...stops] of items)addEffect(slot,label,stops,'','animation loop '+slot);
const entrances=[
 ['Lift','translate:0 9px'],['Glide','translate:-15px 0'],['Unfold','scale:1 .84'],['Pop','scale:.92','scale:1.022'],
 ['Focus','filter:blur(1px)'],['Settle','translate:0 -7px'],['Quiet fade','opacity:.22'],
 ['Expand','scale:.91 1'],['Draw','clip-path:inset(0 86% 0 0 round 5px)'],['Roll in','rotate:-1.6deg;translate:0 6px'],
 ['Curtain','clip-path:inset(48% 0 round 6px)'],['Orbit','rotate:1deg;translate:10px 6px','rotate:-.25deg'],
 ['Spring','translate:0 15px;scale:.99','translate:0 -2px'],['Fold','rotate:x 26deg;scale:.98'],['Slip','translate:12px 0'],['Dew','scale:1.035;filter:blur(1px)'],
];
for(const slot of ['message','reply','title','pop'])for(const [label,...frames] of entrances)addEffect(slot,label,frames,'','animation entrance reveal '+slot);
const rowStates=[
 ['Wash','background:var(--ts-wash)'],['Fine outline','box-shadow:inset 0 0 0 1px var(--ts-tint)'],
 ['Soft lift','translate:0 -1px;box-shadow:0 3px 9px #0001'],['Frost','background:linear-gradient(120deg,var(--ts-wash),transparent)'],
 ['Underline','text-decoration:underline;text-underline-offset:.25em'],['Spotlight','background:radial-gradient(ellipse at center,var(--ts-wash),transparent)'],
 ['Clarity','filter:contrast(1.16)'],['Inkwell','color:var(--sx-accent-ink)'],['Pillow','border-radius:16px;background:var(--ts-wash)'],
 ['Gloss','background:linear-gradient(0deg,transparent,var(--ts-wash))'],['Emboss','box-shadow:inset 0 1px var(--ts-tint),0 2px 6px #0001'],
 ['Dotted','outline:1px dotted var(--ts-tint);outline-offset:-2px']
];
for(const [label,body] of rowStates)addEffect('row',label,body,'','highlight transition');
const finishes=[
 ['Vellum','background-image:linear-gradient(140deg,var(--ts-wash),transparent 74%)'],
 ['Ink','box-shadow:0 0 0 1px var(--ts-tint),3px 3px 0 var(--ts-tint)'],
 ['Frosted','backdrop-filter:blur(16px) saturate(1.35);background-color:color-mix(in srgb,var(--sx-card-bg) 88%,transparent)'],
 ['Dot matrix','background-image:radial-gradient(var(--ts-wash) 1px,transparent 1.15px);background-size:9px 9px'],
 ['Soft corners','border-radius:20px;box-shadow:0 4px 19px #0002'],
 ['Squared','border-radius:0;box-shadow:inset 0 0 0 1px var(--ts-tint)'],
 ['Graph paper','background-image:linear-gradient(var(--ts-wash) 1px,transparent 1px),linear-gradient(90deg,var(--ts-wash) 1px,transparent 1px);background-size:16px 16px'],
 ['Porcelain','background-image:linear-gradient(#fff1,transparent 35%);box-shadow:0 1px 5px #0001,inset 0 1px #fff3'],
 ['Hatching','background-image:repeating-linear-gradient(45deg,transparent 0 5px,var(--ts-wash) 5px 6px)'],
 ['Bookplate','outline:3px double var(--ts-tint);outline-offset:-4px'],
 ['Linen','background-image:repeating-linear-gradient(0deg,transparent 0 3px,var(--ts-wash) 3px 4px)'],
 ['Pressed','box-shadow:inset 0 2px 5px #0002,0 1px #fff1'],
];
// Scrolling code can touch the edge of its box. Keep the two vertical
// strokes outside the scrollport, even when only half a letter is visible.
const codeFinishes = {
  Squared: 'border-radius:0;box-shadow:0 0 0 1px var(--ts-tint)',
  Bookplate: 'outline:3px double var(--ts-tint);outline-offset:0;box-shadow:none',
  Pressed: 'background-image:linear-gradient(#0002,transparent 6px);box-shadow:0 1px #fff1',
};
for(const slot of ['code','print','glass'])for(const [label,body] of finishes){
  addEffect(slot,label,slot==='code' ? codeFinishes[label] ?? body : body,'','paper texture style');
}
for(const [label,read,heading,spacing] of [
 ['Proofreader','serif','serif',1.72],['Product','geometric','humanist',1.52],['Blueprint','mono','mono',1.57],
 ['Library','humanist','serif',1.68],['Field guide','serif','mono',1.62],['Slate','system','geometric',1.54],
 ['Notebook','rounded','serif',1.72],['Bookish','serif','rounded',1.75],['Engineering','system','mono',1.52],
 ['Soft type','rounded','rounded',1.65],['Editorial','serif','geometric',1.66],['Humanist','humanist','humanist',1.63],
])addEffect('type',label,[read,heading,spacing],'','font pair '+read+' '+heading);


// The composer surface and shell are separate in T3. The Studio's compact
// preview uses the composer form as its shell.
const FX_BOX='[data-slot="composer-host"]';
const FX_SHELL=':is([data-slot="composer-shell"],[data-chat-composer-form]:not(:has([data-slot="composer-shell"])))';
const FX_VIEW='[data-workspace-area="conversation"]';
const FX_BUSY=':root:has(.chat-markdown[data-streaming],.live-tool-shine) ';
const FX_ACTIVE=':root:has([data-slot="composer-host"]:focus-within) ';
const fxScope={message:'[data-user-message-bubble]',reply:'.chat-markdown[data-streaming]>:last-child',title:'h1:has([data-draft-project-trigger])',pop:':is([data-slot="menu-popup"],[data-slot="popover-popup"],[data-slot="dialog-popup"],[data-slot="tooltip-popup"])'};
const fxImportant=body=>body.split(';').filter(Boolean).map(s=>s+'!important').join(';');
export function effectCSS(pick, options={}) {
  const {id,rate=100,amount=100,one,two,trigger='all'}=pick;
  const {slot,ink,art}=effectsById.get(id);
  const a=one?'#'+one:ink[0]||'var(--sx-accent)',b=two?'#'+two:ink[1]||'var(--sx-accent-2)';
  const level=amount/100, sample=!!options.sample;
  const alpha=(base)=>+Math.min(1,base*level).toFixed(3);
  const seconds=v=>+(v*100/rate/(sample?1.6:1)/(['field','weather','inlay'].includes(slot)?options.speed||1:options.pace||1)).toFixed(3)+'s';
  const fx='ts-'+slot;
  const prefix=sample?'':trigger==='working'?FX_BUSY:trigger==='focus'?FX_ACTIVE:'';
  const animate=(target,frames,span,curve='ease-in-out infinite',extra='')=>{
    if(options.motion===false)return '';
    return `@media (prefers-reduced-motion:no-preference){@keyframes ${fx}{${frames}}${prefix}${target}{animation:${fx} ${seconds(span)} ${curve}!important;${extra}}}`;
  };
  if(slot==='inlay'||slot==='field'||slot==='weather'){
    const inlay=slot==='inlay',fog=slot==='weather';
    const target=(inlay?FX_BOX:FX_VIEW.repeat(3))+(fog?'::after':'::before');
    const index=weatherPaths.findIndex(p=>p[1]===art);
    const inner=fog?series(21,i=>fxGroup(14+Math.round(292*fxRand(11*i)),12+Math.round(103*fxRand(i+5)),fxPath(art,i%3?a:b),`scale(${(0.36+fxRand(i+8)*.58).toFixed(2)})`)):panorama(art,a,b,sceneRecipes.findIndex(r=>r[1]===art));
    const image=fxImage(inner,undefined,alpha(sample ? .95 : inlay ? .26 : (fog ? .44 : .43) * (options.backdrop ?? 1)),!fog);
    // Keep the 640 × 128 artwork at its drawn proportions as the composer grows.
    // Two copies share one tile, so moving half its width closes the loop.
    const print=inlay&&!sample;
    const dimension=print?'480px 96px':fog?'320px 128px':'200% 100%';
    const start=print?'right 24px bottom':'0 0';
    const finish=print?'right 264px bottom':fog?['-320px 256px','320px 256px','0 256px','-320px 1024px','0 -256px','0 -384px','320px -128px','320px -128px','-320px 256px','320px 256px','0 512px','320px 0','320px -128px','320px 0','0 256px','320px 0','0 -256px','320px -128px'][index]:'100% 0';
    const shape='content:"";position:absolute;inset:0;pointer-events:none;z-index:-1;background-image:'+image+';background-size:'+dimension+';background-repeat:'+(print?'repeat-x':'repeat');
    // Reserve room for the full hint on a narrow phone or split pane as well.
    const box=print?'border-radius:inherit;mask-image:linear-gradient(105deg,transparent max(26%,100px),#0001 max(44%,184px),#000c max(73%,243px),#000 85%,#0002 97%)':inlay?'border-radius:inherit':'width:auto;height:auto;opacity:'+(sample?1:'.19')+';mask:none;filter:none;background-color:transparent;transform:none;translate:none;scale:none;rotate:none';
    const fixed=inlay?FX_BOX+'{position:relative;isolation:isolate}':FX_VIEW+'{isolation:isolate;position:relative;overflow:clip'+(fog?'':';background-image:none!important')+'}';
    // Variable animation on a background longhand cannot override !important.
    return prefix+fixed+prefix+target+'{'+fxImportant(shape+';'+box)+';background-position:'+start+';animation:none}'+
      (print&&trigger!=='focus'?prefix+FX_BOX+':focus-within::before{opacity:.32;animation-play-state:paused!important}':'')+
      (sample||inlay?'':(prefix.trim()||':root')+':has([data-draft-project-trigger]) '+target+'{opacity:1!important;mask-image:radial-gradient(ellipse at center,#0002 8%,#0004 46%,#000 85%)!important}')+
      animate(target,'to{background-position:'+finish+'}',fog?(index===3?10:21):inlay?52:78,'linear infinite');
  }
  if(slot==='companion'){
    const dark=['Desk bot','Raccoon','Stargazer'].includes(effectsById.get(id).label)?'#fff5ca':'#262030';
    const image=fxImage(fxPath(art[0],a)+fxPath(art[1],b)+fxDot(24,25,2.1,dark)+fxDot(40,25,2.1,dark)+fxStroke('M29 30Q32 33 35 30',dark,1.5),'0 0 64 40');
    const w=sample?44:Math.round(57*level),h=Math.round(w*.625);
    // Keep the last line of a long reply above the companion's highest
    // bounce. Reserve the space even as a focus or activity trigger changes.
    const room=sample?'':':root:not(:has([data-draft-project-trigger])) '+FX_SHELL+'{margin-top:'+Math.max(30,h+5)+'px}';
    return FX_SHELL+'{position:relative}'+room+prefix+FX_SHELL+'::after{content:"";position:absolute;z-index:11;right:calc(var(--sx-cx,0px) + 7%);bottom:calc(100% - 2px);pointer-events:none;width:'+w+'px;height:'+h+'px;background:'+image+' center/contain no-repeat;transform-origin:50% 100%}'+
     animate(FX_SHELL+'::after','0%,100%{transform:translateY(0)}35%{transform:scale(1.02,.92)}46%{transform:translateY(-3px) rotate(3deg)}59%{transform:rotate(-3deg)}',6);
  }
  if(slot==='rim'){
    const k=art, stripe=k%3===2;
    const gradient=[
      `transparent 12%,${b} 30%,${a} 36%,transparent 37%`, `${a},transparent 20%,${b},transparent 84%,${a}`,
      `${a} 0 5px,transparent 5px 9px,${b} 9px 14px,transparent 14px 18px`,
      `${a},transparent 7% 41%,${b} 50%,transparent 57% 91%,${a}`, `${b},${a} 14%,#fff 16%,${a} 19%,${b} 87%,#fff 90%,${b}`,
      `${a},${b} 18%,${a} 34%,transparent 53%,${a} 70%,${b} 90%,${a}`,
      `transparent 0 60%,${a} 75%,white 77%,${b} 79%,transparent 81%`,`${a},${b},${a},transparent,${a}`,
      `${a} 0 10px,transparent 10px 20px,${b} 20px 21px,transparent 21px 24px`,
      `${b},${a},#fff,${b},transparent,${b}`, `${a},#e967ef,#5784f6,#4ade96,#fff281,${a}`,
      `${b} 0 20%,transparent 23% 27%,${a} 30% 70%,transparent 73% 77%,${b} 80%`,
      `${a},transparent 24%,${b} 27%,${a} 29%,transparent 31% 60%,${b},${a}`,
      `${a},${b} 9%,${a} 18%,${b} 27%,${a} 36%,${b} 45%,${a} 54%,${b} 63%,${a} 72%,${b} 81%,${a}`,
      `${a},${b},#ffca65,${a}`, `${a},${b},#ffcf92,${b},${a}`,
      `${a} 0 4%,transparent 4% 25%,${b} 25% 35%,transparent 35% 50%,${a} 50% 54%,transparent 54% 76%,${b} 76% 82%,transparent 82% 98%,${a} 98%`,
      `transparent,${a},${b},transparent,${b},${a},transparent`,
    ][k];
    const paint=stripe?`${k===2||k===8?'repeating-':''}linear-gradient(105deg,${gradient})`:`conic-gradient(from var(--ts-turn,0deg),${gradient})`;
    const pad=Math.max(1,Math.round(level*1.65));
    const target=FX_BOX+'::after';
    const mask='linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0)';
    return (stripe?'':'@property --ts-turn{syntax:"<angle>";inherits:false;initial-value:0deg}')+
     prefix+target+'{'+fxImportant(`content:"";position:absolute;inset:-1px;z-index:2;pointer-events:none;border-radius:inherit;padding:${pad}px;visibility:visible;opacity:${alpha(.91 * (options.trail ?? 1))};background-image:${paint};background-size:${stripe?'200% 100%':'100% 100%'};mask:${mask};mask-composite:exclude`)+'}'+
     animate(target,stripe?'to{background-position:100% 0}':'to{--ts-turn:360deg}',3.7+(k%4)*1.3,stripe?'ease-in-out infinite alternate':'linear infinite');
  }
  if(slot==='halo'){
    const k=art;
    const shadow=(x,y,r,c,q)=>`drop-shadow(${x}px ${y}px ${r}px color-mix(in srgb,${c} ${Math.round(100*alpha(q))}%,transparent))`;
    const x=(k%3)*7,y=3+k%4,r=7+k%5*2;
    const slow=shadow(-x,y,r,a,.31)+shadow(x,0,6,b,.2);
    const bright=shadow(x,-1,r*.76,b,.45)+shadow(-x,4,r,a,.32);
    return prefix+FX_BOX+'{filter:'+slow+'}'+animate(FX_BOX,'50%{filter:'+bright+'}',5+k%6);
  }
  if(slot==='box'||slot==='send'||slot==='caret'){
    const caret=slot==='caret',box=slot==='box';
    const target=box?FX_SHELL:caret?'.chat-markdown[data-streaming]>:last-child::after':FX_BOX+' button[type="submit"]:not(:disabled) svg';
    const i=loops[slot].findIndex(x=>x[0]===effectsById.get(id).label);
    const marker=caret?target+`{content:"";display:inline-block;vertical-align:middle;margin-inline-start:.34em;width:${i<4?'.19':'.55'}em;height:${i<4?'.96':'.55'}em;border-radius:${i===7?'0':'1em'};background:${a};color:${a};animation:none}`:'';
    return marker+animate(target,(art[1]?'32%{'+art[0]+'}66%{'+art[1]+'}':'50%{'+art[0]+'}'),caret?1.25:box?6:3.3)+
      (box&&trigger!=='focus'?FX_SHELL+':focus-within{animation-play-state:paused!important}':'');
  }
  if(fxScope[slot]){
    const target=slot==='message'?'[data-message-role="user"]:nth-last-child(1 of [data-message-role="user"]) '+fxScope[slot]:fxScope[slot];
    const frames='from{'+(art[0].includes('opacity')?'':'opacity:.5;')+art[0]+'}'+(art[1]?'67%{'+art[1]+'}':'');
    return animate(target,frames,sample?1.8:slot==='pop'?.24:.36,'cubic-bezier(.16,.84,.24,1) backwards'+(sample?' infinite alternate':''));
  }
  if(slot==='type'){
    const [regular,head,lead]=art;
    return `.chat-markdown,[data-user-message-bubble]{font-family:${FONTS[regular]}!important;line-height:${lead}}.chat-markdown :is(h1,h2,h3),h1:has([data-draft-project-trigger]){font-family:${FONTS[head]}!important}`;
  }
  const selectors={row:'[data-sidebar-row]:not([aria-current="page"]):is(:hover,:focus-visible)',code:'.chat-markdown-codeblock',print:'[data-user-message-bubble]',glass:':is([data-slot="dialog-popup"],[data-slot="popover-popup"],[data-slot="menu-popup"],[data-thread-details-card])'};
  const props=`--ts-tint:color-mix(in srgb,${a} ${Math.round(alpha(.52)*100)}%,transparent);--ts-wash:color-mix(in srgb,${a} ${Math.round(alpha(.12)*100)}%,transparent)`;
  return selectors[slot]+'{'+props+';'+fxImportant(art)+'}'+(slot==='row'&&options.motion!==false?'@media (prefers-reduced-motion:no-preference){[data-sidebar-row]{transition:background-color .19s,box-shadow .19s,translate .19s,border-radius .19s,filter .19s}}':'');
}
const BUNDLED_FX = /\/\* Studio mix ([\w,:-]+) \*\/[\s\S]*?\/\* End mix \*\//;
export function defaultEffects(theme) { return theme.css?.match(BUNDLED_FX)?.[1] || ''; }
export function mixCSS(input, options={}) {
  if(!input || input==='none') return '';
  const picks=readEffects(input);
  if (!picks.length) return '';
  const rules=picks.map(pick=>effectCSS(pick,options)).join('\n');
  return '/* Studio mix '+writeEffects(picks)+' */\n@media (forced-colors:none){'+rules+'}\n/* End mix */';
}


// Pausing CSS animations alone leaves SMIL running inside background images.
// Select the same still artwork for Studio's motion switch and saved themes.
export const reduceMotion = (css) => css
  .replaceAll('@media (prefers-reduced-motion:no-preference){', '@media not all{')
  .replaceAll('@media (prefers-reduced-motion:reduce){', '@media all{');

/**
 * A copy of `theme` with `options` applied (see OPTIONS). Anything left out stays as the theme ships.
 * Throws when a setting is out of range or the result would be more CSS than T3 Code accepts.
 */
export function customize(theme, options = {}) {
  const o = { ...DEFAULTS };
  for (const [k, v] of Object.entries(options)) {
    if (v === undefined || v === null || v === '') continue;
    const spec = OPTIONS[k];
    if (!spec) { if (k === 'id') continue; throw new Error(`unknown setting: ${k}`); }
    if (spec.kind === 'number') { const n = +v; if (!Number.isFinite(n)) throw new Error(`${k} must be a number`); o[k] = Math.min(spec.max, Math.max(spec.min, n)); }
    else if (spec.kind === 'boolean') o[k] = v === true || v === 'true' || v === 'on' || v === '1' || v === 1;
    else o[k] = String(v);
  }
  const out = JSON.parse(JSON.stringify(theme));
  let css = out.css || '';
  const supplied = defaultEffects(out);
  const rebuild = o.effects !== null || (supplied && (!o.motion || o.speed !== 1 || o.pace !== 1 || o.backdrop !== 1 || o.trail !== null));
  if (rebuild) css = css.replace(BUNDLED_FX, '');

  const f = recolourer(theme, o);
  if (f) {
    const value = (v, role) => (typeof v === 'string' ? mapColours(v, f, role) : v);
    const roles = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, SEMANTIC.test(k) ? v : value(v, ACCENT_ROLES.includes(k) ? 'accent' : undefined)]));
    if (out.colors) out.colors = roles(out.colors);
    for (const m of Object.keys(out.variants || {})) out.variants[m] = roles(out.variants[m]);
    if (out.canvas) out.canvas = value(out.canvas);
    if (out.accent) out.accent = value(out.accent, 'accent');
    css = mapColours(css, f);
  }
  if (o.colors) css = repaint(out, css, o.colors);
  if (o.glow !== null) css = css.replace(/--sx-glow-k:[\d.]+/, `--sx-glow-k:${num(o.glow)}`);
  if (o.trail !== null) css = css.replace(/--sx-rim-o:[\d.]+/, `--sx-rim-o:${num(o.trail)}`);
  // A recoloured backdrop is drawn a touch quieter: its colours are as bright as before, but where a drawing is
  // translucent over the canvas the mix can come out a few percent stronger in another hue. This keeps the margin.
  const strength = o.backdrop * (f ? 0.9 : 1);
  if (strength !== 1) css = restrength(css, strength);
  if (o.wash !== null) { let i = 0; css = css.replace(/--sx-ambient:[\d.]+%/g, () => `--sx-ambient:${num(i++ ? o.wash * 0.6 : o.wash, 1)}%`); }
  if (o.shadows !== 1 || o.lines !== 1) {
    css = reshade(css, o.shadows, o.lines);
    if (o.lines !== 1) for (const c of [out.colors, ...Object.values(out.variants || {})]) for (const k of Object.keys(c || {})) if (/border$/i.test(k) && typeof c[k] === 'string') c[k] = fade(c[k], o.lines);
  }
  if (o.speed !== 1) css = respeed(css, o.speed);
  if (o.bounce !== null) css = respring(css, o.bounce);
  if (o.pace !== 1) css = css.replace(/(--sx-(?:sp-[a-z]+-dur|fast|med|slow):)(\d+)ms/g, (m, a, v) => `${a}${Math.max(1, Math.round(v / o.pace))}ms`);
  if (o.corners !== 1) css = css.replace(/(--sx-r-(?:card|md|btn):)(\d+)px/g, (m, a, v) => `${a}${Math.round(v * o.corners)}px`);
  for (const [k, part] of [['cardCorners', 'card'], ['controlCorners', 'md'], ['buttonCorners', 'btn']]) if (o[k] !== null) css = css.replace(new RegExp(`(--sx-r-${part}:)\\d+px`, 'g'), `$1${Math.round(o[k])}px`);
  if (!o.motion) css = reduceMotion(css);
  if (!o.emblem) css += '\nh1:has([data-draft-project-trigger])::before{content:none!important}';
  if (rebuild) {
    const mix = mixCSS(o.effects || supplied, o);
    css += '\n' + (f && !o.effects ? mapColours(mix, f) : mix);
  }
  const more = additions(o, css);
  if (more) css += `\n${more}`;
  if (o.tokens) css += overrideRoles(out, o.tokens);
  if (o.layers) css += '\n' + layersCSS(o.layers);
  if (o.css.trim()) css += `\n/* yours */\n${o.css.trim()}`;
  if (css.length > CSS_LIMIT) css = stripComments(css);
  if (css.length > CSS_LIMIT) css = css.replace(/\}\n+/g, '}'); // the line breaks between rules are only for reading
  if (css.length > CSS_LIMIT) css = css.replace(/;\}/g, '}'); // and so is the last semicolon of a rule
  if (css.length > CSS_LIMIT) css = css.replace(/-webkit-backdrop-filter:[^;}]+;/g, ''); // the unprefixed line says the same to every current browser
  if (css.length > CSS_LIMIT) css = css.replace(/([\s,(:])0\.(\d)/g, '$1.$2'); // 0.5 is .5
  if (css.length > CSS_LIMIT) css = css.replace(/, /g, ',').replace(/ \/ /g, '/'); // and a space after a comma or round a slash says nothing
  if (css.length > CSS_LIMIT) css = outside(css, (s) => s.replace(/rgb\((\d+) (\d+) (\d+) ?\/ ?([\d.]+)\)/g, (m, r, g, b, a) => `#${[r, g, b, Math.round(Math.min(1, a) * 255)].map(hex2).join('')}`)); // a translucent colour as #rrggbbaa
  if (css.length > CSS_LIMIT) throw new Error(`the theme would have ${css.length} characters of CSS; T3 Code accepts ${CSS_LIMIT}. ${o.css.trim() ? `Shorten your own CSS by ${css.length - CSS_LIMIT}` : `That is ${css.length - CSS_LIMIT} too many: take a font or a surface style back`}.`);
  out.css = css;
  if (o.name && o.name.trim().length > NAME_LIMIT) throw new Error(`the name is ${o.name.trim().length} characters long; T3 Code shows a theme only when its name has ${NAME_LIMIT} or fewer`);
  if (o.name) out.name = o.name.trim();
  else if (isChanged(options)) out.name = fitName(`${theme.name} (custom)`, `${unbrand(theme.name)} (custom)`, unbrand(theme.name));
  return out;
}

// ───────────────────────────── building your own ─────────────────────────────
/**
 * The parts a theme can be built from. Its colours are the theme you start with; each other part can be taken
 * from any theme of the collection: its backdrop (the scene and the emblem over a new thread), its motion (springs,
 * arrivals, how menus open) and its shape (corners, and how surfaces are lifted: soft shadows, hairlines, hard ink).
 */
export const PARTS = {
  scene: { label: 'Backdrop', help: 'the scene behind the conversation and the emblem over a new thread' },
  feel: { label: 'Motion', help: 'how the interface moves: springs, arrivals, how menus open' },
  form: { label: 'Shape', help: 'corners, and how surfaces are lifted: soft shadows, hairlines or hard ink' },
};
const HEAD_END = '[data-slot="scroll-area-thumb"]{border-radius:999px!important}';
const MOTION_AT = ':root{--sx-fast:', SCENE_AT = '[data-workspace-area="conversation"]{isolation:isolate';
const FORM = /^--sx-(?:r-card|r-md|r-btn|card|pop|edge|btn|pill)$/;
const MODE_BLOCK = /(\.dark|:root:not\(\.dark\))\{([^}]*)\}/g;
const ACCENTISH = new Set([...ACCENT_ROLES, '--sx-accent', '--sx-accent-2', '--sx-accent-ink', '--sx-accent-fill', '--sx-accent-fg', '--sx-ring', '--sx-tint']);

/** a theme's CSS in its four parts: the head (tokens and the shape of things), the chrome, the motion, the scene */
const taken = new WeakMap();
function parts(theme) {
  if (taken.has(theme)) return taken.get(theme);
  const css = theme.css || '', h = css.indexOf(HEAD_END), m = css.indexOf(MOTION_AT), s = css.indexOf(SCENE_AT);
  if (h < 0 || m < h || s < m) throw new Error(`${theme.name} cannot be taken apart`);
  // a part's heading comment goes with it
  const at = (i) => { const c = css.lastIndexOf('/* =====', i); return c > css.lastIndexOf('}', i) ? c : i; };
  const he = h + HEAD_END.length;
  const out = { head: css.slice(0, he), chrome: css.slice(he, at(m)), motion: css.slice(at(m), at(s)), scene: css.slice(at(s)) };
  taken.set(theme, out);
  return out;
}
/** the declarations of a block of custom properties as [[name, value], …] (values may hold pictures) */
const decls = (body) => body.split(/;(?=--)/).filter(Boolean).map((d) => { const i = d.indexOf(':'); return [d.slice(0, i), d.slice(i + 1)]; });
/** the token blocks of the head by appearance: { dark: Map, light: Map } */
function tokens(head) {
  const out = {};
  for (const [, sel, body] of head.matchAll(MODE_BLOCK)) out[sel === '.dark' ? 'dark' : 'light'] ??= new Map(decls(body));
  return out;
}
const colourOf = (theme, mode) => (mode === (theme.appearance || 'dark') || !theme.variants?.[mode] ? theme.colors : theme.variants[mode]) || {};

/**
 * A function rgb → rgb that carries colours of theme `from` over to theme `to`, in appearance `mode`: a colour
 * that is one of `from`'s roles or tokens becomes `to`'s colour of that role; any other colour near `from`'s
 * accents turns to `to`'s accents, and a grey takes `to`'s tint, each as bright as it was. With `own`, accents and
 * colours of their own stay: only the greys of the ground (canvas, surfaces, text) are carried over.
 */
function carrier(from, to, mode, own = false) {
  const exact = new Map();
  const put = (a, b, name) => { if (own && ACCENTISH.has(name)) return; const x = parseColor(a), y = parseColor(b); if (x && y && !exact.has(x.join())) exact.set(x.join(), y); };
  const a = colourOf(from, mode), b = colourOf(to, mode);
  for (const k of Object.keys(a)) if (!SEMANTIC.test(k) && typeof a[k] === 'string' && !/[/]|#[0-9a-f]{8}$/i.test(a[k])) put(a[k], b[k], k);
  const ta = tokens(parts(from).head)[mode], tb = tokens(parts(to).head)[mode];
  if (ta && tb) for (const [k, v] of ta) if (/^#[0-9a-f]{6}$/i.test(v.trim())) put(v, tb.get(k), k);
  const hue = own ? null : recolourer(from, { ...DEFAULTS, accent: b.accent, accent2: tb?.get('--sx-accent-2')?.trim() || null, tint: b.canvas });
  return (rgb) => exact.get(rgb.join()) ?? (hue ? hue(rgb) : rgb);
}
/** `text` (CSS of theme `from`) in the colours of theme `to`: each appearance's block in its own colours */
function carry(text, from, to, own = false) {
  if (from === to) return text;
  const main = to.appearance || 'dark', f = { dark: carrier(from, to, 'dark', own), light: carrier(from, to, 'light', own) };
  let out = '', at = 0;
  for (const m of text.matchAll(MODE_BLOCK)) { out += mapColours(text.slice(at, m.index), f[main]) + mapColours(m[0], f[m[1] === '.dark' ? 'dark' : 'light']); at = m.index + m[0].length; }
  return out + mapColours(text.slice(at), f[main]);
}

/**
 * A theme built from parts: the colours of `theme`, and `with.scene`, `with.feel`, `with.form` (themes of the
 * collection) for its backdrop, motion and shape. Every part is carried into the colours of `theme`; with `own`
 * the backdrop keeps colours of its own. Parts left out, or the theme itself, stay as `theme` has them.
 */
export function compose(theme, { scene, feel, form } = {}, { own = false, name } = {}) {
  if (scene === theme) scene = undefined;
  if (feel === theme) feel = undefined;
  if (form === theme) form = undefined;
  if (!scene && !feel && !form) return theme;
  const out = JSON.parse(JSON.stringify(theme)), base = parts(theme);
  let head = base.head;
  // motion: the springs and the wave of the motion's theme; shape: the trail round the chat bar follows the corners
  const root = (p) => p.head.match(/^:root\{[^\n]*\}/m)?.[0] ?? '';
  const pick = (body, from, test) => { const got = new Map(decls(body)); return decls(from).map(([k, v]) => (test(k) && got.has(k) ? [k, got.get(k)] : [k, v])); };
  let r = root(base);
  if (feel) r = `:root{${pick(root(parts(feel)).slice(6, -1), r.slice(6, -1), (k) => k.startsWith('--sx-sp-') || k === '--sx-wave').map(([k, v]) => `${k}:${v}`).join(';')}}`;
  if (form) r = `:root{${pick(root(parts(form)).slice(6, -1), r.slice(6, -1), (k) => k === '--sx-rim').map(([k, v]) => `${k}:${v}`).join(';')}}`;
  head = head.replace(root(base), () => r);
  if (form) {
    const theirs = tokens(carry(parts(form).head, form, theme));
    head = head.replace(MODE_BLOCK, (m, sel, body) => {
      const t = theirs[sel === '.dark' ? 'dark' : 'light'];
      return t ? `${sel}{${decls(body).map(([k, v]) => `${k}:${FORM.test(k) && t.has(k) ? t.get(k) : v}`).join(';')}}` : m;
    });
  }
  const css = head
    + (scene ? parts(scene).chrome : base.chrome) // the chrome differs only in the heading over a new thread, which goes with the scene
    + (feel ? carry(parts(feel).motion, feel, theme) : base.motion)
    + (scene ? carry(parts(scene).scene, scene, theme, own) : base.scene);
  out.css = css.length > CSS_LIMIT ? stripComments(css) : css;
  const names = [theme, scene, feel, form].filter(Boolean).map((t) => unbrand(t.name)).filter((n, i, all) => all.indexOf(n) === i);
  out.name = name || fitName(`T3 Themes · ${names.join(' × ')}`, names.join(' × '), `${names[0]} × ${names[1]}${names.length > 2 ? ` +${names.length - 2}` : ''}`, `${names[0]} (built)`);
  return out;
}
/** the file name of a built theme: its colours' theme and the themes of its parts */
export const mixId = (id, ids = {}) => {
  const all = `${id}-${[...new Set(Object.entries(ids).filter(([k, x]) => PARTS[k] && typeof x === 'string' && x !== id).map(([, x]) => x.replace(/^t3-/, '')))].join('-')}`;
  if (all.length <= NAME_LIMIT) return all;
  // too long for T3 Code: the colours' theme and a short mark of the parts, the same for the same parts
  let h = 0;
  for (const c of all) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `${id.slice(0, NAME_LIMIT - 11).replace(/-+$/, '')}-mix-${h.toString(36).slice(0, 6)}`;
};

/** true when `options` change anything */
export const isChanged = (options = {}) => Object.entries(options).some(([k, v]) => k in OPTIONS && v !== undefined && v !== null && v !== '' && String(v) !== String(DEFAULTS[k]));
/** only the settings that differ from the defaults */
export const changed = (options = {}) => Object.fromEntries(Object.entries(options).filter(([k, v]) => k in OPTIONS && v !== undefined && v !== null && v !== '' && String(v) !== String(DEFAULTS[k])));
/** a file name for a customized theme: letters, digits and dashes */
export const slug = (s) => String(s).normalize('NFKD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
const RESERVED = ['system', 'light', 'dark', 't3-chat', 'grove', 'ocean', 'ember', 'iris'];
/** the id (file name) a customized copy of theme `id` gets */
/** (a built theme's id, from mixId, is its own: it needs no "-custom") */
export const customId = (id, options = {}, built = false) => {
  const fit = (x) => (x.length <= NAME_LIMIT ? x : x.slice(0, NAME_LIMIT).replace(/-+$/, ''));
  const s = fit(options.id ? slug(options.id) : options.name ? slug(options.name) : built ? id : `${id}-custom`);
  return !s || RESERVED.includes(s) ? fit(`${id}-custom`) : s;
};
/** the terminal command that makes the same theme; `parts` names the themes a built theme takes its parts from */
export const command = (id, options = {}, { remote = false, parts = {}, own = false } = {}) => {
  const q = (v) => (/^[\w.#-]+$/.test(String(v)) ? String(v) : `'${String(v).replaceAll("'", "'\\''")}'`);
  const built = Object.entries(parts).filter(([k, v]) => PARTS[k] && v && v !== id).map(([k, v]) => `--${k} ${v.replace(/^t3-/, '')}`);
  if (built.length && own && parts.scene && parts.scene !== id) built.push('--own');
  const args = Object.entries(changed(options)).map(([k, v]) => (OPTIONS[k].kind === 'boolean' ? (OPTIONS[k].default ? `--no-${k}` : `--${k}`) : `--${k} ${q(v)}`));
  return `${remote ? `curl -fsSL ${RAW}/studio/customize.mjs | node --input-type=module -` : 'node studio/customize.mjs'} ${[id.replace(/^t3-/, ''), ...built, ...args].join(' ')}`;
};

// ───────────────────────────── terminal ─────────────────────────────
const HELP = `Make a theme your own and install it in T3 Code.

  node studio/customize.mjs <theme> [settings]      <theme>: a name (hanami), a theme file, or a URL
  node studio/customize.mjs --list                   every theme in the collection

Settings (leave any out to keep it as shipped)
${Object.entries(OPTIONS).map(([k, o]) => `  ${(o.kind === 'boolean' ? (o.default ? `--no-${k}` : `--${k}`) : `--${k} ${o.kind === 'number' ? `<${o.min}…${o.max}>` : o.kind === 'color' ? '<#rrggbb>' : o.kind === 'font' ? '<font>' : '<text>'}`).padEnd(28)} ${o.off || o.help}`).join('\n')}
  --effects-list             list individual presets for --effects\n  --preset <${Object.keys(PRESETS).filter((k) => k !== 'shipped').join('|')}>   a set of the above to start from
  --css-file <file>          your own CSS, read from a file
  --roles                    list the theme's colour roles, for --colors

Build your own: the colours of <theme>, and parts of other themes
${Object.entries(PARTS).map(([k, p]) => `  --${k} <theme>`.padEnd(28) + ` ${p.label.toLowerCase()}: ${p.help}`).join('\n')}
  --own                      the backdrop keeps colours of its own instead of taking the theme's

Where it goes
  --id <name>                the file name of the new theme (default: from --name, or <theme>-custom)
  --out <folder|file>        default: ~/.t3/userdata/themes (or $T3_THEMES_DIR)
  --print                    write the theme to the terminal instead of installing it
  --set                      switch T3 Code to the new theme afterwards (runs: t3 theme set <id>)

Examples
  node studio/customize.mjs hanami --hue 40 --name "Hanami at dusk" --set
  node studio/customize.mjs pixel-overworld --accent '#ff7a59' --backdrop 0.6 --no-motion
  node studio/customize.mjs carbon --preset quiet --corners 0.4
  node studio/customize.mjs rainlight --readingFont serif --leading 1.7 --glass --bounce 0.4
  node studio/customize.mjs obsidian --colors 'dark.canvas=#0b0b10,dark.text=#f4f1ea'
  node studio/customize.mjs classic --scene hanami --feel jubilee --form pixel-overworld

The same settings, with a live preview: https://${REPO.split('/')[0]}.github.io/${REPO.split('/')[1]}/studio/`;

async function main(argv) {
  const fs = await import('node:fs'), path = await import('node:path'), os = await import('node:os'), url = await import('node:url');
  const here = (() => { try { return path.dirname(url.fileURLToPath(import.meta.url)); } catch { return null; } })();
  const local = here && fs.existsSync(path.join(here, '..', 'themes')) ? path.join(here, '..', 'themes') : null; // run from a copy of the repository
  const flags = {}, rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { rest.push(a); continue; }
    const k = a.slice(2);
    if (k.startsWith('no-') && OPTIONS[k.slice(3)]?.kind === 'boolean') flags[k.slice(3)] = false;
    else if (['help', 'list', 'print', 'set', 'check', 'roles', 'own', 'effects-list'].includes(k)) flags[k] = true;
    else if (OPTIONS[k]?.kind === 'boolean') flags[k] = true;
    else { if (i + 1 >= argv.length) throw new Error(`--${k} needs a value`); flags[k] = argv[++i]; }
  }
  if (flags['effects-list']) { for (const { id, label, slot } of EFFECTS) console.log(`${id.padEnd(30)} ${EFFECT_SLOTS[slot][0]} · ${label}`); return; }
  if (flags.help || (!rest.length && !flags.list && !flags.check)) { console.log(HELP); return; }
  const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.text(); };
  let catalog;
  const getIndex = async () => catalog ??= JSON.parse(local ? fs.readFileSync(path.join(local, '..', 'themes.json'), 'utf8') : await get(`${RAW}/themes.json`));
  if (flags.list) {
    const index = await getIndex();
    let group = '';
    for (const t of index) { if (t.group !== group) console.log(`\n${(group = t.group)}`); console.log(`  ${t.id.replace(/^t3-/, '').padEnd(28)} ${t.about || ''}`); }
    return;
  }
  if (flags.check) return check(fs, path, local || rest[0]);
  /** a theme by name (hanami), file or URL: [id, its JSON text] */
  const fetchTheme = async (want) => {
    if (/^https?:/.test(want)) return [path.basename(new URL(want).pathname, '.json'), await get(want)];
    if (fs.existsSync(want) && fs.statSync(want).isFile()) return [path.basename(want, '.json'), fs.readFileSync(want, 'utf8')];
    let id = /^t3-/.test(want) ? want : `t3-${want}`;
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`no such theme: ${want}`);
    if (!want.startsWith('t3-') && want.includes('-')) {
      const index = await getIndex();
      const alternate = want.replace(/^[^-]+-/, 't3-');
      if (!index.some(t => t.id === id) && index.some(t => t.id === alternate)) id = alternate;
    }
    if (local && fs.existsSync(path.join(local, `${id}.json`))) return [id, fs.readFileSync(path.join(local, `${id}.json`), 'utf8')];
    return [id, await get(`${RAW}/themes/${id}.json`).catch(() => { throw new Error(`no such theme: ${want} (see: node studio/customize.mjs --list)`); })];
  };
  let [id, text] = await fetchTheme(rest[0]);
  const using = {}, ids = {};
  for (const k of Object.keys(PARTS)) if (flags[k]) { const [pid, ptext] = await fetchTheme(flags[k]); ids[k] = pid; using[k] = pid === id ? undefined : JSON.parse(ptext); }
  if (flags.roles) { for (const [mode, c] of Object.entries(roles(JSON.parse(text)))) { console.log(`\n${mode}`); for (const [k, v] of Object.entries(c)) console.log(`  ${k.padEnd(30)} ${v}`); } return; }
  const options = { ...(flags.preset ? (PRESETS[flags.preset] || (() => { throw new Error(`no such preset: ${flags.preset}`); })()).options : {}) };
  for (const k of Object.keys(OPTIONS)) if (k in flags) options[k] = flags[k];
  if (flags['css-file']) options.css = fs.readFileSync(flags['css-file'], 'utf8');
  const theme = customize(compose(JSON.parse(text), using, { own: !!flags.own }), options);
  const json = `${JSON.stringify(theme, null, 2)}\n`;
  if (flags.print) { process.stdout.write(json); return; }
  const mixed = Object.values(using).some(Boolean), newId = customId(mixed ? mixId(id, ids) : id, { ...options, id: flags.id }, mixed);
  let out = flags.out || process.env.T3_THEMES_DIR || path.join(os.homedir(), '.t3', 'userdata', 'themes');
  if (!out.endsWith('.json')) { fs.mkdirSync(out, { recursive: true }); out = path.join(out, `${newId}.json`); }
  const tmp = `${out}.${process.pid}.tmp`; // written whole, then moved into place: T3 Code never reads half a theme
  fs.writeFileSync(tmp, json);
  fs.renameSync(tmp, out);
  console.log(`${theme.name} → ${out}`);
  // T3 Code reads the first 32 theme files of the folder, by name, and ignores the rest
  const all = fs.readdirSync(path.dirname(out)).filter((f) => f.endsWith('.json')).sort(), past = all.slice(THEME_FILES);
  if (past.length) console.log(`\nT3 Code reads at most ${THEME_FILES} theme files, the first ${THEME_FILES} by name. This folder holds ${all.length}, so it will not show: ${past.map((f) => f.replace(/\.json$/, '')).join(', ')}.\nRemove ${past.length === 1 ? 'a theme' : `${past.length} themes`} you do not use to make room.\n`);
  if (flags.set) {
    const { spawnSync } = await import('node:child_process');
    const r = spawnSync('t3', ['theme', 'set', path.basename(out, '.json')], { stdio: 'inherit' });
    if (r.error || r.status) console.log(`Could not run "t3 theme set ${path.basename(out, '.json')}": pick the theme in T3 Code under Settings → Appearance.`);
  } else console.log(`Pick it in T3 Code under Settings → Appearance, or run: t3 theme set ${path.basename(out, '.json')}`);
}

/** every theme in a folder through a range of settings: the result must still be a sound theme */
function check(fs, path, dir) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  const trials = [{}, { hue: 90 }, { hue: -140, saturation: 1.6 }, { saturation: 0 }, { accent: '#ff7a59', accent2: '#35c2a1', tint: '#3355ff' }, { glow: 0, trail: 0, backdrop: 0, emblem: false, motion: false }, { backdrop: 1.5, speed: 3, pace: 2, corners: 2, glow: 1, trail: 1 }, { backdrop: 0.4, speed: 0.25, pace: 0.5, corners: 0 },
    { shadows: 0, lines: 0, wash: 0, bounce: 0, cardCorners: 0, controlCorners: 0, buttonCorners: 0 }, { shadows: 2, lines: 2.5, wash: 30, bounce: 0.6, cardCorners: 32, controlCorners: 24, buttonCorners: 24, pills: true, glass: true, glaze: true, outline: true },
    { font: 'rounded', readingFont: 'serif', headingFont: 'Georgia, serif', codeFont: 'JetBrains Mono', textSize: 1.2, leading: 1.8 }, { colors: 'dark.canvas=#101014,light.canvas=#fbfaf7,text=#808080' }];
  trials.push({ effects: 'none' }, { effects: 'inlay-night-train,weather-shooting-stars,companion-ghost,rim-northern-arc,code-pressed' });
  const layer = { kind: 'Aurora', target: 'Conversation', mode: 'both', blend: 'normal', a: '#fa8763', b: '#e65bb9', x: 22, y: 24, angle: 140, opacity: 34, size: 82 };
  trials.push({ tokens: 'dark.terminalForeground=#abc123,light.border=#402c6045' },
    { codeSize: 16, weight: 650, tracking: 0.025, ligatures: false, messagePad: 16, messageWidth: 75, composerCorners: 23, rowCorners: 6 },
    { layers: JSON.stringify([layer, { ...layer, kind: 'Grid', target: 'Sidebar', mode: 'light', blend: 'multiply' }]) });
  let bad = 0, worst = 0;
  const fail = (f, t, why) => { bad++; console.log(`✗ ${f} ${JSON.stringify(t)}: ${why}`); };
  for (const f of files) {
    const text = fs.readFileSync(path.join(dir, f), 'utf8'), theme = JSON.parse(text);
    const recipe = defaultEffects(theme);
    if (!recipe || !theme.css.includes(mixCSS(recipe))) fail(f, 'presets', 'shipped CSS and the editable mix differ');
    for (const t of trials) {
      let out;
      try { out = customize(theme, t); } catch (e) { fail(f, t, e.message); continue; }
      if (!Object.keys(t).length && JSON.stringify(out) !== JSON.stringify(theme)) fail(f, t, 'no settings must change nothing');
      if (t.effects && defaultEffects(out) !== (t.effects === 'none' ? '' : t.effects)) fail(f, t, 'preset replacement failed');
      if (t.motion === false && /@keyframes ts-/.test(out.css)) fail(f, t, 'animated preset when motion is disabled');
      if (t.tokens) {
        const expected = structuredClone(roles(theme));
        expected.dark.terminalForeground = '#abc123';
        expected.light.border = '#402c6045';
        if (JSON.stringify(roles(out)) !== JSON.stringify(expected)) fail(f, t, 'exact edits must change only the requested roles');
      }
      if (t.layers && (!out.css.includes('radial-gradient(ellipse 82%') || !out.css.includes(':root:not(.dark) [data-slot="sidebar-inner"]{background:linear-gradient') || !out.css.includes('background-blend-mode:multiply,multiply'))) fail(f, t, 'missing fills or blend modes');
      if (out.css.length > CSS_LIMIT) fail(f, t, `css ${out.css.length}`);
      if (out.name.length > NAME_LIMIT) fail(f, t, `name ${out.name.length} characters: ${out.name}`);
      if (customId(f.replace(/\.json$/, ''), t).length > NAME_LIMIT) fail(f, t, 'file name too long');
      let depth = 0; for (const ch of out.css.replace(PICTURE, '')) { if (ch === '{') depth++; else if (ch === '}') depth--; }
      if (depth) fail(f, t, 'unbalanced braces');
      for (const m of out.css.matchAll(PICTURE)) { try { const svg = decodeURIComponent(m[0].slice(24, -2)); if (!svg.startsWith('<svg') || !svg.endsWith('</svg>')) throw new Error('not an svg'); } catch (e) { fail(f, t, `picture: ${e.message}`); break; } }
      // recolouring must leave every colour as bright as it was (single colours are taken as given)
      for (const [mode, was] of t.colors || t.tokens ? [] : palettes(theme)) {
        const now = mode === theme.appearance || !out.variants?.[mode] ? out.colors : out.variants[mode], canvas = parseColor(was.canvas);
        for (const k of Object.keys(was)) {
          const x = parseColor(was[k]), y = parseColor(now[k]);
          if (!x || !y) continue;
          if (ACCENT_ROLES.includes(k) && t.accent) { if (!/\/|#[0-9a-f]{8}$/i.test(was[k]) && contrast(y, canvas) < Math.min(4.5, contrast(x, canvas)) - 0.15) fail(f, t, `${mode} ${k}: ${was[k]} → ${now[k]} is ${contrast(y, canvas).toFixed(2)}:1 on the canvas (was ${contrast(x, canvas).toFixed(2)})`); continue; }
          const d = Math.abs(contrast(x, [0, 0, 0]) - contrast(y, [0, 0, 0])) / contrast(x, [0, 0, 0]);
          worst = Math.max(worst, d);
          if (d > 0.03) fail(f, t, `${mode} ${k}: ${was[k]} → ${now[k]} changed brightness by ${(d * 100).toFixed(1)}%`);
        }
      }
    }
  }
  // Exercise every option with a custom speed and a trigger, including artwork URLs.
  for (const e of EFFECTS) {
    const recipe = writeEffects([{ id: e.id, rate: 125, amount: 80, trigger: 'focus' }]);
    const css = mixCSS(recipe);
    if (defaultEffects({ css }) !== recipe || /undefined|NaN/.test(css)) fail(e.id, recipe, 'invalid preset output');
    if (mixCSS(recipe, { motion: false }).includes('@keyframes')) fail(e.id, recipe, 'motion did not stop');
  }
  for (const invalid of ['unknown', 'box-breathe,box-rise', 'rim-comet:10', 'halo-hearth:100:100:red', 'weather-pollen:100:200']) {
    try { readEffects(invalid); fail('presets', invalid, 'accepted an invalid choice'); } catch {}
  }
  const boundary = { css: ' '.repeat(CSS_LIMIT) };
  customize(boundary);
  try { customize({ css: boundary.css + ' ' }); fail('limit', CSS_LIMIT, 'accepted oversized CSS'); }
  catch (error) { if (!error.message.includes(String(CSS_LIMIT))) throw error; }
  // built from parts: every theme's colours with the backdrop, motion and shape of three others
  const all = files.map((f) => [f.replace(/\.json$/, ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]);
  // Count choices at default settings. A component can be left empty. Each selected
  // preset appends its own CSS and recipe ID, so the longest mix bounds all subsets.
  const slots = Object.keys(EFFECT_SLOTS).map(slot => EFFECTS.filter(e => e.slot === slot));
  const choices = slots.reduce((count, group) => count * BigInt(group.length + 1), 1n);
  const size = e => mixCSS(e.id, DEFAULTS).length;
  const longest = slots.filter(group => group.length)
    .map(group => group.reduce((a, b) => size(a) >= size(b) ? a : b).id).join(',');
  const mixLength = mixCSS(longest, DEFAULTS).length;
  let maxCSS = 0;
  for (const [id, theme] of all) {
    const upperBound = customize(theme, { effects: 'none' }).css.length + mixLength;
    maxCSS = Math.max(maxCSS, upperBound);
    if (upperBound > CSS_LIMIT) fail(id, longest, 'cannot guarantee all preset combinations fit');
    else if (customize(theme, { effects: longest }).css.length !== upperBound) fail(id, longest, 'unexpected preset CSS size');
  }
  if (!bad) {
    const total = (choices * BigInt(all.length)).toLocaleString('en-US');
    console.log(`${total} possible preset combinations across ${all.length} themes (maximum ${maxCSS} CSS characters)`);
  }
  all.forEach(([id, theme], i) => {
    const [s1, s2, s3] = [7, 61, 113].map((k) => all[(i + k) % all.length]);
    const what = `${id} + ${s1[0]}, ${s2[0]}, ${s3[0]}`;
    let out;
    try { out = customize(compose(theme, { scene: s1[1], feel: s2[1], form: s3[1] }, { own: i % 2 === 0 }), i % 3 ? {} : { hue: 30, corners: 1.4 }); } catch (e) { fail(what, '', e.message); return; }
    if (out.css.length > CSS_LIMIT) fail(what, '', `css ${out.css.length}`);
    if (out.name.length > NAME_LIMIT) fail(what, '', `name ${out.name.length} characters: ${out.name}`);
    if (mixId(id, { scene: s1[0], feel: s2[0], form: s3[0] }).length > NAME_LIMIT) fail(what, '', 'file name too long');
    let depth = 0; for (const ch of out.css.replace(PICTURE, '')) { if (ch === '{') depth++; else if (ch === '}') depth--; }
    if (depth) fail(what, '', 'unbalanced braces');
  });
  console.log(`${files.length} themes × ${trials.length} settings, and ${files.length} built from parts: ${bad ? `${bad} problems` : 'all sound'} (largest brightness drift ${(worst * 100).toFixed(2)}%)`);
  if (bad) process.exitCode = 1;
}

if (typeof process !== 'undefined' && process.argv?.[1] && (process.argv[1] === '-' || /customize\.mjs$/.test(process.argv[1]))) {
  main(process.argv.slice(2)).catch((e) => { console.error(`customize: ${e.message}`); process.exitCode = 1; });
}
