import { WorkContent } from "@/components/site/WorkContent";

export const metadata = {
  title: "Projets — Outils live, systèmes et teardowns",
  description: "Trois preuves live : Relay Ops, System-to-Code et un teardown d’enregistrement PMS.",
  alternates: { canonical: "/fr/work", languages: { en: "/work", fr: "/fr/work", "x-default": "/work" } },
};

export default function FrenchWorkPage() {
  return <WorkContent lang="fr" />;
}
