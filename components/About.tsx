import type { Portfolio } from "@/lib/content";

function paragraph(copy: string) {
  return copy.split("**").map((part, i) => i % 2 ? <span className="em" key={i}>{part}</span> : part);
}

export default function About({ profile, skills }: Pick<Portfolio, "profile" | "skills">) {
  const names = skills.flatMap(group => group.items);
  return (
    <section className="section" id="about">
      <div className="wrap">
        <div className="sec-label reveal">
          <span className="num">About</span>
          <span className="rule" />
          {profile.resume && <a href={profile.resume} target="_blank" rel="noreferrer">Résumé ↗</a>}
        </div>
        <div className="about-grid">
          <div className="about-col reveal">
            <h3>{profile.aboutTitle}</h3>
            <p>{paragraph(profile.about)}</p>
          </div>
          <div className="about-col reveal">
            <h3>{profile.secondTitle}</h3>
            <p>{paragraph(profile.second)}</p>
          </div>
        </div>
        {names.length > 0 && (
          <div className="marquee reveal" id="skills">
            <div className="track">
              {[...names, ...names].map((name, i) => (
                <span className="item" key={i} aria-hidden={i >= names.length}>{name}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
