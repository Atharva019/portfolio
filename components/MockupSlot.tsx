"use client";

import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/projects";

type MockupSlotProps = Pick<Project, "frame" | "overlay" | "videoSrc" | "posterSrc" | "title">;

/**
 * Monochrome device frame: browser (4:3) or phone (3:4).
 * - Real video player with autoplay, loop, muted, playsInline, preload="metadata".
 * - Respects `prefers-reduced-motion: reduce`: pauses autoplay, enables manual controls.
 * - Handles missing media gracefully with an honest, editorial empty state.
 */
export default function MockupSlot({
  frame,
  overlay,
  videoSrc,
  posterSrc,
  title,
}: MockupSlotProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    if (mq.matches) {
      setIsPlaying(false);
    }

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches && videoRef.current) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    };

    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const hasMedia = Boolean(videoSrc || (overlay && overlay.length > 0));

  return (
    <div
      className={`mockup-slot${frame === "phone" ? " phone" : ""}`}
      tabIndex={0}
      role="region"
      aria-label={`${title || "Project"} demonstration visual`}
    >
      {frame === "browser" ? (
        <div className="browser-bar" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      ) : (
        <div className="notch" aria-hidden="true" />
      )}

      {videoSrc ? (
        <div className="video-wrap" style={{ position: "relative", width: "100%", height: "100%" }}>
          <video
            ref={videoRef}
            src={videoSrc}
            poster={posterSrc}
            autoPlay={!prefersReducedMotion}
            muted
            loop
            playsInline
            preload="metadata"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />

          {prefersReducedMotion ? (
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause demo recording" : "Play demo recording"}
              style={{
                position: "absolute",
                bottom: "16px",
                right: "16px",
                background: "rgba(10, 10, 10, 0.8)",
                color: "#fafafa",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                padding: "6px 12px",
                borderRadius: "100px",
                fontSize: "11px",
                letterSpacing: "1px",
                textTransform: "uppercase",
                cursor: "pointer",
                backdropFilter: "blur(4px)",
              }}
            >
              {isPlaying ? "Pause" : "Play"}
            </button>
          ) : null}
        </div>
      ) : null}

      {!videoSrc && overlay && overlay.length > 0 ? (
        <div className="vfx" aria-hidden="true">
          {overlay.map((o, i) => (
            <div
              className="box"
              key={o.lbl}
              style={{
                top: `${o.box[0]}%`,
                left: `${o.box[1]}%`,
                width: `${o.box[2]}%`,
                height: `${o.box[3]}%`,
                animationDelay: `${i * 0.6}s`,
              }}
            >
              <span className="lbl">{o.lbl}</span>
            </div>
          ))}
        </div>
      ) : null}

      {!hasMedia ? (
        <div
          className="empty-media-state"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            padding: "32px",
            textAlign: "center",
            color: "var(--muted)",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              border: "1px dashed var(--line)",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "16px",
              fontSize: "14px",
              letterSpacing: "2px",
            }}
            aria-hidden="true"
          >
            [—]
          </div>
          <div
            style={{
              fontSize: "12px",
              letterSpacing: "2px",
              textTransform: "uppercase",
              fontWeight: 600,
              color: "var(--ink)",
              marginBottom: "6px",
            }}
          >
            Demo Recording Pending
          </div>
          <p
            style={{
              fontSize: "13px",
              lineHeight: 1.5,
              maxWidth: "280px",
              margin: 0,
            }}
          >
            Direct capture verification in progress for {title || "this build"}.
          </p>
        </div>
      ) : null}
    </div>
  );
}
