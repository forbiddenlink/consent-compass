// @vitest-environment node
/**
 * Runs locateBanner against fixture pages in real Chromium. Each fixture
 * copies the container ids and button labels a consent platform ships, so a
 * regression in detection fails here before it reaches a real scan.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser, type Page } from "playwright";
import { locateBanner } from "@/lib/banner-locator";

const ARTICLE = `
  <header><a href="/news/1">Roberto Martínez accepts USMNT job eager to lead the ‘underdogs’ again</a></header>
  <main><a href="/privacy">Privacy policy</a><a href="/s">Read more</a></main>`;

const FIXTURES: Record<string, string> = {
  onetrust: `${ARTICLE}
    <div id="onetrust-banner-sdk"><p>We use cookies to improve your experience.</p>
      <button id="onetrust-accept-btn-handler">Accept all cookies</button>
      <button id="onetrust-reject-all-handler">Necessary cookies only</button>
      <button id="onetrust-pc-btn-handler">Customize settings</button></div>`,
  onetrustHidden: `${ARTICLE}
    <div id="onetrust-banner-sdk" style="display:none">
      <button>Accept all cookies</button><button>Reject all</button></div>`,
  cookiebot: `${ARTICLE}
    <div id="CybotCookiebotDialog"><h2>This website uses cookies</h2>
      <button id="CybotCookiebotDialogBodyButtonDecline">Deny</button>
      <button>Allow selection</button>
      <button>Customize</button>
      <button id="CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll">Allow all</button></div>`,
  // Real Cookiebot dialogs hold a hidden Details tab with hundreds of cookie
  // declaration links ahead of the decision buttons in DOM order.
  cookiebotDetails: `${ARTICLE}
    <div id="CybotCookiebotDialog"><h2>This website uses cookies</h2>
      <div id="CybotCookiebotDialogTabContentDetails" style="display:none">
        ${Array.from({ length: 150 }, (_, i) => `<a href="#c${i}">cookie ${i}</a><button>toggle ${i}</button>`).join("")}
      </div>
      <button id="CybotCookiebotDialogBodyButtonDecline">Deny</button>
      <button>Customize</button>
      <button id="CybotCookiebotDialogBodyLevelButtonLevelOptinAllowAll">Allow all</button></div>`,
  didomi: `${ARTICLE}
    <div id="didomi-notice"><p>We and our partners use cookies.</p>
      <button>Learn More →</button>
      <button id="didomi-notice-disagree-button">Disagree and close</button>
      <button id="didomi-notice-agree-button">Agree and close</button></div>`,
  quantcast: `${ARTICLE}
    <div class="qc-cmp2-container"><div class="qc-cmp2-summary-buttons">
      <button>MORE OPTIONS</button><button>DISAGREE</button><button>AGREE</button></div></div>`,
  usercentricsShadow: `${ARTICLE}
    <div id="usercentrics-root"></div>
    <script>
      const root = document.getElementById("usercentrics-root").attachShadow({ mode: "open" });
      root.innerHTML = '<div data-testid="uc-default-banner"><p>We use cookies.</p>' +
        '<button data-testid="uc-more-button">Settings</button>' +
        '<button data-testid="uc-deny-all-button">Deny</button>' +
        '<button data-testid="uc-accept-all-button">Accept All</button></div>';
    </script>`,
  trustarc: `${ARTICLE}
    <div id="truste-consent-track"><p>This site uses cookies.</p>
      <button id="truste-consent-button">Accept all</button>
      <button id="truste-consent-required">Decline all</button>
      <button id="truste-show-consent">Cookie Preferences</button></div>`,
  sourcepoint: `${ARTICLE}
    <iframe id="sp_message_iframe_1" src="https://cdn.privacy-mgmt.com/index.html"
      style="position:fixed;bottom:0;width:100%;height:200px;border:0"></iframe>`,
  generic: `${ARTICLE}
    <div class="site-cookie-notice" role="dialog" aria-label="Cookie consent">
      <p>We use cookies for analytics.</p>
      <button>Accept</button><button>Reject</button></div>`,
  noBanner: ARTICLE,
};

const SOURCEPOINT_FRAME = `<body><p>We care about your privacy</p>
  <button title="Yes, I’m happy">Yes, I’m happy</button>
  <button title="Manage or reject cookies">Manage or reject cookies</button></body>`;

let browser: Browser;

beforeAll(async () => {
  browser = await chromium.launch({ headless: true });
});

afterAll(async () => {
  await browser?.close();
});

async function load(fixture: string): Promise<Page> {
  const page = await browser.newPage();
  await page.route("https://site.test/**", (route) =>
    route.fulfill({ contentType: "text/html; charset=utf-8", body: `<!doctype html><html><body>${FIXTURES[fixture]}</body></html>` }),
  );
  await page.route("https://cdn.privacy-mgmt.com/**", (route) =>
    route.fulfill({ contentType: "text/html; charset=utf-8", body: SOURCEPOINT_FRAME }),
  );
  await page.goto("https://site.test/");
  await page.waitForLoadState("load");
  return page;
}

async function roles(fixture: string) {
  const page = await load(fixture);
  try {
    const result = await locateBanner(page);
    const buttons = result.location?.buttons ?? [];
    const of = (role: string) => buttons.filter((b) => b.role === role).map((b) => b.text.toLowerCase());
    return {
      vendor: result.location?.vendor,
      source: result.location?.source,
      hiddenCmp: result.hiddenCmp,
      accept: of("accept"),
      reject: of("reject"),
      manage: of("manage"),
    };
  } finally {
    await page.close();
  }
}

describe("locateBanner", () => {
  it.each([
    ["onetrust", "OneTrust", ["accept all cookies"], ["necessary cookies only"], ["customize settings"]],
    ["cookiebot", "Cookiebot", ["allow all"], ["deny"], ["customize"]],
    ["cookiebotDetails", "Cookiebot", ["allow all"], ["deny"], ["customize"]],
    ["didomi", "Didomi", ["agree and close"], ["disagree and close"], []],
    ["quantcast", "Quantcast", ["agree"], ["disagree"], ["more options"]],
    ["usercentricsShadow", "Usercentrics", ["accept all"], ["deny"], ["settings"]],
    ["trustarc", "TrustArc", ["accept all"], ["decline all"], ["cookie preferences"]],
    ["sourcepoint", "Sourcepoint", ["yes, i’m happy"], [], ["manage or reject cookies"]],
  ])("reads %s buttons from inside the banner", async (fixture, vendor, accept, reject, manage) => {
    const r = await roles(fixture);
    expect(r.vendor).toBe(vendor);
    expect(r.accept).toEqual(accept);
    expect(r.reject).toEqual(reject);
    expect(r.manage).toEqual(manage);
  }, 20_000);

  it("finds a generic consent dialog", async () => {
    const r = await roles("generic");
    expect(r.source).toBe("generic");
    expect(r.accept).toEqual(["accept"]);
    expect(r.reject).toEqual(["reject"]);
  }, 20_000);

  it("never treats a headline as an accept button", async () => {
    const r = await roles("noBanner");
    expect(r.source).toBeUndefined();
    expect(r.accept).toEqual([]);
  }, 20_000);

  it("reports a platform that loaded without showing a banner", async () => {
    const r = await roles("onetrustHidden");
    expect(r.source).toBeUndefined();
    expect(r.hiddenCmp).toBe("OneTrust");
    expect(r.accept).toEqual([]);
  }, 20_000);
});

describe("locateBanner platform presence", () => {
  it("reports a platform whose script loaded without rendering a dialog", async () => {
    const page = await browser.newPage();
    try {
      await page.setContent(`<html><body><script id="Cookiebot" type="text/plain"></script><p>Hello</p></body></html>`);
      const result = await locateBanner(page);
      expect(result.location).toBeNull();
      expect(result.hiddenCmp).toBe("Cookiebot");
    } finally {
      await page.close();
    }
  }, 20_000);
  // Seen live: bild.de loads Sourcepoint inline (no script src, only window._sp_);
  // quantcast.com loads Quantcast Choice from cmp.inmobi.com since the InMobi rebrand;
  // corriere.it loads Google Funding Choices from fundingchoicesmessages.google.com.
  it.each([
    ["Sourcepoint", `<script>window._sp_ = { config: {} };</script>`],
    ["Quantcast", `<script type="text/plain" src="https://cmp.inmobi.com/tcfv2/cmp2.js"></script>`],
    [
      "Google Funding Choices",
      `<script type="text/plain" src="https://fundingchoicesmessages.google.com/i/pub-1?ers=1"></script>`,
    ],
  ])("reports hidden %s from its live loading pattern", async (vendor, head) => {
    const page = await browser.newPage();
    try {
      await page.setContent(`<html><head>${head}</head><body><p>Hello</p></body></html>`);
      const result = await locateBanner(page);
      expect(result.location).toBeNull();
      expect(result.hiddenCmp).toBe(vendor);
    } finally {
      await page.close();
    }
  }, 20_000);
});
