import { WuwangCase } from "@/components/practice/Wuwang";
import { Crown } from "@/components/practice/Crown";
import { wuwang } from "@/data/wuwang";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

const work = wuwang[1];
export const metadata = portfolioMetadata("国博翟冠复原 · 纪录片｜李阳 Leo Li", work.description.cn, work.image);
export default function Page() {
  return <WuwangCase index={1}><Crown /></WuwangCase>;
}
