"use client";
import { ChapterNav } from "@/components/brand/ChapterNav";

import { useState } from "react";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "../brand/Brand";
import { Section, WorkPage } from "../brand/Work";
import { Related } from "../studio/Studio";
import { Choices, Journal } from "./Practice";
import s from "./Practice.module.css";

function FollowUp() {
  const cn = useLanguage().language === "cn";
  const [scent, setScent] = useState(1);
  const [consent, respond] = useState<"yes" | "no" | null>(null);
  const [answer, reply] = useState<"sample" | "stop" | null>(null);
  const scents = cn ? ["初叶", "湿苔", "余木"] : ["Leaf", "Moss", "Wood"];
  const notes = cn
    ? ["刚揉开的叶子", "雨后的石阶", "晾干的木头"]
    : ["a freshly crushed leaf", "stone steps after rain", "sun-dried wood"];
  const startOver = () => {
    respond(null);
    reply(null);
    setScent(1);
  };
  const optedOut = consent === "no" || answer === "stop";
  const label = cn
    ? answer === "sample"
      ? "试用预约"
      : optedOut
        ? "停止联系"
        : consent
          ? "次日早上"
          : "离店前"
    : answer === "sample"
      ? "Sample request"
      : optedOut
        ? "Contact stopped"
        : consent
          ? "Next morning"
          : "Before leaving";
  const message = cn
    ? answer === "sample"
      ? "已为你留下一张「" + scents[scent] + "」试用凭条。到店出示即可再试一次。"
      : optedOut
        ? "试香纸可以带走。我们不会再发消息。"
        : consent
          ? "昨晚的「" +
            scents[scent] +
            "」，今天闻起来还像" +
            notes[scent] +
            "吗？想再试一次，可以为你留一份试用装。"
          : "选一张想带走的试香纸。明早可以发一条提醒，和你一起闻闻隔夜的变化吗？"
    : answer === "sample"
      ? "Here is your " + scents[scent] + " sample pass. Show it on your next visit."
      : optedOut
        ? "Keep the strip. We won’t send any more messages."
        : consent
          ? "Does " +
            scents[scent] +
            " still remind you of " +
            notes[scent] +
            "? You can ask for a sample if you want to try it again."
          : "Choose a strip to keep. May we send one reminder tomorrow morning to see how the scent has changed?";
  const record = cn
    ? answer === "sample"
      ? "只记录试用意向，领取时再核销。试用不计作首购，下一步由顾客决定。"
      : optedOut
        ? "结束这次流程，不进入营销名单。后续由顾客主动发起联系。"
        : consent
          ? "只允许一次提醒。按所选香型发出对应问题。没有回复，就在这里结束。"
          : "先取得单次许可。未获许可时，柜台只提供纸套和留香记录方法。"
    : answer === "sample"
      ? "Record the request and redeem it on collection. A sample does not count as a purchase."
      : optedOut
        ? "End the sequence without adding the visitor to a mailing list. Any later contact must start with the visitor."
        : consent
          ? "One message about the chosen scent. No response ends the sequence."
          : "Request permission for one message. Otherwise offer a sleeve and a way to note how the scent changes.";
  return (
    <section id="follow-up">
      <Section label="01　/　Service design" title={cn ? "一次有分寸的回访" : "One invitation to return"}>
        <p>
          {cn
            ? "换到顾客的位置，试着带走一张试香纸。这里演示不同选择下的服务流程，所有操作只在本页生效。"
            : "Choose a blotter as a visitor would. This on-page simulation shows how the service changes with your choices. Nothing is sent."}
        </p>
      </Section>
      <div className={s.follow}>
        <div className={s.envelope}>
          <img
            src="/portfolio/events/moss-pack.jpg"
            loading="lazy"
            alt={cn ? "苔时蕨叶卡与试香纸套" : "Moss Hour fern card and sample sleeve"}
          />
          <div className={s.blots} aria-hidden>
            {scents.map((n, i) => (
              <span key={i} data-picked={scent === i}>
                {n}
              </span>
            ))}
          </div>
        </div>
        <div className={s.letter}>
          <small>MOSS HOUR　 /　 {cn ? "回访模拟" : "Service simulation"}</small>
          {!consent && (
            <Choices
              name={cn ? "选择香型" : "Pick a scent"}
              labels={scents}
              value={scent}
              onChange={setScent}
            />
          )}
          <div role="status" aria-atomic="true">
            <div className={s.in} key={label}>
              <h3>{label}</h3>
              <p>{message}</p>
            </div>
          </div>
          <div className={s.actions}>
            {!consent ? (
              <>
                <button onClick={() => respond("yes")}>{cn ? "明早提醒我一次" : "Remind me once"}</button>
                <button onClick={() => respond("no")}>{cn ? "不用联系" : "No messages"}</button>
              </>
            ) : !optedOut && !answer ? (
              <>
                <button onClick={() => reply("sample")}>{cn ? "想再试一次" : "Request a sample"}</button>
                <button onClick={() => reply("stop")}>{cn ? "不再提醒" : "Stop here"}</button>
              </>
            ) : (
              <button onClick={startOver}>{cn ? "换一种选择" : "Try another path"}</button>
            )}
          </div>
          <div className={s.rule}>
            <strong>{cn ? "运营规则" : "Service rule"}</strong>
            <p>{record}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Retention() {
  const cn = useLanguage().language === "cn";
  const defaults = [40, 35, 20];
  const [rates, setRates] = useState(defaults);
  const stages = cn
    ? ["完成试香", "同意回访", "完成首购", "90 天内复购"]
    : ["Testers", "Opted in", "First buyers", "90-day repeat buyers"];
  const labels = cn
    ? ["回访许可率", "获许可后首购率", "首购后复购率"]
    : ["Opt-in rate", "Opt-in to purchase", "Repeat purchase rate"];
  const values = [1000];
  rates.forEach((r) => values.push(Math.round((values[values.length - 1] * r) / 100)));
  const decision = cn
    ? rates[0] < 25
      ? "先检查提醒有没有说清用途。不要用增加发送次数弥补低许可率。"
      : rates[1] < 25
        ? "先检查试用装是否方便领取，再测试预约时段。"
        : rates[2] < 20
          ? "先比较不同香型的用完时间，再决定是否调整观察周期。"
          : "先保留单次回访，按香型比较同一观察期内的复购表现。"
    : rates[0] < 25
      ? "Clarify the purpose of the reminder. Keep the one-message limit."
      : rates[1] < 25
        ? "Check that sample collection is convenient, then test different pickup windows."
        : rates[2] < 20
          ? "Compare how long each scent lasts before changing the measurement window."
          : "Keep the single reminder and compare repeat purchases by scent over the same observation window.";
  return (
    <section id="retention">
      <Section label="03　/　Cohort model" title={cn ? "一千次初遇之后" : "After 1,000 first visits"}>
        <p>
          {cn
            ? "用一组假设推演层层转化。仅统计同意回访的路径，首购后观察满 90 天，按人去重。以下数字均为模拟，逐步四舍五入。"
            : "Model the opt-in path from 1,000 visitors. Count each person once and observe the full 90 days after their first purchase. All inputs are illustrative. Each step rounds to a whole person."}
        </p>
      </Section>
      <div className={s.model}>
        <div>
          <small>{cn ? "模拟参数" : "Illustrative rates"}</small>
          {labels.map((label, i) => (
            <label key={i}>
              {label}
              <b>{rates[i]}%</b>
              <input
                type="range"
                min={0}
                max={100}
                aria-label={label}
                aria-valuetext={rates[i] + "%"}
                value={rates[i]}
                onChange={(e) => setRates(rates.map((n, j) => (i === j ? +e.target.value : n)))}
              />
            </label>
          ))}
          <button className={s.jump} onClick={() => setRates(defaults)}>
            {cn ? "恢复初始参数" : "Reset rates"}
          </button>
        </div>
        <div>
          <small>{cn ? "预计人数　 /　 模拟" : "Projected visitors　/　Simulation"}</small>
          <ol aria-live="polite">
            {stages.map((label, i) => (
              <li key={i}>
                <span>{label}</span>
                <div>
                  <i style={{ width: values[i] / 10 + "%" }} />
                </div>
                <b>{values[i]}</b>
              </li>
            ))}
          </ol>
          <p>{decision}</p>
        </div>
      </div>
    </section>
  );
}

export function Moss() {
  const cn = useLanguage().language === "cn";
  return (
    <WorkPage
      section={
        cn
          ? "用户运营　/　虚构品牌 · 独立提案"
          : "Customer engagement　/　Fictional brand · Independent study"
      }
      id="user-operations"
      title={cn ? "苔时香氛" : "Moss Hour"}
      intro={
        cn
          ? "香气会随时间变化，顾客的决定也需要时间。这份回访提案从一张带回家的试香纸开始，给人一个再来试一次的理由，也给人随时说停的权利。"
          : "A fragrance changes over time. Choosing one takes time too. This service proposal begins with a paper strip, an invitation to return and the choice to stop."
      }
    >
      <div className={s.page} data-practice="user-operations">
        <section className={s.moss}>
          <img
            src="/portfolio/events/moss-visit.jpg"
            data-art="/portfolio/events/moss-visit.jpg"
            fetchPriority="high"
            alt={cn ? "苔时试香场景示意" : "A visitor testing fragrance at Moss Hour"}
          />
          <div>
            <small>MOSS HOUR　 /　 01 — 03</small>
            <h2>
              {cn ? (
                <>
                  明早，
                  <br />
                  再闻一次。
                </>
              ) : (
                <>
                  Try it again
                  <br />
                  tomorrow.
                </>
              )}
            </h2>
            <a href="#follow-up">
              {cn ? "体验试香回访" : "Try the follow-up"}
              <Arrow size={16} angle={90} />
            </a>
          </div>
        </section>
        <ChapterNav items={[
          ["follow-up", "试香回访", "Follow-up"],
          ["timing", "联系时机", "Timing"],
          ["retention", "复购测算", "Retention"],
        ]} />
        <FollowUp />
        <Section id="timing"
          label="02　/　Customer lifecycle"
          title={cn ? "什么时候适合再联系？" : "When to get back in touch"}
        >
          <p>
            {cn
              ? "一次提醒的许可只用一次。此后每一步都由用户主动选择，会员服务和活动订阅分别管理。"
              : "A reminder uses its permission once. The customer chooses every step after that. Member services and invitations have separate settings."}
          </p>
        </Section>
        <Journal
          rows={
            cn
              ? [
                  [
                    "D + 1",
                    "试香访客",
                    "仅向同意回访的人发送一次香型对照。分别记录回复和试用领取，沉默时结束。",
                  ],
                  [
                    "D + 7",
                    "首次购买",
                    "顾客可在订单页主动打开使用指南、收藏香型。只有选择了到货提醒，才在对应香型补货时通知。",
                  ],
                  [
                    "D + 90",
                    "回店会员",
                    "凭购买记录预约小型试香会。复购以第二笔有效订单为准，未复购的顾客不会自动进入催购名单。",
                  ],
                ]
              : [
                  [
                    "D + 1",
                    "Visitors",
                    "Send one comparison to consenting visitors. Record replies and sample pickups separately. No reply ends contact.",
                  ],
                  [
                    "D + 7",
                    "First buyers",
                    "Offer care notes and saved scents on the order page. Only send a restock alert for a scent the buyer requested.",
                  ],
                  [
                    "D + 90",
                    "Returning members",
                    "Use purchase history to book a tasting. Only a second valid purchase counts as a repeat. Inactivity does not trigger promotional messages.",
                  ],
                ]
          }
        />
        <Retention />
        <Related brand="moss" from="audience" />
      </div>
    </WorkPage>
  );
}
