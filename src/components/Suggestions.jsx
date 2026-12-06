import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { usersApi } from "../api/endpoints";
import { extractList, normalizeUser } from "../api/normalize";
import Avatar from "./Avatar";
import FollowButton from "./FollowButton";

export default function Suggestions() {
  const query = useQuery({
    queryKey: ["suggestions"],
    staleTime: 60_000,
    queryFn: async () => {
      const body = await usersApi.suggestions({ limit: 5 });
      return extractList(body, ["suggestions", "users"]).map(normalizeUser);
    },
  });

  if (query.isLoading) return <div className="skeleton h-40 rounded-2xl" />;
  if (query.isError || !query.data?.length) return null;

  return (
    <section className="rounded-2xl border border-line bg-panel p-5">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-bold">
        <Users size={16} className="text-accent" /> People you may know
      </h2>
      <ul className="space-y-3">
        {query.data.map((u) => (
          <li key={u.id} className="flex items-center justify-between gap-3">
            <Link to={`/profile/${u.id}`} className="flex min-w-0 items-center gap-3">
              <Avatar user={u} size={40} />
              <span className="min-w-0 leading-tight">
                <b className="block truncate text-sm hover:text-accent">{u.name}</b>
                {u.username && <span className="text-xs text-muted">@{u.username}</span>}
              </span>
            </Link>
            <FollowButton user={u} small />
          </li>
        ))}
      </ul>
    </section>
  );
}
