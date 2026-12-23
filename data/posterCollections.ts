import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

export type PosterItem = { src: string; readerSrc?: string; previewSrc: string };

export function getPosterCollection(folder: "event-ad-posters" | "course-posters"): PosterItem[] {
  const directory = path.join(process.cwd(), "public", "projects", "poster-design", folder);
  const thumbnails = path.join(process.cwd(), "public", "projects", "poster-design", "thumbnails", folder);

  return readdirSync(directory)
    .filter((name) => /\.(png|jpe?g|webp)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((name) => {
      const baseName = path.parse(name).name;
      const reader = "/portfolio/work/" + folder.replace("-posters", "") + "-" + baseName.split("_")[0] + ".webp";
      const cover = reader.replace(".webp", "-cover.webp");
      const thumbnail = `${baseName}.jpg`;
      return {
        src: `/projects/poster-design/${folder}/${encodeURIComponent(name)}`,
        readerSrc: existsSync(path.join(process.cwd(), "public", reader)) ? reader : undefined,
        previewSrc: existsSync(path.join(process.cwd(), "public", cover))
          ? cover
          : existsSync(path.join(thumbnails, thumbnail))
            ? `/projects/poster-design/thumbnails/${folder}/${encodeURIComponent(thumbnail)}`
            : `/projects/poster-design/${folder}/${encodeURIComponent(name)}`,
      };
    });
}
