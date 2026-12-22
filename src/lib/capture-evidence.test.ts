// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { chromium, errors, type Browser, type Page } from "playwright";
import sharp from "sharp";
import { captureEvidence } from "./screenshots";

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
  // cookiebot.com is about 12,800px tall; full-page captures of it ran past the
  // evidence timeout on Vercel and left the browser close hanging.
  it("captures only the viewport of a very tall page", async () => {
    expect(await shotHeight(12_800)).toBe(800);
  }, 30_000);

  it("skips later captures on a page after one times out", async () => {
    const screenshot = vi.fn().mockRejectedValue(new errors.TimeoutError("Timeout 8000ms exceeded"));
    const page = { screenshot } as unknown as Page;
    await expect(captureEvidence(page)).rejects.toThrow("Timeout 8000ms exceeded");
    await expect(captureEvidence(page)).rejects.toThrow("Skipped");
    expect(screenshot).toHaveBeenCalledTimes(1);
  });

  it("keeps capturing after a failure that is not a timeout", async () => {
    const screenshot = vi.fn().mockRejectedValue(new Error("Protocol error"));
    const page = { screenshot } as unknown as Page;
    await expect(captureEvidence(page)).rejects.toThrow("Protocol error");
    await expect(captureEvidence(page)).rejects.toThrow("Protocol error");
    expect(screenshot).toHaveBeenCalledTimes(2);
  });
});
