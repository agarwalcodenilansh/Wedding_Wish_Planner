/**
 * AreOne invitation card templates.
 *
 * Artwork lives in public/templates/*.webp (900×1200, no baked text,
 * calm centre reserved for the names/date overlay). `classic-maroon`
 * has no artwork — it is the original maroon/gold/ivory mandap design
 * rendered in CSS. Sprint 2 added four global anchors (minimal B/W
 * editorial, garden floral, black-tie, beach destination) with
 * original AI artwork — see docs/card-design-research.md.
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

/** Visual style family, for gallery filtering beyond function. */
export type CardStyleTag =
  | "editorial"
  | "minimal"
  | "floral"
  | "black-tie"
  | "destination"
  | "heritage"
  | "festive";

/** Where the names/date overlay sits on the artwork. */
export type CardTextZone = "center" | "upper" | "middle-band";

export interface CardTemplate {
  id: string;
  /** Scene-based display name, e.g. "Marigold Haldi". */
  name: string;
  /** Short Hindi/Hinglish flavour line shown under the name. */
  tagline: string;
  event: CardEventTag;
  styles: CardStyleTag[];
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

/**
 * Global default when a couple has not chosen: the editorial B/W
 * design that works in every country. Heritage designs (shaadi-pheras
 * etc.) are a choice, never forced (Sprint 3).
 */
export const DEFAULT_CARD_TEMPLATE_ID = "minimal-bw-editorial";

/** localStorage key carrying a gallery choice into setup. */
export const CARD_TEMPLATE_STORAGE_KEY = "areone-card-template";

export const CARD_TEMPLATES: CardTemplate[] = [
  {
    id: "haldi-marigold",
    name: "Marigold Haldi",
    tagline: "Genda phool, peeli dhoop",
    event: "haldi",
    styles: ["festive", "floral", "heritage"],
    artwork: "/templates/haldi-marigold.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#8A5A00",
    accentSoft: "#8A5A00",
    description:
      "Marigold garlands and haldi bowls frame a sun-warm ivory centre — made for the morning the whole family turns yellow.",
  },
  {
    id: "mehndi-charpai",
    name: "Charpai Mehndi",
    tagline: "Aangan wali mehndi",
    event: "mehndi",
    styles: ["festive", "heritage", "floral"],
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
    styles: ["festive", "heritage"],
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
    styles: ["heritage", "festive"],
    artwork: "/templates/shaadi-pheras.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#5C0A1E",
    accentSoft: "#8A6D1F",
    description:
      "Maroon drapes, marigold toran and the sacred fire below — the classic AreOne shaadi card.",
  },
  {
    id: "reception-palace",
    name: "Palace Reception",
    tagline: "Raat, roshni, rajwada",
    event: "reception",
    styles: ["black-tie", "heritage"],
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
    styles: ["heritage", "floral"],
    artwork: "/templates/walima-burgundy.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#5C0A1E",
    accentSoft: "#8A6D1F",
    description:
      "Deep burgundy roses and antique gold around a calm ivory arch — walima elegance without the noise.",
  },
  {
    id: "minimal-ivory-gold",
    name: "Ivory Arch Minimal",
    tagline: "Saada, saaf, shandaar",
    event: "minimal",
    styles: ["minimal", "editorial"],
    artwork: "/templates/minimal-ivory-gold.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#5C0A1E",
    accentSoft: "#8A6D1F",
    description:
      "One fine gold arch, two lotus blooms, lots of breathing room — for couples who say more with less.",
  },
  {
    id: "pastel-floral",
    name: "Pastel Gulaab",
    tagline: "Naram rang, meethi shuruaat",
    event: "all",
    styles: ["floral", "minimal"],
    artwork: "/templates/pastel-floral.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#7A3049",
    accentSoft: "#7A3049",
    description:
      "Blush roses and eucalyptus in a soft oval frame — save-the-date, engagement, or any function with a gentle mood.",
  },
  {
    id: "minimal-bw-editorial",
    name: "Minimal B/W Editorial",
    tagline: "Ink, ivory, nothing else",
    event: "minimal",
    styles: ["editorial", "minimal"],
    artwork: "/templates/minimal-bw-editorial.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#1A1714",
    accentSoft: "#8A6D1F",
    description:
      "Warm ivory, one thin black arch, a single line-art sprig — the editorial black-and-white card that works in every country and every venue.",
  },
  {
    id: "garden-floral",
    name: "Garden Floral",
    tagline: "Peonies at the corners",
    event: "all",
    styles: ["floral", "destination"],
    artwork: "/templates/garden-floral.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#5C0A1E",
    accentSoft: "#7A3049",
    description:
      "Watercolor peonies and eucalyptus gathered in two corners around a calm ivory arch — garden ceremonies and daytime celebrations.",
  },
  {
    id: "black-tie",
    name: "Black-Tie Evening",
    tagline: "Charcoal, champagne, after dark",
    event: "reception",
    styles: ["black-tie", "editorial"],
    artwork: "/templates/black-tie.webp",
    textTone: "light",
    textZone: "center",
    accent: "#FAF7F2",
    accentSoft: "#C9A227",
    description:
      "Deep charcoal-black with a champagne-gold double hairline and art-deco corners — the card that announces an evening wedding before a word is read.",
  },
  {
    id: "beach-destination",
    name: "Beach Destination",
    tagline: "Seafoam, sand, bare feet optional",
    event: "all",
    styles: ["destination", "floral"],
    artwork: "/templates/beach-destination.webp",
    textTone: "dark",
    textZone: "center",
    accent: "#1A1714",
    accentSoft: "#3E5A70",
    description:
      "Palm fronds, seafoam watercolor and a shell along the shore of the card — destination weddings by the water, still unmistakably formal.",
  },
  {
    id: "classic-maroon",
    name: "Classic AreOne Maroon",
    tagline: "Asli AreOne pehchaan",
    event: "all",
    styles: ["heritage", "black-tie"],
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

/** Evergreen designs shown under every function filter. */
const EVERGREEN_TEMPLATE_IDS = new Set(["pastel-floral", "classic-maroon"]);

export function filterCardTemplates(
  filter: CardEventTag | "all-templates"
): CardTemplate[] {
  if (filter === "all-templates") return CARD_TEMPLATES;
  return CARD_TEMPLATES.filter(
    (t) => t.event === filter || EVERGREEN_TEMPLATE_IDS.has(t.id)
  );
}

export const CARD_STYLE_FILTERS: Array<{
  id: CardStyleTag | "all-styles";
  label: string;
}> = [
  { id: "all-styles", label: "All styles" },
  { id: "editorial", label: "Editorial" },
  { id: "minimal", label: "Minimal" },
  { id: "floral", label: "Floral" },
  { id: "black-tie", label: "Black-tie" },
  { id: "destination", label: "Destination" },
  { id: "heritage", label: "Heritage" },
  { id: "festive", label: "Festive" },
];

export function filterCardTemplatesByStyle(
  templates: CardTemplate[],
  style: CardStyleTag | "all-styles"
): CardTemplate[] {
  if (style === "all-styles") return templates;
  return templates.filter((t) => t.styles.includes(style));
}
