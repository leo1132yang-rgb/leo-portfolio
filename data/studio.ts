export const collections = ["identity", "content", "ai-lab"] as const;
export type Collection = (typeof collections)[number];
export type Brand = "wujian" | "slope" | "moss";
export type Experiment = "palette" | "shots" | "archive";
export const copy = (cn: string, en: string) => ({ cn, en });
export type Copy = ReturnType<typeof copy>;
export const eventPhoto = (brand: "slope" | "moss", subject = "") =>
  "/portfolio/events/" + brand + (subject ? "-" + subject : "") + ".jpg";

export const collectionsIntro = {
  identity: copy(
    "三个虚构品牌，从图形、字标与配色，到手里拿着的茶罐、纸杯和试香卡。",
    "Three fictional brands, from marks and colour to the tins, cups and scent strips we hold.",
  ),
  content: copy(
    "同一个问题，三次编辑练习。人放下手机之后，还会为这条内容做一件什么事？",
    "Three editorial studies built around a question. What will readers do once they put their phones down?",
  ),
  "ai-lab": copy(
    "拆开创作中能交给机器的三件事。取色、组织提示词、检索资料。三个实验都在你的浏览器里运行。",
    "Three hands-on studies in creative AI. Cluster colours, structure a prompt and retrieve sources, all in your browser.",
  ),
};

type Study = {
  title: Copy;
  label: Copy;
  intro: Copy;
  image: string;
  keywords: string;
} & ({ collection: "identity" | "content"; slug: Brand } | { collection: "ai-lab"; slug: Experiment });

export const studies: Study[] = [
  {
    collection: "identity",
    slug: "wujian",
    image: "/portfolio/studio/wujian.webp",
    title: copy("雾间", "Wujian"),
    label: copy("江西茶礼", "Tea from Jiangxi"),
    intro: copy(
      "茶礼有两次亮相。送出去时是一抹醒目的朱红，后来留在厨房里的，是一只安静的白罐。",
      "A gift of tea makes two entrances. A flash of vermilion when it changes hands, then a quiet white tin on a kitchen shelf.",
    ),
    keywords: "江西 茶叶 包装 TEA",
  },
  {
    collection: "identity",
    slug: "slope",
    image: eventPhoto("slope", "kit"),
    title: copy("斜坡七号", "SLOPE 07"),
    label: copy("香港精品咖啡", "Hong Kong coffee"),
    intro: copy(
      "在街对面先看见蓝白条纹，走近才读到名字。在咖啡杯被握住时，仍能认出它来自哪一个街角。",
      "First, a blue stripe across the street. Then a name. Even with a hand wrapped around the cup, the corner it came from is still there.",
    ),
    keywords: "SLOPE 07 纸杯 包装 咖啡",
  },
  {
    collection: "identity",
    slug: "moss",
    image: eventPhoto("moss", "kit"),
    title: copy("苔时", "MOSS HOUR"),
    label: copy("独立香氛", "Independent fragrance"),
    intro: copy(
      "香水的标签只有拇指宽。我把植物留在外套上，让瓶身只留下名字和透过琥珀玻璃的光。",
      "A label barely a thumb wide. The foliage stays on the sleeve. On the bottle, only a name and the light through amber glass.",
    ),
    keywords: "香水 试香 包装 MOSS HOUR",
  },
  {
    collection: "content",
    slug: "slope",
    image: eventPhoto("slope", "pack"),
    title: copy("七点的海旁", "Seven by the sea"),
    label: copy("小红书 · 图文笔记", "RedNote · Carousel"),
    intro: copy(
      "斜坡七号的晨间选题。让第一次喝手冲的人，用早餐的味道替自己选豆子。",
      "Morning at SLOPE 07. Let a familiar breakfast flavour guide a first-time coffee buyer.",
    ),
    keywords: "咖啡 SLOPE 07 香港 xiaohongshu",
  },
  {
    collection: "content",
    slug: "wujian",
    image: "/portfolio/studio/letter.webp",
    title: copy("留给下一杯茶的信", "A letter for the next cup"),
    label: copy("微信公众号 · 专栏", "WeChat · Letter"),
    intro: copy(
      "雾间的第一封随盒茶信。把包装里的一张空白卡，变成收礼人也能参与的写作邀请。",
      "The first letter tucked into a Wujian tea box. A blank card invites the recipient to write back.",
    ),
    keywords: "雾间 WUJIAN 江西 茶礼 公众号",
  },
  {
    collection: "content",
    slug: "moss",
    image: eventPhoto("moss", "pack"),
    title: copy("试香纸的第二天", "The morning after"),
    label: copy("微信视频号 · 分镜", "WeChat Channels · Storyboard"),
    intro: copy(
      "离开苔时的试香桌以后，把纸条夹进一本书。用四个镜头，讲气味如何留在时间里。",
      "After leaving the MOSS HOUR counter, slip the scent strip into a book. Four shots about how a scent lingers.",
    ),
    keywords: "香水 香氛 短视频 脚本 MOSS HOUR",
  },
  {
    collection: "ai-lab",
    slug: "palette",
    image: "/portfolio/studio/spectrum.webp",
    title: copy("光谱取色", "Colour sampler"),
    label: copy("视觉 · 色彩聚类", "Vision · Clustering"),
    intro: copy(
      "一张图里，哪几种颜色撑起画面？从品牌图或你的照片中提取代表色，带走一张可编辑的色卡。",
      "Which colours hold an image together? Sample a study or your own photograph and save an editable palette.",
    ),
    keywords: "AI K-means 聚类 照片 HEX",
  },
  {
    collection: "ai-lab",
    slug: "shots",
    image: "/portfolio/cinema/ambre.webp",
    title: copy("镜头编排台", "Shot sequencer"),
    label: copy("影像 · 提示词设计", "Motion · Prompt design"),
    intro: copy(
      "用已有的广告画面作参考。试着改变商品、光线和节奏，带走一份可用于生成式影像的逐镜提示词。",
      "Start with stills from concept films. Change the product, light and pace to draft shot-by-shot prompts for generative video.",
    ),
    keywords: "AI 分镜 生成式 广告 商业片 prompt",
  },
  {
    collection: "ai-lab",
    slug: "archive",
    image: "/portfolio/studio/index.webp",
    title: copy("品牌资料检索", "Brand retrieval"),
    label: copy("知识库 · 文本检索", "Knowledge · Retrieval"),
    intro: copy(
      "在三套虚构品牌资料里找答案。挑一个问题，看看哪些原文被选中，再回到作品核对出处。",
      "Ask about three fictional brands. See the passages selected for a response, then follow them back to the work.",
    ),
    keywords: "AI 知识库 检索 TF-IDF RAG",
  },
];
export const studyHref = (entry: Study) => "/projects/" + entry.collection + "/" + entry.slug;
export const studyList = (collection: Collection) => studies.filter((item) => item.collection === collection);
