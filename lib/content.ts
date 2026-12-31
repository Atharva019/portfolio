import { z } from "zod";

const text = z.string().max(6000);
const label = z.string().trim().min(1).max(180);
const link = z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(2048)]);
const localStorageUrl = z.string().regex(/^http:\/\/127\.0\.0\.1:\d+\/storage\/v1\/object\/public\/[\w-]+\/projects\/[\w-]+\.\w+$/);
const media = z.union([link, localStorageUrl, z.string().max(512).regex(/^\/[\w./-]+$/)]).refine(
  value => !value.startsWith("//") && !value.includes(".."), "Use HTTPS or a local file path"
);
const list = z.array(label).max(100);
export const skillGroups = [
  { title: "Machine learning", items: ["Python", "PyTorch", "Computer Vision"], example: "director-ai" },
  { title: "Generative AI", items: ["GenAI", "LLMs", "RAG", "Agents", "Gemini API", "Groq", "NVIDIA NIM", "Ollama"], example: "supportmesh" },
  { title: "Mobile & IoT", items: ["Kotlin", "Jetpack Compose", "Android", "IoT"], example: "smart-kisan-mitra" },
  { title: "Web development", items: ["TypeScript", "Next.js"], example: "ai-website-sales-agent" },
];

const skillGroup = z.object({ title: label, items: list, example: z.string().max(100) });
// Earlier drafts and exported backups stored one flat list.
const skills = z.union([z.array(skillGroup).max(20), list.transform(items => {
  const grouped = skillGroups.map(group => ({
    ...group, items: items.filter(item => group.items.includes(item)),
  })).filter(group => group.items.length);
  const extra = items.filter(item => !skillGroups.some(group => group.items.includes(item)));
  if (extra.length) grouped.push({ title: "Other skills", items: extra, example: "" });
  return grouped;
})]);
const lines = z.array(text).max(50);
const percent = z.number().min(0).max(100);
export const project = z.object({
  slug: z.string().max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens"),
  title: label, subtitle: text, kicker: text, desc: text, role: text, timeframe: text,
  status: z.enum(["published", "draft"]),
  stats: z.array(z.object({ v: label, l: label })).max(12),
  tags: list, frame: z.enum(["browser", "phone"]),
  videoSrc: media.optional(), posterSrc: media.optional(),
  overlay: z.array(z.object({ lbl: label, box: z.tuple([percent, percent, percent, percent]) })).max(30).optional(),
  repo: link.optional(), live: link.optional(),
  study: z.object({
    lead: text, overview: text, problem: text.optional(), constraints: lines.optional(),
    approach: z.object({ prose: text }).optional(),
    decisions: z.array(z.object({ decision: text, why: text, tradeOff: text })).max(30).optional(),
    challenges: z.array(z.object({ challenge: text, solution: text })).max(30).optional(),
    outcome: lines.optional(), nextSteps: lines.optional(),
    stack: z.object({
      frontend: list.optional(), backend: list.optional(), mlAi: list.optional(),
      mobile: list.optional(), infra: list.optional(),
    }).optional(),
  }).optional(),
});
const entries = z.array(z.object({ top: text, title: label, desc: text, url: link.optional() })).max(60);
export const portfolio = z.object({
  profile: z.object({
    name: label, headline: label, specialty: label, intro: text, resume: media,
    aboutTitle: label, about: text, secondTitle: label, second: text,
    email: z.email(), github: link, linkedin: link, contactLead: text,
  }),
  seo: z.object({ title: label, description: text }),
  projects: z.array(project).max(100).refine(
    items => new Set(items.map(p => p.slug)).size === items.length, "Project slugs must be unique"
  ),
  skills, smaller: entries, experience: entries, education: entries, certifications: entries, writing: entries,
  show: z.object({ work: z.boolean(), about: z.boolean(), smaller: z.boolean(), contact: z.boolean() }),
});
export type Portfolio = z.infer<typeof portfolio>;
export type Project = z.infer<typeof project>;
export type Message = { id: number; email: string; body: string; created: string };

export const contactAddress = z.string().trim().toLowerCase().pipe(z.email().max(254).regex(/@(gmail|outlook)\.com$/));
