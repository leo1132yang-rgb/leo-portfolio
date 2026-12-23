import { AboutChapter } from "@/components/AboutChapter";
import { EndChapter } from "@/components/EndChapter";
import { portfolioMetadata } from "@/lib/portfolioMetadata";
export const metadata = portfolioMetadata(
  "仍在观察，也仍在路上｜李阳 Leo Li",
  "李阳的个人后记，从家乡的晚霞回望一路上的学习与创作。",
  "/portfolio/salt-lake.webp",
);
export default function EndPage() {
  return (
    <AboutChapter slug="end">
      <EndChapter />
    </AboutChapter>
  );
}
