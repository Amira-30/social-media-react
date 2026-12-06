import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tokenStore } from "../api/client";
import { usersApi } from "../api/endpoints";
import { authPayload, normalizeUser } from "../api/normalize";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const USER_KEY = "orbit_user";
const readUser = () => {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
};

export function AuthProvider({ children }) {
  const qc = useQueryClient();
  const [token, setToken] = useState(tokenStore.get());
  const [storedUser, setStoredUser] = useState(readUser);

  // بيانات المستخدم الحالي من السيرفر (بتتحدث بعد أي تعديل)
  const meQuery = useQuery({
    queryKey: ["me"],
    enabled: !!token,
    staleTime: 60_000,
    queryFn: async () => {
      const body = await usersApi.me();
      const d = body?.data ?? body;
      return normalizeUser(d?.user ?? d);
    },
  });

  useEffect(() => {
    if (meQuery.data) localStorage.setItem(USER_KEY, JSON.stringify(meQuery.data));
  }, [meQuery.data]);

  const user = token ? meQuery.data ?? storedUser : null;

  // بيحفظ الـ token (signin / signup / change-password) ويرجّع true لو لقاه
  const saveSession = useCallback(
    (body) => {
      const { token: t, user: u } = authPayload(body);
      if (!t) return false;
      tokenStore.set(t);
      setToken(t);
      if (u) {
        localStorage.setItem(USER_KEY, JSON.stringify(u));
        setStoredUser(u);
      }
      qc.invalidateQueries({ queryKey: ["me"] });
      return true;
    },
    [qc]
  );

  const logout = useCallback(() => {
    tokenStore.clear();
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setStoredUser(null);
    qc.clear();
  }, [qc]);

  // الـ interceptor بيبعت الحدث ده لما الـ token يبقى منتهي (401)
  useEffect(() => {
    window.addEventListener("auth:logout", logout);
    return () => window.removeEventListener("auth:logout", logout);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ token, user, isAuthed: !!token, saveSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
