import { portfolioMetadata } from "@/lib/portfolioMetadata";

import { BrandEventsProjects } from "@/components/BrandEventsProjects";

export const metadata = portfolioMetadata(
  "品牌活动策划｜李阳 Leo Li",
  "CHAMP MVP 公司年会现场记录，以及 OKX 香港未来金融体验活动和富途线下开户体验活动两份概念提案，以及咖啡、独立出版与香氛三个虚构品牌的快闪空间设计。",
  "/portfolio/dinner.webp",
);

export default function Page() {
  return <BrandEventsProjects />;
}
