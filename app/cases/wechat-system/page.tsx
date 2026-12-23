import { portfolioMetadata } from "@/lib/portfolioMetadata";
import { redirect } from "next/navigation";
import { WechatCase } from "@/components/Cases";
import { SHOW_WECHAT_PLATFORM } from "@/data/publication";
export const metadata = portfolioMetadata(
  "企业微信后台搭建｜李阳 Leo Li",
  "为约 500 名同事整合课程、资料、知识库与团队服务。",
  "/portfolio/platform.webp",
);

export default function Page() {
  if (!SHOW_WECHAT_PLATFORM) redirect("/#projects");
  return <WechatCase />;
}
