export const workMethods = [
  {
    id: "observe",
    label: { cn: "观察", en: "Observe" },
    cn: "掌声响起，镜头朝哪边？",
    en: "Where do I look when the applause starts?",
    text: "拍年会时，台上的流程写在节目单里，台下的反应却没有预告。我会留一个转身的机会，把台上那个人和席间为他鼓掌的人，都放进这晚的记忆里。",
    translation: "A programme tells me what happens on stage. It can’t tell me who will stand up to applaud. I leave time to turn around and photograph both sides of that moment.",
    image: "/portfolio/dinner.webp",
    project: { cn: "CHAMP MVP 年会", en: "CHAMP MVP annual dinner" },
    href: "/cases/annual-dinner",
  },
  {
    id: "story",
    label: { cn: "叙事", en: "Write" },
    cn: "观众走到哪里，故事才开始？",
    en: "Where does the story begin for a visitor?",
    text: "给深圳博物馆写夜场演出时，我写了两份剧本。一份让演员知道冬至这天，三个人物各自经历了什么。另一份留给现场，写清观众在哪件展品前停步，什么时候继续走。",
    translation: "For an evening performance at Shenzhen Museum I wrote two scripts. One followed three lives on the winter solstice. The other mapped the audience’s route, down to the display where they would stop.",
    image: "/portfolio/work/02_commercial_shenzhen_event_promo_cover.webp",
    project: { cn: "丝路汉风拂岭南", en: "Silk Road at the museum" },
    href: "/projects/videos#film-silk-road",
  },
  {
    id: "plan",
    label: { cn: "策划", en: "Plan" },
    cn: "婚礼的第二天，还会戴它吗？",
    en: "Would she wear it the day after the wedding?",
    text: "给吾往做系列策略，我从一支能拆下珍珠流苏的凤簪想起。盛装时，珠链随人转身。回到日常，留下单簪。短片里，我让这件首饰跟着人物从旧时的合奏，回到今天的摄影棚。",
    translation: "A detachable pearl tassel gave me a starting point for Wuwang. The pearls swing with a turn of the head, the bare pin suits an ordinary day. In the film the pin travels from a musical gathering in the past to a studio today.",
    image: "/portfolio/strategy/luanfeng/12.jpg",
    project: { cn: "吾往 · 鸾凤和鸣", en: "Wuwang Jewellery" },
    href: "/projects/brand-strategy/luanfeng",
  },
  {
    id: "operate",
    label: { cn: "运营", en: "Run" },
    cn: "同一个问题，第二个人去哪找答案？",
    en: "Where will the next person find the answer?",
    text: "同事问起课程，我会留意他从哪个入口开始找。新人要知道第一课在哪，老同事只想找回其中一节。我把两条路径分开，再把反复被问到的问题整理进知识库。",
    translation: "I pay attention to where a colleague starts looking for a lesson. A new starter needs a first step, an experienced colleague wants to revisit one topic. I split those routes and indexed recurring questions in the knowledge base.",
    image: "/portfolio/platform.webp",
    project: { cn: "网络运营平台", en: "Operations platform" },
    href: "/projects/platform",
  },
];

export type MethodSource = "home" | "profile" | "notes";
export function methodHref(item: (typeof workMethods)[number], source: MethodSource) {
  const [path, hash] = item.href.split("#");
  return path + "?method=" + source + "-" + item.id + (hash ? "#" + hash : "");
}
