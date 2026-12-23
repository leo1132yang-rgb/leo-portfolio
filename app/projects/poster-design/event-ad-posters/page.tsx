import { portfolioMetadata } from "@/lib/portfolioMetadata";

import { PosterCollectionPage } from "@/components/PosterGallery";
import { getPosterCollection } from "@/data/posterCollections";

export const metadata = portfolioMetadata(
  "活动与广告海报｜李阳 Leo Li",
  "活动、广告、公益与品牌物料。",
  "/projects/poster-design/thumbnails/event-ad-posters/18_event_ad_poster.jpg",
);

export default function EventAdvertisingPostersPage() {
  return <PosterCollectionPage group="event" items={getPosterCollection("event-ad-posters")} />;
}
