import { Audience } from "@/components/practice/Audience";
import { practice } from "@/data/portfolioProjects";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

const project = practice.find((item) => item.id === "user-operations")!;
export const metadata = portfolioMetadata(
  "一线经验分享与激励 · 内部用户运营｜李阳 Leo Li",
  project.text.cn,
  project.image,
);
export default function Page() {
  return <Audience />;
}
