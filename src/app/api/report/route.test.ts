import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { resetAllRateLimits } from "@/lib/rateLimit";
import { MAX_CONCURRENT_SCANS, tryAcquireScanSlot } from "@/lib/scan-slots";

// Keep route tests offline: DNS resolution is covered in ssrf.test.ts.
vi.mock("@/lib/ssrf", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ssrf")>();
  return {
    ...actual,
    assertPublicHost: (host: string) =>
      actual.assertPublicHost(host, async () => [{ address: "93.184.216.34", family: 4 }]),
  };
});

vi.mock("@/lib/scan", () => ({ scanUrl: vi.fn() }));
vi.mock("@/lib/pdf", () => ({ generatePdfFromHtml: vi.fn() }));

import { scanUrl } from "@/lib/scan";

const mockScanUrl = vi.mocked(scanUrl);

function reportRequest(url: string, ip = "203.0.113.7"): Request {
  return new Request(
    `http://localhost:3000/api/report?format=json&url=${encodeURIComponent(url)}`,
    { headers: { "x-forwarded-for": ip } },
  );
}

describe("GET /api/report guards", () => {
  beforeEach(() => {
    resetAllRateLimits();
    mockScanUrl.mockReset();
    mockScanUrl.mockResolvedValue({ status: "ok" } as Awaited<ReturnType<typeof scanUrl>>);
  });

  afterEach(() => {
    resetAllRateLimits();
  });

  it("returns 503 without scanning when every scan slot is taken", async () => {
    const releases: Array<() => void> = [];
    for (let i = 0; i < MAX_CONCURRENT_SCANS; i++) {
      releases.push(tryAcquireScanSlot() as () => void);
    }
    try {
      const res = await GET(reportRequest("https://example.com"));
      expect(res.status).toBe(503);
      expect((await res.json()).code).toBe("SERVER_BUSY");
      expect(mockScanUrl).not.toHaveBeenCalled();
    } finally {
      releases.forEach((release) => {
      release();
    });
    }
  });

  it("frees its scan slot after the report", async () => {
    const res = await GET(reportRequest("https://example.com"));
    expect(res.status).toBe(200);
    const releases: Array<() => void> = [];
    for (let i = 0; i < MAX_CONCURRENT_SCANS; i++) {
      const release = tryAcquireScanSlot();
      expect(release).not.toBeNull();
      releases.push(release as () => void);
    }
    releases.forEach((release) => {
      release();
    });
  });

  it("returns 429 when the same domain was scanned recently", async () => {
    expect((await GET(reportRequest("https://example.com"))).status).toBe(200);
    const res = await GET(reportRequest("https://example.com", "203.0.113.8"));
    expect(res.status).toBe(429);
    expect((await res.json()).code).toBe("DOMAIN_COOLDOWN");
    expect(mockScanUrl).toHaveBeenCalledTimes(1);
  });

  it("returns 429 once a client runs out of rate-limit tokens", async () => {
    let last: Response | undefined;
    for (let i = 0; i < 11; i++) {
      last = await GET(reportRequest(`https://site${i}.example.com`));
    }
    if (!last) throw new Error("no response");
    expect(last.status).toBe(429);
    expect((await last.json()).code).toBe("RATE_LIMITED");
  });
});
