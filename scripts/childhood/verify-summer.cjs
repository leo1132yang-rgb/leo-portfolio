const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
require.extensions[".ts"] = (module, filename) => {
  const compilerOptions = { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 };
  module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions }).outputText, filename);
};
const { SummerPlay, rules } = require("../../components/leo-room/childhood/summerPlay.ts");
const {
  chapters,
  stops,
  saveAlbum,
  loadAlbum,
  scoreKey,
} = require("../../components/leo-room/childhood/journey.ts");
const { SAVE_KEY } = require("../../components/leo-room/childhood/engine.ts");
const { memoryEvents } = require("../../components/leo-room/childhood/world.ts");

assert.equal(chapters.length, 6);
assert.equal(stops.length, 24);
assert.deepEqual(new Set(stops.map((v) => v.id)), new Set(memoryEvents.map((v) => v.id)));
assert.equal(new Set(stops.flatMap((v) => v.pages)).size, 18);
assert.equal(stops.filter((v) => v.mode !== "story").length, 15);
for (const stop of stops) if (stop.mode === "story") assert.equal(stop.details.length, 2);

const legacy = { version: 1, layoutVersion: 3, completed: ["xiaohei"], scene: "shop", x: 420 };
const data = new Map([
  [SAVE_KEY, JSON.stringify(legacy)],
  [scoreKey, "bad json"],
]);
global.localStorage = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
assert.deepEqual(loadAlbum(), { stamps: ["xiaohei"], stars: {} });
saveAlbum({ stamps: ["arrival", "marbles"], stars: { marbles: 3 } });
const album = loadAlbum();
assert.deepEqual(new Set(album.stamps), new Set(["xiaohei", "arrival", "marbles"]));
assert.equal(album.stars.marbles, 3);
assert.equal(JSON.parse(data.get(SAVE_KEY)).scene, "shop");
assert.equal(JSON.parse(data.get(SAVE_KEY)).x, 420);

function play(mode, rate, seed) {
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const game = new SummerPlay(
    stops.find((m) => m.mode === mode),
    () => {},
    random,
  );
  for (let i = 0; i < rate * 180 && !game.done; i++) {
    if (mode === "marbles" && !game.moving) {
      const target = game.disks.find((d) => d.color && !d.gone);
      game.act(target.x, target.y);
    }
    if (mode === "catch") {
      if (!game.started) game.act();
      if (game.drops.length) game.steer(game.drops[0].x, 390);
    }
    if (mode === "fishing" && !game.lineSpeed) {
      const shrimp = game.shrimp.find((s) => !s.taken);
      game.act(shrimp.x + (shrimp.dir * 60 * (shrimp.y - 80)) / 345, shrimp.y);
    }
    if (mode === "fire" && Math.abs(game.heat - 0.5) < 0.07) game.act();
    if (mode === "arcade") {
      if (!game.ball.vy) game.act();
      game.steer(game.ball.x + Math.sin(game.time * 5) * 44, 410);
    }
    game.update(1 / rate);
  }
  assert(game.done, mode + " incomplete at " + rate + " Hz (" + game.score + "/" + game.target + ")");
  assert.equal(game.score, game.target);
  const hud = game.hud;
  game.act();
  game.update(0.05);
  assert.equal(game.score, hud.score);
  assert(game.stars >= 1 && game.stars <= 3);
  return Math.ceil(game.time);
}
for (const mode of Object.keys(rules)) {
  const times = [30, 60, 90, 120, 144].flatMap((rate) =>
    [5, 23, 70, 122, 143].map((seed) => play(mode, rate, seed)),
  );
  console.log(mode, "25 rounds, longest", Math.max(...times), "s");
}
for (const art of ["/childhood-game/summer/cover.webp", ...stops.map((v) => v.art)]) {
  assert(fs.statSync(path.join(__dirname, "../../public", art)).size > 10000, art);
}
console.log("PASS summer: 24 memories, 18 pages, 15 games, 125 simulations, art and save compatibility");
