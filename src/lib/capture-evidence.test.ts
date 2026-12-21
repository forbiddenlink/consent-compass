// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser } from "playwright";
import sharp from "sharp";
import { captureEvidence, MAX_EVIDENCE_HEIGHT } from "./screenshots";

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch({ headless: true });
});
afterAll(async () => {
  await browser.close();
});

async function shotHeight(bodyHeight: number): Promise<number> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  try {
    await page.setContent(`<html><body style="margin:0"><div style="height:${bodyHeight}px"></div></body></html>`);
    const buffer = await captureEvidence(page);
    const { height } = await sharp(buffer).metadata();
    return height ?? 0;
  } finally {
    await page.close();
  }
}

describe("captureEvidence", () => {
  // cookiebot.com is about 12,800px tall; a full-page shot of it took about 23s
  // on Vercel and pushed the scan past its 120s limit.
  it("bounds the height of a very tall page", async () => {
    expect(await shotHeight(12_800)).toBe(MAX_EVIDENCE_HEIGHT);
  }, 30_000);

  it("keeps the whole page when it is shorter than the bound", async () => {
    expect(await shotHeight(1_500)).toBe(1_500);
  }, 30_000);
});
