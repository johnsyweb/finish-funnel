import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_HOMEPAGE } from "../siteConstants";

const sitemap = readFileSync(
  resolve(__dirname, "../../public/sitemap.xml"),
  "utf8",
);

describe("public/sitemap.xml", () => {
  it("lists the landing page on its canonical URL", () => {
    expect(sitemap).toContain(`<loc>${SITE_HOMEPAGE}</loc>`);
  });

  it("lists only the landing page, never the userscript or images", () => {
    const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (match) => match[1],
    );

    expect(locations).toEqual([SITE_HOMEPAGE]);
  });
});
