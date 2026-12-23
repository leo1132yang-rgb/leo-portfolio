import { ResponsiveHome } from "@/components/mobile/ResponsiveHome";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const metadata = portfolioMetadata(
  "李阳 Leo Li｜品牌运营、视觉设计与 AI 工作流",
  "李阳，现居香港，负责 CHAMP MVP 网络运营。从活动摄影、品牌策划到约 500 人的企业微信后台，浏览我的项目、履历和个人影像。",
  "/portfolio/hualien.webp",
);

export default function Home() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "李阳",
    alternateName: "Leo Li",
    url: "https://leo-portfolio-gray.vercel.app/",
    jobTitle: "网络运营部负责人",
    worksFor: { "@type": "Organization", name: "CHAMP MVP" },
    knowsAbout: ["品牌运营", "视觉设计", "摄影", "AI 工作流"],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <ResponsiveHome />
    </>
  );
}
