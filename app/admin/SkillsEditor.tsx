import { Plus, X } from "lucide-react";
import SkillMark from "@/components/SkillMark";
import type { Portfolio } from "@/lib/content";

export default function SkillsEditor({ data, update }: { data: Portfolio; update: (next: Portfolio) => void }) {
  const { skills, projects } = data;
  return <div className="stack">
    {skills.map((group, i) => {
      function edit(patch: Partial<typeof group>) {
        update({ ...data, skills: skills.map((item, index) => i === index ? { ...item, ...patch } : item) });
      }
      return <section className="edit-skills" key={i}>
        <SkillMark index={i} />
        <div>
          <label>Specialty<input value={group.title} maxLength={180} placeholder="Group name"
            onChange={e => edit({ title: e.target.value })} /></label>
          <div className="skill-list">
            {group.items.map((item, index) =>
              <button key={index} aria-label={`Remove ${item}`} onClick={() =>
                edit({ items: group.items.filter((_, j) => j !== index) })}>{item}<X /></button>)}
          </div>
          <form onSubmit={e => {
            e.preventDefault();
            const input = e.currentTarget.elements.namedItem("skill") as HTMLInputElement;
            const value = input.value.trim();
            if (!value || group.items.some(s => s.toLowerCase() === value.toLowerCase())) {
              input.setCustomValidity(value ? "Already in this group." : "Enter a skill.");
              input.reportValidity();
              return;
            }
            edit({ items: [...group.items, value] });
            input.value = "";
            input.focus();
          }}>
            <input name="skill" placeholder="Add a skill" aria-label={`New skill for ${group.title}`} required maxLength={180}
              onInput={e => e.currentTarget.setCustomValidity("")} />
            <button disabled={group.items.length >= 100}><Plus />Add</button>
          </form>
        </div>
        <div>
          <label>Case study<select value={group.example} onChange={e => edit({ example: e.target.value })}>
            <option value="">No link</option>
            {projects.filter(p => p.study && p.slug).map(p =>
              <option key={p.slug} value={p.slug}>{p.title}{p.status === "draft" && " (hidden)"}</option>)}
          </select></label>
          <button className="remove-link" onClick={() => confirm("Remove this specialty and its skills from the draft?") &&
            update({ ...data, skills: skills.filter((_, j) => i !== j) })}>Remove group</button>
        </div>
      </section>;
    })}
    <button disabled={skills.length >= 20} onClick={() =>
      update({ ...data, skills: [...skills, { title: "", items: [], example: "" }] })}><Plus />Add specialty</button>
  </div>;
}
