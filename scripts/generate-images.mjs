import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { site } from "../src/data/site.ts";
import { ui } from "../src/i18n/ui.ts";
import {
  color,
  fit,
  fonts,
  ligaturePaths,
  text,
  tracking,
} from "./text-paths.mjs";

/**
 * Social card and icons, rendered from SVG templates with the site fonts.
 *
 *   npm run images
 *
 * Text is drawn as paths (see scripts/text-paths.mjs), then resvg
 * rasterizes the SVG. The SVGs and PNGs are committed under public/images/:
 * run this again after changing a tagline in src/i18n/ui.ts, a color token
 * or a font.
 */

/**
 * Overline: uppercase JetBrains Mono, 30px by default (10px in a 400px
 * wide chat preview), shrunk to fit `width` when given.
 */
function overline(value, { lang, width, size = 30, ...options }) {
  const label = value.toLocaleUpperCase(lang);
  const fitted = width
    ? fit(label, fonts.mono, size, width, tracking.overline)
    : size;
  return text(label, {
    font: fonts.mono,
    size: fitted,
    letterSpacing: tracking.overline,
    ...options,
  });
}

/**
 * The A∀ ligature as two path elements, see `ligaturePaths`: the A in the
 * color `a`, the turned A (∀) on top of it in `turned`. `size` and `scale`
 * fit the mark.
 */
function ligature(size, scale, { a, turned }) {
  const mark = ligaturePaths(size, scale);
  return `<path fill="${a}" d="${mark.a}"/>
  <path fill="${turned}" d="${mark.turned}"/>`;
}

const W = 1200;
const H = 630;
const M = 80;

function socialCard(lang) {
  const t = ui[lang];
  const [name, tagline] = t["meta.homeTitle"].split(" | ");
  if (name !== site.name || !tagline) {
    throw new Error(`Unexpected meta.homeTitle for ${lang}`);
  }
  const width = W - 2 * M;
  const nameSize = fit(name, fonts.display, 132, width, tracking.display);
  const taglineSize = fit(tagline, fonts.displayItalic, 64, width, -0.01);
  const mark = 112; // width of the ligature
  const top = M + 10; // overline baseline, level with the mark's center
  const rule = 470;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${color.bg}"/>
  <rect width="${W}" height="8" fill="${color.accent}"/>
  <g transform="translate(${W - M - mark} ${top - 11 - mark / 2})">
    ${ligature(mark, 1, { a: color.text, turned: color.accent })}
  </g>
  ${overline(t["meta.discipline"], { lang, x: M, y: top, width: width - mark - 40, fill: color.muted })}
  ${text(name, { font: fonts.display, size: nameSize, x: M - 4, y: 320, fill: color.text, letterSpacing: tracking.display })}
  ${text(tagline, { font: fonts.displayItalic, size: taglineSize, x: M - 2, y: 320 + taglineSize * 1.45, fill: color.accent, letterSpacing: -0.01 })}
  <rect x="${M}" y="${rule}" width="${width}" height="1" fill="${color.border}"/>
  <rect x="${M}" y="${rule - 1}" width="64" height="3" fill="${color.accent}"/>
  ${overline(new URL(site.url).host, { lang, x: M, y: H - M + 4, size: 32, fill: color.text })}
</svg>
`;
}

/**
 * Favicon: the A∀ ligature on a rounded tile, in the light theme colors.
 * The mark fills 90% of the tile, and a stroke in each letter's own color
 * thickens the Newsreader hairlines, which vanish at small sizes. At 16px
 * the ligature is coarse but keeps its shape; tabs on high-density screens
 * draw the icon at 32px, where it reads clearly.
 * With `dark`, the SVG switches to the dark theme colors on a dark browser
 * theme (raster icons cannot, they keep the light colors).
 */
function favicon({ dark = false } = {}) {
  const size = 64;
  const mark = ligaturePaths(size, 0.9);
  return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <style>
    .tile { fill: ${color.bg}; }
    .a { fill: ${color.text}; stroke: ${color.text}; }
    .turned { fill: ${color.accent}; stroke: ${color.accent}; }${
      dark
        ? `
    @media (prefers-color-scheme: dark) {
      .tile { fill: ${color.bgDark}; }
      .a { fill: ${color.textDark}; stroke: ${color.textDark}; }
      .turned { fill: ${color.accentDark}; stroke: ${color.accentDark}; }
    }`
        : ""
    }
  </style>
  <rect class="tile" width="${size}" height="${size}" rx="14"/>
  <g stroke-width="2" stroke-linejoin="round">
    <path class="a" d="${mark.a}"/>
    <path class="turned" d="${mark.turned}"/>
  </g>
</svg>
`;
}

/**
 * Apple touch icon: opaque and square, iOS applies its own mask. The
 * ligature is drawn in the dark theme colors, at 64% of the width.
 */
function touchIcon() {
  const size = 180;
  return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" fill="${color.bgDark}"/>
  ${ligature(size, 0.64, { a: color.textDark, turned: color.accentDark })}
</svg>
`;
}

/**
 * The ligature for the site header. The viewBox is the box of the mark. The
 * classes `ligature-a` and `ligature-turned` let the header style set the
 * two colors from the theme tokens (see SiteHeader.astro); the fills here
 * are the fallback when no style applies.
 */
function headerLigature() {
  const size = 64;
  const mark = ligaturePaths(size, 1);
  const n = (value) => String(Math.round(value * 100) / 100);
  const top = (size - mark.height) / 2;
  return `<svg viewBox="0 ${n(top)} ${size} ${n(mark.height)}" xmlns="http://www.w3.org/2000/svg">
  <path class="ligature-a" fill="currentColor" d="${mark.a}"/>
  <path class="ligature-turned" fill="currentColor" d="${mark.turned}"/>
</svg>
`;
}

const png = (svg, width) =>
  new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: { loadSystemFonts: false },
  })
    .render()
    .asPng();

/**
 * /favicon.ico for clients without SVG icons (crawlers, link previews,
 * older browsers), which request it at the root by default. An ICO file is
 * a 6-byte header, a 16-byte entry per image and the images themselves,
 * stored as PNG (supported since Windows Vista).
 */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + 16 * index;
    header.writeUInt8(size, entry); // width
    header.writeUInt8(size, entry + 1); // height
    header.writeUInt16LE(1, entry + 4); // color planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

const out = (file) => resolve("public", file);

writeFileSync(out("images/og-default.png"), png(socialCard("en"), W));
writeFileSync(out("images/og-default.fr.png"), png(socialCard("fr"), W));
writeFileSync(out("images/favicon.svg"), favicon({ dark: true }));
writeFileSync(
  out("favicon.ico"),
  ico([16, 32, 48].map((size) => ({ size, data: png(favicon(), size) }))),
);
writeFileSync(out("images/apple-touch-icon.png"), png(touchIcon(), 180));
writeFileSync(resolve("src/assets/monogram.svg"), headerLigature());
console.log("Wrote the social cards and icons in public/ and src/assets/.");
