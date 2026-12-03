export const paymentMethods = ["cod", "card", "jazzcash", "easypaisa"] as const;

export type PaymentMethod = (typeof paymentMethods)[number];
export type OnlinePaymentMethod = Exclude<PaymentMethod, "cod">;

export const paymentStatuses = ["unpaid", "pending", "paid", "failed", "cancelled"] as const;
export type PaymentStatus = (typeof paymentStatuses)[number];

const methodLabels: Record<PaymentMethod, string> = {
  cod: "Cash on delivery",
  card: "Debit / credit card",
  jazzcash: "JazzCash",
  easypaisa: "Easypaisa",
};

const statusLabels: Record<PaymentStatus, string> = {
  unpaid: "Cash due",
  pending: "Payment pending",
  paid: "Paid",
  failed: "Payment failed",
  cancelled: "Cancelled",
};

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === "string" && (paymentMethods as readonly string[]).includes(value);
}

export function isOnlinePaymentMethod(value: unknown): value is OnlinePaymentMethod {
  return value === "card" || value === "jazzcash" || value === "easypaisa";
}

export function isPaymentStatus(value: unknown): value is PaymentStatus {
  return typeof value === "string" && (paymentStatuses as readonly string[]).includes(value);
}

export function paymentMethodLabel(method: PaymentMethod): string {
  return methodLabels[method];
}

export function paymentStatusLabel(status: PaymentStatus): string {
  return statusLabels[status];
}
