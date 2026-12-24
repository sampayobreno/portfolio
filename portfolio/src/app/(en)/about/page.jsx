import { AboutContent } from "@/components/site/AboutContent";

export const metadata = {
  title: "About — Product Designer & Design Engineer",
  description: "Product Designer and Design Engineer based in Valencia. Portuguese (native) · French (C1/C2) · Spanish · English.",
  alternates: {
    canonical: "/about",
    languages: { en: "/about", fr: "/fr/about", "x-default": "/about" },
  },
};

export default function About() {
  return <AboutContent lang="en" />;
}
