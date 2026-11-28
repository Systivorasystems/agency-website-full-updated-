import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { postsQuery, type BlogPost } from "@/lib/content";

/** Published blog posts plus the categories they use. */
export function useBlogs(initialPosts?: BlogPost[] | null) {
  // Posts from the page loader keep the server and browser first render identical.
  const { data, isLoading, isError } = useQuery({
    ...postsQuery,
    initialData: () => initialPosts ?? undefined,
  });
  return useMemo(() => {
    const posts = data ?? [];
    return {
      posts,
      categories: ["All Posts", ...Array.from(new Set(posts.map((p) => p.category)))],
      isLoading,
      isError,
    };
  }, [data, isLoading, isError]);
}
