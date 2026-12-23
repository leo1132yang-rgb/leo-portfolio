// The platform work is part of Leo's existing role. The remaining material is
// a follow-up campaign design, shared by the website and the printable kit.
export const practiceRows = [
  {
    cn: {
      name: "线上学习与知识库",
      items: [
        [
          "入职引导",
          "我为 500 多名前线同事搭建线上学习体系，把入职课程与日常培训分开。新同事能从第一课开始，熟悉业务后也能回来查漏补缺。",
        ],
        [
          "日常答疑",
          "我把日常支持中反复遇到的问题，连同散落在公告和文件里的答案，整理成同事能在知识库里直接搜到的条目。",
        ],
      ],
    },
    en: {
      name: "Learning and support",
      items: [
        [
          "Onboarding",
          "I built a learning system for over 500 frontline colleagues, separating starter courses from ongoing training so people could find their first lesson and revisit the rest.",
        ],
        [
          "Everyday support",
          "I turned recurring questions and answers scattered across files and notices into searchable knowledge base entries.",
        ],
      ],
    },
  },
  {
    cn: {
      name: "内部积分系统",
      items: [
        [
          "日常积分",
          "我在网络运营平台内单独搭建积分系统。前线 Agent 日常参与平台活动就能积累积分，留着兑换自己想要的奖励。",
        ],
        [
          "额外奖励",
          "我为业务交流单设奖励，鼓励同事分享遇到的难题和试过的办法。即便是一次很小的调整，也可能帮到下一位同事。",
        ],
      ],
    },
    en: {
      name: "Internal incentives",
      items: [
        [
          "Daily points",
          "I built a separate points system inside the operations platform. Agents earn points through regular participation and save them for a reward of their choice.",
        ],
        [
          "Extra rewards",
          "I added a separate incentive for sharing field experience. A small adjustment that helped one colleague could help the next person facing the same problem.",
        ],
      ],
    },
  },
  {
    cn: {
      name: "MVP Coffee",
      items: [
        [
          "前线兑换",
          "我自研了 MVP Coffee 小程序，给前线同事一个直接使用积分的入口。攒下的积分可以换成一杯咖啡。",
        ],
        [
          "后台核销",
          "负责发放的同事也用这套小程序，核对兑换记录，交付后完成核销。每次兑换都有对应的领取记录可查。",
        ],
      ],
    },
    en: {
      name: "MVP Coffee",
      items: [
        [
          "Frontline redemption",
          "I developed MVP Coffee, a mini program where agents can turn their points into an everyday reward like a cup of coffee.",
        ],
        [
          "Staff verification",
          "The colleague handing over the reward can check the redemption and confirm collection in the same mini program.",
        ],
      ],
    },
  },
];

export const segments = [
  {
    cn: [
      "还没参与",
      "从未提交过问题或做法",
      "邀请提问",
      "在新人课程末尾放一个本周问题。只写一句自己接不上的话，也算参与。",
      "第一次提问",
    ],
    en: [
      "New to the activity",
      "No question or tip yet",
      "Invite a question",
      "Close the starter lesson with this week’s prompt. One sentence they found hard to answer is enough.",
      "First question",
    ],
  },
  {
    cn: [
      "已经提问",
      "近两期有参与，尚未分享做法",
      "邀请尝试",
      "在原问题下送回一张同事的回答卡，请提问者试一次，再写下哪儿管用、哪儿不合适。",
      "第一次分享做法",
    ],
    en: [
      "Asked a question",
      "Participated in the last two rounds but has never shared a method",
      "Invite a trial",
      "Reply in the original thread with a colleague’s example. Ask what worked or failed when they tried it.",
      "First method shared",
    ],
  },
  {
    cn: [
      "分享过做法",
      "近两期有参与，曾分享过做法",
      "反馈给作者",
      "把同事试用后的反馈带回给原作者，请对方补充一句使用条件，更新知识库条目。",
      "再次贡献",
    ],
    en: [
      "Shared a method",
      "Recently active and has contributed a method",
      "Return feedback",
      "Send the author a colleague’s trial notes. Ask when the method works and update the knowledge base.",
      "Repeat contribution",
    ],
  },
  {
    cn: [
      "暂时没回来",
      "曾参与，最近两期均未参与",
      "邀请回访",
      "只在出现相关新回答时，发一次原话题的更新。让同事直接回到关心的问题，无回应就不再提醒。",
      "回到原话题回应",
    ],
    en: [
      "Away for two rounds",
      "Previously active, absent in both recent rounds",
      "Invite a return",
      "Send a single update when a relevant answer arrives. Link to the original question and stop if there’s no response.",
      "Reply after a break",
    ],
  },
];

export const relay = [
  {
    cn: [
      "周一",
      "征集一句难接的话",
      "企业微信群",
      "运营同事抛出本周问题，先收困惑。新同事不必写完整案例，删去人名和业务资料再发。",
    ],
    en: [
      "Mon",
      "Ask for one difficult line",
      "WeCom group",
      "The host posts a prompt. A newcomer can contribute a single question, leaving out names and work records.",
    ],
  },
  {
    cn: [
      "周三",
      "把做法整理成卡",
      "话题讨论",
      "邀请有经验的 Agent 给出一句回应和适用情境。运营同事去重、检查隐私，交给作者确认后再发。",
    ],
    en: [
      "Wed",
      "Edit one practical response",
      "Discussion",
      "Ask experienced agents for a reply and when to use it. Remove duplicates and private details, then ask the author to approve the edit.",
    ],
  },
  {
    cn: [
      "周五",
      "请另一位同事试用",
      "原问题回访",
      "请提问者或另一位同事说说试用感受。没有合适机会就先保留问题，不为拿积分催促业务联系。",
    ],
    en: [
      "Fri",
      "Ask a peer to try it",
      "Follow-up",
      "Invite the person who asked, or another colleague, to try the idea. Keep it open if no suitable opportunity arises. Never ask for extra customer contact to earn points.",
    ],
  },
  {
    cn: [
      "次周",
      "反馈给作者和团队",
      "知识库与积分",
      "核对符合条件的贡献，发放额外积分。整理试用反馈和使用边界，随回答一起归档，并把新问题带到下一期。",
    ],
    en: [
      "Next week",
      "Report back to the team",
      "Knowledge base and points",
      "Check contributions and award eligible bonuses. File the reply with feedback and limits, and use open questions for the next round.",
    ],
  },
];

export const fieldCards = [
  {
    file: "ask",
    cn: ["话题征集", "“发份资料给我吧。”", "听到这句话，你通常怎么接？也可以只留下一句让你犯难的话。"],
    en: [
      "Invitation",
      "“Could you send me some information?”",
      "How would you reply? You can also leave a question you’ve struggled to answer.",
    ],
  },
  {
    file: "answer",
    cn: [
      "回应示例",
      "“您最想先了解哪一点？我把那一页标出来。”",
      "对方愿意细聊时，先问清需求。如果对方只想自己看，就发资料，留出时间。",
    ],
    en: [
      "Example reply",
      "“What would you like to look at first? I can mark the page for you.”",
      "Ask if they are open to talking. If they prefer reading on their own, send the information and give them time.",
    ],
  },
  {
    file: "return",
    cn: [
      "同事回访",
      "“换了问法，哪一步有用？”",
      "写下你试过的情境、对方的反应和下次想改的地方。没起作用的经验也值得留下。",
    ],
    en: [
      "Peer follow-up",
      "“What helped when you changed the question?”",
      "Share the situation, the response and what you would change. Something that didn’t work can be equally useful.",
    ],
  },
];

export const rewardRules = [
  {
    cn: [
      "参与和奖励分开记",
      "提问题就计入参与。额外积分留给可复用的做法或独立试用反馈，须讲清情境、动作和适用边界。试过没用也可以入选。",
    ],
    en: [
      "Separate activity from bonuses",
      "A question counts as participation. A bonus requires a reusable method or a peer trial with context, action and limits. An unsuccessful attempt can qualify.",
    ],
  },
  {
    cn: [
      "每人每期最多一次",
      "运营同事按内容去重，说明未通过的原因，允许补充后复核。不按发言次数、点赞数或成交额排名。",
    ],
    en: [
      "One bonus per person per round",
      "Review for duplication, explain declined entries and allow a revision. Don’t rank colleagues by posts, likes or sales.",
    ],
  },
  {
    cn: [
      "发放后核对领取",
      "前线同事自主选择是否兑换。后台按兑换记录核销，单独处理已兑换但未交付的奖励。尚未兑换的积分继续保留。",
    ],
    en: [
      "Verify collection",
      "Redemption is optional. Staff confirm collection against the redemption record and follow up on outstanding rewards. Unused points remain available.",
    ],
  },
];

export const measures = [
  {
    cn: [
      "第一次参与",
      "首次参与率",
      "本期首次提问、分享或反馈的人数 ÷ 期初尚未参与且本期收到邀请的人数。分子只计受邀者。",
      "如果新人只看不说，先试试让他们只交一句问题，再比较两期的首次参与率。",
    ],
    en: [
      "First step",
      "First participation rate",
      "First-time respondents among invited newcomers divided by all invited newcomers with no prior participation.",
      "If newcomers only read, ask for a one-line question and compare the next two rounds.",
    ],
  },
  {
    cn: [
      "同事用得上吗",
      "做法复用率",
      "本期发布后 7 天内收到另一位同事试用反馈的做法数 ÷ 本期已满 7 天观察期的做法数。同一做法只计一次。",
      "如果投稿多却没人试，先给每条做法补上适用场景，再回到原问题邀请试用。",
    ],
    en: [
      "Peer use",
      "Method reuse rate",
      "Methods tried by a different colleague within seven days of publication divided by published methods with a full seven days of observation. Count each method once.",
      "If submissions outpace trials, add a specific use case and invite a response in the original thread.",
    ],
  },
  {
    cn: [
      "愿意再来吗",
      "次期留存率",
      "本期参与、下期仍有提问、分享或反馈的人数 ÷ 本期参与且下期仍可参与的人数。兑换不计入参与。",
      "如果参与集中在第一次领奖前，下一期先把试用反馈送回作者，观察同一批人是否再次参与。",
    ],
    en: [
      "Return",
      "Next-round retention",
      "People active in both rounds divided by those active this round and still eligible next round. Redemption alone does not count.",
      "If participation ends after the first reward, return peer feedback to the author and follow that same group into the next round.",
    ],
  },
  {
    cn: [
      "奖励是否到手",
      "七日核销率",
      "兑换后 7 天内完成核销的记录数 ÷ 同批已满 7 天且未取消的兑换记录数。每笔有效兑换只计一次。",
      "核销偏低时，先查领取时间、地点和后台待处理记录，区分交付问题与参与意愿。",
    ],
    en: [
      "Fulfilment",
      "Seven-day collection rate",
      "Valid redemptions collected within seven days divided by non-cancelled redemptions in the same cohort with a full seven-day window.",
      "Check pickup details and outstanding handovers before drawing conclusions about motivation.",
    ],
  },
];
