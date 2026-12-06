import { useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Calendar, Camera, KeyRound, Mail, SearchX } from "lucide-react";
import { usersApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { extractList, getNextPage, normalizePost, normalizeUser } from "../api/normalize";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../lib/utils";
import Avatar from "../components/Avatar";
import PostCard from "../components/PostCard";
import PostComposer from "../components/PostComposer";
import FollowButton from "../components/FollowButton";
import { PostSkeleton } from "../components/Skeletons";

const LIMIT = 10;

export default function Profile() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const fileRef = useRef(null);
  const isMe = !id || id === me?.id;

  useEffect(() => { document.title = "Profile | Orbit"; }, []);

  const otherQuery = useQuery({
    queryKey: ["user", id],
    enabled: !isMe,
    queryFn: async () => {
      const body = await usersApi.profile(id);
      const d = body?.data ?? body;
      return normalizeUser(d?.user ?? d?.profile ?? d);
    },
  });

  const profile = isMe ? me : otherQuery.data;
  const userId = isMe ? me?.id : id;

  const postsQuery = useInfiniteQuery({
    queryKey: ["userPosts", userId],
    enabled: !!userId,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const body = await usersApi.posts(userId, { page: pageParam, limit: LIMIT });
      return { items: extractList(body, ["posts"]).map(normalizePost), next: getNextPage(body, pageParam, LIMIT) };
    },
    getNextPageParam: (last) => last.next,
  });

  const photoMutation = useMutation({
    mutationFn: (file) => usersApi.uploadPhoto(file),
    onSuccess: () => {
      toast.success("Profile photo updated");
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["userPosts"] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  if (!isMe && otherQuery.isError) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-line py-16 text-center">
        <SearchX size={36} className="text-accent" />
        <h2 className="mt-3 text-lg font-bold">User not found</h2>
        <p className="mt-1 text-sm text-muted">{getErrorMessage(otherQuery.error)}</p>
        <Link to="/" className="btn btn-accent mt-5">Back home</Link>
      </div>
    );
  }

  const stats = [
    { label: "Posts", value: profile?.postsCount },
    { label: "Followers", value: profile?.followersCount },
    { label: "Following", value: profile?.followingCount },
  ].filter((s) => s.value !== undefined && s.value !== null);

  const posts = postsQuery.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-line bg-panel">
        <div className="bg-dots h-28 border-b border-line bg-gradient-to-br from-accent/20 via-transparent to-transparent" />
        <div className="px-5 pb-5">
          <div className="-mt-12 flex items-end justify-between">
            <div className="relative">
              <Avatar user={profile} size={96} className="!border-4 !border-panel" />
              {isMe && (
                <>
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) photoMutation.mutate(f); e.target.value = ""; }} />
                  <button onClick={() => fileRef.current?.click()} disabled={photoMutation.isPending} aria-label="Change profile photo"
                    className="absolute -bottom-1 -right-1 grid size-9 place-items-center rounded-full border-2 border-panel bg-accent text-ink transition hover:bg-accent-dark disabled:opacity-60">
                    <Camera size={16} />
                  </button>
                </>
              )}
            </div>
            {isMe ? (
              <Link to="/settings" className="btn btn-ghost !py-2"><KeyRound size={16} />Change password</Link>
            ) : (
              profile && <FollowButton user={profile} />
            )}
          </div>

          {!profile && !isMe ? (
            <div className="mt-4 space-y-2"><div className="skeleton h-5 w-40" /><div className="skeleton h-3 w-24" /></div>
          ) : (
            <div className="mt-4">
              <h1 className="text-2xl font-extrabold">{profile?.name}</h1>
              {profile?.username && <p className="text-sm text-muted">@{profile.username}</p>}
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                {profile?.email && isMe && <span className="flex items-center gap-1.5"><Mail size={14} />{profile.email}</span>}
                {profile?.createdAt && <span className="flex items-center gap-1.5"><Calendar size={14} />Joined {formatDate(profile.createdAt)}</span>}
              </div>
              {stats.length > 0 && (
                <div className="mt-4 flex gap-6">
                  {stats.map((s) => (<div key={s.label}><b className="block text-lg">{s.value}</b><span className="text-xs text-muted">{s.label}</span></div>))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {isMe && <section className="rounded-2xl border border-line bg-panel p-5"><PostComposer /></section>}

      <h2 className="text-lg font-bold">{isMe ? "My posts" : "Posts"}</h2>

      {postsQuery.isLoading && [1, 2].map((i) => <PostSkeleton key={i} />)}
      {postsQuery.isError && (
        <p className="rounded-xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
          {getErrorMessage(postsQuery.error)} <button onClick={() => postsQuery.refetch()} className="underline">Retry</button>
        </p>
      )}
      {!postsQuery.isLoading && !postsQuery.isError && posts.length === 0 && (
        <p className="rounded-2xl border border-dashed border-line py-12 text-center text-sm text-muted">No posts yet.</p>
      )}
      {posts.map((p) => <PostCard key={p.id} post={p} />)}
      {postsQuery.hasNextPage && (
        <button onClick={() => postsQuery.fetchNextPage()} disabled={postsQuery.isFetchingNextPage} className="btn btn-ghost mx-auto flex">
          {postsQuery.isFetchingNextPage ? "Loading..." : "Load more"}
        </button>
      )}
    </div>
  );
}
