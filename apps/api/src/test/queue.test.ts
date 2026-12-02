import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { scrapeMetadata, detectResourceType } from "../lib/metadata";

// Resolve every host to a public IP so the SSRF guard lets test URLs through.
vi.mock("dns/promises", () => ({
  lookup: vi.fn(async (host: string) =>
    host === "internal.example.com" ? [{ address: "10.0.0.5" }] : [{ address: "93.184.216.34" }],
  ),
}));

const mockFetch = vi.fn();
beforeEach(() => vi.stubGlobal("fetch", mockFetch));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function html(body: string) {
  return new Response(body, { status: 200, headers: { "content-type": "text/html" } });
}

describe("detectResourceType", () => {
  it.each([
    ["https://github.com/user/repo", "github"],
    ["https://www.youtube.com/watch?v=abc", "video"],
    ["https://youtu.be/abc123", "video"],
    ["https://example.com/paper.PDF", "pdf"],
    ["https://blog.example.com/post", "article"],
  ])("%s → %s", (url, type) => {
    expect(detectResourceType(url)).toBe(type);
  });
});

describe("scrapeMetadata", () => {
  it("reads OG tags regardless of attribute order", async () => {
    mockFetch.mockResolvedValueOnce(
      html(`<html><head>
        <meta content="React docs" property="og:title" />
        <meta name="description" content="The library for web and native UIs" />
        <meta property="og:image" content="/og.png" />
        <link rel="icon" href="/favicon.ico" />
      </head></html>`),
    );
    const meta = await scrapeMetadata("https://react.dev");
    expect(meta.title).toBe("React docs");
    expect(meta.description).toBe("The library for web and native UIs");
    expect(meta.image).toBe("https://react.dev/og.png");
    expect(meta.favicon).toBe("https://react.dev/favicon.ico");
  });

  it("falls back to hostname when fetch fails", async () => {
    mockFetch.mockRejectedValueOnce(new Error("AbortError"));
    const meta = await scrapeMetadata("https://www.slow-site.example.com/x");
    expect(meta.title).toBe("slow-site.example.com");
    expect(meta.description).toBeNull();
  });

  it("refuses private network hosts without fetching", async () => {
    const meta = await scrapeMetadata("http://internal.example.com/admin");
    expect(mockFetch).not.toHaveBeenCalled();
    expect(meta.title).toBe("internal.example.com");
  });

  it("refuses localhost", async () => {
    await scrapeMetadata("http://localhost:3001/api/v1/health");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("uses YouTube thumbnail when the page has no og:image", async () => {
    mockFetch.mockResolvedValueOnce(html("<title>Video</title>"));
    const meta = await scrapeMetadata("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(meta.type).toBe("video");
    expect(meta.image).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
  });
});
