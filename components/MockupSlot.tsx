"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/lib/content";

type MockupSlotProps = Pick<Project, "frame" | "overlay" | "videoSrc" | "posterSrc" | "title">;

/**
 * Monochrome device frame: browser (4:3) or phone (3:4).
 * - Real video player with autoplay, loop, muted, playsInline, preload="none".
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
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (!video) return;
      video.controls = motion.matches;
      if (visible && videoSrc && video.getAttribute("src") !== videoSrc) video.src = videoSrc;
      if (visible && !motion.matches) {
        video.play().catch(() => { if (visible) video.controls = true; });
      } else video.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(video);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, [videoSrc]);

  const hasMedia = Boolean(videoSrc || posterSrc || (overlay && overlay.length > 0));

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
            poster={posterSrc || undefined}
            muted
            loop
            playsInline
            preload="none"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      ) : null}

      {!videoSrc && posterSrc && <img src={posterSrc} loading="lazy" alt={title + " preview"}
        style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      {!videoSrc && !posterSrc && overlay && overlay.length > 0 ? (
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
