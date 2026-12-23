// Render the Chinese handout, worksheet and three discussion cards from the case data.
// Node 22.18+ with Playwright. CHROME_PATH can point to the locally installed Chrome.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { mkdirSync, writeFileSync } = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const {
  practiceRows,
  segments,
  relay,
  fieldCards,
  rewardRules,
  measures,
} = require("../../data/agentEngagement.ts");
const out = path.resolve(__dirname, "../../public/portfolio/engagement");
const cn = (items) => items.map((item) => item.cn);
const count = (i) => String(i + 1).padStart(2, "0");
const font = '"Songti SC","STSong","Noto Serif CJK SC",serif';
const common = `
*{box-sizing:border-box;margin:0}
body{font-family:"Helvetica Neue","PingFang SC",sans-serif;-webkit-print-color-adjust:exact;}
section{position:relative;overflow:hidden;break-after:page;background:var(--base);color:var(--ink);--base:#f4f1e5;--ink:#173827;--soft:#3e5849;--em:#86441e;--rule:#1d453552}
section:last-child{break-after:auto}
.green{--base:#113529;--ink:#f6f0db;--soft:#dee5cd;--em:#efb974;--rule:#f3f0d443}
.amber{--base:#edb772;--ink:#153a2b;--em:#163b2b;--soft:#1b3b2b}
header,footer{display:flex;justify-content:space-between;align-items:center}
footer{position:absolute;border-top:1px solid var(--rule)}
h1,h2,h3{font-weight:500;text-wrap:balance}
h1{font-family:${font};line-height:1.28}
p{color:var(--soft);text-wrap:pretty}
b{font-weight:500}
`;
const mark = `<svg viewBox="0 0 284 142" fill="currentColor" aria-hidden="true">
<path d="M126 2C60 6 6 45 6 99a40 40 0 1 0 49-39c11-21 37-36 71-42z"/>
<path d="M158 140c66-4 120-43 120-97a40 40 0 1 0-49 39c-11 21-37 36-71 42z" fill="var(--em)"/>
<path d="M85 129C93 91 150 43 199 13" fill="none" stroke="currentColor" stroke-width="2"/>
</svg>`;
const cardCSS =
  common +
  `
@page{size:960px 1280px;margin:0}
section{width:960px;height:1280px;padding:64px 70px}
header{font-size:29px;line-height:1.6}
header span{font-family:${font};font-size:41px}
svg{width:430px;height:215px;margin:108px 0 50px}
h1{font-size:88px;line-height:1.36;letter-spacing:-.035em}
.long h1{font-size:76px}
p{font-size:36px;line-height:1.72;margin-top:52px}
footer{left:70px;right:70px;bottom:64px;padding-top:34px;font-size:25px}
`;
const cards = cn(fieldCards)
  .map(
    ([label, quote, invitation], i) => `<section class="${["green", "long", "amber"][i]}">
<header><span>换个问法</span><b>${label}　／　${count(i)}</b></header>
<main>${mark}<h1>${quote}</h1><p>${invitation}</p></main>
<footer><b>前线经验分享</b><span>只讲做法，隐去姓名与业务资料</span></footer>
</section>`,
  )
  .join("");
const bookCSS =
  common +
  `
@page{size:A4;margin:0}
section{width:210mm;height:297mm;padding:15mm}
header,footer{font-size:16px;letter-spacing:.04em}
header{border-bottom:1px solid var(--rule);padding-bottom:17px}
footer{left:15mm;right:15mm;bottom:11mm;padding-top:14px}
h1{margin:36px 0 20px;font-size:46px;letter-spacing:-.02em}
h2{font-size:23px;line-height:1.45}
h3{font-size:19px;line-height:1.6}
p{font-size:17px;line-height:1.68}
.lead{font-size:20px;line-height:1.68;margin-bottom:36px}
.cover h1{font-size:63px;margin:56px 0 19px}
.cover .lead{max-width:29em}
.cover img{width:100%;height:389px;display:block;object-fit:cover;object-position:center 46%}
.cover aside{margin-top:34px;display:flex;gap:30px;align-items:center}
aside svg{width:131px;flex:none}
.group{padding:24px 0;border-top:1px solid var(--rule)}
.group h2{color:var(--em);margin-bottom:14px}
.split{display:grid;grid-template-columns:1fr 1fr;gap:35px}
.split h3{margin-bottom:8px}
.sheet{display:grid;grid-template-columns:174px 1fr;gap:30px;border-top:1px solid var(--rule);padding-block:18px}
.sheet h2{color:var(--em);margin-bottom:8px}
.sheet h3{margin-bottom:6px}
.sheet p+p{margin-top:8px}
.sheet span{font-size:15px;line-height:1.65;color:var(--soft)}
.materials{display:flex;gap:10px;margin:34px 0 36px}
.materials img{width:calc((100% - 20px) / 3);object-fit:contain}
.note{padding:22px 26px;background:#173b2a}
.note p{color:#f8f1dc}
.note h3{color:#eabb7d;margin-bottom:8px}
.rules .sheet{grid-template-columns:210px 1fr}
.meter .sheet{padding:21px 0;grid-template-columns:154px 1fr}
.blank{background:white}
.fields{display:flex;gap:26px;font-size:17px;margin:35px 0}
.fields span{border-bottom:1px solid var(--rule);flex:1;padding-bottom:10px}
table{width:100%;font-size:16px;border-collapse:collapse;text-align:left}
td,th{padding:12px;border:1px solid var(--rule);height:47px}
th{font-weight:500;background:#efeddf}
.lines{margin-top:20px}
.lines h3{margin-bottom:6px}
.lines div{height:25px;border-bottom:1px solid var(--rule)}
`;
const note = (title, body) => `<div class="note"><h3>${title}</h3><p>${body}</p></div>`;
const row = (title, sub, body) =>
  `<div class="sheet"><div><h2>${title}</h2><span>${sub}</span></div><div>${body}</div></div>`;
const pages = [
  [
    "内部用户运营",
    "把一线经验，<br>递给下一位同事。",
    "从前线 Agent 的线上学习与日常答疑出发，用积分鼓励业务交流，用 MVP Coffee 支持奖励兑换和核销。",
    `<img src="../mvp-coffee.webp"><aside>${mark}<p>第 2 页记录已经落地的工作。第 3 页起是延展活动「换个问法」的执行方案，含分组邀请、活动物料和复盘工作表。</p></aside>`,
    "cover green",
  ],
  [
    "项目实践",
    "从参与到兑现",
    "我担任网络运营部主管，负责企业微信后台、线上学习体系与日常运营。我把同事的需要分成三件事来做。",
    cn(practiceRows)
      .map(
        ({ name, items }, i) =>
          `<div class="group"><h2>${name}</h2><div class="split">${items.map(([title, body]) => `<div><h3>${title}</h3><p>${body}</p></div>`).join("")}</div></div>`,
      )
      .join(""),
  ],
  [
    "延展活动　／　用户分层",
    "换个问法",
    "每期围绕一个工作中常遇到的问题，邀请同事提问、分享、试用。按开场前的参与记录分组，每人每期只发一份定向邀请。",
    cn(segments)
      .map(([title, sub, task, action, signal]) =>
        row(title, sub, `<h3>${task}</h3><p>${action}</p><p>观察动作　${signal}</p>`),
      )
      .join("") + "<p>第一期从公开征集开始。后续按活动记录判断，满两期后再启用回访分组。</p>",
  ],
  [
    "延展活动　／　执行安排",
    "用一周接住一个问题",
    "运营同事负责选题、邀请、编辑和回访。提问者可以只说难处，分享者给出具体做法，再请另一位同事把试用意见带回来。",
    cn(relay)
      .map(([when, task, where, body]) => row(when, where, `<h3>${task}</h3><p>${body}</p>`))
      .join("") +
      "<p>开始前确认本期负责人、积分额度、奖励库存和核销时段。参与自愿，工作时间内联系，不公开个人排名。</p>",
    "green",
  ],
  [
    "延展活动　／　群内物料",
    "三张卡，三次交流",
    "第一张征集问题，第二张给出回应示例，第三张邀请试用反馈。以下均为活动文案示例。",
    `<div class="materials">${fieldCards.map((x) => `<img src="${x.file}.jpg">`).join("")}</div>` +
      cn(fieldCards)
        .map(([label, quote, body]) => row(label, "", `<h3>${quote}</h3><p>${body}</p>`))
        .join(""),
  ],
  [
    "延展活动　／　奖励与审核",
    "哪些贡献值得奖励？",
    "保留日常积分。额外奖励鼓励说清做法、如实反馈。同事可以选择只提问题，也可以继续参与下一轮。",
    cn(rewardRules)
      .map(([rule, body]) => row(rule, "", `<p>${body}</p>`))
      .join("") +
      note(
        "编辑示例　／　从一句经验到可检索的答案",
        "原稿写着“先问需求”。退回给作者，补上对方原话、自己怎么接，以及什么时候应该停下来。作者确认后，按「发送资料」「确认需求」归类，附上同事试过之后的反馈。",
      ) +
      '<p style="margin-top:24px">审核只保留通用情境和方法。出现客户姓名、联系方式、原始聊天截图或内部资料时不转发，退回请作者删减后再审。</p>',
    "rules",
  ],
  [
    "延展活动　／　衡量方法",
    "一次分享有没有人用？",
    "优先看做法复用率。提问、分享和试用反馈计为参与，同一人每期只算一次。观察窗口未结束或分母为零时，留空并注明原因。",
    cn(measures)
      .map(([goal, name, metric, action]) => row(name, goal, `<p>${metric}</p><p>${action}</p>`))
      .join(""),
    "meter",
  ],
  [
    "延展活动　／　复盘工作表",
    "本期该调整什么？",
    "先按相同观察窗口比较，保留分子与分母。只记录汇总数据，不填写员工或客户的个人信息。",
    `<div class="fields"><span>期次</span><span>主题</span><span>统计截止日</span></div>
<table><thead><tr><th>观察项</th><th>分子</th><th>分母</th><th>本期</th><th>上期</th><th>备注</th></tr></thead>
<tbody>${cn(measures)
      .map(([, name]) => `<tr><td>${name}</td>${"<td></td>".repeat(5)}</tr>`)
      .join("")}</tbody></table>
${["哪条方法被另一位同事试过？有什么限制？", "本期最难推进的是哪一步？有哪些证据？", "下一期只改一件事。谁负责，何时再看？"].map((q) => `<div class="lines"><h3>${q}</h3><div></div><div></div><div></div></div>`).join("")}`,
    "blank",
  ],
];
const booklet = pages
  .map(
    ([label, title, lead, content, theme], i) =>
      `<section class="${theme || ""}"><header><b>李阳　／　前线团队运营手册</b><span>${label}</span></header><main><h1>${title}</h1><p class="lead">${lead}</p>${content}</main><footer><span>LEO LI　　　MVP COFFEE</span><span>${count(i)}　/　${count(pages.length - 1)}</span></footer></section>`,
  )
  .join("");
async function render(browser, css, html, name, previews) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1300 } });
  const scratch = path.resolve(__dirname, "../../.tools/folio/engagement");
  mkdirSync(scratch, { recursive: true });
  const doc = path.join(scratch, name + ".html");
  writeFileSync(
    doc,
    `<!doctype html><html lang="zh-CN"><head><base href="${pathToFileURL(out + path.sep)}"><title>前线团队用户运营 · 李阳</title><style>${css}</style></head><body>${html}</body></html>`,
  );
  await page.goto(pathToFileURL(doc).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, (img) => img.decode()));
  });
  const issues = await page.locator("section").evaluateAll((sections) =>
    sections.flatMap((el, i) => {
      const bottom = el.querySelector("main").getBoundingClientRect().bottom;
      const gap = el.querySelector("footer").getBoundingClientRect().top - bottom;
      return gap < 12 || el.scrollWidth > el.clientWidth ? [[i + 1, gap]] : [];
    }),
  );
  if (issues.length) throw Error(name + " layout " + JSON.stringify(issues));
  for (const [i, file] of previews.entries())
    await page
      .locator("section")
      .nth(i)
      .screenshot({ path: path.join(out, file + ".jpg"), quality: 93 });
  if (name === "field-guide") {
    await page
      .locator("section")
      .last()
      .screenshot({ path: path.join(out, "worksheet.jpg"), quality: 92 });
  }
  await page.pdf({
    path: path.join(out, name + ".pdf"),
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
  });
  await page.close();
}
(async () => {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    await render(
      browser,
      cardCSS,
      cards,
      "discussion-cards",
      fieldCards.map((x) => x.file),
    );
    await render(browser, bookCSS, booklet, "field-guide", []);
  } finally {
    await browser.close();
  }
})();
