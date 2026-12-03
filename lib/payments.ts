import { createPaymentIntent, type StoredOrder } from "@/lib/db";
import type { OnlinePaymentMethod } from "@/lib/payment-methods";

export class PaymentConfigurationError extends Error {}

export function paymentProvider(): string {
  return (process.env.PAYMENT_PROVIDER ?? "mock").trim().toLowerCase();
}

/**
 * Sandbox payments simulate the full redirect and callback flow without moving
 * money. They are available in development, and in production only when
 * PAYMENT_ALLOW_MOCK is explicitly set to "true".
 */
export function mockPaymentsEnabled(): boolean {
  if (paymentProvider() !== "mock") return false;
  return process.env.NODE_ENV !== "production" || process.env.PAYMENT_ALLOW_MOCK === "true";
}

export function onlinePaymentsEnabled(): boolean {
  return mockPaymentsEnabled();
}

export async function startOnlinePayment(
  order: StoredOrder,
  method: OnlinePaymentMethod,
  origin: string,
): Promise<{ redirectUrl: string }> {
  if (!mockPaymentsEnabled()) {
    throw new PaymentConfigurationError(
      "Online payments are not configured yet. Please choose cash on delivery.",
    );
  }

  const intent = await createPaymentIntent({
    orderCode: order.code,
    provider: "sandbox",
    method,
    amount: order.total,
  });

  return {
    redirectUrl: `${origin}/pay/sandbox?token=${encodeURIComponent(intent.token)}`,
  };
}
