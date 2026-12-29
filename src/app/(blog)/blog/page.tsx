import { Metadata } from "next";

import ParticleBackground from "@/src/components/particle-background";
import BlogsPage from "@/src/features/blog/blogs-page";
import { shareMetadata } from "@/src/lib/share-metadata";

export const metadata: Metadata = {
  title: "BLOG",
  alternates: { canonical: "/blog" },
  ...shareMetadata({
    title: "Blog",
    description: "Here I write whatever I want whenever I want.",
    path: "/blog",
  }),
};

export default function Page() {
  return (
    <>
      <BlogsPage />
      <ParticleBackground subtle />
    </>
  );
}
