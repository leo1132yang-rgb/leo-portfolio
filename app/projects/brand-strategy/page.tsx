import { Wuwang } from "@/components/practice/Wuwang";
import { practice } from "@/data/portfolioProjects";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

const project = practice.find((item) => item.id === "brand-strategy")!;
export const metadata = portfolioMetadata(
  "吾往国风首饰 · 鸾凤和鸣系列策略｜李阳 Leo Li",
  project.text.cn,
  project.image,
);
export default function Page() {
  return <Wuwang />;
}
