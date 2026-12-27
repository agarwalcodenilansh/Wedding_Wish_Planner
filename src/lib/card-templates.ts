/**
 * AreOne invitation card templates.
 *
 * Artwork lives in public/templates/*.webp (900×1200, no baked text,
 * calm centre reserved for the names/date overlay). `classic-maroon`
 * has no artwork — it is the original maroon/gold/ivory mandap design
 * rendered in CSS.
 */

export type CardEventTag =
  | "haldi"
  | "mehndi"
  | "sangeet"
  | "shaadi"
  | "reception"
  | "walima"
  | "minimal"
  | "all";

/** Where the names/date overlay sits on the artwork. */
export type CardTextZone = "center" | "upper" | "middle-band";

export interface CardTemplate {
  id: string;
  /** Scene-based display name, e.g. "Marigold Haldi". */
  name: string;
  /** Short Hindi/Hinglish flavour line shown under the name. */
  tagline: string;
  event: CardEventTag;
  /** Public artwork path, or null for the CSS classic design. */
  artwork: string | null;
  /** "light" = ivory/gold text on dark art; "dark" = maroon text on light art. */
  textTone: "light" | "dark";
  textZone: CardTextZone;
  /** Primary accent (names rule, date). */
  accent: string;
  /** Secondary accent (eyebrow, venue). */
  accentSoft: string;
  description: string;
}

export const DEFAULT_CARD_TEMPLATE_ID = "shaadi-pheras";

export const CARD_TEMPLATES: CardTemplate[] = [
  {
    id: "haldi-marigold",
    name: "Marigold Haldi",
    tagline: "Genda phool, peeli dhoop",
    event: "haldi",
    artwork: "/templates/haldi-marigold.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#8A5A00",
    accentSoft: "#B07C10",
    description:
      "Marigold garlands and haldi bowls frame a sun-warm ivory centre — made for the morning the whole family turns yellow.",
  },
  {
    id: "mehndi-charpai",
    name: "Charpai Mehndi",
    tagline: "Aangan wali mehndi",
    event: "mehndi",
    artwork: "/templates/mehndi-charpai.webp",
    textTone: "dark",
    textZone: "upper",
    accent: "#7A1E3C",
    accentSoft: "#1E6B4F",
    description:
      "A rang-biranga charpai, dholak and banana leaves — the courtyard mehndi, exactly how dadi remembers it.",
  },
  {
    id: "sangeet-dancefloor",
    name: "Midnight Sangeet",
    tagline: "Dhol, disco, dance floor",
    event: "sangeet",
    artwork: "/templates/sangeet-dancefloor.webp",
    textTone: "light",
    textZone: "middle-band",
    accent: "#F6E7C1",
    accentSoft: "#C9A227",
    description:
      "Deep midnight blue, marigold strings and disco balls over the dholak — for the night nobody sits down.",
  },
  {
    id: "shaadi-pheras",
    name: "Pheras Mandap",
    tagline: "Agni ke saamne saat vachan",
    event: "shaadi",
    artwork: "/templates/shaadi-pheras.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#5C0A1E",
    accentSoft: "#9A7B1E",
    description:
      "Maroon drapes, marigold toran and the sacred fire below — the classic AreOne shaadi card.",
  },
  {
    id: "reception-palace",
    name: "Palace Reception",
    tagline: "Raat, roshni, rajwada",
    event: "reception",
    artwork: "/templates/reception-palace.webp",
    textTone: "light",
    textZone: "middle-band",
    accent: "#F6E7C1",
    accentSoft: "#C9A227",
    description:
      "A lit palace across the water under a starry sky — reception evenings that feel like a film set.",
  },
  {
    id: "walima-burgundy",
    name: "Burgundy Walima",
    tagline: "Gulaab aur shahi andaaz",
    event: "walima",
    artwork: "/templates/walima-burgundy.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#5C0A1E",
    accentSoft: "#9A7B1E",
    description:
      "Deep burgundy roses and antique gold around a calm ivory arch — walima elegance without the noise.",
  },
  {
    id: "minimal-ivory-gold",
    name: "Ivory Arch Minimal",
    tagline: "Saada, saaf, shandaar",
    event: "minimal",
    artwork: "/templates/minimal-ivory-gold.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#5C0A1E",
    accentSoft: "#9A7B1E",
    description:
      "One fine gold arch, two lotus blooms, lots of breathing room — for couples who say more with less.",
  },
  {
    id: "pastel-floral",
    name: "Pastel Gulaab",
    tagline: "Naram rang, meethi shuruaat",
    event: "all",
    artwork: "/templates/pastel-floral.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#7A3049",
    accentSoft: "#A86B7E",
    description:
      "Blush roses and eucalyptus in a soft oval frame — save-the-date, engagement, or any function with a gentle mood.",
  },
  {
    id: "classic-maroon",
    name: "Classic AreOne Maroon",
    tagline: "Asli AreOne pehchaan",
    event: "all",
    artwork: null,
    textTone: "light",
    textZone: "center",
    accent: "#F6E7C1",
    accentSoft: "#C9A227",
    description:
      "The original AreOne invitation — deep maroon, antique gold frame, your couple photo in the mandap arch.",
  },
];

export const CARD_TEMPLATE_IDS = CARD_TEMPLATES.map((t) => t.id);

export function isCardTemplateId(value: unknown): value is string {
  return typeof value === "string" && CARD_TEMPLATE_IDS.includes(value);
}

/** Resolve a stored id (possibly null/unknown) to a template. Never throws. */
export function resolveCardTemplate(id: string | null | undefined): CardTemplate {
  return (
    CARD_TEMPLATES.find((t) => t.id === id) ??
    CARD_TEMPLATES.find((t) => t.id === DEFAULT_CARD_TEMPLATE_ID) ??
    CARD_TEMPLATES[0]
  );
}

export const CARD_FILTERS: Array<{ id: CardEventTag | "all-templates"; label: string }> = [
  { id: "all-templates", label: "All" },
  { id: "haldi", label: "Haldi" },
  { id: "mehndi", label: "Mehndi" },
  { id: "sangeet", label: "Sangeet" },
  { id: "shaadi", label: "Shaadi" },
  { id: "reception", label: "Reception" },
  { id: "walima", label: "Walima" },
  { id: "minimal", label: "Minimal" },
];

export function filterCardTemplates(
  filter: CardEventTag | "all-templates"
): CardTemplate[] {
  if (filter === "all-templates") return CARD_TEMPLATES;
  // "all"-event templates (pastel, classic) suit every function, so they
  // stay visible under each filter as evergreen options.
  return CARD_TEMPLATES.filter((t) => t.event === filter || t.event === "all");
}
