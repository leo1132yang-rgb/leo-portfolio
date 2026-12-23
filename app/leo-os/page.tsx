import { AboutChapter } from "@/components/AboutChapter";
import { PersonalSide } from "@/components/PersonalSide";
import { portfolioMetadata } from "@/lib/portfolioMetadata";
export const metadata = portfolioMetadata(
  "Leo OS｜李阳 Leo Li",
  "从一张现场照片到一套知识库，了解李阳整理资料、与团队协作的工作流程。",
  "/portfolio/platform.webp",
);
export default function LeoOsPage() {
  return (
    <AboutChapter slug="system">
      <PersonalSide view="system" />
    </AboutChapter>
  );
}
