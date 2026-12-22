/**
 * Concurrency limit for work that launches Chromium. Counts are per
 * function instance, like the rate limiter.
 */

export const MAX_CONCURRENT_SCANS = 3;

let activeScans = 0;

// Browser closes that overran and are still running. That Chromium may still
// hold memory, so it counts against the limit until the close settles.
let pendingCloses = 0;

/**
 * Takes a slot if one is free, checking and reserving in one synchronous step
 * so two concurrent requests cannot both pass a separate check. Returns a
 * function that frees the slot (safe to call more than once), or null when
 * the server is at capacity.
 */
export function tryAcquireScanSlot(): (() => void) | null {
  if (activeScans + pendingCloses >= MAX_CONCURRENT_SCANS) {
    return null;
  }
  activeScans++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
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
