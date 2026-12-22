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

export interface LaunchedBrowser {
  browser: Browser;
  /**
   * Ends Chromium with SIGKILL. A graceful close of a Cookiebot scan took 20s
   * to 50s in the Lambda Chromium on 1 to 2 CPUs, even with the page already
   * closed; killing the process took about 130ms. Nothing in the browser
   * needs to be saved, so there is nothing to lose by not closing gracefully.
   */
  kill: () => Promise<void>;
}

export async function launchBrowser(): Promise<LaunchedBrowser> {
  try {
    const options = isServerless()
      ? await (async () => {
          const sparticuz = (await import("@sparticuz/chromium")).default;
          return {
            args: sparticuz.args,
            executablePath: await sparticuz.executablePath(),
            headless: true,
          };
        })()
      : { headless: true };
    // A launched server exposes the Chromium process, so it can be killed.
    const server = await chromium.launchServer(options);
    try {
      const browser = await chromium.connect(server.wsEndpoint());
      return { browser, kill: () => server.kill() };
    } catch (err) {
      await server.kill();
      throw err;
    }
  } catch (err) {
    const detail = err instanceof Error ? err.message.split("\n")[0] : String(err);
    throw new BrowserUnavailableError(
      `The scanner browser could not be started on this server (${detail}).`,
      { cause: err },
    );
  }
}
