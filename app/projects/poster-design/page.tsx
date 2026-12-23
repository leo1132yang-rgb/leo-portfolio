import { portfolioMetadata } from "@/lib/portfolioMetadata";

import { PosterDesignLanding } from "@/components/PosterGallery";
import { getPosterCollection } from "@/data/posterCollections";

export const metadata = portfolioMetadata(
  "视觉海报设计｜李阳 Leo Li",
  "活动、广告和课程海报作品选集。",
  "/projects/poster-design/thumbnails/event-ad-posters/19_event_ad_poster.jpg",
);

export default function Page() {
  return (
    <PosterDesignLanding
      eventPosters={getPosterCollection("event-ad-posters")}
      coursePosters={getPosterCollection("course-posters")}
    />
  );
}
