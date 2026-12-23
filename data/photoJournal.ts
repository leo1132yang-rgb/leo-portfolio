import { photoWallImages } from "./photoWall";

function frame(id: number, place: string, title: string, caption: string) {
  return { ...photoWallImages[id - 1], en: { place, title, caption } };
}

export const photos = [
  frame(
    21,
    "Hualien",
    "I’ll come back to Hualien",
    "It was so beautiful. If I go back to Taiwan, I know I’ll be back here.",
  ),
  frame(
    1,
    "Qinghai Lake",
    "Northwest China, solo",
    "I spent the National Day holiday during the pandemic travelling alone. I still remember seeing Qinghai Lake for the first time.",
  ),
  frame(
    2,
    "Zhuhai",
    "Two eras, one frame",
    "I’d never caught old and new like this before. That little viewfinder made me see Zhuhai all over again.",
  ),
  frame(
    9,
    "Macao",
    "Fireworks in Macao",
    "I went all the way to Macao for a fireworks show. Some things really are worth the trip.",
  ),
  frame(
    10,
    "Altay, Xinjiang",
    "Altay",
    "I took so many pictures in Xinjiang. I still can’t put its beauty into words.",
  ),
  frame(
    8,
    "Qarhan Salt Lake",
    "I left on my own and came back with friends",
    "I shared a car with some wonderful people in the northwest. Sometimes the best surprise on the road is who you meet.",
  ),
  frame(
    26,
    "Tiger Leaping Gorge, Yunnan",
    "Into Tiger Leaping Gorge",
    "Two days of hiking. Exhausting, beautiful, and we even got to see a sky full of stars.",
  ),
  frame(
    22,
    "Yingtan",
    "Sunset at home",
    "A sunset from the balcony at home. I wonder whether it stayed with me because of the light or because it was home.",
  ),
  frame(
    15,
    "Tai Mo Shan, Hong Kong",
    "I thought it was the last time",
    "One last camping trip before moving home. I thought I’d never come back to Hong Kong. We climbed the wrong peak and spent the night worrying about wild boar.",
  ),
];
export const coverPhotos = [
  { ...photos[0], image: "hualien" },
  {
    ...frame(
      28,
      "Maldives",
      "The sea I’d been looking for",
      "I’d never seen blue like this before. I still want to go back and try another island.",
    ),
    image: "maldives",
  },
  {
    ...frame(
      3,
      "Pattaya",
      "The jump",
      "I was terrified just before the jump. Once I was out of the plane, all I could think was how thrilling it felt.",
    ),
    image: "pattaya",
  },
  { ...photos[5], image: "salt-lake" },
];
