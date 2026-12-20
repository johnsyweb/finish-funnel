import { describe, expect, it } from "vitest";
import { buildLandingPageHeadMarkup } from "../buildLandingPageHeadMarkup";
import {
  LANDING_PAGE_DESCRIPTION,
  OG_IMAGE_URL,
  SITE_HOMEPAGE,
} from "../siteConstants";

describe("buildLandingPageHeadMarkup", () => {
  it("includes Foretoken-style SEO and social metadata", () => {
    const head = buildLandingPageHeadMarkup({ version: "0.2.0" });

    expect(head).toContain(`<link rel="canonical" href="${SITE_HOMEPAGE}" />`);
    expect(head).toContain('<meta property="og:type" content="website" />');
    expect(head).toContain(
      `<meta property="og:image" content="${OG_IMAGE_URL}" />`,
    );
    expect(head).toContain(
      '<meta name="twitter:card" content="summary_large_image" />',
    );
    expect(head).toContain('"@type":"SoftwareApplication"');
    expect(head).toContain('"@type":"BreadcrumbList"');
    expect(head).toContain('"softwareVersion":"0.2.0"');
  });

  it("describes the landing page in 120 to 160 characters for search results", () => {
    const head = buildLandingPageHeadMarkup({ version: "0.2.0" });

    expect(LANDING_PAGE_DESCRIPTION.length).toBeGreaterThanOrEqual(120);
    expect(LANDING_PAGE_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect(head).toContain(
      `<meta name="description" content="${LANDING_PAGE_DESCRIPTION}" />`,
    );
  });
});
