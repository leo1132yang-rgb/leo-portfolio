type DetailSection = {
  title: string;
  paragraphs: string[];
};

type VideoProject = {
  slug: string;
  duration: number;
  title: string;
  projectName: string;
  type: string;
  role: string;
  summary: string;
  cover: string;
  video: string;
  sections: DetailSection[];
};

const projects: VideoProject[] = [
  {
    duration: 133,
    title: "鸾凤和鸣系列短片",
    projectName: "吾往国风首饰",
    type: "品牌剧情短片",
    role: "影片策划 / 剧本 / 拍摄创作",
    summary: "一次独处，一场合奏。遗落在古时的凤簪，在今天的摄影棚里重新回到她的发间。",
    cover: "/portfolio/work/luanfeng.webp",
    slug: "luanfeng",
    video: "/portfolio/strategy/luanfeng/luanfeng.mp4",
    sections: [
      {title: "剧本与拍摄", paragraphs: [
        "我为吾往「鸾凤和鸣」系列策划这支短片，撰写剧本并参与拍摄创作。剧本从独自读书的女性写起，让她走入书中，与亭中的人相遇。",
        "先让观众记住她转身时的流苏，再把视线留在落下的簪上。摄影棚里，一只手把簪子重新戴好。她的回眸，回应了先前的合奏。",
      ]},
      {title:"第二稿 · 创作说明节选",paragraphs:["「通过鸾凤和鸣的首饰（尤其是发簪）来串联整个故事的主要脉络。」","「每次首饰特写出现的地方其实也都是女主情感的外放，也更能让观者无形的对首饰有记忆点。」"]},
    ],
  },
  {
    duration: 270,
    title: "AIA 团队宣传片",
    projectName: "AIA 公司宣传片",
    type: "企业宣传片 / Commercial Video",
    role: "策划 / 拍摄 / 剪辑 / 视觉包装 / 内容整理",
    summary: "以温度感与长期主义重塑团队品牌形象，从策划、拍摄到视觉包装完成一次从 0 到 1 的全流程制作。",
    cover: "/projects/videos/covers/01_commercial_company_promo_cover.png",
    slug: "aia",
    video: "/projects/videos/files/01_commercial_company_promo.mp4",
    sections: [
      {
        title: "项目背景",
        paragraphs: [
          "在保险行业竞争日益激烈的背景下，传统的“推销员”形象已难以获得年轻高净值客户的认同。团队需要一支既能展示专业素养，也能传递温度感与长期主义价值观的视觉内容，用于年度答谢会及招募宣讲会。",
          "本项目是我个人从 0 到 1 完成全流程闭环的实践。面对预算限制与复杂协作，我以制作人的视角介入策划、统筹、拍摄与后期。",
        ],
      },
      {
        title: "核心挑战与解决",
        paragraphs: [
          "策划与脚本：针对参与者时间碎片化、镜头恐惧感强的特点，减少复杂台词，设计“动作流”与“状态感”的脚本结构，以场景叙事代替生硬口播。",
          "统筹与协调：团队规模超过 500 人、时间难以统一。我制定精确到每五分钟的拍摄计划，并通过一对一沟通前置流程，在 8 小时内完成全部外景与棚拍转场。",
          "服化道与场控：在前期方案中嵌入配色与着装规范，并在现场推动统一执行，保证成片具备金融从业者应有的秩序感与专业度。",
        ],
      },
      {
        title: "成果与意义",
        paragraphs: [
          "成片持续作为团队品牌宣传视频使用，并被多个同行作为制作参考。项目也验证了零预算条件下，通过清晰策划与强执行仍能建立完整的品牌影像表达。",
        ],
      },
    ],
  },
  {
    duration: 782,
    title: "丝路汉风拂岭南",
    projectName: "珠宝品牌 × 深圳博物馆《丝路汉风拂岭南》",
    type: "品牌活动传播 / Commercial Video",
    role: "编剧 / 文学策划",
    summary: "以冬至为叙事锚点，将文物、空间动线与品牌价值连接成沉浸式传播体验。",
    cover: "/projects/videos/covers/02_commercial_shenzhen_event_promo_cover.png",
    slug: "silk-road",
    video: "/projects/videos/files/02_commercial_shenzhen_event_promo.mp4",
    sections: [
      {
        title: "项目背景",
        paragraphs: [
          "深圳博物馆联合品牌方推出“丝路汉风拂岭南”大型夜场活动，以沉浸式舞台剧串联整座博物馆的夜间动线，让“丝路留金”“典册耀中华”“传承之道”三大展览从被观看的对象转变为叙事容器。",
        ],
      },
      {
        title: "叙事设计",
        paragraphs: [
          "我以冬至为叙事锚点，选取丝路商人、岭南原住民与守藏史官三个身份视角，将展品转化为角色手中的道具与信物，并以“围炉守岁”的核心动作表达守护、团圆与长期陪伴。",
          "剧本同时包含面向演员的文学本，以及精确标注时间、展柜与观众转场节点的动线本，使散点式叙事与真实展厅的参观逻辑相互咬合。",
        ],
      },
      {
        title: "协作与成果",
        paragraphs: [
          "项目需要同时平衡博物馆学术顾问、品牌市场部与导演组的诉求。我建立“文物—台词—品牌关键词”对照关系，以角色情感替代品牌口播。",
          "活动当晚吸引大量汉服爱好者与市民参与，沉浸式剧场环节场场满员。这也是我首次在国家级博物馆内完成编剧与空间动线规划的双重角色实践。",
        ],
      },
    ],
  },
  {
    duration: 181,
    title: "翟冠复原纪录片",
    projectName: "吾往明代命妇翟冠复原纪录片",
    type: "品牌纪录片 / Commercial Video",
    role: "策划 / 剧本 / 粗剪",
    summary: "记录明代命妇翟冠从学术考据到复原成品的过程，以影像呈现传统工艺与文化传承。",
    cover: "/projects/videos/covers/03_commercial_kingdom_crown_promo_cover.png",
    slug: "zhai-crown",
    video: "/projects/videos/files/03_commercial_kingdom_crown_promo.mp4",
    sections: [
      {
        title: "项目描述",
        paragraphs: [
          "2026 年 1 月，中国国家博物馆“岐阳世泽”展览正式开展。依据《临淮侯夫人史氏像》复原的明代命妇翟冠，由多位老师担任学术指导，吾往承制复原。本片记录冠饰从考据到成品的完整过程。",
        ],
      },
      {
        title: "主要工作",
        paragraphs: [
          "策划视频整体结构与叙事节奏，确定“考据—工艺—入展”三段式框架。",
          "撰写解说词与字幕文案，将雕蜡、点翠、手工绣、钉珠等工艺转化为易理解的叙事语言。",
          "完成第一遍粗剪，确定全片镜头选择、情绪基调与剪辑节奏，为后续精剪建立基础。",
        ],
      },
    ],
  },
];

const englishProjects: Record<string, Omit<VideoProject, "slug" | "cover" | "video" | "duration">> = {
  "鸾凤和鸣系列短片": {
    title: "Luan Feng He Ming",
    projectName: "Wuwang Jewellery",
    type: "Narrative brand film",
    role: "Planning / Script / Filming",
    summary: "A reader steps into a duet. A hairpin left behind in another time reappears in a present-day studio.",
    sections: [{title:"Writing and filming",paragraphs:["I developed the concept, wrote the script and worked on the shoot. The reader steps into the world of her book and meets a musician in a pavilion.","The moving tassel, the hairpin left behind and a hand returning it to her hair carry the emotion across the two settings."]}],
  },
  "AIA 团队宣传片": {
    title: "AIA team film",
    projectName: "AIA Corporate Promotional Video",
    type: "Corporate Promotional Video / Commercial Video",
    role: "Planning / Filming / Editing / Visual Packaging / Content",
    summary:
      "A complete production built from strategy to visual delivery, reshaping the team's image through warmth and long-term value.",
    sections: [
      {
        title: "Background",
        paragraphs: [
          "As traditional sales imagery became less persuasive to younger high-value audiences, the team needed a film that could communicate professionalism, warmth and long-term value for annual events and recruitment presentations.",
          "This was an end-to-end production completed under budget and coordination constraints, with my role spanning planning, scheduling, filming and post-production.",
        ],
      },
      {
        title: "Challenges & Solutions",
        paragraphs: [
          "Planning and script: I replaced complex dialogue with action-led scenes to reduce camera anxiety and communicate through real working states.",
          "Coordination: for a team of more than 500 people, I created a five-minute-level schedule and completed exterior and studio scenes within eight hours.",
          "Visual consistency: dress codes, color direction and on-site execution created a professional and coherent financial-service image.",
        ],
      },
      {
        title: "Outcome",
        paragraphs: [
          "The film has continued to serve as a team branding asset and has also been referenced by industry peers.",
        ],
      },
    ],
  },
  丝路汉风拂岭南: {
    title: "Silk Road at the museum",
    projectName: "Jewelry Brand × Shenzhen Museum: Silk Road Story",
    type: "Brand Event Communication / Commercial Video",
    role: "Scriptwriter / Literary Planning",
    summary:
      "A winter-solstice narrative connecting artifacts, spatial movement and brand values into an immersive cultural experience.",
    sections: [
      {
        title: "Background",
        paragraphs: [
          "The night program used an immersive stage performance to connect three museum exhibitions, transforming artifacts from objects to be viewed into containers for storytelling.",
        ],
      },
      {
        title: "Narrative Design",
        paragraphs: [
          "Using the winter solstice as the narrative anchor, I connected three character perspectives with artifacts, reunion and long-term companionship.",
          "The project included both an actor-facing literary script and a route script specifying timing, display cases and audience movement through the real museum space.",
        ],
      },
      {
        title: "Collaboration & Outcome",
        paragraphs: [
          "I balanced academic, brand and production requirements through an artifact-dialogue-brand keyword framework.",
          "The immersive performances reached full attendance and became my first dual practice in scriptwriting and spatial route planning inside a national-level museum.",
        ],
      },
    ],
  },
  翟冠复原纪录片: {
    title: "Restoring the Zhai crown",
    projectName: "Ming Dynasty Noblewoman's Zhai Crown Restoration",
    type: "Brand Documentary / Commercial Video",
    role: "Planning / Script / Rough Cut",
    summary:
      "Documenting the restoration of a Ming dynasty ceremonial crown from academic research to final craftsmanship.",
    sections: [
      {
        title: "Project",
        paragraphs: [
          "Created for the National Museum of China's exhibition, the documentary records the complete restoration process of a Ming dynasty noblewoman's ceremonial crown.",
        ],
      },
      {
        title: "My Work",
        paragraphs: [
          "Structured the film around research, craftsmanship and exhibition entry.",
          "Wrote narration and subtitles that translated wax carving, kingfisher feather art, embroidery and beadwork into accessible visual storytelling.",
          "Completed the first rough cut to establish shot selection, emotional tone and editing rhythm.",
        ],
      },
    ],
  },
};

export const groups = {
  commercial: { cn: "品牌项目", en: "Brand work" },
  concept: { cn: "概念广告", en: "Concept ads" },
  event: { cn: "庆典现场", en: "Celebrations" },
  team: { cn: "团队纪实", en: "Team stories" },
  personal: { cn: "旅行短片", en: "Travel" },
};
export type FilmGroup = keyof typeof groups;
const clips = [
  {
    slug: "annual-dinner",
    video: "/projects/videos/event-highlights/videos/01_event_highlight_annual_meeting.mp4",
    cover: "/projects/videos/event-highlights/covers/01_event_highlight_annual_meeting_cover.png",
    group: "event",
    duration: 117,
    title: {
      cn: "年会晚宴",
      en: "Annual dinner",
    },
    description: {
      cn: "从来宾在签名墙前合影，到聚光灯下的舞台演出。",
      en: "From arrival portraits to the evening performance.",
    },
  },
  {
    slug: "champ-dinner",
    video: "/projects/videos/event-highlights/videos/07_event_highlight_moments.mp4",
    cover: "/projects/videos/event-highlights/covers/07_event_highlight_moments_cover.png",
    group: "event",
    duration: 187,
    title: {
      cn: "丽思卡尔顿晚宴",
      en: "The Ritz-Carlton gala",
    },
    description: {
      cn: "把致辞、颁奖和台下的回应剪在一起。",
      en: "Speeches, awards and reactions from the ballroom.",
    },
  },
  {
    slug: "year-end",
    video: "/projects/videos/event-highlights/videos/02_event_highlight_celebration.mp4",
    cover: "/projects/videos/event-highlights/covers/02_event_highlight_celebration_cover.png",
    group: "event",
    duration: 30,
    title: {
      cn: "跨年回顾",
      en: "Year in review",
    },
    description: {
      cn: "用三十秒串起团队的年末相聚。",
      en: "The end of the year, in thirty seconds.",
    },
  },
  {
    slug: "office-opening",
    video: "/projects/videos/event-highlights/videos/03_event_highlight_outdoor.mp4",
    cover: "/projects/videos/event-highlights/covers/03_event_highlight_outdoor_cover.png",
    group: "event",
    duration: 71,
    title: {
      cn: "开张大吉",
      en: "Grand opening",
    },
    description: {
      cn: "舞狮穿过新办公室，参加开张仪式的同事向镜头聚拢。",
      en: "Lion dancers lead the opening ceremony into the new office.",
    },
  },
  {
    slug: "lunar-new-year",
    video: "/projects/videos/event-highlights/videos/06_event_highlight_ceremony.mp4",
    cover: "/projects/videos/event-highlights/covers/06_event_highlight_ceremony_cover.png",
    group: "event",
    duration: 106,
    title: {
      cn: "新春开工",
      en: "Lunar New Year",
    },
    description: {
      cn: "从台上的新春祝福，切到给醒狮点睛的特写。",
      en: "From New Year wishes on stage to the lion’s eye-dotting ritual.",
    },
  },
  {
    slug: "sports-day",
    video: "/projects/videos/event-highlights/videos/08_event_highlight_team_activity.mp4",
    cover: "/projects/videos/event-highlights/covers/08_event_highlight_team_activity_cover.png",
    group: "team",
    duration: 184,
    title: {
      cn: "户外团建日",
      en: "Team field day",
    },
    description: {
      cn: "不同颜色的队服，把草地上的队伍和台上的合影串起来。",
      en: "Matching shirts trace teams from the field to the stage.",
    },
  },
  {
    slug: "workshop",
    video: "/projects/videos/event-highlights/videos/05_event_highlight_building_scene.mp4",
    cover: "/projects/videos/event-highlights/covers/05_event_highlight_building_scene_cover.png",
    group: "team",
    duration: 104,
    title: {
      cn: "策略会工作坊",
      en: "Strategy workshop",
    },
    description: {
      cn: "跟拍同事围着长桌搭建模型和一起解决问题的过程。",
      en: "A hands-on team challenge unfolds around the workshop table.",
    },
  },
  {
    slug: "team-maldives",
    video: "/projects/videos/event-highlights/videos/04_event_highlight_group_activity.mp4",
    cover: "/projects/videos/event-highlights/covers/04_event_highlight_group_activity_cover.png",
    group: "team",
    duration: 116,
    title: {
      cn: "马尔代夫团队之旅",
      en: "Team trip to the Maldives",
    },
    description: {
      cn: "从集体合影到出海，记录一段和同事一起度过的旅程。",
      en: "From the group portrait to a boat trip, a journey with colleagues.",
    },
  },
  {
    slug: "hong-kong",
    video: "/projects/videos/personal-videos/videos/03_personal_video.mp4",
    cover: "/projects/videos/personal-videos/covers/03_personal_video_cover.png",
    group: "personal",
    duration: 100,
    title: {
      cn: "香港印象",
      en: "Hong Kong impressions",
    },
    description: {
      cn: "庙宇里的光、街头的招牌和夜色中的人群。",
      en: "Temple light, shop signs and evening crowds in Hong Kong.",
    },
  },
  {
    slug: "tung-lung-chau",
    video: "/projects/videos/personal-videos/videos/02_personal_video.mp4",
    cover: "/projects/videos/personal-videos/covers/02_personal_video_cover.png",
    group: "personal",
    duration: 38,
    title: {
      cn: "东龙洲的海岸",
      en: "Tung Lung Chau",
    },
    description: {
      cn: "从空中沿岩岸移动，看海浪在礁石间退去。",
      en: "An aerial passage along the cliffs as the tide recedes.",
    },
  },
  {
    slug: "maldives",
    video: "/projects/videos/personal-videos/videos/01_personal_video.mp4",
    cover: "/projects/videos/personal-videos/covers/01_personal_video_cover.png",
    group: "personal",
    duration: 50,
    title: {
      cn: "我的马尔代夫",
      en: "My Maldives",
    },
    description: {
      cn: "小船、浅滩和海面上的人影，一段私人旅行的片段。",
      en: "A small boat, the shallows and a figure in the water.",
    },
  },
] as const;
type Shot = { time: number; label: string; still: string };
export type Film = VideoProject & {
  group: FilmGroup;
  shots?: Shot[];
};

const concepts = [
  {
    id: "runtian",
    name: "润田",
    cn: "水映青山",
    en: "Mountains in the Water",
    summary: {
      cn: "雾漫过庐山。飞瀑落在青石上，水雾散去，露出一湾湖光。",
      en: "Mist drifts over Mount Lu. A waterfall breaks against stone. As the spray clears, a quiet inlet comes into view.",
    },
    story: {
      cn: "剪到瀑布落在石头上时，我发现石头的轮廓和远处的山脊很像。于是把两道线叠在一起，让山从水雾里显出来。瀑布声比画面晚一点消失，湖面上的光又在瓶肩的水珠里亮了一次。最后，鄱阳湖的天光里浮出那句「润田纯净水，滴滴润心田」。片中庐山、江西湖湾与鄱阳湖的景色来自摄影作品，和实拍水景、三维瓶身合成，地景仅作意象，不代表产品取水地。",
      en: "In the edit, I noticed that the rock under the falls had the same outline as the distant ridge. I lined them up and let the mountains emerge through the spray. The sound of the falls lingers over the still lake. Its last glints of light reappear in the condensation on the bottle. The familiar Runtian line appears against the sky over Poyang Lake. Photographs of Mount Lu, a forested inlet in Jiangxi and Poyang Lake are combined with stock footage and a 3D bottle. The landscapes evoke Jiangxi without identifying the source of the water.",
    },
    cuts: [
      [0, "晨雾", "First light"],
      [3, "庐山云海", "Mount Lu"],
      [6.2, "叶尖", "On a leaf"],
      [8.4, "林间飞瀑", "The falls"],
      [12.334, "飞瀑击石", "Stone & spray"],
      [14.767, "山间湖湾", "The inlet"],
      [20.567, "瓶肩凝露", "Condensation"],
      [24.234, "鄱阳湖暮色", "Poyang Lake"],
    ],
  },
  {
    id: "ambre",
    name: "AMBRE",
    cn: "香水",
    en: "Fragrance",
    summary: {
      cn: "一道光穿过瓶底，掠过黄铜与琥珀，最后停在暮色里。",
      en: "A shaft of light passes through glass and amber, catching the brass before dusk.",
    },
    story: {
      cn: "镜头从水面的倒影升到玻璃切面。瓶盖落下之后，焦点沿着瓶身移到黑金标签上，最后退到能看见整瓶的位置。",
      en: "We open on the reflection in the water. Once the cap settles, the focus travels from the fluted glass to the gold lettering before the camera pulls back.",
    },
    cuts: [
      [0, "折射", "Refraction"],
      [3.5, "落盖", "The cap"],
      [6.7, "瓶身", "Label"],
      [12.75, "余香", "Afterglow"],
    ],
  },
  {
    id: "sector",
    name: "SEKTOR",
    cn: "机械腕表",
    en: "Mechanical watch",
    summary: {
      cn: "从表冠的一道刻纹进入机芯，看一枚腕表在空中拆开、归位。",
      en: "From the ridges of the crown into the movement, the timepiece separates and comes back together in mid-air.",
    },
    story: {
      cn: "焦点从表冠的刻纹移向指针。表圈、表盘与机芯沿同一轴线分开，短暂切入齿轮啮合的微距特写，再回到合拢的整表。",
      en: "Focus shifts from the milled crown to the hands. The bezel, dial and movement separate along one axis, with a brief cut to the gears before the watch comes back together.",
    },
    cuts: [
      [0, "表冠", "Crown"],
      [3, "指针", "Hands"],
      [6, "机芯分解", "Exploded view"],
      [12.5, "整表", "Timepiece"],
    ],
  },
  {
    id: "zippa",
    name: "ZIPPA",
    cn: "柑橘气泡饮",
    en: "Citrus soda",
    summary: {
      cn: "拉环一响，橘子、青柠和红西柚随着鼓点跳进画面。",
      en: "A tab snaps open. Mandarin, lime and pink grapefruit bounce into frame on the beat.",
    },
    story: {
      cn: "拉环弹起，一片橘子迎着镜头飞来。镜头贴着罐身掠过，让水珠里的字样短暂变形，再拉远看三种口味一起入画。",
      en: "A slice of mandarin flies towards us as the tab lifts. We skim the surface of the can, catching the lettering refracted in droplets before the three flavours come together.",
    },
    cuts: [
      [0, "开罐", "Open"],
      [2, "果切", "Citrus"],
      [4, "水珠", "Droplets"],
      [12, "定格", "Finale"],
    ],
  },
] as const;

export function conceptFilms(language: "cn" | "en"): Film[] {
  const cn = language === "cn";
  return concepts.map((item) => {
    const base = "/portfolio/cinema/" + item.id;
    const runtian = item.id === "runtian";
    return {
      slug: item.id,
      title: runtian && !cn ? "Runtian" : item.name,
      duration: runtian ? 30 : 16,
      projectName: item[language],
      group: "concept",
      type: runtian
        ? cn
          ? "品牌习作 · 非委托概念广告"
          : "Independent study · Not commissioned by Runtian"
        : cn
          ? "虚构品牌 · 非委托概念广告"
          : "Fictional brand · Independent concept",
      role: runtian
        ? cn
          ? "实拍素材 · AI 辅助三维动画 · 原创配乐"
          : "Stock footage, AI-assisted 3D animation and original score"
        : cn
          ? "AI 辅助创作 · 三维动画与原创配乐"
          : "AI-assisted 3D animation and original score",
      cover: base + ".webp",
      video: base + ".mp4",
      summary: item.summary[language],
      shots: item.cuts.map(([time, zh, en], i) => ({
        time,
        label: cn ? zh : en,
        still: base + "-" + i + ".webp",
      })),
      sections: [{ title: cn ? "创作手记" : "Production notes", paragraphs: [item.story[language]] }],
    };
  });
}
const chapterLists: Record<string, [number, string, string][]> = {
  luanfeng: [
    [0,"独处","Reading"],
    [22,"入画","Another time"],
    [42,"合奏","Duet"],
    [75,"遗簪","The lost pin"],
    [94,"重逢","Reunion"],
  ],
  "zhai-crown":[
    [0,"画像","Portrait"],
    [32,"雕蜡","Wax carving"],
    [57,"点翠","Feather work"],
    [86,"钉珠","Beadwork"],
    [150.56,"成冠","The crown"],
  ],
  "hong-kong": [
    [0, "街头", "Street life"],
    [20, "扶梯", "Escalators"],
    [41, "渡轮", "Ferry"],
    [62, "夜行", "After dark"],
  ],
  "silk-road": [
    [0, "开场", "Opening"],
    [336, "壁画前", "The mural"],
    [462, "案前独白", "At the desk"],
    [688, "尾声", "Finale"],
  ],
  "champ-dinner": [
    [0, "入场", "Arrivals"],
    [50, "宴会厅", "Ballroom"],
    [140, "舞台", "Dance"],
    [179, "合影", "Portrait"],
  ],
};

export function films(language: "cn" | "en"): Film[] {
  const archive = [
    ...projects.map((item) => ({
      ...item,
      ...(language === "en" ? englishProjects[item.title] : {}),
      group: "commercial" as const,
    })),
    ...clips.map((clip) => ({
      ...clip,
      title: clip.title[language],
      summary: clip.description[language],
      type: "",
      projectName: "",
      role: "",
      sections: [],
    })),
  ].map((film) => ({
    ...film,
    shots: chapterLists[film.slug]?.map(([time, zh, en], i) => ({
      time,
      label: language === "cn" ? zh : en,
      still: film.slug==="zhai-crown" ? "/portfolio/strategy/"+["portrait","carve","crown/laying","pearls","crown"][i]+".jpg" : "/portfolio/chapters/" + film.slug + "-" + i + ".webp",
    })),
    cover: "/portfolio/work/" + film.cover.split("/").pop()!.replace(".png", ".webp"),
  }));
  return [...archive, ...conceptFilms(language)];
}
