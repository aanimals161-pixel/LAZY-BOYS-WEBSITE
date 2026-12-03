#!/usr/bin/env node
/**
 * One-time migration from the old local SQLite database to Supabase.
 *
 * This script is intentionally NOT part of the Next.js runtime. It uses the
 * sqlite3 command-line tool in read-only mode so the application itself has no
 * node:sqlite or node:fs dependency.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run migrate:sqlite
 *   SQLITE_DB=path/to/lazyboys.db ... npm run migrate:sqlite
 */

import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const supabaseUrl = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
const sqlitePath = resolve(process.env.SQLITE_DB ?? "data/lazyboys.db");

if (!supabaseUrl || !serviceKey) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running the migration.");
  process.exit(1);
}

const databaseUri = `${pathToFileURL(sqlitePath).href}?mode=ro`;

async function sqliteJson(sql) {
  const { stdout } = await execFileAsync(
    "sqlite3",
    ["-json", "-uri", databaseUri, sql],
    { maxBuffer: 64 * 1024 * 1024, windowsHide: true },
  );
  const text = stdout.trim();
  return text ? JSON.parse(text) : [];
}

function bool(value) {
  return value === true || value === 1 || value === "1";
}

function orderPayload(row) {
  return {
    id: row.id,
    code: row.code,
    customer_name: row.customer_name,
    phone: row.phone,
    mode: row.mode,
    address: row.address,
    notes: row.notes,
    items: row.items,
    subtotal: row.subtotal,
    delivery_fee: row.delivery_fee,
    tax_amount: row.tax_amount ?? 0,
    tax_rate: row.tax_rate ?? 0,
    total: row.total,
    status: row.status,
    admin_status: row.admin_status,
    payment_method: row.payment_method ?? "cod",
    payment_status: row.payment_status ?? "unpaid",
    payment_ref: row.payment_ref,
    paid_at: row.paid_at,
    created_at: row.created_at,
  };
}

async function push(table, rows, conflictColumn) {
  if (rows.length === 0) {
    console.log(`  ${table}: nothing to migrate`);
    return;
  }

  const response = await fetch(
    `${supabaseUrl}/rest/v1/${table}?on_conflict=${encodeURIComponent(conflictColumn)}`,
    {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(rows),
    },
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${table} import failed (${response.status}): ${body}`);
  }

  console.log(`  ${table}: ${rows.length} rows migrated`);
}

async function main() {
  console.log(`Reading ${sqlitePath} in read-only mode...`);

  let tableRows;
  try {
    tableRows = await sqliteJson(
      "select name from sqlite_master where type = 'table' and name in " +
        "('orders','payment_intents','catalog_categories','catalog_products','tax_settings')",
    );
  } catch (error) {
    console.error("Could not read the SQLite database. Is the sqlite3 CLI installed and the path correct?");
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }

  const tables = new Set(tableRows.map((row) => row.name));
  const data = {};

  for (const table of [
    "catalog_categories",
    "catalog_products",
    "tax_settings",
    "orders",
    "payment_intents",
  ]) {
    data[table] = tables.has(table)
      ? await sqliteJson(`select * from ${table}`)
      : [];
  }

  const categories = data.catalog_categories.map((row) => ({
    id: row.id,
    label: row.label,
    icon: row.icon ?? "✦",
    description: row.description ?? "",
    sort_order: row.sort_order ?? 0,
    active: bool(row.active),
  }));

  const products = data.catalog_products.map((row) => ({
    id: row.id,
    category_id: row.category_id,
    name: row.name,
    price: row.price,
    description: row.description ?? "",
    image: row.image ?? "",
    tags: row.tags ?? "[]",
    emoji: row.emoji ?? "🍔",
    note: row.note ?? "",
    tone: row.tone ?? "mustard",
    customizable: bool(row.customizable),
    active: bool(row.active),
    sort_order: row.sort_order ?? 0,
  }));

  const tax = data.tax_settings.map((row) => ({
    id: 1,
    name: row.name ?? "Sales Tax",
    rate_percent: row.rate_percent ?? 0,
    enabled: bool(row.enabled),
    applies_to_delivery: bool(row.applies_to_delivery),
  }));

  const orders = data.orders.map(orderPayload);

  const intents = data.payment_intents.map((row) => ({
    token: row.token,
    order_code: row.order_code,
    provider: row.provider,
    method: row.method,
    amount: row.amount,
    status: row.status,
    provider_ref: row.provider_ref,
    created_at: row.created_at,
    updated_at: row.updated_at,
    paid_at: row.paid_at,
  }));

  console.log("Uploading to Supabase...");
  await push("catalog_categories", categories, "id");
  await push("catalog_products", products, "id");
  await push("tax_settings", tax, "id");
  await push("orders", orders, "id");
  await push("payment_intents", intents, "token");

  console.log("Migration complete.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
