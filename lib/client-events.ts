import { rpc } from './rpc';
import type { EventType } from './types';

/** Fire-and-forget. keepalive lets the request finish even while the page is navigating away. */
export function track(slug: string, type: EventType): void {
  rpc('track_event', { p_slug: slug, p_type: type }, { keepalive: true }).catch(() => {});
}

export function trackTapOnce(slug: string): void {
  try {
    const key = `ab-tap:${slug}`;
    if (Date.now() - Number(sessionStorage.getItem(key) ?? 0) < 10_000) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch {
    /* storage blocked: still count the tap */
  }
  track(slug, 'tap');
}

/** Android vibrates; iOS Safari has no Vibration API and silently ignores this. */
export function haptic(): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(10);
}
