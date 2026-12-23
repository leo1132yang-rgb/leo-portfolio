# 商业概念片

这里有四支独立概念广告。润田是以真实品牌为题的非委托习作，AMBRE、SEKTOR 和 ZIPPA 为虚构品牌。四支影片均采用 AI 辅助创作。产品镜头使用 Metal 离线渲染，音频使用 Python 和 NumPy 制作。三支虚构品牌短片使用合成音色，润田使用乐器采样与实录水声。

网站直接使用 `public/portfolio/cinema` 中的 MP4 和 WebP。日常开发和构建沿用 pnpm，无需重新渲染。站内入口为 `/projects/videos/commercial`，双语文案与分镜时间见 `data/films.ts`。

## 本地重新出片

在支持 Metal 的 Mac 上，从仓库根目录运行以下命令。渲染需要 Swift 编译器、macOS 字体、带 NumPy 的 Python 3，以及支持 libx264、AAC 和 WebP 的 FFmpeg。可以通过环境变量 `FFMPEG` 指定可执行文件的完整路径。

### 润田《水映青山》

```sh
bash scripts/cinema/render.sh runtian
python3 scripts/cinema/runtian_score.py
bash scripts/cinema/encode.sh runtian
```

- 30 秒，900 帧，8 个跳转点。晨雾、庐山、叶尖水珠、林间瀑布与落水击石。13.63 至 14.77 秒用飞溅的水雾衔接石面和山脊。湖面高光在 19.90 至 20.57 秒过渡到瓶肩的凝露。镜头沿瓶肩下移，切到瓶标后逐渐拉远。24.23 秒切至岸石上的单瓶全景，片尾分两行呈现「润田纯净水，滴滴润心田」。全片无旁白。
- 本片表现江西山水的意境。画面中的地点不代表绿盖纯净水的取水地。[产品与生产基地资料第 129 页](https://static.cninfo.com.cn/finalpage/2026-05-09/1225286586.PDF#page=129)区分了纯净水和矿泉水的生产基地。
- 三幅摄影作品分别用于林间雾气、山间湖湾和产品镜头的远景。依次为[庐山](https://www.pexels.com/photo/misty-aerial-view-of-lushan-mountain-china-34376752/)、[江西湖湾](https://www.pexels.com/photo/aerial-view-of-a-lake-and-green-hills-21968630/)和[鄱阳湖](https://www.pexels.com/photo/aerial-view-of-poyang-lake-at-sunset-29461566/)。另用六段实拍素材，依次为[山林晨雾](https://www.pexels.com/video/drone-footage-of-the-thick-fog-on-a-mountain-forest-2711145/)、[叶面水珠](https://www.pexels.com/video/droplets-of-water-on-green-leaves-6186126/)、[林间瀑布](https://www.pexels.com/video/stunning-forest-waterfall-aerial-view-31346765/)、[瀑布近景](https://www.pexels.com/video/cascading-waterfall-in-lush-forest-31035215/)、[飞瀑击石](https://www.pexels.com/video/close-up-of-water-falling-on-mossy-rocks-12356023/)、[水面反光](https://www.pexels.com/video/small-waves-and-ripples-of-water-1723096/)。这些实拍视频未标注为江西取景。照片和视频均按 [Pexels 许可](https://www.pexels.com/license/) 使用。
- 瓶型与标贴参考[润田包装展示图](https://static.foodtalks.cn/image/post/8151f99f2caf8dcf66e697fb1e5d4df5.png)。`runtian.metal` 渲染山雾、瓶内折射、瓶肩凝露和瓶底接触阴影。实拍水面延续至片尾，作为湖面散景、瓶壁透光和湿岸石高光的共同来源。岸石使用 Poly Haven 的 [Dark Rock](https://polyhaven.com/a/dark_rock) 材质。
- `render.sh runtian` 调用 `runtian_plates.py`，通过 FFmpeg 逐帧读取视频。每段的静态远景读取一次，和实拍视频一起交给 Metal 合成。从第 617 帧起以连续三帧加权平均来减轻高光闪烁，截取任意片段时也读取前后各一帧。初次渲染通过 curl 下载并校验视频、照片和材质，缓存在 `$CINEMA_CACHE/raw`。默认缓存目录为 `.tools/cinema`，可用 `PY3` 指定 Python 解释器。
- 配乐采用 [VCSL](https://github.com/sgossner/VCSL) 的 Kawai 钢琴和 [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE) 的大提琴采样。环境声结合合成水雾与 Freesound 实录的[岸边水声](https://freesound.org/s/568819/)、[水滴](https://freesound.org/people/qubodup/sounds/792932/)和[倒水声](https://freesound.org/people/ahamirikia/sounds/710550/)。这些声音素材均按 CC0 提供。首次执行 `runtian_score.py` 通过 curl 获取并缓存音频，网站播放不依赖外部素材站。
- `encode.sh runtian` 只导出这一部。若四部的画面和 WAV 已在同一个缓存目录，运行 `bash scripts/cinema/encode.sh all` 可按网页顺序输出四部单片和 78 秒合集。首页 48 秒的个人作品短片单独维护。

### 虚构品牌三部曲

```sh
bash scripts/cinema/render.sh ambre
bash scripts/cinema/render.sh sector
bash scripts/cinema/render.sh zippa
python3 scripts/cinema/score.py
bash scripts/cinema/encode.sh
```

- `render.swift` 使用 CoreText 绘制文字纹理。每支短片的文字和着色器分别保存在同名的 `.txt` 和 `.metal` 文件中。共有的摄影机和材质函数在 `studio.metal`，抗锯齿和后期处理在 `finish.metal`。
- 这三支片子各长 16 秒，30 fps，共 480 帧。母版按 3840 × 2160 渲染，网页以 1920 × 1080 播放。音频为 48 kHz 立体声。片长变动时需同步修改渲染帧数、音轨时长、缩略图时间和网页标注。
- `encode.sh` 会覆盖三支网页视频、封面和分镜缩略图。4K 单片和 48 秒合集留在 Git 忽略的 `.tools/cinema/masters`，不会随网站发布。

可将 `CINEMA_CACHE` 设为临时渲染目录，将 `CINEMA_WEB` 设为待验证的网页素材目录，在检查通过后再替换成片。画面与声音脚本应共用同一个渲染目录。
