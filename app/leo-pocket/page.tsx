import { AboutChapter } from "@/components/AboutChapter";
import { PersonalSide } from "@/components/PersonalSide";
import { portfolioMetadata } from "@/lib/portfolioMetadata";
export const metadata = portfolioMetadata(
  "Leo Pocket｜李阳 Leo Li",
  "李阳的旅途照片、日常兴趣和心愿清单。",
  "/portfolio/maldives.webp",
);
export default function LeoPocketPage() {
  return (
    <AboutChapter slug="personal">
      <PersonalSide view="personal" />
    </AboutChapter>
  );
}
