// A school's look in the venues: color, lettering color, short name, and logo.
// Logos are bundled in img/logos/ (tools/fetch-logos.py) because striv.tv's image files can't be
// drawn into 3D from another site. A school without a bundled logo shows its abbreviation.
import { defaultBrand } from "./venues/common.js";

// Resolve app-relative paths against the app's root (this file lives in js/).
const ROOT = new URL("../", import.meta.url);
let colorsP = null, indexP = null;
const imageCache = new Map();

function loadJSON(path, fallback) {
  return fetch(new URL(path, ROOT)).then((r) => (r.ok ? r.json() : fallback)).catch(() => fallback);
}
function colors() { return colorsP || (colorsP = loadJSON("data/school-colors.json", { accent: {}, channels: {}, names: {} })); }
function logoIndex() { return indexP || (indexP = loadJSON("img/logos/index.json", {})); }

export function loadImage(src) {
  if (!src) return Promise.resolve(null);
  const url = new URL(src, ROOT).href;
  if (!imageCache.has(url)) {
    imageCache.set(url, new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img.naturalWidth ? img : null);
      img.onerror = () => resolve(null);
      img.src = url;
    }));
  }
  return imageCache.get(url);
}

function initials(name) {
  return String(name || "").split(/\s+/).filter(Boolean).slice(0, 3).map((w) => w[0]).join("").toUpperCase();
}

// Dark lettering on light school colors, white on dark ones.
function lettering(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? "#111117" : "#ffffff";
}

export async function getBrand(school, { index } = {}) {
  if (!school) return { ...defaultBrand };
  const [c, idx] = await Promise.all([colors(), index ? Promise.resolve(index) : logoIndex()]);
  const fromLogo = (/Logo-([^.\/?]+)\./.exec(school.logo || "") || [])[1];
  const known = c.channels[school.slug] || c.names[String(school.name || "").toLowerCase()] ||
    (fromLogo ? fromLogo.toUpperCase() : "");
  // Made-up initials can match another school's abbreviation, so only real ones pick a color.
  const abbr = known || initials(school.name) || defaultBrand.abbr;
  const primary = (known && c.accent[known]) || defaultBrand.primary;
  const logo = await loadImage(idx[school.slug]);
  return { primary, secondary: lettering(primary), name: school.name || defaultBrand.name, abbr, logo };
}

// The bundled logo for a school, or null.
export async function logoFor(slug) {
  const idx = await logoIndex();
  return loadImage(idx[slug]);
}
