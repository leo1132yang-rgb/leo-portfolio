import PhotoJournal from "@/components/brand/PhotoJournal";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const metadata = portfolioMetadata(
  "旅途摄影｜李阳 Leo Li",
  "从青海湖到花莲，九张关于旅途中的人和风景的照片。",
  "/portfolio/hualien.webp",
);

export default function Page() {
  return <PhotoJournal />;
}
