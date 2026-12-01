/**
 * Browser launcher shared by scanning and PDF export.
 *
 * Locally and in CI, Playwright's own downloaded Chromium is used. On Vercel
 * (AWS Lambda under the hood) no Playwright browser is installed, so the
 * launch used to fail with "Executable doesn't exist" and surface as a generic
 * 500. There we use the Lambda-compatible Chromium from @sparticuz/chromium.
 */

import { chromium, type Browser } from "playwright";

export class BrowserUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "BrowserUnavailableError";
  }
}

export function isServerless(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.VERCEL || env.AWS_LAMBDA_FUNCTION_NAME);
}

export async function launchBrowser(): Promise<Browser> {
  try {
    if (isServerless()) {
      const sparticuz = (await import("@sparticuz/chromium")).default;
      return await chromium.launch({
        args: sparticuz.args,
        executablePath: await sparticuz.executablePath(),
        headless: true,
      });
    }
    return await chromium.launch({ headless: true });
  } catch (err) {
    const detail = err instanceof Error ? err.message.split("\n")[0] : String(err);
    throw new BrowserUnavailableError(
      `The scanner browser could not be started on this server (${detail}).`,
      { cause: err },
    );
  }
}
