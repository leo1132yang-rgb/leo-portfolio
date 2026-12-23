import { notFound } from "next/navigation";
import { Identity } from "@/components/studio/Identity";
import { Editorial } from "@/components/studio/Editorial";
import { Lab } from "@/components/studio/Lab";
import { StudioDetail } from "@/components/studio/Studio";
import { studies } from "@/data/studio";
import { portfolioMetadata } from "@/lib/portfolioMetadata";

export const dynamicParams = false;
export const generateStaticParams = () => studies.map(({ collection, slug }) => ({ collection, slug }));

type Props = { params: Promise<{ collection: string; slug: string }> };
async function resolveStudy({ params }: Props) {
  const { collection, slug } = await params;
  return studies.find((item) => item.collection === collection && item.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const item = await resolveStudy(props);
  return portfolioMetadata(
    item.title.cn + " · " + item.label.cn + "｜李阳 Leo Li",
    item.intro.cn,
    item.image,
  );
}

export default async function Page(props: Props) {
  const entry = await resolveStudy(props);
  return (
    <StudioDetail entry={entry}>
      {entry.collection === "ai-lab" ? (
        <Lab experiment={entry.slug} />
      ) : entry.collection === "identity" ? (
        <Identity brand={entry.slug} />
      ) : (
        <Editorial brand={entry.slug} />
      )}
    </StudioDetail>
  );
}
