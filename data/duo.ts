// Source shared by the bilingual case study and the Chinese pitch deck.
// Product visuals, launch dates and planning costs are illustrative.
export const duoRoot = "/portfolio/duo/";
export const reference = "https://www.apple.com.cn/iphone-duo/";
export const shots = [
  {
    time: "00 — 03",
    image: "hold",
    cn: [
      "合上，握得住。",
      "手从画外拿起合拢的手机。侧光掠过背壳下方的竖纹，指腹停一下。",
      "近景 · 收进指腹摩擦声",
    ],
    en: [
      "Hold it closed.",
      "A hand picks up the closed phone. Raking light catches the ridges beneath the fingertips.",
      "Close shot · fingertip sound",
    ],
  },
  {
    time: "03 — 06",
    image: "shell",
    cn: [
      "一副壳，分两片。",
      "在相同握持角度切到空壳。前框和背壳分别入画，停半秒让观众看清分界。",
      "定机位 · 两声轻叩",
    ],
    en: [
      "One case, two pieces.",
      "Cut on the same angle to the empty shell. Bring in the frame and back separately and hold the gap.",
      "Locked camera · two light taps",
    ],
  },
  {
    time: "06 — 12",
    image: "action",
    cn: [
      "展开，放得开。",
      "从转轴一侧拍带壳实机，连续记录由合到开的全过程，最后把焦点移到外屏边缘。",
      "连续镜头 · 保留现场声",
    ],
    en: [
      "Open it up.",
      "Film a single opening movement from the hinge side with the case fitted. Finish on the rim of the cover display.",
      "Single take · natural sound",
    ],
  },
  {
    time: "12 — 15",
    image: "retail",
    cn: [
      "带上你的 Duo，来试一次。",
      "转轴竖线对齐门店折页的中缝。停在试装台，收尾只留一个入口。",
      "门店版指向试装，电商版指向适配页",
    ],
    en: [
      "Bring your Duo. Try it.",
      "Match the vertical hinge to the fold in the retail display. End at the fitting table with one action.",
      "Retail cut for trials · shop cut for fit checks",
    ],
  },
];
export const channels = [
  {
    art: ["note"],
    caption: { cn: "小红书笔记封面", en: "RedNote cover" },
    cn: [
      "小红书",
      "带壳之后，你最在意哪一下？",
      "握住时的厚度、拇指滑过边缘，还是展开那一下？带上平时用的贴膜，照着这三步试，比只看背面更有用。",
      "首发一篇三图笔记，置顶试装清单。数码作者讲结构，穿搭作者演示通勤握持，每人保留一个独立来源标记。",
      "按握持、边缘、开合归类有效提问。把最高频的问题写进下一条短片的开头。",
    ],
    en: [
      "RedNote",
      "Which moment matters most?",
      "The grip, a swipe along the edge or the fold itself? Keep your usual screen protector on and try all three.",
      "Pin a three-image checklist. Tech creators show the frame. Style creators demonstrate their commute grip. Track each creator separately.",
      "Group questions by grip, swipe and fold. Open the next clip with the most common concern.",
    ],
  },
  {
    art: ["grip", "hinge"],
    caption: { cn: "抖音双版本封面", en: "Two Douyin covers" },
    cn: [
      "抖音",
      "一镜到底，看它怎么开。",
      "镜头别切。先把手机合上，握一下，再慢慢展开。你平常从哪一侧打开？",
      "交付 9∶16 实机演示和无字净版。前三秒分别拍手握和转轴，保持其余画面、受众、投放时段和落地页一致。",
      "比较每千次曝光中查看适配说明的去重人数，再核对两版的支付和退款。",
    ],
    en: [
      "Douyin",
      "Watch the fold in one take.",
      "No cut. Close the phone, hold it, then unfold it slowly. Which edge do you reach for?",
      "Brief creators to shoot a fitted sample. Test grip vs. hinge openings with identical edits after three seconds, targeting and destination.",
      "Compare qualified shop visits per 1,000 impressions.",
    ],
  },
  {
    art: ["trial"],
    caption: { cn: "门店试装留存卡", en: "Trial take-home card" },
    cn: [
      "门店",
      "先试三下，再决定。",
      "先握一下，再从外屏边缘滑一次，最后按习惯开合。哪一步不顺手，告诉我，我们一起看。",
      "店员先核对机型和贴膜，经同意后试装。桌牌附安装说明，离店前可扫码保存所试款式。",
      "记录完成试装的人次与主要顾虑，专属入口接续线上购买。",
    ],
    en: [
      "Retail",
      "Try three moves first.",
      "Hold it, swipe from the outer edge, then open and close it as usual. Tell us where it feels different.",
      "Check model and protector, ask before fitting, then offer the install guide and a link to the exact variant.",
      "Count completed trials and note concerns. A store-specific link carries the choice online.",
    ],
  },
  {
    art: ["shop", "guide"],
    caption: { cn: "电商选购指南", en: "Shopping guide" },
    cn: [
      "电商",
      "先确认你的机型。",
      "适用机型、前框与背壳、安装顺序，三步看清再选购。对贴膜或开孔有疑问？先看实机对照。",
      "详情页依次展示适用机型、前框与背壳、安装与开合实拍、退换说明。未验证的贴膜组合标为待确认。",
      "追踪适配页到支付，再按错选、贴膜、操作体验归类退货。",
    ],
    en: [
      "Storefront",
      "Check your model first.",
      "Check the model, both pieces and fitting order before you choose. Review the fitted sample if you use a screen protector.",
      "Model first, parts second, then a continuous demo. Mark untested combinations as pending.",
      "Track purchases and categorise returns by model, protector and handling.",
    ],
  },
];

// Each pair describes a hand-off, shared with the channel map in the launch plan.
export const journey = [
  {
    cn: [
      "小红书",
      "把顾虑带进试壳清单",
      "先问用户最介意厚度、边框还是转轴。把评论里反复出现的问题，交给达人拍成实机特写。",
    ],
    en: [
      "RedNote",
      "Start with a concern",
      "Ask about bulk, the rim and the hinge. Give creators the most frequent questions to answer in close-up.",
    ],
  },
  {
    cn: [
      "抖音",
      "用一段实拍回答",
      "同一条开合短片做两个结尾。本地观众看试装地点和场次，其他地区的观众直接看机型适配页。",
    ],
    en: [
      "Douyin",
      "Show the answer",
      "Give the same film two endings. Local viewers see fitting times and directions. Everyone else sees the fit guide.",
    ],
  },
  {
    cn: [
      "门店",
      "把试过的款式带走",
      "按清单试握、滑动、开合。顾客可以当场买，也可以带走对应款式的试装码，回家接着选。",
    ],
    en: [
      "Retail",
      "Save the exact fit",
      "Try the grip, swipe and fold. Buy on site or take a trial code linked to that variant to shop later.",
    ],
  },
  {
    cn: [
      "电商",
      "核对后下单",
      "凭码回到所试款式，直接进店的顾客先选机型。每周汇总退换原因，把容易选错的地方补进下一轮内容。",
    ],
    en: [
      "E-commerce",
      "Check before checkout",
      "Reopen the fitted variant by code or choose a model directly. Feed common return reasons into the next round of posts.",
    ],
  },
];

export const phases = [
  {
    days: "01 — 05",
    cn: [
      "准备",
      "产品与客服",
      "核对量产样、适配机型、贴膜组合和安装说明。访谈首批试用者，记录最难操作的一步。",
      "样机未确认，先做需求征集，暂停性能文案和投放。",
    ],
    en: [
      "Prepare",
      "Product & support",
      "Check production samples, model, protectors and fitting instructions. Ask trial users what was hardest.",
      "Hold performance copy and media until samples are approved.",
    ],
  },
  {
    days: "06 — 12",
    cn: [
      "预热",
      "内容与达人",
      "发三图清单，按评论补拍特写。抖音等额测试前 3 秒，两版导向同一适配页。",
      "播放好、有效访问少，先检查标题和入口能否回答同一问题。",
    ],
    en: [
      "Tease",
      "Editorial & creators",
      "Post a three-frame checklist and two hooks. Collect questions on RedNote and test the first three seconds on Douyin.",
      "If views rise without qualified visits, match the opening promise to the destination.",
    ],
  },
  {
    days: "13 — 21",
    cn: [
      "首发",
      "门店与电商",
      "上线完整试装片和详情页。周末设试装台，分开记录达人链接、门店码与自然到店。",
      "加购多、支付少，先核对机型提示、运费与发货时间，逐项排查。",
    ],
    en: [
      "Launch",
      "Retail & e-commerce",
      "Publish the complete film and detail page. Run weekend fittings. Separate creator links, store codes and walk-ins.",
      "If carts outpace payment, check model guidance, shipping cost and dispatch dates.",
    ],
  },
  {
    days: "22 — 28",
    cn: [
      "复盘",
      "运营与售后",
      "按渠道核对去重支付订单，整理安装咨询与退货原因。把集中问题拍成补充教程。",
      "未过退货期的订单单列。等观察期一致，再决定是否扩大投放。",
    ],
    en: [
      "Review",
      "Operations & service",
      "Deduplicate paid orders by channel. Group support issues and return reasons. Film the most requested tutorial.",
      "Keep open returns windows separate. Compare mature cohorts before scaling.",
    ],
  },
];

export const spend = {
  categories: {
    cn: ["拍摄与平面", "达人合作", "媒体投放", "门店试装", "机动预留"],
    en: ["Production", "Creators", "Paid media", "Retail trial", "Reserve"],
  },
  plans: [
    {
      mix: [25, 25, 25, 15, 10],
      cn: ["均衡验证", "同步测试内容与试装。先核对入口和订单能否对应，再追加投放。"],
      en: ["Balanced", "Test content and fitting in parallel. Verify channel attribution before scaling."],
    },
    {
      mix: [20, 25, 40, 5, 10],
      cn: ["线上放量", "只扩大已带来有效订单的素材。保留一处试装台，继续收集真实顾虑。"],
      en: [
        "Digital",
        "Scale only the creative that led to valid orders. Keep one fitting desk for feedback.",
      ],
    },
    {
      mix: [20, 15, 15, 40, 10],
      cn: ["门店优先", "当顾虑集中在手感和开合时，增加试装场次和现场人员，比较每笔试装成交的成本。"],
      en: [
        "Retail",
        "When fit and handling dominate questions, fund more sessions and compare cost per trial order.",
      ],
    },
  ],
  baseline: 60000,
  contribution: 100,
  testShare: 0.2,
};
