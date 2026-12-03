/**
 * Lazy Boys seed data — initial categories, products, add-ons and site details.
 * The catalog is seeded into Supabase with supabase/seed.sql; after that, the
 * live menu, prices and tax settings are managed from /admin.
 */

export type Category = "burger" | "wrap" | "fries";
export type Tone = "mustard" | "sky" | "peach" | "mint" | "lilac" | "cream";

export type AddOn = {
  id: string;
  name: string;
  price: number;
  emoji: string;
  note: string;
};

export type MenuItem = {
  id: string;
  category: Category;
  name: string;
  price: number;
  desc: string;
  emoji: string;
  image: string;
  tags: string[];
  tone: Tone;
  customizable: boolean;
};

export const site = {
  name: "Lazy Boys",
  tagline: "Freshly cooked burgers, wraps and fries. Delivered to your door.",
  phone: "+92 30000 00000",
  whatsapp: "https://wa.me/923000000000",
  instagram: "@lazyboys.kitchen",
  hours: "12:00 PM – 11:30 PM",
  areas: "Serving the city, 6km around our kitchen",
  deliveryFee: 39,
  freeDeliveryAbove: 499,
} as const;

export const categories: { id: "all" | Category | "addons"; label: string; icon: string }[] = [
  { id: "all", label: "All", icon: "✦" },
  { id: "burger", label: "Beef burgers", icon: "🍔" },
  { id: "wrap", label: "Wrap", icon: "🌯" },
  { id: "fries", label: "Fries", icon: "🍟" },
  { id: "addons", label: "Add-ons", icon: "＋" },
];

export const addOns: AddOn[] = [
  { id: "extra-patty", name: "Extra Patty", price: 89, emoji: "🥩", note: "Because one is never enough." },
  { id: "cheese", name: "Cheese Slice", price: 39, emoji: "🧀", note: "Melty, gooey, main-character energy." },
  { id: "onions", name: "Caramelised Onions", price: 29, emoji: "🧅", note: "Sweet, smoky, a little dramatic." },
  { id: "jalapenos", name: "Jalapeños", price: 29, emoji: "🌶️", note: "For the ones who like it spicy." },
];

export const menuItems: MenuItem[] = [
  {
    id: "classic-smash",
    category: "burger",
    name: "The Classic Smash",
    price: 149,
    desc: "Single beef smash, cheese, pickles, our secret sauce. The OG that started it all.",
    emoji: "🍔",
    image: "/images/burger-classic.jpg",
    tags: ["Bestseller"],
    tone: "mustard",
    customizable: true,
  },
  {
    id: "double-trouble",
    category: "burger",
    name: "Double Trouble",
    price: 229,
    desc: "Two smashed patties, double cheese, caramelised onions. Chaos, but the good kind.",
    emoji: "🍔",
    image: "/images/burger-double.jpg",
    tags: ["Most loved"],
    tone: "sky",
    customizable: true,
  },
  {
    id: "smoky-bbq",
    category: "burger",
    name: "Smoky BBQ Bhai",
    price: 249,
    desc: "Smoky BBQ glaze, crispy onions, jalapeños and a whole lot of attitude.",
    emoji: "🍔",
    image: "/images/burger-bbq.jpg",
    tags: ["Smoky"],
    tone: "peach",
    customizable: true,
  },
  {
    id: "truffle-af",
    category: "burger",
    name: "Truffle AF",
    price: 279,
    desc: "Truffle mayo, wild mushrooms, Swiss cheese. Fancy without the fuss.",
    emoji: "🍔",
    image: "/images/burger-truffle.jpg",
    tags: ["Premium"],
    tone: "lilac",
    customizable: true,
  },
  {
    id: "firestarter",
    category: "burger",
    name: "Firestarter",
    price: 259,
    desc: "Peri-peri heat, pepper jack, cooling herby mayo. Eat at your own risk.",
    emoji: "🍔",
    image: "/images/burger-spicy.jpg",
    tags: ["Spicy"],
    tone: "mint",
    customizable: true,
  },
  {
    id: "lazy-kebab-wrap",
    category: "wrap",
    name: "Lazy Kebab Wrap",
    price: 189,
    desc: "Grilled beef, garlicky mayo, crunchy salad, wrapped warm and ready to go.",
    emoji: "🌯",
    image: "/images/wrap.jpg",
    tags: ["Only one, but iconic"],
    tone: "mustard",
    customizable: true,
  },
  {
    id: "fries-classic",
    category: "fries",
    name: "Classic Salted",
    price: 79,
    desc: "Golden, crispy, properly salted. The side that never misses.",
    emoji: "🍟",
    image: "/images/fries-classic.jpg",
    tags: ["OG"],
    tone: "cream",
    customizable: false,
  },
  {
    id: "fries-masala",
    category: "fries",
    name: "Masala Madness",
    price: 99,
    desc: "Tossed in our chaat masala with a squeeze of lime. Addictive, obviously.",
    emoji: "🍟",
    image: "/images/fries-masala.jpg",
    tags: ["Desi"],
    tone: "mustard",
    customizable: false,
  },
  {
    id: "fries-cheesy",
    category: "fries",
    name: "Cheesy Loaded",
    price: 139,
    desc: "Hot fries under a blanket of cheese sauce and jalapeños.",
    emoji: "🍟",
    image: "/images/fries-loaded.jpg",
    tags: ["Loaded"],
    tone: "sky",
    customizable: false,
  },
  {
    id: "fries-peri",
    category: "fries",
    name: "Peri Peri",
    price: 109,
    desc: "African bird's eye chilli, smoky and fiery with a tangy finish.",
    emoji: "🍟",
    image: "/images/fries-spicy.jpg",
    tags: ["Spicy"],
    tone: "peach",
    customizable: false,
  },
  {
    id: "fries-chilli-garlic",
    category: "fries",
    name: "Chilli Garlic",
    price: 109,
    desc: "Garlic butter, red chilli flakes, parsley. Simple, loud, unforgettable.",
    emoji: "🍟",
    image: "/images/fries-garlic.jpg",
    tags: ["Fan favourite"],
    tone: "mint",
    customizable: false,
  },
  {
    id: "fries-truffle",
    category: "fries",
    name: "Truffle Parmesan",
    price: 159,
    desc: "Truffle oil, parmesan dust and a little black pepper. Main character fries.",
    emoji: "🍟",
    image: "/images/fries-truffle.jpg",
    tags: ["Premium"],
    tone: "lilac",
    customizable: false,
  },
];

export const addOnById = new Map(addOns.map((addOn) => [addOn.id, addOn]));
export const menuItemById = new Map(menuItems.map((item) => [item.id, item]));

export function priceFor(itemId: string, addOnIds: string[] = []): number {
  const item = menuItemById.get(itemId);
  if (!item) return 0;
  const extras = addOnIds.reduce((sum, id) => sum + (addOnById.get(id)?.price ?? 0), 0);
  return item.price + extras;
}

export function deliveryFeeFor(subtotal: number): number {
  return subtotal >= site.freeDeliveryAbove ? 0 : site.deliveryFee;
}

export function money(value: number): string {
  return `PKR ${value}`;
}
