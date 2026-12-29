import { memoryEvents } from "./world";
import { readProgress, SAVE_KEY } from "./engine";

export const chapters = [
  { label: "白马李家", location: "江西 · 鹰潭", intro: "从家门口的石头路开始。" },
  { label: "村里的伙伴", location: "树荫下的空地", intro: "没有手机，整个村子都是我们的乐园。" },
  { label: "往后山跑", location: "菜地 · 果园 · 水库", intro: "那时候，后山大得像世界的边界。" },
  { label: "蝉鸣与晚风", location: "树林 · 加油站", intro: "天暗下来，也舍不得散场。" },
  { label: "父亲的店", location: "老街 · 赣东商城", intro: "店铺一直在换，我跟着父亲一起长大。" },
  { label: "楼上是家", location: "银座广场 · 二二三队学校", intro: "有一天，上学的路变得很短。" },
];

export type Mode = "story" | "pairs" | "marbles" | "catch" | "fishing" | "arcade" | "puzzle" | "fire" | "seek";
type Stop = {
  id: string;
  name: string;
  mode: Mode;
  action: string;
  caption: string;
  /** Two quiet things to discover inside the scene. These are in illustration coordinates. */
  details?: [number, number, string, string][];
};

const route: Stop[] = [
  {
    id: "arrival",
    name: "童年的原点",
    mode: "story",
    action: "走近家门",
    caption: "白马李家，是我和爷爷奶奶一起长大的地方。",
    details: [
      [58, 17, "看看老屋", "石头路沿、白墙和黑瓦，那时候，世界就在家门口。"],
      [76, 49, "叫一声爷爷", "「回来啦。」"],
    ],
  },
  {
    id: "grandpa-cooks",
    name: "爷爷的厨房",
    mode: "pairs",
    action: "配齐食材",
    caption: "土豆烧肉、蒸蛋、米粉。后来再想起那间厨房，先想起的是香味。",
  },
  {
    id: "grandpa-shares",
    name: "留给我的那块肉",
    mode: "story",
    action: "和爷爷吃饭",
    caption: "我小时候不明白，后来才懂，他是舍不得吃。",
    details: [
      [33, 37, "听爷爷说", "「我不爱吃，你吃。」"],
      [57, 62, "接过那块肉", "爷爷总把好吃的，留在我的碗里。"],
    ],
  },
  {
    id: "xiaohei",
    name: "小黑在等我",
    mode: "story",
    action: "坐到路沿上",
    caption: "我吃肉，它吃骨头。后来再想起家门口，记忆里总有它的位置。",
    details: [
      [38, 51, "端起饭碗", "我经常端着碗，坐在家门口的石头路沿上。"],
      [69, 57, "分给小黑", "这块骨头，给你。"],
    ],
  },
  {
    id: "grandma",
    name: "奶奶的声音",
    mode: "story",
    action: "回头望一眼",
    caption: "以前最想躲开的声音，后来反而最容易想念。",
    details: [
      [34, 40, "听听门口", "「别跑远了，记得回来吃饭！」"],
      [66, 54, "回一声", "奶奶的声音，能穿过屋子、院子和正在发生的一切。"],
    ],
  },
  {
    id: "marbles",
    name: "石头路上弹弹珠",
    mode: "marbles",
    action: "弹弹珠",
    caption: "只要一小块空地，再加几个伙伴，就能玩上大半天。",
  },
  {
    id: "cards",
    name: "圆卡翻翻乐",
    mode: "pairs",
    action: "翻圆卡",
    caption: "弹珠、圆卡、斗鸡、瞎子摸拐子。整个村子，都是我们的乐园。",
  },
  {
    id: "chestnuts",
    name: "接住板栗",
    mode: "catch",
    action: "接板栗",
    caption: "我们拿长竹竿去捅树上的栗子，最盼着听见它们落地的声音。",
  },
  {
    id: "sweet-potato",
    name: "菜地里的红薯",
    mode: "seek",
    action: "找红薯",
    caption: "天色快暗的时候，扒开松软的泥土，红薯就露出来了。",
  },
  {
    id: "oranges",
    name: "后山的橘子",
    mode: "catch",
    action: "接橘子",
    caption: "橘子树压弯了枝头。剥开橘皮的那一刻，整个秋天都是甜的。",
  },
  {
    id: "reservoir",
    name: "水库的夏天",
    mode: "puzzle",
    action: "拼回水库",
    caption: "伙伴们在水里打闹，岸边是一圈一圈荡开的水纹。",
  },
  {
    id: "crayfish",
    name: "水渠旁钓小龙虾",
    mode: "fishing",
    action: "放下鱼线",
    caption: "细竹竿、棉线、饵料。蹲在水渠边，一等就是半天。",
  },
  {
    id: "cicada",
    name: "树上的知了",
    mode: "seek",
    action: "找知了",
    caption: "扛着长网满村子跑，网住一只知了，就像把整个夏天捧在了手里。",
  },
  {
    id: "campfire",
    name: "余烬里的红薯",
    mode: "fire",
    action: "烤红薯",
    caption: "红薯埋在余烬里慢慢等。烤知了、烤鸡，大家围在一块儿。",
  },
  {
    id: "bananas",
    name: "加油站的香蕉",
    mode: "catch",
    action: "接香蕉",
    caption: "隔壁加油站旁边的香蕉树，也在我们那张小小的探险地图上。",
  },
  {
    id: "spicy-strips",
    name: "一包辣条",
    mode: "story",
    action: "分给伙伴",
    caption: "一人一点，刚刚好。属于那个夏天的，还有一起吃辣条的伙伴。",
    details: [
      [29, 46, "分一根", "一包辣条，大家一起吃。"],
      [69, 45, "再分一根", "还有一根，留给你。"],
    ],
  },
  {
    id: "arcade",
    name: "父亲的游戏厅",
    mode: "arcade",
    action: "投币开局",
    caption: "我记得最清楚的，是游戏厅里无数枚硬币叮叮当当碰在一起的声音。",
  },
  {
    id: "hengyuanxiang",
    name: "恒源祥门口的合影",
    mode: "puzzle",
    action: "拼回合影",
    caption: "父亲又开了间保暖内衣店。店面在变，照片里我还站在他身边。",
  },
  {
    id: "gandong-day",
    name: "赣东商城打烊前",
    mode: "pairs",
    action: "整理货架",
    caption: "赣东商城圆盘附近的服装批发市场、公用天桥，还有一张竹床。",
  },
  {
    id: "fathers-belly",
    name: "睡在父亲的肚皮上",
    mode: "story",
    action: "躺一会儿",
    caption: "小时候不懂什么叫安全感，只是知道睡在那里不会掉下去。",
    details: [
      [15, 71, "看看竹床", "父亲把竹床搬到了公用的天桥上。"],
      [58, 61, "闭上眼睛", "最安心的位置，就在父亲的肚皮上。"],
    ],
  },
  {
    id: "warehouse",
    name: "楼下是店，楼上是家",
    mode: "story",
    action: "上楼看看",
    caption: "银座广场的鸭鸭羽绒服店，一楼是生意，二楼是我们的生活。",
    details: [
      [43, 34, "推开厨房的门", "门的背后，是睡觉的地方。"],
      [80, 68, "看看纸箱", "这里也是仓库，床铺旁边就堆着货。"],
    ],
  },
  {
    id: "snow-morning",
    name: "大雪天的早饭",
    mode: "story",
    action: "听父亲叫早",
    caption: "早上七点，父亲做的桂圆鸡蛋汤，还有热乎乎的小笼包。",
    details: [
      [16, 28, "看看窗外", "那一年，下了一场很多年难遇的大雪。"],
      [56, 73, "接过热汤", "「Leo，起床啦。汤和小笼包都热着。」"],
    ],
  },
  {
    id: "school",
    name: "新的上学路",
    mode: "puzzle",
    action: "拼回上学路",
    caption: "我们搬到离二二三队学校很近的小区。从家门口走一小段，就到了。",
  },
  {
    id: "ending",
    name: "再回头看一眼",
    mode: "story",
    action: "走到路的尽头",
    caption: "童年就这样慢慢结束了。但那些日子，一直都在。",
    details: [
      [78, 52, "回望村子", "有些地方消失以后，才真正开始存在于记忆里。"],
      [51, 64, "和小黑坐一会儿", "白马李家、后山、父亲的店。它们都留在了来时的路上。"],
    ],
  },
];

export const stops = route.map((item, index) => ({
  ...item,
  index,
  chapter: Math.floor(index / 4),
  art: "/childhood-game/summer/" + item.id + ".webp",
  pages: memoryEvents.find((event) => event.id === item.id)!.pages,
}));
export type Moment = (typeof stops)[number];
export const numbered = (value: number) => String(value).padStart(2, "0");
export const scoreKey = "leo-summer-stars-v1";
export type Album = { stamps: string[]; stars: Record<string, number> };

export function loadAlbum(): Album {
  const stamps = readProgress(localStorage.getItem(SAVE_KEY)).completed;
  const stars: Album["stars"] = {};
  try {
    const stored = JSON.parse(localStorage.getItem(scoreKey) || "{}");
    for (const { id } of stops) {
      if ([1, 2, 3].includes(stored?.[id])) stars[id] = stored[id];
    }
  } catch {
    /* A damaged score file must not hide original memories. */
  }
  return { stamps, stars };
}

export function saveAlbum(album: Album) {
  const walk = readProgress(localStorage.getItem(SAVE_KEY));
  walk.completed = [...new Set([...walk.completed, ...album.stamps])];
  localStorage.setItem(SAVE_KEY, JSON.stringify(walk));
  localStorage.setItem(scoreKey, JSON.stringify(album.stars));
}
