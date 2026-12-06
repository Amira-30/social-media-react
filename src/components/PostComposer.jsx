import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ImagePlus, Send, X } from "lucide-react";
import { postsApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

// بيشتغل للإنشاء (post فاضي) وللتعديل (post موجود)
export default function PostComposer({ post, onDone, showAvatar = true }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const isEdit = !!post;
  const fileRef = useRef(null);
  const [body, setBody] = useState(post?.body ?? "");
  const [file, setFile] = useState(null);
  const [localPreview, setLocalPreview] = useState(null);

  useEffect(() => {
    if (!file) return setLocalPreview(null);
    const url = URL.createObjectURL(file);
    setLocalPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const preview = localPreview ?? post?.image ?? null;

  const mutation = useMutation({
    mutationFn: () => (isEdit ? postsApi.update(post.id, { body, image: file }) : postsApi.create({ body, image: file })),
    onSuccess: () => {
      toast.success(isEdit ? "Post updated" : "Post published");
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["userPosts"] });
      if (isEdit) qc.invalidateQueries({ queryKey: ["post", post.id] });
      setBody("");
      setFile(null);
      onDone?.();
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const submit = (e) => {
    e.preventDefault();
    if (!body.trim() && !file) return toast.error("Write something or add an image");
    mutation.mutate();
  };

  return (
    <form onSubmit={submit} className="flex gap-3">
      {showAvatar && <Avatar user={user} size={42} />}
      <div className="min-w-0 flex-1">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder={isEdit ? "Edit your post..." : `What's on your mind, ${user?.name?.split(" ")[0] || "friend"}?`}
          className="input resize-none"
        />
        {preview && (
          <div className="relative mt-3">
            <img src={preview} alt="Selected" className="max-h-64 w-full rounded-xl border border-line object-cover" />
            {file && (
              <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }}
                className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/70 text-white hover:bg-black" aria-label="Remove image">
                <X size={16} />
              </button>
            )}
          </div>
        )}
        <div className="mt-3 flex items-center justify-between">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <button type="button" onClick={() => fileRef.current?.click()} className="btn btn-ghost !px-3 !py-2">
            <ImagePlus size={17} /> {isEdit ? "Replace image" : "Photo"}
          </button>
          <button className="btn btn-accent" disabled={mutation.isPending}>
            <Send size={16} /> {mutation.isPending ? "Saving..." : isEdit ? "Save changes" : "Post"}
          </button>
        </div>
      </div>
    </form>
  );
}
