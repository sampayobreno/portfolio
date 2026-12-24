export default function sitemap() {
  const base = "https://brenosampaio.vercel.app";
  const lastModified = new Date();
  const hubs = [
    { en: "/", fr: "/fr", priority: 1 },
    { en: "/work", fr: "/fr/work", priority: 0.9 },
    { en: "/about", fr: "/fr/about", priority: 0.8 },
    { en: "/work/pms-check-in", fr: "/fr/work/pms-check-in", priority: 0.7 },
  ];

  return hubs.flatMap(({ en, fr, priority }) => {
    const languages = { en: `${base}${en}`, fr: `${base}${fr}` };
    return [
      { url: `${base}${en}`, lastModified, changeFrequency: "monthly", priority, alternates: { languages } },
      { url: `${base}${fr}`, lastModified, changeFrequency: "monthly", priority, alternates: { languages } },
    ];
  });
}
