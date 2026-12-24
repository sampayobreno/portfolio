import { HomeContent } from "@/components/site/HomeContent";

export const metadata = {
  title: "Breno Sampaio — Designer produit & Design engineer",
  description: "Designer produit et Design engineer à Valence. Outils opérationnels live, design systems prêts pour l’IA et teardowns SaaS B2B.",
  alternates: { canonical: "/fr", languages: { en: "/", fr: "/fr", "x-default": "/" } },
};

export default function FrenchHomePage() {
  return <HomeContent lang="fr" />;
}
