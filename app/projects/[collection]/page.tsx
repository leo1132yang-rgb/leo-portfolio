import { notFound } from "next/navigation";
import { StudioIndex } from "@/components/studio/Studio";
import { collections, collectionsIntro } from "@/data/studio";
import { portfolio } from "@/data/portfolioProjects";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const dynamicParams = false;
export const generateStaticParams = () => collections.map((collection) => ({ collection }));

type Props = { params: Promise<{ collection: string }> };

async function resolveCollection({ params }: Props) {
  const { collection } = await params;
  return collections.find((id) => id === collection) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const id = await resolveCollection(props);
  const item = portfolio.find((p) => p.id === id)!;
  if (!("image" in item)) notFound();
  return portfolioMetadata(item.title.cn + "｜李阳 Leo Li", collectionsIntro[id].cn, item.image);
}

export default async function Page(props: Props) {
  return <StudioIndex collection={await resolveCollection(props)} />;
}
