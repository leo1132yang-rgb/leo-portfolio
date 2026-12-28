import { featured, writingTitle } from "@/data/writing";

const copy = (cn: string, en: string) => ({ cn, en });

// The 3D gallery has its own covers. Keep its destinations in sync with the portfolio.
export const projects = [
  {
    id: "platform",
    type: "planning",
    title: copy("网络运营平台搭建", "Operations platform"),
    text: copy(
      "为约 500 人搭建企业微信后台、线上课堂和 AI 知识库。",
      "WeCom, online learning and an AI knowledge base for a team of about 500.",
    ),
    worldCover: "/projects/ui/network_platform_building.png",
    image: "/portfolio/platform.webp",
  },
  {
    id: "brand-events",
    type: "planning",
    title: copy("品牌活动策划", "Brand events"),
    text: copy(
      "CHAMP MVP 年会现场，以及 OKX、富途和三个虚构品牌的空间提案。",
      "The CHAMP MVP dinner, exhibition studies for OKX and Futu, and three fictional pop-ups.",
    ),
    worldCover: "/projects/ui/brand_event_planning.png",
    image: "/portfolio/dinner.webp",
  },
  {
    id: "poster-design",
    type: "design",
    title: copy("视觉海报设计", "Poster design"),
    text: copy("活动宣传、课程推广和公益主题的视觉设计。", "Campaigns, courses and public interest posters."),
    worldCover: "/projects/ui/visual_poster_design.png",
  },
  {
    id: "videos",
    type: "visual",
    title: copy("视频项目", "Film & video"),
    text: copy(
      "品牌项目、概念广告、庆典现场、团队纪实与旅行短片。",
      "Brand films, concept ads, celebrations, team stories and travel shorts.",
    ),
    worldCover: "/projects/ui/video_projects.png",
    image: "/portfolio/cinema/sector.webp",
  },
  {
    id: "photography",
    type: "visual",
    title: copy("摄影", "Photography"),
    text: copy(
      "从青海湖到花莲，镜头里的山、海与人。",
      "Mountains, water and people, from Qinghai Lake to Hualien.",
    ),
    worldCover: "/projects/ui/photography.png",
    image: "/portfolio/hualien.webp",
  },
  {
    id: "articles",
    type: "writing",
    title: copy("个人文章", "Writing"),
    text: copy(
      featured.genre.cn + "《" + featured.title + "》",
      featured.englishTitle + " · " + featured.genre.en + " in Chinese",
    ),
    worldCover: "/projects/ui/articles.png",
    image: featured.cover,
  },
] as const;

// The public portfolio has its own order. The six physical frames in Room
// continue to read "projects" above, including their original cover names.
export const disciplines = {
  brand: copy("品牌策略与运营", "Brand & Operations"),
  design: copy("视觉与创意", "Visual & Creative"),
  digital: copy("数字化与 AI", "Digital & AI"),
  stories: copy("影像与写作", "Film, Photography & Writing"),
};

const [platform, events, posters, videos, photography, articles] = projects;

export const practice = [
  {
    id: "brand-strategy",
    type: "brand",
    title: copy("品牌策略", "Brand strategy"),
    client: copy("吾往国风首饰", "Wuwang Jewellery"),
    text: copy(
      "「鸾凤和鸣」系列策略与短片创作，以及国博翟冠复原纪录片。",
      "Wuwang’s Luan Feng He Ming collection and a film on reconstructing a Ming ceremonial crown.",
    ),
    image: "/portfolio/strategy/luanfeng/13.jpg",
    keywords: "国风文化首饰 吾往 国博 国家博物馆 岐阳世泽 系列策略 鸾凤和鸣 Wuwang jewellery jewelry",
  },
  {
    id: "integrated-marketing",
    type: "brand",
    title: copy("整合营销", "Integrated marketing"),
    client: copy("iPhone Duo 手机壳上市", "iPhone Duo case launch"),
    text: copy(
      "用一次试壳串起小红书、抖音、门店和电商，规划 28 天上市推广。",
      "A 28-day launch for an iPhone Duo case, linking RedNote and Douyin to in-store fittings and online orders.",
    ),
    image: "/portfolio/duo/shell.webp",
    keywords: "手机壳 保护壳 折叠屏 开合之间 开合试壳 iPhone Duo 手机配件 小红书 抖音 电商 营销日历 活动预算 campaign launch",
  },
  {
    id: "user-operations",
    type: "brand",
    title: copy("用户运营", "User engagement"),
    client: copy("前线 Agent 参与与激励", "Frontline engagement"),
    text: copy(
      "用额外积分鼓励一线经验分享，自研小程序串起前线兑换和后台核销。",
      "Frontline learning, peer exchange and the points system I built, with rewards fulfilled through MVP Coffee.",
    ),
    image: "/portfolio/mvp-coffee.webp",
    keywords: "换个问法 用户分层 激活 留存 召回 经验分享 运营手册 MVP Coffee 内部用户运营 同事运营 积分兑换 额外奖励 积分系统 网络运营平台 小程序 核销 前线 后台 Agent 激励 员工 积分奖励 employee rewards points user operations",
  },
] as const;

export const portfolio = [
  ...practice,
  {
    id: "identity",
    type: "design",
    title: copy("品牌视觉系统", "Visual identities"),
    text: copy(
      "三套品牌识别，从标志到包装、海报与空间。",
      "Marks, packaging and applications for Wujian, Slope 07 and Moss Hour.",
    ),
    image: "/portfolio/studio/wujian.webp",
  },
  { ...events, type: "design" },
  posters,
  {
    ...platform,
    type: "digital",
    text: copy(
      "从零搭建企业微信后台、AI 知识库和服务 500 多名前线同事的线上课堂。",
      "I built a WeCom workspace, an AI knowledge base and online training for 500+ frontline colleagues.",
    ),
  },
  {
    id: "content",
    type: "digital",
    title: copy("内容运营", "Content strategy"),
    text: copy(
      "为三种阅读场景编排选题、样稿与发布计划。",
      "Three editorial plans, from the opening line to publication.",
    ),
    image: "/portfolio/events/slope-pack.jpg",
  },
  {
    id: "ai-lab",
    type: "digital",
    title: copy("AI 创意实验室", "AI creative lab"),
    text: copy(
      "试着从照片取色、编排广告分镜，或在资料库里找答案。",
      "Extract a palette, sequence a film or search a sample archive.",
    ),
    image: "/portfolio/studio/spectrum.webp",
  },
  { ...videos, type: "stories" },
  { ...photography, type: "stories" },
  { ...articles, type: "stories", title: writingTitle },
] as const;
export type Discipline = keyof typeof disciplines;
