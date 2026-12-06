// كل افتراضات شكل الـ Response متجمّعة هنا.
// لو الـ API رجّع أسماء حقول مختلفة، عدّل في الملف ده بس.

const pickId = (o) => (o && typeof o === "object" ? o._id ?? o.id ?? null : o ?? null);
const imgUrl = (x) => (typeof x === "string" ? x : x?.url ?? x?.secure_url ?? null);

export function normalizeUser(u) {
  if (!u || typeof u !== "object") return u ? { id: u, name: "Unknown user" } : null;
  const countOf = (v) => (typeof v === "number" ? v : Array.isArray(v) ? v.length : undefined);
  return {
    id: pickId(u),
    name: u.name ?? u.fullName ?? u.username ?? "Unknown user",
    username: u.username ?? null,
    email: u.email ?? null,
    photo: imgUrl(u.photo ?? u.avatar ?? u.profilePicture ?? u.image),
    cover: imgUrl(u.coverPhoto ?? u.cover),
    gender: u.gender ?? null,
    dateOfBirth: u.dateOfBirth ?? null,
    createdAt: u.createdAt ?? null,
    followersCount: u.followersCount ?? countOf(u.followers),
    followingCount: u.followingCount ?? countOf(u.following),
    postsCount: u.postsCount ?? u.postsNumber,
    isFollowing: u.isFollowing ?? u.followedByMe ?? u.isFollowed,
    followerIds: Array.isArray(u.followers) ? u.followers.map(pickId) : undefined,
  };
}

export function normalizePost(p) {
  if (!p) return null;
  const likes = Array.isArray(p.likes) ? p.likes.map(pickId) : [];
  return {
    id: pickId(p),
    body: p.body ?? p.content ?? "",
    image: imgUrl(p.image ?? (Array.isArray(p.images) ? p.images[0] : null)),
    author: normalizeUser(p.user ?? p.author ?? p.createdBy ?? p.postCreator),
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    likes,
    likesCount: p.likesCount ?? p.likesNumber ?? likes.length,
    isLiked: p.isLiked ?? p.liked ?? p.likedByMe,
    commentsCount: p.commentsCount ?? p.commentsNumber ?? (Array.isArray(p.comments) ? p.comments.length : 0),
  };
}

export function normalizeComment(c) {
  if (!c) return null;
  return {
    id: pickId(c),
    content: c.content ?? c.body ?? "",
    image: imgUrl(c.image),
    author: normalizeUser(c.commentCreator ?? c.user ?? c.author ?? c.createdBy),
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    likesCount: c.likesCount ?? (Array.isArray(c.likes) ? c.likes.length : 0),
    repliesCount: c.repliesCount ?? (Array.isArray(c.replies) ? c.replies.length : 0),
  };
}

// يطلّع المصفوفة من الـ response أيًا كان اسم الحقل
export function extractList(body, keys = []) {
  const d = body?.data ?? body;
  if (Array.isArray(d)) return d;
  for (const k of [...keys, "items", "results", "data"]) if (Array.isArray(d?.[k])) return d[k];
  return [];
}

// يحدد رقم الصفحة الجاية من الـ meta (مع بدائل لو الأسماء مختلفة)
export function getNextPage(body, page, limit) {
  const raw = body?.meta ?? body?.data?.meta ?? body?.pagination ?? {};
  const m = raw.pagination ?? raw;
  if (m.hasNextPage !== undefined) return m.hasNextPage ? page + 1 : undefined;
  if (m.nextPage) return m.nextPage;
  const totalPages = m.totalPages ?? m.pages ?? m.numberOfPages ?? m.pagesCount;
  if (totalPages) return page < totalPages ? page + 1 : undefined;
  if (m.total !== undefined) return page * limit < m.total ? page + 1 : undefined;
  return extractList(body, ["posts", "comments"]).length >= limit ? page + 1 : undefined;
}

// signin / signup / change-password → { token, user }
export function authPayload(body) {
  const d = body?.data ?? body ?? {};
  return { token: d.token ?? body?.token ?? null, user: normalizeUser(d.user ?? d.userData ?? null) };
}
