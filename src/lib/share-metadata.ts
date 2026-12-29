import type { Metadata } from "next";

const DEFAULT_IMAGE = "/opengraph-image";
const SHARE_SIZE = { width: 1200, height: 630 };

type ShareOptions = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  type?: "website" | "article";
};

function toShareImage(image?: string | null) {
  if (!image) return DEFAULT_IMAGE;
  if (!image.startsWith("https://res.cloudinary.com/")) return image;
  const { width, height } = SHARE_SIZE;
  return image.replace("/image/upload/", `/image/upload/c_fill,w_${width},h_${height},f_jpg/`);
}

export function shareMetadata({
  title,
  description,
  path,
  image,
  type = "website",
}: ShareOptions): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ url: toShareImage(image), ...SHARE_SIZE, alt: title }];
  return {
    openGraph: { title, description, url: path, siteName: "NEVO", type, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
