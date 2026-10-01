const skills = [
  "Python",
  "PyTorch",
  "GenAI",
  "LLMs",
  "Gemini API",
  "Groq",
  "NVIDIA NIM",
  "Computer Vision",
  "Ollama",
  "RAG",
  "Agents",
  "Kotlin",
  "Jetpack Compose",
  "Android",
  "IoT",
  "TypeScript",
  "Next.js",
];

export default function About() {
  return (
    <section className="section" id="about">
      <div className="wrap">
        <div className="sec-label reveal">
          <span className="num">About</span>
          <span className="rule" />
          <span>Two crafts</span>
        </div>

        <div className="about-grid">
          <div className="about-col reveal">
            <h3>AI / ML · GenAI</h3>
            <p>
              I build systems that <span className="em">reason</span> — vision
              models that run live, and GenAI agents grounded enough to trust
              with real work.
            </p>
          </div>
          <div className="about-col reveal">
            <h3>Android · Mobile</h3>
            <p>
              And apps that <span className="em">ship</span> — Kotlin and
              Compose, offline-first, built to survive the messy realities of a
              real device.
            </p>
          </div>
        </div>

        <div className="marquee reveal" aria-hidden="true">
          {/* list duplicated so translateX(-50%) loops seamlessly */}
          <div className="track">
            {[...skills, ...skills].map((s, i) => (
              <span className="item" key={i}>
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
