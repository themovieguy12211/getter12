"use client";

import type { AdAnalyticsContext } from "@/types/adAnalytics";
import { trackAdEvent } from "@/utils/adAnalytics";
import { useCallback, useEffect, useRef, useState } from "react";

const AD_REQUEST_TIMEOUT_MS = 8000;
const AD_GATE_MAX_MS = 25000;

type GateStatus = "loading" | "playing" | "done";

interface VastAdPayload {
  enabled?: boolean;
  mediaUrl?: string;
  clickThroughUrl?: string;
  creativeId?: string;
}

interface EmbedAdGateProps {
  children: React.ReactNode;
  disabled?: boolean;
  analytics?: AdAnalyticsContext;
}

/**
 * Holds an embed provider (Dood, VidLink, ...) behind the unskippable pre-roll ad.
 * The iframe is only mounted after the ad finishes.
 */
const EmbedAdGate: React.FC<EmbedAdGateProps> = ({ children, disabled = false, analytics }) => {
  const [status, setStatus] = useState<GateStatus>(disabled ? "done" : "loading");
  const [adUrl, setAdUrl] = useState<string | null>(null);
  const [clickUrl, setClickUrl] = useState<string | null>(null);
  const [creativeId, setCreativeId] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const finishedRef = useRef(false);
  const impressionTrackedRef = useRef(false);
  const trackingContext = { ...analytics, creative: creativeId || undefined };

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setStatus("done");
  }, []);

  useEffect(() => {
    if (disabled) finish();
  }, [disabled, finish]);

  useEffect(() => {
    if (disabled || finishedRef.current) return;

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), AD_REQUEST_TIMEOUT_MS);

    void fetch("/api/player/vast?slot=preroll", { cache: "no-store", signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: VastAdPayload | null) => {
        if (cancelled) return;
        const mediaUrl = typeof payload?.mediaUrl === "string" ? payload.mediaUrl.trim() : "";
        if (!payload?.enabled || !mediaUrl) {
          finish();
          return;
        }
        const clickThrough =
          typeof payload?.clickThroughUrl === "string" ? payload.clickThroughUrl.trim() : "";
        const creative =
          typeof payload?.creativeId === "string" ? payload.creativeId.trim() : "";
        setAdUrl(mediaUrl);
        setClickUrl(clickThrough || null);
        setCreativeId(creative || null);
        setStatus("playing");
      })
      .catch(() => {
        if (!cancelled) finish();
      })
      .finally(() => window.clearTimeout(timeoutId));

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [disabled, finish]);

  // Safety valve so a broken/stalled creative cannot block the provider forever.
  useEffect(() => {
    if (status !== "playing") return;
    const timeoutId = window.setTimeout(finish, AD_GATE_MAX_MS);
    return () => window.clearTimeout(timeoutId);
  }, [status, finish]);

  const startPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (!playPromise || typeof playPromise.catch !== "function") return;

    void playPromise.catch(() => {
      // Unmuted autoplay was blocked: retry muted so the ad still plays.
      if (video.muted) {
        finish();
        return;
      }
      video.muted = true;
      setMuted(true);
      void video.play().catch(() => finish());
    });
  }, [finish]);

  useEffect(() => {
    if (status !== "playing") return;
    startPlayback();
  }, [status, startPlayback]);

  const handleUnmute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setMuted(false);
  }, []);

  if (status === "done") return <>{children}</>;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black">
      {adUrl ? (
        <video
          ref={videoRef}
          src={adUrl}
          playsInline
          preload="auto"
          className="h-full w-full bg-black object-contain"
          onPlaying={() => {
            if (impressionTrackedRef.current) return;
            impressionTrackedRef.current = true;
            trackAdEvent("impression", "preroll", trackingContext);
          }}
          onEnded={() => {
            trackAdEvent("complete", "preroll", trackingContext);
            finish();
          }}
          onError={() => {
            trackAdEvent("error", "preroll", trackingContext);
            finish();
          }}
        />
      ) : (
        <span className="text-xs font-semibold text-white/70">Loading ad…</span>
      )}

      {status === "playing" && clickUrl ? (
        <a
          href={clickUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit sponsor"
          onClick={() => trackAdEvent("click", "preroll", trackingContext)}
          className="absolute inset-0 z-10 cursor-pointer"
        />
      ) : null}

      <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-2 rounded-md border border-white/20 bg-black/60 px-2 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm">
        <span>Advertisement</span>
      </div>

      {status === "playing" && clickUrl ? (
        <div className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-md border border-sky-300/45 bg-sky-500/20 px-2.5 py-1 text-xs font-semibold text-sky-100">
          Visit sponsor ↗
        </div>
      ) : null}

      {muted ? (
        <button
          type="button"
          onClick={handleUnmute}
          className="absolute right-3 top-3 z-30 rounded-md border border-white/25 bg-black/60 px-2.5 py-1 text-xs font-semibold text-white/90 transition hover:bg-white/10"
        >
          Tap for sound
        </button>
      ) : null}
    </div>
  );
};

export default EmbedAdGate;
