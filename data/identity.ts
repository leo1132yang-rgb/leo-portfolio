import { copy } from "./studio";

export const identities = {
  wujian: {
    name: "WUJIAN",
    palette: ["#792220", "#F6E9D3", "#C59B65", "#342624"],
    colours: copy(
      "朱红用在外盒，米白留给罐身与信纸。金色只点在山纹上，长文一律用深褐。",
      "Vermilion outside, warm rice paper on the tin and letter. Gold picks out the ridges. Long text stays dark brown.",
    ),
    mark: copy("三道山线之间，留一层雾", "Mist between three ridges"),
    rules: copy(
      "每一道线都比上一道晚一点到达山顶。以一个汉字的宽度为单位，四边留半字空白。小于 24 毫米的封签只用山纹。",
      "Each line reaches its peak slightly later. Keep half a Chinese character clear on each side. On seals under 24 mm, keep just the ridges.",
    ),
    type: copy(
      "宋体竖排，细衬线英文放在落款的位置。中文字号约为英文的四倍。",
      "Vertical Song lettering, with a fine serif signature at a quarter of the Chinese type size.",
    ),
    application: copy("把山展开", "Unfold the hills"),
    notes: copy(
      "信封上只烫一枚小山印。打开以后，三道线延展成一整幅山水，对折线以上留给写信的人。",
      "A single seal on the envelope opens into a panorama. The upper half of the folded sheet belongs to the writer.",
    ),
    extension: "/portfolio/studio/letter.webp",
  },
  slope: {
    name: "SLOPE 07",
    palette: ["#102E68", "#FFF3DA", "#2453BC", "#C2C6C7"],
    colours: copy(
      "深海蓝与奶油白成对使用。亮蓝留给指示信息，银灰呼应咖啡亭的金属台面。",
      "Harbour navy pairs with cream. Brighter blue is reserved for wayfinding, silver grey for the metal counter.",
    ),
    mark: copy("两颗豆，一道斜坡", "Two beans and an incline"),
    rules: copy(
      "以两颗豆子的直径作上下留白。斜面沿卡片长边上升约 18°，蓝色面始终落在右下角。杯套只露出双线时也能辨认。",
      "Leave two bean diameters above and below. The slope rises about 18° with blue at bottom right. Two stripes identify the cup even under a hand.",
    ),
    type: copy(
      "大写窄体紧排，数字与字母同高。招牌从远处看，07 仍然是一个完整的色块。",
      "Closely set condensed capitals. Numerals share the cap height so 07 reads as a single shape at a distance.",
    ),
    application: copy("把屋檐放进口袋", "A roofline in your pocket"),
    notes: copy(
      "盲品卡正面取自咖啡亭的斜檐。先圈出喜欢的那杯，翻到背面才揭晓产地和烘焙信息，避免标签先替人决定。",
      "The tasting card borrows the roofline. Circle a favourite before flipping the card to reveal its origin and roast.",
    ),
    extension: "/portfolio/events/slope-print.svg",
  },
  moss: {
    name: "MOSS HOUR",
    palette: ["#343F2C", "#F1E8D6", "#92916F", "#875027"],
    colours: copy(
      "苔绿印在纸套，暖白作底。灰绿留给植物的影子，琥珀色只在瓶身出现。",
      "Moss ink on warm white. Muted sage for the shadows of leaves. Amber belongs to the glass alone.",
    ),
    mark: copy("在名字旁，留一片阴影", "Space for a leaf shadow"),
    rules: copy(
      "蕨叶由下而上逐渐收窄，沿中脉错开生长。字标左右各留一个 M 的宽度。瓶贴窄于 30 毫米时，只保留字标。",
      "The frond tapers with alternating leaves. Leave one M clear on each side of the name. Below 30 mm on a bottle, use only the wordmark.",
    ),
    type: copy(
      "细衬线大写，字距拉开到四分之一个字身。把植物移到纸套上，瓶贴只排一行。",
      "Serif capitals with quarter-em spacing. The frond goes on the sleeve, leaving one line on the bottle label.",
    ),
    application: copy("一张折页，两次试香", "One fold, two encounters"),
    notes: copy(
      "把两根试香纸分开收纳，叶尖标明插入方向。折页合拢后，露出的一角苔绿会成为书页里的标记。",
      "Two scent strips sit apart. A leaf tip indicates how to insert each one. A corner of green doubles as a bookmark.",
    ),
    extension: "/portfolio/events/moss-print.svg",
  },
};
