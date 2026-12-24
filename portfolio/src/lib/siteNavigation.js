export const GITHUB_URL = "https://github.com/sampayobreno-spec";
export const LINKEDIN_URL = "https://www.linkedin.com/in/brenossampaio";

export function navigationFor(lang) {
  const fr = lang === "fr";
  return [
    { id: "work", label: fr ? "Projets" : "Work", href: fr ? "/fr/work" : "/work" },
    { id: "about", label: fr ? "Profil" : "About", href: fr ? "/fr/about" : "/about" },
    { id: "contact", label: "Contact", href: fr ? "/fr#contact" : "/#contact" },
  ];
}
