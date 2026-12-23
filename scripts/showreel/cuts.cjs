// Work at 24 fps. Source frame sampling sets the speed of each shot before compositing.
const { spawnSync } = require("node:child_process");
const { mkdirSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const temp = process.env.SHOWREEL_CACHE || ".tools/showreel";
const dir = "public/portfolio/cinema/";
const sources = {
  sea: "public/projects/videos/personal-videos/videos/02_personal_video.mp4",
  street: "public/projects/videos/personal-videos/videos/03_personal_video.mp4",
  stage: "public/projects/videos/files/02_commercial_shenzhen_event_promo.mp4",
  gala: "public/cases/annual-dinner/04_selected-assets/video.mp4",
  ambre: dir + "ambre.mp4",
  sector: dir + "sector.mp4",
  zippa: dir + "zippa.mp4",
};
// [first frame, duration in frames, source, source in-point (seconds), samples per source second].
// 24 / samples is the playback speed. No duplicated frames for the 30 and 60 fps material.
const cuts = [
  [0, 84, "sea", 14.18, 30],
  [84, 24, "street", 20.2, 30],
  [108, 24, "street", 33.36, 30],
  [132, 18, "street", 62, 30],
  [150, 48, "street", 41.5, 30],
  [182, 116, "stage", 109.55, 30],
  [182, 116, "stage", 337.0, 30],
  [182, 116, "stage", 461.92, 30],
  [284, 54, "stage", 492.87, 30],
  [336, 48, "stage", 103.39, 30],
  [384, 42, "gala", 49.38, 32],
  [426, 36, "gala", 9.84, 50],
  [462, 66, "gala", 140.39, 42],
  [528, 60, "gala", 178.0, 32],
  [764, 30, "sector", 7.65, 30],
  [794, 24, "sector", 0.48, 30],
  [818, 46, "sector", 10.2, 30],
  [864, 21, "zippa", 0.62, 30],
  [885, 18, "zippa", 1.96, 30],
  [903, 21, "zippa", 6.5, 30],
  [924, 15, "zippa", 10.3, 30],
  [939, 24, "ambre", 1.22, 30],
  [963, 21, "ambre", 4.61, 30],
  [984, 36, "ambre", 10.43, 30],
  [1016, 48, "street", 86.4, 30],
  [1050, 102, "sea", 33.07, 36],
];
function file(index, frame) {
  return join(temp, "frames", String(index) + "-" + String(frame).padStart(3, "0") + ".jpg");
}
if (require.main === module) {
  mkdirSync(join(temp, "frames"), { recursive: true });
  cuts.forEach(([, n, src, time, rate], index) => {
    const result = spawnSync(
      process.env.FFMPEG || "ffmpeg",
      [
        "-v",
        "error",
        "-y",
        "-ss",
        String(time),
        "-i",
        sources[src],
        "-an",
        "-vf",
        "fps=" +
          rate +
          ",eq=saturation=" +
          ({ sea: 0.81, street: 0.84, stage: 0.74, gala: 0.79, zippa: 0.89 }[src] ?? 1) +
          ":contrast=1.045",
        "-frames:v",
        String(n),
        "-q:v",
        "1",
        "-start_number",
        "0",
        file(index, "%03d"),
      ],
      { stdio: "inherit" },
    );
    if (result.status !== 0 || !existsSync(file(index, n - 1))) throw new Error("Incomplete cut " + index);
    console.log(index, src);
  });
}
module.exports = { cuts, file, temp };
