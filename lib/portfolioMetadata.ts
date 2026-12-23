import type { Metadata } from "next";

export function portfolioMetadata(title: string, description: string, photo: string): Metadata {
  const image = new URL(photo, "https://leo-portfolio-gray.vercel.app");
  return {
    title,
    description,
    icons: { icon: "/portfolio/leo.svg" },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    openGraph: {
      type: "website",
      locale: "zh_CN",
      siteName: "李阳 Leo Li",
      title,
      description,
      images: [{ url: image, alt: title }],
    },
  };
}
