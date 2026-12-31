import { notFound } from "next/navigation";
import type { Portfolio } from "@/lib/content";
import Hero from "./Hero";
import SelectedWork from "./SelectedWork";
import About from "./About";
import WorkGrid from "./WorkGrid";
import Contact from "./Contact";
import Nav from "./Nav";
import Reveal from "./Reveal";
import SmoothScroll from "./SmoothScroll";
import CaseStudyLayout from "./CaseStudyLayout";

export default function PortfolioPage({ data, slug, preview = false }: {
  data: Portfolio; slug?: string; preview?: boolean;
}) {
  const { profile, projects, show } = data;
  const project = projects.find(p => p.slug === slug);
  if (slug !== undefined && !project?.study) notFound();
  const home = preview ? "/admin/preview" : "/";
  const sections = ["experience", "education", "certifications", "writing"] as const;
  return <SmoothScroll>
    <Reveal />
    <Nav name={profile.name} show={show} home={home} />
    {project ? <CaseStudyLayout project={project} projects={projects} home={home} /> : <>
      <Hero profile={profile} />
      {show.work && projects.length > 0 && <SelectedWork published={projects} home={home} />}
      {show.about && <About profile={profile} skills={data.skills} />}
      {sections.map(key => data[key].length > 0 &&
        <WorkGrid key={key} id={key} title={key} items={data[key]} />)}
      {show.smaller && data.smaller.length > 0 && <WorkGrid id="more" title="Also" items={data.smaller} />}
      {show.contact && <Contact profile={profile} preview={preview} />}
    </>}
    <footer className="site-foot wrap">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <span>{profile.specialty}</span>
    </footer>
  </SmoothScroll>;
}
