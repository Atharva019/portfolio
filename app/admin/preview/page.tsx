import { redirect } from "next/navigation";
import PortfolioPage from "@/components/PortfolioPage";
import { currentOwner } from "@/lib/auth";
import { draft, visible } from "@/lib/store";

export const metadata = { title: "Draft preview", robots: { index: false, follow: false } };

export default async function Preview({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  if (!await currentOwner()) redirect("/admin");
  const { content } = await draft();
  return <>
    <a className="preview-return" href="/admin">← Exit draft preview</a>
    <PortfolioPage data={visible(content)} slug={(await searchParams).slug} preview />
  </>;
}
