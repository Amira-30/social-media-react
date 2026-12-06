import axios from "axios";

export const BASE_URL = "https://route-posts.routemisr.com";
const TOKEN_KEY = "orbit_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || "";
    const isAuthCall = url.includes("/users/signin") || url.includes("/users/signup");
    if (error.response?.status === 401 && tokenStore.get() && !isAuthCall) {
      tokenStore.clear();
      window.dispatchEvent(new Event("auth:logout"));
    }
    return Promise.reject(error);
  }
);

// يحوّل أي إيرور من الـ API لرسالة مقروءة
export function getErrorMessage(err) {
  const d = err?.response?.data;
  if (!d) return err?.message || "Something went wrong";
  const parts = [typeof d.message === "string" ? d.message : ""];
  const e = d.errors;
  if (typeof e === "string") parts.push(e);
  else if (Array.isArray(e)) parts.push(e.map((x) => (typeof x === "string" ? x : x?.message || x?.msg)).filter(Boolean).join(", "));
  else if (e && typeof e === "object")
    parts.push(
      Object.values(e)
        .flat()
        .map((x) => (typeof x === "string" ? x : x?.message || x?.msg))
        .filter(Boolean)
        .join(", ")
    );
  return parts.filter(Boolean).join(" — ") || "Something went wrong";
}
