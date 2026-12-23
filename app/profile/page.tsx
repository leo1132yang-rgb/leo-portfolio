import { EvolvingProfile } from "@/components/profile/EvolvingProfile";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const metadata = portfolioMetadata(
  "个人履历｜李阳 Leo Li",
  "从鹰潭学摄影，到香港读创意写作，再到品牌策划和网络运营。李阳的七段经历与相关作品。",
  "/profile/leo-studio.webp",
);

export default function ProfilePage() {
  return <EvolvingProfile />;
}
