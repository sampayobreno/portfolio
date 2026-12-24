import { WorkContent } from "@/components/site/WorkContent";

export const metadata = {
  title: "Work — Live operational tools, systems and teardowns",
  description: "Three live proofs: Relay Ops, System-to-Code and a PMS check-in teardown.",
  alternates: { canonical: "/work", languages: { en: "/work", fr: "/fr/work", "x-default": "/work" } },
};

export default function WorkPage() {
  return <WorkContent lang="en" />;
}
