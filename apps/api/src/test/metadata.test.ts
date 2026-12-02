import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { SignJWT } from "jose";
import { createApp } from "../app";

vi.mock("../lib/metadata", () => ({
  scrapeMetadata: vi.fn(async (url: string) => ({
    title: new URL(url).hostname,
    description: null,
    favicon: null,
    image: null,
    type: url.includes("github.com") ? "github" : "article",
  })),
}));

const app = createApp();

async function makeJwt() {
  const secret = new TextEncoder().encode("test-secret-for-tests");
  return new SignJWT({ sub: "prov1", email: "test@example.com" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("1h")
    .sign(secret);
}

describe("GET /api/v1/metadata", () => {
  it("returns scraped metadata", async () => {
    const token = await makeJwt();
    const res = await request(app)
      .get("/api/v1/metadata?url=https://github.com/user/repo")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ title: "github.com", type: "github" });
  });

  it("returns 400 when url param is missing", async () => {
    const token = await makeJwt();
    const res = await request(app).get("/api/v1/metadata").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/url.*required/i);
  });

  it("returns 400 for invalid URL", async () => {
    const token = await makeJwt();
    const res = await request(app)
      .get("/api/v1/metadata?url=not-a-url")
      .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(400);
  });

  it("returns 401 without auth", async () => {
    const res = await request(app).get("/api/v1/metadata?url=https://a.com");
    expect(res.status).toBe(401);
  });
});
