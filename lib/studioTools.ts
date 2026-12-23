import { identities } from "@/data/identity";
import { plans } from "@/data/editorial";
import { studyList } from "@/data/studio";

function distance(a: number[], b: number[]) {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}

// Deterministic farthest-point seeding on a small canvas. Ignore transparent pixels.
export function paletteFromPixels(data: Uint8ClampedArray, count: number) {
  const samples: number[][] = [];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] >= 128) samples.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (!samples.length) return [];
  let centres = [samples[Math.floor(samples.length / 2)]];
  const nearest = samples.map(() => Infinity);
  while (centres.length < count) {
    const last = centres[centres.length - 1];
    let far = 0;
    samples.forEach((rgb, i) => {
      nearest[i] = Math.min(nearest[i], distance(rgb, last));
      if (nearest[i] > nearest[far]) far = i;
    });
    if (nearest[far] < 4) break;
    centres.push(samples[far]);
  }
  const sizes = centres.map(() => 0);
  for (let iteration = 0; iteration < 16; iteration++) {
    const sums = centres.map(() => [0, 0, 0]);
    sizes.fill(0);
    for (const rgb of samples) {
      let best = 0,
        min = Infinity;
      centres.forEach((centre, j) => {
        const d = distance(rgb, centre);
        if (d < min) {
          best = j;
          min = d;
        }
      });
      sizes[best]++;
      for (let j = 0; j < 3; j++) sums[best][j] += rgb[j];
    }
    const next = sums.map((sum, i) => (sizes[i] ? sum.map((v) => v / sizes[i]) : centres[i]));
    const done = next.every((rgb, i) => distance(rgb, centres[i]) < 0.1);
    centres = next;
    if (done) break;
  }
  return [
    ...new Set(
      centres
        .map((rgb, i) => ({ rgb, size: sizes[i] }))
        .filter((p) => p.size)
        .sort((a, b) => b.size - a.size)
        .map(
          ({ rgb }) =>
            "#" +
            rgb
              .map((n) => Math.round(n).toString(16).padStart(2, "0"))
              .join("")
              .toUpperCase(),
        ),
    ),
  ];
}

// Index English words and adjacent Chinese character pairs, retaining the source URL.
function terms(text: string) {
  const tokens =
    text
      .toLowerCase()
      .replace(/(?:什么|怎么|怎样|如何|哪个|哪些|为什么|的|是|用|了|吗|有|和|与|要|在)/g, " ")
      .match(/[a-z0-9]+|[\u3400-\u9fff]+/g) ?? [];
  return tokens.flatMap((word) => {
    if (/^[a-z0-9]/.test(word))
      return /^(a|an|the|and|of|on|where|how|what|to|in|i|is|does|are|for|do|with)$/.test(word) ? [] : [word];
    return Array.from({ length: word.length - 1 }, (_, i) => word.slice(i, i + 2));
  });
}

export function retrieve(query: string, lang: "cn" | "en") {
  const names = studyList("identity");
  const specified = names.filter((item) =>
    [item.title.cn, item.title.en].some((name) => query.toLowerCase().includes(name.toLowerCase())),
  );
  const docs = names.flatMap((item) => {
    if (item.collection !== "identity") return [];
    const brand = item.slug,
      spec = identities[brand],
      plan = plans[brand];
    const passages = [
      ["identity", "色彩 配色 颜色 colours colors palette", spec.colours],
      ["identity", "标志 留白 图形 logo mark", spec.rules],
      ["identity", "字体 字标 排版 typography", spec.type],
      ["identity", "纸品 应用 paper", spec.notes],
      ["content", "读者 受众 audience", plan.brief],
      ["content", "复盘 指标 measurement", plan.check],
    ] as const;
    return passages.map(([collection, keywords, passage]) => {
      const name = item.title[lang];
      const body = passage[lang] + (passage === spec.colours ? " " + spec.palette.join(" ") : "");
      const words = terms([item.title.cn, spec.name, keywords, body].join(" "));
      return { name, brand, body, words, href: "/projects/" + collection + "/" + brand, collection };
    });
  });
  const unique = [...new Set(terms(query))];
  const single = /^[\u3400-\u9fff]$/.test(query.trim()) ? query.trim() : "";
  if (single) {
    unique.push(single);
    for (const doc of docs) {
      if (doc.body.includes(single) || doc.name.includes(single)) doc.words.push(single);
    }
  }
  const weights = unique.map(
    (word) => Math.log((docs.length + 1) / (1 + docs.filter((d) => d.words.includes(word)).length)) + 1,
  );
  return docs
    .map((doc) => {
      const matched = unique.filter((term) => doc.words.includes(term));
      const score = unique.reduce((sum, term, i) => {
        const tf = doc.words.filter((w) => w === term).length;
        return sum + (tf ? (1 + Math.log(tf)) * weights[i] : 0);
      }, 0);
      return { ...doc, score, matched };
    })
    .filter((d) => d.score > 0 && (!specified.length || specified.some((item) => item.slug === d.brand)))
    .sort((a, b) => b.matched.length - a.matched.length || b.score - a.score)
    .slice(0, 3);
}
