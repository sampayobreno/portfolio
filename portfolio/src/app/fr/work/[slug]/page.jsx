import { notFound } from "next/navigation";
import { CaseContent } from "@/components/site/CaseContent";
import { PORTFOLIO_CASE_SLUGS, getCaseMetadata, getPortfolioCase } from "@/lib/portfolioCases3";

// The three concept projects, shown in English with a French notice. Unknown slugs 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return PORTFOLIO_CASE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getCaseMetadata(slug, "fr");
}

export default async function FrenchCasePage({ params }) {
  const { slug } = await params;
  const project = getPortfolioCase(slug, "fr");
  if (!project) notFound();
  return <CaseContent project={project} lang="fr" />;
}
