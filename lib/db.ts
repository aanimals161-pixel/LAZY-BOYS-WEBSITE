import { DatabaseSync } from "node:sqlite";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { OnlinePaymentMethod, PaymentMethod, PaymentStatus } from "@/lib/payment-methods";

export type OrderMode = "delivery" | "pickup";

export type StoredOrder = {
  id: string;
  code: string;
  customer_name: string;
  phone: string;
  mode: OrderMode;
  address: string | null;
  notes: string | null;
  items: string;
  subtotal: number;
  delivery_fee: number;
  tax_amount: number;
  tax_rate: number;
  total: number;
  status: string;
  admin_status: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_ref: string | null;
  paid_at: string | null;
  created_at: string;
};

export type PublicOrder = {
  code: string;
  customerName: string;
  mode: OrderMode;
  address: string | null;
  notes: string | null;
  items: { name: string; qty: number; addOnNames: string[]; lineTotal: number }[];
  subtotal: number;
  deliveryFee: number;
  taxAmount: number;
  taxRate: number;
  total: number;
  status: string;
  eta: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
};

export type PaymentIntent = {
  token: string;
  order_code: string;
  provider: string;
  method: OnlinePaymentMethod;
  amount: number;
  status: PaymentStatus;
  provider_ref: string | null;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
};

const dataDir = path.join(process.cwd(), "data");
mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, "lazyboys.db"));
db.exec("PRAGMA journal_mode = WAL;");
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    mode TEXT NOT NULL,
    address TEXT,
    notes TEXT,
    items TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    delivery_fee INTEGER NOT NULL,
    tax_amount INTEGER NOT NULL DEFAULT 0,
    tax_rate REAL NOT NULL DEFAULT 0,
    total INTEGER NOT NULL,
    status TEXT NOT NULL,
    admin_status TEXT,
    payment_method TEXT NOT NULL DEFAULT 'cod',
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    payment_ref TEXT,
    paid_at TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(code);
  CREATE TABLE IF NOT EXISTS payment_intents (
    token TEXT PRIMARY KEY,
    order_code TEXT NOT NULL,
    provider TEXT NOT NULL,
    method TEXT NOT NULL,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL,
    provider_ref TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    paid_at TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_payment_intents_order ON payment_intents(order_code);
`);

// Keep older local databases in sync with the current schema.
const orderColumns = (db.prepare("PRAGMA table_info(orders)").all() as { name: string }[]).map(
  (column) => column.name,
);
const migrations: [string, string][] = [
  ["tax_amount", "INTEGER NOT NULL DEFAULT 0"],
  ["tax_rate", "REAL NOT NULL DEFAULT 0"],
  ["admin_status", "TEXT"],
  ["payment_method", "TEXT NOT NULL DEFAULT 'cod'"],
  ["payment_status", "TEXT NOT NULL DEFAULT 'unpaid'"],
  ["payment_ref", "TEXT"],
  ["paid_at", "TEXT"],
];
for (const [column, definition] of migrations) {
  if (!orderColumns.includes(column)) {
    db.exec(`ALTER TABLE orders ADD COLUMN ${column} ${definition}`);
  }
}

export function getDb(): DatabaseSync {
  return db;
}

function makeCode(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  const suffix = Math.floor(Math.random() * 900 + 100);
  return `LB-${stamp}${suffix}`;
}

export function createOrder(input: {
  customerName: string;
  phone: string;
  mode: OrderMode;
  address: string | null;
  notes: string | null;
  items: { name: string; qty: number; addOnNames: string[]; lineTotal: number }[];
  subtotal: number;
  deliveryFee: number;
  taxAmount: number;
  taxRate: number;
  total: number;
  paymentMethod: PaymentMethod;
}): StoredOrder {
  let code = makeCode();
  while (db.prepare("SELECT 1 FROM orders WHERE code = ?").get(code)) {
    code = makeCode();
  }

  const order: StoredOrder = {
    id: randomUUID(),
    code,
    customer_name: input.customerName,
    phone: input.phone,
    mode: input.mode,
    address: input.address,
    notes: input.notes,
    items: JSON.stringify(input.items),
    subtotal: input.subtotal,
    delivery_fee: input.deliveryFee,
    tax_amount: input.taxAmount,
    tax_rate: input.taxRate,
    total: input.total,
    status: "Received",
    admin_status: null,
    payment_method: input.paymentMethod,
    payment_status: input.paymentMethod === "cod" ? "unpaid" : "pending",
    payment_ref: null,
    paid_at: null,
    created_at: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO orders
      (id, code, customer_name, phone, mode, address, notes, items, subtotal, delivery_fee,
       tax_amount, tax_rate, total, status, admin_status, payment_method, payment_status,
       payment_ref, paid_at, created_at)
     VALUES
      (@id, @code, @customer_name, @phone, @mode, @address, @notes, @items, @subtotal, @delivery_fee,
       @tax_amount, @tax_rate, @total, @status, @admin_status, @payment_method, @payment_status,
       @payment_ref, @paid_at, @created_at)`,
  ).run(order);

  return order;
}

export function getOrderByCode(code: string): StoredOrder | undefined {
  return db.prepare("SELECT * FROM orders WHERE code = ?").get(code.toUpperCase()) as
    | StoredOrder
    | undefined;
}

export function listOrders(): StoredOrder[] {
  return db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as StoredOrder[];
}

export function setOrderStatus(code: string, status: string): StoredOrder | undefined {
  const result = db
    .prepare("UPDATE orders SET admin_status = ? WHERE code = ? RETURNING *")
    .get(status, code.toUpperCase()) as StoredOrder | undefined;
  return result;
}

export function createPaymentIntent(input: {
  orderCode: string;
  provider: string;
  method: OnlinePaymentMethod;
  amount: number;
}): PaymentIntent {
  const token = randomBytes(24).toString("hex");
  const now = new Date().toISOString();

  db.exec("BEGIN");
  try {
    db.prepare(
      `INSERT INTO payment_intents
        (token, order_code, provider, method, amount, status, provider_ref, created_at, updated_at, paid_at)
       VALUES
        (@token, @order_code, @provider, @method, @amount, @status, NULL, @created_at, @updated_at, NULL)`,
    ).run({
      token,
      order_code: input.orderCode.toUpperCase(),
      provider: input.provider,
      method: input.method,
      amount: input.amount,
      status: "pending",
      created_at: now,
      updated_at: now,
    });
    db.prepare(
      `UPDATE orders SET payment_method = ?, payment_status = 'pending' WHERE code = ?`,
    ).run(input.method, input.orderCode.toUpperCase());
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return getPaymentIntent(token)!;
}

export function getPaymentIntent(token: string): PaymentIntent | undefined {
  return db.prepare("SELECT * FROM payment_intents WHERE token = ?").get(token) as
    | PaymentIntent
    | undefined;
}

export function completePaymentIntent(
  token: string,
  outcome: "paid" | "failed",
): { intent: PaymentIntent; order: StoredOrder | undefined } | undefined {
  const intent = getPaymentIntent(token);
  if (!intent) return undefined;

  const order = getOrderByCode(intent.order_code);
  if (intent.status === "paid") return { intent, order };
  if (!order) return { intent, order: undefined };

  const now = new Date().toISOString();
  const providerRef = outcome === "paid" ? `sandbox_${token.slice(0, 12)}` : null;

  db.exec("BEGIN");
  try {
    db.prepare(
      `UPDATE payment_intents
       SET status = ?, provider_ref = ?, updated_at = ?, paid_at = ?
       WHERE token = ?`,
    ).run(outcome, providerRef, now, outcome === "paid" ? now : null, token);
    db.prepare(
      `UPDATE orders
       SET payment_method = ?, payment_status = ?, payment_ref = ?, paid_at = ?
       WHERE code = ?`,
    ).run(
      intent.method,
      outcome,
      providerRef,
      outcome === "paid" ? now : null,
      intent.order_code,
    );
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return { intent: getPaymentIntent(token)!, order: getOrderByCode(intent.order_code) };
}

export function orderStatus(order: StoredOrder): { status: string; eta: string } {
  if (order.admin_status) {
    return {
      status: order.admin_status,
      eta: "Updated by the Lazy Boys team.",
    };
  }

  const minutes = (Date.now() - Date.parse(order.created_at)) / 60000;

  if (minutes < 2) {
    return { status: "Order received", eta: "We've got it. Counting down with you." };
  }
  if (minutes < 10) {
    return { status: "In the kitchen", eta: "Smashing, tossing, packing… the good stuff." };
  }
  if (minutes < 22) {
    return {
      status: order.mode === "delivery" ? "Out for delivery" : "Ready for pickup",
      eta: order.mode === "delivery" ? "Rider is on the way." : "Come through, it's hot.",
    };
  }
  return { status: "Completed", eta: "Hope it was bussin'. Order again!" };
}

export function toPublicOrder(order: StoredOrder): PublicOrder {
  const live = orderStatus(order);
  return {
    code: order.code,
    customerName: order.customer_name,
    mode: order.mode,
    address: order.address,
    notes: order.notes,
    items: JSON.parse(order.items) as PublicOrder["items"],
    subtotal: order.subtotal,
    deliveryFee: order.delivery_fee,
    taxAmount: order.tax_amount,
    taxRate: order.tax_rate,
    total: order.total,
    status: live.status,
    eta: live.eta,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    paidAt: order.paid_at,
    createdAt: order.created_at,
  };
}
