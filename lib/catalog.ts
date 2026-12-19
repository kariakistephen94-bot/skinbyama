/**
 * SKIN BY AMA — catalogue source.
 *
 * IMPORTANT: This file is the single source of product data until a commerce
 * backend is connected (see lib/commerce.ts). Product names, prices and copy
 * below are PLACEHOLDERS composed for the design build — replace them with the
 * brand's real catalogue before launch. Ingredients, usage directions and
 * reviews are intentionally left empty: add them only once verified against
 * the physical packaging.
 */
import type { Bundle, Category, Product } from "./types";

/** A softly lit studio backdrop in the brand's dark tonal range. */
const stage = (light: string, dark: string) => `radial-gradient(120% 90% at 50% 32%, ${light} 0%, ${dark} 78%)`;

export const categories: Category[] = [
  {
    slug: "lotions",
    name: "Lotions",
    tagline: "For every day",
    description:
      "Light lotions for morning and night. Easy under clothes, easy in the heat, and easy to reach for every day.",
    tone: stage("#4a311c", "#1e120a"),
    form: "pump",
  },
  {
    slug: "body-creams",
    name: "Body Creams",
    tagline: "For the evening",
    description:
      "Thicker, slower textures for the end of the day, when there is time to warm a cream between your palms.",
    tone: stage("#47301f", "#1d120b"),
    form: "jar",
  },
  {
    slug: "soaps",
    name: "Soaps",
    tagline: "For the basin",
    description:
      "Generous bars with a soft lather, wrapped to look as good beside the basin as they feel in the hand.",
    tone: stage("#3d3424", "#1a140c"),
    form: "bar",
  },
  {
    slug: "supplements",
    name: "Supplements",
    tagline: "Alongside your routine",
    description:
      "A short edit of daily supplements. Read the label, keep to the serving, and speak to a healthcare professional if you are unsure.",
    tone: stage("#363623", "#16150c"),
    form: "tub",
  },
  {
    slug: "perfumes",
    name: "Perfumes",
    tagline: "Worn close",
    description:
      "Eaux de parfum made to sit close to the skin. Warm, polished and personal.",
    tone: stage("#523217", "#1f1108"),
    form: "flacon",
  },
  {
    slug: "deodorants",
    name: "Deodorants",
    tagline: "For long days",
    description:
      "Smooth-gliding sticks for long Lagos days, in scents that sit well with the rest of the collection.",
    tone: stage("#3f2f22", "#1a120b"),
    form: "stick",
  },
  {
    slug: "body-sprays",
    name: "Body Sprays",
    tagline: "A veil of scent",
    description:
      "Light mists to wear alone or over lotion. Small enough for the handbag, easy to reach for twice a day.",
    tone: stage("#4b2c24", "#1e110d"),
    form: "mist",
  },
];

const p = (x: Product) => x;

export const products: Product[] = [
  // ── Lotions ───────────────────────────────────────────
  p({
    id: "p-lot-01",
    slug: "golden-hour-body-lotion",
    name: "Golden Hour Body Lotion",
    category: "lotions",
    summary: "The everyday lotion. Silky, light and easy.",
    description:
      "The one we would keep if we could keep only one. Golden Hour is a fluid, silky lotion that spreads easily and leaves skin feeling soft and comfortable. Made for every day, and for the step you never skip.",
    variants: [
      { id: "250", label: "250ml", price: 9500 },
      { id: "500", label: "500ml", price: 16500 },
    ],
    form: "pump",
    color: "#E9CFA6",
    accent: "#3B2410",
    tags: ["bestseller", "featured"],
    inStock: true,
    createdAt: "2026-06-01",
  }),
  p({
    id: "p-lot-02",
    slug: "bare-silk-unscented-lotion",
    name: "Bare Silk Unscented Lotion",
    category: "lotions",
    summary: "No added scent. Nothing to compete with your perfume.",
    description:
      "For people who would rather their lotion said nothing at all. Bare Silk is a smooth everyday lotion with no added fragrance, so it sits quietly under whatever you wear.",
    variants: [
      { id: "250", label: "250ml", price: 9000 },
      { id: "500", label: "500ml", price: 15500 },
    ],
    form: "pump",
    color: "#F3EBDD",
    accent: "#8A6A4B",
    tags: ["new"],
    inStock: true,
    createdAt: "2026-11-20",
  }),
  p({
    id: "p-lot-03",
    slug: "cocoa-veil-evening-lotion",
    name: "Cocoa Veil Evening Lotion",
    category: "lotions",
    summary: "A warm, cocoa-toned lotion for evenings out.",
    description:
      "A lotion for bare shoulders and evenings out. Cocoa Veil has a warm, cocoa-toned texture and a softly scented finish, for the nights you want to feel quietly polished.",
    variants: [{ id: "300", label: "300ml", price: 12500 }],
    form: "pump",
    color: "#9A6B47",
    accent: "#E8D6B8",
    tags: ["featured"],
    inStock: true,
    createdAt: "2026-09-02",
  }),

  // ── Body creams ──────────────────────────────────────
  p({
    id: "p-crm-01",
    slug: "shea-cloud-body-cream",
    name: "Shea Cloud Body Cream",
    category: "body-creams",
    summary: "Whipped, airy and soft to the touch.",
    description:
      "Shea Cloud is all comfort: an airy, whipped cream that feels generous from the first scoop. Warm it between your palms, then press it into skin.",
    variants: [
      { id: "200", label: "200g", price: 11000 },
      { id: "400", label: "400g", price: 19500 },
    ],
    form: "jar",
    color: "#F4E9D6",
    accent: "#3B2410",
    tags: ["bestseller", "featured"],
    inStock: true,
    createdAt: "2026-05-14",
  }),
  p({
    id: "p-crm-02",
    slug: "midnight-rich-body-butter",
    name: "Midnight Rich Body Butter",
    category: "body-creams",
    summary: "Our richest texture, for the end of the day.",
    description:
      "When you want something richer, reach for Midnight. A dense, velvety butter that softens with the warmth of your hands. The last thing on before bed.",
    variants: [{ id: "250", label: "250g", price: 14500 }],
    form: "jar",
    color: "#5A3A22",
    accent: "#D8C3A0",
    tags: ["bestseller"],
    inStock: true,
    createdAt: "2026-03-10",
  }),
  p({
    id: "p-crm-03",
    slug: "honey-almond-body-cream",
    name: "Honey Almond Body Cream",
    category: "body-creams",
    summary: "Creamy, softly sweet and easy to love.",
    description:
      "A smooth, creamy texture with a softly sweet scent. Honey Almond is familiar in the best way: generous, warm and easy to reach for.",
    variants: [{ id: "200", label: "200g", price: 11500 }],
    form: "jar",
    color: "#E7C893",
    accent: "#5A3A22",
    tags: ["new"],
    inStock: true,
    createdAt: "2026-12-01",
  }),

  // ── Soaps ────────────────────────────────────────────
  p({
    id: "p-sop-01",
    slug: "black-clay-cleansing-bar",
    name: "Black Clay Cleansing Bar",
    category: "soaps",
    summary: "A dark, sculptural bar with a creamy lather.",
    description:
      "An inky, weighty bar that works up into a creamy lather. As good to look at beside the basin as it is to hold.",
    variants: [
      { id: "1", label: "Single bar", price: 4500 },
      { id: "3", label: "Set of 3", price: 12000 },
    ],
    form: "bar",
    color: "#3A302A",
    accent: "#D8C3A0",
    tags: ["bestseller"],
    inStock: true,
    createdAt: "2026-04-18",
  }),
  p({
    id: "p-sop-02",
    slug: "oat-milk-daily-bar",
    name: "Oat Milk Daily Bar",
    category: "soaps",
    summary: "A pale, milky bar for the everyday wash.",
    description:
      "A pale, softly scented bar for the everyday wash, from head to toe. Simple, quiet and good to have at the basin.",
    variants: [
      { id: "1", label: "Single bar", price: 4000 },
      { id: "3", label: "Set of 3", price: 10500 },
    ],
    form: "bar",
    color: "#EFE5D3",
    accent: "#8A6A4B",
    tags: ["featured"],
    inStock: true,
    createdAt: "2026-07-07",
  }),
  p({
    id: "p-sop-03",
    slug: "turmeric-morning-bar",
    name: "Turmeric Morning Bar",
    category: "soaps",
    summary: "A golden bar for the morning shower.",
    description:
      "A golden, warmly scented bar for the first shower of the day. A small thing that changes the mood of a morning.",
    variants: [{ id: "1", label: "Single bar", price: 4500 }],
    form: "bar",
    color: "#D9A44E",
    accent: "#3B2410",
    tags: ["new"],
    inStock: true,
    createdAt: "2026-11-28",
  }),

  // ── Supplements ──────────────────────────────────────
  p({
    id: "p-sup-01",
    slug: "daily-collagen-powder",
    name: "Daily Collagen Powder",
    category: "supplements",
    summary: "An unflavoured powder for your morning drink.",
    description:
      "An unflavoured powder that stirs into your morning drink. Read the full label before use and keep to the recommended serving. If you are pregnant, nursing or taking medication, speak to a healthcare professional first.",
    variants: [{ id: "30", label: "30 servings", price: 28000 }],
    form: "tub",
    color: "#F1EADF",
    accent: "#3B2410",
    tags: ["bestseller", "featured"],
    inStock: true,
    createdAt: "2026-02-11",
  }),
  p({
    id: "p-sup-02",
    slug: "berry-daily-gummies",
    name: "Berry Daily Gummies",
    category: "supplements",
    summary: "A chewable daily supplement in a soft berry flavour.",
    description:
      "A chewable daily supplement in a soft berry flavour. Read the full label before use and do not exceed the recommended daily intake. If you have any questions, speak to a healthcare professional.",
    variants: [{ id: "60", label: "60 gummies", price: 18500 }],
    form: "tub",
    color: "#C98E7B",
    accent: "#F4EBDD",
    tags: ["new"],
    inStock: true,
    createdAt: "2026-10-30",
  }),

  // ── Perfumes ─────────────────────────────────────────
  p({
    id: "p-prf-01",
    slug: "ama-eau-de-parfum",
    name: "Ama Eau de Parfum",
    category: "perfumes",
    summary: "The house scent. Warm, polished, worn close.",
    description:
      "The scent of the house. Ama is warm and polished, made to sit close to the skin: the kind of scent someone notices only when they lean in.",
    variants: [
      { id: "50", label: "50ml", price: 45000 },
      { id: "100", label: "100ml", price: 72000 },
    ],
    form: "flacon",
    color: "#C9A26B",
    accent: "#3B2410",
    tags: ["bestseller", "featured"],
    inStock: true,
    createdAt: "2026-01-20",
  }),
  p({
    id: "p-prf-02",
    slug: "noir-velvet-eau-de-parfum",
    name: "Noir Velvet Eau de Parfum",
    category: "perfumes",
    summary: "A deep, enveloping scent for after dark.",
    description:
      "Made for after dark. Noir Velvet is deep, enveloping and a little mysterious. One spray at each pulse point is all it asks.",
    variants: [{ id: "50", label: "50ml", price: 48000 }],
    form: "flacon",
    color: "#4A2E1C",
    accent: "#D8C3A0",
    tags: ["featured"],
    inStock: true,
    createdAt: "2026-08-15",
  }),
  p({
    id: "p-prf-03",
    slug: "petal-light-eau-de-parfum",
    name: "Petal Light Eau de Parfum",
    category: "perfumes",
    summary: "A soft, airy floral for every day.",
    description:
      "Light, airy and easy. Petal Light is the scent you put on without thinking: for work, for weekends, for anywhere.",
    variants: [{ id: "50", label: "50ml", price: 42000 }],
    form: "flacon",
    color: "#EBC9B8",
    accent: "#5A3A22",
    tags: ["new"],
    inStock: true,
    createdAt: "2026-12-05",
  }),

  // ── Deodorants ───────────────────────────────────────
  p({
    id: "p-deo-01",
    slug: "clean-linen-deodorant",
    name: "Clean Linen Deodorant",
    category: "deodorants",
    summary: "A smooth stick with a crisp, clean scent.",
    description:
      "Crisp and clean, like cotton drying in the sun. A smooth-gliding stick for long days.",
    variants: [{ id: "75", label: "75g", price: 6500 }],
    form: "stick",
    color: "#F2EDE4",
    accent: "#3B2410",
    tags: ["bestseller"],
    inStock: true,
    createdAt: "2026-04-02",
  }),
  p({
    id: "p-deo-02",
    slug: "warm-amber-deodorant",
    name: "Warm Amber Deodorant",
    category: "deodorants",
    summary: "A smooth stick with a soft, warm, ambery scent.",
    description:
      "A soft, warm, ambery scent that sits well under Ama Eau de Parfum. Glides on smoothly and quietly.",
    variants: [{ id: "75", label: "75g", price: 6500 }],
    form: "stick",
    color: "#B8875A",
    accent: "#F2EDE4",
    tags: [],
    inStock: true,
    createdAt: "2026-06-22",
  }),

  // ── Body sprays ──────────────────────────────────────
  p({
    id: "p-spr-01",
    slug: "golden-hour-body-mist",
    name: "Golden Hour Body Mist",
    category: "body-sprays",
    summary: "Golden Hour, as a light mist.",
    description:
      "Everything you love about Golden Hour, as a light mist. Wear it over the lotion, or on its own whenever the day needs it.",
    variants: [
      { id: "150", label: "150ml", price: 8500 },
      { id: "250", label: "250ml", price: 12500 },
    ],
    form: "mist",
    color: "#E2C08F",
    accent: "#3B2410",
    tags: ["bestseller", "featured"],
    inStock: true,
    createdAt: "2026-06-10",
  }),
  p({
    id: "p-spr-02",
    slug: "sea-salt-body-mist",
    name: "Sea Salt Body Mist",
    category: "body-sprays",
    summary: "A breezy mist for the hottest part of the day.",
    description:
      "Breezy and fresh, like the first step onto the sand. Keep it in your bag for the hottest part of the day.",
    variants: [{ id: "150", label: "150ml", price: 8500 }],
    form: "mist",
    color: "#D7DDD6",
    accent: "#3B2410",
    tags: ["new"],
    inStock: true,
    createdAt: "2026-11-15",
  }),
  p({
    id: "p-spr-03",
    slug: "velvet-rose-body-mist",
    name: "Velvet Rose Body Mist",
    category: "body-sprays",
    summary: "A soft, rosy mist for slow weekends.",
    description:
      "Soft, rosy and romantic. Velvet Rose is a light veil of scent for slow weekends and the evenings that matter.",
    variants: [{ id: "150", label: "150ml", price: 9000 }],
    form: "mist",
    color: "#D8A99A",
    accent: "#3B2410",
    tags: [],
    inStock: false,
    createdAt: "2026-05-05",
  }),
];

export const bundles: Bundle[] = [
  {
    id: "b-01",
    slug: "golden-hour-ritual",
    name: "The Golden Hour Ritual",
    description: "Lotion, mist and the house scent. Three layers, one finish.",
    productIds: ["p-lot-01", "p-spr-01", "p-prf-01"],
    price: 58000,
  },
  {
    id: "b-02",
    slug: "evening-unwind-set",
    name: "The Evening Unwind Set",
    description: "A black clay bar and our richest butter, for the slow end of the day.",
    productIds: ["p-sop-01", "p-crm-02"],
    price: 17500,
  },
];

export const brand = {
  name: "Skin by Ama",
  tagline: "Skin, in good hands.",
  email: "hello@skinbyama.com", // placeholder — replace with the real address
  phone: "", // add the brand's real number before launch
  whatsapp: "", // e.g. "2348000000000"
  instagram: "skinbyama", // placeholder handle — verify before launch
  city: "Lagos, Nigeria",
  freeShippingThreshold: 50000,
  shipping: {
    lagos: { label: "Lagos", fee: 3000, eta: "1–2 working days" },
    outside: { label: "Outside Lagos", fee: 5500, eta: "3–7 working days" },
  },
};
