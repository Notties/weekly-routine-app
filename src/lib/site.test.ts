import { describe, expect, it } from "bun:test";
import { resolveSiteUrl } from "./site";

describe("resolveSiteUrl", () => {
  it("SITE_URL มาก่อน และตัด / ท้ายออก", () => {
    expect(
      resolveSiteUrl({ SITE_URL: "https://a.com/", VERCEL_PROJECT_PRODUCTION_URL: "b.vercel.app" })
    ).toBe("https://a.com");
  });
  it("บน Vercel ใช้โดเมนหลักของโปรเจกต์", () => {
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "b.vercel.app" })).toBe("https://b.vercel.app");
  });
  it("ไม่มีอะไรเลย → localhost", () => {
    expect(resolveSiteUrl({})).toBe("http://localhost:3000");
  });
});
