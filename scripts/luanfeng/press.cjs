// Render the campaign layouts from the 25 original plates. Run from the repo root
// using the same PLAYWRIGHT_MODULE and CHROME_PATH as the browser checks.
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve("public/portfolio/strategy/luanfeng");
const scratch = path.resolve(".tools/folio/luanfeng");
const format = (i) => String(i).padStart(2, "0");
const src = (i) => pathToFileURL(path.join(root, format(i) + ".jpg")).href;
// Each window is measured on the supplied plate, so the jewellery stays in proportion.
function plate(i, x, y, w, h, width) {
  const full = [0, 1580, 1580, 1200, 1580, 1580, 1580, 1200, 1200, 1200, 1580][i] || (i === 20 ? 1200 : 800);
  return `<div class="plate" style="width:${width}px;height:${(width * h) / w}px"><img src="${src(i)}" style="width:${(100 * full) / w}%;left:${(-100 * x) / w}%;top:${(-100 * y) / h}%" /></div>`;
}
const base = `
*{box-sizing:border-box;margin:0}
body{font:24px/1.6 "PingFang SC",sans-serif;background:#191919;-webkit-print-color-adjust:exact;print-color-adjust:exact}
section,.plate{overflow:hidden;position:relative}
.plate img{position:absolute;max-width:none;display:block}
section{isolation:isolate;color:#f7e6c6}
h1,h2,h3,em,.poem,.brand{font-family:"Baskerville","Songti SC",serif;font-weight:400;font-style:normal}
small,.mono{font:17px/1.3 "SFMono-Regular",monospace;letter-spacing:.08em}
.brand{font-size:26px;letter-spacing:.24em}
small,.brand{display:block}
.rail{display:flex;align-items:center;justify-content:space-between}
`;
const css =
  base +
  `
.poster{width:900px;height:1350px;background:#7c1511}
.poster .plate{position:absolute;inset:0;z-index:-2}
.poster:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#43100b60,transparent 52%),linear-gradient(0deg,#360504be,transparent 27%)}
.poster h1{writing-mode:vertical-rl;font-size:110px;line-height:1.08;letter-spacing:.15em}
.poster .poem{font-size:28px;writing-mode:vertical-rl;letter-spacing:.11em;line-height:1.65;padding:10px 0}
.poster .verse{display:flex;gap:30px;position:absolute;top:100px;left:60px}
.poster .rail{border-top:1px solid #f7e6c6a1;padding-top:21px;position:absolute;bottom:46px;inset-inline:55px}
.panel{width:810px;height:1080px;padding:55px;background:#f5efde;color:#5b1910}
.panel .rail:first-child{border-bottom:1px solid;padding-bottom:22px}
.panel .rail:last-child{border-top:1px solid;padding-top:19px;position:absolute;bottom:42px;inset-inline:55px}
.panel h1{font-size:75px;line-height:1.35;letter-spacing:.045em}
.panel p{line-height:1.72;font-size:26px;letter-spacing:.03em}
.panel .plate{margin-block:28px}
.panel:nth-child(2){background:#741810;color:#fbebcc}
.panel:nth-child(2) h1{margin:40px 0 18px}
.panel:nth-child(2) .plate{margin-top:37px}
.panel:nth-child(3){background:#17323c;color:#efdfbe}
.panel:nth-child(3) .plate{margin:35px 0 35px}
.panel:nth-child(3) h1{font-size:71px}
.panel:nth-child(7) .plate{margin:20px 0 12px;mix-blend-mode:multiply}
.panel:nth-child(7) h1{margin:45px 0 18px}
.panel .brand{font-size:24px}
.portrait{background:#74221e;color:#fff1cd}
.portrait:nth-child(5){background:#291412}
.portrait:nth-child(6){background:#5d100e}
.portrait .plate{margin:32px 0 30px}
.portrait h1{font-size:64px;margin-bottom:14px}
.card{width:1200px;height:750px;background:#f5ebd5;color:#6b1d16;padding:50px 60px}
.card .rail{border-bottom:1px solid;padding-bottom:22px}
.card .pair{display:grid;grid-template-columns:1fr 1fr;margin-top:46px}
.card .pair>div{padding:0 40px}
.card .pair>div+div{border-left:1px solid #801e1644;padding-right:0}
.card .plate{mix-blend-mode:multiply}
.card h2{font-size:45px;letter-spacing:.045em;margin:20px 0 12px}
.card p{font-size:23px;line-height:1.68;color:#593d29}
.card .pair small{margin-top:15px}
`;
const top = (n) =>
  `<div class="rail"><div class="brand">吾往　鸾凤和鸣</div><small>WU WANG　/　0${n} — 06</small></div>`;
const end = (left, right) =>
  `<div class="rail"><div class="brand">${left}</div><small>${right}</small></div>`;
const layouts = [
  [
    "poster",
    `<section class="poster">${plate(6, 86, 894, 1370, 1700, 1090)}
 <div class="verse"><div class="poem">欢喜和自己的独处<br>也期待意外的相逢</div><h1>鸾凤和鸣</h1></div>
 ${end("吾往国风首饰", "LUAN FENG HE MING　　/　　WU WANG")}</section>`,
  ],
  [
    "story-1",
    `<section class="panel">${top(1)}
 <h1>一眼，认出鸾凤。</h1><p>从织纹到簪首，认一认那道细长的凤眼。<br>弯起的眼尾，顺着发髻向上挑。</p>
 <div style="display:flex;gap:16px">${plate(3, 64, 566, 272, 460, 265)}${plate(4, 597, 888, 562, 616, 419)}</div>
 ${end("有凤来仪　发簪", "01　/　THE EYE")}</section>`,
  ],
  [
    "story-2",
    `<section class="panel">${top(2)}
 ${plate(2, 302, 340, 1090, 774, 700)}
 <h1>今夜，添一串珠光。</h1>
 <p>独自出门，留一只凤在发间。<br>赴约前，扣上珍珠流苏，转身便有了光。</p>
 ${end("有凤来仪　发簪", "02　/　THE TASSEL")}</section>`,
  ],
  ...[
    [
      18,
      25,
      "含嫣",
      "牡丹，落在耳边。",
      "耳钉贴着耳垂，藏住一只鸾凤。",
      "挂上牡丹，三束细穗随脚步轻摇。",
      "PEONY DROPS",
    ],
    [
      21,
      0,
      "瑶台信",
      "红玛瑙，缀成两行。",
      "把头发拢到耳后，露出展翅的鸾凤。",
      "再将两列红珠，垂到衣领旁。",
      "RED AGATE",
    ],
    [
      15,
      75,
      "入云端",
      "让光，顺着凤羽走。",
      "沿着卷草，找到一枚火焰般的凤羽。",
      "领口下的三点光，随呼吸起落。",
      "CLOUDS",
    ],
  ].map(([pic, y, name, title, a, b, en], i) => [
    `story-${i + 3}`,
    `<section class="panel portrait">${top(i + 3)}
 ${plate(pic, 0, y, 800, 562, 700)}<h1>${title}</h1><p>${a}<br>${b}</p>
 ${end(name + (i === 2 ? "　项链" : "　耳饰"), "0" + (i + 3) + "　/　" + en)}</section>`,
  ]),
  [
    "story-6",
    `<section class="panel">${top(6)}
 <h1>花开在衣领之上。</h1>
 <p>鸾凤从左侧飞来，牡丹在另一头盛开。<br>让它们之间的那道弧，落在你的领口。</p>
 ${plate(10, 22, 1022, 1536, 909, 700)}
 ${end("凤栖花　项链", "06　/　THE PEONY")}</section>`,
  ],
  [
    "counter",
    `<section class="card">
 ${end("吾往　鸾凤和鸣", "试戴手札　　/　　FITTING NOTES")}
 <div class="pair"><div>${plate(4, 545, 903, 1034, 556, 458)}
 <small>01　 /　HAIRPIN</small><h2>发间，添一缕光。</h2><p>先试「有凤来仪」单簪，看凤首的位置。<br>再扣上流苏，转头看看珠串落在哪里。</p></div>
 <div style="padding-left:45px"><div style="display:flex;gap:8px">${plate(18, 185, 110, 500, 538, 225)}${plate(21, 110, 0, 568, 611, 225)}</div>
 <small>02　 /　EARRINGS</small><h2>耳畔，试一长一短。</h2><p>「含嫣」的牡丹短穗与「瑶台信」的<br>红玛瑙长穗，选哪一对配今天的衣领？</p></div></div>
 </section>`,
  ],
  [
    "necklines",
    `<section class="card">
 ${end("吾往　鸾凤和鸣", "试戴手札　　/　　NECKLINES")}
 <div class="pair"><div>${plate(15, 12, 131, 775, 418, 458)}
 <small>01　 /　入云端</small><h2>颈间，循一条线。</h2><p>先穿一件素色上衣，沿着卷草找凤羽。<br>轻轻侧身，看看三点光落在什么地方。</p></div>
 <div>${plate(10, 22, 1094, 1536, 831, 458)}
 <small>02　 /　凤栖花</small><h2>领口，留一朵花。</h2><p>试戴「凤栖花」，先在镜中看全身。<br>走近一步，看看牡丹和衣领之间的留白。</p></div></div>
 </section>`,
  ],
];
async function generate(name, html, render) {
  fs.mkdirSync(scratch, { recursive: true });
  const file = path.join(scratch, name + ".html");
  fs.writeFileSync(file, html);
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (i) => i.decode()));
    });
    await render(page);
  } finally {
    await browser.close();
  }
}
if (require.main === module)
  generate(
    "proofs",
    `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>${css}</style><body>${layouts.map((x) => x[1]).join("")}</body></html>`,
    async (page) => {
      for (const [i, [name]] of layouts.entries()) {
        const el = page.locator("section").nth(i);
        await el.screenshot({ path: path.join(root, name + ".jpg"), quality: 95 });
      }
    },
  );
module.exports = { plate, base, generate, root, layouts };
