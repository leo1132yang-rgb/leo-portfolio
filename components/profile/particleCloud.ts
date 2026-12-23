/** A continuous cloud-local field, with deterministic seeds and no per-frame randomness. */
export type CloudParticle = {
  kind: "local" | "field" | "stream";
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
  depth: number;
  size: number;
  alpha: number;
  glow: boolean;
  flightDelay?: number;
};
export const CLOUD_CYCLE_SECONDS = 9.8;
const TAU = Math.PI * 2;
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const seed = (i: number, salt: number) => {
  const n = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
export function breathAt(time: number) {
  const phase =
    (time * TAU) / CLOUD_CYCLE_SECONDS + 0.11 * Math.sin(time * 0.19) + 0.065 * Math.sin(time * 0.41);
  const wave = 0.5 - 0.5 * Math.cos(phase);
  return wave * wave * (3 - 2 * wave);
}
export function createCloud(count: number): CloudParticle[] {
  return Array.from({ length: count }, (_, i) => {
    const depth = seed(i, 3),
      tail = seed(i, 4) > 0.93,
      accent = seed(i, 6);
    // Keep one continuous field even on small screens. The stream uses a
    // narrower distribution around a moving curve than the distant lights.
    const group = seed(i, 13);
    if (group > 0.18) {
      const kind = group > 0.54 ? "stream" : "field";
      const baseX = seed(i, 1),
        baseY = seed(i, 2);
      return {
        kind,
        baseX,
        baseY,
        flightDelay: seed(i, 14) < 0.42 ? seed(i, 15) * 0.52 : undefined,
        x: baseX,
        y: baseY,
        offsetX: 0,
        offsetY: 0,
        vx: 0,
        vy: 0,
        depth,
        size: accent > 0.982 ? 1.1 + depth * 0.4 : 0.42 + depth * 0.64,
        alpha: (0.28 + 0.49 * depth) * (kind === "field" ? 0.65 : 1),
        glow: accent > 0.96,
      };
    }
    const angle = seed(i, 1) * TAU;
    const radius = Math.min(2.35, Math.sqrt(-2 * Math.log(Math.max(0.015, seed(i, 2))))) * 0.49;
    const fold = 1 + 0.17 * Math.sin(angle * 3 + radius * 2);
    const ribbon = seed(i, 8) < 0.58;
    const u = (seed(i, 9) + seed(i, 10) - 1) * 1.15;
    const band = Math.floor(seed(i, 11) * 3) - 1;
    const baseX = ribbon ? u : Math.cos(angle) * radius * fold + 0.13 * Math.sin(radius * 4);
    const baseY =
      (ribbon
        ? 0.22 * Math.sin(u * 3.5 + band * 0.6) + band * 0.16 + (seed(i, 12) - 0.5) * 0.2
        : Math.sin(angle) * radius * 0.72) + (tail ? 0.65 + seed(i, 5) * 1.2 : 0);
    return {
      kind: "local",
      x: baseX,
      y: baseY,
      offsetX: 0,
      offsetY: 0,
      vx: 0,
      vy: 0,
      baseX,
      baseY,
      depth,
      size: accent > 0.975 ? 1.1 + depth * 0.45 : 0.45 + depth * 0.65,
      alpha: (0.24 + depth * 0.42) * (tail ? 0.48 : 1),
      glow: accent > 0.94,
    };
  });
}
export function advanceCloud(points: CloudParticle[], time: number, dt: number) {
  for (const p of points) {
    if (p.kind !== "local") {
      // Two loose strands travel along the margins. The distant layer moves
      // independently so that the whole field doesn't appear to slide as one.
      const stream = p.kind === "stream";
      const previousY = p.y;
      const speed = stream ? 0.017 + 0.015 * p.depth : 0.004 + 0.006 * p.depth;
      p.x = ((p.baseX + time * speed) % 1) * 1.12 - 0.06;
      if (stream) {
        const lower = p.baseY > 0.68;
        const offset = (lower ? (p.baseY - 0.68) / 0.32 : p.baseY / 0.68) * 2 - 1;
        const phase = p.x * 9 + time * 0.22;
        const crest = lower
          ? 0.855 - 0.157 * Math.tanh((p.x - 0.85) * 8)
          : 0.43 - 0.245 * Math.tanh((p.x - 0.35) * 8);
        const wave =
          0.055 * Math.sin(phase + p.depth * 0.55) + 0.046 * Math.cos(p.x * 6 - time * 0.26 + p.depth);
        const ribbon = 0.034 * Math.sin(phase + Math.floor(p.depth * 3) * 1.6);
        p.y = crest + wave + ribbon + offset * (0.012 + 0.125 * offset * offset);
        p.vx = 1.12 * speed;
        // Discard the jump at the offscreen wrap when deriving trail direction.
        p.vy = dt && p.x > -0.05 ? (p.y - previousY) / dt : 0;
      } else {
        p.y = p.baseY * 1.1 - 0.05 + 0.04 * Math.sin(p.x * 5 + time * 0.14 + p.depth * 11 + p.baseY * 7);
      }
      continue;
    }
    const radius = Math.hypot(p.baseX, p.baseY);
    const breath = breathAt(time - p.depth * 0.34 - radius * 0.16);
    const expansion = 1 + (0.19 + p.depth * 0.07) * breath;
    const targetX = p.baseX * expansion + 0.055 * Math.sin(p.baseY * 3 + time * 0.24);
    const targetY = p.baseY * expansion + 0.045 * Math.sin(p.baseX * 3 - time * 0.19);
    const dx = targetX - p.x,
      dy = targetY - p.y;
    const spring = (3.6 + p.depth * 1.4) * (1 + Math.min(1, Math.hypot(dx, dy)) * 0.7);
    // Curl of a smooth potential: (dψ/dy, -dψ/dx).
    const a = p.x * 1.7 + time * 0.17,
      b = p.y * 1.4 - time * 0.13;
    const curlX = -1.4 * Math.sin(a) * Math.sin(b),
      curlY = -1.7 * Math.cos(a) * Math.cos(b);
    const flow = 0.075 + p.depth * 0.035,
      tangent = 0.024 * Math.sin(time * 0.16 + radius * 2);
    p.vx += (dx * spring + curlX * flow - p.y * tangent) * dt;
    p.vy += (dy * spring + curlY * flow + p.x * tangent) * dt;
    const damping = Math.exp(-(2.8 + (1 - p.depth) * 0.5) * dt);
    p.vx *= damping;
    p.vy *= damping;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
}
