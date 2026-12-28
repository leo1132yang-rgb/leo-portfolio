import { wuwang } from "./wuwang";
import { groups } from "./filmGroups";
import { eventIndex } from "./eventIndex";
import type { portfolio } from "./portfolioProjects";
import { copy, studyList, studyHref, type Copy, type Collection } from "./studio";
import { featured } from "./writing";

type ProjectId = (typeof portfolio)[number]["id"];
type Entry = { title: Copy; href: string };
type Listing = { name: Copy; kind: Copy; contents?: Entry[] };

function studyLinks(id: Collection) {
  return studyList(id).map((item) => ({
    title: item.title,
    href: studyHref(item),
  }));
}

// The discipline answers "what do you do?", the name answers "what can I open?".
export const catalogue: Record<ProjectId, Listing> = {
  "brand-strategy": {
    name: copy("吾往国风首饰", "Wuwang Jewellery"),
    kind: copy("品牌项目", "Brand work"),
    contents: wuwang.map(({ title, label, href }) => ({
      title: copy(title.cn + " · " + label.cn, title.en + " · " + label.en),
      href,
    })),
  },
  "integrated-marketing": {
    name: copy("iPhone Duo 手机壳上市", "iPhone Duo case launch"),
    kind: copy("上市提案", "Launch plan"),
  },
  "user-operations": {
    name: copy("内部积分与 MVP Coffee", "Rewards and MVP Coffee"),
    kind: copy("内部项目", "In-house"),
  },
  identity: {
    name: copy("雾间、斜坡七号与苔时", "Wujian, Slope 07 & Moss Hour"),
    kind: copy("独立提案", "Independent studies"),
    contents: studyLinks("identity"),
  },
  "brand-events": {
    name: copy("年会与线下展览", "Annual dinner & exhibitions"),
    kind: copy("现场与提案", "Events & proposals"),
    contents: eventIndex.map((event) => ({
      title: event.type === "live" ? copy("CHAMP MVP 年会", "CHAMP MVP dinner") :
        copy(event.name.cn + " · " + event.title.cn, event.name.en + " · " + event.title.en),
      href: "/cases/" + event.slug,
    })),
  },
  "poster-design": {
    name: copy("活动、广告与课程海报", "Campaign & course posters"),
    kind: copy("作品集", "Collection"),
    contents: [
      { title: copy("活动与广告", "Campaigns"), href: "/projects/poster-design/event-ad-posters" },
      { title: copy("课程推广", "Courses"), href: "/projects/poster-design/course-posters" },
    ],
  },
  platform: {
    name: copy("CHAMP MVP 网络运营平台", "CHAMP MVP workspace"),
    kind: copy("内部项目", "In-house"),
  },
  content: {
    name: copy("咖啡、茶礼与香氛", "Coffee, tea & fragrance"),
    kind: copy("编辑提案", "Editorial studies"),
    contents: studyLinks("content"),
  },
  "ai-lab": {
    name: copy("取色、分镜与资料检索", "Colour, storyboards & search"),
    kind: copy("交互实验", "Interactive tools"),
    contents: studyLinks("ai-lab"),
  },
  videos: {
    name: copy("品牌短片与个人影像", "Brand & personal films"),
    kind: copy("影片集", "Film library"),
    contents: Object.entries(groups).map(([id, title]) => ({ title, href: "/projects/videos#" + id })),
  },
  photography: { name: copy("旅途摄影", "On the road"), kind: copy("个人创作", "Personal") },
  articles: {
    name: copy("《" + featured.title + "》", featured.englishTitle),
    kind: featured.genre,
  },
};
