import { AboutContent } from "@/components/site/AboutContent";

export const metadata = {
  title: "Profil — Designer produit & Design engineer",
  description: "Designer produit et Design engineer basé à Valence. Portugais (langue maternelle) · Français (C1/C2) · Espagnol · Anglais.",
  alternates: { canonical: "/fr/about", languages: { en: "/about", fr: "/fr/about", "x-default": "/about" } },
};

export default function FrenchAboutPage() {
  return <AboutContent lang="fr" />;
}
