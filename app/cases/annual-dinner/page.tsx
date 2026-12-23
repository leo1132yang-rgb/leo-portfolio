import { portfolioMetadata } from "@/lib/portfolioMetadata";
import { DinnerCase } from "@/components/Cases";
export const metadata = portfolioMetadata(
  "公司年会晚宴｜李阳 Leo Li",
  "从年会主视觉、邀请函到现场影像的完整记录。",
  "/portfolio/dinner.webp",
);

export default function Page() {
  return <DinnerCase />;
}
