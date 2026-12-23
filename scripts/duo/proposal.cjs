// Export from the same copy and illustrations as the case study. Node 22.18+ and Playwright.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { shots, channels, phases, spend, reference, journey } = require("../../data/duo.ts");
const root = path.resolve(__dirname, "../../public/portfolio/duo");
const style = `*{box-sizing:border-box;margin:0}body{font-family:"Helvetica Neue","PingFang SC",sans-serif;font-weight:400;color:#171616;-webkit-print-color-adjust:exact}
section{position:relative;break-after:page;overflow:hidden;background:#f3f0ea;--accent:#b0380a;--sub:#4e4b48;--line:#18141040}
section:last-child{break-after:auto}
.dark{background:#101113;color:#faf6ee;--accent:#ff8344;--sub:#d1cdca;--line:#ffffff44}
.orange{background:#ff6c26;color:#191410;--accent:#191410;--sub:#291c13}
a{color:inherit;text-underline-offset:4px}
img{display:block;width:100%;object-fit:cover}
h1,h2,h3{font-weight:500;letter-spacing:-.03em;text-wrap:balance}
p{line-height:1.68;text-wrap:pretty;color:var(--sub)}
header,footer{display:flex;align-items:center;justify-content:space-between}
em{font-style:normal;color:var(--accent)}
small,footer,header{font-size:18px}
header{padding-bottom:18px;border-bottom:1px solid var(--line);margin-bottom:38px}
footer{position:absolute;bottom:34px;left:68px;right:68px;color:var(--sub)}
figure img{aspect-ratio:1.5}
`;
const cards = [
  ["hold", "握一握", "合上手机，用平时的姿势拿起来。", "小指托在哪里？换到另一只手，再试一次。"],
  ["open", "滑一下", "从外屏边缘往回滑。", "用惯常的拇指角度，看看边框是否影响起手。"],
  ["action", "开合一次", "按平时的习惯，慢慢展开手机。", "留意转轴附近的间隙，有阻力就停下检查。"],
];
const postStyle =
  style +
  `@page{size:900px 1200px;margin:0}section{width:900px;height:1200px;padding:48px 52px}h1{font-size:100px;line-height:1.1}img{position:absolute;left:0;top:284px;height:600px}header{font-size:26px;margin-bottom:31px}.tag{font-size:31px;line-height:1.42;margin-bottom:8px}.info{position:absolute;top:944px}p{font-size:26px}footer{left:52px;right:52px;font-size:19px}footer span{font-size:22px}`;
const posters = cards
  .map(
    ([pic, title, line, body], i) =>
      `<section class="${["orange", "dark", ""][i]}"><header><span>iPhone Duo 手机壳</span><b>试壳清单　0${i + 1} / 03</b></header><h1>${title}</h1><img src="${pic}.webp"/><div class="info"><div class="tag">${line}</div><p>${body}</p></div><footer><span>OPEN　/　CLOSE</span>开合之间　·　AI 辅助效果图　/　李阳</footer></section>`,
  )
  .join("");
const counterStyle =
  style +
  `
  @page{size:A4;margin:0}
  section{width:210mm;height:297mm;padding:14mm;--accent:#b33e0b;background:white}
  header{margin-bottom:30px;font-size:19px;letter-spacing:.012em}
  footer{bottom:40px;left:14mm;right:14mm;font-size:15px}
  h1{font-size:73px;line-height:1.3;margin-bottom:26px}
  .display img{width:100%;aspect-ratio:1.5}
  .display main>div{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:32px}
  .display article{border-top:2px solid;padding-top:27px}
  .display h2{font-size:30px;font-weight:500;line-height:1.5;margin:10px 0 8px}
  .display p{font-size:18px;line-height:1.55;color:inherit}
  .staff h1{font-size:44px;line-height:1.2;letter-spacing:-.025em}
  .staff .meta{display:flex;gap:40px;font-size:16px;line-height:2}
  .meta span{border-bottom:1px solid #999;flex:1;padding-bottom:2px}
  .staff h2{font-size:23px;font-weight:500;color:var(--accent);margin-top:28px}
  .staff p{font-size:17px;margin-top:7px}
  .staff table{border-collapse:collapse;width:100%;margin-top:16px}
  .staff th,.staff td{border:1px solid #bbb;text-align:center;font-size:15px;font-weight:400}
  .staff th{background:#f3f0ea;height:36px}
  .staff td{height:34px}
  .staff .memo{border-bottom:1px solid #bbb;margin-top:24px;padding-bottom:10px;font-size:16px}
`;
const moves = [
  [
    "握一握",
    "合上手机，依次用左右手拿起。留意小指托住的位置。",
    "M19 7h23a5 5 0 0 1 5 5v38a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z M4 23v17m53-17v17M23 42v6m5-6v6m5-6v6m5-6v6",
  ],
  [
    "滑一下",
    "用拇指从外屏边缘滑回。边框会碰到指腹吗？",
    "M13 21V12a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v38a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5v-9 M3 31h32m-9-9 9 9-9 9",
  ],
  [
    "开合一次",
    "按平时的习惯慢慢展开。遇到阻力请停下。",
    "M31 16 9 8q-5-2-5 3v33q0 3 4 4l23 8 23-8q4-1 4-4V11q0-5-5-3L31 16v40",
  ],
];
const fieldbook = `
<section class="display orange">
  <header><b>OPEN　/　CLOSE</b><span>iPhone Duo 手机壳　·　试装台</span></header>
  <main><h1>先试三下，再决定。</h1><img src="action.webp">
  <div>${moves.map(([title, line, path]) => `<article><svg width="53" height="53" viewBox="0 0 62 62" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><h2>${title}</h2><p>${line}</p></article>`).join("")}</div></main>
  <footer><b>试装前，请和店员确认机型与贴膜。</b><span>AI 辅助效果图　/　产品以实物为准</span></footer>
</section>
<section class="staff">
  <header><b>OPEN　/　CLOSE</b><span>iPhone Duo 手机壳　·　店员用表</span></header>
  <main>
    <h1>试装台工作单</h1>
    <div class="meta"><span>门店</span><span>日期</span><span>时段</span></div>
    <h2>开场前</h2>
    <p>□　实机与对应样壳齐全　　　□　检查前框及贴膜组合　　　□　立牌朝向顾客<br>□　试装码能打开对应款式　　□　收银与线上订单能关联同一试装码</p>
    <h2>试装与交接</h2>
    <p>“您最想试握感、边框还是开合？我先确认机型和贴膜，可以帮您装上试试吗？”</p>
    <p>经同意后按说明试装，邀请顾客握、滑、开合。遇阻停下，记录机型、贴膜和问题，交给产品同事核对。未确认兼容的组合不试装。</p>
    <p>完成三步再发单次码。现场成交时关联订单，未购买可凭码找回同款。每次只发一码，补发先废旧码。无需记录姓名、联系方式或设备编号。</p>
    <h2>每场汇总</h2>
    <p>各时段按人次计数，每次仅记一项主要顾虑。有效成交由运营按码另行核对。</p>
    <table><thead><tr>${["时段", "到台", "完成三步", "发码", "握感", "边框", "开合", "其他"].map((h) => "<th>" + h + "</th>").join("")}</tr></thead>
    <tbody>${Array.from({ length: 5 }, () => "<tr>" + "<td></td>".repeat(8) + "</tr>").join("")}</tbody></table>
    <div class="memo">未完成的原因</div>
    <div class="memo">待核对的款式与问题</div>
  </main><footer><b>闭店前核对完成数与有效发码数</b><span>交接给运营　/　次日补充答疑</span></footer>
</section>`;

// Deliver every digital placement at its native ratio. The cards are also
// rendered as separate JPGs so a producer can use them without extracting a PDF.
const creativeStyle =
  style +
  `
@page {size:900px 1200px;margin:0}
@page vertical {size:900px 1600px;margin:0}
@page landscape {size:1400px 900px;margin:0}
@page square {size:1000px 1000px;margin:0}
section{width:900px;height:1200px;padding:60px}
header,footer{font-size:23px;border:none;position:relative;margin:0}
footer{position:absolute;left:60px;right:60px;bottom:44px;font-size:19px}
h1{font-size:102px;line-height:1.14;font-weight:600}
.photo{position:absolute;inset:0;isolation:isolate;z-index:-1}
.photo img{height:100%}
section{isolation:isolate}
.note .photo{top:425px;background:#000}
.note .photo img{object-position:53% 50%;mask-image:linear-gradient(black 62%,transparent)}
.note h1{margin-top:45px;font-size:104px}
.note footer{color:#fff}
.note p{font-size:31px;margin-top:112px;background:#151515;color:white;width:max-content;padding:15px 24px}
.video{page:vertical;height:1600px;background:#0b0b0b;color:white}
.video .photo{height:1030px;top:405px;mask-image:linear-gradient(transparent,black 16% 71%, transparent)}
.video h1{margin-top:82px;font-size:104px}
.video p{position:absolute;bottom:220px;left:60px;color:white;font-size:40px;line-height:1.4;border-left:10px solid #ff702a;padding-left:26px}
.ticket{page:landscape;width:1400px;height:900px}
.ticket h1{font-size:98px;margin:40px 0}
.ticket main{max-width:846px}
.ticket p{font-size:29px;margin-top:58px}
.ticket .line{display:grid;grid-template-columns:1fr 1fr;gap:40px;font-size:27px}
.ticket .line div{height:92px;border-bottom:2px solid}
.ticket aside{position:absolute;top:0;right:0;bottom:0;width:380px;background:#121212;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff}
.ticket aside b{font-size:105px;line-height:.9;letter-spacing:-.08em;color:#ff6c26}
.ticket aside img{margin:68px 0}
.ticket aside span{font-size:28px}
.shop{page:square;width:1000px;height:1000px}
.shop h1{font-size:90px;margin-top:25px}
.shop img{display:block;object-fit:contain;height:526px;margin-top:26px;background:#08080a}
.shop p{font-size:32px;margin-top:28px}
.shop article{display:grid;align-items:center;grid-template-columns:170px 1fr;padding:44px 0;border-top:2px solid}
.shop svg{width:110px;height:110px}
.shop h2{font-size:40px;margin-bottom:8px}
.shop article p{margin:0;font-size:26px}
.shop .moves{margin-top:55px}
`;
const artFooter = "<footer><b>iPhone Duo 手机壳</b>AI 辅助效果图　/　产品以实物为准</footer>";
const creative = `
<section class="note orange">
  <header><b>OPEN　/　CLOSE</b><span>试壳清单　·　收藏版</span></header>
  <div class="photo"><img src="action.webp"></div>
  <main><h1>买折叠屏手机壳<br>先试这三下。</h1><p>握持　/　边缘　/　开合</p></main>
  ${artFooter}
</section>
${[
  ["hold", "合上之后，", "好握吗？", "小指托住机身，换手再试一次。"],
  ["open", "展开时，", "看哪里？", "从侧面看，留意转轴的间隙。"],
]
  .map(
    ([photo, line, title, copy]) => `
<section class="video dark">
  <header><b>OPEN　/　CLOSE</b><span>iPhone Duo 手机壳</span></header>
  <div class="photo"><img src="${photo}.webp"></div>
  <main><h1>${line}<br>${title}</h1><p>${copy}</p></main>
  ${artFooter}
</section>`,
  )
  .join("")}
<section class="ticket orange">
  <header><b>试装留存卡　/　iPhone Duo 手机壳</b></header>
  <main><h1>记下刚才<br>试过的那一款。</h1>
  <div class="line"><div>门店</div><div>日期</div><div>款式与颜色</div><div>试装码</div></div>
  <p>保留这张卡。到店出示，或在线上店铺提供试装码，<br>即可核对试过的款式。</p></main>
  <aside><b>OPEN<br>CLOSE</b><img src="shell.webp"><span>握　/　滑　/　开合</span></aside>
  <footer>产品为 AI 辅助效果图　·　请以试装实物为准</footer>
</section>
<section class="shop dark">
  <header><b>OPEN　/　CLOSE</b><span>选购指南　01 / 02</span></header>
  <main><h1>iPhone Duo 分体壳</h1><img src="shell.webp"><p>前框与背壳分开安装。下单前，请先核对机型与贴膜。</p></main>
  ${artFooter}
</section>
<section class="shop">
  <header><b>OPEN　/　CLOSE</b><span>选购指南　02 / 02</span></header>
  <main><h1>装好后，再试三下。</h1>
  <div class="moves">${moves.map(([title, line, path]) => `<article><svg viewBox="0 0 62 62" fill="none" stroke="#bb410e" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><div><h2>${title}</h2><p>${line}</p></div></article>`).join("")}</div></main>
  <footer><b>iPhone Duo 手机壳</b>如有干涉，请停止使用并联系店铺客服。</footer>
</section>`;

const deckStyle =
  style +
  `@page{size:1440px 900px;margin:0}section{width:1440px;height:900px;padding:46px 68px}
h1{font-size:78px;line-height:1.21;margin:40px 0}
h2{font-size:53px;line-height:1.29;margin-bottom:32px}
h3{font-size:30px;line-height:1.45;margin-bottom:14px}
p{font-size:23px}
strong{font-weight:500}
.cover{position:relative;height:650px;display:flex;align-items:center}
.cover img{position:absolute;width:818px;right:-47px;mask-image:linear-gradient(90deg, transparent,black 17%);z-index:0}
.cover>div{z-index:1}
.cover p{max-width:475px}
.grid,.board,.pair{display:grid;grid-template-columns:repeat(3,1fr);gap:34px}
.grid figure img{height:452px;width:auto;margin:auto;aspect-ratio:3/4}
figcaption{font-size:20px;line-height:1.6;margin-top:15px;color:var(--sub)}
.pair{grid-template-columns:1.1fr 1fr;align-items:center;gap:58px}
.row{border-top:1px solid var(--line);padding-block:18px;display:grid;grid-template-columns:1fr 2.5fr;gap:35px}
.row h3,.plan h3{font-size:24px;margin:0}
.board{grid-template-columns:repeat(4,1fr);gap:20px}
.board img{height:210px;margin-bottom:22px}
.board h3{margin:10px 0;font-size:24px}
.board p,.plan p,.plan div{font-size:21px}
.board small{display:block;line-height:1.55;margin-top:15px;color:var(--sub)}
.plan{border-top:1px solid var(--line);padding-block:17px;display:grid;grid-template-columns:.55fr 1fr 1fr;gap:40px}
.plan em,.row em{font-weight:500}
.lead{font-size:26px;margin-bottom:32px;max-width:44em}
.pitch{font-size:40px;font-weight:500;line-height:1.45;color:inherit;margin-bottom:28px}
.pair p+p{margin-top:22px}
.pair h3{margin:25px 0 12px}
.steps{display:grid;grid-template-columns:1fr 1fr;gap:32px 60px}
.steps>div{border-top:1px solid var(--line);padding-top:21px}
.steps h3{font-size:27px}
.line{display:flex;height:48px;margin-bottom:30px;gap:4px}
.budget{display:grid;grid-template-columns:1fr 1fr 1fr 2fr;padding:15px 0;border-top:1px solid var(--line);font-size:22px}
`;
const rows = (t) => t.map(([head, line]) => `<div class="row"><h3>${head}</h3><p>${line}</p></div>`).join("");
const pair = (name, html) =>
  `<div class="pair"><figure><img src="${name}.webp"/></figure><div>${html}</div></div>`;
const steps = (t) =>
  `<div class="steps">${t.map(([head, line]) => `<div><h3>${head}</h3><p>${line}</p></div>`).join("")}</div>`;
const pages = [];
function page(label, title, content, theme = "") {
  pages.push(
    `<section class="${theme}"><header><span>OPEN　/　CLOSE　　　iPhone Duo 手机壳</span><span>${label}</span></header><main>${title ? `<h2>${title}</h2>` : ""}${content}</main><footer><span>李阳　/　新品上市整合营销　　　开合之间</span><span>${String(pages.length + 1).padStart(2, "0")}　/　TOTAL</span></footer></section>`,
  );
}
page(
  "开合之间",
  "",
  "<div class='cover'><img src='shell.webp'><div><small><em>iPhone Duo 手机壳　/　28 天试点</em></small><h1>合上，握得住。<br>展开，放得开。</h1><p>用三个日常动作，把一条短片、一次到店和一笔订单连起来。</p></div></div>",
  "dark",
);
page(
  "上市决策  /  试点范围",
  "先验证试装能否带来有效订单。",
  `<p class="lead">首发用 28 天在一座城市、一家门店和一个线上店铺跑通购买流程。策划覆盖内容、试装、成交追踪和预算分配。</p>` +
    steps([
      ["目标顾客", "优先触达第一次买折叠屏保护壳的人。换壳用户带旧壳到店，在同一台手机上对比前框和开合。"],
      ["创意与渠道", "握、滑、开合。小红书发清单，抖音演示，门店让顾客自己试，线上店铺承接同款订单。"],
      [
        "投入上限",
        "首发营销预算规划 6 万元。媒体费 1.5 万元先启用 3,000 元测两个开场，其余按有效订单成本分批审批。",
      ],
      [
        "决策依据",
        "主看试装后七日有效支付率，另看线上直接成交。获单成本超出单笔贡献或出现集中错购时暂停加投。",
      ],
    ]),
);
page(
  "策略  /  购买决策",
  "先开合，再选壳。",
  pair(
    "hold",
    `<p class="pitch">装上壳以后，<br>我还能按习惯用手机吗？</p><p>这是一项待验证的购买顾虑。先邀请首次购买和换壳用户各 5 位，在原机上试握、滑动、开合，不提示答案。记录他们第一次停顿、重试或询问的地方。</p><p>试点以单城、一家合作门店和一个电商店铺为范围。主目标是完成试装后的有效支付，线上另看适配页到成交的转化。</p>`,
  ),
);
page(
  "定位  /  用户路径",
  "同一套动作，回答两类顾虑。",
  `<p class="lead">请顾客用自己的手机试一副分体壳。试装前先核对量产样的前框、背壳和适配条件。</p>` +
    steps([
      [
        "首次购买　/　先学会看",
        "从小红书清单进来。用拇指试外屏边缘，确认机型和前框位置。首次安装前先看部件图与顺序。",
      ],
      [
        "已有旧壳　/　同机比较",
        "带着常用的膜和旧壳到店，同一双手重复相同动作。记录握持位置、边缘触感和转轴间隙。",
      ],
      ["线上下单　/　减少错选", "详情页依次展示适配机型、配件清单和带壳开合。没有核实的贴膜组合不承诺兼容。"],
      [
        "进店试装　/　带走款式",
        "先征得试装同意。试完发一张带款式和来源的体验卡，顾客可到店购买或回家继续选。",
      ],
    ]),
  "orange",
);
page(
  "协同  /  渠道交接",
  "四个渠道，一条试壳路径。",
  rows(journey.map(({ cn }) => [cn[0] + "　/　" + cn[1], cn[2]])) +
    '<p style="margin-top:20px">小红书与抖音分别记录内容来源。试装码只记款式和门店，支付时关联订单，保留初次接触渠道供复盘。</p>',
);
page(
  "视觉  /  创意规则",
  "把开合的中缝，留在每一张画面里。",
  pair(
    "open",
    `<h3>颜色给产品，动作给人。</h3><p>用深色背景衬托信号橙，侧光扫过背壳纹理。产品静物交代部件，手部近景交代尺度，开合镜头完整交代转轴附近的变化。</p><h3>同一个折点，三种比例。</h3><p>竖屏把转轴放在中央，横版以转轴连接文案与产品，门店用折面海报接续同一条线。数字物料保留平台控件的安全区。</p>`,
  ),
  "dark",
);
page(
  "制作  /  15 秒分镜",
  "前六秒讲明结构，中间六秒不切镜。",
  `<div class="board">${shots.map(({ image, time, cn }) => `<div><img src="${image}.webp"/><em>${time} s</em><h3>${cn[0]}</h3><p>${cn[1]}</p><small>${cn[2]}</small></div>`).join("")}</div>`,
  "dark",
);
page(
  "传播  /  小红书",
  "三张试壳清单，存进手机带到店里。",
  `<div class="grid">${cards.map(([name, title, , body]) => `<figure><img src="${name}.jpg"/><figcaption>${body}</figcaption></figure>`).join("")}</div>`,
);
page(
  "传播  /  创作者简报",
  "让创作者演示自己每天的动作。",
  steps([
    [
      "数码类　/　结构与操作",
      "交一条 9∶16、15 秒实机演示和一条无字净版。拍清前框、按键和开合，不加速，不用手遮住转轴。",
    ],
    [
      "生活方式类　/　日常握持",
      "用通勤时拿手机的习惯动作开场，配一组 3∶4 图文。交代手握位置和贴膜条件，保留真实使用分歧。",
    ],
    [
      "双版本　/　只替换前三秒",
      "A 版先拍指腹与背纹，B 版先拍转轴。两版其余剪辑、落地页、受众、时段和预算一致。附对应来源链接。",
    ],
    [
      "验收　/　先看访问质量",
      "有效访问定义为打开商品页并看过适配说明的去重访客。以每千次曝光的有效访问数比较开场，再核对支付和退货。样本不足时继续观察。",
    ],
  ]) +
    `<p style="margin-top:38px">建议发帖题目「${channels[0].cn[1]}」　发布前确认合作标注、授权期限、可投放范围和音乐使用权。</p>`,
);
page(
  "转化  /  门店试装",
  "留一张试装台，接住线上没有回答的问题。",
  pair(
    "retail",
    `<h3>店员开场</h3><p>“${channels[2].cn[2]}”</p><h3>试装交接</h3><p>先认机型和贴膜，取得同意后按说明安装。出现阻力时立即停下。桌面保留样机、部件和折页，顾客可自己操作。</p><h3>离店以后</h3><p>提供单次体验码，链接到所试款式。记录类型与顾虑，顾客无需留下姓名或联系方式。</p>`,
  ),
  "dark",
);
page(
  "现场执行  /  试装台",
  "一面对顾客，一面给店员。",
  `<div style="display:grid;grid-template-columns:338px 338px 1fr;gap:38px;align-items:center"><img src="counter.jpg"><img src="staff.jpg"><div><h3>开店</h3><p>两页分别按 A4 单面打印。橙色指引放入桌牌，工作单留给当班店员。测试门店码与收银记录。</p><h3 style="margin-top:24px">营业</h3><p>完成三步再发码。未完成单列原因，遇阻即停。前台按时段汇总顾虑，不采集顾客个人信息。</p><h3 style="margin-top:24px">闭店</h3><p>核对试装与发码数量，交接异常款式。次日更新适配说明，同步给达人与客服。</p></div></div>`,
  "dark",
);
page(
  "承接  /  电商详情",
  "首屏先说适配，再回答怎么装。",
  rows([
    [
      "首屏　/　适用机型",
      "标题建议「iPhone Duo 手机壳 · 前框与背壳」。选择机型和款式后回显所选组合。缺少实测的适配信息先标待确认。",
    ],
    [
      "第二屏　/　开盒清单",
      "把前框、背壳、随附配件逐一平铺并标注方向，镜头开孔与按键各给一张近照。清单与实际发货内容逐项核对。",
    ],
    [
      "第三屏　/　操作演示",
      "给安装顺序、拆卸提示和连续开合演示。给贴膜用户单独展示测试过的组合，避免把个体体验写成普遍保证。",
    ],
    [
      "第四屏　/　售后回流",
      "按错选机型、贴膜干涉、操作不便和其他分类。每周把最常见的问题放回商品页对应位置，并同步更新客服答复。",
    ],
  ]),
);
page(
  "项目管理  /  节奏",
  "28 天，用四次判断控制投入。",
  phases
    .map(
      ({ days, cn }) =>
        `<div class="plan"><div><em>DAY　${days}</em><h3>${cn[0]}</h3></div><div><b>${cn[1]}</b><p>${cn[2]}</p></div><p>${cn[3]}</p></div>`,
    )
    .join(""),
  "dark",
);
page(
  "费用  /  人民币试算",
  "首发营销预算　¥ 60,000",
  `<p class="lead">以下为均衡验证情景，仅作规划。费用不含产品成本、库存、平台佣金。确认样机与报价后再锁定支出。</p><div class="line">${spend.plans[0].mix.map((v, i) => `<i style="width:${v}%;background:${["#ec5715", "#b76739", "#171515", "#80726d", "#c8bfb5"][i]}"></i>`).join("")}</div>` +
    spend.plans[0].mix
      .map(
        (v, i) =>
          `<div class="budget"><b>${spend.categories.cn[i]}</b><span>${v}%</span><span>¥ ${((v * spend.baseline) / 100).toLocaleString("en-US")}</span><span>${["主视觉、短片两版、试壳清单", "数码与生活方式创作者、素材授权", "开场对照测试与优胜版本推广", "折面海报、桌牌、试装人员与物流", "补拍、物料重印或额外客服支持"][i]}</span></div>`,
      )
      .join("") +
    `<p style="margin-top:22px">先用媒体预算的 20% 等额测试两个开场，各 1,500 元。其余 12,000 元视有效访问、实际订单及售后反馈分批使用。</p>`,
);
page(
  "财务  /  订单门槛",
  "卖出多少单，才能覆盖首发费用？",
  `<p class="lead">单笔贡献取实收扣除商品、履约、渠道费用及售后损耗后的金额，尚未扣营销费。按全额使用 6 万元规划，以下是三档测算。</p>` +
    [60, 100, 150]
      .map(
        (value) =>
          `<div class="row"><h3>每单贡献　¥ ${value}</h3><p>需要 ${Math.ceil(spend.baseline / value).toLocaleString("en-US")} 笔新增有效订单，才能覆盖首发营销费用。</p></div>`,
      )
      .join("") +
    '<p style="margin-top:30px">定价和成本确定后用实际贡献重算。归因订单可能包含原本就会成交的订单，不能直接视为增量。预算放大前，保留未投放的对照人群评估新增成交。</p>',
  "dark",
);
page(
  "复盘  /  数据口径",
  "一笔订单，只计一次。",
  steps([
    [
      "来源　/　标记三个入口",
      "达人链接记录渠道、作者和版本。门店试装码关联门店与款式。电商自然访问单列。仅保存分析所需字段。",
    ],
    [
      "去重　/　以订单号为准",
      "试装码优先于达人链接，后者记协助。无试装码时按七天内最后一次有效渠道点击归属。无法匹配的订单列为未归因。",
    ],
    [
      "试装转化率",
      "七天内带来支付且未全额退款的试装码数 ÷ 同批发出的有效试装码数。一张码只计一次，等退货期结束再比较。",
    ],
    [
      "渠道获单成本",
      "渠道直接费用 ÷ 该渠道去重有效支付订单数。没有订单时单列费用。只有获单成本可由单笔贡献覆盖，才考虑扩大投放。",
    ],
  ]),
  "orange",
);
page(
  "复盘  /  周会决策",
  "每次加投前，先查清流失在哪一步。",
  rows([
    [
      "曝光有了，访问少",
      "内容负责人核对短片开头、结尾入口和落地页首屏。每千次曝光的有效访问下降时先改一处，保留原版做对照。",
    ],
    [
      "到台多，试完少",
      "店长比对到台人次、完成三步人次和未完成原因。遇到集中贴膜干涉，暂停相应组合，交由产品确认。",
    ],
    [
      "加购多，支付少",
      "电商负责人核对库存、机型选项、运费和交期，再回看试装码能否返回所选款式。先处理断点再引流。",
    ],
    [
      "有成交，成本高",
      "运营按同批订单扣除全额退款，检查获单成本与单笔贡献。超出就暂停加投，退货期未结束或订单太少则延后判断。",
    ],
  ]) +
    '<p style="margin-top:16px">第 28 天先交阶段复盘。末批试装满七天且相关订单过退货期后，补交渠道结算与扩量建议。</p>',
);
page(
  "上线  /  审核清单",
  "样机、物料、订单，逐项验收。",
  rows([
    [
      "产品与供应",
      "确认品牌名、样机版本、机型与贴膜兼容、材质和色号。核对安装方法、出货时间、定价、库存及退换政策。",
    ],
    [
      "内容与证明",
      "销售页采用量产样实拍。握持与开合主张须经试装验证。防摔高度、磁吸性能、重量和耐久性均需对应测试资料。",
    ],
    [
      "门店与数据",
      "确认门店场次、话术、来源链接和体验码。上线前用测试订单走一遍试装、支付、取消及退款，检查归因与去重。",
    ],
    ["投放与授权", "确认各项报价、合作披露、图片和音乐授权。首批只上验证通过的组合，其余内容暂缓发布。"],
  ]) +
    `<p style="margin-top:12px;font-size:18px"><a href="${reference}">机型参考　Apple 中国大陆 · iPhone Duo</a>　　　视觉制作　产品与空间采用 AI 辅助效果图，量产细节以上架实拍为准。</p>`,
  "dark",
);
async function exportPDF(browser, css, content, name, width, height) {
  const p = await browser.newPage({ viewport: { width, height } });
  const fs = require("node:fs");
  const scratch = path.resolve(__dirname, "../../.tools/folio/ops");
  fs.mkdirSync(scratch, { recursive: true });
  // Use JPEG in the printable files so the browser won't embed full lossless bitmaps.
  for (const image of ["shell", "open", "hold", "retail", "action"]) {
    const temp = path.join(scratch, image + "-print.jpg");
    await require("sharp")(path.join(root, image + ".webp"))
      .jpeg({ quality: 91 })
      .toFile(temp);
    content = content.replaceAll(image + ".webp", pathToFileURL(temp).href);
  }
  const file = path.join(scratch, name + ".html");
  fs.writeFileSync(
    file,
    `<!doctype html><html lang="zh-CN"><head><base href="${pathToFileURL(root + "/").href}"><meta charset="utf-8"><title>开合之间 · iPhone Duo 手机壳｜李阳</title><style>${css}</style></head><body>${content}</body></html>`,
  );
  await p.goto(pathToFileURL(file).href);
  await p.evaluate(async () => {
    await Promise.all([...document.images].map((i) => i.decode()));
    await document.fonts.ready;
  });
  const overflow = await p.evaluate(() =>
    [...document.querySelectorAll("section")].flatMap((s, i) => {
      const gap =
        s.querySelector("footer").getBoundingClientRect().top -
        Math.max(
          ...[...s.querySelectorAll("main,main *, .info")].map((e) => e.getBoundingClientRect().bottom),
        );
      return gap < 12 || s.scrollWidth > s.clientWidth ? [[i + 1, gap]] : [];
    }),
  );
  if (overflow.length) throw Error("Check layout " + JSON.stringify(overflow));
  const previews = {
    "trial-cards": cards.map(([name]) => name),
    "store-kit": ["counter", "staff"],
    "channel-art": channels.flatMap((c) => c.art),
    "duo-campaign": ["deck"],
  };
  for (const [i, item] of previews[name].entries()) {
    await p
      .locator("section")
      .nth(i)
      .screenshot({ path: path.join(root, item + ".jpg"), quality: 92 });
  }
  await p.pdf({
    path: path.join(root, name + ".pdf"),
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
  });
  await p.close();
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    await exportPDF(b, postStyle, posters, "trial-cards", 900, 1200);
    await exportPDF(b, counterStyle, fieldbook, "store-kit", 794, 1123);
    await exportPDF(b, creativeStyle, creative, "channel-art", 1400, 1600);
    await exportPDF(
      b,
      deckStyle,
      pages.join("").replaceAll("TOTAL", pages.length),
      "duo-campaign",
      1440,
      900,
    );
  } finally {
    await b.close();
  }
})();
