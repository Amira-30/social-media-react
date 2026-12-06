import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ImagePlus, Send, X } from "lucide-react";
import { commentsApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { extractList, getNextPage, normalizeComment } from "../api/normalize";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import CommentItem from "./CommentItem";
import { CommentSkeleton } from "./Skeletons";

const LIMIT = 10;

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const fileRef = useRef(null);
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const query = useInfiniteQuery({
    queryKey: ["comments", postId],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const body = await commentsApi.list(postId, { page: pageParam, limit: LIMIT });
      return { items: extractList(body, ["comments"]).map(normalizeComment), next: getNextPage(body, pageParam, LIMIT) };
    },
    getNextPageParam: (last) => last.next,
  });

  const create = useMutation({
    mutationFn: () => commentsApi.create(postId, { content, image: file }),
    onSuccess: () => {
      toast.success("Comment added");
      setContent("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      qc.invalidateQueries({ queryKey: ["comments", postId] });
      qc.invalidateQueries({ queryKey: ["post", postId] });
      qc.invalidateQueries({ queryKey: ["feed"] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const submit = (e) => {
    e.preventDefault();
    if (!content.trim() && !file) return toast.error("Write a comment first");
    create.mutate();
  };

  const comments = query.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-lg font-bold">Comments</h2>

      <form onSubmit={submit} className="mb-6 flex gap-3">
        <Avatar user={user} size={36} />
        <div className="min-w-0 flex-1">
          <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={2} placeholder="Write a comment..." className="input resize-none" />
          {preview && (
            <div className="relative mt-2 inline-block">
              <img src={preview} alt="Selected" className="max-h-40 rounded-xl border border-line object-cover" />
              <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }}
                className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-black/70" aria-label="Remove image"><X size={14} /></button>
            </div>
          )}
          <div className="mt-2 flex items-center justify-between">
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <button type="button" className="icon-btn" onClick={() => fileRef.current?.click()} aria-label="Add image"><ImagePlus size={18} /></button>
            <button className="btn btn-accent !py-2" disabled={create.isPending}><Send size={15} />{create.isPending ? "Sending..." : "Comment"}</button>
          </div>
        </div>
      </form>

      <div className="space-y-4">
        {query.isLoading && [1, 2, 3].map((i) => <CommentSkeleton key={i} />)}
        {query.isError && (
          <p className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
            {getErrorMessage(query.error)} <button onClick={() => query.refetch()} className="underline">Retry</button>
          </p>
        )}
        {!query.isLoading && !query.isError && comments.length === 0 && (
          <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">No comments yet. Be the first to comment.</p>
        )}
        {comments.map((c) => <CommentItem key={c.id} comment={c} postId={postId} />)}
      </div>

      {query.hasNextPage && (
        <button onClick={() => query.fetchNextPage()} disabled={query.isFetchingNextPage} className="btn btn-ghost mx-auto mt-6 flex">
          {query.isFetchingNextPage ? "Loading..." : "Load more comments"}
        </button>
      )}
    </section>
  );
}
