import { useLanguage } from "../LanguageProvider";
import { Arrow } from "./Brand";
import s from "./CaseBrief.module.css";

type Line = [string, string];
type Brief = {
  scope: Line;
  challenge: Line;
  decision: Line;
  reflection: Line;
  links: [string, string, string][];
};

const briefs: Record<string, Brief> = {
  luanfeng: {
    scope: ["系列策略、短片剧本与拍摄", "Strategy, screenplay and shoot"],
    challenge: ["五款首饰共用鸾凤纹样。拍成一支短片，观众离开后还能记住哪一件？", "Five pieces share the phoenix motif. Which would stay with a viewer after the film?"],
    decision: ["我让凤簪先遗落，再回到发间。簪首和珠链各有一次近景，观众能从细节认出它。", "The pin disappears and returns. Close shots of the crest and pearls let the viewer recognise it."],
    reflection: ["我会把重逢的一幕静音重看。单凭一次回头，能不能看懂两段时间里的联系？", "I would review the reunion with the sound off. Does one turn of the head connect the two periods?"],
    links: [["series-film", "剧本与成片", "Script to screen"], ["jewellery", "五款首饰", "Five pieces"], ["press", "宣传物料", "Campaign"]],
  },
  "zhai-crown": {
    scope: ["纪录片策划、剧本与粗剪", "Documentary, script and rough cut"],
    challenge: ["画像只能给出一个角度。观众怎样从一帧静止的画面，看懂立体的冠饰结构？", "The portrait gives only one angle. How can the viewer understand the structure of a three-dimensional crown?"],
    decision: ["我用工序安排段落。蜡样定形、羽色铺开、珠结落定，每一次剪切都跟着工匠的手走。", "Wax takes shape, feathers add colour and pearls are fixed in place. The maker’s hands set the rhythm."],
    reflection: ["把一处珠结从成冠倒推到工序，再回到画像，能更清楚地区分画上可见的细节和复原时的判断。", "Trace a pearl knot back through the making to the portrait to see where visible evidence ends and interpretation begins."],
    links: [["crown-film", "影像导览", "Film"], ["crown-study", "细部图鉴", "Details"], ["crown-archive", "复原档案", "Archive"]],
  },
  "annual-dinner": {
    scope: ["邀请函、现场物料、活动影像", "Invitations, signage and photography"],
    challenge: [
      "邀请函在掌心读，水牌隔着人群看，合影背景还要给人留位置。同一场晚宴，三处画面的阅读距离完全不同。",
      "Guests read the invitation at arm’s length, look for signs across a crowd and stand in front of a backdrop. Each surface needs its own reading distance.",
    ],
    decision: [
      "我保留了黑金主色，按观看距离调整信息顺序和字号。拍摄时跟着流程在台前与席间切换，散场后按演出、人像和合影归档。",
      "I kept black and gold consistent, adjusted type and hierarchy for distance, moved between the stage and tables, then filed the images by performance, portrait and group.",
    ],
    reflection: [
      "再看这组照片，我更愿意把台上的瞬间和台下的回应放在一起。它们能让没到场的同事也看懂，那一刻大家在为什么鼓掌。",
      "I would pair each moment on stage with a response from the tables. A colleague who missed the evening could still see what prompted the applause.",
    ],
    links: [["dinner-print", "视觉物料", "Event materials"], ["dinner-photos", "现场照片", "Photography"], ["dinner-film", "晚宴短片", "Gala film"]],
  },
  platform: {
    scope: ["企业微信工作台、线上课堂、AI 知识库", "WeCom, online courses and AI knowledge base"],
    challenge: [
      "新人想知道先学什么，熟悉业务的同事要快速找回一份资料。按文件归属排列菜单，读者得先知道答案属于哪个部门。",
      "New starters need a first lesson. Experienced colleagues need a specific document. A departmental menu assumes they already know who owns the answer.",
    ],
    decision: [
      "我按岗位配置工作台入口，把入职课与日常培训分开，再把公告和文件里常用的答案整理成可搜索的条目。",
      "I organised the workspace by role, separated onboarding from ongoing learning and turned recurring answers into searchable entries.",
    ],
    reflection: [
      "同一个问题再出现，我会沿着同事的查找顺序走一遍。入口难找就调整位置，搜得到却看不懂就改写答案。",
      "When a question comes back, I retrace the search. If the entry point is hard to spot, I move it. If the answer is hard to follow, I rewrite it.",
    ],
    links: [["modules", "三个核心模块", "Core systems"], ["rewards", "积分与兑换", "Rewards"], ["implementation", "搭建过程", "Implementation"]],
  },
  "user-operations": {
    scope: ["积分规则、奖励兑换、后台核销", "Incentives, redemption and verification"],
    challenge: [
      "一线同事有很多来自客户交流的经验。怎样让一次有用的做法有机会被另一位 Agent 看见？",
      "Some of the most useful knowledge comes from a single client conversation. How can another agent learn from it?",
    ],
    decision: [
      "我把日常参与和分享业务经验分开计分。前线同事可在自研的 MVP Coffee 里兑换，后台同事负责核销。",
      "I separated routine participation from extra rewards for sharing a technique. I built MVP Coffee for frontline redemption and back-office verification.",
    ],
    reflection: [
      "核销能说明奖励有人领取。要判断经验有没有帮上忙，还要追问谁试过、在哪个场景试过。这是后续「换个问法」方案的出发点。",
      "Redemptions show that someone claimed a reward. To understand whether advice helped, I would ask who tried it and where. That led to the proposed weekly exchange.",
    ],
    links: [["points", "已完成的工作", "In practice"], ["discussion", "后续方案", "Proposed follow-up"], ["review", "复盘口径", "Measurement plan"]],
  },
  "integrated-marketing": {
    scope: ["渠道简报、28 天排期、预算测算", "Channel briefs, 28-day plan and budget model"],
    challenge: [
      "视频里看得见手机壳的颜色，手感和开合是否顺畅却很难隔着屏幕判断。内容怎么把兴趣带到一次真实试装？",
      "Colour comes through on a screen. Grip and hinge movement are harder to judge. What would make someone try the case in person?",
    ],
    decision: [
      "我把握持和开合设计成一组可重复的试壳动作。短视频先演示，门店请顾客亲手试，电商页再按同一顺序说明细节。",
      "I designed one handling sequence for video, shop and product page. Watch the grip and fold, try them at the counter, then review them before ordering.",
    ],
    reflection: [
      "试点复盘时，我会先去掉重复订单，再等退款期结束后核算成本。预算和订单门槛均为规划值。",
      "For a pilot I would deduplicate orders and wait for the returns window to close before reviewing costs. Budgets and order thresholds are planning estimates.",
    ],
    links: [["calendar", "上市排期", "Launch plan"], ["investment", "投入测算", "Budget model"], ["review", "订单归因", "Attribution"]],
  },
};

export function CaseBrief({ project, review = false }: { project: string; review?: boolean }) {
  const cn = useLanguage().language === "cn";
  const brief = briefs[project];
  if (!brief) return null;
  const l = cn ? 0 : 1;
  if (review) return (
    <aside className={s.reflection}>
      <h2>{cn ? "项目回看" : "Looking back"}</h2>
      <p>{brief.reflection[l]}</p>
    </aside>
  );
  return (
    <details className={s.brief}>
      <summary>
        <span>{cn ? "项目简报" : "Project brief"}</span>
        <span>{brief.scope[l]}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden>
          <path d="M1 8h14" /><path d="M8 1v14" />
        </svg>
      </summary>
      <div className={s.body}>
        <dl>
          <div><dt>{cn ? "项目背景" : "Context"}</dt><dd>{brief.challenge[l]}</dd></div>
          <div><dt>{cn ? "我的选择" : "My decision"}</dt><dd>{brief.decision[l]}</dd></div>
          <div>
            <dt>{cn ? "查看交付" : "See the work"}</dt>
            <dd>
              <nav aria-label={cn ? "查看交付内容" : "See the work"}>
                {brief.links.map(([id, zh, en]) => (
                  <a href={"#" + id} key={id}>{cn ? zh : en} <Arrow angle={90} size={15} /></a>
                ))}
              </nav>
            </dd>
          </div>
        </dl>
      </div>
    </details>
  );
}
