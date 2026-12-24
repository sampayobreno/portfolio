import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/site/CaseStudy";
import { CASE_SLUGS, getCase } from "@/lib/cases";

export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getCase(slug, "fr");
  if (!project) return {};
  return {
    title: `${project.title} — ${project.headline}`,
    description: project.summary,
    alternates: { canonical: `/fr/work/${slug}`, languages: { en: `/work/${slug}`, fr: `/fr/work/${slug}` } },
  };
}

export default async function FrenchCasePage({ params }) {
  const { slug } = await params;
  const project = getCase(slug, "fr");
  if (!project) notFound();
  return <CaseStudy slug={slug} lang="fr" />;
}
