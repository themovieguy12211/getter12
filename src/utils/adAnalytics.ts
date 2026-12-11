import type { AdAnalyticsContext, AdEventName, AdSlot } from "@/types/adAnalytics";

const VIEWER_ID_KEY = "ad-viewer-id";

type GtagWindow = Window & {
  gtag?: (...args: unknown[]) => void;
};

const getViewerId = (): string | undefined => {
  try {
    const existing = window.localStorage.getItem(VIEWER_ID_KEY);
    if (existing) return existing;

    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

    window.localStorage.setItem(VIEWER_ID_KEY, generated);
    return generated;
  } catch {
    return undefined;
  }
};

export const trackAdEvent = (
  event: AdEventName,
  slot: AdSlot,
  context: AdAnalyticsContext = {},
): void => {
  if (typeof window === "undefined") return;

  const payload = {
    event,
    slot,
    mediaId: context.mediaId != null ? String(context.mediaId) : undefined,
    mediaType: context.mediaType,
    season: context.season,
    episode: context.episode,
    player: context.player,
    title: context.title,
    creative: context.creative,
    path: window.location.pathname,
    viewerId: getViewerId(),
  };

  // Google Analytics 4 (already loaded in the root layout when configured).
  const gtag = (window as GtagWindow).gtag;
  if (typeof gtag === "function") {
    gtag("event", `ad_${event}`, {
      ad_slot: slot,
      media_id: payload.mediaId,
      media_type: payload.mediaType,
      season: payload.season,
      episode: payload.episode,
      player: payload.player,
      ad_creative: payload.creative,
    });
  }

  // First-party log for the advertiser report.
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/player/telemetry", blob)) return;
    }
  } catch {
    // Fall through to fetch.
  }

  void fetch("/api/player/telemetry", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
};
