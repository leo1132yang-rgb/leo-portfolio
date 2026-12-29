import type { Moment } from "./journey";

export const W = 640,
  H = 480;
export type PlayMode = "marbles" | "fishing" | "arcade" | "catch" | "fire";
export type Tone = "pop" | "glass" | "hit" | "miss" | "win" | "turn" | "water";
export type PlayHud = { score: number; target: number; moves: number; combo: number; note: string };
type Disk = { x: number; y: number; vx: number; vy: number; color: number; gone: boolean };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const marble = (x: number, y: number, color: number): Disk => ({ x, y, color, vx: 0, vy: 0, gone: false });

export const rules = {
  marbles: ["点彩珠瞄准并弹射，把四颗彩珠撞出粉笔圈。", "方向键瞄准，空格弹射。5 杆内三星。"],
  fishing: ["点水面放线，提前一点拦住小龙虾。", "方向键移线，空格下钩。空竿不超过 2 次得三星。"],
  arcade: ["点一下发球，左右滑动挡板，把金币都撞下来。", "方向键移动，空格发球。接住每一球得三星。"],
  catch: ["左右滑动竹篮，接住落下的果子。", "方向键移动。漏掉不超过 1 个得三星。"],
  fire: ["火候指针进入金色区时，点一下翻面。", "空格也能翻面。连续命中 3 次得三星。"],
} as const;

// The simulation runs in logical coordinates at 120 Hz, independently of DPR,
// pointer sampling rate and display refresh rate.
export class SummerPlay {
  readonly mode: PlayMode;
  readonly target: number;
  time = 0;
  score = 0;
  moves = 0;
  combo = 0;
  misses = 0;
  note = "";
  noteTime = 0;
  done = false;
  started = false;
  left = false;
  right = false;
  private remainder = 0;
  axis = 320;
  destination = 320;
  readonly disks = [
    marble(320, 423, 0),
    marble(230, 187, 1),
    marble(326, 107, 2),
    marble(406, 225, 3),
    marble(285, 258, 4),
  ];
  aim = -Math.PI / 2;
  moving = false;
  readonly drops: { x: number; y: number; speed: number; tilt: number }[] = [];
  nextDrop = 0.35;
  lastDropX = 320;
  hook = 0;
  lineSpeed = 0;
  caught = -1;
  readonly shrimp = [0, 1, 2, 3].map((i) => ({
    x: 100 + i * 142,
    y: 176 + 76 * i,
    dir: i % 2 ? 1 : -1,
    taken: false,
  }));
  readonly ball = { x: 320, y: 405, vx: 0, vy: 0 };
  readonly coins = Array.from({ length: 15 }, (_, i) => ({
    x: 100 + (i % 5) * 110,
    y: 75 + Math.floor(i / 5) * 65,
    gone: false,
  }));
  fireAngle = 0;
  heat = 0.03;
  private lastCoinTime = 0;
  particles: { x: number; y: number; vx: number; vy: number; life: number; hue: string }[] = [];
  constructor(
    public moment: Moment,
    public sound: (cue: Tone) => void,
    private random = Math.random,
  ) {
    this.mode = moment.mode as PlayMode;
    this.target = { marbles: 4, fishing: 3, catch: 8, arcade: 15, fire: 3 }[this.mode];
    for (const disk of this.disks.slice(1)) {
      disk.x += this.random() * 34 - 17;
      disk.y += this.random() * 22 - 11;
    }
  }
  get stars() {
    const penalty =
      this.mode === "marbles"
        ? Math.max(0, this.moves - 5)
        : Math.max(0, this.misses - { catch: 1, fishing: 2, fire: 0, arcade: 0 }[this.mode]);
    return penalty === 0 ? 3 : penalty <= 3 ? 2 : 1;
  }
  get hud(): PlayHud {
    return {
      score: this.score,
      target: this.target,
      moves: this.mode === "marbles" ? this.moves : this.misses,
      combo: this.combo,
      note: this.noteTime > 0 ? this.note : "",
    };
  }
  private say(msg: string) {
    this.note = msg;
    this.noteTime = 0.85;
  }
  private good(x: number, y: number) {
    this.score++;
    this.combo++;
    this.sound(this.mode === "marbles" ? "glass" : this.mode === "fishing" ? "water" : "hit");
    for (let j = 0; j < 16; j++) {
      const a = this.random() * Math.PI * 2,
        s = 85 + this.random() * 155;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s - 55,
        life: 0.28 + this.random() * 0.42,
        hue: ["#fff9c4", "#ffba42", "#ff8149", "#a4f3de"][j % 4],
      });
    }
    if (this.score >= this.target) {
      this.done = true;
      this.say("好样的！");
    }
  }
  private miss(msg: string) {
    this.misses++;
    this.combo = 0;
    this.sound("miss");
    this.say(msg);
  }
  steer(x: number, y: number) {
    if (this.done) return;
    if (this.mode === "marbles" && !this.moving) {
      this.aim = clamp(Math.atan2(Math.min(-1, y - 423), x - 320), -Math.PI + 0.13, -0.13);
    } else if (this.mode === "fishing" && !this.lineSpeed) this.destination = clamp(x, 28, W - 28);
    else if (this.mode === "arcade" || this.mode === "catch") this.destination = clamp(x, 67, W - 67);
  }
  act(x?: number, y?: number) {
    if (this.done) return;
    if (x !== undefined && y !== undefined) this.steer(x, y);
    this.started = true;
    if (this.mode === "marbles" && !this.moving) {
      const d = this.disks[0];
      d.vx = Math.cos(this.aim) * 960;
      d.vy = Math.sin(this.aim) * 960;
      this.moving = true;
      this.moves++;
      this.sound("pop");
    } else if (this.mode === "fishing" && !this.lineSpeed) {
      this.axis = this.destination;
      this.hook = 80;
      this.lineSpeed = 345;
      this.sound("water");
    } else if (this.mode === "arcade" && !this.ball.vy) {
      const aim = x === undefined ? -0.32 : clamp((x - this.ball.x) / 320, -0.86, 0.86);
      this.ball.vx = Math.sin(aim) * 350;
      this.ball.vy = -Math.cos(aim) * 350;
      this.sound("pop");
    } else if (this.mode === "fire") {
      if (this.noteTime > 0.62) return;
      const margin = 0.115 + Math.min(0.14, this.misses * 0.022);
      if (Math.abs(this.heat - 0.5) <= margin) {
        this.good(320, 242);
        this.fireAngle += 2.4;
        this.heat = 0.5 - 0.47 * Math.cos(this.fireAngle);
        if (!this.done) this.say("翻过来啦");
      } else this.miss(this.heat < 0.5 ? "再等一会儿" : "火旺了，再试一次");
    }
  }
  update(dt: number) {
    this.remainder += Math.min(0.1, Math.max(0, dt));
    while (this.remainder >= 1 / 120) {
      this.step(1 / 120);
      this.remainder -= 1 / 120;
    }
  }
  private step(dt: number) {
    this.noteTime = Math.max(0, this.noteTime - dt);
    if (this.particles.length) {
      for (const p of this.particles) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 450 * dt;
      }
      this.particles = this.particles.filter((p) => p.life > 0);
    }
    if (this.done) return;
    this.time += dt;
    const key = Number(this.right) - Number(this.left);
    if (this.mode === "marbles") {
      if (!this.moving) this.aim = clamp(this.aim + key * dt * 1.37, -Math.PI + 0.13, -0.13);
      else this.roll(dt);
      return;
    }
    if (this.mode === "fire") {
      this.fireAngle += dt * (1.62 + 0.27 * this.score);
      this.heat = 0.5 - 0.47 * Math.cos(this.fireAngle);
      return;
    }
    if (!this.lineSpeed) {
      const bound = this.mode === "fishing" ? 28 : 67;
      if (key) this.destination = clamp(this.destination + key * dt * 474, bound, W - bound);
      this.axis += clamp(this.destination - this.axis, -dt * 1100, dt * 1100);
    }
    if (this.mode === "catch") this.collect(dt);
    if (this.mode === "fishing") this.fish(dt);
    if (this.mode === "arcade") this.bounce(dt);
  }
  private roll(dt: number) {
    const disks = this.disks;
    for (const d of disks) {
      if (d.gone) continue;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      const velocity = Math.hypot(d.vx, d.vy);
      if (velocity > 0) {
        const drag = Math.max(0, 1 - ((490 + velocity * 0.19) * dt) / velocity);
        d.vx *= drag;
        d.vy *= drag;
      }
    }
    for (let i = 0; i < disks.length; i++)
      for (let j = i + 1; j < disks.length; j++) {
        const a = disks[i],
          b = disks[j];
        if (a.gone || b.gone) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy);
        if (!d || d >= 39) continue;
        const nx = dx / d,
          ny = dy / d,
          overlap = (39 - d) * 0.5;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;
        const impulse = ((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) * 0.94;
        if (impulse > 0) {
          a.vx -= nx * impulse;
          a.vy -= ny * impulse;
          b.vx += nx * impulse;
          b.vy += ny * impulse;
          if (impulse > 100) this.sound("glass");
        }
      }
    for (const d of disks) {
      if (d.gone) continue;
      if (d.color && Math.hypot(d.x - 320, d.y - 204) > 164) {
        d.gone = true;
        this.good(d.x, d.y);
      } else if (d.x < 0 || d.x > W || d.y < 0 || d.y > H) d.gone = true;
    }
    if (disks.every((d) => d.gone || Math.hypot(d.vx, d.vy) < 5)) {
      this.moving = false;
      Object.assign(disks[0], marble(320, 423, 0));
      if (!this.combo) this.say("点彩珠的中心试试");
      this.combo = 0;
    }
  }
  private collect(dt: number) {
    if (!this.started) return;
    this.nextDrop -= dt;
    if (this.nextDrop <= 0) {
      const x = clamp(this.lastDropX + (this.random() > 0.5 ? 1 : -1) * (95 + this.random() * 225), 56, W - 56);
      this.drops.push({ x, y: -28, speed: 145 + this.score * 10, tilt: this.random() * 3 });
      this.lastDropX = x;
      this.nextDrop = 1.13 - this.score * 0.055;
    }
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.speed += dt * 54;
      d.y += d.speed * dt;
      d.tilt += dt * 1.5;
      if (d.y >= 383 && d.y < 417 && Math.abs(d.x - this.axis) < 72) {
        this.drops.splice(i, 1);
        this.good(d.x, 395);
      } else if (d.y > H + 18) {
        this.drops.splice(i, 1);
        this.miss("看好落点");
      }
    }
  }
  private fish(dt: number) {
    for (const [i, s] of this.shrimp.entries()) {
      if (s.taken) continue;
      s.x += s.dir * (48 + 13 * i) * dt * (1 + 0.23 * Math.sin(this.time * 3 + i));
      if (s.x < 52 || s.x > W - 52) s.dir = s.x < 52 ? 1 : -1;
      s.y = 176 + i * 76 + Math.sin(this.time * 2 + i) * 12;
    }
    if (!this.lineSpeed) return;
    this.hook += this.lineSpeed * dt;
    if (this.lineSpeed > 0) {
      const hit = this.shrimp.findIndex(
        (s) =>
          !s.taken &&
          Math.abs(s.x - this.axis) < 43 + Math.min(30, this.misses * 3) &&
          Math.abs(s.y - this.hook) < 23,
      );
      if (hit >= 0) {
        this.shrimp[hit].taken = true;
        this.caught = hit;
        this.lineSpeed = -445;
        this.sound("pop");
      } else if (this.hook >= 452) {
        this.lineSpeed = -615;
        this.miss("朝它游去的方向，提前下钩");
      }
    } else if (this.hook <= 80) {
      if (this.caught >= 0) {
        this.good(this.axis, 90);
        this.caught = -1;
      }
      this.lineSpeed = 0;
      this.hook = 0;
    }
  }
  private bounce(dt: number) {
    const b = this.ball;
    if (!b.vy) {
      b.x = this.axis;
      b.y = 405;
      return;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < 21 || b.x > W - 21) {
      b.x = clamp(b.x, 21, W - 21);
      b.vx *= -1;
      this.sound("pop");
    }
    if (b.y < 23) {
      b.y = 23;
      b.vy = Math.abs(b.vy);
    }
    for (const coin of this.coins) {
      if (coin.gone) continue;
      const dx = b.x - coin.x,
        dy = b.y - coin.y;
      if (Math.abs(dx) < 50 && Math.abs(dy) < 27) {
        coin.gone = true;
        this.lastCoinTime = this.time;
        if (50 - Math.abs(dx) < 27 - Math.abs(dy)) b.vx *= -1;
        else b.vy *= -1;
        this.good(coin.x, coin.y);
        break;
      }
    }
    const width = 74 + Math.min(38, this.misses * 8);
    if (b.vy > 0 && b.y >= 406 && b.y <= 425 && Math.abs(b.x - this.axis) < width + 10) {
      let angle = clamp(((b.x - this.axis) / width) * 1.07, -1.07, 1.07);
      // Break a repeating bounce (especially when the last coin is off to one side).
      if (this.time - this.lastCoinTime > 4) {
        const left = this.coins.filter((coin) => !coin.gone);
        const next = left.sort((a, c) => Math.abs(a.x - b.x) - Math.abs(c.x - b.x))[0];
        if (next) angle = Math.atan2(next.x - b.x, 405 - next.y);
      }
      const speed = 350 + this.score * 6;
      b.vx = Math.sin(angle) * speed;
      b.vy = -Math.cos(angle) * speed;
      b.y = 405;
      this.sound("glass");
    } else if (b.y > H + 8) {
      b.vx = b.vy = 0;
      this.miss("再来一球");
    }
  }
}
