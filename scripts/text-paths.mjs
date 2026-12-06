import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import opentype from "opentype.js";

/**
 * Text drawn as SVG paths with the site fonts, shared by the image
 * generators (scripts/generate-images.mjs, scripts/generate-business-card.mjs).
 *
 * Text is laid out with opentype.js (kerning included) and drawn as paths,
 * so the output depends on the pinned font files only, never on the fonts
 * installed on the machine. Coordinates have no unit: they are pixels in the
 * social card and millimetres on the business card.
 */

const require = createRequire(import.meta.url);
function font(file) {
  const bytes = readFileSync(require.resolve("@fontsource/" + file));
  return opentype.parse(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  );
}
export const fonts = {
  display: font("newsreader/files/newsreader-latin-500-normal.woff"),
  displayItalic: font("newsreader/files/newsreader-latin-400-italic.woff"),
  monogram: font("newsreader/files/newsreader-latin-700-normal.woff"),
  mono: font("jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff"),
};

/** sRGB equivalents of the color tokens in src/styles/tokens.css. */
export const color = {
  bg: "#fdfdff", // --color-bg
  surface: "#f5f7fb", // --color-surface
  text: "#1e2f41", // --color-text
  muted: "#4d5969", // --color-text-muted
  subtle: "#626975", // --color-text-subtle
  border: "#dbdee5", // --color-border
  accent: "#334fb8", // --color-accent
  accentDark: "#a1b1ff", // --color-accent, dark theme
  bgDark: "#1a1a1e", // --color-bg, dark theme
  textDark: "#e3e4ea", // --color-text, dark theme
  mutedDark: "#adb1bb", // --color-text-muted, dark theme
  subtleDark: "#8e929c", // --color-text-subtle, dark theme
};

/**
 * Tracking in em. Display matches --tracking-display in tokens.css; the
 * overline is tighter than --tracking-overline, since the social card is
 * mostly seen as a thumbnail about a third of its size, where wide tracking
 * breaks the words apart.
 */
export const tracking = { display: -0.035, overline: 0.08 };

/**
 * Path data of one line of text. `x` is the left edge, or the right edge
 * with `anchor: "end"`; `y` is the baseline. The last glyph carries no
 * tracking, so right-aligned text ends exactly at `x`.
 */
export function textPath(
  value,
  { font, size, x, y, letterSpacing = 0, anchor = "start" },
) {
  const options = { kerning: true, letterSpacing };
  const width = measure(value, font, size, letterSpacing);
  const left = anchor === "end" ? x - width : x;
  return pathData(font.getPath(value, left, y, size, options));
}

/** One line of text as an SVG path element, see `textPath`. */
export function text(value, { fill, ...options }) {
  return `<path fill="${fill}" d="${textPath(value, options)}"/>`;
}

/**
 * SVG path data from opentype.js commands. Path#toPathData is not used: its
 * number formatting emits "NaN" for some coordinates in opentype.js 2.0.0.
 */
export function pathData(path) {
  const n = (value) => String(Math.round(value * 100) / 100);
  return path.commands
    .map((c) => {
      if (c.type === "Z") return "Z";
      if (c.type === "Q") return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
      if (c.type === "C") {
        return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
      }
      return `${c.type}${n(c.x)} ${n(c.y)}`;
    })
    .join("");
}

export function measure(value, font, size, letterSpacing = 0) {
  const end = font.forEachGlyph(
    value,
    0,
    0,
    size,
    {
      kerning: true,
      letterSpacing,
    },
    () => {},
  );
  return end - letterSpacing * size;
}

/** Largest size up to `max` at which `value` fits in `width`. */
export function fit(value, font, max, width, letterSpacing = 0) {
  return Math.min(
    max,
    (max * width) / measure(value, font, max, letterSpacing),
  );
}

/**
 * Path data of the monogram "A" centered in a square of side `size` at the
 * origin. `scale` is the glyph height over `size`.
 */
export function monogramPath(size, scale = 0.72) {
  const glyph = fonts.monogram.charToGlyph("A");
  const box = glyph.getBoundingBox();
  const em = fonts.monogram.unitsPerEm;
  const fontSize = (size * scale * em) / (box.y2 - box.y1);
  const k = fontSize / em;
  const x = (size - (box.x2 - box.x1) * k) / 2 - box.x1 * k;
  // Font units point up: the glyph top sits at baseline - y2 * k.
  const baseline = (size - (box.y2 - box.y1) * k) / 2 + box.y2 * k;
  return pathData(glyph.getPath(x, baseline, fontSize));
}
