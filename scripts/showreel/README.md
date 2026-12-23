# 李阳作品集 / Leo Li · Selected Work

48 秒，24 fps，2∶1 画幅。两份视频分别为 2160 × 1080 和 1440 × 720。片头和片尾取自东龙洲，香港街景、深圳博物馆演出、年会及三支概念广告来自站内已有影像。网络运营部分用 `lights.cjs` 在三维空间中投射 500 个光点。没有取用内部系统画面。音轨由 `score.py` 合成，120 BPM，共 24 小节。

站点直接提供 `public/portfolio/showreel` 里的两份 MP4、封面和缩略图。三部原片的章节图放在 `public/portfolio/chapters`。正常开发和 `pnpm build` 不需要重新渲染，也不用安装离线制作工具。

## 重新制作

在仓库根目录运行。制作环境为 Node 24、@napi-rs/canvas 0.1.100、Python 3 和 NumPy、带 libx264 和 libwebp 的 FFmpeg。渲染依赖 macOS 的宋体、苹方、Menlo 和 Baskerville 字体。可将 canvas 安装在单独目录，用 `NODE_PATH` 指向其 node_modules。FFmpeg 的路径可通过 `FFMPEG` 指定，默认使用命令行中的 `ffmpeg`。

```sh
node scripts/showreel/cuts.cjs
python3 scripts/showreel/score.py
node scripts/showreel/render.cjs
node scripts/showreel/exports.cjs
```

- `cuts.cjs` 定义源片、剪辑点和采样帧率。`render.cjs` 里的镜头轨迹与剪辑表按序对应，24 除以采样帧率就是回放速度。中间帧与 WAV 默认写入 `.tools/showreel`，可用 `SHOWREEL_CACHE` 更改。
- `render.cjs --proof` 只渲染抽样画面供校对。改动剪辑节奏时，同步调整画面上的文字、缩略图帧和 `data/showreel.json` 中以秒为单位的起点。首页精选、播放器和项目链接共用这份清单。
- `exports.cjs` 从 1080p 成片生成手机版及静帧。加 `--stills-only` 可跳过转码。原片章节的跳转位置和双语名称在 `data/films.ts` 中，预览图可选择该段中更有代表性的帧。
- 打开 `/#showreel` 可直接进入放映。完整影片使用 `/projects/videos#film-<slug>`。已对外分享的影片需保留 slug。
