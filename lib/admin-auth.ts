import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "lb_admin";
const SESSION_MS = 12 * 60 * 60 * 1000;

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "123456LB";
}

function secret(): string {
  return process.env.ADMIN_SECRET ?? `lazy-boys-admin::${adminPassword()}`;
}

function digest(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function checkAdminPassword(input: string): boolean {
  if (!input) return false;
  return safeEqual(digest(input), digest(adminPassword()));
}

export function createAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ exp: Date.now() + SESSION_MS, v: 1 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  if (!safeEqual(signature, sign(payload))) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      exp?: number;
      v?: number;
    };
    return parsed.v === 1 && typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function cookieValue(name: string, value: string, maxAge: number, request?: Request): string {
  const host = request ? new URL(request.url).hostname : "";
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1";
  const secure =
    process.env.NODE_ENV === "production" && !isLocal && process.env.ADMIN_COOKIE_SECURE !== "false"
      ? "; Secure"
      : "";
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function setAdminCookie(response: Response, token: string, request?: Request): void {
  response.headers.append(
    "Set-Cookie",
    cookieValue(ADMIN_COOKIE, token, Math.floor(SESSION_MS / 1000), request),
  );
}

export function clearAdminCookie(response: Response, request?: Request): void {
  response.headers.append("Set-Cookie", cookieValue(ADMIN_COOKIE, "", 0, request));
}

export function isAdminRequest(request: Request): boolean {
  const header = request.headers.get("cookie") ?? "";
  const token = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_COOKIE}=`))
    ?.slice(ADMIN_COOKIE.length + 1);
  return verifyAdminToken(token);
}

export function unauthorized(): Response {
  return Response.json({ ok: false, error: "Admin login required." }, { status: 401 });
}
