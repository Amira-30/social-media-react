import { useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Inbox } from "lucide-react";
import { postsApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { extractList, getNextPage, normalizePost } from "../api/normalize";
import PostComposer from "../components/PostComposer";
import PostCard from "../components/PostCard";
import Suggestions from "../components/Suggestions";
import { PostSkeleton } from "../components/Skeletons";

const LIMIT = 10;
const filters = [{ id: "all", label: "All posts" }, { id: "following", label: "Following" }];

export default function Home() {
  const [filter, setFilter] = useState("all");
  useEffect(() => { document.title = "Home | Orbit"; }, []);

  const query = useInfiniteQuery({
    queryKey: ["feed", filter],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const body =
        filter === "following"
          ? await postsApi.feed({ page: pageParam, limit: LIMIT, only: "following" })
          : await postsApi.all({ page: pageParam, limit: LIMIT });
      return { items: extractList(body, ["posts"]).map(normalizePost), next: getNextPage(body, pageParam, LIMIT) };
    },
    getNextPageParam: (last) => last.next,
  });

  const posts = query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-panel p-5"><PostComposer /></section>

      <Suggestions />

      <div className="flex gap-2">
        {filters.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${filter === f.id ? "border-accent bg-accent text-ink" : "border-line text-muted hover:text-white"}`}>
            {f.label}
          </button>
        ))}
      </div>

      {query.isLoading && [1, 2, 3].map((i) => <PostSkeleton key={i} />)}

      {query.isError && (
        <div className="rounded-2xl border border-danger/30 bg-danger/10 p-6 text-center">
          <p className="text-sm text-danger">{getErrorMessage(query.error)}</p>
          <button onClick={() => query.refetch()} className="btn btn-ghost mt-4">Try again</button>
        </div>
      )}

      {!query.isLoading && !query.isError && posts.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
          <Inbox size={36} className="text-accent" />
          <h2 className="mt-3 text-lg font-bold">Nothing here yet</h2>
          <p className="mt-1 text-sm text-muted">{filter === "following" ? "Follow people to see their posts here." : "Be the first to share something."}</p>
        </div>
      )}

      {posts.map((p) => <PostCard key={p.id} post={p} />)}

      {query.hasNextPage && (
        <button onClick={() => query.fetchNextPage()} disabled={query.isFetchingNextPage} className="btn btn-ghost mx-auto flex">
          {query.isFetchingNextPage ? "Loading..." : "Load more"}
        </button>
      )}
    </div>
  );
}
