import reelChapters from "./showreel.json";
import { featured, shelf } from "./writing";

const copy = (cn: string, en: string) => ({ cn, en });
// Keep film timecodes independent from the order of the portfolio.
function chapter(slug: string) {
  const entry = reelChapters.find((scene) => scene.slug === slug);
  if (!entry) throw new Error("Unknown reel chapter " + slug);
  return entry;
}

export const selection = [
  {
    slug: "luanfeng",
    title: copy("吾往 · 鸾凤和鸣", "Wuwang Jewellery"),
    credit: copy("系列策略 · 编剧与拍摄", "Collection strategy · Script & filming"),
    text: copy(
      "一支凤簪在古时的合奏里遗落，又在今天的摄影棚里出现。我用这场重逢，讲述五款首饰背后的系列故事。",
      "A hairpin lost during a musical gathering reappears in a studio today. Its return ties the collection’s five pieces together.",
    ),
    image: "/portfolio/strategy/luanfeng/13.jpg",
    href: "/projects/brand-strategy/luanfeng",
    link: copy("看系列策略与短片", "Explore the collection and film"),
  },
  {
    ...chapter("workspace"),
    title: copy("网络运营平台", "Operations platform"),
    credit: copy("CHAMP MVP · 平台搭建与运营", "CHAMP MVP · Platform & operations"),
    text: copy(
      "新同事打开工作台，第一堂课在哪里？我把入职课和日常培训分开，搭建了服务 500 多位前线同事的线上学习体系。",
      "Where would a new colleague find their first lesson? I separated onboarding from ongoing training in a learning system serving 500+ colleagues.",
    ),
  },
  chapter("dinner"),
  chapter("silk"),
  chapter("harbour"),
  {
    slug: "journal",
    title: copy(featured.title, featured.englishTitle),
    credit: copy("文学写作 · " + featured.genre.cn, "Writing · " + featured.genre.en),
    text: copy(featured.opening, featured.openingEn),
    image: featured.cover,
    href: shelf,
    link: copy("阅读《" + featured.title + "》", "Read in Chinese"),
  },
];
