import { HomeContent } from "@/components/site/HomeContent";

export const metadata = {
  title: "Breno Sampaio — Product Designer & Design Engineer",
  description: "Product Designer and Design Engineer in Valencia. Live operational tools, AI-ready design systems and surgical B2B SaaS teardowns.",
  alternates: {
    canonical: "/",
    languages: { en: "/", fr: "/fr", "x-default": "/" },
  },
};

export default function Home() {
  return <HomeContent lang="en" />;
}
