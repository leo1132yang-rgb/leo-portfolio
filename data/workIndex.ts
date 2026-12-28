import { wuwang } from "./wuwang";
import { studies, studyHref } from "./studio";
import { disciplines, portfolio as projects } from "./portfolioProjects";
import { eventIndex, eventTypes } from "./eventIndex";
import { films, groups } from "./films";
import { photos } from "./photoJournal";
import { books, shelf } from "./writing";

const copy = (cn: string, en: string) => ({ cn, en });
type Copy = ReturnType<typeof copy>;
export type WorkEntry = {
  group: "projects" | "events" | "films" | "print" | "studio";
  href: string;
  image: string;
  title: Copy;
  label: Copy;
  description: Copy;
  keywords?: string;
};

const chinese = films("cn");
const english = new Map(films("en").map((item) => [item.slug, item]));
const covers = "/projects/poster-design/thumbnails/";

// Loaded only when the index is opened. Keep destinations on the same URLs used by the galleries.
const entries: WorkEntry[] = [
  ...projects.map((item) => ({
    group: "projects" as const,
    href: "/projects/" + item.id,
    title: item.title,
    label: disciplines[item.type],
    description: item.text,
    keywords: "项目 projects " + ("keywords" in item ? item.keywords : ""),
    image: "image" in item ? item.image : covers + "event-ad-posters/19_event_ad_poster.jpg",
  })),
  {
    ...wuwang[0],
    group: "studio",
    label:copy("吾往国风首饰 · 系列策略","Wuwang · Collection strategy"),
    description:copy("五款首饰的市场分析、用户画像、系列定位与宣传物料。","Positioning, original product plates and campaign proposals for five pieces."),
    keywords:"鸞鳳和鳴 有凤来仪 含嫣 瑶台信 入云端 凤栖花 凤穿牡丹 发簪 耳饰 项链 佩戴 赠礼",
  },
  {
    ...wuwang[1],
    group: "studio",
    label: copy("吾往国风首饰 · 纪录片", "Wuwang · Documentary"),
    description: copy("从人物画像到明代命妇翟冠的复原，分镜导览与工艺档案。", "Explore the documentary, details and reconstruction archive."),
    keywords: "岐阳世泽 国家博物馆 纪录片 剧本 影像 策划 粗剪 明朝",
  },
  {
    group: "studio",
    href: "/projects/user-operations/moss",
    title: copy("苔时试香回访", "Moss Hour follow-up"),
    label: copy("用户运营 · 独立提案", "Customer engagement · Concept"),
    description: copy("试香之后的单次回访与复购测算。", "A single opt-in message and a model for repeat purchases."),
    image: "/portfolio/events/moss-visit.jpg",
    keywords: "苔时 Moss Hour 香氛 用户旅程 留存 用户分层 复购 会员 customer retention CRM",
  },
  ...studies.map((item) => ({
    group: "studio" as const,
    href: studyHref(item),
    title: item.title,
    label: item.label,
    description: item.intro,
    image: item.image,
    keywords: item.keywords + " " + Object.values(projects.find(p => p.id === item.collection)!.title).join(" "),
  })),
  ...eventIndex.map((item) => ({
    group: "events" as const,
    href: "/cases/" + item.slug,
    title: item.type === "live" ? copy(item.name.cn + " 年会", item.name.en + " annual dinner") : item.name,
    label: eventTypes[item.type],
    description: item.title,
    image: item.image,
    keywords: "品牌活动 展览 策划 events " + item.slug,
  })),
  {
    group: "films",
    href: "/#showreel",
    title: copy("李阳作品集", "Leo Li · Selected work"),
    label: copy("个人短片", "Showreel"),
    image: "/portfolio/showreel/cover.webp",
    description: copy(
      "用 48 秒，从香港街头走到品牌活动现场。",
      "From the streets of Hong Kong to a live event in 48 seconds.",
    ),
    keywords: "个人品牌短片 Leo Li portfolio",
  },
  {
    group: "films",
    href: "/projects/videos/commercial",
    title: copy("商业概念片", "Concept films"),
    label: copy("系列", "Series"),
    image: "/portfolio/cinema/runtian.webp",
    description: copy(
      "润田、香水、腕表和气泡饮，四支非委托概念广告。",
      "Runtian, fragrance, a watch and a sparkling drink. Four independent concept ads.",
    ),
    keywords: "3D AI commercial",
  },
  ...chinese.map((film) => {
    const other = english.get(film.slug)!;
    const title = (f: typeof film) => (f.group === "concept" ? f.title + " · " + f.projectName : f.title);
    return {
      group: "films" as const,
      href: "/projects/videos#film-" + film.slug,
      image: film.cover,
      title: copy(title(film), title(other)),
      label: groups[film.group],
      description: copy(film.summary, other.summary),
      keywords: [
        film.slug,
        film.slug === "runtian" ? "江西 饮用纯净水 瓶装水 Jiangxi water" : "",
        film.projectName,
        other.projectName,
        film.group === "concept" ? "3D AI 商业概念片" : "",
        film.type,
      ].join(" "),
    };
  }),
  {
    group: "print",
    href: "/projects/poster-design/event-ad-posters",
    title: copy("活动与广告", "Campaigns"),
    label: copy("海报", "Posters"),
    image: covers + "event-ad-posters/18_event_ad_poster.jpg",
    description: copy(
      "活动宣传、产品广告和公益主题海报。",
      "Visuals for events, products and public interest campaigns.",
    ),
  },
  {
    group: "print",
    href: "/projects/poster-design/course-posters",
    title: copy("课程推广", "Courses"),
    label: copy("海报", "Posters"),
    image: covers + "course-posters/12_course_poster.jpg",
    description: copy("课程海报与长图设计。", "Posters and long-form graphics for courses."),
  },
  ...books.map((book) => ({
    group: "print" as const,
    href: shelf + "#" + book.slug,
    image: book.cover,
    title: copy(book.title, book.englishTitle),
    label: book.genre,
    description: copy(book.opening, book.openingEn),
    keywords: book.author + " 文学 写作 小说 自传 writing fiction",
  })),
  ...photos.map((item) => ({
    group: "print" as const,
    href: "/projects/photography#photo-" + item.id,
    image: item.thumbnailSrc,
    title: copy(item.title, item.en.title),
    label: copy(item.location, item.en.place),
    description: copy(item.caption, item.en.caption),
    keywords: item.date + " 摄影 旅行 photography",
  })),
];

const normalize = (value: string) => value.normalize("NFKC").toLowerCase();
const searchable = entries.map((item) => {
  const titles = [item.title.cn, item.title.en].map(normalize);
  const labels = [item.label.cn, item.label.en].map(normalize);
  const details = [
    item.description.cn,
    item.description.en,
    item.keywords || "",
    item.group === "films" ? "影片 视频 film video" : item.group === "print" ? "图文" : "",
  ].map(normalize);
  return { item, titles, labels, details };
});

// Short Latin names should match whole words. "AI" shouldn't pull in "AIA" or "mountain".
export function findWork(query: string, scope: WorkEntry["group"] | "all") {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const matches = terms.map((term) => {
    const word = /^[a-z0-9]{2,4}$/.test(term) ? new RegExp("\\b" + term + "\\b") : null;
    return (field: string) => (word ? word.test(field) : field.includes(term));
  });
  return searchable
    .flatMap(({ item, titles, labels, details }) => {
      if (scope !== "all" && item.group !== scope) return [];
      let rank = 0;
      for (const match of matches) {
        if (titles.some(match)) rank += 4;
        else if (labels.some(match)) rank += 2;
        else if (!details.some(match)) return [];
      }
      return [{ item, rank }];
    })
    .sort((a, b) => b.rank - a.rank)
    .map((result) => result.item);
}
