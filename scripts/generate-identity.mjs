import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { site } from "../src/data/site.ts";
import { businessCard } from "./generate-business-card.mjs";
import {
  color,
  fonts,
  ligaturePaths,
  measure,
  textPath,
  tracking,
} from "./text-paths.mjs";

/**
 * Visual identity kit: logo variants, icons and an identity board.
 *
 *   npm run identity
 *
 * Writes, in identity/:
 * - logo/: the A∀ logo for light and dark backgrounds, in one color (black
 *   and white), the logo with the name (lockup), and square and round icons.
 *   Each file is an SVG, with a PNG beside it.
 * - board.svg and board.png: the logo, the colors, the typefaces and the
 *   business card on one page.
 *
 * The business card has its own script (scripts/generate-business-card.mjs);
 * `npm run identity` runs both. Like the other generators, all text is drawn
 * as paths, so the files depend on the pinned font packages only.
 */

const dir = resolve("identity");
const PNG_WIDTH = 1024;

/** Colors of the two letters, per background. */
const palettes = {
  light: { a: color.text, turned: color.accent, bg: color.bg },
  dark: { a: color.textDark, turned: color.accentDark, bg: color.bgDark },
  black: { a: "#000000", turned: "#000000" },
  white: { a: "#ffffff", turned: "#ffffff" },
};

/** Height of the logo over its width. */
const RATIO = ligaturePaths(100, 1).height / 100;

/** The logo, `size` wide, with its top left corner at (x, y). */
function mark(size, palette, x = 0, y = 0) {
  const { a, turned, height } = ligaturePaths(size, 1);
  const top = (size - height) / 2;
  return {
    height,
    svg: `<g transform="translate(${x} ${y - top})"><path fill="${palette.a}" d="${a}"/><path fill="${palette.turned}" d="${turned}"/></g>`,
  };
}

const document = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${body}\n</svg>\n`;

/** The logo alone, with a margin of a tenth of its width. */
function logo(palette) {
  const width = 1000;
  const margin = 100;
  const { height, svg } = mark(width, palette, margin, margin);
  return document(width + 2 * margin, Math.round(height + 2 * margin), svg);
}

/** The logo then the name in Newsreader, on one line. */
function lockup(palette) {
  const markWidth = 400;
  const margin = 60;
  const { height, svg } = mark(markWidth, palette, margin, margin);
  // The capitals of the name are half as tall as the logo and centered on
  // it, so the logo stays the main element.
  const capHeight =
    fonts.display.tables.os2.sCapHeight / fonts.display.unitsPerEm;
  const size = (0.5 * height) / capHeight;
  const x = margin + markWidth + 0.35 * height;
  const nameWidth = measure(site.name, fonts.display, size, tracking.display);
  const name = textPath(site.name, {
    font: fonts.display,
    size,
    x,
    y: margin + 0.75 * height,
    letterSpacing: tracking.display,
  });
  return document(
    Math.round(x + nameWidth + margin),
    Math.round(height + 2 * margin),
    `${svg}<path fill="${palette.a}" d="${name}"/>`,
  );
}

/** Square or round icon: the logo on a tile, 64% of its width. */
function icon(palette, shape) {
  const size = 1024;
  const width = 0.64 * size;
  const { svg } = mark(
    width,
    palette,
    (size - width) / 2,
    (size - width * RATIO) / 2,
  );
  const tile =
    shape === "round"
      ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${palette.bg}"/>`
      : `<rect width="${size}" height="${size}" fill="${palette.bg}"/>`;
  return document(size, size, `${tile}${svg}`);
}

/** Uppercase label in JetBrains Mono. */
const label = (value, x, y, fill, size = 18, anchor = "start") =>
  `<path fill="${fill}" d="${textPath(value.toUpperCase(), {
    font: fonts.mono,
    size,
    x,
    y,
    anchor,
    letterSpacing: tracking.overline,
  })}"/>`;

/** One side of the business card at the trim size, `width` wide. */
function card(shapes, x, y, width) {
  const paths = shapes
    .map(({ fill, d }) => `<path fill="${fill}" d="${d}"/>`)
    .join("");
  const height = (width * 55) / 85;
  // The card has the board background: a thin outline shows the trim edge.
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="3 3 85 55">${paths}</svg><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="none" stroke="${color.borderDark}" stroke-width="2"/>`;
}

function board() {
  const W = 1600;
  const H = 1130;
  const M = 64;
  const muted = color.mutedDark;
  const parts = [`<rect width="${W}" height="${H}" fill="${color.bgDark}"/>`];

  // Title.
  parts.push(label(`${site.name} · Visual identity`, M, M + 14, muted));

  // Logo on dark and on light.
  const panelW = 700;
  const panelH = 360;
  const panelY = M + 48;
  for (const [i, name] of ["dark", "light"].entries()) {
    const palette = palettes[name];
    const x = M + i * (panelW + 72);
    parts.push(
      `<rect x="${x}" y="${panelY}" width="${panelW}" height="${panelH}" rx="20" fill="${palette.bg}" stroke="${color.borderDark}"/>`,
    );
    const width = 360;
    const top = panelY + (panelH - width * RATIO) / 2;
    parts.push(mark(width, palette, x + (panelW - width) / 2, top).svg);
    parts.push(
      label(`Logo, ${name} background`, x, panelY + panelH + 32, muted, 14),
    );
  }

  // Colors.
  const swatchY = panelY + panelH + 80;
  parts.push(label("Colors", M, swatchY, muted, 14));
  const swatches = [
    ["Accent", color.accent],
    ["Accent, dark", color.accentDark],
    ["Text", color.text],
    ["Text, dark", color.textDark],
    ["Background", color.bg],
    ["Background, dark", color.bgDark],
  ];
  const swatchW = 150;
  swatches.forEach(([name, value], i) => {
    const x = M + i * (swatchW + 20);
    parts.push(
      `<rect x="${x}" y="${swatchY + 20}" width="${swatchW}" height="90" rx="12" fill="${value}" stroke="${color.borderDark}"/>`,
      label(name, x, swatchY + 140, color.textDark, 13),
      label(value, x, swatchY + 162, muted, 13),
    );
  });

  // Typefaces.
  const typeX = M + 6 * (swatchW + 20) + 40;
  parts.push(label("Typefaces", typeX, swatchY, muted, 14));
  parts.push(
    `<path fill="${color.textDark}" d="${textPath("Newsreader", {
      font: fonts.display,
      size: 64,
      x: typeX,
      y: swatchY + 80,
      letterSpacing: tracking.display,
    })}"/>`,
    `<path fill="${color.accentDark}" d="${textPath("Display, italic accents", {
      font: fonts.displayItalic,
      size: 26,
      x: typeX,
      y: swatchY + 118,
    })}"/>`,
    `<path fill="${color.textDark}" d="${textPath("JetBrains Mono", {
      font: fonts.mono,
      size: 30,
      x: typeX,
      y: swatchY + 168,
    })}"/>`,
  );

  // Business card, front and back.
  const cardY = swatchY + 220;
  parts.push(label("Business card, 85 × 55 mm", M, cardY, muted, 14));
  const { front, back } = businessCard();
  const cardW = 420;
  parts.push(card(front, M, cardY + 20, cardW));
  parts.push(card(back, M + cardW + 40, cardY + 20, cardW));

  // Address.
  parts.push(
    label(new URL(site.url).host, W - M, H - M, color.textDark, 18, "end"),
  );
  return document(W, H, parts.join("\n"));
}

const png = (svg, width) =>
  new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: { loadSystemFonts: false },
  })
    .render()
    .asPng();

/** Writes `name`.svg and `name`.png in identity/`folder`. */
function write(folder, name, svg, width = PNG_WIDTH) {
  const path = resolve(dir, folder);
  mkdirSync(path, { recursive: true });
  writeFileSync(resolve(path, `${name}.svg`), svg);
  writeFileSync(resolve(path, `${name}.png`), png(svg, width));
}

for (const name of ["light", "dark", "black", "white"]) {
  write("logo", `logo-${name}`, logo(palettes[name]));
}
for (const name of ["light", "dark"]) {
  write("logo", `lockup-${name}`, lockup(palettes[name]), 2048);
  write("logo", `icon-square-${name}`, icon(palettes[name], "square"));
  write("logo", `icon-round-${name}`, icon(palettes[name], "round"));
}
write(".", "board", board(), 3200);
console.log("Wrote the identity kit in identity/.");
