"use client";

import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import ImageWithLightbox from "@/src/components/image-with-lightbox";
import LoadError from "@/src/components/load-error";
import { LoaderSmall } from "@/src/components/loader-small";
import TransitionLink from "@/src/components/transition-link";
import { Skeleton } from "@/src/components/ui/skeleton";
import { useGetPost } from "@/src/features/blog/api/use-get-post";
import { useTrackPostView } from "@/src/features/blog/hooks/use-track-post-view";
import Preview from "@/src/features/code-editor/preview";

interface Props {
  id: string;
}

export default function PostPreview({ id }: Props) {
  const isPreview = useSearchParams().get("preview") === "1";
  const { data: post, isLoading, isError, refetch, isFetching } = useGetPost(id, isPreview);
  const [loaded, setLoaded] = useState(false);
  const externalUrl = isPreview ? undefined : post?.externalUrl;
  useTrackPostView(isPreview || externalUrl ? undefined : post?._id);

  useEffect(() => {
    if (externalUrl) window.location.replace(externalUrl);
  }, [externalUrl]);

  return (
    <section className="selection:!bg-primary pt-5 pb-14 select-text">
      <div className="container">
        <TransitionLink
          href="/blog"
          className="group mb-12 inline-flex h-12 items-center gap-2 md:mb-16"
        >
          <ArrowLeft className="group-hover:text-primary transition-all duration-300 group-hover:-translate-x-1" />
          Back
        </TransitionLink>

        {isLoading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <LoaderSmall />
          </div>
        ) : isError && !post ? (
          <LoadError what="this post" onRetry={() => refetch()} retrying={isFetching} />
        ) : !post ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <p className="text-muted-foreground text-center text-2xl sm:text-3xl">
              Blog post not found <span className="text-primary">!</span>
            </p>
          </div>
        ) : (
          <article>
            <header className="mx-auto max-w-4xl">
              {post.hide && (
                <p className="mb-8 rounded-md border border-dashed border-white/20 px-4 py-3 text-sm text-white/70">
                  Hidden post: only you can see this preview.
                </p>
              )}
              <h1 className="font-anton text-4xl leading-[1] uppercase sm:text-5xl lg:text-6xl">
                {post.title}
              </h1>
              <p className="mt-5 font-mono text-sm text-white/50">
                <time dateTime={new Date(post.createdAt).toISOString()}>
                  {format(post.createdAt, "dd MMM yyyy")}
                </time>
                <span className="mx-2 text-white/25">/</span>
                {post.readingTime}
                {post.views > 0 && (
                  <>
                    <span className="mx-2 text-white/25">/</span>
                    {post.views} {post.views === 1 ? "view" : "views"}
                  </>
                )}
              </p>
              <p className="mt-6 text-lg leading-relaxed text-white/75 sm:text-xl">
                {post.summary}
              </p>
              {post.tags.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1 font-mono text-sm text-white/50">
                  {post.tags.map((tag) => (
                    <li key={tag}>
                      <span className="text-primary">#</span>
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </header>

            {post.image && (
              <ImageWithLightbox
                src={post.image}
                alt={post.title}
                className="dark mx-auto mt-10 aspect-[16/9] w-full max-w-4xl rounded-lg border border-white/10 sm:mt-14"
              >
                {!loaded && <Skeleton className="absolute inset-0" />}
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 896px) 100vw, 896px"
                  onLoad={() => setLoaded(true)}
                  priority
                />
              </ImageWithLightbox>
            )}

            <div className="mx-auto mt-12 max-w-4xl sm:mt-16">
              <Preview
                doc={post.doc}
                className="article-body overflow-x-auto rounded-none border-0 p-0"
              />
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
