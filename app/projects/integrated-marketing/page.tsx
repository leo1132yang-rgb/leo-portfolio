import { Campaign } from "@/components/practice/Campaign";
import { practice } from "@/data/portfolioProjects";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

const project = practice.find((item) => item.id === "integrated-marketing")!;
export const metadata = portfolioMetadata(
  "iPhone Duo 手机壳 · 整合营销｜李阳 Leo Li",
  project.text.cn,
  project.image,
);
export default function Page() {
  return <Campaign />;
}
