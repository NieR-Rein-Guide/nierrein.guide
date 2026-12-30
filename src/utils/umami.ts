/**
 * Umami analytics tracking utility.
 *
 * Two tracking methods are available:
 * 1. CSS classes: `umami--click--<event-name>` — automatically tracks clicks
 *    on elements with the class. Best for simple link/button clicks.
 * 2. Programmatic: `trackEvent(name, data)` — calls the Umami JS API directly.
 *    Best for events with dynamic data or non-click triggers.
 *
 * The Umami script is only loaded in production (see app/layout.tsx), so all
 * tracking is a no-op in development.
 */

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: Record<string, string | number | boolean>) => void;
    };
  }
}

/**
 * Track a custom event with optional metadata.
 * Safe to call anywhere — no-ops if Umami hasn't loaded (dev/disabled).
 */
export function trackEvent(
  eventName: string,
  eventData?: Record<string, string | number | boolean>,
): void {
  if (typeof window !== "undefined" && window.umami?.track) {
    window.umami.track(eventName, eventData);
  }
}

/**
 * CSS class helper for declarative click tracking.
 * Returns the `umami--click--<eventName>` class string.
 *
 * @example
 * <button className={umamiClick("signup-button")}>Sign up</button>
 */
export function umamiClick(eventName: string): string {
  return `umami--click--${eventName}`;
}
