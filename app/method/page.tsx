import { AboutChapter } from "@/components/AboutChapter";
import { PersonalSide } from "@/components/PersonalSide";
import { portfolioMetadata } from "@/lib/portfolioMetadata";
export const metadata = portfolioMetadata(
  "我的工作方式｜李阳 Leo Li",
  "从活动现场到企业微信工作台，四个项目中的设计与协作方法。",
  "/portfolio/dinner.webp",
);
export default function MethodPage() {
  return (
    <AboutChapter slug="method">
      <PersonalSide view="method" />
    </AboutChapter>
  );
}
