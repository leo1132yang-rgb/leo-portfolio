const label = (cn: string, en: string) => ({ cn, en });

export const eventIndex = [
  {
    slug: "annual-dinner",
    name: label("CHAMP MVP", "CHAMP MVP"),
    title: label("公司年会晚宴", "Annual dinner"),
    image: "/portfolio/dinner.webp",
    type: "live",
  },
  {
    slug: "okx",
    name: label("OKX", "OKX"),
    title: label("香港未来金融体验展", "Future of finance in Hong Kong"),
    image: "/portfolio/events/okx.jpg",
    type: "study",
  },
  {
    slug: "futu",
    name: label("富途 FUTU", "Futu"),
    title: label("线下开户体验活动", "Account opening pavilion"),
    image: "/portfolio/events/futu.jpg",
    type: "study",
  },
  {
    slug: "slope",
    name: label("SLOPE 07", "SLOPE 07"),
    title: label("海港晨间咖啡亭", "Harbour coffee tasting"),
    image: "/portfolio/events/slope.jpg",
    type: "fiction",
  },
  {
    slug: "fold",
    name: label("FOLD 9", "FOLD 9"),
    title: label("独立出版小志市集", "Small press fair"),
    image: "/portfolio/events/fold.jpg",
    type: "fiction",
  },
  {
    slug: "moss",
    name: label("MOSS HOUR", "MOSS HOUR"),
    title: label("植物香氛漫游", "Botanical scent walk"),
    image: "/portfolio/events/moss.jpg",
    type: "fiction",
  },
] as const;
export type EventEntry = (typeof eventIndex)[number];
export type EventSlug = EventEntry["slug"];
export type StudySlug = Exclude<EventSlug, "annual-dinner">;
export const eventTypes = {
  live: label("现场记录", "Live event"),
  study: label("概念提案", "Concept study"),
  fiction: label("虚构品牌提案", "Fictional brand"),
};
