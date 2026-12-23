// After press.cjs, render the same source material and writing as the website.
// Node 22.18+ can load the shared TypeScript data without a transpilation step.
const { plate, base, generate, root } = require("./press.cjs");
const { sources, pieces, profiles, sceneNotes, plan } = require("../../data/luanfeng.ts");
const { pathToFileURL } = require("node:url"),
  path = require("node:path");
const style =
  base +
  `
@page{size:1440px 900px;margin:0}
section{break-after:page;width:1440px;height:900px;background:#f5eedf;color:#311d17;padding:54px 74px}
section:last-of-type{break-after:auto}
.red{background:#651910;color:#f8e8cc}
.ink{background:#141b1d;color:#f6e8d4}
header,footer{display:flex;align-items:center;justify-content:space-between}
header{border-bottom:1px solid #93644077;padding-bottom:19px;margin-bottom:38px}
footer{position:absolute;bottom:38px;left:74px;right:74px;opacity:.82;font:17px/1.5 "PingFang SC";letter-spacing:.045em}
p{font-size:23px;line-height:1.78}
h1{font:400 108px/1.25 "Songti SC";letter-spacing:.15em;margin:16px 0 40px}
h2{font:400 54px/1.32 "Songti SC";margin:0 0 35px}
h3{font-size:32px;line-height:1.52;margin-bottom:14px}
h4{font:400 26px/1.45 "Songti SC";margin-bottom:14px}
small{font-size:17px;letter-spacing:.1em}
img{display:block;max-width:100%}
a{color:inherit;text-underline-offset:5px}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:58px}
.thirds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:38px}
.thirds>div>img{object-fit:cover;width:100%;height:212px}
.thirds h3{font-size:30px;margin:14px 0 10px}
.thirds p{font-size:19px;line-height:1.55}.thirds h4{font-size:24px}
.thirds p+p{border-top:1px solid #b5865175;padding-top:12px;margin-top:16px}
.solo{display:grid;align-items:center;background:linear-gradient(115deg,#60120e,#912b1b);padding-left:96px}
.solo .plate{position:absolute;right:0;top:0;mask-image:linear-gradient(90deg,transparent,#000 26%)}
.solo article{z-index:2}
.solo .verse{font:34px/1.65 "Songti SC";letter-spacing:.08em}
.solo small{margin-top:106px}
.label{display:block;color:#a34a2d;font-size:18px;letter-spacing:.13em;margin-bottom:15px}
.ink .label,.red .label{color:#dfba85}
.rule{margin:28px 0;border:0;border-top:1px solid #b7875777}
.grid{display:flex;justify-content:space-between;align-items:center}
.fig{color:#f1d6ac;background:#711d16;padding:42px}
.fig h3{margin:0 0 32px}
.bar{display:flex;align-items:center;gap:20px;margin:14px 0}
.bar span{font-size:19px;width:116px}
.bar i{height:16px;background:#bf7360}
.bar i.warm{background:#f1d198}
.fig p{font-size:20px;color:#f0dcc8}
.detail{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-bottom:24px}
.detail img{width:100%;aspect-ratio:1;object-fit:contain;background:white}
.detail p{color:#6c4332;font-size:18px;padding-top:10px}
.product h2{font-size:48px;margin-bottom:20px}.product .pair h3{font-size:27px}.product .pair p{font-size:21px;line-height:1.65}.product header{margin-bottom:24px}.product .pair{grid-template-columns:.94fr 1.06fr;gap:48px}
.product .grid h3{font-size:23px}
.film img{width:100%;height:190px;object-fit:cover}
.film h4{margin-top:12px}
.film p{font-size:20px;line-height:1.6}
.film .label{margin:22px 0 10px}
.note{font-size:18px;opacity:.85}
.promo{display:flex;align-items:center;gap:100px;justify-content:center}
.promo img{box-shadow:0 18px 38px #1709071a}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.cards img{height:315px;width:auto}
.chart{display:grid;grid-template-columns:180px 1fr 1.2fr;gap:31px;padding-block:14px;border-top:1px solid #ad733d66;align-items:start}
.chart p,.chart strong{font-size:19px;line-height:1.5}
.chart strong{display:block;font-weight:500;margin-bottom:8px;color:#842b1a}
.chart small{font-size:14px;color:#834d35}
.chart h3{margin-bottom:4px}
`;
const pages = [];
const num = (n) => String(n).padStart(2, "0");
function add(key, title, body, theme = "", credit = "吾往国风首饰　 /　 鸾凤和鸣系列策略") {
  pages.push(
    `<section class="${theme}"><header><div class="brand">吾往　鸾凤和鸣</div><small>${key}</small></header>${title ? `<h2>${title}</h2>` : ""}${body}<footer><span>${credit}</span><small>LEO LI　　 /　　 ${num(pages.length + 1)}</small></footer></section>`,
  );
}
const img = (file) => `<img src="${pathToFileURL(path.resolve(root, file)).href}">`;
const photo = (i) => img(num(i) + ".jpg");
const still = (i) => img("../../chapters/luanfeng-" + i + ".webp");
const rule = '<hr class="rule">';
pages.push(`<section class="red solo">${plate(6, 92, 899, 1390, 1660, 850)}
 <article><div class="brand">吾往国风首饰　 /　 系列策略提案</div><h1>鸾凤和鸣</h1>
 <div class="verse">欢喜和自己的独处<br>也期待意外的相逢</div>
 <small>系列策略　 ·　 短片策划与拍摄　　 /　　 李阳　 LEO LI</small></article></section>`);
add(
  "01　 /　 POSITIONING",
  "一个人，也可以是「和鸣」的开始。",
  `<div class="pair"><div>
 <span class="label">系列定位</span><h3>给有独立审美的女性，一份可以继续佩戴的婚嫁纪念。</h3>
 <p>剧本里的她有自己的工作，也有独处的乐趣。我让她翻开书，在另一个时空遇到一个人。等她回到摄影棚，最先认出的，是那支曾经遗落的凤簪。</p>${rule}
 <span class="label">产品分工</span><p>「有凤来仪」记住相遇。两款耳饰用可拆卸的流苏切换长短。两条项链把凤形化成不同的弧线，让不盘发的人也能找到这一套首饰里的自己。</p></div>${plate(7, 68, 1050, 1064, 918, 620)}</div>`,
  "red",
  "创作依据　 /　《鸾凤和鸣剧本策划案》第二稿及系列实拍",
);
add(
  "02　 /　 MARKET",
  "一件婚嫁首饰，婚礼后还能戴多久？",
  `<div class="pair">
 <div class="fig"><h3>珠宝门店销售额占比</h3>
 ${[
   ["自戴", 27, 37],
   ["婚庆", 24, 19],
 ]
   .map(
     ([name, a, b]) =>
       `<p>${name}</p>${[a, b].map((v, i) => `<div class="bar"><span>${2024 + i} 上半年</span><i style="width:${v * 8}px" class="${i ? "warm" : ""}"></i><small>${v}%</small></div>`).join("")}`,
   )
   .join(rule)}
 </div><div><span class="label">行业参照　 /　 项目回看</span><p>2022 年，世界黄金协会与中国黄金报社调研了 59 座城市的 496 家零售商。自戴消费已贡献近四成零售收入。</p>
 ${rule}<h3>婚礼给了首饰一个被记住的时刻。</h3><p>2025 年上半年，受访门店的自戴销售占比较上年同期高 10 个百分点。婚嫁场景需要讲清楚为什么值得纪念，日常场景还要讲清楚为什么愿意再戴。</p><p style="margin-top:18px">建议首图保留婚嫁造型，第二张就展示取下流苏后的耳钉。用一次能看清的变化，回答两种场合的需要。</p></div>
 </div>`,
  "",
  "2025 年调研收集 576 份有效反馈。图中仅列两类场景，数据不代表吾往业绩。来源见末页。",
);
add(
  "03　 /　 AUDIENCE",
  "把三种选择，带到试戴镜前。",
  `<div class="thirds">${profiles
    .map(
      (r, i) => `<div>${i === 0 ? plate(1, 120, 355, 1340, 692, 404) : photo(i === 1 ? 22 : 25)}
 <h3>${r.cn[0]}</h3><h4>${r.cn[1]}</h4><p>${r.cn[3]}</p><p>${r.cn[4]}</p></div>`,
    )
    .join("")}</div>`,
  "ink",
  "基于产品与佩戴场景推演的用户画像，供试戴访谈验证。",
);
add(
  "04　 /　 MOTIFS",
  "把一只凤，从织物带到发间。",
  `<div class="pair">
 <div><div class="grid">${plate(3, 65, 380, 510, 663, 325)}${plate(4, 600, 904, 530, 576, 276)}</div><p style="margin-top:23px">发簪保留细长的凤眼与上扬的尾羽。侧面镜头沿着这道线走，观众能在人物转身前认出它。</p></div>
 <div><div class="grid">${plate(9, 145, 420, 412, 613, 280)}${plate(9, 658, 595, 416, 422, 300)}</div><p style="margin-top:23px">「凤栖花」取明代鸾纹织物的凤穿牡丹意象。原本上下分布的鸟与花，沿着领口横向展开。</p></div></div>`,
  "",
  "原始图案与设计手稿　 /　 吾往国风首饰",
);
for (const [i, item] of pieces.entries()) {
  add(
    "05　 /　 COLLECTION　　 " + num(i + 1) + " — 05",
    "",
    `<div class="grid"><h2>${item.name}　<em style="font-size:28px">${item.kind}</em></h2><span class="label">${item.cn[0]}</span></div>
 <div class="detail">${item.images.map((id, j) => `<div>${photo(id)}<p>${num(j + 1)}　 /　 ${j ? item.cn[j + 2] : "品牌效果图"}</p></div>`).join("")}</div>
 <div class="pair"><h3>${item.cn[1]}</h3><p>${item.cn[2]}</p></div>`,
    "product",
    "产品图与佩戴实拍　 /　 吾往国风首饰",
  );
}
add(
  "06　 /　 SCREENPLAY",
  "用发簪把两个时空系在一起。",
  `<div class="thirds">${[0, 1, 2]
    .map(
      (i) => `<div class="film">${still(i)}<h4>${["00:00　独处", "00:22　入画", "00:42　合奏"][i]}</h4>
 <span class="label">第二稿节选</span><p>「${sceneNotes[i].line}」</p>
 <span class="label">成片</span><p>${sceneNotes[i].cn}</p></div>`,
    )
    .join("")}</div>`,
  "ink",
  "系列剧情短片　 /　 影片策划、剧本与拍摄创作　 李阳",
);
add(
  "06　 /　 SCREENPLAY",
  "遗落的簪，重新回到她发间。",
  `<div class="pair">${[3, 4].map((i) => `<div class="film">${still(i)}<h4>${i === 3 ? "01:15　遗簪" : "01:34　重逢"}</h4><span class="label">第二稿节选</span><p>「${sceneNotes[i].line}」</p><span class="label">成片</span><p>${sceneNotes[i].cn}</p></div>`).join("")}</div>`,
  "ink",
  "第二稿写下跨越千年的爱恋。成片的末句回到「欢喜和自己的独处，也期待意外的相逢」。",
);
add(
  "07　 /　 CAMPAIGN",
  "",
  `<div class="promo"><div>${img("poster.jpg").replace("<img", '<img style="height:656px"')}</div><div style="max-width:495px"><h3>海报留住一个眼神，<br>试戴手札接住一个问题。</h3><p>从海报走向柜台，先选发间或耳畔，再选长短。习惯披发的人，可以从领口开始。</p><div class="grid" style="gap:12px;margin-top:35px">${img("counter.jpg").replace("<img", '<img width="240"')}${img("necklines.jpg").replace("<img", '<img width="240"')}</div></div></div>`,
  "red",
  "新编物料　 /　 主海报与柜台试戴卡",
);
add(
  "07　 /　 CAMPAIGN",
  "",
  `<div class="grid"><div style="width:397px"><span class="label">社交图文　 /　 六帧</span><h2>从一只凤眼，<br>走到五件首饰。</h2><p>第一张让纹样和簪首相认。此后每张只讲一件首饰，从发间移到耳畔，再从耳畔落到领口。</p>${rule}<p>建议末页引导读者选择常穿的衣领，查看正面与侧面的佩戴图。</p></div><div class="cards">${[1, 2, 3, 4, 5, 6].map((i) => img("story-" + i + ".jpg")).join("")}</div></div>`,
  "",
  "新编物料　 /　 以原版图文、效果图和佩戴实拍延展",
);
add(
  "08　 /　 ROLLOUT",
  "从看到系列，到亲手试戴。",
  plan
    .map(
      ({ cn: r }) =>
        `<div class="chart"><div><h3>${r[0]}</h3><small>${r[1]}</small></div><div><strong>${r[2]}</strong><p>${r[3]}</p></div><div><strong>${r[4]}</strong><p>${r[5]}</p><p>${r[6]}</p></div></div>`,
    )
    .join(""),
  "",
  "推广建议与验证方法　 /　 同一渠道、同一时间窗内按人去重。",
);
add(
  "09　 /　 SOURCES",
  "资料与分工",
  `<div class="pair"><div><span class="label">原项目</span><h3>吾往国风首饰　 /　 鸾凤和鸣</h3><p>李阳负责系列策略、品牌短片策划、剧本与拍摄创作。设计手稿、产品设计、摄影及系列原版图文来自吾往项目资料。</p>${rule}
 <p>《鸾凤和鸣剧本策划案》第二稿<br>《鸾凤和鸣》系列短片，约 2 分 13 秒<br>系列主视觉、款式资料及佩戴实拍，共 25 张</p>
 </div><div><span class="label">作品集补充提案</span><p>市场回看、用户画像、产品传播分工、新编物料与推广测试基于原项目重新整理。用户问句为情境推演，传播指标为验证建议。</p>${rule}
 <span class="label">数据来源　 /　 点击查阅</span><p>世界黄金协会、中国黄金报社</p>
 <p><a href="${sources.retail22}">《2022 年中国金饰市场趋势洞察》图 5</a></p>
 <p><a href="${sources.retail25}">《2025 年中国金饰零售市场洞察》图 9</a></p>
 <p class="note" style="margin-top:20px">两次调研用于回看行业消费场景。图表反映受访门店销售额结构，不能用于估算本系列材质、售价或实际销售表现。</p></div></div>`,
  "ink",
);
generate(
  "luanfeng-deck",
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>吾往国风首饰 · 鸾凤和鸣系列策略提案 ｜ 李阳</title><style>${style}</style><body>${pages.join("")}</body></html>`,
  async (page) => {
    const checks = await page.locator("section").evaluateAll((nodes) =>
      nodes.map((n, i) => [
        i + 1,
        Math.round(
          Math.max(
            ...Array.from(n.children)
              .filter((x) => x.tagName !== "FOOTER")
              .map((x) => x.getBoundingClientRect().bottom),
          ) - n.offsetTop,
        ),
      ]),
    );
    const overflow = checks.filter(([i, h]) => i > 1 && h > 820);
    if (overflow.length) throw new Error("Footer overlap " + JSON.stringify(overflow));
    await page.pdf({
      path: path.join(root, "wuwang-luanfeng.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
    });
  },
);
