import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, SearchX } from "lucide-react";
import { postsApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { normalizePost } from "../api/normalize";
import PostCard from "../components/PostCard";
import CommentSection from "../components/CommentSection";
import { PostSkeleton } from "../components/Skeletons";

export default function PostDetails() {
  const { id } = useParams();
  useEffect(() => { document.title = "Post | Orbit"; }, []);

  const query = useQuery({
    queryKey: ["post", id],
    queryFn: async () => {
      const body = await postsApi.get(id);
      const d = body?.data ?? body;
      return normalizePost(d?.post ?? d);
    },
  });

  return (
    <div>
      <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm text-muted transition hover:text-accent"><ArrowLeft size={16} /> Back to feed</Link>

      {query.isLoading && <PostSkeleton />}

      {query.isError && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
          <SearchX size={36} className="text-accent" />
          <h2 className="mt-3 text-lg font-bold">Post not available</h2>
          <p className="mt-1 text-sm text-muted">{getErrorMessage(query.error)}</p>
          <Link to="/" className="btn btn-accent mt-5">Go to feed</Link>
        </div>
      )}

      {query.data && (
        <>
          <PostCard post={query.data} detail />
          <CommentSection postId={query.data.id} />
        </>
      )}
    </div>
  );
}
