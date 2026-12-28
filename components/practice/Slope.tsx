"use client";
import { ChapterNav } from "@/components/brand/ChapterNav";

import { useState } from "react";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "../brand/Brand";
import { Section, WorkPage } from "../brand/Work";
import { Related } from "../studio/Studio";
import { Choices, Journal } from "./Practice";
import s from "./Practice.module.css";

const phases = [
  {
    days: "01 — 14",
    image: "slope-pack",
    cn: [
      "预热",
      "先问早餐，再谈咖啡",
      "内容编辑　/　小红书图文",
      "「出门前，你拿的是橘子还是多士？」用投票收集大家熟悉的味道，第二篇笔记配一张可以存到手机里的点单对照图，末页标出试饮时段和路线。",
      "每个入口配不同的试饮卡编号。到亭核销时只记来源，区分收藏笔记的人与真正走到现场的人。",
    ],
    en: [
      "Tease",
      "Start at breakfast",
      "Editor / RedNote carousel",
      "Orange or toast on your way out? Use a poll to gather familiar tastes. Follow it with a saveable order guide ending with directions and tasting hours.",
      "Give each channel a distinct tasting code. Count redemptions by source at the kiosk, separately from saves online.",
    ],
  },
  {
    days: "15 — 30",
    image: "slope",
    cn: [
      "开业",
      "让等船的几分钟刚好够用",
      "现场团队　/　海港试饮亭",
      "远处的海报只报开档时间。到了柜台，咖啡师把两杯各 30 毫升的咖啡并排递出。选完再翻卡，一道线是埃塞俄比亚，两道线是巴西。",
      "按半小时记录领卡、完成试饮与首次购买人数。排队过长时，把揭晓和售卖移到侧台，留出直接离场的路。",
    ],
    en: [
      "Launch",
      "Make the ferry wait count",
      "Field team / Harbour kiosk",
      "The approach poster shows opening time. At the counter the barista pours two 30 ml tastes. Turn over the card after choosing. One stripe means Ethiopia, two mean Brazil.",
      "Count cards, completed tastings and first purchases in half-hour slots. If queues build, move the reveal and checkout to the side.",
    ],
  },
  {
    days: "31 — 60",
    image: "slope-kit",
    cn: [
      "回访",
      "留下下次点单的暗号",
      "门店与编辑　/　杯套、柜台、社交内容",
      "给首次购买的客人一张带编号的风味卡。不必记住豆名，下次带卡说「一条线」就能找到同款。每周把最常见的点单疑问拍成一条短片。",
      "回收卡号只计一次。按首购周分组，追踪 30 天内持卡再次购买的人数，未满 30 天的组单列。",
    ],
    en: [
      "Return",
      "A shortcut for next time",
      "Store & editor / Cards and short films",
      "Give buyers a numbered flavour card. Bring it back and say “one stripe” to order the same bean. Answer the most common counter question in a weekly short.",
      "Count one return per card. Group buyers by first purchase week and report 30-day returns only for fully observed cohorts.",
    ],
  },
  {
    days: "61 — 90",
    image: "slope-visit",
    cn: [
      "复盘",
      "哪一个入口值得留下？",
      "运营负责人　/　渠道复盘",
      "把开业期的核销编号、首购和回店记录放到同一张表。对照相同时段的自然到店客流，单列恶劣天气与停航日，避免把路过的人都算成投放成果。",
      "若核销多、首购少，先重做试饮后的选豆说明。若首购多、持卡回访少，再测试把风味卡换成杯套印记。",
    ],
    en: [
      "Review",
      "Which channel earns a place?",
      "Operations lead / Channel review",
      "Join launch redemptions to first sales and return cards. Compare with walk-ins at the same hour. Flag weather disruptions and cancellations before crediting a channel.",
      "Many tastings but few purchases? Rewrite the reveal. Strong first sales but few returns? Test a sleeve stamp instead of a loose card.",
    ],
  },
];

function Budget() {
  const cn = useLanguage().language === "cn";
  const [total, setTotal] = useState(60000);
  const [mix, setMix] = useState(0);
  const shares = [
    [25, 45, 20, 10],
    [40, 30, 20, 10],
    [15, 55, 20, 10],
  ][mix];
  const labels = cn
    ? ["内容与投放", "场地与人手", "试饮与印刷", "应急预留"]
    : ["Content & media", "Site & staffing", "Coffee & print", "Contingency"];
  const money = (n: number) => n.toLocaleString("en-US");
  return (
    <section id="investment">
      <Section label="02　/　Budget" title={cn ? "开业预算，怎样取舍？" : "Where would you spend it?"}>
        <p>
          {cn
            ? "切换投入重点，观察总预算如何分到四项工作里。以下均为港币模拟预算，供方案比较。"
            : "Explore three allocation plans with a sample budget in Hong Kong dollars. These are planning assumptions."}
        </p>
      </Section>
      <div className={s.ledger}>
        <div>
          <label htmlFor="budget">{cn ? "模拟总预算" : "Sample budget"}</label>
          <output htmlFor="budget">HK$ {money(total)}</output>
          <input
            id="budget"
            type="range"
            value={total}
            min={20000}
            max={120000}
            step={5000}
            onChange={(e) => setTotal(+e.target.value)}
          />
          <Choices
            name={cn ? "预算分配" : "Budget allocation"}
            labels={cn ? ["均衡投入", "扩大触达", "增派人手"] : ["Balanced", "Reach", "Staffing"]}
            value={mix}
            onChange={setMix}
          />
          <p>
            {
              (cn
                ? [
                    "先保住两杯试饮的出品速度，用少量内容验证哪个入口带来真实到店。",
                    "适合有空闲接待能力的时段。增加路线短片投放，同时观察每位核销来客的内容成本。",
                    "适合等候时间已影响登船的早高峰。缩减投放，加开一条出杯线，按半小时比较放弃排队的人数。",
                  ]
                : [
                    "Protect tasting speed and test which channel brings people to the pier.",
                    "When the kiosk has spare capacity, promote the route film. Compare media spend per redeemed visit.",
                    "When the queue risks a missed ferry, fund a second serving lane. Compare walkaways by half hour.",
                  ])[mix]
            }
          </p>
        </div>
        <div>
          <div className={s.stripe} aria-hidden>
            {shares.map((value, i) => (
              <span key={i} style={{ width: value + "%" }} />
            ))}
          </div>
          <ol aria-live="polite">
            {shares.map((value, i) => (
              <li key={i}>
                <span>{labels[i]}</span>
                <em>{value}%</em>
                <b>HK$ {money((total * value) / 100)}</b>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Slope() {
  const { language: l } = useLanguage(),
    cn = l === "cn";
  const [stage, choose] = useState(0);
  const row = phases[stage],
    [, title, owner, action, signal] = row[l];
  return (
    <WorkPage
      section={
        cn
          ? "整合营销　/　虚构品牌 · 独立提案"
          : "Integrated marketing　/　Fictional brand · Independent study"
      }
      id="integrated-marketing"
      title={cn ? "斜坡七号" : "Slope 07"}
      intro={
        cn
          ? "一间面向香港早班渡轮乘客的咖啡亭。开业的头 90 天，怎样让路过的人试一杯，又知道下一次该点什么？"
          : "A coffee kiosk for early ferry commuters in Hong Kong. How can a first tasting lead to a familiar order over the opening 90 days?"
      }
    >
      <div className={s.page} data-practice="integrated-marketing">
        <section className={s.launch}>
          <div>
            <small>SLOPE 07　 /　 HARBOUR EDITION</small>
            <h2>
              {cn ? (
                <>
                  两杯之间，
                  <br />
                  等一班船。
                </>
              ) : (
                <>
                  Two cups
                  <br />
                  before the ferry.
                </>
              )}
            </h2>
            <div className={s.lines} aria-hidden />
            <a href="#calendar">
              {cn ? "查看 90 天排期" : "Explore the 90-day plan"} <Arrow angle={90} />
            </a>
          </div>
          <img
            src="/portfolio/events/slope-visit.jpg"
            data-art="/portfolio/events/slope-visit.jpg"
            alt={cn ? "码头咖啡亭的两杯试饮与风味卡" : "Two tasting cups and a flavour card"}
            fetchPriority="high"
          />
        </section>
        <ChapterNav items={[
          ["brief", "开业策略", "Strategy"],
          ["calendar", "推广排期", "Schedule"],
          ["investment", "预算测算", "Budget"],
        ]} />
        <section id="brief">
        <Journal
          rows={
            cn
              ? [
                  [
                    "Audience",
                    "赶船的人",
                    "早上七点，只想知道来不来得及。第一张海报先告诉他几点开、往哪走。",
                  ],
                  [
                    "Message",
                    "一条线，还是两条线？",
                    "把陌生的风味词换成早餐里的柑橘和可可。杯子、风味卡和豆袋共用一组条纹。",
                  ],
                  [
                    "Measurement",
                    "从领卡到回店",
                    "用不同入口的编号跟踪试饮、首购和回店。核心指标是 30 天内持卡再购人数占首购领卡人数的比例。",
                  ],
                ]
              : [
                  [
                    "Audience",
                    "On the way to work",
                    "At seven the question is whether there is time. Put opening hours and directions on the first poster.",
                  ],
                  [
                    "Message",
                    "One stripe or two?",
                    "Trade coffee vocabulary for citrus and cocoa. Carry the same stripes from cup to card to bean bag.",
                  ],
                  [
                    "Measurement",
                    "From card to return",
                    "Track source, tasting and purchase using card codes. Measure 30-day repeat buyers among first-time cardholders.",
                  ],
                ]
          }
        />
        </section>
        <section id="calendar">
          <Section label="01　/　Campaign calendar" title={cn ? "开业的九十天" : "The first 90 days"}>
            <p>
              {cn
                ? "从线上选题、线下盲品到回访，选一个阶段，查看谁来做、投放什么，以及下一步依据什么调整。"
                : "Select a phase to see the people, materials and decisions behind the launch."}
            </p>
          </Section>
          <Choices
            name={cn ? "营销阶段" : "Launch phase"}
            labels={phases.map((p) => p[l][0])}
            value={stage}
            onChange={choose}
          />
          <div className={s.schedule}>
            <img
              className={s.in}
              key={row.image}
              src={"/portfolio/events/" + row.image + ".jpg"}
              loading="lazy"
              alt={title}
            />
            <div aria-live="polite">
              <div key={stage} className={s.in}>
                <small>DAY　{row.days}</small>
                <h3>{title}</h3>
                <strong>{owner}</strong>
                <p>{action}</p>
                <strong>{cn ? "现场判断" : "Decision rule"}</strong>
                <p>{signal}</p>
              </div>
            </div>
          </div>
        </section>
        <Budget />
        <Related from="campaign" brand="slope" />
      </div>
    </WorkPage>
  );
}
