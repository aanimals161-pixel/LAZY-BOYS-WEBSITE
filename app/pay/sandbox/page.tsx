import type { Metadata } from "next";
import Link from "next/link";
import { SandboxCheckout } from "@/components/SandboxCheckout";
import { getOrderByCode, getPaymentIntent } from "@/lib/db";
import { isOnlinePaymentMethod, paymentMethodLabel } from "@/lib/payment-methods";
import { mockPaymentsEnabled } from "@/lib/payments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sandbox payment — Lazy Boys",
  robots: { index: false, follow: false },
};

function PaymentShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="pay-page">
      <div className="pay-shell">
        <Link className="pay-brand" href="/" aria-label="Lazy Boys home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Lazy Boys logo" />
          <span>
            LAZY <em>BOYS</em>
            <small>secure payments</small>
          </span>
        </Link>
        {children}
        <p className="pay-footer-note">Lazy Boys never stores card numbers or wallet PINs.</p>
      </div>
    </main>
  );
}

export default async function SandboxPaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const intent = token ? await getPaymentIntent(token) : undefined;
  const order = intent ? await getOrderByCode(intent.order_code) : undefined;

  if (!mockPaymentsEnabled()) {
    return (
      <PaymentShell>
        <div className="pay-card pay-message">
          <span className="pay-badge">PAYMENTS</span>
          <h1>Online payments are not available.</h1>
          <p>Please return to checkout and choose cash on delivery.</p>
          <Link className="pay-submit" href="/">Back to the menu</Link>
        </div>
      </PaymentShell>
    );
  }

  if (!intent || !order || !isOnlinePaymentMethod(intent.method)) {
    return (
      <PaymentShell>
        <div className="pay-card pay-message">
          <span className="pay-badge">PAYMENT EXPIRED</span>
          <h1>This payment link has expired.</h1>
          <p>Go back to the menu and start a new order to try again.</p>
          <Link className="pay-submit" href="/">Back to the menu</Link>
        </div>
      </PaymentShell>
    );
  }

  if (intent.status === "paid") {
    return (
      <PaymentShell>
        <div className="pay-card pay-message">
          <span className="pay-badge pay-badge-ok">PAYMENT COMPLETE</span>
          <h1>This bill is already paid.</h1>
          <p>Order {order.code} has been confirmed. No further payment is needed.</p>
          <Link className="pay-submit" href={`/?payment=success&code=${encodeURIComponent(order.code)}`}>
            View order
          </Link>
        </div>
      </PaymentShell>
    );
  }

  if (intent.status === "failed" || intent.status === "cancelled") {
    return (
      <PaymentShell>
        <div className="pay-card pay-message">
          <span className="pay-badge pay-badge-bad">PAYMENT FAILED</span>
          <h1>That payment didn&apos;t go through.</h1>
          <p>Your order is saved. Open it to retry payment or choose cash on delivery.</p>
          <Link className="pay-submit" href={`/?payment=failed&code=${encodeURIComponent(order.code)}`}>
            View order
          </Link>
        </div>
      </PaymentShell>
    );
  }

  return (
    <PaymentShell>
      <SandboxCheckout
        token={intent.token}
        amount={intent.amount}
        orderCode={order.code}
        method={intent.method}
        methodLabel={paymentMethodLabel(intent.method)}
      />
    </PaymentShell>
  );
}
