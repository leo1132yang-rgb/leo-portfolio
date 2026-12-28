import { AboutChapter } from "@/components/AboutChapter";
import { PersonalSide } from "@/components/PersonalSide";
import { portfolioMetadata } from "@/lib/portfolioMetadata";
export const metadata = portfolioMetadata(
  "我的工作方式｜李阳 Leo Li",
  "从年会摄影、深圳博物馆剧本、吾往首饰策略到企业微信工作台，四个真实项目中的选择。",
  "/portfolio/dinner.webp",
);
export default function MethodPage() {
  return (
    <AboutChapter slug="method">
      <PersonalSide view="method" />
    </AboutChapter>
  );
}
