import Link from "next/link";
import MockupSlot from "@/components/MockupSlot";
import type { Project } from "@/lib/content";

/** Outbound repo/demo pills — same pill shape as `.tag`, inverted on hover.
    Only rendered for links that exist, so there are never dead targets. */
export function ProjectLinks({ repo, live }: Pick<Project, "repo" | "live">) {
  if (!repo && !live) return null;
  return (
    <div className="proj-links">
      {repo ? (
        <a className="tag tag-link" href={repo} target="_blank" rel="noreferrer">
          Code <span aria-hidden>&#8599;</span>
        </a>
      ) : null}
      {live ? (
        <a className="tag tag-link" href={live} target="_blank" rel="noreferrer">
          Live <span aria-hidden>&#8599;</span>
        </a>
      ) : null}
    </div>
  );
}

export default function SelectedWork({ published, home }: { published: Project[]; home: string }) {
  const last = String(published.length).padStart(2, "0");

  return (
    <section className="section" id="work">
      <div className="wrap">
        <div className="sec-label reveal">
          <span className="num">Selected work</span>
          <span className="rule" />
          <span>01 — {last}</span>
        </div>

        {published.map((p, i) => (
          <div key={p.slug} className={`project${i % 2 === 1 ? " reverse" : ""}`}>
            <div className="proj-text reveal">
              <div className="proj-index">{String(i + 1).padStart(2, "0")} / {p.title}</div>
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
              <ProjectLinks repo={p.repo} live={p.live} />
              {/* No case study written yet ⇒ no CTA, rather than a link to "#" */}
              {p.study ? (
                <Link href={home === "/" ? `/work/${p.slug}` : `${home}?slug=${p.slug}`} className="proj-cta" aria-label={`View ${p.title} case study`}>
                  View case study <span>&rarr;</span>
                </Link>
              ) : null}
            </div>

            <div className="proj-visual reveal">
              <MockupSlot
                frame={p.frame}
                overlay={p.overlay}
                videoSrc={p.videoSrc}
                posterSrc={p.posterSrc}
                title={p.title}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

