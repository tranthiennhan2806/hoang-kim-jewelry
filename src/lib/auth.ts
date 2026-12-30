import "server-only";
import { createHmac, randomInt, randomUUID, timingSafeEqual } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const COOKIE = "ts_admin";

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET thiếu hoặc ngắn hơn 32 ký tự");
  return s;
}
const key = () => new TextEncoder().encode(secret());
const mac = (s: string) => createHmac("sha256", secret()).update(s).digest();
const same = (a: string, b: string) => timingSafeEqual(mac(a), mac(b));

// Không có mật khẩu mặc định: chưa đặt ADMIN_PASSWORD thì không ai đăng nhập được
export function checkPassword(username: string, password: string) {
  const u = process.env.ADMIN_USERNAME || "admin";
  const p = process.env.ADMIN_PASSWORD;
  return Boolean(p) && same(username, u) && same(password, p!);
}

const fails = new Map<string, { n: number; until: number }>();
export function limited(k: string, max = 5, windowMs = 10 * 60_000) {
  const now = Date.now();
  const e = fails.get(k);
  if (!e || e.until < now) { fails.set(k, { n: 1, until: now + windowMs }); return false; }
  return ++e.n > max;
}

export async function createChallenge(username: string) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const jti = randomUUID();
  const token = await new SignJWT({ h: mac(`${jti}:${code}`).toString("hex"), use: "otp" })
    .setProtectedHeader({ alg: "HS256" }).setJti(jti).setSubject(username).setExpirationTime("5m").sign(key());
  return { code, token };
}

export async function checkOtp(token: string, code: string) {
  try {
    const { payload } = await jwtVerify(token, key());
    if (payload.use !== "otp" || limited(`otp:${payload.jti}`)) return null;
    return same(String(payload.h), mac(`${payload.jti}:${code}`).toString("hex")) ? String(payload.sub) : null;
  } catch {
    return null;
  }
}

export async function startSession(username: string) {
  const token = await new SignJWT({ use: "session" })
    .setProtectedHeader({ alg: "HS256" }).setSubject(username).setExpirationTime("2h").sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 7200,
  });
}

export async function isAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  try {
    return (await jwtVerify(token, key())).payload.use === "session";
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
