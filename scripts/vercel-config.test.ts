import { describe, expect, test } from "bun:test";
import config from "../vercel.json";

describe("Vercel deployment configuration", () => {
  test("builds the Vite application into dist", () => {
    expect(config.framework).toBe("vite");
    expect(config.buildCommand).toBe("bun run build");
    expect(config.outputDirectory).toBe("dist");
  });

  test("serves index.html for direct app page requests including admin", () => {
    expect(config.rewrites).toEqual([
      { source: "/:path*", destination: "/index.html" },
    ]);
    expect(config.redirects.some((rule) => rule.source.startsWith("/admin"))).toBe(false);
  });

  test("preserves the legacy shop permanent redirect", () => {
    expect(config.redirects.find((rule) => rule.source === "/shop")).toEqual({
      source: "/shop", destination: "/products", permanent: true,
    });
  });

  test("preserves the legacy contact permanent redirect", () => {
    expect(config.redirects.find((rule) => rule.source === "/contact-us")).toEqual({
      source: "/contact-us", destination: "/contact", permanent: true,
    });
  });

  test("does not self-redirect the homepage and retain WordPress query loops", () => {
    expect(config.redirects.some((rule) => rule.source === "/" && rule.destination === "/")).toBe(false);
  });
});