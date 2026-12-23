import { copy } from "./studio";

export const plans = {
  slope: {
    brief: copy(
      "给早上赶船、想试手冲却不熟悉风味术语的人。用一张能存下来的早餐对照图，帮他在柜台前说出自己的偏好。",
      "For commuters who want to try a pour-over before the ferry but have no tasting vocabulary. Give them a saveable breakfast guide to take to the counter.",
    ),
    week: [
      copy(
        "通勤前发封面二选一。评论置顶「橘子还是多士？」只收集早餐词。",
        "Before the commute, post a breakfast poll. Pin “Orange or toast?” and collect the words readers use.",
      ),
      copy(
        "早上七点发四页笔记。把读者提到的两种早餐写成店员能接的话。",
        "Publish the four slides at seven. Translate two reader suggestions into phrases for the barista.",
      ),
      copy(
        "把评论里最难形容的味道，拍成下一期两杯对照，回到原帖答疑。",
        "Pair two cups around the hardest flavour to describe. Answer the original thread with the new comparison.",
      ),
    ],
    check: copy(
      "首看收藏率（收藏数 ÷ 笔记阅读数）。若读者只在封面投票，收藏率低于最近五篇同类笔记的中位数，下一版把点单对照移到第二页，只改页序。",
      "Track saves divided by reads. If votes are high but saves trail the median of five comparable posts, move the ordering guide to slide two and leave the copy intact.",
    ),
  },
  wujian: {
    brief: copy(
      "面向收到茶礼却很少写信的人。让拆盒时的一张空白卡，成为一封只需写一句话的回信。",
      "For people who receive tea but rarely write letters. Make the blank card in the box an invitation to reply in one sentence.",
    ),
    week: [
      copy(
        "在随盒卡片上印一句未完的话和专栏入口，扫码打开当期茶信。",
        "Print an unfinished sentence and a link to this edition on the insert.",
      ),
      copy(
        "公众号晚间推送全文。末段留一个能在聊天框里答的问题，回复关键词「茶信」收件。",
        "Send the full letter in the evening. End with a question readers can answer by messaging “Tea letter”.",
      ),
      copy(
        "逐封回信，单独征得刊登同意。下期只摘录获准的句子，去掉姓名和地点。",
        "Reply individually and request permission separately. Publish only approved lines, removing names and locations.",
      ),
    ],
    check: copy(
      "记录七天内有效回信人数 ÷ 图文阅读人数，重复回复只计一次。若读者只发关键词就停下，下期把结尾改成可直接填空的一句话。",
      "Measure unique substantive replies per unique reader over seven days. If replies stop at the keyword, end the next edition with a line readers can complete.",
    ),
  },
  moss: {
    brief: copy(
      "给试香后很难立刻决定的人。用「明早再闻一次」取代当场做选择的压力，邀请读者隔天回来描述变化。",
      "For visitors who feel rushed at a perfume counter. Invite them to smell the strip again tomorrow and report one change.",
    ),
    week: [
      copy(
        "傍晚发布 16 秒短片。在置顶评论留问句「明早翻开它，先闻到什么？」",
        "Post the 16-second piece at dusk and pin a question about the first note readers notice tomorrow.",
      ),
      copy(
        "早上发试香卡细节图，邀请读者用两个不同的词记下昨晚和今早。",
        "Post a close-up of the strip in the morning. Ask for two words, one for last night and one for today.",
      ),
      copy(
        "归纳获得许可的气味词，剪一条木香与叶香的对照版，保留相同结尾。",
        "Use approved descriptions in a wood-versus-leaf cut, retaining the same ending.",
      ),
    ],
    check: copy(
      "先看第 4 秒留存（看到第 4 秒的人次 ÷ 起播人次），再看隔日留言。若第一镜流失集中，下一版用试香动作开头，保留后 12 秒做对照。",
      "Check four-second retention against starts, then next-day comments. If viewers leave in the opening shot, open with the sampling gesture and keep the final twelve seconds unchanged.",
    ),
  },
};

export const coffee = [
  [
    "pack",
    copy("七点的海旁，\n先喝哪一杯？", "At seven,\nwhich cup first?"),
    copy("先想想今天想吃的早餐。", "Think about breakfast first."),
  ],
  [
    "",
    copy("剥开一只橘子", "Peel an orange"),
    copy("喜欢那一点酸，就试试明亮、带果香的浅烘。", "Like the tang? Ask for a bright, fruity light roast."),
  ],
  [
    "visit",
    copy("多士再烤深一点", "Toast it darker"),
    copy("惦记焦香，就问问有没有坚果或可可调的豆子。", "For a toasty cup, ask about nuts and cocoa."),
  ],
  [
    "kit",
    copy("轮到你来点单", "Your turn to order"),
    copy("清爽一点，像橘子。\n厚实一点，像烤多士。", "Bright like an orange.\nRich like toasted bread."),
  ],
] as const;

export const letter = [
  copy(
    "有一回，朋友寄来一盒茶。茶叶喝完了，夹在盒底的纸条还在。",
    "Once a friend sent a box of tea. The leaves are gone, but I still have the slip of paper tucked underneath.",
  ),
  copy("上面写着，水烧开了，先去把窗户推开。", "It says, “When the kettle boils, go open the window first.”"),
  copy(
    "我住的地方，窗户开出去是一面墙。两栋楼之间挤着几台空调外机，偶尔有一只麻雀落在对面的水管上。那天我照着做了。回到桌边，壶嘴上那一小缕白气已经矮下去，刚好够我看清杯底。",
    "My window looks out on a wall. Air conditioners crowd the gap between buildings. Sometimes a sparrow lands on the drainpipe opposite. That day I did as I was told. By the time I returned, the plume from the spout had shortened enough to let me see the bottom of my cup.",
  ),
  copy(
    "后来换了住处，窗户朝着树。每次烧水，我还是会离开厨房一趟。那句话早就背得下来，搬家时却舍不得扔。我把它放进新茶罐，和一只小小的量勺待在一起。",
    "I moved. The new window faces a tree. Whenever the kettle boils, I still leave the kitchen for a moment. I know the sentence by heart, yet I packed it when I moved. It lives in a new tin, next to a little measuring spoon.",
  ),
  copy(
    "今天装这盒茶时，我也在盒底留了一张纸。翻过来，背面是空的。你可以写一件很小的事，小到对方等一壶水的工夫就能做完。",
    "Today I put a card at the bottom of this box. Turn it over. There is room for something small, something a friend could do while waiting for the kettle.",
  ),
  copy("如果一时想不到，就从这里开始。", "If you need a first line, borrow mine."),
  copy("下次水开的时候，记得＿＿＿＿。", "Next time the kettle boils, remember to ______."),
];

export const storyboard = [
  [
    "",
    copy("日落前，在树下。", "Under the trees before dusk."),
    copy("中景缓推，沿阴影找到试香桌。", "Ease through the shadows toward the counter."),
    copy("风声，远处两步脚音", "Wind, two distant steps"),
  ],
  [
    "visit",
    copy("第一口，像刚折下的叶子。", "A freshly broken leaf."),
    copy("切近景，纸条在鼻尖前停一拍。", "Cut close. Pause the strip just below the nose."),
    copy("一次很轻的吸气", "A quiet breath"),
  ],
  [
    "pack",
    copy("这一页，先折在这里。", "Mark the page here."),
    copy(
      "俯拍纸套。用纸边擦过画面切到黑场。",
      "Look down at the sleeve. Wipe to black along the paper edge.",
    ),
    copy("翻页声先入，留半秒静音", "Page turn, then half a second of silence"),
  ],
  [
    "kit",
    copy("隔了一夜，还闻得到什么？", "What stays overnight?"),
    copy("次晨侧光，焦点从纸条移到瓶签，定格。", "Morning sidelight. Rack from strip to bottle label. Hold."),
    copy("窗外鸟鸣，余音自然收住", "Birdsong trails away"),
  ],
] as const;
