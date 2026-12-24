import { CASE_SLUGS } from "@/lib/site";

export default function sitemap() {
  const base = "https://brenosampaio.vercel.app";
  const lastModified = new Date();
  const hubs = [
    { en: "/", fr: "/fr", priority: 1 },
    { en: "/work", fr: "/fr/work", priority: 0.9 },
    { en: "/about", fr: "/fr/about", priority: 0.8 },
    ...CASE_SLUGS.map((slug) => ({ en: `/work/${slug}`, fr: `/fr/work/${slug}`, priority: 0.85 })),
  ];

  return hubs.flatMap(({ en, fr, priority }) => {
    const enUrl = en === "/" ? base : `${base}${en}`;
    const languages = { en: enUrl, fr: `${base}${fr}`, "x-default": enUrl };
    return [
      { url: enUrl, lastModified, changeFrequency: "monthly", priority, alternates: { languages } },
      { url: `${base}${fr}`, lastModified, changeFrequency: "monthly", priority, alternates: { languages } },
    ];
  });
}
