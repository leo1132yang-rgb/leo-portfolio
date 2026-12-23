import { Slope } from "@/components/practice/Slope";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const metadata = portfolioMetadata(
  "斜坡七号 · 试饮提案｜李阳 Leo Li",
  "独立概念练习。香港码头咖啡亭的试饮活动排期与预算。",
  "/portfolio/events/slope-visit.jpg",
);
export default function Page() {
  return <Slope />;
}
