"use client";

import { useEffect, useRef } from "react";

const EMAIL = "kadamatharva946@gmail.com";

export default function Contact() {
  const btn = useRef<HTMLAnchorElement>(null);

  // Magnetic CTA: the button eases toward the cursor while hovered, springs
  // back on leave. Skipped under reduced motion (button stays put).
  useEffect(() => {
    const el = btn.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const STRENGTH = 0.4;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * STRENGTH;
      const y = (e.clientY - (r.top + r.height / 2)) * STRENGTH;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    const reset = () => (el.style.transform = "translate(0, 0)");

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div className="lead reveal">Let&rsquo;s build something</div>
        <h2 className="reveal">
          Get in
          <br />
          touch
        </h2>
        <a ref={btn} className="magnetic" href={`mailto:${EMAIL}`}>
          Say hello <span>&rarr;</span>
        </a>
        <div className="socials reveal">
          <a href="https://github.com/Atharva019" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/atharva-kadam-3572a2225/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
          <a href={`mailto:${EMAIL}`}>Email</a>
        </div>
      </div>
    </section>
  );
}
