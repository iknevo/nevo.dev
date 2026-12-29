import { Metadata } from "next";

import PostPreview from "@/src/features/blog/post-preview";
import { getPost, notFoundOn404 } from "@/src/lib/server-api";
import { shareMetadata } from "@/src/lib/share-metadata";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const { preview } = await searchParams;
  try {
    const post = await getPost(id, preview === "1");
    return {
      title: post.title,
      description: post.summary,
      alternates: {
        canonical: `/blog/post/${post.slug}`,
      },
      ...shareMetadata({
        title: post.title,
        description: post.summary,
        path: `/blog/post/${post.slug}`,
        image: post.image,
        type: "article",
      }),
      ...(post.hide && { robots: { index: false, follow: false } }),
    };
  } catch {
    return {
      title: "Post Not Found",
    };
  }
}

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const { preview } = await searchParams;
  await notFoundOn404(getPost(id, preview === "1"));
  return <PostPreview id={id} />;
}
