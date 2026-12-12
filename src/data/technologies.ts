import type { Locale } from "../i18n/locales.ts";
import type { Localized } from "./types.ts";

/**
 * Canonical project tags. A project tag outside this list is a type error.
 * Proper nouns are shown as written; thematic tags are translated by
 * `technologyLabel`.
 */
export const technologies = [
  "3D printing",
  "Algèbre linéaire",
  "Algorithmique",
  "Ansible",
  "Audio",
  "Battery",
  "C",
  "C ABI",
  "C++",
  "C99",
  "Capteurs",
  "CellViT",
  "CLI",
  "CTF",
  "DCC",
  "Debian",
  "Deep Learning",
  "Django",
  "Docker",
  "DSP",
  "Électronique",
  "ESP32",
  "Free Pascal",
  "G-code",
  "i18n",
  "Java",
  "JavaScript",
  "JUnit",
  "Leptos",
  "LVGL",
  "MCP",
  "MCU",
  "ML",
  "MQTT",
  "Next.js",
  "nnU-Net",
  "no_std",
  "Parser",
  "PostgreSQL",
  "Proc macros",
  "Python",
  "React",
  "Recherche",
  "ROS",
  "Rust",
  "S88",
  "SBOM",
  "SDL",
  "SQLite",
  "Tailwind",
  "Tauri",
  "TrueNAS",
  "UI",
  "Vendure",
  "Vue.js",
  "WebAssembly",
  "WXT",
] as const;

export type Technology = (typeof technologies)[number];

/** Translations of the thematic (non-proper-noun) tags. */
const technologyLabels: Partial<Record<Technology, Localized>> = {
  "3D printing": { en: "3D printing", fr: "Impression 3D" },
  "Algèbre linéaire": { en: "Linear algebra", fr: "Algèbre linéaire" },
  Algorithmique: { en: "Algorithms", fr: "Algorithmique" },
  Battery: { en: "Battery", fr: "Batterie" },
  Capteurs: { en: "Sensors", fr: "Capteurs" },
  "Deep Learning": { en: "Deep learning", fr: "Apprentissage profond" },
  CLI: { en: "CLI", fr: "Ligne de commande" },
  Électronique: { en: "Electronics", fr: "Électronique" },
  Parser: { en: "Parser", fr: "Analyseur syntaxique" },
  "Proc macros": { en: "Proc macros", fr: "Macros procédurales" },
  Recherche: { en: "Research", fr: "Recherche" },
  UI: { en: "UI", fr: "Interface graphique" },
};

/** The tag as shown in `lang`. */
export function technologyLabel(tag: Technology, lang: Locale): string {
  return technologyLabels[tag]?.[lang] ?? tag;
}
