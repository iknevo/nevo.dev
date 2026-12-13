"use client";

import { format } from "date-fns";
import Link from "next/link";

import AdminSectionButton from "@/src/components/admin-section-button";
import { BLOG_SOURCES } from "@/src/definitions/blog-validation";
import {
  HiddenTag,
  RowIndex,
  ViewLink,
  rowClasses,
  rowTitleClasses,
} from "@/src/features/admin/shared/admin-list";
import AdminSection, {
  AdminEmptyState,
  AdminRefreshError,
  AdminSectionError,
  AdminSectionLoading,
} from "@/src/features/admin/shared/admin-section";
import { useGetPosts } from "@/src/features/blog/api/use-get-posts";
import { cn } from "@/src/lib/utils";

export default function BlogSection() {
  const { data: posts, isLoading, isError, refetch } = useGetPosts(true);

  return (
    <AdminSection
      title="Blog"
      count={posts?.length}
      action={<AdminSectionButton href="/admin/blog/add">New post</AdminSectionButton>}
    >
      {isLoading ? (
        <AdminSectionLoading />
      ) : isError && !posts ? (
        <AdminSectionError message="We couldn't load your posts." onRetry={() => refetch()} />
      ) : (
        <>
          {isError && (
            <AdminRefreshError message="Couldn't refresh the posts." onRetry={() => refetch()} />
          )}
          {!posts?.length && <AdminEmptyState>No posts yet.</AdminEmptyState>}

          {!!posts?.length && (
            <ul className="border-t border-white/10">
              {posts.map((post, index) => {
                const source = BLOG_SOURCES.find((option) => option.value === post.source)?.label;
                const viewHref =
                  post.externalUrl || `/blog/post/${post.slug}${post.hide ? "?preview=1" : ""}`;
                return (
                  <li key={post._id} className="flex items-start gap-4 border-b border-white/10">
                    <Link
                      href={`/admin/blog/edit/${post._id}`}
                      aria-label={`Edit ${post.title}`}
                      className={cn(rowClasses, "no-cursor")}
                    >
                      <RowIndex index={index} />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            rowTitleClasses,
                            "font-anton text-3xl leading-[1.05] uppercase sm:text-4xl",
                            post.hide && "opacity-50"
                          )}
                        >
                          {post.title}
                        </span>
                        <span
                          className={cn(
                            "mt-3 block font-mono text-sm text-white/50",
                            post.hide && "opacity-50"
                          )}
                        >
                          {format(post.createdAt, "dd MMM yyyy")}
                          {post.externalUrl
                            ? ` / ${source ?? "Elsewhere"}`
                            : post.readingTime && ` / ${post.readingTime}`}
                          {post.views > 0 &&
                            ` / ${post.views} ${post.views === 1 ? "view" : "views"}`}
                        </span>
                        {post.hide && (
                          <span className="mt-3 block sm:hidden">
                            <HiddenTag />
                          </span>
                        )}
                      </span>
                      {post.hide && (
                        <span className="hidden shrink-0 pt-1 sm:block">
                          <HiddenTag />
                        </span>
                      )}
                    </Link>
                    <ViewLink
                      href={viewHref}
                      label={
                        post.externalUrl ? `Open ${post.title}` : `View ${post.title} on the site`
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </AdminSection>
  );
}
