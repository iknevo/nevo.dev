import { format } from "date-fns";
import { ArrowUpRight } from "lucide-react";

import TransitionLink from "@/src/components/transition-link";
import { BLOG_SOURCES } from "@/src/definitions/blog-validation";
import { PostResponse } from "@/src/types";

interface Props {
  post: PostResponse;
}

const linkClassName =
  "group no-cursor focus-visible:outline-primary block w-full focus-visible:outline-2 focus-visible:outline-offset-4";

export default function BlogPost({ post }: Props) {
  if (post.externalUrl) {
    const source = BLOG_SOURCES.find((option) => option.value === post.source)?.label;
    return (
      <a
        href={post.externalUrl}
        target="_blank"
        rel="noreferrer noopener"
        className={linkClassName}
      >
        <PostRow
          title={post.title}
          meta={
            <>
              {format(post.createdAt, "dd MMM yyyy")} / {source ?? "Elsewhere"}
              <ArrowUpRight className="ml-1 inline size-4 align-text-top" />
            </>
          }
        />
      </a>
    );
  }

  return (
    <TransitionLink href={`/blog/post/${post.slug}`} className={linkClassName}>
      <PostRow
        title={post.title}
        meta={
          <>
            {format(post.createdAt, "dd MMM yyyy")} / {post.readingTime}
          </>
        }
      />
    </TransitionLink>
  );
}

function PostRow({ title, meta }: { title: string; meta: React.ReactNode }) {
  return (
    <article className="flex flex-col gap-3 py-6 sm:py-7 md:flex-row md:items-baseline md:justify-between md:gap-10">
      <h2 className="from-primary font-anton bg-linear-to-r from-50% to-white to-50% bg-size-[200%] bg-clip-text bg-right text-3xl leading-[1.05] text-transparent uppercase transition-[background-position] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-left group-focus-visible:bg-left sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      <p className="shrink-0 font-mono text-sm whitespace-nowrap text-white/50 transition-colors duration-300 group-hover:text-white/80">
        {meta}
      </p>
    </article>
  );
}
