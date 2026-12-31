import type { Portfolio } from "@/lib/content";

export default function WorkGrid({ items, title, id }: {
  items: Portfolio["smaller"]; title: string; id: string;
}) {
  return (
    <section className="section" id={id}>
      <div className="wrap">
        <div className="sec-label reveal">
          <span className="num">{title}</span>
          <span className="rule" />
          {id === "more" && <span>Smaller builds</span>}
        </div>
        <div className="mini-grid">
          {items.map((it) => (
            <div className="mini-card reveal" key={it.title}>
              <div className="mc-top">{it.top}</div>
              <div>
                <div className="mc-title">{it.url ? <a href={it.url} target="_blank" rel="noreferrer">{it.title} ↗</a> : it.title}</div>
                <div className="mc-desc">{it.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
