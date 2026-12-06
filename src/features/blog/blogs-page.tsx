"use client";

import { ArrowLeft } from "lucide-react";

import { LoaderSmall } from "@/src/components/loader-small";
import TransitionLink from "@/src/components/transition-link";
import { useGetPosts } from "@/src/features/blog/api/use-get-posts";

import BlogPost from "./blog-post";

export default function BlogsPage() {
  const { data: posts = [], isLoading } = useGetPosts();

  return (
    <section className="px-6 pt-5 pb-14 md:px-0">
      <div className="container">
        <TransitionLink
          href="/"
          className="group mb-12 inline-flex h-12 items-center gap-2 md:mb-16"
        >
          <ArrowLeft className="group-hover:text-primary transition-all duration-300 group-hover:-translate-x-1" />
          Back
        </TransitionLink>

        <header className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
          <h1 className="font-anton text-6xl leading-[0.9] uppercase sm:text-7xl lg:text-8xl">
            Blog
          </h1>
          <p className="max-w-sm text-base text-white/60 md:text-right">
            Here I write whatever I want whenever I want.
          </p>
        </header>

        {posts.length === 0 && !isLoading && (
          <p className="text-muted-foreground py-10 text-xl sm:text-2xl">
            There are no blog posts yet.
          </p>
        )}
        {isLoading ? (
          <div className="flex min-h-[40vh] justify-center pt-20">
            <LoaderSmall className="p-0" />
          </div>
        ) : (
          <ul className="border-b border-white/10">
            {posts.map((post) => (
              <li key={post._id} className="border-t border-white/10">
                <BlogPost post={post} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
