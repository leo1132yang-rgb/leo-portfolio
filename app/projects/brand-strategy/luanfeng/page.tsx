import { WuwangCase } from "@/components/practice/Wuwang";
import { Luanfeng } from "@/components/practice/Luanfeng";
import { wuwang } from "@/data/wuwang";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

const work = wuwang[0];
export const metadata = portfolioMetadata("鸾凤和鸣 · 系列策略与短片｜李阳 Leo Li", work.description.cn, work.image);
export default function Page() {
  return <WuwangCase index={0}><Luanfeng /></WuwangCase>;
}
