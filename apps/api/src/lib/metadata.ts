import { load } from "cheerio";
import { lookup } from "dns/promises";
import { isIP } from "net";

export type ResourceType = "github" | "video" | "pdf" | "article" | "other";

export interface PageMetadata {
  title: string;
  description: string | null;
  favicon: string | null;
  image: string | null;
  type: ResourceType;
}

const FETCH_TIMEOUT_MS = 6000;
const MAX_HTML_BYTES = 1_000_000;

export function detectResourceType(url: string): ResourceType {
  try {
    const { hostname, pathname } = new URL(url);
    const host = hostname.replace(/^www\./, "");
    if (host === "github.com" || host === "gist.github.com") return "github";
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtu.be" ||
      host === "vimeo.com" ||
      host === "loom.com"
    )
      return "video";
    if (pathname.toLowerCase().endsWith(".pdf") || pathname.includes("/pdf/")) return "pdf";
    return "article";
  } catch {
    return "article";
  }
}

function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::") return true;
    if (v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const mapped = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return mapped ? isPrivateAddress(mapped[1]!) : false;
  }
  const parts = ip.split(".").map(Number);
  const [a, b] = parts as [number, number];
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

/** Blocks requests to localhost / private networks so the scraper can't be used for SSRF. */
async function assertPublicUrl(url: URL): Promise<void> {
  if (url.protocol !== "http:" && url.protocol !== "https:")
    throw new Error("Unsupported protocol");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal")) {
    throw new Error("Private host");
  }
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.some((a) => isPrivateAddress(a.address))) throw new Error("Private host");
}

function absolute(href: string | undefined | null, base: string): string | null {
  if (!href) return null;
  try {
    const u = new URL(href.trim(), base);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}

function clean(text: string | undefined | null, max: number): string | null {
  if (!text) return null;
  const t = text.replace(/\s+/g, " ").trim();
  if (!t) return null;
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

function fallback(url: string): PageMetadata {
  let title = url;
  try {
    const u = new URL(url);
    title = u.hostname.replace(/^www\./, "");
    if (detectResourceType(url) === "pdf") {
      const file = decodeURIComponent(u.pathname.split("/").filter(Boolean).pop() ?? "");
      if (file) title = `${file.replace(/\.pdf$/i, "")} · ${title}`;
    }
  } catch {
    // keep raw
  }
  return {
    title,
    description: null,
    favicon: googleFavicon(url),
    image: youtubeThumbnail(url),
    type: detectResourceType(url),
  };
}

function googleFavicon(url: string): string | null {
  try {
    return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`;
  } catch {
    return null;
  }
}

function youtubeThumbnail(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1);
    else if (host === "youtube.com")
      id = u.searchParams.get("v") ?? u.pathname.match(/\/shorts\/([^/]+)/)?.[1] ?? null;
    return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
  } catch {
    return null;
  }
}

async function readCapped(res: Response): Promise<string> {
  if (!res.body) return res.text();
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < MAX_HTML_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  reader.cancel().catch(() => undefined);
  return Buffer.concat(chunks).toString("utf8");
}

export async function scrapeMetadata(rawUrl: string): Promise<PageMetadata> {
  const base = fallback(rawUrl);
  let url: URL;
  try {
    url = new URL(rawUrl);
    await assertPublicUrl(url);
  } catch {
    return base;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SanchayBot/1.0; +https://sanchay-web.vercel.app)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    // Re-check the final host after redirects
    await assertPublicUrl(new URL(res.url || url.href));

    if (!res.ok) return base;
    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("application/pdf")) return { ...base, type: "pdf" };
    if (!contentType.includes("html")) return base;

    const html = await readCapped(res);
    const $ = load(html);
    const meta = (key: string) =>
      $(`meta[property="${key}"]`).attr("content") ?? $(`meta[name="${key}"]`).attr("content");

    const finalUrl = res.url || url.href;
    const title =
      clean(meta("og:title"), 300) ??
      clean(meta("twitter:title"), 300) ??
      clean($("title").first().text(), 300) ??
      base.title;
    const description =
      clean(meta("og:description"), 500) ??
      clean(meta("twitter:description"), 500) ??
      clean(meta("description"), 500);
    const image =
      absolute(meta("og:image") ?? meta("og:image:url") ?? meta("twitter:image"), finalUrl) ??
      base.image;
    const favicon =
      absolute(
        $('link[rel="icon"]').attr("href") ??
          $('link[rel="shortcut icon"]').attr("href") ??
          $('link[rel="apple-touch-icon"]').attr("href"),
        finalUrl,
      ) ?? base.favicon;

    return { title, description, favicon, image, type: base.type };
  } catch {
    return base;
  } finally {
    clearTimeout(timeout);
  }
}
