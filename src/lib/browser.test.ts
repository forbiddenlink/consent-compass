// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const launch = vi.fn();
vi.mock("playwright", () => ({ chromium: { launch: (...a: unknown[]) => launch(...a) } }));
vi.mock("@sparticuz/chromium", () => ({
  default: {
    args: ["--single-process"],
    executablePath: vi.fn().mockResolvedValue("/tmp/chromium"),
  },
}));

import { BrowserUnavailableError, launchBrowser } from "./browser";

afterEach(() => {
  launch.mockReset();
  vi.unstubAllEnvs();
});

describe("launchBrowser", () => {
  it("uses Playwright's own browser outside serverless", async () => {
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "");
    launch.mockResolvedValue({ fake: true });
    await launchBrowser();
    expect(launch).toHaveBeenCalledWith({ headless: true });
  });

  it("uses the bundled serverless Chromium on Vercel", async () => {
    vi.stubEnv("VERCEL", "1");
    launch.mockResolvedValue({ fake: true });
    await launchBrowser();
    expect(launch).toHaveBeenCalledWith({
      args: ["--single-process"],
      executablePath: "/tmp/chromium",
      headless: true,
    });
  });

  it("reports a missing browser binary as BrowserUnavailableError", async () => {
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "");
    launch.mockRejectedValue(new Error("browserType.launch: Executable doesn't exist at /x"));
    await expect(launchBrowser()).rejects.toBeInstanceOf(BrowserUnavailableError);
  });
});
