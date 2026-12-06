import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { deflateSync } from "node:zlib";
import { encode } from "uqr";
import { site } from "../src/data/site.ts";
import {
  color,
  fit,
  fonts,
  ligaturePaths,
  textPath,
  tracking,
} from "./text-paths.mjs";

/**
 * Personal business card, front and back, for print.
 *
 *   npm run business-card
 *
 * Writes front.svg, back.svg and business-card.pdf (page 1 is the front,
 * page 2 the back) in identity/business-card/.
 *
 * - Size: 85 × 55 mm, the European standard, with a 3 mm bleed on each side,
 *   so every file is 91 × 61 mm. The PDF sets the TrimBox to the 85 × 55 mm
 *   card. Text and marks stay at least 5 mm inside the trim line.
 * - All text is drawn as paths (see scripts/text-paths.mjs): the files embed
 *   no fonts and print the same everywhere.
 * - Colors are the sRGB values of the site tokens. The PDF has no CMYK
 *   conversion: the printer converts the colors.
 * - Text is 8 pt or larger, the minimum that printers advise, and the light
 *   text on the dark background uses the medium weight.
 * - The QR code encodes the website URL, with error correction level M,
 *   0.7 mm modules and a light margin of 4 modules.
 *
 * Every shape is a filled path in millimetres, with the origin at the top
 * left corner of the bleed area. The same list of shapes gives the SVG and
 * the PDF, so the two outputs match.
 */

const W = 85; // card width, mm
const H = 55; // card height, mm
const BLEED = 3; // mm on each side
const SAFE = 5; // minimum distance from the trim line to text, mm
const MIN_TEXT = (8 * 25.4) / 72; // 8 pt, the smallest text printers advise, mm
const FULL_W = W + 2 * BLEED;
const FULL_H = H + 2 * BLEED;

const host = new URL(site.url).host;
const contacts = [
  site.email,
  "+33 7 81 85 08 69",
  short(site.social.github),
  short(site.social.linkedin),
];

/** URL without the scheme, the "www." prefix and the final slash. */
function short(url) {
  const { host, pathname } = new URL(url);
  return host.replace(/^www\./, "") + pathname.replace(/\/$/, "");
}
const title = "Software & security engineer";

/**
 * An easter egg, as in a capture the flag contest, for curious readers. The
 * back shows a URL in base64, in small grey type that looks like a key
 * fingerprint. The URL has no scheme, so it stays short to type: 21
 * characters, 28 in base64 and no "=" padding. It opens the /flag page of
 * the site, which adds a fake flag to its URL, "verifies" it, then plays a
 * rickroll.
 */
const flag = Buffer.from(`${host}/flag`).toString("base64");

/** Position on the card, in millimetres from the top left trim corner. */
const at = (value) => value + BLEED;

const rect = (x, y, w, h) =>
  `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;

/** Rectangle with rounded corners, the arcs drawn as cubic Béziers. */
function roundedRect(x, y, w, h, r) {
  const k = r * 0.5523; // control distance of a quarter circle
  return [
    `M${x + r} ${y}`,
    `L${x + w - r} ${y}`,
    `C${x + w - r + k} ${y} ${x + w} ${y + r - k} ${x + w} ${y + r}`,
    `L${x + w} ${y + h - r}`,
    `C${x + w} ${y + h - r + k} ${x + w - r + k} ${y + h} ${x + w - r} ${y + h}`,
    `L${x + r} ${y + h}`,
    `C${x + r - k} ${y + h} ${x} ${y + h - r + k} ${x} ${y + h - r}`,
    `L${x} ${y + r}`,
    `C${x} ${y + r - k} ${x + r - k} ${y} ${x + r} ${y}`,
    "Z",
  ].join("");
}

/** Path data scaled by `k` about the origin. Works on absolute M, L, Q, C, Z data. */
function scale(d, k) {
  return d.replace(/([MLQC])([^MLQCZ]*)/g, (_, command, args) => {
    const numbers = args
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    return command + numbers.map((n) => +(n * k).toFixed(3)).join(" ");
  });
}

/** Path data moved by (dx, dy). Works on the absolute M, L, Q, C, Z data used here. */
function translate(d, dx, dy) {
  return d.replace(/([MLQC])([^MLQCZ]*)/g, (_, command, args) => {
    const numbers = args
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    const moved = numbers.map((n, i) => +(n + (i % 2 ? dy : dx)).toFixed(3));
    return command + moved.join(" ");
  });
}

/** Overline: uppercase JetBrains Mono with the overline tracking. */
function overline(value, options) {
  return textPath(value.toUpperCase(), {
    font: fonts.mono,
    letterSpacing: tracking.overline,
    ...options,
  });
}

/**
 * Dark modules of a QR code (from `encode`) as one path, merged into
 * horizontal runs. `x`, `y` is the top left module, `module` its side.
 */
function qrPath({ data, size: count }, x, y, module) {
  const runs = [];
  data.forEach((row, j) => {
    let start = -1;
    row.forEach((dark, i) => {
      if (dark && start < 0) start = i;
      if ((!dark || i === count - 1) && start >= 0) {
        const end = dark ? i + 1 : i;
        runs.push(
          rect(
            +(x + start * module).toFixed(3),
            +(y + j * module).toFixed(3),
            +((end - start) * module).toFixed(3),
            +module.toFixed(3),
          ),
        );
        start = -1;
      }
    });
  });
  return runs.join("");
}

/** Color between `a` (t = 0) and `b` (t = 1), as #rrggbb. */
function mix(a, b, t) {
  const channel = (hex, i) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16);
  const value = (i) =>
    Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t);
  return (
    "#" + [0, 1, 2].map((i) => value(i).toString(16).padStart(2, "0")).join("")
  );
}

/**
 * The A∀ logo as a large watermark behind the name: 36 mm high, its right
 * edge 2 mm inside the trim line. Each letter takes a faint tint of its logo
 * color, so the two-color band of the middle stroke stays visible.
 */
function watermark() {
  const height = 36;
  // Drawn at 100 units (path data keeps two decimals), then scaled to mm.
  const mark = ligaturePaths(100, 1);
  const k = height / mark.height;
  const left = at(W - 2) - mark.width * k;
  const top = at(4.5);
  const place = (d) =>
    translate(scale(d, k), left, top - ((100 - mark.height) / 2) * k);
  return [
    { fill: mix(color.bgDark, color.textDark, 0.07), d: place(mark.a) },
    { fill: mix(color.bgDark, color.accentDark, 0.12), d: place(mark.turned) },
  ];
}

function front() {
  const nameSize = fit(
    site.name,
    fonts.display,
    7,
    W - 2 * SAFE,
    tracking.display,
  );
  const nameBaseline = 32;
  const rule = 42.5;
  return [
    { fill: color.bgDark, d: rect(0, 0, FULL_W, FULL_H) },
    // Accent band along the top edge, as on the social card.
    ...watermark(),
    { fill: color.accentDark, d: rect(0, 0, FULL_W, at(1.2)) },
    {
      fill: color.textDark,
      d: textPath(site.name, {
        font: fonts.display,
        size: nameSize,
        x: at(SAFE - 0.25),
        y: at(nameBaseline),
        letterSpacing: tracking.display,
      }),
    },
    {
      fill: color.accentDark,
      d: textPath(title, {
        font: fonts.displayItalic,
        size: 3.4,
        x: at(SAFE - 0.1),
        y: at(nameBaseline + 5.4),
        letterSpacing: -0.01,
      }),
    },
    {
      fill: color.borderDark,
      d: rect(at(SAFE), at(rule), W - 2 * SAFE, 0.25),
    },
    { fill: color.accentDark, d: rect(at(SAFE), at(rule - 0.125), 7, 0.5) },
    {
      fill: color.textDark,
      d: overline(host, {
        size: MIN_TEXT,
        x: at(SAFE),
        y: at(H - SAFE - 0.2),
      }),
    },
  ];
}

function back() {
  // QR code: 0.7 mm modules (printers ask for 0.5 mm or more) and a light
  // margin of 4 modules, the quiet zone that the QR code standard requires.
  const module = 0.7;
  const qr = encode(site.url, { ecc: "M", border: 0 });
  const padding = 4 * module;
  const tile = qr.size * module + 2 * padding;
  const tileX = W - SAFE - tile;
  const tileY = (H - tile) / 2 + 1;
  const column = tileX - 2.5 - SAFE; // text width left of the QR code
  const size = Math.min(
    ...[...contacts, flag].map((line) => fit(line, fonts.mono, 3, column)),
  );
  const step = 6;
  // Center the lines on the QR tile: the block runs from the cap height of
  // the first line (about 0.73 em in JetBrains Mono) to the last baseline.
  const first = tileY + tile / 2 - (3 * step - 0.73 * size) / 2;
  return {
    size,
    module,
    shapes: [
      { fill: color.bgDark, d: rect(0, 0, FULL_W, FULL_H) },
      { fill: color.accentDark, d: rect(0, 0, FULL_W, at(1.2)) },
      {
        fill: color.mutedDark,
        d: overline(site.name, { size: MIN_TEXT, x: at(SAFE), y: at(10) }),
      },
      ...contacts.map((line, index) => ({
        fill: color.textDark,
        d: textPath(line, {
          font: fonts.mono,
          size,
          x: at(SAFE),
          y: at(first + index * step),
        }),
      })),
      { fill: color.bg, d: roundedRect(at(tileX), at(tileY), tile, tile, 1.4) },
      {
        fill: color.bgDark,
        d: qrPath(qr, at(tileX + padding), at(tileY + padding), module),
      },
      {
        fill: color.subtleDark,
        d: textPath(flag, {
          font: fonts.mono,
          size,
          x: at(SAFE),
          y: at(H - SAFE),
        }),
      },
    ],
  };
}

function svg(shapes) {
  const paths = shapes
    .map(({ fill, d }) => `  <path fill="${fill}" d="${d}"/>`)
    .join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${FULL_W}mm" height="${FULL_H}mm" viewBox="0 0 ${FULL_W} ${FULL_H}">
${paths}
</svg>
`;
}

/** PDF content stream of the shapes, in millimetres, y pointing down. */
function contentStream(shapes) {
  const mm = 72 / 25.4;
  const n = (value) => String(+value.toFixed(3));
  const rgb = (hex) =>
    [1, 3, 5].map((i) => n(parseInt(hex.slice(i, i + 2), 16) / 255)).join(" ");
  const lines = [`${n(mm)} 0 0 ${n(-mm)} 0 ${n(FULL_H * mm)} cm`];
  for (const { fill, d } of shapes) {
    lines.push(`${rgb(fill)} rg`);
    let x = 0;
    let y = 0;
    for (const [, command, args] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
      const v = args.trim()
        ? args
            .trim()
            .split(/[\s,]+/)
            .map(Number)
        : [];
      if (command === "M") lines.push(`${n(v[0])} ${n(v[1])} m`);
      if (command === "L") lines.push(`${n(v[0])} ${n(v[1])} l`);
      if (command === "C") lines.push(`${v.map(n).join(" ")} c`);
      if (command === "Q") {
        // PDF has no quadratic curve: raise it to a cubic one.
        const [qx, qy, ex, ey] = v;
        const c1 = [x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y)];
        const c2 = [ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey)];
        lines.push(`${[...c1, ...c2, ex, ey].map(n).join(" ")} c`);
      }
      if (command === "Z") lines.push("h");
      if (v.length >= 2) [x, y] = v.slice(-2);
    }
    lines.push("f");
  }
  return lines.join("\n");
}

/**
 * Minimal PDF 1.4: one page per side, a MediaBox and BleedBox of 91 × 61 mm
 * and a TrimBox of 85 × 55 mm. No date or ID, so the file only changes when
 * the card changes.
 */
function pdf(pages) {
  const mm = 72 / 25.4;
  const n = (value) => String(+value.toFixed(3));
  const media = `[0 0 ${n(FULL_W * mm)} ${n(FULL_H * mm)}]`;
  const trim = `[${n(BLEED * mm)} ${n(BLEED * mm)} ${n((W + BLEED) * mm)} ${n((H + BLEED) * mm)}]`;
  const objects = [];
  const add = (body) => objects.push(body) && objects.length;
  const catalog = add(null);
  const tree = add(null);
  const info = add(
    `<< /Title (${site.name} - Business card) /Author (${site.name}) >>`,
  );
  const kids = pages.map((shapes) => {
    const data = deflateSync(Buffer.from(contentStream(shapes), "latin1"));
    const stream = add(
      Buffer.concat([
        Buffer.from(
          `<< /Length ${data.length} /Filter /FlateDecode >>\nstream\n`,
        ),
        data,
        Buffer.from("\nendstream"),
      ]),
    );
    return add(
      `<< /Type /Page /Parent ${tree} 0 R /MediaBox ${media} /BleedBox ${media} /TrimBox ${trim} /Resources << >> /Contents ${stream} 0 R >>`,
    );
  });
  objects[catalog - 1] = `<< /Type /Catalog /Pages ${tree} 0 R >>`;
  objects[tree - 1] =
    `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;

  const chunks = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  let offset = chunks[0].length;
  const offsets = objects.map((body, index) => {
    const chunk = Buffer.concat([
      Buffer.from(`${index + 1} 0 obj\n`),
      Buffer.isBuffer(body) ? body : Buffer.from(body, "latin1"),
      Buffer.from("\nendobj\n"),
    ]);
    chunks.push(chunk);
    const start = offset;
    offset += chunk.length;
    return start;
  });
  const xref = [
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`,
    ...offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`),
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${offset}\n%%EOF\n`,
  ].join("");
  chunks.push(Buffer.from(xref, "latin1"));
  return Buffer.concat(chunks);
}

/** The two sides as lists of shapes, checked for print. */
export function businessCard() {
  const frontShapes = front();
  const { shapes: backShapes, size, module } = back();
  if (module < 0.5) {
    throw new Error(
      `QR code modules are ${module} mm, under the 0.5 mm minimum`,
    );
  }
  if (size < MIN_TEXT) {
    throw new Error(`Back text is ${size} mm, under the 8 pt minimum`);
  }
  return { front: frontShapes, back: backShapes };
}

export { svg as cardSvg };

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const card = businessCard();
  const dir = resolve("identity/business-card");
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, "front.svg"), svg(card.front));
  writeFileSync(resolve(dir, "back.svg"), svg(card.back));
  writeFileSync(
    resolve(dir, "business-card.pdf"),
    pdf([card.front, card.back]),
  );
  console.log("Wrote the business card in identity/business-card/.");
}
