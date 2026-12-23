import type { StudySlug } from "./eventIndex";
type Copy = { cn: string; en: string };
const text = (cn: string, en: string): Copy => ({ cn, en });
const stop = (x: number, y: number, name: string, en: string, body: string, english: string) => ({
  x,
  y,
  title: text(name, en),
  body: text(body, english),
});
export type Study = {
  intro: Copy;
  accent: string;
  idea: Copy;
  strategy: Copy;
  stops: ReturnType<typeof stop>[];
  archive:
    | { kind: "boards"; pages: number[] }
    | { kind: "kit"; name: Copy; description: Copy; captions: [Copy, Copy, Copy]; palette: string[] };
};

export const studies: Record<StudySlug, Study> = {
  okx: {
    intro: text(
      "把香港夜景里的点阵灯光搬进展厅。沿一条亮绿色的地线，来宾可以从第一次接触 Web3，走到与讲者面对面交流。",
      "Points of light from the Hong Kong skyline move indoors. A lime line leads visitors from a first encounter with Web3 to a conversation with a speaker.",
    ),
    accent: "#b7ef69",
    idea: text("沿着一条光线入场", "Follow the light"),
    strategy: text(
      "在暗场里，蓝色留给要停下来看的内容，亮绿色只用来指路。入口能看见远处的地球大屏，第一次来的观众也能先找到主舞台。",
      "Blue marks places to pause. Lime is reserved for directions. The globe is visible from the door, giving first-time visitors a bearing before they start exploring.",
    ),
    stops: [
      stop(
        300,
        270,
        "品牌展示",
        "Welcome",
        "入口的黑色灯箱把标志举到人群上方。来宾在下方签到，领一张印有五个站点的胸卡。",
        "A backlit sign rises above the queue. The check-in desk below hands out badges printed with the five stops.",
      ),
      stop(
        108,
        212,
        "Web3 教育",
        "Web3 gallery",
        "左转进入小展廊。每块屏幕只讲一个概念，访客可以从任意一块开始，同行者也能各自阅读。",
        "Turn left into a gallery of short explainers. Each screen covers one idea, so friends can start at different points.",
      ),
      stop(
        158,
        89,
        "互动体验",
        "Hands-on studio",
        "把刚才看到的网络节点变成触控桌上的光点。连起两个点，对面的屏幕就会亮起同一条路径。",
        "The network becomes a field of lights on a touch table. Link two points to trace the same path across the wall.",
      ),
      stop(
        410,
        89,
        "主题分享",
        "Main stage",
        "座位面向弧形大屏，通道留在后排。路过的人能停下来听几分钟，也能绕到另一侧继续参观。",
        "Seats face the curved LED screen. An open rear aisle lets people listen briefly or move on without crossing the stage.",
      ),
      stop(
        493,
        229,
        "社群交流",
        "Meet-up",
        "离开舞台，灯光渐暖。把站桌放在离音箱较远的一侧，留出适合小组交谈的距离。",
        "Lighting warms beyond the stage. Standing tables sit away from the speakers, spaced for small conversations.",
      ),
    ],
    // File numbers differ from the sequence printed on the presentation boards.
    archive: { kind: "boards", pages: [1, 5, 6, 3, 2, 4] },
  },
  futu: {
    intro: text(
      "广场上的人，有的只想看一眼，有的已经带着问题来。橙色顶篷把人引到展位前，弧形柜台再把不同需求的来宾分开。",
      "Some passers-by are curious, others arrive with a question. An orange canopy draws both to the pavilion, where a curved counter separates their paths.",
    ),
    accent: "#ff9a54",
    idea: text("给路过的人留一个入口", "An open invitation"),
    strategy: text(
      "把辨识度最高的橙色和牛牛形象放在外沿。咨询留在容易靠近的前台，办理区向内退一步，想旁听分享的人可以直接绕到侧面。",
      "Orange trim and the bull mark the edge of the stand. Questions belong at the front, private conversations further in. Visitors can also walk straight to a talk along the side.",
    ),
    stops: [
      stop(
        82,
        170,
        "品牌展示",
        "Welcome",
        "让牛牛和橙色灯带先出现在视线里。签到处退到标志后方，人群聚在入口时也能看清方向。",
        "The bull and orange light strip are visible first. Check-in sits behind the sign so a queue never hides the entrance.",
      ),
      stop(
        232,
        91,
        "咨询接待",
        "Enquiries",
        "半圆柜台朝向入口。短问题在柜台外侧就能回答，需要详细介绍的来宾再沿内侧往前走。",
        "A semicircular desk faces the entrance. Quick questions stay on the outer edge. A quieter path runs along the inside.",
      ),
      stop(
        451,
        91,
        "开户登记",
        "Registration",
        "座位与屏幕转向展位内侧，避开广场上的视线。等候的来宾可以先从一旁的流程牌了解步骤。",
        "Seats and screens face away from the plaza. A simple process sign lets visitors read ahead while they wait.",
      ),
      stop(
        443,
        262,
        "投资教育",
        "Talks",
        "把短讲安排在展位侧面。最后一排不设围挡，临时停下听一段的人也能自由离开。",
        "Short talks take place along the side. The back row stays open so a passer-by can drop in and leave easily.",
      ),
      stop(
        245,
        262,
        "互动留影",
        "Photo spot",
        "在离场路线上再遇见一次牛牛。拍照的弧形背景呼应入口顶篷，排队的人也不会挤到接待台。",
        "The bull reappears near the exit. A curved backdrop echoes the canopy and keeps the photo queue clear of reception.",
      ),
    ],
    archive: { kind: "boards", pages: [1, 2, 3, 4, 5, 6] },
  },
  slope: {
    intro: text(
      "一班渡轮的间隔，够不够喝懂两杯咖啡？斜坡七号把试饮摊放在海旁，给赶路的人留一段短短的早餐时间。",
      "Can you taste two coffees between ferries? An independent roaster sets up on the waterfront for a brief morning ritual.",
    ),
    accent: "#91b6ff",
    idea: text("两杯之间，等一班船", "Two cups before the ferry"),
    strategy: text(
      "从远处看，斜屋顶指出服务方向。走到檐下，雨篷的蓝白条纹缩成杯上的记号。排队、试饮、取豆各占一段柜台。",
      "The roof slopes along the line of service. Up close, the awning stripes shrink to marks on the cups. Each stretch of counter has a single job.",
    ),
    stops: [
      stop(
        109,
        219,
        "取试饮卡",
        "Pick up a card",
        "从低檐这一端取卡。正面只有两颗蓝点，先不写产地，让人凭第一口的印象选豆。",
        "Pick up a card at the low end of the roof. Two dots stand in for the origins, leaving the first sip free of clues.",
      ),
      stop(
        300,
        171,
        "并排试饮",
        "Taste the pair",
        "一条蓝线是第一杯，两条是第二杯。把两杯放到卡片对应的位置，放下再拿起也认得清。",
        "One blue stripe for the first cup, two for the second. Match each to its spot on the card to keep track between sips.",
      ),
      stop(
        492,
        219,
        "揭晓风味",
        "Reveal the beans",
        "圈出喜欢的那一杯，翻到背面看豆子和烘焙信息。在柜台末端拿一包同款豆子或直接去搭船。",
        "Circle a favourite and turn the card over for the origin and roast. Pick up a bag at the end or head straight to the pier.",
      ),
    ],
    archive: {
      kind: "kit",
      name: text("把雨篷印在杯子上", "The awning, in miniature"),
      description: text(
        "杯身保留蓝白条纹，试饮卡沿用屋顶的斜度。豆袋只放大店名，远一点看，也认得出海边的蓝色小亭。",
        "Stripes identify the cups. The slope on the card comes from the roof. A large wordmark on a blue bag recalls the kiosk from across the pier.",
      ),
      captions: [
        text(
          "双面卡长 150 毫米。先在一颗蓝点上画圈，再翻面看风味。单线是埃塞俄比亚豆，双线是巴西豆。",
          "Circle a dot, then flip the 150 mm card. One stripe marks Ethiopia, two mark Brazil.",
        ),
        text(
          "两杯各倒 30 毫升，同盘递出。杯线朝向来宾，豆袋放在视线之外，给第一口留点悬念。",
          "Two 30 ml pours arrive on one tray. The stripes face the guest and the beans stay out of sight until the reveal.",
        ),
        text(
          "海边离亭子远了，袋上的斜面还能让人想起屋檐。单色丝印的帆布袋和围裙共用同一种蓝。",
          "The tote brings the sloping roof to the pier. Bag and apron share a single blue ink.",
        ),
      ],
      palette: ["#16377A", "#F5E7CE", "#B1B3B0"],
    },
  },
  fold: {
    intro: text(
      "在一间旧印刷厂里，折页九号把一本小志展开成一面墙。沿墙走完一圈，再把眼前的作品折回口袋。",
      "Inside a former print works, a small press unfolds a zine to the size of a wall. Walk its length, then fold the show back into a pocket.",
    ),
    accent: "#ff745a",
    idea: text("走进一本折页", "A book you can walk through"),
    strategy: text(
      "用同一个折角做红色展墙和手风琴册。远看是六张独立海报，靠近后，墙角把每张作品和桌上的小志配成一对。",
      "One fold sets the angle of both the red wall and the accordion book. Seen from afar there are six posters. Up close, each folds towards a matching zine.",
    ),
    stops: [
      stop(
        94,
        119,
        "看海报",
        "Read the wall",
        "先沿穿孔钢板看红黑套印。窗外的光穿过小孔，在墙后投下另一层会随时间移动的网点。",
        "Follow the two-colour posters. Daylight through the perforated steel throws a second, shifting halftone across the floor.",
      ),
      stop(
        305,
        220,
        "翻小志",
        "Browse the press",
        "每组海报下方都摆一本摊开的样书。站在长桌前，就能对照同一张图放大和缩小后的墨色。",
        "An open copy sits beneath each poster. Compare the density of ink on the large print and the small page without leaving the table.",
      ),
      stop(
        506,
        119,
        "折成册",
        "Make a book",
        "在桌尾按压痕一正一反折六页长纸。立在桌上是一面微型展墙，合起就成了口袋书。",
        "Fold the six-panel sheet back and forth along its scores. Stand it up as a miniature wall or close it into a pocket book.",
      ),
    ],
    archive: {
      kind: "kit",
      name: text("同一幅画，三个尺寸", "One print, three scales"),
      description: text(
        "朱红和黑墨叠出第三种深色。圆、阶梯和斜线从大海报移到折页，再变成小志的封面。纸边留白，给翻折时的手指留位置。",
        "Vermilion and black overlap to form a third tone. Circles, steps and slashes travel from poster to accordion to cover. Wide margins leave room for fingers.",
      ),
      captions: [
        text(
          "一张 480 × 200 毫米的长纸分成六面，五条压痕均在图形外。折起来，每一面都是 80 毫米宽。",
          "Five creases divide a 480 × 200 mm sheet into six 80 mm panels without cutting across the prints.",
        ),
        text(
          "按桌上的示范交替山折和谷折。最后一道折痕压好，松开双手，纸张就能像展墙一样立起来。",
          "Alternate mountain and valley folds. Once the last crease sets, the little wall stands on its own.",
        ),
        text(
          "街头招贴把黑色阶梯留在原位，只交换朱红与纸色。两张海报并排挂起，远处也能读出同一个书展。",
          "The stair stays black while red and paper trade places. Hang the pair side by side as a street announcement.",
        ),
      ],
      palette: ["#DF3921", "#201C19", "#F2DAB7"],
    },
  },
  moss: {
    intro: text(
      "苔时把一支植物香拆成三段路。从叶片的清气到木头的余温，香气变化的时间，也成了参观的节奏。",
      "A botanical perfumer breaks one fragrance into three walks. The time it takes a green note to settle into warm wood sets the pace.",
    ),
    accent: "#becf92",
    idea: text("给气味一点时间", "Give scent time to settle"),
    strategy: text(
      "透光纱幕把门外的街景滤掉。三个石台围着树影错开摆放，每次试闻之间，都有一小段可以停下来呼吸的空地。",
      "A gauze curtain filters the view of the street. Three stone plinths are staggered around a tree, with a breathing space between each encounter.",
    ),
    stops: [
      stop(
        101,
        222,
        "初闻青叶",
        "Green leaves",
        "揭开纱帘，从浅碟取一根试香纸。先闻清亮的叶片气息，在纸尾记下第一印象。",
        "Part the veil and pick up a blotter from a shallow dish. Smell the bright leaf note and mark the first impression at the tip.",
      ),
      stop(
        293,
        105,
        "停在苔间",
        "Moss and shade",
        "沿石台绕到树下。把纸条放低，暂停片刻，再闻青叶底下渐渐浮出来的湿润苔香。",
        "Walk under the branches. Lower the strip for a moment, then return to the damp moss emerging underneath the leaves.",
      ),
      stop(
        492,
        222,
        "带走木香",
        "Dry woods",
        "最后一张试香纸留给木质尾调。两张纸条分别收入纸套，离场后再打开，比较留下的气味。",
        "Reserve a second strip for the woody dry-down. Slip both into separate pockets and compare them again on the way home.",
      ),
    ],
    archive: {
      kind: "kit",
      name: text("把余香收进纸套", "A sleeve for the dry-down"),
      description: text(
        "墨绿纸套只印一枝蕨叶。试香纸末端的色块标记次序，留白的一面可以写时间，几小时后再回到同一个气味。",
        "A fern is the only mark on the green sleeve. Coloured tips distinguish the strips. Leave a time on the blank side and revisit the fragrance hours later.",
      ),
      captions: [
        text(
          "把纸套下缘沿虚线向内翻，再沿中线合起。两个浅袋分别装入试纸，握持端以罗马数字和色标区分。",
          "Fold the lower flaps inwards, then close the sleeve. Numerals and colour marks distinguish the two strips.",
        ),
        text(
          "试闻之后，把纸条放低，走到树下等一会儿。给青叶的气息留一点时间，才容易察觉渐渐浮出的苔香。",
          "Lower the blotter in the shade. As the green opening settles, the damp moss becomes easier to notice.",
        ),
        text(
          "邀请函压着一枝浅色蕨叶，和纸套上的深色图案相映。打开信封就能看见预约时段和入场提示。",
          "A pale fern on the invitation mirrors the dark print on the sleeve. The card carries the arrival time and entry notes.",
        ),
      ],
      palette: ["#485335", "#8A5025", "#E2DAC5"],
    },
  },
};
