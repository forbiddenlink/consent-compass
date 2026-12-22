import { describe, expect, it } from "vitest";
import { MAX_CONCURRENT_SCANS, holdSlotUntilSettled, tryAcquireScanSlot } from "@/lib/scan-slots";

function takeAll(): Array<() => void> {
  const releases: Array<() => void> = [];
  for (let i = 0; i < MAX_CONCURRENT_SCANS; i++) {
    const release = tryAcquireScanSlot();
    expect(release).not.toBeNull();
    releases.push(release as () => void);
  }
  return releases;
}

describe("scan slots", () => {
  it("refuses a slot once every slot is taken, and frees it on release", () => {
    const releases = takeAll();
    expect(tryAcquireScanSlot()).toBeNull();
    releases[0]();
    const again = tryAcquireScanSlot();
    expect(again).not.toBeNull();
    again?.();
    releases.slice(1).forEach((release) => {
      release();
    });
  });

  it("frees a slot only once when release is called twice", () => {
    const releases = takeAll();
    releases[0]();
    releases[0]();
    const one = tryAcquireScanSlot();
    expect(one).not.toBeNull();
    expect(tryAcquireScanSlot()).toBeNull();
    one?.();
    releases.slice(1).forEach((release) => {
      release();
    });
  });

  it("counts a browser close that overran until it settles", async () => {
    let settle: () => void = () => undefined;
    const closing = new Promise<void>((resolve) => {
      settle = resolve;
    });
    holdSlotUntilSettled(closing);
    const releases: Array<() => void> = [];
    for (let i = 0; i < MAX_CONCURRENT_SCANS - 1; i++) {
      releases.push(tryAcquireScanSlot() as () => void);
    }
    expect(tryAcquireScanSlot()).toBeNull();
    settle();
    await closing;
    await Promise.resolve();
    const freed = tryAcquireScanSlot();
    expect(freed).not.toBeNull();
    freed?.();
    releases.forEach((release) => {
      release();
    });
  });

  it("frees the held slot when the close rejects", async () => {
    const closing = Promise.reject(new Error("close failed"));
    holdSlotUntilSettled(closing);
    await closing.catch(() => undefined);
    await Promise.resolve();
    await Promise.resolve();
    const releases = takeAll();
    releases.forEach((release) => {
      release();
    });
  });
});
