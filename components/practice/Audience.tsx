"use client";

import { type KeyboardEvent, type ReactNode, useState } from "react";
import Link from "../brand/BrandLink";
import { useWorkEntry } from "@/hooks/useFeatured";
import { fieldCards, measures, practiceRows, relay, rewardRules, segments } from "@/data/agentEngagement";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "../brand/Brand";
import { useGallery } from "../brand/Work";
import { Practice } from "./Practice";
import s from "./Coffee.module.css";

const files = "/portfolio/engagement/";
const guide = files + "field-guide.pdf";

const icons = {
  learn: "M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21M5 9Q7 8 9 10M15 10Q17 8 19 9",
  reward: "M4 7V17C4 22 20 22 20 17V7M4 7C4 2 20 2 20 7C20 12 4 12 4 7ZM4 12C4 17 20 17 20 12",
  coffee:
    "M3 9H17V14A6 6 0 0 1 11 20H9A6 6 0 0 1 3 14ZM17 10H19A3 3 0 0 1 19 16H17M8 6Q6 4 8 2M12 6Q10 4 12 2M2 22H20",
  new: "M13 7A4 4 0 1 1 5 7A4 4 0 0 1 13 7ZM2 21V19A6 6 0 0 1 8 13H10Q14 13 16 17M19 5V11M16 8H22",
  ask: "M9 18H7L3 21V8Q3 4 7 4H17Q21 4 21 8V14Q21 18 17 18ZM10 9C10 6 15 6 15 9C15 11 12 10 12 13M12 15V15.1",
  share:
    "M9 10 16 6M9 14 16 18M9 12A3 3 0 1 1 3 12A3 3 0 1 1 9 12M21 5A3 3 0 1 1 15 5A3 3 0 1 1 21 5M21 19A3 3 0 1 1 15 19A3 3 0 1 1 21 19",
  return: "M3 10A9 9 0 1 1 4 16M3 4V10H9M12 7V12L16 14",
  add: "M4 12H20M12 4V20",
};

function Mark({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="26"
      height="26"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

function navigate(event: KeyboardEvent<HTMLElement>) {
  const options = Array.from(event.currentTarget.querySelectorAll("button"));
  const current = options.indexOf(event.target as HTMLButtonElement);
  if (current < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
  let next = current;
  switch (event.key) {
    case "ArrowRight":
    case "ArrowDown":
      next = (current + 1) % options.length;
      break;
    case "ArrowLeft":
    case "ArrowUp":
      next = (current + options.length - 1) % options.length;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = options.length - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  options[next].focus();
  options[next].click();
}

// Stack the alternatives in one grid cell so the controls stay put even when copy wraps.
function Panels({ selected, children }: { selected: number; children: ReactNode[] }) {
  return (
    <div className={s.panels} aria-live="polite" aria-atomic="true">
      {children.map((panel, i) => (
        <div key={i} aria-hidden={selected !== i}>
          {panel}
        </div>
      ))}
    </div>
  );
}

function PlatformWork() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  const { suffix } = useWorkEntry();
  const lines = cn
    ? [
        "为 500 多名前线同事搭建线上学习体系。",
        "除日常积分外，分享业务经验可获额外奖励。",
        "自研小程序，支持前线兑换与后台核销。",
      ]
    : [
        "Learning and support for over 500 frontline colleagues.",
        "Daily points and extra rewards for sharing field experience.",
        "A mini program I built for redemption and verification.",
      ];
  return (
    <section id="points" className={s.chapter}>
      <div className={s.heading}>
        <h2>{cn ? "项目实践" : "In practice"}</h2>
        <Link href={"/projects/platform" + suffix + "#rewards"}>
          {cn ? "网络运营平台" : "Operations platform"} <Arrow size={16} angle={-45} />
        </Link>
      </div>
      <div className={s.work}>
        {practiceRows.map((row, i) => {
          const { name, items } = row[l];
          return (
            <article id={i === 2 ? "coffee" : undefined} key={row.en.name}>
              <details>
                <summary>
                  <Mark name={i === 0 ? "learn" : i === 1 ? "reward" : "coffee"} />
                  <span>{name}</span>
                  <span>{lines[i]}</span>
                  <Mark name="add" />
                </summary>
                <div className={s.workBody}>
                  {items.map(([title, text]) => (
                    <p key={title}>
                      <b>{title}</b>
                      {text}
                    </p>
                  ))}
                </div>
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}

// One connector per audience. The lines are categorical and never encode headcounts.
function Branches({ selected }: { selected: number }) {
  return (
    <div className={s.branches} aria-hidden="true">
      {[false, true].map((vertical) => (
        <svg key={String(vertical)} viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
          {segments.map((item, i) => {
            const p = 12.5 + i * 25;
            return (
              <path
                key={item.en[0]}
                data-active={selected === i}
                vectorEffect="non-scaling-stroke"
                d={vertical ? `M${p} 0 C${p} 62 50 38 50 100` : `M0 ${p} C49 ${p} 51 50 100 50`}
              />
            );
          })}
        </svg>
      ))}
    </div>
  );
}

function Participation() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  const [active, select] = useState(0);
  const groupIcons = ["new", "ask", "share", "return"] as const;
  const labels = cn ? ["未参与", "已提问", "已分享", "暂离"] : ["New", "Asked", "Shared", "Away"];
  return (
    <section id="segments" className={s.chapter}>
      <div className={s.heading}>
        <h2>{cn ? "用户分层" : "Participation groups"}</h2>
        <p>{cn ? "选择参与状态，查看邀请方式。" : "Choose a group to see the invitation."}</p>
      </div>
      <div className={s.tree}>
        <ul onKeyDown={navigate} aria-label={cn ? "参与状态" : "Participation"}>
          {segments.map((item, i) => (
            <li key={item.en[0]}>
              <button
                type="button"
                aria-controls="outreach"
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                <Mark name={groupIcons[i]} />
                <span>{labels[i]}</span>
                <span>{item[l][2]}</span>
              </button>
            </li>
          ))}
        </ul>
        <Branches selected={active} />
        <div className={s.response} id="outreach">
          <Panels selected={active}>
            {segments.map((item) => {
              const [, trigger, action, how, signal] = item[l];
              return (
                <div key={action}>
                  <small>{trigger}</small>
                  <h3>{action}</h3>
                  <p>{how}</p>
                  <div className={s.target}>
                    <span>{cn ? "目标" : "Goal"}</span>
                    <Arrow size={18} />
                    {signal}
                  </div>
                </div>
              );
            })}
          </Panels>
        </div>
      </div>
      <p className={s.note}>
        {cn
          ? "首期公开征集，之后每人每期最多收到一次定向邀请。连续两期未参与才回访。"
          : "Start with an open call. Send at most one personal invitation per round and wait for two missed rounds before reaching out again."}
      </p>
    </section>
  );
}

function WeeklyFlow() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  const [step, setStep] = useState(0);
  const labels = cn ? ["征集", "回应", "试用", "归档"] : ["Ask", "Reply", "Try", "File"];
  const sheets = relay.map((day, i) => {
    const card = fieldCards[i];
    return {
      src: files + (card?.file ?? "worksheet") + ".jpg",
      title: card?.[l][0] ?? (cn ? "复盘表" : "Worksheet"),
      meta: day[l][0],
      body: card?.[l][1] ?? day[l][1],
    };
  });
  const gallery = useGallery(sheets, setStep);
  const sheet = sheets[step];
  return (
    <section id="relay" className={s.chapter}>
      <div className={s.heading}>
        <h2>{cn ? "一周运营流程" : "A week of peer learning"}</h2>
        <a download href={files + "discussion-cards.pdf"}>
          {cn ? "三张话题卡" : "Cards · 中文"}　PDF <Arrow angle={90} size={16} />
        </a>
      </div>
      <div className={s.flow}>
        <ol onKeyDown={navigate} aria-label={cn ? "选择活动阶段" : "Choose a stage"}>
          {relay.map((item, i) => (
            <li key={item.en[0]} data-done={i < step}>
              <button
                type="button"
                aria-pressed={step === i}
                onClick={() => setStep(i)}
                aria-controls="stage"
              >
                <span>{item[l][0]}</span>
                <span>{labels[i]}</span>
              </button>
            </li>
          ))}
        </ol>
        <div id="stage" className={s.stage}>
          <div className={s.script}>
            <Panels selected={step}>
              {relay.map((item, i) => {
                const [, title, place, body] = item[l];
                return (
                  <div key={title}>
                    <small>{place}</small>
                    <h3>{title}</h3>
                    <p>{body}</p>
                    {!cn && fieldCards[i] && <blockquote>{sheets[i].body}</blockquote>}
                  </div>
                );
              })}
            </Panels>
            <div className={s.controls}>
              <button
                type="button"
                disabled={step === 0}
                aria-label={cn ? "上一步" : "Previous stage"}
                onClick={() => setStep(step - 1)}
              >
                <Arrow angle={180} />
              </button>
              <button
                type="button"
                disabled={step === relay.length - 1}
                aria-label={cn ? "下一步" : "Next stage"}
                onClick={() => setStep(step + 1)}
              >
                <Arrow />
              </button>
              <a download href={sheet.src}>
                {sheet.title}　JPG <Arrow size={15} angle={90} />
              </a>
            </div>
          </div>
          <button
            type="button"
            className={s.deck}
            onClick={() => gallery.open(step)}
            aria-haspopup="dialog"
            aria-label={(cn ? "放大查看 · " : "Enlarge · ") + sheet.title}
          >
            {sheets.map((item, i) => (
              <img key={item.src} data-current={i === step} src={item.src} loading="lazy" alt="" />
            ))}
            <span aria-hidden="true">
              <Mark name="add" />
            </span>
          </button>
          {gallery.viewer}
        </div>
      </div>
      <details id="incentives" className={s.rules}>
        <summary>
          <span>{cn ? "额外奖励" : "Bonus points"}</span>
          <span>
            {cn
              ? "可复用的做法或试用反馈，每人每期最多奖励一次。"
              : "One bonus per person per round for a reusable tip or a peer trial."}
          </span>
          <Mark name="add" />
        </summary>
        <div>
          {rewardRules.map((item) => (
            <p key={item.en[0]}>
              <b>{item[l][0]}</b>
              {item[l][1]}
            </p>
          ))}
        </div>
      </details>
    </section>
  );
}

const ratios = [
  {
    cn: ["受邀后首次参与的人数", "本期受邀且此前未参与的人数"],
    en: ["First-time respondents", "Invited non-participants"],
  },
  {
    cn: ["7 天内获试用反馈的做法数", "同批满 7 天的做法总数"],
    en: ["Methods tried by peers in 7 days", "Methods observed for 7 days"],
  },
  {
    cn: ["本期与下期都参与的人数", "本期参与且下期仍有资格的人数"],
    en: ["Active in both rounds", "Active now and eligible next round"],
  },
  {
    cn: ["7 天内核销的有效兑换笔数", "同批满 7 天的有效兑换笔数"],
    en: ["Rewards collected in 7 days", "Valid redemptions aged 7 days"],
  },
];

function Review() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  const [index, setIndex] = useState(1);
  const metric = measures[index][l][2];
  return (
    <section id="review" className={s.chapter}>
      <div className={s.heading}>
        <h2>{cn ? "数据复盘" : "Measuring participation"}</h2>
        <p>{cn ? "选择指标，查看计算方法和下一步。" : "Choose a measure to see how to act on it."}</p>
      </div>
      <div className={s.review}>
        <div
          role="group"
          aria-label={cn ? "复盘指标" : "Measures"}
          className={s.metrics}
          onKeyDown={navigate}
        >
          {measures.map((item, i) => (
            <button
              key={item.en[1]}
              type="button"
              aria-pressed={i === index}
              aria-controls="metric"
              onClick={() => setIndex(i)}
            >
              {item[l][1]}
              <Arrow size={19} />
            </button>
          ))}
        </div>
        <div id="metric" className={s.calculation}>
          <Panels selected={index}>
            {measures.map((item, i) => {
              const [goal, name, , action] = item[l];
              const [top, bottom] = ratios[i][l];
              return (
                <div key={name}>
                  <small>
                    {goal}　/　{name}
                  </small>
                  <div className={s.formula}>
                    <div>
                      <span>{top}</span>
                      <span className={s.divided}>{cn ? "除以" : "divided by"}</span>
                      <span>{bottom}</span>
                    </div>
                    <span>× 100%</span>
                  </div>
                  <p>
                    <b>{cn ? "下一步" : "Next step"}</b>
                    {action}
                  </p>
                </div>
              );
            })}
          </Panels>
          <details key={index}>
            <summary>
              {cn ? "统计口径" : "Counting rules"}
              <Mark name="add" />
            </summary>
            <p>
              {metric} {cn ? "分母为零时暂不计算。" : "Leave the result blank if the denominator is zero."}
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}

export function Audience() {
  const cn = useLanguage().language === "cn";
  return (
    <Practice
      id="user-operations"
      title={cn ? "一线经验分享与激励" : "Frontline engagement"}
      intro={
        cn
          ? "作为网络运营部主管，我为前线 Agent 搭建学习和积分体系，用额外奖励鼓励同事分享业务经验。"
          : "As Network Operations Lead, I built learning and rewards systems to encourage agents to share field experience."
      }
    >
      <div className={s.case}>
        <section className={s.cover}>
          <figure>
            <img
              src="/portfolio/mvp-coffee.webp"
              data-art="/portfolio/mvp-coffee.webp"
              alt={cn ? "同事递出一杯 MVP Coffee" : "A colleague handing over an MVP Coffee"}
              fetchPriority="high"
            />
            <figcaption>{cn ? "AI 场景示意" : "AI illustration"}</figcaption>
          </figure>
          <div>
            <small>{cn ? "网络运营平台　／　MVP Coffee" : "Operations platform　/　MVP Coffee"}</small>
            <h2>
              {cn ? (
                <>
                  把一线经验，
                  <br />
                  递给下一位同事。
                </>
              ) : (
                <>
                  Pass field knowledge
                  <br />
                  to the next colleague.
                </>
              )}
            </h2>
          </div>
        </section>
        <nav className={s.index} aria-label={cn ? "案例目录" : "Case sections"}>
          {[
            ["points", "项目实践", "Practice"],
            ["segments", "用户分层", "Groups"],
            ["relay", "运营流程", "Workflow"],
            ["review", "数据复盘", "Review"],
          ].map(([id, zh, en]) => (
            <a key={id} href={"#" + id}>
              {cn ? zh : en}
              <Arrow size={16} angle={90} />
            </a>
          ))}
        </nav>
        <PlatformWork />
        <section id="discussion" className={s.discussion}>
          <header className={s.invite}>
            <div>
              <small>{cn ? "延展方案　／　每周经验分享" : "Next initiative　/　Weekly exchange"}</small>
              <h2>{cn ? "换个问法" : "A better question"}</h2>
              <p>
                {cn
                  ? "一人提问，一人分享，一人试用。"
                  : "One agent asks, a colleague answers, another tries it."}
              </p>
            </div>
            <blockquote>
              <svg viewBox="0 0 284 142" fill="currentColor" aria-hidden="true">
                <path d="M126 2C60 6 6 45 6 99a40 40 0 1 0 49-39c11-21 37-36 71-42z" />
                <path d="M158 140c66-4 120-43 120-97a40 40 0 1 0-49 39c-11 21-37 36-71 42z" />
                <path d="M85 129C93 91 150 43 199 13" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              <p>{fieldCards[0][cn ? "cn" : "en"][1]}</p>
              <footer>{cn ? "听到这句话，你会怎么接？" : "How would you reply?"}</footer>
            </blockquote>
          </header>
          <Participation />
          <WeeklyFlow />
          <Review />
        </section>
        <a href={guide} download className={s.download}>
          <h2>{cn ? "前线团队运营手册" : "Field engagement guide"}</h2>
          <span>
            {cn ? "8 页中文 PDF" : "8 pages · Chinese PDF"} <Arrow angle={90} />
          </span>
        </a>
      </div>
    </Practice>
  );
}
