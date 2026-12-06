export function PostSkeleton() {
  return (
    <div className="space-y-4 rounded-2xl border border-line bg-panel p-5">
      <div className="flex items-center gap-3">
        <div className="skeleton size-10 rounded-full" />
        <div className="space-y-2"><div className="skeleton h-3 w-32" /><div className="skeleton h-3 w-20" /></div>
      </div>
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-3 w-2/3" />
      <div className="skeleton h-44 w-full" />
    </div>
  );
}

export function CommentSkeleton() {
  return (
    <div className="flex gap-3">
      <div className="skeleton size-9 rounded-full" />
      <div className="skeleton h-16 flex-1 rounded-2xl" />
    </div>
  );
}
