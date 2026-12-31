"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import type { Message, Portfolio } from "@/lib/content";
import { post } from "@/lib/post";
import Editor from "./Editor";

const sections = {
  overview: "Overview", projects: "Projects", writing: "Writing", media: "Media library", inbox: "Contact inbox",
  profile: "Profile & résumé", experience: "Experience", skills: "Skills", education: "Education",
  certifications: "Certifications", show: "Site sections", seo: "SEO settings", backup: "Backup & import",
};
type Section = keyof typeof sections;
const groups = [
  ["Portfolio", ["profile", "projects", "writing", "media"]],
  ["Background", ["experience", "skills", "education", "certifications"]],
  ["Site", ["show", "seo", "inbox", "backup"]],
] as const;

function Inbox() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState("Loading…");
  const [more, setMore] = useState(false);
  const [page, setPage] = useState<{ before?: number }>({});
  useEffect(() => {
    const { before } = page;
    const controller = new AbortController();
    fetch("/api/admin" + (before ? "?before=" + before : ""), { cache: "no-store", signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((batch: Message[]) => {
        setMessages(prev => before ? [...prev, ...batch] : batch);
        setMore(batch.length === 30);
        setStatus(!batch.length && !before ? "No messages yet." : "");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("Couldn’t load messages. Refresh or sign in again.");
      });
    return () => controller.abort();
  }, [page]);
  function reload(before?: number) {
    setStatus("Loading…");
    setPage({ before });
  }
  return <div className="stack">
    <button disabled={status === "Loading…"} onClick={() => reload()}>Refresh</button>
    {messages.map(m => <article className="subpanel" key={m.id}>
      <a href={`mailto:${m.email}`}>{m.email} ↗</a> · {new Date(m.created).toLocaleString()}
      <p>{m.body}</p>
    </article>)}
    <p role="status">{status}</p>
    {more && <button disabled={!!status} onClick={() => reload(messages[messages.length - 1].id)}>Older messages</button>}
  </div>;
}

export default function Studio({ initial, email }: { initial: { revision: number; content: Portfolio }; email: string }) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("overview");
  const [data, setData] = useState(initial.content);
  const [revision, setRevision] = useState(initial.revision);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const overview = section === "overview";
  function navigate(key: Section) {
    if (busy) return;
    setSection(key);
    setStatus("");
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    if (!dirty && !busy) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, busy]);

  function update(content: Portfolio) {
    setDirty(true);
    setStatus("");
    setData(content);
  }
  async function save(publish: boolean, preview = false) {
    if (publish && !confirm("Publish these changes to the public portfolio?")) return;
    setBusy(true);
    try {
      const result = await post("/api/admin", { content: data, publish, revision });
      setRevision(result.revision);
      setDirty(false);
      setStatus(publish ? "Changes published." : "Draft saved.");
      if (preview) router.push("/admin/preview");
    } catch (err) {
      setStatus((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function restore(file: File) {
    try {
      if (file.size > 500000) throw new Error();
      const { portfolio } = await import("@/lib/content");
      const content = portfolio.parse(JSON.parse(await file.text()));
      if (confirm("Replace your current edits with this backup? Save or publish to keep it.")) update(content);
    } catch {
      setStatus("Choose a valid portfolio JSON backup up to 500 KB.");
    }
  }

  return <div className="studio">
    <nav className="studio-nav" aria-label="Studio">
      <button className="brand" onClick={() => navigate("overview")}>{initial.content.profile.name.toUpperCase()}</button>
      <div>
        <button aria-current={overview ? "page" : undefined} onClick={() => navigate("overview")}>Overview</button>
        <button aria-current={section === "projects" ? "page" : undefined} onClick={() => navigate("projects")}>Projects</button>
        <button aria-current={section === "inbox" ? "page" : undefined} onClick={() => navigate("inbox")}>Inbox</button>
        <a href="/" target="_blank" rel="noreferrer">Public site ↗</a>
      </div>
    </nav>
    <main>
      <header className={overview ? "dot-field" : ""}>
        <div className="wrap studio-heading">
          <div>
            {overview ? <>
              <div className="eyebrow">Owner workspace</div>
              <h1><span className="mark">Portfolio</span><br />studio</h1>
            </> : <>
              <button className="back" onClick={() => navigate("overview")}>← All sections</button>
              <h1 className="proj-title">{sections[section]}</h1>
            </>}
          </div>
          <div className="draft">
            {overview && <div className="proj-stats">
              {[[data.projects.length, "Projects"], [data.projects.filter(p => p.status === "published").length, "Visible"], [data.writing.length, "Articles"]].map(([value, label]) =>
                <div key={label} className="stat"><div className="v">{String(value).padStart(2, "0")}</div><div className="l">{label}</div></div>
              )}
            </div>}
            <div className="actions">
              {dirty ? <button disabled={busy} onClick={() => save(false, true)}>Save & preview</button>
                : <a href="/admin/preview" target="_blank" rel="noreferrer">Preview ↗</a>}
              <button disabled={busy} onClick={() => save(false)}>Save draft</button>
              <button className="primary" disabled={busy} onClick={() => save(true)}>Publish <span aria-hidden>→</span></button>
            </div>
            <p className="revision" role="status">{status || (dirty ? "Unsaved changes" : "Draft revision " + revision)}</p>
          </div>
        </div>
      </header>
      <section className="wrap studio-body">
        {overview ? <>
          <h2 className="sec-label"><span className="num">Edit portfolio</span><span className="rule" /></h2>
          <div className="section-index">
            {groups.map(([name, items]) => <section key={name}>
              <h3>{name}</h3>
              {items.map(key => <button key={key} onClick={() => navigate(key)}>
                {sections[key]}<span aria-hidden>→</span>
              </button>)}
            </section>)}
          </div>
        </> : section === "inbox" ? <Inbox /> : section === "backup" ?
          <div className="stack">
            <p>Back up the current draft, including hidden projects. Messages and account settings are excluded.</p>
            <a className="button" download="portfolio.json" href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data))}><Download />Export JSON</a>
            <label>Import draft<input type="file" accept=".json" disabled={busy} onChange={e => {
              const file = e.target.files?.[0];
              if (file) void restore(file);
              e.target.value = "";
            }} /></label>
          </div> : <fieldset disabled={busy}><Editor data={data} update={update} section={section} setBusy={setBusy} /></fieldset>}
      </section>
    </main>
    <footer className="wrap site-foot">
      <span>{email}</span>
      <button onClick={async () => {
        if (dirty && !confirm("Sign out and discard unsaved edits?")) return;
        try { await post("/api/logout", {}); setDirty(false); location.replace("/admin"); }
        catch { setStatus("Couldn’t sign out. Please retry."); }
      }}>Sign out</button>
    </footer>
  </div>;
}
