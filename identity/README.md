# Visual identity

[Français](./README.fr.md)

The visual identity of Alix ANNERAUD and of [alix.anneraud.fr](https://alix.anneraud.fr). All files in this folder are generated. Do not edit them by hand: change the scripts, then run:

```sh
npm run identity
```

The command runs `scripts/generate-business-card.mjs` and `scripts/generate-identity.mjs`. All text is drawn as paths from the pinned font packages, so the files embed no fonts and are the same on every machine. This folder is not deployed with the site.

![Identity board](./board.png)

## Logo

The logo is the A∀ ligature: the letter "A" of Newsreader 700 and a copy turned by 180°, "∀" (the logic symbol "for all"). The initials are A A. The turned copy is shifted right by 0.48 of the glyph width, and the crossbars of the two letters are at the same height, half the cap height. The "A" has the text color, the "∀" the accent color, and the "∀" is drawn on top. Where the two middle legs overlap, the middle stroke shows a band of each color.

`scripts/text-paths.mjs` (`ligaturePaths()`) draws the logo from the font outline. It throws if a font update changes the outline of the "A".

| File                                                      | Use                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| `logo/logo-light.svg`                                     | Logo on a light background                                   |
| `logo/logo-dark.svg`                                      | Logo on a dark background                                    |
| `logo/logo-black.svg`, `logo/logo-white.svg`              | One color only, for engraving, stamps and single-color print |
| `logo/lockup-light.svg`, `logo/lockup-dark.svg`           | Logo and name on one line                                    |
| `logo/icon-square-light.svg`, `logo/icon-square-dark.svg` | Square avatar, on the background color                       |
| `logo/icon-round-light.svg`, `logo/icon-round-dark.svg`   | Round avatar, on the background color                        |

Every SVG has a PNG beside it: 1024 pixels wide, 2048 pixels for the lockups. The logo and lockup files have a transparent background.

Rules:

- Keep a clear space of at least one tenth of the logo width on each side. The logo files include this margin.
- Below 32 pixels or 8 mm wide, the ligature loses its thin strokes. For a small icon, use the favicon (`public/images/favicon.svg`): its mark fills the tile and has thicker strokes.
- Do not stretch, rotate, outline or recolor the logo. Use only the color variants above.
- Do not move the two letters apart or change the offset.

## Colors

The colors are the theme tokens of the site (`src/styles/tokens.css`), in sRGB. The board shows the first three rows only.

| Name       | Light theme | Dark theme |
| ---------- | ----------- | ---------- |
| Accent     | `#334fb8`   | `#a1b1ff`  |
| Text       | `#1e2f41`   | `#e3e4ea`  |
| Background | `#fdfdff`   | `#1a1a1e`  |
| Muted text | `#4d5969`   | `#adb1bb`  |
| Border     | `#dbdee5`   | `#2f3036`  |

## Typefaces

- **Newsreader** (display): names and headings, weight 500. The logo uses weight 700. Italic for accents, such as the job title.
- **JetBrains Mono**: labels, addresses and contact details, in capitals with wide tracking for labels.

Both are open-source fonts (SIL Open Font License), installed from the `@fontsource` packages.

## Business card

`business-card/` holds the print files:

- `front.svg` and `back.svg`: each side, 91 × 61 mm (the card and the bleed);
- `business-card.pdf`: page 1 is the front, page 2 the back.

The front shows the name, the title, the address of the site and the logo as a faint watermark. The back shows the contact details, a QR code to the site and an easter egg: a base64 string that decodes to `alix.anneraud.fr/flag`.

### Before you print

- **Size:** 85 × 55 mm, the European standard. Each file has a bleed of 3 mm on each side. The PDF sets the TrimBox to the card and the BleedBox to the full page. Text stays at least 5 mm inside the trim line.
- **Colors:** the PDF is in sRGB, with no CMYK profile. The printer converts the colors. Both sides are dark: ask for a proof, because dark areas can print darker or with a color cast.
- **Watermark:** the logo on the front is a tint very close to the background (7% and 12% of the text and accent colors). On some presses it can disappear. Check it on the proof.
- **QR code:** modules of 0.7 mm with a quiet zone of 4 modules, on a light tile. Scan the proof with a phone before the full run.
- **Minimum text size:** 8 pt.
- **Paper:** a thick matte or soft-touch paper (350 g/m² or more) suits the dark background. Gloss shows fingerprints.
