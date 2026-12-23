import { Moss } from "@/components/practice/Moss";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const metadata = portfolioMetadata(
  "苔时 · 试香回访提案｜李阳 Leo Li",
  "独立概念提案。体验一次征得许可的回访，推演试香、首购和复购。",
  "/portfolio/events/moss-visit.jpg",
);

export default function Page() {
  return <Moss />;
}
