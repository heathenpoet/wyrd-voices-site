// The lock for Member HQ. Nothing behind it exists as a public file: this function hands out the page.
// The password is the MEMBER_PASSWORD variable in Netlify. With no password set, nobody gets in.
import { hqPage, loginPage } from "../../member-hq/render.ts";
import { data } from "../../member-hq/data.ts";

declare const Netlify: { env: { get(name: string): string | undefined } };

const COOKIE = "wv_member";
const DAYS = 90;
const enc = new TextEncoder();

const sign = async (secret: string, text: string) => {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
  return [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
};
const same = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
const headers = (extra: Record<string, string> = {}) => ({
  "content-type": "text/html; charset=utf-8",
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow, noarchive",
  "referrer-policy": "same-origin",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  ...extra,
});
const page = (html: string, status = 200, extra = {}) => new Response(html, { status, headers: headers(extra) });
const go = (extra = {}) => new Response(null, { status: 303, headers: headers({ location: "/members", ...extra }) });
const cookie = (value: string, age: number) => `${COOKIE}=${value}; Path=/members; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;

const signedIn = async (req: Request, password: string) => {
  const raw = (req.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1) ?? "";
  const [until, mac] = raw.split(".");
  if (!/^\d+$/.test(until ?? "") || !mac || Number(until) < Date.now()) return false;
  return same(mac, await sign(password, "member:" + until));
};

export default async (req: Request) => {
  const password = Netlify.env.get("MEMBER_PASSWORD")?.trim();
  const path = new URL(req.url).pathname.replace(/\/+$/, "").toLowerCase();
  if (!password) return page(loginPage("Member HQ isn't open yet.", true), 503);

  if (path === "/members/login" && req.method === "POST") {
    let typed = "";
    try { typed = String((await req.formData()).get("password") ?? "").trim(); } catch { /* treated as wrong */ }
    // Compared as signatures, so timing gives nothing away
    if (!same(await sign(password, typed), await sign(password, password))) return page(loginPage("That's not the password. Check for capitals and try again."), 401);
    const until = String(Date.now() + DAYS * 864e5);
    return go({ "set-cookie": cookie(`${until}.${await sign(password, "member:" + until)}`, DAYS * 86400) });
  }
  if (path === "/members/logout") return go({ "set-cookie": cookie("", 0) });
  if (!(await signedIn(req, password))) return page(loginPage(), 401);
  if (path !== "/members") return page(hqPage(data), 404);
  return page(hqPage(data));
};

export const config = { path: ["/members", "/members/*"], rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ["ip", "domain"] } };
