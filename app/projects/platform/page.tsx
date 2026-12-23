import { portfolioMetadata } from "@/lib/portfolioMetadata";

import { redirect } from "next/navigation";
import { PlatformProject } from "@/components/PlatformProject";
import { SHOW_WECHAT_PLATFORM } from "@/data/publication";

export const metadata = portfolioMetadata(
  "网络运营平台搭建｜李阳 Leo Li",
  "为约 500 人搭建企业微信后台、线上课堂和 AI 知识库。",
  "/portfolio/platform.webp",
);

export default function Page() {
  if (!SHOW_WECHAT_PLATFORM && process.env.NODE_ENV === "production") redirect("/projects");
  return <PlatformProject />;
}
