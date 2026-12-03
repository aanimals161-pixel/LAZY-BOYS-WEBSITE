"use client";

import { useState, type FormEvent } from "react";
import { money } from "@/lib/menu";
import type { OnlinePaymentMethod } from "@/lib/payment-methods";

type Props = {
  token: string;
  amount: number;
  orderCode: string;
  method: OnlinePaymentMethod;
  methodLabel: string;
};

const methodMarks: Record<OnlinePaymentMethod, string> = {
  card: "CARD",
  jazzcash: "JC",
  easypaisa: "EP",
};

export function SandboxCheckout({ token, amount, orderCode, method, methodLabel }: Props) {
  const [submitting, setSubmitting] = useState<"success" | "failure" | null>(null);
  const [error, setError] = useState("");

  async function complete(outcome: "success" | "failure") {
    setError("");
    setSubmitting(outcome);

    try {
      // Only the opaque payment token and the sandbox outcome reach the server.
      // No card number, expiry, CVV or wallet PIN is collected on this page.
      const response = await fetch("/api/payments/mock/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, outcome }),
      });
      const data = (await response.json()) as { ok: boolean; error?: string; redirectUrl?: string };
      if (!response.ok || !data.redirectUrl) {
        setError(data.error ?? "We couldn't complete this payment. Try again.");
        setSubmitting(null);
        return;
      }
      window.location.assign(data.redirectUrl);
    } catch {
      setError("Network error. Check your connection and try again.");
      setSubmitting(null);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void complete("success");
  }

  return (
    <section className="pay-card" aria-labelledby="pay-title">
      <div className="pay-card-top">
        <span className="pay-badge">SANDBOX · NO REAL MONEY</span>
        <span className="pay-order">Order {orderCode}</span>
      </div>

      <h1 id="pay-title">Confirm your payment</h1>
      <div className="pay-amount">
        <strong>{money(amount)}</strong>
        <span>Amount due</span>
      </div>

      <div className="pay-method">
        <span className="pay-method-mark" aria-hidden="true">{methodMarks[method]}</span>
        <div>
          <strong>{methodLabel}</strong>
          <small>Simulated hosted checkout</small>
        </div>
      </div>

      <div className="pay-sandbox-note">
        This page simulates a payment gateway. No card number, CVV, wallet PIN or real money is
        involved. In live mode you would be handed off to the gateway&apos;s secure checkout.
      </div>

      <form className="pay-form" onSubmit={onSubmit}>
        {error && <p className="pay-error" role="alert">{error}</p>}

        <button className="pay-submit" type="submit" disabled={submitting !== null}>
          {submitting === "success" ? "PROCESSING…" : `PAY ${money(amount)}`}
        </button>
        <button
          className="pay-fail"
          type="button"
          disabled={submitting !== null}
          onClick={() => void complete("failure")}
        >
          {submitting === "failure" ? "CANCELLING…" : "Simulate a failed payment"}
        </button>
      </form>

      <p className="pay-secure-note">
        Lazy Boys never receives or stores card numbers, CVVs or wallet PINs. Those details stay
        with the payment provider.
      </p>
    </section>
  );
}
