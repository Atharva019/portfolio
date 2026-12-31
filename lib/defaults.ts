import { skillGroups, type Portfolio } from "./content";
import { projects } from "./projects";

const items = [
  {
    top: "Web · Platform",
    title: "AgroConnect",
    desc: "A platform connecting the agriculture chain — bringing growers, buyers, and data into one place.",
  },
  {
    top: "Web · Tooling",
    title: "Auto-Garage",
    desc: "A management tool for a garage's day-to-day — bookings, jobs, and records without the paperwork.",
  },
  {
    top: "Video · Explainer",
    title: "KNN, in Manim",
    desc: "K-nearest-neighbours explained as an animated visual, built with Manim — the algorithm you can watch decide.",
  },
];

export const defaults: Portfolio = {
  projects, skills: skillGroups, smaller: items, experience: [], education: [], certifications: [], writing: [],
  show: { work: true, about: true, smaller: true, contact: true },
  profile: {
    name: "Atharva", specialty: "AI/ML · GenAI · Android", headline: "builds things",
    intro: "Engineer working at the intersection of machine learning and mobile — from GenAI systems to Android apps that ship. Move your cursor through the field.",
    aboutTitle: "AI / ML · GenAI",
    about: "I build systems that **reason** — vision models that run live, and GenAI agents grounded enough to trust with real work.",
    secondTitle: "Android · Mobile",
    second: "And apps that **ship** — Kotlin and Compose, offline-first, built to survive the messy realities of a real device.",
    resume: "", contactLead: "Let’s build something", email: "kadamatharva946@gmail.com",
    github: "https://github.com/Atharva019", linkedin: "https://www.linkedin.com/in/atharva-kadam-3572a2225/",
  },
  seo: {
    title: "Atharva — AI/ML & Android Engineer",
    description: "Engineer working at the intersection of machine learning and mobile — from GenAI systems to Android apps that ship.",
  },
};
