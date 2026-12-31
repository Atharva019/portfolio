import PortfolioPage from "@/components/PortfolioPage";
import { published } from "@/lib/store";

export async function generateMetadata() {
  const { seo, profile } = await published();
  return { ...seo, openGraph: { ...seo, url: "/", siteName: profile.name, type: "website" } };
}

export default async function Home() {
  return <PortfolioPage data={await published()} />;
}
