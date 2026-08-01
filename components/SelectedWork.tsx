import type { ReactNode } from "react";

type Stat = { v: string; l: string };
type Project = {
  index: string;
  title: string;
  kicker: string;
  desc: string;
  stats: Stat[];
  tags: string[];
  frame: "browser" | "phone";
  videoSrc?: string;
  overlay?: ReactNode; // interim hint until a real recording drops in
};

// Content per BUILD-BRIEF.md. Stats are qualitative (like the prototype) — no
// invented metrics. Real 10s muted webm/mp4 recordings replace the placeholders.
const projects: Project[] = [
  {
    index: "01 / Director-AI",
    title: "Director-AI",
    kicker: "Vision AI · Real-time inference in the browser",
    desc: "A web-based computer-vision system that runs live inference in the browser — detecting, tracking, and overlaying results on a video feed in real time. Built to make vision models feel immediate, no install, just open and go.",
    stats: [
      { v: "Real-time", l: "Inference" },
      { v: "Web", l: "Zero install" },
      { v: "Live", l: "Overlays" },
    ],
    tags: ["Computer Vision", "WebRTC", "Real-time", "Web App"],
    frame: "browser",
    overlay: (
      <div className="vfx">
        <div className="box b1">
          <span className="lbl">person 0.98</span>
        </div>
        <div className="box b2">
          <span className="lbl">object 0.91</span>
        </div>
        <div className="box b3">
          <span className="lbl">face 0.87</span>
        </div>
      </div>
    ),
  },
  {
    index: "02 / AI Website Sales Agent",
    title: "AI Website Sales Agent",
    kicker: "GenAI + Systems · A phased autonomous agent",
    desc: "An autonomous sales agent that lives on a website — qualifying, answering, and guiding visitors toward action. Built in phases: retrieval and grounding first, then tool-use, then guardrails and hand-off, so the system stays trustworthy as it grows more capable.",
    stats: [
      { v: "Agentic", l: "GenAI" },
      { v: "Phased", l: "Build" },
      { v: "Systems", l: "Grounded" },
    ],
    tags: ["GenAI", "Agents", "RAG", "Tool Use", "Systems"],
    frame: "browser",
    videoSrc: "/videos/ai-sales-agent-promo.mp4",
  },
  {
    index: "03 / PrepMind AI",
    title: "PrepMind AI",
    kicker: "GenAI · Exam-prep web app on the Claude API",
    desc: "An exam-prep companion that turns raw syllabus into adaptive practice — generating questions, grading open answers, and explaining mistakes. Built on the Claude API, tuned so the feedback reads like a patient tutor rather than a scorecard.",
    stats: [
      { v: "GenAI", l: "Claude API" },
      { v: "Adaptive", l: "Practice" },
      { v: "Web", l: "App" },
    ],
    tags: ["GenAI", "Claude API", "Prompt Systems", "Next.js"],
    frame: "browser",
  },
  {
    index: "04 / Smart Kisan Mitra",
    title: "Smart Kisan Mitra",
    kicker: "IoT + Android · Final-year project",
    desc: "A smart-farming companion pairing field IoT sensors with a Jetpack Compose Android app — soil, moisture, and crop signals surfaced as plain-language guidance for farmers. The final-year project where hardware, ML, and mobile had to meet in one hand.",
    stats: [
      { v: "IoT", l: "Sensors" },
      { v: "Compose", l: "Android" },
      { v: "FYP", l: "End to end" },
    ],
    tags: ["IoT", "Jetpack Compose", "Kotlin", "Android", "ML"],
    frame: "phone",
    videoSrc: "/videos/smart-kisan-mitra.mp4",
  },
  {
    index: "05 / SparePartsManager",
    title: "SparePartsManager",
    kicker: "Freelance Android · Kotlin / Compose, offline-first",
    desc: "A shipped freelance Android app for managing spare-parts inventory — built offline-first so it stays fast and reliable on a shop floor with patchy connectivity, syncing when it can. Kotlin and Jetpack Compose end to end.",
    stats: [
      { v: "Offline", l: "First" },
      { v: "Shipped", l: "Freelance" },
      { v: "Kotlin", l: "Compose" },
    ],
    tags: ["Android", "Kotlin", "Jetpack Compose", "Room", "Offline-first"],
    frame: "phone",
    videoSrc: "/videos/spare-parts-promo.mp4",
  },
];

function MockupSlot({ frame, overlay, videoSrc }: Pick<Project, "frame" | "overlay" | "videoSrc">) {
  return (
    <div className={`mockup-slot${frame === "phone" ? " phone" : ""}`}>
      {frame === "browser" ? (
        <div className="browser-bar">
          <span />
          <span />
          <span />
        </div>
      ) : (
        <div className="notch" />
      )}

      {videoSrc ? (
        <video
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      ) : null}

      {overlay}

      {!videoSrc ? (
        <div className="placeholder">
          <div className="ic">▣</div>
          <div className="t">Mockup slot reserved</div>
          <div className="d">
            {frame === "phone" ? "Screen recording" : "Live demo recording"} drops in
            here
            <br />
            (10s loop · {frame === "phone" ? "portrait" : "webm/mp4"} · monochrome
            frame)
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function SelectedWork() {
  return (
    <section className="section" id="work">
      <div className="wrap">
        <div className="sec-label reveal">
          <span className="num">Selected work</span>
          <span className="rule" />
          <span>01 — 05</span>
        </div>

        {projects.map((p, i) => (
          <div
            key={p.title}
            className={`project${i % 2 === 1 ? " reverse" : ""}`}
          >
            <div className="proj-text reveal">
              <div className="proj-index">{p.index}</div>
              <h2 className="proj-title">{p.title}</h2>
              <div className="proj-kicker">{p.kicker}</div>
              <p className="proj-desc">{p.desc}</p>
              <div className="proj-stats">
                {p.stats.map((s) => (
                  <div className="stat" key={s.l}>
                    <div className="v">{s.v}</div>
                    <div className="l">{s.l}</div>
                  </div>
                ))}
              </div>
              <div className="proj-tags">
                {p.tags.map((t) => (
                  <span className="tag" key={t}>
                    {t}
                  </span>
                ))}
              </div>
              <a href="#" className="proj-cta">
                View case study <span>&rarr;</span>
              </a>
            </div>

            <div className="proj-visual reveal">
              <MockupSlot frame={p.frame} overlay={p.overlay} videoSrc={p.videoSrc} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
