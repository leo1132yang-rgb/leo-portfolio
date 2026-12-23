import { copy, eventPhoto } from "./studio";

export const chapters = [
  ["marks", copy("识别", "Identity")],
  ["range", copy("包装", "Packs")],
  ["campaign", copy("海报", "Posters")],
  ["goods", copy("周边", "Objects")],
  ["place", copy("空间", "Space")],
] as const;

export const applications = {
  wujian: {
    range: copy("一天里的三杯茶", "Three cups across a day"),
    rangeNote: copy(
      "把喝茶的时间印在盒底。晨间绿茶、午后白茶与暮色红茶共用一条中轴，靠纸色与山势区分。三盒并排，山线从左向右起伏。",
      "Morning green, afternoon white and evening black tea share a vertical axis. Paper colour and the contour of the hills distinguish the three boxes.",
    ),
    material: copy("细纹纸 · 山纹烫金 · 竖排品名", "Laid paper · Foiled ridges · Vertical type"),
    campaign: copy("山有雾，茶有时，信有期", "Mist, tea and a letter"),
    campaignNote: copy(
      "把山印里的三道线放大成等高线。沿着入店、选茶、落笔的顺序，日轮一点点落下，最后一张落在写茶信的桌边。",
      "The three strokes of the seal grow into contours. A setting sun leads visitors from the entrance to the teas and finally to the writing desk.",
    ),
    titles: [
      copy("山有雾", "Mist in the hills"),
      copy("茶有时", "Time for tea"),
      copy("信有期", "A letter due"),
    ],
    goods: copy("两个人的旅行茶席", "A travelling tea set for two"),
    goodsNote: copy(
      "从左向右依次取出杯、壶和茶巾。瓷器只留一枚山印，束口袋沿用茶罐的竖排字标。收好后，朱红布盒可以像书一样立在架上。",
      "Two cups, one pot and a folded cloth. Porcelain carries just the seal. The pouch echoes the tin, and the linen case stands on a shelf like a book.",
    ),
    place: copy("窗外的山，帘上的山", "From the hills to the doorway"),
    placeNote: copy(
      "门帘把包装上的竖排字标放大到行人的视线高度。货架只在端头用红色，正中的窗景留给真正的山。",
      "The curtain raises the vertical signature to eye level. Red marks the shelf ends, leaving the view to the mountains.",
    ),
    placeImage: "/portfolio/vi/wujian-shop.webp",
    brand: "雾间　WUJIAN",
  },
  slope: {
    range: copy("隔着柜台也能认出一包豆", "Read it across the counter"),
    rangeNote: copy(
      "一、二、三条斜纹分别对应柑橘调、可可调和拼配豆。手挡住袋子下半部时，看底色和大字；颜色被遮住时，数一数露出的条纹。",
      "One, two or three stripes for citrus, cocoa and the house blend. A large wordmark and alternating grounds keep the packs legible behind the counter.",
    ),
    material: copy("哑面豆袋 · 蓝白套印 · 200 g", "Matte pouch · Blue and cream · 200 g"),
    campaign: copy("从开档到登船", "From opening time to boarding"),
    campaignNote: copy(
      "码头远处只报时间，排队时看见两杯，取餐口只留一支箭头。三张海报分别承担报时、邀请与引路。",
      "A time at the pier, two cups beside the queue and an arrow at collection. Each print answers one question on the way to the ferry.",
    ),
    titles: [copy("早一班", "First ferry"), copy("盲品两杯", "Two cups"), copy("带走一杯", "Take away")],
    goods: copy("从咖啡师到通勤者", "From barista to commuter"),
    goodsNote: copy(
      "围裙保留整行大字，帽子只绣双点与斜坡。保温杯让两条蓝线绕满一周，钥匙牌缩到只剩数字 07。",
      "The apron carries the full name, the cap just the slope and dots. Two bands wrap the flask. The key tag keeps only 07.",
    ),
    place: copy("从海旁认出蓝白条纹", "A stripe on the waterfront"),
    placeNote: copy(
      "棚顶条纹从远处标出地点，队伍沿斜檐前进。走近柜台，条纹收窄成杯环，从第一眼到最后一口始终是同一个记号。",
      "A striped roof marks the kiosk from the pier. Follow its slope to the counter where the pattern resolves into bands on the cups.",
    ),
    placeImage: eventPhoto("slope"),
    brand: "斜坡七号　SLOPE 07",
  },
  moss: {
    range: copy("按气味展开的次序排列", "A fragrance in three stages"),
    rangeNote: copy(
      "初叶、湿苔、余木分别以苔绿、暖白与琥珀棕标记。蕨叶的高度始终相同，名字落在盒面下方，货架上能一行读完。",
      "Leaf, moss and wood use moss green, warm white and amber. A constant frond height leaves all three names on one shelf line.",
    ),
    material: copy("无涂布纸 · 单色压印 · 50 ml", "Uncoated stock · One ink · 50 ml"),
    campaign: copy("一株蕨的三次停留", "Three pauses with a fern"),
    campaignNote: copy(
      "将蕨叶做成植物标本。旋转叶片，改变纸色，让视线在同一株植物上停留三次，对应刚闻到、稍后和隔夜的气味。",
      "Turn a single botanical specimen against three paper grounds. Read the series on first contact, a little later and the morning after.",
    ),
    titles: [copy("初叶", "Leaf"), copy("湿苔", "Moss"), copy("余木", "Wood")],
    goods: copy("把一片叶子带回家", "A frond to take home"),
    goodsNote: copy(
      "旅行袋用深绿绣线，扩香石用浅浮雕，火柴盒用单色印刷。香氛蜡烛沿用瓶签的字距，和正装摆在一起时保持相同的阅读尺度。",
      "Thread on linen, relief on ceramic and ink on a matchbox. The candle keeps the same letter spacing as the full-size fragrance.",
    ),
    place: copy("在树影下试香", "A counter under the canopy"),
    placeNote: copy(
      "入口只放一行店名，半透明帘幕承接真实的叶影。试香桌上的留白让人分别闻两张纸，再把其中一张带走。",
      "One line of type marks the entrance. Translucent fabric catches shadows and a clear counter gives visitors room to compare two strips.",
    ),
    placeImage: eventPhoto("moss"),
    brand: "苔时　MOSS HOUR",
  },
};
