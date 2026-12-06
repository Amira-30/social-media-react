import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { UserCheck, UserPlus } from "lucide-react";
import { usersApi } from "../api/endpoints";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

// الـ API بيعمل toggle (Follow/Unfollow) على نفس الـ endpoint
export default function FollowButton({ user, small = false }) {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const initial = user?.isFollowing ?? (me?.id && user?.followerIds ? user.followerIds.includes(me.id) : false);
  const [following, setFollowing] = useState(!!initial);

  const mutation = useMutation({
    mutationFn: () => usersApi.follow(user.id),
    onSuccess: (body) => {
      const d = body?.data ?? {};
      const fromServer = d.isFollowing ?? d.following ?? d.followed;
      const next = typeof fromServer === "boolean" ? fromServer : !following;
      setFollowing(next);
      toast.success(next ? `You're now following ${user.name}` : `Unfollowed ${user.name}`);
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["user", user.id] });
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  if (!user?.id || user.id === me?.id) return null;

  return (
    <button
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
      className={`btn ${following ? "btn-ghost" : "btn-accent"} ${small ? "!px-3 !py-1.5 text-xs" : "!py-2"}`}
    >
      {following ? <UserCheck size={small ? 14 : 16} /> : <UserPlus size={small ? 14 : 16} />}
      {following ? "Following" : "Follow"}
    </button>
  );
}
