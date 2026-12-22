// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const launchServer = vi.fn();
const connect = vi.fn();
vi.mock("playwright", () => ({
  chromium: {
    launchServer: (...a: unknown[]) => launchServer(...a),
    connect: (...a: unknown[]) => connect(...a),
  },
}));
vi.mock("@sparticuz/chromium", () => ({
  default: {
    args: ["--single-process"],
    executablePath: vi.fn().mockResolvedValue("/tmp/chromium"),
  },
}));

import { BrowserUnavailableError, launchBrowser } from "./browser";

function fakeServer() {
  return { wsEndpoint: () => "ws://127.0.0.1:1/x", kill: vi.fn().mockResolvedValue(undefined) };
}

afterEach(() => {
  launchServer.mockReset();
  connect.mockReset();
  vi.unstubAllEnvs();
});

describe("launchBrowser", () => {
  it("uses Playwright's own browser outside serverless", async () => {
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "");
    launchServer.mockResolvedValue(fakeServer());
    connect.mockResolvedValue({ fake: true });
    await launchBrowser();
    expect(launchServer).toHaveBeenCalledWith({ headless: true });
    expect(connect).toHaveBeenCalledWith("ws://127.0.0.1:1/x");
  });

  it("uses the bundled serverless Chromium on Vercel", async () => {
    vi.stubEnv("VERCEL", "1");
    launchServer.mockResolvedValue(fakeServer());
    connect.mockResolvedValue({ fake: true });
    await launchBrowser();
    expect(launchServer).toHaveBeenCalledWith({
      args: ["--single-process"],
      executablePath: "/tmp/chromium",
      headless: true,
    });
  });

  it("kills the Chromium process instead of closing it", async () => {
    vi.stubEnv("VERCEL", "");
    const server = fakeServer();
    launchServer.mockResolvedValue(server);
    connect.mockResolvedValue({ fake: true });
    const { kill } = await launchBrowser();
    await kill();
    expect(server.kill).toHaveBeenCalledTimes(1);
  });

  it("kills a launched Chromium that it cannot connect to", async () => {
    vi.stubEnv("VERCEL", "");
    const server = fakeServer();
    launchServer.mockResolvedValue(server);
    connect.mockRejectedValue(new Error("connect ECONNREFUSED"));
    await expect(launchBrowser()).rejects.toBeInstanceOf(BrowserUnavailableError);
    expect(server.kill).toHaveBeenCalledTimes(1);
  });

  it("reports a missing browser binary as BrowserUnavailableError", async () => {
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("AWS_LAMBDA_FUNCTION_NAME", "");
    launchServer.mockRejectedValue(new Error("browserType.launchServer: Executable doesn't exist at /x"));
    await expect(launchBrowser()).rejects.toBeInstanceOf(BrowserUnavailableError);
  });
});
