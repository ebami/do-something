import type { AnalyticsEvent } from "./types";

/* ------------------------------------------------------------------ */
/*  Lightweight internal analytics (V1 – console + in-memory buffer)   */
/* ------------------------------------------------------------------ */

const buffer: AnalyticsEvent[] = [];

/** Emit an analytics event. In V1 this logs to console and pushes to
 *  an in-memory buffer that tests / teacher-mode can inspect. */
export function trackEvent(
  event: Omit<AnalyticsEvent, "timestamp">
): void {
  const full: AnalyticsEvent = {
    ...event,
    timestamp: new Date().toISOString(),
  };
  buffer.push(full);
  if (process.env.NODE_ENV === "development") {
    // eslint-disable-next-line no-console
    console.info("[analytics]", full.name, full);
  }
}

/** Return all buffered events (useful in tests / teacher mode). */
export function getEventBuffer(): readonly AnalyticsEvent[] {
  return buffer;
}

/** Clear the buffer (useful in tests). */
export function clearEventBuffer(): void {
  buffer.length = 0;
}
