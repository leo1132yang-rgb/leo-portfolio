import { H, W, type SummerPlay } from "./summerPlay";
type Pen = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
const tau = Math.PI * 2;
const noise = (n: number) => {
  const x = Math.sin(n * 31.21) * 7921;
  return x - Math.floor(x);
};
function circle(c: Pen, x: number, y: number, w: number, h: number, fill: Paint, r = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, w, h, r, 0, tau);
  c.fill();
}
function path(c: Pen, d: string, fill: Paint, stroke?: string, width = 2) {
  const p = new Path2D(d);
  c.fillStyle = fill;
  c.fill(p);
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(p);
  }
}
function line(c: Pen, x: number, y: number, X: number, Y: number, hue: string, w = 2) {
  c.strokeStyle = hue;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.stroke();
}
function fade(c: Pen, y: number, Y: number, ...colors: string[]) {
  const gradient = c.createLinearGradient(0, y, 0, Y);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}
function box(c: Pen, x: number, y: number, w: number, h: number, fill: Paint, r = 0) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function leaf(c: Pen, x: number, y: number, a: number, s: number, hue: string) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  path(c, "M0 0 Q8 -18 35 -3 Q20 14 0 0", hue);
  line(c, 0, 0, 27, -2, "#fff3a45c", 1.6);
  c.restore();
}

function landscape(c: Pen, water: boolean) {
  box(c, 0, 0, W, H, fade(c, 0, water ? 86 : 395, "#52b5c1", "#fff4b7"));
  const shore = water ? 90 : 352;
  for (let layer = 0; layer < 3; layer++) {
    c.fillStyle = ["#75a7a0", "#4c8c73", "#306755"][layer];
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= W; x += 4) {
      const scale = water ? 0.26 : 1;
      const y =
        shore +
        scale *
          (layer * 48 -
            154 +
            24 * Math.sin(x * 0.03 + layer) +
            36 * Math.cos(x * 0.016 + layer * 2) +
            noise(x) * 10);
      c.lineTo(x, y);
    }
    c.lineTo(W, H);
    c.fill();
  }
  if (!water) {
    box(c, 0, 344, W, 136, fade(c, 344, H, "#b2c458", "#a38a35", "#5a6429"));
    for (let i = 0; i < 350; i++) {
      const x = noise(i) * W,
        y = 340 + noise(i + 78) * 159;
      line(c, x, y, x + noise(i * 4) * 40, y - 2, "#ffe38b68", noise(i) * 5);
    }
    for (let i = 0; i < 52; i++) {
      const x = (i % 2 ? W : 0) + (noise(i) - 0.5) * 165,
        y = noise(i + 5) * 320;
      circle(c, x, y, noise(i + 40) * 61, 42, i % 2 ? "#225541" : "#39673b");
    }
    for (let i = 0; i < 100; i++)
      leaf(
        c,
        noise(i) * W,
        noise(i + 6) * 50 - 8,
        noise(i) * 3,
        0.6 + noise(i * 4),
        ["#609734", "#254f31", "#8aae32", "#406e2e"][i % 4],
      );
  } else {
    box(c, 0, 85, W, H - 85, fade(c, 85, H, "#bfe8ca", "#308b89", "#15495b", "#113244"));
    for (let i = 0; i < 100; i++) {
      const x = noise(i) * W;
      path(c, `M${x} 86l${noise(i + 1) * 60} 0l-180 390Z`, "#d6fabc06");
      const y = 90 + noise(i + 8) * 354;
      line(c, x, y, x + noise(i) * 37, y - 1, "#daffc321");
    }
    for (let i = 0; i < 76; i++) {
      const x = noise(i) * W,
        y = 480 - noise(i + 39) * 17;
      circle(c, x, y, 8 + noise(i + 5) * 30, 8 + noise(i + 3) * 12, ["#335455", "#1e3a41", "#647a65"][i % 3]);
    }
    for (let i = 0; i < 42; i++) {
      const x = (i % 2 ? W : 0) + (noise(i) - 0.5) * 180;
      leaf(
        c,
        x,
        493,
        -1.8 + noise(i + 31) * 0.65,
        noise(i * 4) * 3 + 0.2,
        ["#276f63", "#1f594b", "#67a576"][i % 3],
      );
    }
  }
}
function background(c: Pen, mode: SummerPlay["mode"]) {
  if (mode === "marbles") {
    const g = c.createRadialGradient(339, 240, 20, 320, 230, 400);
    g.addColorStop(0, "#efce8d");
    g.addColorStop(0.7, "#c29153");
    g.addColorStop(1, "#724535");
    box(c, 0, 0, W, H, g);
    for (let i = 0; i < 3400; i++) {
      const x = noise(i + 8) * W,
        y = noise(i * 7) * H,
        r = 0.4 + noise(i * 88) ** 6 * 4;
      circle(c, x, y, r, r * 0.55, i % 2 ? "#74432436" : "#ffe9ad54", noise(i));
    }
    for (let i = 0; i < 95; i++) {
      const x = (i % 2 ? W : 0) + (noise(i) - 0.5) * 160,
        y = noise(i + 89) * H;
      leaf(
        c,
        x,
        y,
        noise(i + 6) * tau,
        noise(i * 5) * 1.5 + 0.5,
        ["#5d6931", "#808d36", "#40502b", "#a4b343"][i % 4],
      );
    }
    for (let i = 0; i < 380; i++) {
      const a = (i / 380) * tau,
        r = 164 + noise(i) * 2;
      circle(c, 320 + Math.cos(a) * r, 204 + Math.sin(a) * r, 2 + noise(i) * 2, 2.8, "#ffefccce");
    }
    c.strokeStyle = "#fff4c3aa";
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(320, 204, 157, 0, tau);
    c.stroke();
    line(c, 228, 423, 412, 423, "#fff4ccbc", 4);
  } else if (mode === "catch" || mode === "fishing") landscape(c, mode === "fishing");
  else if (mode === "arcade") {
    box(c, 0, 0, W, H, fade(c, 0, H, "#071838", "#241444", "#382463"));
    for (let i = 0; i < 108; i++) box(c, noise(i) * W, noise(i + 4) * H, 2, 2, "#ffe195ae");
    const glow = c.createLinearGradient(0, 184, 0, 372);
    glow.addColorStop(0, "#ffdc5a");
    glow.addColorStop(1, "#ff507a");
    circle(c, 320, 298, 91, 91, glow);
    for (let i = 0; i < 9; i++) box(c, 210, 270 + i * 13, 220, 2 + i, "#342058");
    for (let i = 0; i < 34; i++) {
      const h = noise(i) * 125 + 32,
        x = i * 20;
      box(c, x, 395 - h, 24, h, "#15193c");
      for (let j = 0; j < h / 13; j++) box(c, x + 5, 400 - h + j * 13, 9, 4, j % 3 ? "#224570" : "#693b76");
    }
    for (let i = 0; i < 22; i++) line(c, 320, 340, i * 65 - 360, H, "#b955c557");
    for (let i = 0; i < 8; i++) line(c, 0, 393 + i * i * 2, W, 393 + i * i * 2, "#b955c557");
    for (const x of [6, W - 10]) box(c, x, 4, 4, H - 8, "#68ede7");
    box(c, 6, 4, W - 12, 4, "#68ede7");
  } else {
    box(c, 0, 0, W, H, fade(c, 0, H, "#12273b", "#45243a", "#bb4320"));
    for (let i = 0; i < 140; i++) {
      const x = noise(i + 2) * W,
        y = noise(i * 7) * H;
      circle(c, x, y, 1.4, 1.4, "#fcd78888");
    }
  }
}

function glass(c: Pen, x: number, y: number, i: number) {
  circle(c, x + 4, y + 10, 22, 13, "#50240988");
  const color = ["#fff8da", "#ee4322", "#11978a", "#4561cb", "#ffa31c"][i];
  const g = c.createRadialGradient(x - 7, y - 9, 1, x, y, 20);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.33, color);
  g.addColorStop(0.85, i ? "#152038" : "#b9916a");
  g.addColorStop(1, color);
  circle(c, x, y, 20, 20, g);
  circle(c, x + 3, y + 4, 17, 7, color, -0.6);
  circle(c, x + 2, y + 8, 11, 2, "#fff7ab8c", -0.62);
  circle(c, x - 7, y - 9, 6, 3.4, "#ffffffed", -0.55);
  circle(c, x + 2, y - 12, 1.7, 1.7, "white");
}
function fruit(c: Pen, id: string, x: number, y: number, tilt: number) {
  c.save();
  c.translate(x, y);
  c.rotate(Math.sin(tilt) * 0.48);
  c.lineJoin = "round";
  if (id === "bananas") {
    for (let i = 0; i < 3; i++) {
      c.rotate(-0.28);
      path(
        c,
        "M-23 -15 Q-17 10 23 4 Q15 22 -7 16 Q-26 10 -26 -13Z",
        i === 2 ? "#ffde47" : "#ed9f17",
        "#703618",
        2,
      );
      line(c, 19, 4, 23, 4, "#673619", 4);
    }
  } else if (id === "oranges") {
    circle(c, 0, 3, 22, 21, "#984015");
    circle(c, 0, 0, 21, 20, "#ff8919");
    circle(c, -5, -4, 15, 13, "#ffb324");
    circle(c, -9, -7, 5, 3, "#ffdd7c");
    leaf(c, 0, -17, -0.19, 0.72, "#3a792c");
  } else {
    path(
      c,
      "M0 -27 Q3 -21 13 -15 C26 -7 27 18 9 21 Q-17 26 -22 10 Q-27 -7 -7 -19Z",
      fade(c, -20, 23, "#c76d2c", "#8b391a", "#562014"),
      "#4f2819",
      3,
    );
    circle(c, 1, 14, 18, 7, "#dfac64");
    circle(c, -10, -6, 4, 9, "#ec9e59", 0.66);
  }
  c.restore();
}
function lobster(c: Pen, x: number, y: number, dir: number, t: number) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.rotate(0.07 * Math.sin(t * 5));
  const shell = "#db4526";
  for (let i = 0; i < 4; i++) {
    line(c, 6 - i * 5, 3, 1 - i * 7 + Math.sin(t * 10 + i) * 4, 16, shell, 3);
    circle(c, -7 - i * 5, i * 1.6, 7, 9 - i, "#ff8b42");
  }
  circle(c, -26, 8, 10, 6, "#dc3e1a", -0.35);
  circle(c, 4, 1, 18, 12, shell);
  circle(c, 6, -2, 16, 9, "#fa732c");
  circle(c, 11, -8, 4, 4, "#231b21");
  circle(c, 12, -9, 1.2, 1.2, "white");
  for (const sign of [-1, 1]) {
    const dy = sign * (12 + Math.sin(t * 6) * 4);
    line(c, 15, 0, 33, dy, "#c93117", 4);
    circle(c, 32, dy, 11, 6, "#fa5627", -sign * 0.3);
    line(c, 14, 0, 48, -8 + sign * 9, "#ef9148", 1.4);
  }
  c.restore();
}

export function summerRenderer(canvas: HTMLCanvasElement, game: SummerPlay) {
  const c = canvas.getContext("2d")!;
  const base = document.createElement("canvas");
  base.width = canvas.width;
  base.height = canvas.height;
  const bg = base.getContext("2d")!;
  bg.scale(base.width / W, base.height / H);
  background(bg, game.mode);
  c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  c.lineCap = "round";
  return () => {
    c.drawImage(base, 0, 0, W, H);
    const g = game,
      t = game.time,
      x = g.axis;
    if (g.mode === "marbles") {
      if (!g.moving && !g.done) {
        const dx = Math.cos(g.aim),
          dy = Math.sin(g.aim);
        for (let i = 30; i < 423; i += 14) {
          const px = 320 + dx * i,
            py = 423 + dy * i;
          if (g.disks.some((d) => d.color && !d.gone && Math.hypot(d.x - px, d.y - py) < 24)) break;
          circle(c, px, py, 3.3, 3.3, "#fffde3");
          circle(c, px, py, 2, 2, "#84472f");
        }
      }
      for (const d of g.disks) if (!d.gone) glass(c, d.x, d.y, d.color);
    } else if (g.mode === "catch") {
      for (const d of g.drops) {
        circle(c, d.x, 457, 10 + d.y * 0.035, 4, "#49361a78");
        fruit(c, g.moment.id, d.x, d.y, d.tilt);
      }
      circle(c, x, 460, 75, 9, "#322d1fa6");
      circle(c, x, 391, 65, 13, "#6e3619");
      for (let i = 0; i < Math.min(3, g.score); i++) fruit(c, g.moment.id, x - 33 + i * 32, 390, 0.4 + i);
      c.save();
      c.translate(x, 392);
      path(c, "M-65 0H65L49 57Q0 69 -49 57Z", fade(c, 0, 66, "#f2c869", "#bf7527", "#733c19"), "#43220f", 4);
      for (let i = -5; i <= 5; i++) line(c, i * 11, 2, i * 9, 57, "#6c3616ab", 3);
      for (let i = 0; i < 5; i++) line(c, -65 + i * 3, i * 11, 65 - i * 3, i * 11, "#fcc763", 4);
      box(c, -71, -6, 142, 12, "#f3be59", 6);
      box(c, -66, -4, 132, 3, "#fff3a3", 3);
      c.restore();
    } else if (g.mode === "fishing") {
      for (let i = 0; i < 42; i++) {
        const y = 448 - ((noise(i) * 360 + t * (9 + noise(i + 7) * 28)) % 346);
        circle(c, noise(i * 3) * W + Math.sin(t + i) * 9, y, 1 + (i % 4), 1 + (i % 4), "#e2fff74d");
      }
      for (const s of g.shrimp) if (!s.taken) lobster(c, s.x, s.y, s.dir, t);
      for (let i = 0; i < 14; i++)
        line(c, i * 52 + Math.sin(t + i) * 14, 86, i * 52 + 38 + Math.sin(t + i) * 14, 86, "#f5fff8ad", 3);
      const y = g.hook || 86 + Math.sin(t * 4) * 4;
      line(c, x - 110, 0, x, 34, "#62381e", 7);
      line(c, x - 110, 0, x, 34, "#ffc475", 3);
      line(c, x, 34, x, y, "#fffcde", 2);
      if (!g.lineSpeed) {
        for (let i = 110; i < 455; i += 16) circle(c, x, i, 2, 2, "#effcd981");
      }
      if (g.caught >= 0) lobster(c, x, y, 1, t);
      else {
        circle(c, x, y, 9, 12, "#f24d2e");
        circle(c, x, y - 4, 9, 8, "#fff5cd");
      }
    } else if (g.mode === "arcade") {
      for (let i = 0; i < g.coins.length; i++) {
        const b = g.coins[i];
        if (b.gone) continue;
        const hue = ["#f98651", "#ffc844", "#27debf"][Math.floor(i / 5)];
        box(c, b.x - 43, b.y - 17, 86, 40, "#19182f", 5);
        box(c, b.x - 42, b.y - 19, 84, 36, hue, 5);
        box(c, b.x - 38, b.y - 16, 76, 4, "#fff5b3", 1);
        box(c, b.x - 37, b.y - 9, 74, 21, "#36143755", 3);
        circle(c, b.x, b.y, 14, 14, "#bb5a20");
        circle(c, b.x, b.y - 2, 13, 13, "#ffbf26");
        box(c, b.x - 3, b.y - 10, 6, 16, "#fffaa2", 2);
      }
      const r = 74 + Math.min(38, g.misses * 8);
      box(c, x - r, 416, r * 2, 18, "#f97566", 8);
      box(c, x - r + 4, 416, r * 2 - 8, 8, "#fff5b2", 5);
      circle(c, g.ball.x, g.ball.y, 16, 16, "#71feff66");
      circle(c, g.ball.x, g.ball.y, 10, 10, "#fffeec");
    } else {
      for (let i = 0; i < 58; i++) {
        const a = noise(i) * W,
          r = noise(i + 88) * 60 + 20 + 10 * Math.sin(i + t * 4);
        circle(c, a, 370 - r * 0.65, r * 0.55, r, "#ff892657");
      }
      for (let i = 0; i < 12; i++) {
        const a = noise(i + 21) * W,
          r = 40 + noise(i) * 100 + 18 * Math.sin(i + t * 6);
        path(c, `M${a - 64} 380Q${a - 46} 312 ${a} ${340 - r} Q${a - 6} 282 ${a + 60} 380`, "#ffbb3875");
      }
      c.save();
      c.translate(320, 196);
      c.rotate(-0.24 + 0.08 * Math.sin(t * 2));
      line(c, -260, 0, 260, 0, "#efba7a", 9);
      path(
        c,
        "M-154 9C-92 -96 4 -26 116 -52C196 -49 140 42 34 53Q-109 76 -154 9",
        fade(c, -55, 60, "#f69264", "#993642", "#632232", "#ff9e41"),
        "#351932",
        5,
      );
      for (let i = 0; i < 20; i++)
        circle(c, noise(i) * 180 - 90, noise(i * 5 + g.score) * 64 - 22, 4, 2, "#47101999");
      c.restore();
      box(c, 68, 374, 504, 48, "#250f25", 24);
      box(c, 80, 386, 480, 24, "#8f4642", 12);
      const length = 480 * (0.115 + Math.min(0.14, g.misses * 0.022));
      box(c, 320 - length, 386, length * 2, 24, "#ffcb45", 8);
      box(c, 74 + g.heat * 480, 370, 12, 55, "#fff9cb", 4);
    }
    for (const p of g.particles) {
      c.globalAlpha = Math.min(1, p.life * 4);
      circle(c, p.x, p.y, 3.8, 3.8, p.hue);
    }
    c.globalAlpha = 1;
  };
}
