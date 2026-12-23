import { portfolioMetadata } from "@/lib/portfolioMetadata";

import { VideoProjectsPage } from "@/components/VideoProjectsPage";

export const metadata = portfolioMetadata(
  "视频项目｜李阳 Leo Li",
  "品牌项目、概念广告、庆典现场、团队纪实与旅行短片。",
  "/portfolio/cinema/sector.webp",
);

export default function Page() {
  return <VideoProjectsPage />;
}
