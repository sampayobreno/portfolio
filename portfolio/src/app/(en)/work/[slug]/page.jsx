import { notFound } from "next/navigation";
import { FlagshipCase } from "@/components/site/FlagshipCase";
import { EXAMPLE_SLUGS, getExampleProject } from "@/lib/exampleProjects";

export const dynamicParams = false;

export function generateStaticParams() {
  return EXAMPLE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getExampleProject(slug, "en");
  if (!project) return {};
  return {
    title: `${project.title} — ${project.headline}`,
    description: project.summary,
    alternates: { canonical: `/work/${slug}`, languages: { en: `/work/${slug}`, fr: `/fr/work/${slug}` } },
  };
}

export default async function CasePage({ params }) {
  const { slug } = await params;
  const project = getExampleProject(slug, "en");
  if (!project) notFound();
  return <FlagshipCase project={project} lang="en" />;
}
