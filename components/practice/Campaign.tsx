"use client";

import { useEffect, useState } from "react";
import { channels, duoRoot, journey, phases, reference, shots, spend } from "@/data/duo";
import { useLanguage } from "../LanguageProvider";
import { Arrow } from "../brand/Brand";
import { Section, number } from "../brand/Work";
import { Choices, Practice } from "./Practice";
import p from "./Practice.module.css";
import s from "./Campaign.module.css";

const deck = duoRoot + "duo-campaign.pdf";
const image = (name: string) => duoRoot + name + ".webp";
function Strategy() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  return (
    <section id="strategy">
      <Section
        label={cn ? "整合策略" : "Campaign strategy"}
        title={cn ? "先试三下，再决定。" : "Three moves before buying."}
      >
        <p>
          {cn
            ? "第一次买折叠屏手机壳的人，最难从一张背面图里判断手感。我把握持、滑动和开合变成一张清单。线上看演示，到店照着试，回家还能找回试过的款式。"
            : "A back view can’t show how a case feels. Three moves connect the launch film, the in-store fitting and a way to return to the same case online."}
        </p>
      </Section>
      <div className={s.route}>
        <div>
          <figure>
            <img
              src={image("retail")}
              alt={cn ? "门店试装台与开合主题折面海报" : "The fitting table and folded launch display"}
              loading="lazy"
              width={1200}
              height={800}
            />
          </figure>
          <div className={s.audience}>
            <h3>{cn ? "一张清单，两种试法" : "One checklist, two approaches"}</h3>
            <p>
              {cn
                ? "首次购买，先试外屏边框会不会挡住拇指。已经有壳，保留惯用贴膜，同机换壳再试一次，比较握感和转轴处的变化。"
                : "First case? Check where the rim meets your thumb. Replacing one? Keep the screen protector and compare both cases on the same phone."}
            </p>
            <p>
              {cn
                ? "计划在首发前各邀请 5 位用户，记录第一次停顿、重试或提问的位置，决定哪一步值得补拍特写。"
                : "Before launch, invite five people from each group. Use their first pause, retry or question to decide which detail needs another shot."}
            </p>
          </div>
        </div>
        <ol aria-label={cn ? "四个渠道的分工" : "Channel hand-offs"}>
          {journey.map((row, i) => {
            const [name, task, how] = row[l];
            return (
              <li key={row.cn[0]}>
                <small>
                  {number(i + 1)}　{name}
                </small>
                <h4>{task}</h4>
                <p>{how}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function StoreKit() {
  const cn = useLanguage().language === "cn";
  return (
    <section id="store">
      <Section
        label={cn ? "线下执行" : "Retail activation"}
        title={cn ? "一张桌牌，一张工作单" : "At the fitting table"}
      >
        <p>
          {cn
            ? "把线上的三张图放回试装台。桌牌让顾客自己看着试，工作单让店员记下哪一步没有完成。当天收回的问题，次日就能用来更新适配说明。"
            : "The sign guides customers through the three moves. Staff record where fittings stop and use the day’s questions to update the fit guide."}
        </p>
      </Section>
      <div className={s.fieldbook}>
        <div className={s.sheets}>
          <img
            src={duoRoot + "counter.jpg"}
            loading="lazy"
            width={794}
            height={1123}
            alt={
              cn ? "橙色试装桌牌，握一握、滑一下、开合一次" : "Orange sign with three fitting instructions"
            }
          />
          <img
            src={duoRoot + "staff.jpg"}
            loading="lazy"
            width={794}
            height={1123}
            alt={
              cn
                ? "店员工作单，含试装话术、时段记录与问题交接"
                : "Staff script, tally by time and handover notes"
            }
          />
        </div>
        <div>
          <h3>{cn ? "试装现场怎么做？" : "Running the session"}</h3>
          <dl>
            {(cn
              ? [
                  ["试装前", "核对机型与贴膜，征得同意后安装。遇阻立即停下，交产品同事检查。"],
                  [
                    "顾客离店",
                    "完成三步发一张试装留存卡，写明门店、款式和单次试装码。现场结账或线上下单都能匹配同一次试装。",
                  ],
                  ["当天交接", "核对完成数和有效发码数。单列未完成原因，集中出现的兼容问题先暂停对应组合。"],
                ]
              : [
                  [
                    "Before fitting",
                    "Check model and protector, ask permission and stop if there’s resistance.",
                  ],
                  [
                    "At handover",
                    "After all three moves, issue one code linked to the shop and variant for either checkout.",
                  ],
                  [
                    "At close",
                    "Reconcile completed trials and codes. Log incomplete trials and hold combinations with repeated fit issues.",
                  ],
                ]
            ).map(([heading, body]) => (
              <div key={heading}>
                <dt>{heading}</dt>
                <dd>{body}</dd>
              </div>
            ))}
          </dl>
          <a href={duoRoot + "store-kit.pdf"} download>
            {cn ? "下载门店执行包" : "Store kit · 中文"}　A4 / PDF <Arrow size={16} angle={90} />
          </a>
        </div>
      </div>
    </section>
  );
}

function Storyboard() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  const [play, run] = useState(false);
  const [second, seek] = useState(0);
  useEffect(() => {
    if (!play) return;
    const pause = () => {
      if (document.hidden) run(false);
    };
    document.addEventListener("visibilitychange", pause);
    const timer = window.setInterval(() => seek((t) => Math.min(15, t + 1)), 1000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [play]);
  useEffect(() => {
    if (second === 15) run(false);
  }, [second]);
  const next = shots.findIndex((item) => Number(item.time.slice(0, 2)) > second);
  const cut = (next < 0 ? shots.length : next) - 1;
  const frame = shots[cut];
  return (
    <section id="storyboard">
      <Section
        title={cn ? "把开合拍进 15 秒" : "A fold in 15 seconds"}
        label={cn ? "创意制作　/　短片分镜" : "Creative　/　Storyboard"}
      >
        <p>
          {cn
            ? "用信号橙识别产品，用转轴的竖线衔接门店折页。前六秒交代手感和结构，再留六秒完整拍下开合，最后三秒按投放地区切换试装或选购入口。"
            : "Use orange to identify the case and match the hinge to the fold in the retail display. Six seconds for grip and construction, six uncut for the fold and three for a local or online close."}
        </p>
      </Section>
      <div className={s.board}>
        <div className={s.still}>
          {shots.map((row, i) => (
            <img
              alt={row[l][0]}
              aria-hidden={i !== cut}
              loading="lazy"
              key={row.image}
              src={image(row.image)}
            />
          ))}
          <span>00:{number(second)}　/　00:15</span>
        </div>
        <div className={s.director}>
          <div className={s.controlRow}>
            <small>
              {cn ? "镜头" : "Shot"} {number(cut + 1)}　 /　{frame.time} s
            </small>
            <button
              onClick={() => {
                if (second === 15) seek(0);
                run(!play);
              }}
            >
              {play ? (
                <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden>
                  <path stroke="currentColor" strokeWidth="3" d="M3 0v14M9 0v14" />
                </svg>
              ) : (
                <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden>
                  <path fill="currentColor" d="M1 0l11 7-11 7z" />
                </svg>
              )}
              {play
                ? cn
                  ? "暂停预演"
                  : "Pause"
                : second === 15
                  ? cn
                    ? "重新预演"
                    : "Replay"
                  : second > 0
                    ? cn
                      ? "继续预演"
                      : "Continue"
                    : cn
                      ? "播放预演"
                      : "Play boards"}
            </button>
          </div>
          <div aria-live={play ? "off" : "polite"}>
            <div className={p.in} key={cut}>
              <h3>{frame[l][0]}</h3>
              <p>{frame[l][1]}</p>
              <small>{frame[l][2]}</small>
            </div>
          </div>
          <div className={s.cuts} role="group" aria-label={cn ? "分镜选择" : "Select shot"}>
            {shots.map((row, i) => (
              <button
                key={row.image}
                aria-pressed={i === cut}
                onClick={() => {
                  run(false);
                  seek(Number(row.time.slice(0, 2)));
                }}
                aria-label={(cn ? "镜头 " : "Shot ") + number(i + 1) + " · " + row[l][0]}
              >
                <img alt="" loading="lazy" src={image(row.image)} />
                <span>{number(i + 1)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Touchpoints() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  const [index, select] = useState(0);
  const section = channels[index];
  const [, headline, copy, work, metric] = section[l];
  return (
    <section id="channels">
      <Section
        title={cn ? "四份渠道简报" : "Four channel briefs"}
        label={cn ? "渠道与物料" : "Channel execution"}
      >
        <p>
          {cn
            ? "同一句「先试三下」需要不同的表达。笔记给清单，短片拍动作，门店给试装话术，商品页把适配条件写在购买选项之前。"
            : "One promise in four formats. A checklist, a filmed demo, a fitting script and a product page that explains compatibility before purchase."}
        </p>
      </Section>
      <Choices
        name={cn ? "传播渠道" : "Channels"}
        value={index}
        onChange={select}
        labels={channels.map((x) => x[l][0])}
      />
      <div className={s.channel}>
        <figure key={index} className={p.in}>
          <div className={s.assets}>
            {section.art.map((file, i) => {
              const description = section.caption[l] + (section.art.length > 1 ? " " + number(i + 1) : "");
              return (
                <a
                  key={file}
                  download
                  href={duoRoot + file + ".jpg"}
                  aria-label={(cn ? "下载" : "Download ") + description + " JPG"}
                >
                  <img src={duoRoot + file + ".jpg"} loading="lazy" alt={description} />
                </a>
              );
            })}
          </div>
          <figcaption>
            <span>
              {section.caption[l]}　{cn ? "点图下载" : "Get JPG"}
            </span>
            <a href={duoRoot + "channel-art.pdf"} download>
              {cn ? "全套物料" : "Full set"} PDF <Arrow size={14} angle={90} />
            </a>
          </figcaption>
        </figure>
        <div aria-live="polite">
          <div className={p.in} key={index}>
            <small>{cn ? "传播文案" : "Sample copy"}</small>
            <h3>{headline}</h3>
            <p>{copy}</p>
            <div>
              <h4>{cn ? "交付要求" : "Brief"}</h4>
              <p>{work}</p>
            </div>
            <div>
              <h4>{cn ? "观察重点" : "Check"}</h4>
              <p>{metric}</p>
            </div>
          </div>
        </div>
      </div>
      <div className={s.posters}>
        <div>
          <h3>{cn ? "试壳三步图" : "The three-move test"}</h3>
          <p>
            {cn
              ? "给顾客一组可以存到手机的竖版图。带着同一套动作，到店就能试。"
              : "A saveable sequence for customers to take to the fitting table."}
          </p>
          <a download href={duoRoot + "trial-cards.pdf"}>
            {cn ? "下载三张长图" : "Get all three posters"}　PDF <Arrow angle={90} size={16} />
          </a>
        </div>
        {["hold", "open", "action"].map((key, i) => (
          <a
            key={key}
            download
            href={duoRoot + key + ".jpg"}
            aria-label={(cn ? "下载海报 " : "Download poster ") + number(i + 1) + " JPG"}
          >
            <img
              alt={cn ? ["握一握", "滑一下", "开合一次"][i] : ["Grip", "Swipe", "Unfold"][i]}
              loading="lazy"
              width={900}
              height={1200}
              src={duoRoot + key + ".jpg"}
            />
            <span>
              0{i + 1}　JPG <Arrow angle={90} size={15} />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
function Calendar() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  return (
    <section id="calendar">
      <Section
        title={cn ? "28 天上市排期" : "28-day launch plan"}
        label={cn ? "分工与验收" : "Owners and checks"}
      >
        <p>
          {cn
            ? "试点范围是一座城市、一家门店和一家网店。第 28 天先做阶段复盘，最后一批试装满七天、相关订单过退货期后，再核定渠道成本。"
            : "One city, one retail partner and one online store. Review on day 28 and close costs once the final seven-day cohort and its returns window have matured."}
        </p>
      </Section>
      <ol className={s.plan}>
        {phases.map((phase) => {
          const [name, team, work, decision] = phase[l];
          return (
            <li key={phase.days}>
              <div>
                <small>DAY　{phase.days}</small>
                <h3>{name}</h3>
              </div>
              <div>
                <h4>{team}</h4>
                <p>{work}</p>
              </div>
              <div>
                <h4>{cn ? "阶段判断" : "Decision"}</h4>
                <p>{decision}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
function Evaluation() {
  const cn = useLanguage().language === "cn";
  const rows = cn
    ? [
        [
          "试装后 7 日有效支付率",
          "七天内产生有效支付的试装码数，除以同批发出的有效码数。每码计一次，剔除取消和全额退款。",
          "完成率低，先查贴膜和安装。试完没买，检查扫码后款式、库存与发货时间是否清楚。",
        ],
        [
          "线上直接成交",
          "七天内从适配页下单的去重访客数，除以同批看过适配说明的去重访客数。两端均排除试装路径，订单按有效支付统计。",
          "访问多、支付少，先核对机型选项和运费。错购退货增加时，先改首屏适配提示。",
        ],
        [
          "渠道获单成本",
          "渠道直接费用除以该渠道去重有效订单数。没有有效订单时单列支出。用同一观察期比较，未过退货期的订单单列。",
          "高于单笔贡献就暂停加投。即使低于门槛，也要对照未投放人群，判断新增订单能否覆盖总投入。",
        ],
      ]
    : [
        [
          "Seven-day trial conversion",
          "Distinct trial codes leading to a valid payment within seven days divided by all valid codes issued to that cohort. Exclude cancellations and full refunds.",
          "Check fit if trials stop early. If buyers leave after fitting, check the saved variant, stock and dispatch date.",
        ],
        [
          "Direct conversion",
          "Distinct fit-guide visitors with a valid order within seven days divided by unique guide visitors in the same cohort. Exclude store trials from both counts.",
          "Review model choice and shipping cost. Fix the first screen if wrong-model returns rise.",
        ],
        [
          "Channel cost per order",
          "Divide direct channel spend by unique valid orders. Report spend separately when orders are zero. Compare like periods and separate open return windows.",
          "Hold spend above the contribution per order. Below that limit, use an unexposed group to check incremental sales before scaling.",
        ],
      ];
  return (
    <section id="review">
      <Section
        label={cn ? "复盘与决策" : "Measurement"}
        title={cn ? "一笔订单，只计一次" : "One order, one source"}
      >
        <p>
          {cn
            ? "同一订单既有达人链接又有试装码，成交归试装，达人记为协助。其余按七天内最后一次有效点击归属，自然订单和来源不明的订单分开看。"
            : "A valid trial code takes priority over a creator link, which is logged as an assist. Otherwise use the last eligible click within seven days. Keep organic and unattributed orders separate."}
        </p>
      </Section>
      <div className={s.review}>
        {rows.map(([title, metric, action]) => (
          <article key={title}>
            <h3>{title}</h3>
            <p>{metric}</p>
            <p>{action}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Budget() {
  const { language: l } = useLanguage();
  const cn = l === "cn";
  const [total, setTotal] = useState(spend.baseline);
  const [contribution, setContribution] = useState(spend.contribution);
  const [selected, change] = useState(0);
  const plan = spend.plans[selected];
  const media = (total * plan.mix[2]) / 100;
  const test = media * spend.testShare;
  const orders = Math.ceil(total / contribution).toLocaleString("en-US");
  const currency = (v: number) => "¥ " + v.toLocaleString("en-US");
  return (
    <section id="investment">
      <Section
        title={cn ? "首发投入与订单门槛" : "Funding the launch"}
        label={cn ? "营销预算" : "Launch budget"}
      >
        <p>
          {cn
            ? "首发营销预算按 6 万元规划。先测试握持和转轴两个开场，核对有效访问、支付及退款，再决定是否追加媒体投放。下方可调整预算和单笔贡献。"
            : "Start with a CNY 60,000 plan. Test grip and hinge openings, then review qualified visits, orders and refunds before scaling. Adjust spend and contribution below."}
        </p>
      </Section>
      <div className={p.ledger + " " + s.money}>
        <div>
          <label htmlFor="budget">{cn ? "计划营销费用 · 人民币" : "Marketing budget · CNY"}</label>
          <output htmlFor="budget">{currency(total)}</output>
          <input
            type="range"
            id="budget"
            min={20000}
            max={120000}
            step={5000}
            value={total}
            onChange={(e) => setTotal(+e.target.value)}
          />
          <Choices
            name={cn ? "投入方式" : "Allocation"}
            labels={spend.plans.map((v) => v[l][0])}
            value={selected}
            onChange={change}
          />
          <p>{plan[l][1]}</p>
        </div>
        <div>
          <div className={s.bars} aria-hidden>
            {plan.mix.map((share, i) => (
              <span key={i} style={{ width: share + "%" }} />
            ))}
          </div>
          <ol aria-live="polite">
            {plan.mix.map((share, i) => (
              <li key={i}>
                <span>{spend.categories[l][i]}</span>
                <em>{share}%</em>
                <b>{currency((total * share) / 100)}</b>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className={s.economics}>
        <div>
          <label htmlFor="contribution">{cn ? "单笔贡献假设" : "Contribution per order"}</label>
          <output htmlFor="contribution">{currency(contribution)}</output>
          <input
            id="contribution"
            type="range"
            min={20}
            max={200}
            step={5}
            value={contribution}
            onChange={(e) => setContribution(+e.target.value)}
          />
          <p>
            {cn
              ? "按实收扣除商品、履约、渠道费用和售后损耗估算，尚未扣除营销费。"
              : "Net revenue less product, fulfilment, platform and after-sales costs, before marketing."}
          </p>
        </div>
        <div>
          <span>{cn ? "覆盖营销投入所需的新增有效订单" : "Incremental orders to cover spend"}</span>
          <output htmlFor="budget contribution" id="orders">
            {orders}
            {cn ? " 单" : " orders"}
          </output>
          <p>
            {cn
              ? "营销费用除以单笔贡献，向上取整。实际定价和成本确定后重算。"
              : "Marketing spend divided by contribution, rounded up. Revisit once prices and costs are confirmed."}
          </p>
        </div>
        <div>
          <span>{cn ? "首轮测试 · 媒体费的 20%" : "Initial test · 20% of media"}</span>
          <output htmlFor="budget" id="test-budget">
            {currency(test)}
          </output>
          <p>
            {cn
              ? `每版 ${currency(test / 2)}。其余 ${currency(media - test)} 媒体费待复盘后分批投入。`
              : `${currency(test / 2)} per version. Hold ${currency(media - test)} for review before scaling.`}
          </p>
        </div>
      </div>
    </section>
  );
}
export function Campaign() {
  const cn = useLanguage().language === "cn";
  return (
    <Practice
      id="integrated-marketing"
      title={cn ? "iPhone Duo 手机壳" : "iPhone Duo case"}
      intro={
        cn
          ? "我负责手机壳上市策划。用 28 天把小红书笔记、抖音短片、门店试装和电商下单连起来，重点追踪试装后 7 天内的有效支付率。"
          : "I planned a 28-day launch for a third-party iPhone Duo case, connecting social content, store fittings and online checkout. The key measure is purchase within seven days of a trial."
      }
    >
      <div className={s.duo}>
        <section className={s.hero}>
          <div>
            <small>{cn ? "开合之间　/　OPEN CLOSE" : "OPEN CLOSE　/　Launch campaign"}</small>
            <h2>
              {cn ? (
                <>
                  合上，握得住。
                  <br />
                  展开，放得开。
                </>
              ) : (
                <>
                  Hold it closed.
                  <br />
                  Open it up.
                </>
              )}
            </h2>
            <div>
              <a href="#strategy">
                {cn ? "看渠道策略" : "See strategy"} <Arrow size={16} angle={90} />
              </a>
              <a href={deck} download>
                {cn ? "下载上市方案" : "Plan · 中文"}　PDF <Arrow size={16} angle={90} />
              </a>
            </div>
          </div>
          <img
            src={image("shell")}
            data-art={image("shell")}
            fetchPriority="high"
            alt={cn ? "橙色分体保护壳的前框与背壳示意" : "Front rim and back shell of the orange case"}
          />
        </section>
        <nav className={s.index} aria-label={cn ? "上市方案目录" : "Launch plan contents"}>
          {[
            ["storyboard", "15 秒分镜", "15s storyboard"],
            ["channels", "渠道简报", "Briefs"],
            ["store", "门店执行", "Retail"],
            ["calendar", "28 天排期", "Schedule"],
            ["investment", "预算测算", "Budget"],
            ["review", "成交复盘", "Review"],
          ].map(([id, zh, en]) => (
            <a key={id} href={"#" + id}>
              {cn ? zh : en}
              <Arrow angle={90} size={14} />
            </a>
          ))}
        </nav>
        <Strategy />
        <Storyboard />
        <Touchpoints />
        <StoreKit />
        <Calendar />
        <Budget />
        <Evaluation />
        <a className={s.outro} download href={deck}>
          <img alt="" src={duoRoot + "deck.jpg"} loading="lazy" width={1440} height={900} />
          <div>
            <small>{cn ? "18 页　/　中文 PDF" : "18 pages　/　PDF in Chinese"}</small>
            <h3>{cn ? "下载完整首发方案" : "Download launch plan"}</h3>
            <p>
              {cn
                ? "含决策摘要、创作者简报、门店工作单、费用测算与上线检查表。"
                : "Decision brief, creative direction, retail worksheet, budget and pre-launch checks."}
            </p>
          </div>
          <Arrow angle={90} size={24} />
        </a>
        <div className={s.disclosure}>
          <span>
            {cn
              ? "产品与空间视觉采用 AI 辅助效果图，适配信息以量产样实测为准。"
              : "AI-assisted product and retail renders. Verify compatibility on production samples."}
          </span>
          <a href={reference} target="_blank" rel="noreferrer">
            {cn ? "机型资料 · Apple" : "Device reference · Apple"} <Arrow size={15} angle={-45} />
          </a>
        </div>
      </div>
    </Practice>
  );
}
