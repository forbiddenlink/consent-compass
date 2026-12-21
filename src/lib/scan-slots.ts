/**
 * Concurrency limit for work that launches Chromium. Counts are per
 * function instance, like the rate limiter.
 */

export const MAX_CONCURRENT_SCANS = 3;

let activeScans = 0;

// Browser closes that overran and are still running. That Chromium may still
// hold memory, so it counts against the limit until the close settles.
let pendingCloses = 0;

export function isScanCapacityFull(): boolean {
  return activeScans + pendingCloses >= MAX_CONCURRENT_SCANS;
}

/** Takes a slot. Call the returned function exactly once to free it. */
export function acquireScanSlot(): () => void {
  activeScans++;
  return () => {
    activeScans--;
  };
}

/** Holds one slot until `closing` settles, even if it never does. */
export function holdSlotUntilSettled(closing: Promise<unknown>): void {
  pendingCloses++;
  void closing
    .catch(() => undefined)
    .finally(() => {
      pendingCloses--;
    });
}
