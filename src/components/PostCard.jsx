import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Heart, MessageCircle, Pencil, Trash2 } from "lucide-react";
import { postsApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { timeAgo } from "../lib/utils";
import Avatar from "./Avatar";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";
import PostComposer from "./PostComposer";

export default function PostCard({ post, detail = false }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const isOwner = !!user?.id && post.author?.id === user.id;
  const liked = post.isLiked ?? (user?.id ? post.likes.includes(user.id) : false);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["feed"] });
    qc.invalidateQueries({ queryKey: ["userPosts"] });
    qc.invalidateQueries({ queryKey: ["post", post.id] });
  };

  const likeMutation = useMutation({
    mutationFn: () => postsApi.like(post.id),
    onSuccess: refresh,
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => postsApi.remove(post.id),
    onSuccess: () => {
      toast.success("Post deleted");
      setConfirming(false);
      refresh();
      if (detail) navigate("/", { replace: true });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const content = (
    <>
      {post.body && <p className="whitespace-pre-wrap break-words text-[15px] leading-7">{post.body}</p>}
      {post.image && <img src={post.image} alt="" loading="lazy" className="mt-3 max-h-[480px] w-full rounded-xl border border-line object-cover" />}
    </>
  );

  return (
    <article className="fade-up rounded-2xl border border-line bg-panel p-5">
      <header className="mb-4 flex items-center justify-between gap-3">
        <Link to={`/profile/${post.author?.id}`} className="flex min-w-0 items-center gap-3">
          <Avatar user={post.author} size={42} />
          <span className="min-w-0 leading-tight">
            <b className="block truncate text-sm hover:text-accent">{post.author?.name}</b>
            <span className="text-xs text-muted">
              {post.author?.username ? `@${post.author.username} · ` : ""}{timeAgo(post.createdAt)}
            </span>
          </span>
        </Link>
        {isOwner && (
          <div className="flex shrink-0">
            <button onClick={() => setEditing(true)} className="icon-btn" aria-label="Edit post" title="Edit"><Pencil size={16} /></button>
            <button onClick={() => setConfirming(true)} className="icon-btn hover:!text-danger" aria-label="Delete post" title="Delete"><Trash2 size={16} /></button>
          </div>
        )}
      </header>

      {detail ? content : <Link to={`/posts/${post.id}`} className="block">{content}</Link>}

      <footer className="mt-4 flex items-center gap-2 border-t border-line pt-3">
        <button
          onClick={() => likeMutation.mutate()}
          disabled={likeMutation.isPending}
          aria-pressed={liked}
          className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition hover:bg-panel-2 ${liked ? "text-danger" : "text-muted"}`}
        >
          <Heart size={17} className={liked ? "fill-danger" : ""} /> {post.likesCount}
        </button>
        <Link to={`/posts/${post.id}`} className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-muted transition hover:bg-panel-2 hover:text-white">
          <MessageCircle size={17} /> {post.commentsCount}
        </Link>
      </footer>

      {editing && (
        <Modal title="Edit post" onClose={() => setEditing(false)}>
          <PostComposer post={post} showAvatar={false} onDone={() => setEditing(false)} />
        </Modal>
      )}
      {confirming && (
        <ConfirmDialog
          title="Delete post?"
          text="This post and its comments will be permanently removed."
          loading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate()}
          onClose={() => setConfirming(false)}
        />
      )}
    </article>
  );
}
