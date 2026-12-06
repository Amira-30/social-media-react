import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Check, Pencil, Trash2, X } from "lucide-react";
import { commentsApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { timeAgo } from "../lib/utils";
import Avatar from "./Avatar";
import ConfirmDialog from "./ConfirmDialog";

export default function CommentItem({ comment, postId }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment.content);
  const [confirming, setConfirming] = useState(false);
  const isOwner = !!user?.id && comment.author?.id === user.id;

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["comments", postId] });
    qc.invalidateQueries({ queryKey: ["post", postId] });
    qc.invalidateQueries({ queryKey: ["feed"] });
  };

  const update = useMutation({
    mutationFn: () => commentsApi.update(postId, comment.id, { content: text }),
    onSuccess: () => { toast.success("Comment updated"); setEditing(false); refresh(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: () => commentsApi.remove(postId, comment.id),
    onSuccess: () => { toast.success("Comment deleted"); setConfirming(false); refresh(); },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <div className="fade-up flex gap-3">
      <Link to={`/profile/${comment.author?.id}`}><Avatar user={comment.author} size={36} /></Link>
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl rounded-tl-md border border-line bg-panel-2 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <Link to={`/profile/${comment.author?.id}`} className="truncate text-sm font-bold hover:text-accent">{comment.author?.name}</Link>
            <span className="shrink-0 text-xs text-muted">{timeAgo(comment.createdAt)}</span>
          </div>

          {editing ? (
            <div className="mt-2">
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} className="input resize-none" autoFocus />
              <div className="mt-2 flex justify-end gap-2">
                <button className="btn btn-ghost !px-3 !py-1.5" onClick={() => { setEditing(false); setText(comment.content); }}><X size={15} />Cancel</button>
                <button className="btn btn-accent !px-3 !py-1.5" disabled={!text.trim() || update.isPending} onClick={() => update.mutate()}>
                  <Check size={15} />{update.isPending ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          ) : (
            <>
              {comment.content && <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">{comment.content}</p>}
              {comment.image && <img src={comment.image} alt="" loading="lazy" className="mt-2 max-h-60 rounded-xl border border-line object-cover" />}
            </>
          )}
        </div>

        {isOwner && !editing && (
          <div className="mt-1 flex gap-1 pl-2 text-xs">
            <button onClick={() => setEditing(true)} className="flex items-center gap-1 rounded-md px-2 py-1 text-muted hover:text-white"><Pencil size={13} />Edit</button>
            <button onClick={() => setConfirming(true)} className="flex items-center gap-1 rounded-md px-2 py-1 text-muted hover:text-danger"><Trash2 size={13} />Delete</button>
          </div>
        )}
      </div>

      {confirming && (
        <ConfirmDialog title="Delete comment?" text="This comment will be permanently removed."
          loading={remove.isPending} onConfirm={() => remove.mutate()} onClose={() => setConfirming(false)} />
      )}
    </div>
  );
}
