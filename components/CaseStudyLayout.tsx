import Link from "next/link";
import MockupSlot from "@/components/MockupSlot";
import { ProjectLinks } from "@/components/SelectedWork";
import type { Project } from "@/lib/content";

export default function CaseStudyLayout({ project, projects, home }: {
  project: Project; projects: Project[]; home: string;
}) {
  const { study } = project;
  const studies = projects.filter(p => p.study);
  const index = studies.indexOf(project);
  const numLabel = [projects.indexOf(project) + 1, projects.length].map(n => String(n).padStart(2, "0")).join(" / ");
  const prev = studies.length > 1 && studies[(index - 1 + studies.length) % studies.length];
  const next = studies.length > 1 && studies[(index + 1) % studies.length];
  const path = (slug: string) => home === "/" ? `/work/${slug}` : `${home}?slug=${slug}`;

  return (
    <article className="section case">
      <div className="wrap">
        {/* Section 1: Header */}
        <Link href={home + "#work"} className="case-back" aria-label="Back to selected work section">
          <span aria-hidden>&larr;</span> Selected work
        </Link>

        <header className="case-head">
          <div className="case-copy reveal">
            <div className="proj-index">{numLabel} · {project.kicker}</div>
            <h1 className="proj-title">{project.title}</h1>
            <p className="case-lead">{project.subtitle}</p>

            <div className="case-meta">
              <span><strong>Role:</strong> {project.role}</span>
              <span><strong>Timeframe:</strong> {project.timeframe}</span>
              <span className="case-status-badge">
                <span className="case-status-dot" aria-hidden="true" />
                <strong>Status:</strong> {project.status}
              </span>
            </div>

            <div className="proj-tags" aria-label="Project technologies">
              {project.tags.map((t) => (
                <span className="tag" key={t}>
                  {t}
                </span>
              ))}
            </div>

            <ProjectLinks repo={project.repo} live={project.live} />
          </div>

          {/* Section 2: Hero Media */}
          <div className="reveal">
            <MockupSlot
              frame={project.frame}
              overlay={project.overlay}
              videoSrc={project.videoSrc}
              posterSrc={project.posterSrc}
              title={project.title}
            />
          </div>
        </header>

        {/* Case Body */}
        {study ? (
          <div className="case-body">
            {/* Section 3: Overview */}
            {study.overview ? (
              <section className="case-block reveal" aria-labelledby="heading-overview">
                <h3 id="heading-overview">Overview</h3>
                <p>{study.overview}</p>
              </section>
            ) : null}

            {/* Section 4: The Problem */}
            {study.problem ? (
              <section className="case-block reveal" aria-labelledby="heading-problem">
                <h3 id="heading-problem">The Problem</h3>
                <p>{study.problem}</p>
              </section>
            ) : null}

            {/* Section 5: Constraints */}
            {study.constraints && study.constraints.length > 0 ? (
              <section className="case-block reveal" aria-labelledby="heading-constraints">
                <h3 id="heading-constraints">Constraints</h3>
                <ul className="case-list">
                  {study.constraints.map((c, i) => (
                    <li className="case-list-item" key={i}>
                      {c}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Section 6: Approach & Architecture */}
            {study.approach ? (
              <section className="case-block reveal" aria-labelledby="heading-approach">
                <h3 id="heading-approach">Approach & Architecture</h3>
                <p>{study.approach.prose}</p>
              </section>
            ) : null}

            {/* Section 7: Key Decisions & Trade-offs */}
            {study.decisions && study.decisions.length > 0 ? (
              <section className="case-block reveal" aria-labelledby="heading-decisions">
                <h3 id="heading-decisions">Key Decisions & Trade-offs</h3>
                <div className="case-decisions-grid">
                  {study.decisions.map((d, i) => (
                    <div className="case-decision-card" key={i}>
                      <div className="case-decision-title">{d.decision}</div>
                      <div className="case-decision-why">
                        <strong>Why:</strong> {d.why}
                      </div>
                      <div className="case-decision-tradeoff">
                        <strong>Trade-off:</strong> {d.tradeOff}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Section 8: What Was Hard (Challenges & Solutions) */}
            {study.challenges && study.challenges.length > 0 ? (
              <section className="case-block reveal" aria-labelledby="heading-challenges">
                <h3 id="heading-challenges">What Was Hard</h3>
                <div>
                  {study.challenges.map((c, i) => (
                    <div className="case-challenge-card" key={i}>
                      <div className="case-challenge-q">{c.challenge}</div>
                      <div className="case-challenge-a">{c.solution}</div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Section 9: Outcome */}
            {study.outcome && study.outcome.length > 0 ? (
              <section className="case-block reveal" aria-labelledby="heading-outcome">
                <h3 id="heading-outcome">Outcome</h3>
                <ul className="case-list">
                  {study.outcome.map((o, i) => (
                    <li className="case-list-item" key={i}>
                      {o}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {/* Section 10: Stack */}
            {study.stack ? (
              <section className="case-block reveal" aria-labelledby="heading-stack">
                <h3 id="heading-stack">Stack</h3>
                <div className="case-stack-grouped">
                  {study.stack.frontend && study.stack.frontend.length > 0 ? (
                    <div>
                      <div className="case-stack-group-title">Frontend</div>
                      <div className="proj-tags">
                        {study.stack.frontend.map((t) => (
                          <span className="tag" key={t}>{t}</span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {study.stack.backend && study.stack.backend.length > 0 ? (
                    <div>
                      <div className="case-stack-group-title">Backend</div>
                      <div className="proj-tags">
                        {study.stack.backend.map((t) => (
                          <span className="tag" key={t}>{t}</span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {study.stack.mlAi && study.stack.mlAi.length > 0 ? (
                    <div>
                      <div className="case-stack-group-title">ML / AI</div>
                      <div className="proj-tags">
                        {study.stack.mlAi.map((t) => (
                          <span className="tag" key={t}>{t}</span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {study.stack.mobile && study.stack.mobile.length > 0 ? (
                    <div>
                      <div className="case-stack-group-title">Mobile</div>
                      <div className="proj-tags">
                        {study.stack.mobile.map((t) => (
                          <span className="tag" key={t}>{t}</span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {study.stack.infra && study.stack.infra.length > 0 ? (
                    <div>
                      <div className="case-stack-group-title">Infrastructure</div>
                      <div className="proj-tags">
                        {study.stack.infra.map((t) => (
                          <span className="tag" key={t}>{t}</span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}

            {/* Section 11: What I'd Do Next */}
            {study.nextSteps && study.nextSteps.length > 0 ? (
              <section className="case-block reveal" aria-labelledby="heading-next-steps">
                <h3 id="heading-next-steps">What I&apos;d Do Next</h3>
                <ul className="case-list">
                  {study.nextSteps.map((step, i) => (
                    <li className="case-list-item" key={i}>
                      {step}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : null}

        {/* Qualitative Stats */}
        {project.stats && project.stats.length > 0 ? (
          <div className="proj-stats case-stats reveal" aria-label="Key project metrics">
            {project.stats.map((s) => (
              <div className="stat" key={s.l}>
                <div className="v">{s.v}</div>
                <div className="l">{s.l}</div>
              </div>
            ))}
          </div>
        ) : null}

        {/* Section 12: Footer Navigation */}
        <nav className="case-nav reveal" aria-label="Case study navigation">
          {prev ? (
            <Link
              href={path(prev.slug)}
              className="case-nav-btn"
              aria-label={`Previous project: ${prev.title}`}
            >
              <span className="case-nav-label">&larr; Previous</span>
              <span className="case-nav-title">{prev.title}</span>
            </Link>
          ) : <div />}

          <Link href={home + "#work"} className="case-nav-back">
            Selected work
          </Link>

          {next ? (
            <Link
              href={path(next.slug)}
              className="case-nav-btn"
              style={{ textAlign: "right" }}
              aria-label={`Next project: ${next.title}`}
            >
              <span className="case-nav-label">Next &rarr;</span>
              <span className="case-nav-title">{next.title}</span>
            </Link>
          ) : <div />}
        </nav>
      </div>
    </article>
  );
}
