import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CaseStudyLayout from "@/components/CaseStudyLayout";
import {
  findProject,
  getPublishedProjects,
} from "@/lib/projects";

export function generateStaticParams() {
  return getPublishedProjects()
    .filter((p) => p.study)
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const p = findProject(params.slug);
  if (!p?.study) return {};
  return {
    title: `${p.title} — Atharva`,
    description: p.study.lead || p.desc,
    openGraph: {
      title: `${p.title} — Atharva`,
      description: p.study.lead || p.desc,
      url: `/work/${p.slug}`,
      type: "article",
    },
  };
}

export default function CaseStudy({
  params,
}: {
  params: { slug: string };
}) {
  const p = findProject(params.slug);
  if (!p?.study) notFound();

  return <CaseStudyLayout project={p} />;
}
