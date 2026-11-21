import { notFound } from "next/navigation";
import { CaseContent } from "@/components/site/CaseContent";
import { PORTFOLIO_CASE_SLUGS, getCaseMetadata, getPortfolioCase } from "@/lib/portfolioCases3";

// The three concept projects. Unknown slugs 404 (the old example projects are no longer routes).
export const dynamicParams = false;

export function generateStaticParams() {
  return PORTFOLIO_CASE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return getCaseMetadata(slug, "en");
}

export default async function CasePage({ params }) {
  const { slug } = await params;
  const project = getPortfolioCase(slug, "en");
  if (!project) notFound();
  return <CaseContent project={project} lang="en" />;
}
