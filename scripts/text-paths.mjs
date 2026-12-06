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
  borderDark: "#2f3036", // --color-border, dark theme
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

/**
 * Fraction of the glyph width by which the turned letter is shifted right of
 * the first one. The thick right leg of the A and the thick left leg of the
 * turned A have the same slope. At about 0.29 they coincide; at 0.48 they
 * overlap in part, so the middle stroke shows a band of each color. The
 * owner chose 0.48 for that two-color band.
 */
const LIGATURE_SHIFT = 0.48;

/**
 * Outline of the monogram "A" with its crossbar moved up to half the cap
 * height, so that the turned copy has its crossbar at the same height.
 *
 * The outline is read from the font, not hard-coded. The "A" of Newsreader
 * 700 has two contours: the outer one (a polygon of "L" commands) and the
 * counter, the triangle hole above the crossbar. The two inner edges of the
 * legs are the sides of the counter. The crossbar bottom edge is the only
 * horizontal edge of the outer contour between the baseline and the counter
 * base. The function throws if the outline has another structure, so that a
 * font update cannot silently break the logo.
 *
 * Returns the commands in font units (y points up) and the bounding box.
 */
function alignedOutline() {
  const glyph = fonts.monogram.charToGlyph("A");
  const box = glyph.getBoundingBox();
  const commands = glyph.path.commands.map((c) => ({ ...c }));
  const fail = (reason) => {
    throw new Error(
      `The monogram "A" does not have the expected outline (${reason}). ` +
        "Update alignedOutline() in scripts/text-paths.mjs after a font change.",
    );
  };
  const closes = commands.flatMap((c, i) => (c.type === "Z" ? [i] : []));
  if (
    closes.length !== 2 ||
    closes[1] !== commands.length - 1 ||
    commands[0].type !== "M" ||
    commands[closes[0] + 1]?.type !== "M" ||
    commands.some((c) => !["M", "L", "Z"].includes(c.type))
  ) {
    fail("expected two closed polygons");
  }
  const outer = commands.slice(0, closes[0]);
  const counterStart = closes[0] + 1;
  const counter = commands.slice(counterStart, closes[1]);
  // The counter is a triangle, closed explicitly: M, L, L, L back to M.
  if (
    counter.length !== 4 ||
    counter[3].x !== counter[0].x ||
    counter[3].y !== counter[0].y ||
    counter[0].y !== counter[1].y
  ) {
    fail("expected a triangular counter with a horizontal base");
  }
  // Copies: the counter points move below, the inner edges must not.
  const [counterLeft, counterRight, apex] = counter.map((c) => ({ ...c }));
  if (!(
    counterLeft.x < apex.x &&
    apex.x < counterRight.x &&
    apex.y > counterLeft.y
  )) {
    fail("the counter does not point up");
  }
  const counterBase = counterLeft.y;
  const leftInner = (y) =>
    counterLeft.x +
    ((apex.x - counterLeft.x) * (y - counterBase)) / (apex.y - counterBase);
  const rightInner = (y) =>
    counterRight.x +
    ((apex.x - counterRight.x) * (y - counterBase)) / (apex.y - counterBase);
  // Crossbar bottom edge: two consecutive outer points at the same height,
  // above the baseline and below the counter, lying on the inner leg edges.
  const edges = [];
  for (let i = 1; i < outer.length - 1; i += 1) {
    const [from, to] = [outer[i], outer[i + 1]];
    if (from.y === to.y && from.y > box.y1 && from.y < counterBase) {
      edges.push(i);
    }
  }
  if (edges.length !== 1) fail("no unique crossbar bottom edge");
  const [right, left] = [outer[edges[0]], outer[edges[0] + 1]];
  const onEdge = (point, x) => Math.abs(point.x - x(point.y)) <= 2;
  if (
    right.x < left.x ||
    !onEdge(right, rightInner) ||
    !onEdge(left, leftInner)
  ) {
    fail("the crossbar does not meet the inner leg edges");
  }
  const crossbar = counterBase - right.y;
  const shift = (box.y2 - box.y1) / 2 - (right.y + counterBase) / 2 + box.y1;
  const bottom = right.y + shift;
  const top = counterBase + shift;
  if (!(top + crossbar < apex.y)) fail("the aligned crossbar reaches the apex");
  Object.assign(right, { x: rightInner(bottom), y: bottom });
  Object.assign(left, { x: leftInner(bottom), y: bottom });
  // The base of the counter: its two points and the closing point.
  Object.assign(counter[0], { x: leftInner(top), y: top });
  Object.assign(counter[1], { x: rightInner(top), y: top });
  Object.assign(counter[3], { x: leftInner(top), y: top });
  return { commands, box };
}

/**
 * Path data of the A∀ ligature, the site logo: the monogram "A" and a
 * copy turned by 180 degrees, "∀" (the logic symbol "for all"). Initials
 * A A, read as "for all A".
 *
 * Both letters have the glyph outline of the monogram, with the crossbar at
 * half the cap height so that it stays level in the turned copy. The turned
 * letter is shifted right by 0.48 glyph widths. Draw `turned` after `a` and
 * give them two colors: the text color for `a`, the accent for `turned`.
 *
 * The mark is centered in a square of side `size` at the origin. Its width is
 * `scale * size`, its height follows from the proportions (about 0.575 of the
 * width). Returns the two path data strings, and the width and height of
 * the mark in the units of `size`.
 *
 * It is not used for the favicons: at 16 pixels the ligature is illegible,
 * they keep the single "A" (see monogramPath).
 */
export function ligaturePaths(size, scale = 0.64) {
  const { commands, box } = alignedOutline();
  const glyphWidth = box.x2 - box.x1;
  const glyphHeight = box.y2 - box.y1;
  const offset = LIGATURE_SHIFT * glyphWidth;
  const k = (size * scale) / (glyphWidth + offset);
  const left = (size - (glyphWidth + offset) * k) / 2;
  const top = (size - glyphHeight * k) / 2;
  const draw = (turn, dx) => ({
    commands: commands.map((c) => {
      if (c.type === "Z") return c;
      // Box coordinates, y down; the turn is about the centre of the box.
      let x = c.x - box.x1;
      let y = box.y2 - c.y;
      if (turn) {
        x = glyphWidth - x;
        y = glyphHeight - y;
      }
      return { type: c.type, x: left + (x + dx) * k, y: top + y * k };
    }),
  });
  return {
    a: pathData(draw(false, 0)),
    turned: pathData(draw(true, offset)),
    width: (glyphWidth + offset) * k,
    height: glyphHeight * k,
  };
}
