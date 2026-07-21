const items = [
  {
    top: "Web · Platform",
    title: "AgroConnect",
    desc: "A platform connecting the agriculture chain — bringing growers, buyers, and data into one place.",
  },
  {
    top: "Web · Tooling",
    title: "Auto-Garage",
    desc: "A management tool for a garage's day-to-day — bookings, jobs, and records without the paperwork.",
  },
  {
    top: "Video · Explainer",
    title: "KNN, in Manim",
    desc: "K-nearest-neighbours explained as an animated visual, built with Manim — the algorithm you can watch decide.",
  },
];

export default function WorkGrid() {
  return (
    <section className="section" id="more">
      <div className="wrap">
        <div className="sec-label reveal">
          <span className="num">Also</span>
          <span className="rule" />
          <span>Smaller builds</span>
        </div>
        <div className="mini-grid">
          {items.map((it) => (
            <div className="mini-card reveal" key={it.title}>
              <div className="mc-top">{it.top}</div>
              <div>
                <div className="mc-title">{it.title}</div>
                <div className="mc-desc">{it.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
