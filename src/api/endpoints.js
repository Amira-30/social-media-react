import { api } from "./client";

const unwrap = (p) => p.then((r) => r.data);

// FormData: بيتجاهل القيم الفاضية، وبيبعت الصورة بس لو المستخدم اختار ملف
function toFormData(fields) {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    fd.append(k, v);
  });
  return fd;
}

export const authApi = {
  signup: (body) => unwrap(api.post("/users/signup", body)),
  signin: (body) => unwrap(api.post("/users/signin", body)),
  changePassword: (body) => unwrap(api.patch("/users/change-password", body)),
};

export const usersApi = {
  me: () => unwrap(api.get("/users/profile-data")),
  profile: (id) => unwrap(api.get(`/users/${id}/profile`)),
  posts: (id, params) => unwrap(api.get(`/users/${id}/posts`, { params })),
  uploadPhoto: (photo) => unwrap(api.put("/users/upload-photo", toFormData({ photo }))),
  suggestions: (params) => unwrap(api.get("/users/suggestions", { params })),
  follow: (id) => unwrap(api.put(`/users/${id}/follow`)),
};

export const postsApi = {
  all: (params) => unwrap(api.get("/posts", { params })),
  feed: (params) => unwrap(api.get("/posts/feed", { params })),
  get: (id) => unwrap(api.get(`/posts/${id}`)),
  create: ({ body, image }) => unwrap(api.post("/posts", toFormData({ body, image }))),
  update: (id, { body, image }) => unwrap(api.put(`/posts/${id}`, toFormData({ body, image }))),
  remove: (id) => unwrap(api.delete(`/posts/${id}`)),
  like: (id) => unwrap(api.put(`/posts/${id}/like`)),
};

export const commentsApi = {
  list: (postId, params) => unwrap(api.get(`/posts/${postId}/comments`, { params })),
  create: (postId, { content, image }) => unwrap(api.post(`/posts/${postId}/comments`, toFormData({ content, image }))),
  update: (postId, id, { content, image }) => unwrap(api.put(`/posts/${postId}/comments/${id}`, toFormData({ content, image }))),
  remove: (postId, id) => unwrap(api.delete(`/posts/${postId}/comments/${id}`)),
};
