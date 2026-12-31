import ProjectMedia from "./ProjectMedia";
import SkillsEditor from "./SkillsEditor";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Portfolio, Project } from "@/lib/content";

type Fields<T> = Partial<Record<keyof T, string>>;

function fields<T extends object>(data: T, labels: Fields<T>, update: (next: T) => void) {
  return <div className="fields">
    {(Object.keys(labels) as (keyof T)[]).map(key => {
      const label = labels[key]!;
      const multi = ["lead", "overview", "problem", "prose", "desc", "intro", "about", "second", "description"].includes(String(key));
      const props = {
        value: String(data[key] ?? ""),
        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
          update({ ...data, [key]: e.target.value }),
      };
      return <label key={String(key)} className={multi ? "wide" : ""}>
        {label}
        {multi ? <textarea rows={4} {...props} /> : <input {...props} />}
      </label>;
    })}
  </div>;
}

function lines(label: string, values: string[] = [], update: (items: string[]) => void) {
  return <label>{label} · one per line
    <textarea rows={Math.min(12, Math.max(3, values.length))} value={values.join("\n")}
      onChange={e => update(e.target.value ? e.target.value.split("\n") : [])} />
  </label>;
}

function rows<T extends object>(name: string, items: T[], empty: T, labels: Fields<T>, update: (items: T[]) => void) {
  return <div className="stack">
    {items.map((row, i) => <div className="subpanel" key={i}>
      {fields(row, labels, next => update(items.map((old, j) => i === j ? next : old)))}
      <button onClick={() => update(items.filter((_, j) => i !== j))}>Remove {name}</button>
    </div>)}
    <button onClick={() => update([...items, empty])}><Plus />Add {name}</button>
  </div>;
}

function studyEditor(study: NonNullable<Project["study"]>, change: (value: Project["study"]) => void) {
  const stack = study.stack || {};
  return <div className="stack">
    {fields(study, { lead: "Search description", overview: "Overview", problem: "Problem" }, change)}
    {fields(study.approach || { prose: "" }, { prose: "Approach & architecture" }, approach => change({ ...study, approach }))}
    {(["constraints", "outcome", "nextSteps"] as const).map((key, i) => <div key={key}>
      {lines(["Constraints", "Outcome", "Next steps"][i], study[key], value => change({ ...study, [key]: value }))}
    </div>)}
    {rows("decision", study.decisions || [], { decision: "", why: "", tradeOff: "" },
      { decision: "Decision", why: "Why", tradeOff: "Trade-off" }, decisions => change({ ...study, decisions }))}
    {rows("challenge", study.challenges || [], { challenge: "", solution: "" },
      { challenge: "Challenge", solution: "Solution" }, challenges => change({ ...study, challenges }))}
    <details>
      <summary>Technology stack</summary>
      {(["frontend", "backend", "mlAi", "mobile", "infra"] as const).map(key => <div key={key}>
        {lines(key, stack[key], value => change({ ...study, stack: { ...stack, [key]: value } }))}
      </div>)}
    </details>
    <button onClick={() => confirm("Remove this case study from your draft?") && change(undefined)}>Remove case study</button>
  </div>;
}

function projectEditor(projects: Project[], update: (items: Project[]) => void, media: boolean, setBusy: (busy: boolean) => void) {
  return <div className="stack">
    {media && <p>Uploaded files have public links. Save the draft, then publish to show your changes on the site.</p>}
    {!media && <button onClick={() => update([{
      title: "", slug: "", status: "draft", desc: "", subtitle: "", role: "", timeframe: "", kicker: "",
      tags: [], stats: [], frame: "browser",
    }, ...projects])}><Plus />Add project</button>}
    {projects.map((p, i) => {
      function change(project: Project) {
        update(projects.map((item, index) => index === i ? project : item));
      }
      function move(target: number) {
        const next = [...projects];
        next.splice(i, 1);
        next.splice(target, 0, p);
        update(next);
      }
      return <details key={i} open={media || undefined}>
        <summary>{p.title || "New project"} <small>{p.status === "draft" ? "Hidden" : "Visible"}</small></summary>
        <div className="stack">
          {!media && <>
            <div className="actions">
              <label><input type="checkbox" checked={p.status === "published"}
                onChange={e => change({ ...p, status: e.target.checked ? "published" : "draft" })} />Visible on publish</label>
              <button aria-label="Move up" disabled={!i} onClick={() => move(i - 1)}><ArrowUp /></button>
              <button aria-label="Move down" disabled={i === projects.length - 1} onClick={() => move(i + 1)}><ArrowDown /></button>
              <button onClick={() => confirm("Remove this project from your draft?") && update(projects.filter((_, j) => j !== i))}><Trash2 />Remove</button>
            </div>
            {fields(p, { title: "Title", slug: "URL slug", kicker: "Category", subtitle: "Subtitle", desc: "Description",
              role: "Role", timeframe: "Timeframe", repo: "Repository URL", live: "Live URL" }, change)}
            {lines("Tags", p.tags, tags => change({ ...p, tags }))}
            {rows("stat", p.stats, { v: "", l: "" }, { v: "Value", l: "Label" }, stats => change({ ...p, stats }))}
          </>}
          <ProjectMedia project={p} change={change} setBusy={setBusy} />
          <label>Frame<select value={p.frame} onChange={e => change({ ...p, frame: e.target.value as Project["frame"] })}>
            <option value="browser">Browser</option><option value="phone">Phone</option>
          </select></label>
          {!media && (p.study ? <details><summary>Case study</summary>
            {studyEditor(p.study, study => change({ ...p, study }))}
          </details> : <button onClick={() => change({ ...p, study: { lead: "", overview: "" } })}><Plus />Add case study</button>)}
        </div>
      </details>;
    })}
  </div>;
}

export type EditSection = keyof Portfolio | "media";

export default function Editor({ section, data, update, setBusy }: {
  section: EditSection; data: Portfolio; setBusy: (busy: boolean) => void; update: (data: Portfolio) => void;
}) {
  switch (section) {
    case "profile":
      return fields(data.profile, {
        name: "Name", headline: "Headline", specialty: "Specialty", resume: "Résumé path or URL",
        intro: "Introduction", aboutTitle: "First heading", about: "First paragraph · **emphasis**",
        secondTitle: "Second heading", second: "Second paragraph · **emphasis**",
        contactLead: "Contact invitation", email: "Public email", github: "GitHub URL", linkedin: "LinkedIn URL",
      }, profile => update({ ...data, profile }));
    case "projects":
    case "media":
      return projectEditor(data.projects, projects => update({ ...data, projects }), section === "media", setBusy);
    case "seo":
      return fields(data.seo, { title: "Page title", description: "Search description" }, seo => update({ ...data, seo }));
    case "skills":
      return <SkillsEditor data={data} update={update} />;
    case "show":
      return <div className="stack">{(Object.keys(data.show) as (keyof Portfolio["show"])[]).map(key =>
        <label key={key}><input type="checkbox" checked={data.show[key]}
          onChange={e => update({ ...data, show: { ...data.show, [key]: e.target.checked } })} />Show {key} section</label>)}
        <h2>Smaller builds</h2>
        {rows("build", data.smaller, { top: "", title: "", desc: "" },
          { title: "Title", top: "Category", desc: "Description", url: "Link" }, smaller => update({ ...data, smaller }))}
      </div>;
    default:
      return rows("entry", data[section], { top: "", title: "", desc: "" },
        { title: "Title", top: "Date or category", desc: "Description", url: "Link" },
        items => update({ ...data, [section]: items }));
  }
}
