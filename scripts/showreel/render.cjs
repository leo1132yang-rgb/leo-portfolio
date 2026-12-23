// Two-to-one scope master. All coordinates are in the 2160 x 1080 delivery space.
const { createCanvas, loadImage, Path2D } = require("@napi-rs/canvas");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const { once } = require("node:events");
const { cuts, file, temp } = require("./cuts.cjs");
const { drawLights } = require("./lights.cjs");
const chapters = require("../../data/showreel.json");
const W = 2160,
  H = 1080,
  fps = 24;
const canvas = createCanvas(W, H),
  ctx = canvas.getContext("2d");
const ink = "#070c10",
  paper = "#fff9eb",
  gold = "#ffab71",
  cn = "Songti SC",
  sans = "PingFang SC",
  roman = "Baskerville";
const clamp = (x) => Math.max(0, Math.min(1, x)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  mix = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => smooth((f - a) / (b - a));
function layer(a, job) {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  job();
  ctx.restore();
}
function rect(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}
function fade(x, y, X, Y, stops) {
  const c = ctx.createLinearGradient(x, y, X, Y);
  stops.forEach(([pos, color]) => c.addColorStop(pos, color));
  return c;
}
function glow(x, y, w, h, rgb, opacity) {
  layer(opacity, () => {
    ctx.translate(x, y);
    ctx.scale(w, h);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [p, a] of [
      [0, 1],
      [0.18, 0.72],
      [0.5, 0.27],
      [1, 0],
    ])
      g.addColorStop(p, "rgba(" + rgb + "," + a + ")");
    ctx.globalCompositeOperation = "screen";
    rect(-1, -1, 2, 2, g);
  });
}
function type(t, x, y, size, family, tracking = 0, color = paper, align = "left", style = "") {
  ctx.fillStyle = color;
  ctx.font = style + size + 'px "' + family + '"';
  ctx.textAlign = align;
  ctx.letterSpacing = tracking + "px";
  ctx.fillText(t, x, y);
}
function mark(x, y, r) {
  layer(1, () => {
    ctx.translate(x - r, y - r);
    ctx.scale(r / 20, r / 20);
    ctx.fillStyle = "#ff854e";
    ctx.fill(
      new Path2D(
        "M1 21a19 19 0 1 1 38 0zM1.4 24H38.6l-1.35 4H2.75zM4.7 31H35.3L32 34H8zM12 36.5H28Q20 40 12 36.5",
      ),
    );
  });
}
function titles(f, closing) {
  const a = closing ? ramp(f, 1052, 1076) : ramp(f, 6, 29) * (1 - ramp(f, 64, 82));
  if (!a) return;
  const u = closing ? (f - 1052) / 100 : f / 84;
  const center = closing ? 1080 : 600;
  layer(a, () => {
    ctx.translate(center, closing ? 552 : 523);
    const scale = 0.982 + 0.042 * u;
    ctx.scale(scale, scale);
    ctx.shadowColor = "#02081066";
    ctx.shadowBlur = 20;
    if (closing) mark(0, -229, 43);
    type("Leo", 49, 44, 242, roman, -9, paper, "right");
    type("Li", 81, 44, 242, roman, -7, paper, "left", "italic ");
    ctx.shadowBlur = 0;
    rect(-43, 107, 86, 3, gold);
    type("李阳作品集", 9, 209, 58, cn, 16, paper, "center");
    if (closing) type("HONG KONG", 4, 358, 29, roman, 10, "#f9dfbd", "center");
  });
}
// Hold each credit across the cut so the eye has time to settle.
function credit(f, start, end, x, y, title, label, role, size = 93) {
  const appear = ramp(f, start, start + 14),
    a = appear * (1 - ramp(f, end - 12, end));
  if (!a) return;
  layer(a, () => {
    ctx.translate(x, y + 15 * (1 - appear));
    ctx.shadowBlur = 13;
    ctx.shadowColor = "#010208a8";
    type(label, 4, -size - 39, 29, roman, 5, gold);
    type(title, 0, 0, size, cn, 6);
    type(role, 3, 84, 45, sans, 3, "#fff9ee");
  });
}
function crop(img, x, y, w, h, zoom = 1, ax = 0.5, ay = 0.5) {
  const s = Math.max(w / img.width, h / img.height) * zoom,
    sw = w / s,
    sh = h / s;
  ctx.drawImage(img, (img.width - sw) * ax, (img.height - sh) * ay, sw, sh, x, y, w, h);
}
// Additional dolly travel is deliberately small on shots with their own camera move.
const paths = [
  [1.18, 1.01, 0.39, 0.32, 0.43, 0.48],
  [1.1, 1.025, 0.12, 0.68, 0.45, 0.36],
  [1, 1.14, 0.4, 0.62, 0.08, 0.08],
  [1.04, 1.02, 0.16, 0.83, 0.87, 0.5],
  [1.1, 1, 0.95, 0.66, 0.46, 0.29],
  null,
  null,
  null,
  [1, 1.06, 0.34, 0.45, 0.59, 0.45],
  [1.01, 1.2, 0.52, 0.49, 0.5, 0.41],
  [1.19, 1.018, 0.49, 0.52, 0.32, 0.15],
  [1.08, 1.02, 0.86, 0.48, 0.32, 0.26],
  [1.06, 1.005, 0.65, 0.57, 0.08, 0.1],
  [1.025, 1.22, 0.46, 0.52, 0.55, 0],
  [1.14, 1.02, 0.34, 0.72, 0.65, 0.46],
  [1.06, 1.02, 0.95, 0.57, 0.31, 0.52],
  [1, 1.03, 0.46, 0.65, 0.41, 0.52],
  [1.04, 1.15, 0.34, 0.55, 0.26, 0.44],
  [1.16, 1.02, 0.4, 0.56, 0.58, 0.47],
  [1, 1.04, 0.25, 0.52, 0.6, 0.49],
  [1.01, 1.08, 0.36, 0.6, 0.4, 0.73],
  [1.06, 1.015, 0.79, 0.4, 0.71, 0.86],
  [1, 1.065, 0.75, 0.62, 0.15, 0.37],
  [1.05, 1, 0.49, 0.52, 0.24, 0.32],
  [1.095, 1.025, 0.3, 0.94, 0.06, 0.12],
  [1.11, 1, 0.66, 0.37, 0.18, 0.21],
];
let plates = [];
function shot(i, f, opacity = 1) {
  const img = plates[i];
  if (!img || opacity <= 0) return;
  const [first, count] = cuts[i],
    u = clamp((f - first) / (count - 1));
  const t = u * 0.66 + smooth(u) * 0.34;
  const [z1, z2, x1, x2, y1, y2] = paths[i];
  layer(opacity, () => {
    crop(img, 0, 0, W, H, mix(z1, z2, t), mix(x1, x2, t), mix(y1, y2, t));
    if (i < 14 || i >= 24) rect(0, 0, W, H, "#07182720");
  });
}
const focus = ctx.createRadialGradient(1080, 480, 200, 1080, 580, 1300);
focus.addColorStop(0, "#02050700");
focus.addColorStop(0.62, "#02050715");
focus.addColorStop(1, "#02050787");
const foot = fade(0, 460, 0, 1100, [
  [0, "#01081000"],
  [0.54, "#01091180"],
  [1, "#020508d0"],
]);
function sideShade(a = 1) {
  layer(a, () =>
    rect(
      0,
      0,
      W,
      H,
      fade(0, 0, 1480, 0, [
        [0, "#01060bea"],
        [0.38, "#050911a6"],
        [1, "#05071100"],
      ]),
    ),
  );
}
function flecks(f, intensity) {
  layer(intensity, () => {
    for (let i = 0; i < 128; i++) {
      const x = (i * 921.7 + f * (0.25 + 0.32 * Math.sin(i))) % W,
        y = (i * 318.97 + f * 0.24) % H;
      const size = 1.7 + Math.cos(i * 21) * 1.3;
      rect(x, y, size, size, "#ffe0b27a");
    }
  });
}

// Stage archival footage is 480p. Mount three moving portraits in a shallow
// semicircle and track past the lit edges before cutting back to the stage.
function stage(f) {
  const u = clamp((f - 186) / 108),
    move = ramp(f, 187, 290);
  const track = 96 - 127 * move,
    floor = 889 + 45 * move;
  const turns = [0.11, 0, -0.11];
  rect(0, 0, W, H, "#100d0c");
  glow(1390, 760, 1320, 1100, "154,61,19", 0.39);
  glow(1630, 207, 950, 510, "255,175,99", 0.11);
  for (let i = 0; i < 3; i++) {
    const image = plates[5 + i];
    if (!image) continue;
    const angle = turns[i] + 0.045 - 0.1 * move;
    const s = 1 + 0.13 * move + 0.04 * Math.abs(i - 1);
    const w = 355 * s,
      h = 631 * s;
    const x = 1415 + (i - 1) * (379 + 55 * move) + track;
    const rise = ramp(f, 184 + i * 3, 204 + i * 3),
      y = floor - h + 60 * (1 - rise);
    layer(rise, () => {
      ctx.translate(x, y);
      ctx.transform(Math.cos(angle), 0.6 * angle, 0, 1, 0, 0);
      const drawPanel = () => {
        crop(
          image,
          -w / 2,
          0,
          w,
          h,
          1.01,
          [0.53 + 0.26 * ramp(f, 208, 249) - 0.31 * ramp(f, 263, 295), 0.65 + 0.122 * u, 0.484][i] +
            0.021 * (u - 0.5),
          0.5,
        );
        rect(
          -w / 2,
          0,
          w,
          h,
          fade(0, 0, 0, h, [
            [0, "#7d502722"],
            [0.55, "#7a482504"],
            [1, "#24191775"],
          ]),
        );
        rect(-w / 2, 0, 1.7, h, "#ffe7c094");
      };
      // Reflection in the polished dark floor.
      layer(0.16, () => {
        ctx.translate(0, 2 * h);
        ctx.scale(1, -1);
        drawPanel();
      });
      drawPanel();
    });
  }
  glow(1050 + track, 102, 696, 198, "255,212,153", 0.23);
  flecks(f, 0.56);
  sideShade(0.81);
}
function leak(f, at, len, x, y, amp = 1) {
  const t = (f - at) / len;
  if (Math.abs(t) >= 1) return;
  const p = (1 - Math.abs(t)) ** 2 * amp;
  const xx = x + 210 * t;
  glow(xx, y, 1170, 904, "255,102,37", p * 0.88);
  glow(xx, y, 524, 660, "255,201,132", p);
  glow(xx, y, 1590, 16, "250,146,62", p * 0.42);
}
async function draw(f) {
  rect(0, 0, W, H, ink);
  plates = await Promise.all(
    cuts.map(([start, n], i) => (f >= start && f < start + n ? loadImage(file(i, f - start)) : null)),
  );
  if (f < 182) {
    shot(f < 84 ? 0 : f < 108 ? 1 : f < 132 ? 2 : f < 150 ? 3 : 4, f);
  } else if (f < 298) {
    stage(f);
    shot(4, f, 1 - ramp(f, 182, 198));
    shot(8, f, ramp(f, 284, 297));
  } else if (f < 564) {
    shot(f < 336 ? 8 : f < 384 ? 9 : f < 426 ? 10 : f < 462 ? 11 : f < 528 ? 12 : 13, f);
  } else if (f < 794) {
    if (f < 780) drawLights(ctx, f);
    shot(13, f, 1 - ramp(f, 564, 588));
    shot(14, f, ramp(f, 764, 780));
  } else {
    shot(
      f < 818
        ? 15
        : f < 864
          ? 16
          : f < 885
            ? 17
            : f < 903
              ? 18
              : f < 924
                ? 19
                : f < 939
                  ? 20
                  : f < 963
                    ? 21
                    : f < 984
                      ? 22
                      : f < 1020
                        ? 23
                        : 24,
      f,
    );
    if (f >= 1016 && f < 1020) shot(24, f, ramp(f, 1016, 1020));
    if (f >= 1050) shot(25, f, ramp(f, 1050, 1064));
  }
  if (f < 84) sideShade(0.84 * (1 - ramp(f, 68, 84)));
  if (f >= 1050) layer(0.62 * ramp(f, 1050, 1072), () => rect(0, 0, W, H, ink));
  if (f >= 550 && f < 576) glow(1070, 246, 1260, 668, "255,180,78", 0.36 * ramp(f, 550, 576));
  if (f >= 585 && f <= 755) sideShade(0.91 * ramp(f, 585, 628) * (1 - ramp(f, 716, 755)));
  for (const [a, b] of [
    [73, 181],
    [372, 477],
    [782, 868],
  ]) {
    if (f > a && f < b) layer(ramp(f, a, a + 12) * (1 - ramp(f, b - 12, b)), () => rect(0, 0, W, H, foot));
  }
  rect(0, 0, W, H, focus);
  // Motivate light changes with windows, follow spots, then the atomiser.
  leak(f, 191, 17, 1660, 262, 0.83);
  leak(f, 291, 12, 1630, 350, 0.59);
  leak(f, 384, 8, 1080, 324, 0.51);
  leak(f, 462, 6, 1500, 58, 0.4);
  leak(f, 576, 22, 1075, 412, 0.36);
  leak(f, 938, 7, 327, 164, 0.44);
  leak(f, 1018, 15, 488, 192, 0.76);
  // The passing tram and the edge of the can create fast foreground wipes.
  for (const [cut, dir] of [
    [132, 1],
    [864, -1],
  ]) {
    if (Math.abs(f - cut) > 5) continue;
    const x = 1080 + dir * 425 * (f - cut);
    rect(
      0,
      0,
      W,
      H,
      fade(x - 1400, 0, x + 1400, 0, [
        [0, "#04080b00"],
        [0.25, "#04080b8a"],
        [0.5, "#04070bfd"],
        [0.78, "#04070b91"],
        [1, "#04080b00"],
      ]),
    );
  }
  titles(f, f >= 1050);
  credit(f, 78, 177, 140, 806, "香港印象", "HONG KONG", "摄影与剪辑");
  credit(f, 196, 288, 117, 515, "丝路汉风拂岭南", "SHENZHEN MUSEUM", "编剧与文学策划", 81);
  credit(f, 386, 470, 140, 806, "年会之夜", "CHAMP MVP", "活动执行与现场摄影");
  credit(f, 607, 736, 144, 512, "网络运营平台", "NETWORK OPERATIONS", "连接约 500 名同事", 90);
  credit(f, 793, 861, 140, 806, "商业概念片", "INDEPENDENT STUDIES", "AI 辅助三维动画");
  if (f < 18 || f >= 1135) layer(f < 18 ? 1 - ramp(f, 0, 18) : ramp(f, 1135, 1151), () => rect(0, 0, W, H, ink));
}
const out = "public/portfolio/showreel";
async function render() {
  fs.mkdirSync(out, { recursive: true });
  const proof = process.argv.includes("--proof");
  const stills = [42, 240, 549, 699, 844];
  const encoder = proof
    ? null
    : spawn(
        process.env.FFMPEG || "ffmpeg",
        [
          "-v",
          "error",
          "-y",
          "-f",
          "rawvideo",
          "-pix_fmt",
          "rgba",
          "-s",
          W + "x" + H,
          "-r",
          String(fps),
          "-i",
          "-",
          "-i",
          temp + "/music.wav",
          "-vf",
          "format=rgb24,curves=r='0/0.022 .25/.235 .74/.76 1/.99':g='0/.032 .24/.238 .73/.743 1/.977':b='0/.045 .26/.28 .74/.708 1/.93',scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,noise=c0s=2:c0f=t+u",
          "-c:v",
          "libx264",
          "-preset",
          "fast",
          "-crf",
          "20",
          "-maxrate",
          "6800k",
          "-g",
          "48",
          "-force_key_frames",
          chapters.map((entry) => entry.at).join(","),
          "-bufsize",
          "9800k",
          "-color_primaries",
          "bt709",
          "-color_trc",
          "bt709",
          "-colorspace",
          "bt709",
          "-c:a",
          "aac",
          "-b:a",
          "160k",
          "-movflags",
          "+faststart",
          out + "/leo-li.mp4",
        ],
        { stdio: ["pipe", "ignore", "inherit"] },
      );
  for (let f = 0; f < 1152; f++) {
    if (
      proof &&
      ![
        ...stills,
        80,
        103,
        124,
        140,
        164,
        191,
        206,
        272,
        303,
        369,
        384,
        404,
        445,
        498,
        580,
        610,
        650,
        726,
        756,
        778,
        815,
        884,
        934,
        996,
        1033,
        1098,
      ].includes(f)
    )
      continue;
    await draw(f);
    if (proof) fs.writeFileSync(temp + "/check-" + f + ".jpg", canvas.toBuffer("image/jpeg", 88));
    if (!encoder) continue;
    if (stills.includes(f)) {
      const little = createCanvas(480, 240);
      little.getContext("2d").drawImage(canvas, 0, 0, 480, 240);
      fs.writeFileSync(out + "/" + chapters[stills.indexOf(f)].slug + ".webp", little.toBuffer("image/webp", 84));
      if (f === 42) fs.writeFileSync(out + "/cover.webp", canvas.toBuffer("image/webp", 85));
    }
    if (!encoder.stdin.write(Buffer.from(canvas.data()))) await once(encoder.stdin, "drain");
    if (f % 120 === 0) console.log(f / fps + "s");
  }
  if (encoder) {
    encoder.stdin.end();
    const [status] = await once(encoder, "close");
    if (status) throw new Error("Encoding failed");
  }
}
render().catch((err) => {
  console.error(err);
  process.exit(1);
});
