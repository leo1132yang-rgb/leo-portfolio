import type { Metadata } from "next";
import { OtherSideEntry } from "@/components/other-side/OtherSideEntry";

export const metadata: Metadata = {
  title: "我的世界 / Leo’s World｜Leo 李阳",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23191b14'/%3E%3Ctext x='8' y='25' font-family='Georgia,serif' font-size='27' fill='%23e8e0d2'%3EL%3C/text%3E%3C/svg%3E",
  },
  description: "欢迎来到我的世界。慢慢探索 Leo 的房间、童年记忆、旅行地球与开放世界，看看那些我最核心、也最喜欢的内容。",
};

export default async function OtherSidePage({ searchParams }: { searchParams: Promise<{ enter?: string; from?: string }> }) {
  const query = await searchParams;
  const direct = query.enter === '1' && query.from === 'mobile-home';
  return <OtherSideEntry direct={direct} exitHref={direct ? '/#world' : '/'} />;
}
