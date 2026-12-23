import { notFound } from "next/navigation";
import { EventCase } from "@/components/brand/EventCase";
import { eventIndex, eventTypes } from "@/data/eventIndex";
import { studies } from "@/data/eventCases";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

type Props = { params: Promise<{ event: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(studies).map((event) => ({ event }));
}
async function resolveEvent({ params }: Props) {
  const { event } = await params;
  const entry = eventIndex.find((item) => item.slug === event);
  if (!entry || entry.type === "live") notFound();
  return { entry, study: studies[entry.slug] };
}
export async function generateMetadata(props: Props) {
  const { entry, study } = await resolveEvent(props);
  return portfolioMetadata(
    entry.name.cn + " · " + entry.title.cn + "｜李阳 Leo Li",
    eventTypes[entry.type].cn + "。" + study.intro.cn,
    entry.image,
  );
}
export default async function Page(props: Props) {
  const { entry, study } = await resolveEvent(props);
  return <EventCase key={entry.slug} entry={entry} study={study} />;
}
