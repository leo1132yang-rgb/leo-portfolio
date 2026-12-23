import { CommercialFilmPage } from "@/components/VideoProjectsPage";
import { portfolioMetadata } from "@/lib/portfolioMetadata";
export const metadata = portfolioMetadata(
  "商业概念片｜李阳 Leo Li",
  "香水、腕表与气泡饮的三支 16 秒虚构品牌概念短片，AI 辅助三维创作与原创配乐。",
  "/portfolio/cinema/ambre.webp",
);
export default function Page() {
  return <CommercialFilmPage />;
}
