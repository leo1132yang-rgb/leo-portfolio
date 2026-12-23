// A moving lens over 500 lights. The emitters start in rows, then the camera
// arcs above the three coils and pushes into a gear in the next shot.
const { createCanvas } = require("@napi-rs/canvas");
const { sin, cos, PI, abs } = Math;
const unit = (x) => Math.max(0, Math.min(1, x)),
  ease = (x) => unit(x) ** 2 * (3 - 2 * unit(x)),
  lerp = (a, b, x) => a + (b - a) * x;
function lens(color, soft) {
  const image = createCanvas(120, 120),
    p = image.getContext("2d");
  const g = p.createRadialGradient(60, 60, 0, 60, 60, 60);
  for (const [k, a] of soft
    ? [
        [0, 0.43],
        [0.72, 0.5],
        [0.82, 0.72],
        [0.89, 0.45],
        [1, 0],
      ]
    : [
        [0, 1],
        [0.092, 1],
        [0.16, 0.93],
        [0.26, 0.48],
        [0.42, 0.24],
        [0.72, 0.05],
        [1, 0],
      ]) {
    g.addColorStop(k, "rgba(" + (k <= 0.1 && !soft ? "255,253,235" : color) + "," + a + ")");
  }
  p.fillStyle = g;
  p.fillRect(0, 0, 120, 120);
  return image;
}
const colors = ["255,156,69", "255,218,156", "163,222,255"];
const lights = colors.map((c) => lens(c, false)),
  bokeh = colors.map((c) => lens(c, true));
function drawLights(g, f) {
  const t = (f - 576) / 24;
  const fold = ease((t - 1.8) / 3.4),
    pull = ease((t - 0.4) / 4.3),
    push = unit((t - 6.1) / 2.2) ** 2;
  const turn = -0.48 + 0.47 * ease(t / 6) + 0.23 * push;
  const tilt = 0.17 + 1.09 * pull + 0.14 * sin(t * 1.8) * pull - 0.16 * push;
  const eye = 1120 + 630 * pull - 1130 * push;
  const cx = 1080 + 340 * ease((t - 0.4) / 3.3) - 520 * ease((t - 6) / 2.3);
  const cy = 494 + 38 * pull + 64 * push;
  const field = g.createRadialGradient(cx, cy, 40, cx, cy, 1600);
  field.addColorStop(0, "#182734");
  field.addColorStop(0.56, "#09121a");
  field.addColorStop(1, "#030709");
  g.fillStyle = field;
  g.fillRect(0, 0, 2160, 1080);
  const points = [];
  function project(i, j) {
    const n = i * 25 + j;
    const w = Math.sin(t * 1.45 + i * 0.36 + j * 0.26);
    // Animate in world space before the camera transform.
    const a = (((i % 7) + j / 25) / (i < 14 ? 7 : 6)) * PI * 2 + t * 0.21 + i * 0.026;
    const radius = 242 + Math.floor(i / 7) * 123 + (1 - push) * 40 * sin(2 * a + t * 1.5 + i * 0.41);
    const wave = unit((fold - (0.11 * j) / 25) * 1.14);
    const x = lerp((j - 12) * 102 + 260 - t * 128, radius * cos(a), wave),
      y = lerp(
        128 * w + 55 * cos(j * 0.53 + t) + 130 * sin(0.48 * i + 0.7 * t),
        86 * cos(2 * a + t) + 35 * sin(i * 0.4),
        wave,
      ),
      z = lerp((i - 9.5) * 98, radius * sin(a), wave);
    const rx = x * cos(turn) - z * sin(turn),
      rz = z * cos(turn) + x * sin(turn);
    const depth = eye + rz * cos(tilt) + y * sin(tilt);
    const scale = 1510 / Math.max(depth, 55);
    const diff = abs(depth - eye + 240 * cos(1.86 * t) * (1 - pull));
    const coc = unit(diff / 800) ** 2 * (1 - fold * 0.6) + push * 0.04;
    return {
      x: cx + rx * scale,
      y: cy + (y * cos(tilt) - rz * sin(tilt)) * scale,
      depth,
      scale,
      coc,
      lum: 0.68 + 0.28 * sin(n * 571.36 + 1.27 * t) + 0.36 * (0.5 + 0.5 * cos(j * 0.34 + 3 * t + i)) ** 12,
      color: i < 7 ? 0 : i < 14 ? 1 : 2,
    };
  }
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineWidth = 1.2;
  for (let i = 0; i < 20; i++) {
    const curve = [];
    for (let j = 0; j <= 24; j++) {
      const p = project(i, j);
      points.push(p);
      for (let k = 0; k < (j === 24 ? 1 : 4); k++) curve.push(k ? project(i, j + k / 4) : p);
    }
    for (let strand = 0; strand < 5; strand++) {
      g.beginPath();
      curve.forEach((p, j) => {
        const y = p.y + strand * (2.6 + 2.1 * sin(t + 0.18 * j + i));
        if (j === 0 || p.depth < 215) g.moveTo(p.x, y);
        else g.lineTo(p.x, y);
      });
      g.strokeStyle = "rgb(" + colors[curve[0].color] + ")";
      g.globalAlpha = (strand === 0 ? 0.38 : 0.12) * (0.45 + 0.43 * fold);
      g.stroke();
    }
  }
  points.sort((a, b) => b.depth - a.depth);
  for (const { x, y, depth, scale, coc, lum, color } of points) {
    if (depth < 220 || x < -400 || x > 2560 || y < -400 || y > 1480) continue;
    const radius = scale * (22 + 13 * lum);
    const blur = scale * (6 + 52 * coc);
    g.globalAlpha = unit(lum * (1 - 0.95 * coc));
    g.drawImage(lights[color], x - radius, y - radius, 2 * radius, 2 * radius);
    g.globalAlpha = unit(lum * coc * 0.65);
    g.drawImage(bokeh[color], x - blur, y - blur, 2 * blur, 2 * blur);
  }
  g.restore();
}
module.exports = { drawLights };
