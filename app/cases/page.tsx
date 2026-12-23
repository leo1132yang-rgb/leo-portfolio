import { CaseIndex } from "@/components/Cases";
import { SHOW_WECHAT_PLATFORM } from "@/data/publication";
import { portfolioMetadata } from "@/lib/portfolioMetadata";
export const metadata = portfolioMetadata(
  "精选案例｜李阳 Leo Li",
  "企业微信后台、公司年会晚宴与五份品牌活动概念提案。",
  "/portfolio/dinner.webp",
);
export default function CasesPage() {
  return <CaseIndex showPlatform={SHOW_WECHAT_PLATFORM} />;
}
