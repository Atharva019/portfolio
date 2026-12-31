import type { Portfolio } from "@/lib/content";

export default function Nav({ name, show, home }: { name: string; show: Portfolio["show"]; home: string }) {
  return (
    <nav className="site-nav">
      <a className="brand" href={home}>{name.toUpperCase()}</a>
      <div className="links">
        {show.work && <a href={home + "#work"}>Work</a>}
        {show.about && <a href={home + "#about"}>About</a>}
        {show.contact && <a href={home + "#contact"}>Contact</a>}
      </div>
    </nav>
  );
}
