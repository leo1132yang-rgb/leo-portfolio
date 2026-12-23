import { ProjectsIndex } from "@/components/ProjectsIndex";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const metadata = portfolioMetadata(
  "项目作品｜李阳 Leo Li",
  "品牌策略与运营、视觉与创意、数字化与 AI、影像与写作。浏览李阳的吾往国风首饰项目与独立品牌提案。",
  "/portfolio/strategy/blue.jpg",
);

export default function ProjectsPage() {
  return <ProjectsIndex />;
}
