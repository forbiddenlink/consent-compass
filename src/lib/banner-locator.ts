/**
 * Locate the consent banner on a page and read its buttons.
 *
 * Buttons are only read from inside the located banner. Reading every link on
 * the page used to classify article headlines ("... accepts USMNT job") as
 * accept buttons, which produced false compliance failures.
 */

import type { Frame, Locator, Page } from "playwright";
import { BANNER_HINTS, classifyButtonText, type ButtonClassification } from "@/lib/heuristics";

type CmpRoot = { vendor: string; selector: string };

/**
 * Known consent-management platform containers, most specific first.
 * Playwright CSS selectors pierce open shadow roots, which covers
 * Usercentrics and other shadow-DOM banners.
 */
export const CMP_ROOTS: CmpRoot[] = [
  { vendor: "OneTrust", selector: "#onetrust-banner-sdk" },
  { vendor: "OneTrust", selector: "#onetrust-pc-sdk" },
  { vendor: "Cookiebot", selector: "#CybotCookiebotDialog" },
  { vendor: "Didomi", selector: "#didomi-notice" },
  { vendor: "Didomi", selector: "#didomi-popup" },
  { vendor: "Quantcast", selector: ".qc-cmp2-container" },
  { vendor: "Usercentrics", selector: "#usercentrics-root" },
  { vendor: "Usercentrics", selector: "#usercentrics-cmp-ui" },
  { vendor: "TrustArc", selector: "#truste-consent-track" },
  { vendor: "Google Funding Choices", selector: ".fc-consent-root" },
  { vendor: "CookieYes", selector: ".cky-consent-container" },
  { vendor: "Complianz", selector: ".cmplz-cookiebanner" },
  { vendor: "Osano", selector: ".osano-cm-dialog" },
  { vendor: "iubenda", selector: "#iubenda-cs-banner" },
  { vendor: "Ketch", selector: "#lanyard_root" },
  { vendor: "Termly", selector: "[data-tid='banner-root']" },
  { vendor: "Klaro", selector: ".klaro .cookie-notice" },
  { vendor: "Cookie Script", selector: "#cookiescript_injected" },
];

/** Consent platforms that render their banner inside an iframe. */
export const CMP_FRAMES: { vendor: string; urlPattern: RegExp }[] = [
  { vendor: "Sourcepoint", urlPattern: /privacy-mgmt\.com|sourcepoint|sp-prod\.net/i },
  { vendor: "TrustArc", urlPattern: /consent-pref\.trustarc\.com|consent\.trustarc\.com/i },
  { vendor: "Consentmanager", urlPattern: /consentmanager\.net/i },
];

/**
 * Signs that a platform's script loaded even when it shows no banner
 * (for example, a visitor outside the regions it targets).
 */
export const CMP_PRESENCE: (CmpRoot & { global?: string })[] = [
  { vendor: "OneTrust", selector: "script[src*='otSDKStub'], script[src*='cdn.cookielaw.org'], #onetrust-consent-sdk" },
  { vendor: "Cookiebot", selector: "script#Cookiebot, script[src*='consent.cookiebot.com'], #CookiebotWidget" },
  { vendor: "Didomi", selector: "script[src*='sdk.privacy-center.org'], #didomi-host" },
  { vendor: "Usercentrics", selector: "script[src*='usercentrics.eu']" },
  {
    vendor: "Quantcast",
    selector: "script[src*='quantcast.mgr.consensu.org'], script[src*='cmp.quantcast.com'], script[src*='cmp.inmobi.com']",
  },
  // Some publishers inline the Sourcepoint loader, leaving only the global behind.
  { vendor: "Sourcepoint", selector: "script[src*='privacy-mgmt.com'], script[src*='sourcepoint']", global: "_sp_" },
  { vendor: "Google Funding Choices", selector: "script[src*='fundingchoicesmessages.google.com']", global: "googlefc" },
  { vendor: "TrustArc", selector: "script[src*='trustarc.com']" },
];

/** Generic containers, tried only when no known platform matched. */
export const GENERIC_ROOTS = [
  "[role='dialog']",
  "[role='alertdialog']",
  "[aria-modal='true']",
  "[aria-label*='cookie' i]",
  "[aria-label*='consent' i]",
  "[id*='cookie' i]",
  "[class*='cookie' i]",
  "[id*='consent' i]",
  "[class*='consent' i]",
  "[id*='gdpr' i]",
  "[class*='gdpr' i]",
];

const CLICKABLE =
  "button, [role='button'], a, input[type='button'], input[type='submit']";

/** A page-wrapping element whose class mentions consent is not a banner. */
const MAX_GENERIC_TEXT_LENGTH = 4000;
const MAX_CANDIDATES_PER_SELECTOR = 8;
const MAX_BUTTONS_PER_ROOT = 60;

export type BannerButton = {
  text: string;
  role: Exclude<ButtonClassification, null>;
  locator: Locator;
};

export type BannerLocation = {
  vendor?: string;
  /** Selector for the root, or `iframe:<url>` for frame-hosted banners. */
  selector: string;
  source: "cmp" | "frame" | "generic";
  root: Locator;
  buttons: BannerButton[];
};

export type BannerSearchResult = {
  location: BannerLocation | null;
  /** A known platform's container exists in the DOM but shows no usable buttons. */
  hiddenCmp?: string;
};

async function readLabel(el: Locator): Promise<string> {
  const text = (await el.innerText().catch(() => "")).trim();
  if (text) return text;
  const aria = await el.getAttribute("aria-label").catch(() => null);
  if (aria?.trim()) return aria.trim();
  const value = await el.getAttribute("value").catch(() => null);
  return value?.trim() ?? "";
}

/** Read and classify the visible buttons inside a root. */
export async function readBannerButtons(root: Locator): Promise<BannerButton[]> {
  // Filter to visible elements before capping: platforms like Cookiebot keep
  // hundreds of hidden links (a Details tab) ahead of the decision buttons.
  const clickable = root.locator(CLICKABLE).filter({ visible: true });
  const count = Math.min(await clickable.count().catch(() => 0), MAX_BUTTONS_PER_ROOT);
  const buttons: BannerButton[] = [];
  for (let i = 0; i < count; i++) {
    const el = clickable.nth(i);
    const text = await readLabel(el);
    const role = classifyButtonText(text);
    if (role) buttons.push({ text: text.replace(/\s+/g, " ").slice(0, 80), role, locator: el });
  }
  return buttons;
}

function hasDecisionButton(buttons: BannerButton[]): boolean {
  return buttons.some((b) => b.role === "accept" || b.role === "reject" || b.role === "manage");
}

async function findInFrames(page: Page): Promise<BannerLocation | null> {
  const frames: Frame[] = page.frames().filter((f) => f !== page.mainFrame());
  for (const frame of frames) {
    const url = frame.url();
    const match = CMP_FRAMES.find((c) => c.urlPattern.test(url));
    if (!match) continue;
    const frameEl = await frame.frameElement().catch(() => null);
    if (!frameEl || !(await frameEl.isVisible().catch(() => false))) continue;
    const root = frame.locator("body");
    const buttons = await readBannerButtons(root);
    if (hasDecisionButton(buttons)) {
      return { vendor: match.vendor, selector: `iframe:${url.slice(0, 120)}`, source: "frame", root, buttons };
    }
  }
  return null;
}

async function findGeneric(page: Page): Promise<BannerLocation | null> {
  for (const selector of GENERIC_ROOTS) {
    const candidates = page.locator(selector);
    const count = Math.min(await candidates.count().catch(() => 0), MAX_CANDIDATES_PER_SELECTOR);
    for (let i = 0; i < count; i++) {
      const root = candidates.nth(i);
      if (!(await root.isVisible().catch(() => false))) continue;
      const text = (await root.innerText().catch(() => "")).toLowerCase();
      if (!text || text.length > MAX_GENERIC_TEXT_LENGTH) continue;
      if (!BANNER_HINTS.some((h) => text.includes(h))) continue;
      const buttons = await readBannerButtons(root);
      if (hasDecisionButton(buttons)) {
        return { selector, source: "generic", root, buttons };
      }
    }
  }
  return null;
}

/**
 * Consent platforms load asynchronously, often seconds after DOMContentLoaded.
 * Wait (bounded) until a known platform container or platform iframe appears.
 */
export async function waitForConsentUi(
  page: Page,
  timeoutMs = 6000,
  extendedTimeoutMs = 12000,
): Promise<void> {
  const rootSelector = CMP_ROOTS.map((c) => c.selector).join(", ");
  const start = Date.now();
  let deadline = start + timeoutMs;
  let extended = false;
  while (Date.now() < deadline) {
    // A platform script is loaded but has not rendered yet: give it longer.
    if (!extended && (await presentCmp(page))) {
      deadline = start + extendedTimeoutMs;
      extended = true;
    }
    if ((await page.locator(rootSelector).count().catch(() => 0)) > 0) return;
    if (page.frames().some((f) => CMP_FRAMES.some((c) => c.urlPattern.test(f.url())))) return;
    await page.waitForTimeout(250);
  }
}

/**
 * Find the consent banner: known platforms first, then platform iframes,
 * then generic consent-looking containers. Returns null when nothing visible
 * with a decision button is found; `hiddenCmp` names a platform that loaded
 * without showing a banner (common when the visitor is outside the EU).
 */
export async function locateBanner(page: Page): Promise<BannerSearchResult> {
  await waitForConsentUi(page);
  // Give the platform a moment to render buttons after its container mounts.
  await page.waitForTimeout(500);
  let hiddenCmp: string | undefined;

  for (const cmp of CMP_ROOTS) {
    const root = page.locator(cmp.selector).first();
    if ((await root.count().catch(() => 0)) === 0) continue;
    const buttons = await readBannerButtons(root);
    if (hasDecisionButton(buttons)) {
      return {
        location: { vendor: cmp.vendor, selector: cmp.selector, source: "cmp", root, buttons },
      };
    }
    hiddenCmp ??= cmp.vendor;
  }

  const framed = await findInFrames(page);
  if (framed) return { location: framed };

  const generic = await findGeneric(page);
  if (generic) return { location: generic, hiddenCmp };

  hiddenCmp ??= await presentCmp(page);

  return { location: null, hiddenCmp };
}

/** The first platform whose script tag or page global is present, if any. */
async function presentCmp(page: Page): Promise<string | undefined> {
  const globals = await page
    .evaluate(
      (names) => names.filter((n) => n in window),
      CMP_PRESENCE.flatMap((c) => (c.global ? [c.global] : [])),
    )
    .catch((): string[] => []);
  for (const cmp of CMP_PRESENCE) {
    if (cmp.global && globals.includes(cmp.global)) return cmp.vendor;
    if ((await page.locator(cmp.selector).count().catch(() => 0)) > 0) return cmp.vendor;
  }
  return undefined;
}
