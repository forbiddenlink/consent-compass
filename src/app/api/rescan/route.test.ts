import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rescanDomains } from "@/lib/rescan";
import { POST } from "./route";

vi.mock("@/lib/rescan", () => ({
  rescanDomain: vi.fn(),
  rescanDomains: vi.fn().mockResolvedValue([]),
}));

function post(authorization?: string): Promise<Response> {
  return POST(
    new Request("http://localhost/api/rescan", {
      method: "POST",
      headers: authorization ? { Authorization: authorization } : {},
    }),
  );
}

describe("POST /api/rescan access", () => {
  beforeEach(() => vi.mocked(rescanDomains).mockClear());
  afterEach(() => vi.unstubAllEnvs());

  it("refuses every request in production when no key is configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RESCAN_API_KEY", "");
    expect((await post()).status).toBe(401);
    expect((await post("Bearer anything")).status).toBe(401);
    expect(rescanDomains).not.toHaveBeenCalled();
  });

  it("stays open in development when no key is configured", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("RESCAN_API_KEY", "");
    expect((await post()).status).toBe(200);
  });

  it("accepts only the configured key in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("RESCAN_API_KEY", "test-key");
    expect((await post()).status).toBe(401);
    expect((await post("Bearer wrong")).status).toBe(401);
    expect(rescanDomains).not.toHaveBeenCalled();
    expect((await post("Bearer test-key")).status).toBe(200);
  });
});
