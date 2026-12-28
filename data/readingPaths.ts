import { wuwang } from "./wuwang";
import { portfolio } from "./portfolioProjects";
import { catalogue } from "./workCatalogue";
import { eventIndex, type EventSlug } from "./eventIndex";
import { selection } from "./selectedWork";

type Copy = { cn: string; en: string };
export type Destination = { href: string; image: string; title: Copy };

function project(id: (typeof portfolio)[number]["id"]): Destination {
  const entry = portfolio.find(item => item.id === id)!;
  return {
    href: "/projects/" + id,
    title: catalogue[id].name,
    image: "image" in entry ? entry.image : "/projects/poster-design/thumbnails/event-ad-posters/19_event_ad_poster.jpg",
  };
}

function event(slug: EventSlug): Destination {
  const entry = eventIndex.find(item => item.slug === slug)!;
  return { image: entry.image, title: entry.title, href: "/cases/" + entry.slug };
}

const works = {
  luanfeng: wuwang[0],
  crown: wuwang[1],
  silk: selection.find(item => item.slug === "silk")!,
  harbour: selection.find(item => item.slug === "harbour")!,
  platform: project("platform"),
  people: project("user-operations"),
  content: { ...project("content"), title: { cn: "内容运营", en: "Content strategy" } },
  identity: { ...project("identity"), title: { cn: "品牌视觉系统", en: "Visual identity" } },
  posters: project("poster-design"),
  launch: project("integrated-marketing"),
  photography: project("photography"),
  events: project("brand-events"),
  films: project("videos"),
  dinner: event("annual-dinner"),
  okx: event("okx"),
  futu: event("futu"),
};
type Key = keyof typeof works;
// Only suggest work that shares a client, an object, or a concrete part of the process.
const connections: Partial<Record<Key, [Key, string, string][]>> = {
  luanfeng: [["crown", "同一品牌，换一种讲述传统纹样的方式", "Another reading of heritage for Wuwang"]],
  crown: [
    ["luanfeng", "从冠上的凤鸟到发间的凤簪", "From a crown to a hairpin"],
    ["silk", "深圳博物馆的剧本与观展动线", "A script and visitor route for Shenzhen Museum"],
  ],
  platform: [
    ["people", "工作台上线后，怎样让同事愿意分享经验", "How the workspace supports peer learning"],
    ["dinner", "同一支团队的线下相聚", "The same team, together in person"],
  ],
  people: [
    ["platform", "积分与兑换所在的企业微信工作台", "Inside the workspace behind the rewards"],
    ["content", "从一次分享，到持续更新的栏目", "From a single story to a publishing plan"],
  ],
  launch: [["futu", "把线上兴趣带到线下体验", "Turning interest into a visit"]],
  content: [["identity", "三个品牌的表达，从视觉开始", "The visual language behind the stories"]],
  identity: [["content", "同样的三个品牌，分别怎样说话", "Three visual identities, three editorial voices"]],
  posters: [["dinner", "一张邀请函，如何延续到现场", "From an invitation to the venue"]],
  events: [["posters", "从活动现场回到第一张宣传海报", "Campaigns before the doors open"]],
  dinner: [["photography", "离开晚宴现场，看旅途中抓拍的人物", "Candid portraits beyond the ballroom"]],
  okx: [["launch", "从展位互动到门店体验", "From the booth to the store"]],
  futu: [["launch", "同样从一次试用开始", "Another campaign built around a hands-on trial"]],
  photography: [["harbour", "换到动态影像，看香港街头的节奏", "Hong Kong street photography in motion"]],
  films: [
    ["luanfeng", "看短片剧本如何落到五款首饰上", "From the screenplay to five pieces"],
    ["crown", "逐段看翟冠的复原工序", "The reconstruction, scene by scene"],
  ],
};

export function relatedWorks(path: string, skip: string) {
  const key = (Object.keys(works) as Key[]).find(k => works[k].href === path);
  if (!key) return [];
  return (connections[key] || []).flatMap(([to, cn, en]) =>
    works[to].href === skip ? [] : [{ ...works[to], reason: { cn, en }, source: key }]);
}

export function relatedReturn(key: string | null): Destination | undefined {
  if (!key || !Object.hasOwn(connections, key)) return;
  return works[key as Key];
}

export function relatedHref(href: string, source: string, suffix: string) {
  const [path, hash] = href.split("#");
  return path + (suffix ? suffix + "&" : "?") + "via=" + source + (hash ? "#" + hash : "");
}
