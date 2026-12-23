import { portfolioMetadata } from "@/lib/portfolioMetadata";

import { PosterCollectionPage } from "@/components/PosterGallery";
import { getPosterCollection } from "@/data/posterCollections";

export const metadata = portfolioMetadata(
  "课程海报设计｜李阳 Leo Li",
  "课程推广、培训讲座与系列长图。",
  "/projects/poster-design/thumbnails/course-posters/10_course_poster.jpg",
);

export default function CoursePostersPage() {
  return <PosterCollectionPage group="course" items={getPosterCollection("course-posters")} />;
}
