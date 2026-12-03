import { getDb } from "@/lib/db";
import {
  addOns as seedAddOns,
  categories as seedCategories,
  menuItems as seedItems,
  site,
  type AddOn,
  type MenuItem,
  type Tone,
} from "@/lib/menu";
import { defaultTaxSettings, type TaxSettings } from "@/lib/tax";

export type PublicCategory = {
  id: string;
  label: string;
  icon: string;
  description: string;
};

export type PublicMenuItem = Omit<MenuItem, "category"> & { category: string };

export type PublicCatalog = {
  site: typeof site;
  categories: PublicCategory[];
  items: PublicMenuItem[];
  addOns: AddOn[];
  tax: TaxSettings;
};

export type AdminCategory = PublicCategory & {
  sortOrder: number;
  active: boolean;
};

export type AdminProduct = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  description: string;
  image: string;
  tags: string[];
  emoji: string;
  note: string;
  tone: Tone;
  customizable: boolean;
  active: boolean;
  sortOrder: number;
};

type CategoryRow = {
  id: string;
  label: string;
  icon: string;
  description: string;
  sort_order: number;
  active: number;
};

type ProductRow = {
  id: string;
  category_id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  tags: string;
  emoji: string;
  note: string;
  tone: string;
  customizable: number;
  active: number;
  sort_order: number;
};

type TaxRow = {
  id: number;
  name: string;
  rate_percent: number;
  enabled: number;
  applies_to_delivery: number;
};

const db = getDb();

db.exec(`
  CREATE TABLE IF NOT EXISTS catalog_categories (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT '✦',
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE IF NOT EXISTS catalog_products (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    tags TEXT NOT NULL DEFAULT '[]',
    emoji TEXT NOT NULL DEFAULT '🍔',
    note TEXT NOT NULL DEFAULT '',
    tone TEXT NOT NULL DEFAULT 'mustard',
    customizable INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS tax_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT NOT NULL DEFAULT 'Sales Tax',
    rate_percent REAL NOT NULL DEFAULT 0,
    enabled INTEGER NOT NULL DEFAULT 0,
    applies_to_delivery INTEGER NOT NULL DEFAULT 0
  );
`);

function seedCatalog(): void {
  const categoryCount = (
    db.prepare("SELECT COUNT(*) AS count FROM catalog_categories").get() as { count: number }
  ).count;
  const productCount = (
    db.prepare("SELECT COUNT(*) AS count FROM catalog_products").get() as { count: number }
  ).count;
  const taxCount = (
    db.prepare("SELECT COUNT(*) AS count FROM tax_settings").get() as { count: number }
  ).count;

  if (categoryCount === 0) {
    const insert = db.prepare(
      `INSERT INTO catalog_categories (id, label, icon, description, sort_order, active)
       VALUES (@id, @label, @icon, @description, @sortOrder, 1)`,
    );
    seedCategories
      .filter((category) => category.id !== "all")
      .forEach((category, index) => {
        insert.run({
          id: category.id,
          label: category.label,
          icon: category.icon,
          description:
            category.id === "burger"
              ? "Smashed, stacked and seriously saucy."
              : category.id === "wrap"
                ? "One wrap. Zero regrets."
                : category.id === "fries"
                  ? "Six crispy personalities. Pick your mood."
                  : "Small upgrades. Big main-character energy.",
          sortOrder: index,
        });
      });
  }

  if (productCount === 0) {
    const insert = db.prepare(
      `INSERT INTO catalog_products
        (id, category_id, name, price, description, image, tags, emoji, note, tone, customizable, active, sort_order)
       VALUES
        (@id, @categoryId, @name, @price, @description, @image, @tags, @emoji, @note, @tone, @customizable, 1, @sortOrder)`,
    );
    seedItems.forEach((item, index) => {
      insert.run({
        id: item.id,
        categoryId: item.category,
        name: item.name,
        price: item.price,
        description: item.desc,
        image: item.image,
        tags: JSON.stringify(item.tags),
        emoji: item.emoji,
        note: "",
        tone: item.tone,
        customizable: item.customizable ? 1 : 0,
        sortOrder: index,
      });
    });
    seedAddOns.forEach((addOn, index) => {
      insert.run({
        id: addOn.id,
        categoryId: "addons",
        name: addOn.name,
        price: addOn.price,
        description: addOn.note,
        image: "",
        tags: JSON.stringify([]),
        emoji: addOn.emoji,
        note: addOn.note,
        tone: "mustard",
        customizable: 0,
        sortOrder: seedItems.length + index,
      });
    });
  }

  if (taxCount === 0) {
    db.prepare(
      `INSERT INTO tax_settings (id, name, rate_percent, enabled, applies_to_delivery)
       VALUES (1, ?, ?, ?, ?)`,
    ).run(defaultTaxSettings.name, defaultTaxSettings.ratePercent, 0, 0);
  }
}

seedCatalog();

const tones: Tone[] = ["mustard", "sky", "peach", "mint", "lilac", "cream"];

function toCategory(row: CategoryRow): AdminCategory {
  return {
    id: row.id,
    label: row.label,
    icon: row.icon,
    description: row.description,
    sortOrder: row.sort_order,
    active: Boolean(row.active),
  };
}

function toProduct(row: ProductRow): AdminProduct {
  let tags: string[] = [];
  try {
    const parsed = JSON.parse(row.tags) as unknown;
    if (Array.isArray(parsed)) tags = parsed.filter((tag): tag is string => typeof tag === "string");
  } catch {
    tags = [];
  }
  return {
    id: row.id,
    categoryId: row.category_id,
    name: row.name,
    price: row.price,
    description: row.description,
    image: row.image,
    tags,
    emoji: row.emoji,
    note: row.note,
    tone: tones.includes(row.tone as Tone) ? (row.tone as Tone) : "mustard",
    customizable: Boolean(row.customizable),
    active: Boolean(row.active),
    sortOrder: row.sort_order,
  };
}

function toTax(row: TaxRow): TaxSettings {
  return {
    id: row.id,
    name: row.name,
    ratePercent: row.rate_percent,
    enabled: Boolean(row.enabled),
    appliesToDelivery: Boolean(row.applies_to_delivery),
  };
}

export function listCategories(): AdminCategory[] {
  const rows = db
    .prepare("SELECT * FROM catalog_categories ORDER BY sort_order, id")
    .all() as CategoryRow[];
  return rows.map(toCategory);
}

export function listProducts(): AdminProduct[] {
  const rows = db
    .prepare("SELECT * FROM catalog_products ORDER BY sort_order, id")
    .all() as ProductRow[];
  return rows.map(toProduct);
}

export function getTaxSettings(): TaxSettings {
  const row = db.prepare("SELECT * FROM tax_settings WHERE id = 1").get() as TaxRow | undefined;
  return row ? toTax(row) : defaultTaxSettings;
}

export function getPublicCatalog(): PublicCatalog {
  const categories: PublicCategory[] = [
    { id: "all", label: "All", icon: "✦", description: "Everything on the menu." },
    ...listCategories()
      .filter((category) => category.active)
      .map(({ id, label, icon, description }) => ({ id, label, icon, description })),
  ];

  const products = listProducts().filter((product) => product.active);
  const items: PublicMenuItem[] = products
    .filter((product) => product.categoryId !== "addons")
    .map((product) => ({
      id: product.id,
      category: product.categoryId,
      name: product.name,
      price: product.price,
      desc: product.description,
      emoji: product.emoji,
      image: product.image,
      tags: product.tags,
      tone: product.tone,
      customizable: product.customizable,
    }));

  const addOns: AddOn[] = products
    .filter((product) => product.categoryId === "addons")
    .map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      emoji: product.emoji,
      note: product.note || product.description,
    }));

  return { site, categories, items, addOns, tax: getTaxSettings() };
}

export function getPricingCatalog(): {
  items: Map<string, { name: string; price: number }>;
  addOns: Map<string, { name: string; price: number }>;
} {
  const products = listProducts().filter((product) => product.active);
  return {
    items: new Map(
      products
        .filter((product) => product.categoryId !== "addons")
        .map((product) => [product.id, { name: product.name, price: product.price }]),
    ),
    addOns: new Map(
      products
        .filter((product) => product.categoryId === "addons")
        .map((product) => [product.id, { name: product.name, price: product.price }]),
    ),
  };
}

function uniqueId(prefix: string, taken: Set<string>): string {
  let base = prefix
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "item";
  let id = base;
  let suffix = 2;
  while (taken.has(id)) {
    id = `${base}-${suffix++}`;
  }
  return id;
}

export type CategoryInput = {
  id?: string;
  label: string;
  icon: string;
  description: string;
  sortOrder: number;
  active: boolean;
};

export function createCategory(input: CategoryInput): AdminCategory {
  const taken = new Set(listCategories().map((category) => category.id));
  const id = uniqueId(input.id || input.label, taken);
  db.prepare(
    `INSERT INTO catalog_categories (id, label, icon, description, sort_order, active)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(id, input.label, input.icon, input.description, input.sortOrder, input.active ? 1 : 0);
  return listCategories().find((category) => category.id === id)!;
}

export function updateCategory(id: string, patch: Partial<CategoryInput>): AdminCategory | undefined {
  const current = listCategories().find((category) => category.id === id);
  if (!current) return undefined;
  db.prepare(
    `UPDATE catalog_categories
     SET label = ?, icon = ?, description = ?, sort_order = ?, active = ?
     WHERE id = ?`,
  ).run(
    patch.label ?? current.label,
    patch.icon ?? current.icon,
    patch.description ?? current.description,
    patch.sortOrder ?? current.sortOrder,
    patch.active === undefined ? Number(current.active) : patch.active ? 1 : 0,
    id,
  );
  return listCategories().find((category) => category.id === id);
}

export function deleteCategory(id: string): { ok: boolean; error?: string } {
  if (id === "all" || id === "addons") {
    return { ok: false, error: "This built-in category cannot be removed." };
  }
  const productCount = (
    db.prepare("SELECT COUNT(*) AS count FROM catalog_products WHERE category_id = ?").get(id) as {
      count: number;
    }
  ).count;
  if (productCount > 0) {
    return { ok: false, error: "Move or remove its products before deleting this category." };
  }
  db.prepare("DELETE FROM catalog_categories WHERE id = ?").run(id);
  return { ok: true };
}

export type ProductInput = {
  id?: string;
  categoryId: string;
  name: string;
  price: number;
  description: string;
  image: string;
  tags: string[];
  emoji: string;
  note: string;
  tone: Tone;
  customizable: boolean;
  active: boolean;
  sortOrder: number;
};

export function createProduct(input: ProductInput): AdminProduct {
  const taken = new Set(listProducts().map((product) => product.id));
  const id = uniqueId(input.id || input.name, taken);
  db.prepare(
    `INSERT INTO catalog_products
      (id, category_id, name, price, description, image, tags, emoji, note, tone, customizable, active, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    input.categoryId,
    input.name,
    input.price,
    input.description,
    input.image,
    JSON.stringify(input.tags),
    input.emoji,
    input.note,
    input.tone,
    input.customizable ? 1 : 0,
    input.active ? 1 : 0,
    input.sortOrder,
  );
  return listProducts().find((product) => product.id === id)!;
}

export function updateProduct(id: string, patch: Partial<ProductInput>): AdminProduct | undefined {
  const current = listProducts().find((product) => product.id === id);
  if (!current) return undefined;
  const next = { ...current, ...patch };
  db.prepare(
    `UPDATE catalog_products
     SET category_id = ?, name = ?, price = ?, description = ?, image = ?, tags = ?, emoji = ?,
         note = ?, tone = ?, customizable = ?, active = ?, sort_order = ?
     WHERE id = ?`,
  ).run(
    next.categoryId,
    next.name,
    next.price,
    next.description,
    next.image,
    JSON.stringify(next.tags),
    next.emoji,
    next.note,
    next.tone,
    next.customizable ? 1 : 0,
    next.active ? 1 : 0,
    next.sortOrder,
    id,
  );
  return listProducts().find((product) => product.id === id);
}

export function deleteProduct(id: string): boolean {
  const result = db.prepare("UPDATE catalog_products SET active = 0 WHERE id = ?").run(id);
  return result.changes > 0;
}

export function updateTaxSettings(patch: Partial<Omit<TaxSettings, "id">>): TaxSettings {
  const current = getTaxSettings();
  db.prepare(
    `UPDATE tax_settings
     SET name = ?, rate_percent = ?, enabled = ?, applies_to_delivery = ?
     WHERE id = 1`,
  ).run(
    patch.name ?? current.name,
    patch.ratePercent ?? current.ratePercent,
    patch.enabled === undefined ? Number(current.enabled) : patch.enabled ? 1 : 0,
    patch.appliesToDelivery === undefined
      ? Number(current.appliesToDelivery)
      : patch.appliesToDelivery
        ? 1
        : 0,
  );
  return getTaxSettings();
}
