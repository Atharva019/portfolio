import PortfolioPage from "@/components/PortfolioPage";
import { published } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await published()).projects.filter(p => p.study).map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { projects, profile } = await published();
  const { slug } = await params;
  const p = projects.find(item => item.slug === slug);
  if (!p?.study) return {};
  const title = `${p.title} — ${profile.name}`;
  const description = p.study.lead || p.desc;
  return { title, description, openGraph: { title, description, url: `/work/${p.slug}`, type: "article" } };
}

export default async function CaseStudy({ params }: Props) {
  return <PortfolioPage data={await published()} slug={(await params).slug} />;
}
