// Rebuild the local print and web assets with Node + Playwright (no running site needed).
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url");
const stories = require("./proposals.cjs");
const root = path.resolve(__dirname, "../../public/portfolio/events");
const output = path.join(root, "proposals");
const css = fs.readFileSync(path.join(__dirname, "proposals.css"), "utf8");
const two = (n) => String(n).padStart(2, "0");
const fern = Array.from({ length: 20 }, (_, i) =>
  [-1, 1]
    .map((sign) => {
      const w = Math.sin(((i + 2) / 22) * Math.PI) ** 0.64 * (1.22 - i * 0.023);
      return (
        '<path transform="translate(0 ' +
        (-i * 14 + (sign === 1 ? 5 : 0)) +
        ") scale(" +
        sign * w +
        " " +
        w +
        ") rotate(" +
        -i * 0.8 +
        ')" d="M0 0 Q17-15 45-21 L39-16 Q74-28 109-59 Q93-31 68-22 L78-23 Q54-7 0 0"/>'
      );
    })
    .join(""),
).join("");
const marks = {
  slope: '<circle cx="37" cy="45" r="18"/><circle cx="37" cy="95" r="18"/><path d="M0 300L400 110V300Z"/>',
  fold: '<circle cx="150" cy="134" r="134" fill="#e83519"/><path d="M10 298v-64h95v-59h95v-57h95V59h95v239Z"/>',
  moss: '<g transform="translate(163 295) rotate(16)"><path d="M-3 5L0-283 3 5Z"/>' + fern + "</g>",
};
const mark = (k) => '<svg viewBox="0 0 400 300" fill="currentColor" class="mark">' + marks[k] + "</svg>";
const floor = {
  slope:
    '<path d="M48 174V43H552V174H460V129H140V174Z M65 56H535V74H65ZM77 92H128V125H77ZM472 92H523V125H472Z"/>' +
    [195, 300, 405]
      .map(
        (x) =>
          '<circle cx="' +
          x +
          '" cy="98" r="16"/><circle cx="' +
          x +
          '" cy="98" r="9"/><circle cx="' +
          x +
          '" cy="257" r="19"/><circle cx="' +
          x +
          '" cy="257" r="15"/>',
      )
      .join("") +
    '<path d="M30 294q30-9 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0"/>',
  fold:
    Array.from(
      { length: 6 },
      (_, i) =>
        '<g transform="translate(' +
        (42 + i * 86) +
        ' 0)"><path d="M0 72l43-37 43 37M0 80l43-37 43 37M0 250h86v34H0z M10 255h65v23H10Z"/>' +
        (i !== 1 && i !== 4 ? '<path d="M4 138h78v30H4zM17 143h24v20H17zM54 143h19v18H54z"/>' : "") +
        "</g>",
    ).join("") +
    Array.from({ length: 8 }, (_, i) => '<circle cx="' + (75 + i * 64) + '" cy="300" r="8"/>').join(""),
  moss:
    '<path d="M32 237V27H568V296H141 M40 51q26 20 52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0t52 0M50 153h128v30H50zM217 119h150v30H217zM425 153h114v30H425z"/>' +
    [0, 1, 2, 3, 4]
      .map((i) => '<ellipse transform="rotate(' + i * 72 + ' 294 225)" cx="295" cy="201" rx="39" ry="42"/>')
      .join("") +
    '<circle cx="294" cy="225" r="12"/>',
};
const routes = {
  slope: [
    "M20 211H109C195 211 215 166 300 166S390 211 492 211H580",
    [
      [109, 211],
      [300, 166],
      [492, 211],
    ],
  ],
  fold: [
    "M15 110H94L197 210H402L506 110H580",
    [
      [94, 110],
      [305, 210],
      [506, 110],
    ],
  ],
  moss: [
    "M52 287Q61 201 102 201C220 204 165 91 293 91S374 201 492 201H587",
    [
      [102, 201],
      [293, 91],
      [492, 201],
    ],
  ],
};
function plan(k) {
  const [route, points] = routes[k];
  return (
    '<svg viewBox="0 0 600 330" class="map" fill="none"><g stroke="currentColor" stroke-width="1.2" opacity=".54">' +
    floor[k] +
    '</g><path d="' +
    route +
    '" stroke="currentColor" stroke-dasharray="4 4" stroke-width="2.4"/>' +
    points
      .map(
        ([x, y], i) =>
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="22" fill="currentColor"/><text text-anchor="middle" x="' +
          x +
          '" y="' +
          (y + 6) +
          '" font-family="Arial" font-weight="bold" font-size="16" fill="var(--on)">' +
          two(i + 1) +
          "</text>",
      )
      .join("") +
    "</svg>"
  );
}
function poster(k, p) {
  return (
    '<div class="poster"><div class="word">' +
    p.name +
    "</div>" +
    mark(k) +
    "<b>" +
    p.line +
    "</b><small>" +
    p.tagline +
    '</small><div class="posterFoot">' +
    p.facts[1] +
    "<br>" +
    p.facts[0] +
    "</div></div>"
  );
}
function render(k, p) {
  const pic = (suffix = "", cls = "") =>
    '<img class="' + cls + '" src="' + k + suffix + (suffix === "-print" ? ".svg" : ".jpg") + '">';
  const labels = [
    "Overview",
    "Audience & strategy",
    "Visual identity",
    "Visitor journey",
    "Objects & print",
    "Launch plan",
  ];
  const cn = ["活动概览", "背景与策略", "概念与主视觉", "空间与动线", "线下物料", "传播与评估"];
  const rows = (arr) =>
    arr.map(([title, detail]) => "<div><b>" + title + "</b><p>" + detail + "</p></div>").join("");
  function sheet(n, title, body) {
    return (
      '<section><main class="p' +
      n +
      '"><header><strong>' +
      p.name +
      "</strong><span>" +
      cn[n - 1] +
      "　/　" +
      labels[n - 1] +
      "</span><em>" +
      two(n) +
      "　/　06</em></header>" +
      (title ? "<h1>" + title + "</h1>" : "") +
      body +
      "<footer><span>LEO LI　 /　" +
      p.en +
      "</span><span>虚构品牌概念提案　 ·　 AI 辅助效果图</span></footer></main></section>"
    );
  }
  const total = p.budget.reduce((s, [_, v]) => s + v, 0);
  const dollars = (n) => n.toLocaleString("en-US");
  const pages = [
    sheet(
      1,
      "",
      '<div class="cover"><div class="word">' +
        p.name +
        "</div>" +
        mark(k) +
        pic("", "hero") +
        '<div class="intro"><small>' +
        p.title +
        "</small><h1>" +
        p.line +
        "</h1><p>" +
        p.description +
        '</p></div></div><div class="facts">' +
        p.facts.map((v) => "<b>" + v + "</b>").join("") +
        "</div>",
    ),
    sheet(
      2,
      p.question,
      '<div class="strategy">' +
        pic("-visit") +
        '<div><p class="lede">' +
        p.problem +
        '</p><div class="pair">' +
        rows([
          ["目标来宾", p.audience],
          ["体验目标", p.goal],
        ]) +
        '</div></div></div><div class="principle"><h2>' +
        p.principle +
        '</h2><div class="three">' +
        rows(p.rules) +
        "</div></div>",
    ),
    sheet(
      3,
      p.visual,
      '<p class="art">' +
        p.art +
        '</p><div class="identity">' +
        poster(k, p) +
        '<div class="notes"><small>01　/　VISUAL SYSTEM</small><div class="pair">' +
        rows(p.choices) +
        '</div><small>02　/　COLOUR</small><div class="palette">' +
        p.colors
          .map(
            ([name, hex]) =>
              '<div><i style="background:' + hex + '"></i>' + name + "<span>" + hex + "</span></div>",
          )
          .join("") +
        "</div></div></div>",
    ),
    sheet(
      4,
      p.spatial,
      '<div class="measure"><small>' +
        p.footprint +
        "</small><small>平面示意　 /　 非施工图</small></div>" +
        plan(k) +
        '<div class="three stops">' +
        rows(p.stations) +
        '</div><div class="timing"><div><h2>当日安排</h2>' +
        p.hours.map(([h, b]) => "<p><b>" + h + "</b>" + b + "</p>").join("") +
        "</div><div><h2>人员与分流</h2><p>" +
        p.operation +
        "</p></div></div>",
    ),
    sheet(
      5,
      p.product,
      '<div class="objects">' +
        pic("-kit") +
        "<div><small>01　/　IN USE</small><p>" +
        p.kit +
        '</p></div></div><div class="proof"><div>' +
        pic("-print") +
        "<small>" +
        p.proof +
        '</small></div><div class="details">' +
        p.list.map(([s, v, d]) => "<div><b>" + s + "</b><small>" + v + "</small><p>" + d + "</p></div>").join("") +
        "</div></div>",
    ),
    sheet(
      6,
      p.promo,
      '<div class="launch"><div>' +
        pic("-pack") +
        "<small>" +
        p.caption +
        "</small>" +
        (k === "moss" ? "" : "<aside><small>" + p.en + "</small><b>" + p.call + "</b></aside>") +
        '</div><div class="phases">' +
        p.stages
          .map(([when, name, d]) => "<div><b>" + name + "</b><small>" + when + "</small><p>" + d + "</p></div>")
          .join("") +
        '</div></div><div class="budget"><div><small>试办费用估算　/　HKD</small><h2>HK$ ' +
        dollars(total) +
        '</h2></div><div class="costs">' +
        p.budget.map(([label, amount]) => "<span>" + label + "<b>" + dollars(amount) + "</b></span>").join("") +
        '</div></div><div class="metric"><b>评估方式</b><p>' +
        p.metric +
        "</p></div>",
    ),
  ];
  return (
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>' +
    p.name +
    " · " +
    p.title +
    '</title><base href="' +
    pathToFileURL(root + "/").href +
    '"><style>' +
    css +
    '</style><body class="' +
    k +
    '">' +
    pages.join("") +
    "</body></html>"
  );
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  const cache = path.resolve(__dirname, "../../.tools/event-proofs");
  fs.mkdirSync(cache, { recursive: true });
  try {
    for (const [key, story] of Object.entries(stories)) {
      const file = path.join(cache, key + ".html"),
        dir = path.join(output, key);
      fs.writeFileSync(file, render(key, story));
      fs.mkdirSync(dir, { recursive: true });
      for (const preview of [false, true]) {
        const page = await browser.newPage({
          viewport: { width: 1055, height: 1491 },
          deviceScaleFactor: preview ? 0.47 : 1.4,
        });
        await page.goto(pathToFileURL(file).href);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map((i) => i.decode()));
        });
        if (!preview) {
          const errors = await page.evaluate(() =>
            [...document.querySelectorAll("main")].flatMap((board, i) => {
              const footer = board.querySelector("footer").getBoundingClientRect();
              const last =
                footer.top - board.querySelector("footer").previousElementSibling.getBoundingClientRect().bottom;
              const over = [...board.querySelectorAll("p,b,small,h1,h2,.word,div")]
                .filter(
                  (el) =>
                    el.scrollHeight > el.clientHeight + 3 &&
                    el.clientHeight > 0 &&
                    !el.matches(".cover,.poster,.word"),
                )
                .concat(
                  [...board.querySelectorAll(".word")].filter((el) => {
                    const r = document.createRange();
                    r.selectNodeContents(el);
                    return r.getBoundingClientRect().right > el.parentElement.getBoundingClientRect().right + 1;
                  }),
                )
                .map((el) => el.className || el.innerText.slice(0, 12));
              return last < 10 || over.length ? [{ page: i + 1, last, over }] : [];
            }),
          );
          console.log(key, "inspect layout", JSON.stringify(errors));
          await page.pdf({
            path: path.join(dir, key + ".pdf"),
            printBackground: true,
            preferCSSPageSize: true,
            tagged: true,
          });
        }
        const boards = page.locator("main");
        for (let i = 0; i < 6; i++)
          await boards
            .nth(i)
            .screenshot({
              path: path.join(dir, two(i + 1) + (preview ? "-sm" : "") + ".jpg"),
              type: "jpeg",
              quality: preview ? 82 : 94,
            });
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
