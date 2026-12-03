import type { Tone } from "@/lib/menu";

export function text(value: unknown, max: number, fallback = ""): string {
  return typeof value === "string" ? value.trim().slice(0, max) : fallback;
}

export function number(value: unknown, fallback: number, min: number, max: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function boolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value === "true" || value === "1";
  return fallback;
}

export function stringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim().slice(0, 30))
      .filter(Boolean)
      .slice(0, 6);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim().slice(0, 30))
      .filter(Boolean)
      .slice(0, 6);
  }
  return [];
}

const tones: Tone[] = ["mustard", "sky", "peach", "mint", "lilac", "cream"];

export function tone(value: unknown): Tone {
  return typeof value === "string" && tones.includes(value as Tone) ? (value as Tone) : "mustard";
}
