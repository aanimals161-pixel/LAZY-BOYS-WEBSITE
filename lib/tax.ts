export type TaxSettings = {
  id: number;
  name: string;
  ratePercent: number;
  enabled: boolean;
  appliesToDelivery: boolean;
};

export const defaultTaxSettings: TaxSettings = {
  id: 1,
  name: "Sales Tax",
  ratePercent: 0,
  enabled: false,
  appliesToDelivery: false,
};

export function calculateTax(
  subtotal: number,
  deliveryFee: number,
  tax: Pick<TaxSettings, "ratePercent" | "enabled" | "appliesToDelivery">,
): number {
  if (!tax.enabled || tax.ratePercent <= 0) return 0;
  const base = subtotal + (tax.appliesToDelivery ? deliveryFee : 0);
  return Math.round(base * (tax.ratePercent / 100));
}
