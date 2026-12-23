// Generate the mobile edition and stills for direct chapter links.
const { execFileSync } = require("node:child_process");
const { mkdirSync } = require("node:fs");
const dir = "public/portfolio/showreel/";
const ff = (...args) =>
  execFileSync(process.env.FFMPEG || "ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    stdio: "inherit",
  });
if (!process.argv.includes("--stills-only"))
  ff(
    "-i",
    dir + "leo-li.mp4",
    "-vf",
    "scale=1440:720:flags=lanczos",
    "-c:v",
    "libx264",
    "-crf",
    "23",
    "-preset",
    "fast",
    "-maxrate",
    "2400k",
    "-bufsize",
    "4800k",
    "-g",
    "48",
    "-movflags",
    "+faststart",
    "-c:a",
    "copy",
    dir + "leo-li-720.mp4",
  );
ff(
  "-ss",
  "42.4",
  "-i",
  "public/projects/videos/personal-videos/videos/03_personal_video.mp4",
  "-frames:v",
  "1",
  "-vf",
  "scale='min(iw,1600)':-2",
  "-c:v",
  "libwebp",
  "-quality",
  "88",
  dir + "hong-kong.webp",
);
ff(
  "-ss",
  "45.5",
  "-i",
  dir + "leo-li.mp4",
  "-frames:v",
  "1",
  "-vf",
  "scale=1280:-2",
  "-c:v",
  "libwebp",
  "-quality",
  "87",
  dir + "end.webp",
);
const out = "public/portfolio/chapters/";
mkdirSync(out, { recursive: true });
for (const [slug, file, times] of [
  ["hong-kong", "personal-videos/videos/03_personal_video", [2, 21, 43, 63]],
  ["silk-road", "files/02_commercial_shenzhen_event_promo", [110, 336, 462, 688]],
  ["champ-dinner", "event-highlights/videos/07_event_highlight_moments", [14, 50, 140, 179]],
]) {
  times.forEach((time, i) =>
    ff(
      "-ss",
      String(time),
      "-i",
      "public/projects/videos/" + file + ".mp4",
      "-frames:v",
      "1",
      "-s",
      "432x243",
      "-c:v",
      "libwebp",
      "-quality",
      "82",
      out + slug + "-" + i + ".webp",
    ),
  );
}
