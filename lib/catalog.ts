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
    tagline: "Everyday softness",
    description:
      "Lightweight lotions made for daily ritual — quick to absorb, comfortable under clothing and easy to reach for, morning and night.",
    tone: stage("#4a311c", "#1e120a"),
    form: "pump",
  },
  {
    slug: "body-creams",
    name: "Body Creams",
    tagline: "Rich, cocooning texture",
    description:
      "Dense, velvety creams for when skin wants something richer. A slow, unhurried moment at the end of the day.",
    tone: stage("#47301f", "#1d120b"),
    form: "jar",
  },
  {
    slug: "soaps",
    name: "Soaps",
    tagline: "The cleansing ritual",
    description:
      "Generous bars with a creamy lather, cut and wrapped to feel like a small luxury on the basin.",
    tone: stage("#3d3424", "#1a140c"),
    form: "bar",
  },
  {
    slug: "supplements",
    name: "Supplements",
    tagline: "Care from within",
    description:
      "A considered edit of daily supplements to sit alongside your routine. Always follow the label and speak with a professional if you are unsure.",
    tone: stage("#363623", "#16150c"),
    form: "tub",
  },
  {
    slug: "perfumes",
    name: "Perfumes",
    tagline: "A signature that lingers",
    description:
      "Eaux de parfum composed to sit close to the skin — warm, polished and unmistakably yours.",
    tone: stage("#523217", "#1f1108"),
    form: "flacon",
  },
  {
    slug: "deodorants",
    name: "Deodorants",
    tagline: "Fresh, all day",
    description:
      "Clean, easy-gliding deodorants for long Lagos days, in scents that complement the rest of your ritual.",
    tone: stage("#3f2f22", "#1a120b"),
    form: "stick",
  },
  {
    slug: "body-sprays",
    name: "Body Sprays",
    tagline: "A veil of scent",
    description:
      "Light, refreshing mists to layer over lotion or wear alone — perfect for the handbag and the gym bag.",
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
    summary: "A silky daily lotion with a soft, sun-warmed finish.",
    description:
      "Golden Hour is our everyday essential — a fluid, silky lotion that melts into skin and leaves a soft, comfortable finish. Designed to be the step you never skip.",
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
    summary: "Fragrance-free daily lotion for a quiet routine.",
    description:
      "For those who prefer their skincare without scent. Bare Silk keeps things simple: a smooth, everyday lotion with nothing to compete with your fragrance.",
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
    slug: "cocoa-veil-glow-lotion",
    name: "Cocoa Veil Glow Lotion",
    category: "lotions",
    summary: "A warm, cocoa-toned lotion for a luminous look.",
    description:
      "Cocoa Veil wraps the skin in a sheer, radiant finish. A lotion for evenings out, bare shoulders and the feeling of being quietly polished.",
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
    summary: "A whipped, cloud-soft cream for the end of the day.",
    description:
      "Shea Cloud is pure comfort — an airy, whipped texture that feels indulgent from the first touch. Scoop, warm between palms and press into skin.",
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
    summary: "Our richest texture — dense, velvety and slow-melting.",
    description:
      "When skin asks for more, Midnight answers. A dense, velvety butter that melts slowly with the warmth of your hands — the last ritual before bed.",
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
    summary: "A creamy, softly sweet cream for everyday comfort.",
    description:
      "A smooth, creamy texture with a softly sweet scent. Honey Almond is comfort in a jar — generous, familiar and easy to love.",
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
    summary: "A deep, dark bar with a creamy lather.",
    description:
      "An inky, sculptural bar that lathers into a creamy foam. As beautiful on the basin as it is in the hand.",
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
    slug: "oat-milk-gentle-bar",
    name: "Oat Milk Gentle Bar",
    category: "soaps",
    summary: "A soft, milky bar for a gentle daily cleanse.",
    description:
      "A pale, softly scented bar that makes the everyday cleanse feel considered. Gentle enough for daily use from head to toe.",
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
    slug: "turmeric-glow-bar",
    name: "Turmeric Glow Bar",
    category: "soaps",
    summary: "A sunny, golden bar to brighten the morning routine.",
    description:
      "A golden, warmly scented bar that wakes up the morning shower. Small ritual, big mood.",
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
    slug: "daily-glow-collagen",
    name: "Daily Glow Collagen",
    category: "supplements",
    summary: "A daily collagen powder to stir into your morning.",
    description:
      "An unflavoured powder designed to blend easily into your morning drink. Please read the full label on pack, follow the recommended serving, and consult a healthcare professional if pregnant, nursing or taking medication.",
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
    slug: "radiance-gummies",
    name: "Radiance Gummies",
    category: "supplements",
    summary: "A chewable daily supplement in a soft berry flavour.",
    description:
      "An easy, chewable addition to your day. Please read the full label on pack and do not exceed the recommended daily intake. Consult a healthcare professional if you have any questions.",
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
    summary: "Our signature scent — warm, polished and close to the skin.",
    description:
      "The scent of the house. Ama is warm and polished, designed to sit close to the skin and linger long after you leave the room.",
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
    summary: "A deep, enveloping evening scent.",
    description:
      "Noir Velvet is made for the evening — deep, enveloping and a little mysterious. One spray at the pulse points is all it takes.",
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
      "Light, airy and effortlessly pretty. Petal Light is the scent you reach for without thinking — every day, everywhere.",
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
    summary: "A smooth-gliding stick with a crisp, fresh scent.",
    description:
      "Crisp, clean and fresh — like linen drying in the sun. A smooth-gliding stick for long days.",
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
    summary: "A deodorant with a soft, warm, ambery scent.",
    description:
      "A soft, warm scent that pairs beautifully with Ama Eau de Parfum. Glides on smoothly and stays comfortable throughout the day.",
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
    summary: "The scent of our bestselling lotion, as a light mist.",
    description:
      "Everything you love about Golden Hour, in a light, refreshing mist. Layer over the lotion or spritz on its own throughout the day.",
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
    summary: "A breezy, refreshing mist for hot days.",
    description:
      "Breezy and refreshing, like the first step onto the beach. Keep it in your bag for an instant reset.",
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
    summary: "A soft, rosy mist with a velvety finish.",
    description:
      "Soft, rosy and romantic. Velvet Rose is a gentle veil of scent for slow weekends and special evenings.",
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
    description: "Lotion, mist and signature scent — our bestselling trio, layered.",
    productIds: ["p-lot-01", "p-spr-01", "p-prf-01"],
    price: 58000,
  },
  {
    id: "b-02",
    slug: "evening-unwind-set",
    name: "The Evening Unwind Set",
    description: "A cleansing bar and our richest butter for the slowest part of the day.",
    productIds: ["p-sop-01", "p-crm-02"],
    price: 17500,
  },
];

export const brand = {
  name: "Skin by Ama",
  tagline: "Skin, softly elevated.",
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
