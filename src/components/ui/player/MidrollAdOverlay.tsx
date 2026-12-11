"use client";

import type { AdAnalyticsContext } from "@/types/adAnalytics";
import { trackAdEvent } from "@/utils/adAnalytics";
import { useCallback, useEffect, useRef, useState } from "react";

interface MidrollAdOverlayProps {
  adUrl: string;
  clickUrl?: string | null;
  creativeId?: string | null;
  analytics?: AdAnalyticsContext;
  onFinished: () => void;
}

const MidrollAdOverlay: React.FC<MidrollAdOverlayProps> = ({
  adUrl,
  clickUrl,
  creativeId,
  analytics,
  onFinished,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(false);
  const impressionTrackedRef = useRef(false);
  const trackingContext = { ...analytics, creative: creativeId || undefined };

  const startPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (!playPromise || typeof playPromise.catch !== "function") return;

    void playPromise.catch(() => {
      // Unmuted autoplay was blocked: retry muted so the ad still plays.
      if (video.muted) {
        onFinished();
        return;
      }
      video.muted = true;
      setMuted(true);
      void video.play().catch(() => onFinished());
    });
  }, [onFinished]);

  useEffect(() => {
    startPlayback();
  }, [startPlayback]);

  const handleUnmute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    setMuted(false);
  }, []);

  return (
    <div className="absolute inset-0 z-[10110] flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        src={adUrl}
        playsInline
        preload="auto"
        className="h-full w-full bg-black object-contain"
        onPlaying={() => {
          if (impressionTrackedRef.current) return;
          impressionTrackedRef.current = true;
          trackAdEvent("impression", "midroll", trackingContext);
        }}
        onEnded={() => {
          trackAdEvent("complete", "midroll", trackingContext);
          onFinished();
        }}
        onError={() => {
          trackAdEvent("error", "midroll", trackingContext);
          onFinished();
        }}
      />

      {clickUrl ? (
        <a
          href={clickUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit sponsor"
          onClick={() => trackAdEvent("click", "midroll", trackingContext)}
          className="absolute inset-0 z-10 cursor-pointer"
        />
      ) : null}

      <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-2 rounded-md border border-white/20 bg-black/60 px-2 py-1 text-xs font-semibold text-white/90 backdrop-blur-sm">
        <span>Advertisement</span>
        <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wide">
          midroll
        </span>
      </div>

      {clickUrl ? (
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

export default MidrollAdOverlay;
