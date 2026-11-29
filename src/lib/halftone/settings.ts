export type SavedQr = {
  text?: string;
  ec?: string;
  version?: number;
  quiet?: boolean;
  transparent?: boolean;
  dither?: string;
  ink?: string;
  paper?: string;
  photoColours?: boolean;
  size?: number;
};

const KEY = 'halftone-qr';
const HEX = /^#[0-9a-f]{6}$/i;
const ECS = ['L', 'M', 'Q', 'H'];
const DITHERS = ['floyd', 'bayer', 'none'];
const SIZES = [512, 1024, 2048, 4096];

function read(): SavedQr {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const v = JSON.parse(raw);
    return v && typeof v === 'object' ? (v as SavedQr) : {};
  } catch {
    return {};
  }
}

// Every value is checked against the options this page actually offers, so torn
// storage falls back to the control's own default instead of a broken state.
export function loadQr(): SavedQr {
  const v = read();
  const out: SavedQr = {};
  if (typeof v.text === 'string' && v.text.trim()) out.text = v.text;
  if (typeof v.ec === 'string' && ECS.includes(v.ec)) out.ec = v.ec;
  if (typeof v.version === 'number' && v.version >= 0 && v.version <= 40) out.version = v.version;
  if (typeof v.quiet === 'boolean') out.quiet = v.quiet;
  if (typeof v.transparent === 'boolean') out.transparent = v.transparent;
  if (typeof v.dither === 'string' && DITHERS.includes(v.dither)) out.dither = v.dither;
  if (typeof v.ink === 'string' && HEX.test(v.ink)) out.ink = v.ink;
  if (typeof v.paper === 'string' && HEX.test(v.paper)) out.paper = v.paper;
  if (typeof v.photoColours === 'boolean') out.photoColours = v.photoColours;
  if (typeof v.size === 'number' && SIZES.includes(v.size)) out.size = v.size;
  return out;
}

export function saveQr(value: SavedQr): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // Private mode or a full quota: the tool still works without remembering.
  }
}
