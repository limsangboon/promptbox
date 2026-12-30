import React, { createContext, useContext, useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Message } from "../components/ui";
import { demo, client } from "./data";
import { useLang } from "../hooks/useLang";
export const Auth = createContext(null);
export function AuthProvider({ children }) {
  const { t } = useLang(),
    [user, setUser] = useState(undefined),
    [error, setError] = useState(false);
  // 처음 한 번만 실행해 로그인 변화를 지켜보고, 끝날 때 지켜보기를 멈춥니다.
  useEffect(() => {
    if (demo) {
      setUser(sessionStorage.getItem("demo") ? { email: "로컬 데모" } : null);
      return;
    }
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((_, session) =>
      setUser(session?.user ?? null),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  if (!demo && !client)
    return <Message>Supabase URL과 공개 키 설정을 확인해 주세요.</Message>;
  if (user === undefined) return <Message>로그인 상태 확인 중…</Message>;
  function startDemo() {
    if (demo) {
      sessionStorage.setItem("demo", "1");
      setUser({ email: "로컬 데모" });
    }
  }
  async function logout() {
    if (demo) {
      sessionStorage.removeItem("demo");
      setUser(null);
    } else {
      try {
        const result = await client.auth.signOut({ scope: "local" });
        setError(Boolean(result.error));
      } catch {
        setError(true);
      }
    }
  }
  return (
    <Auth.Provider value={{ user, startDemo, logout }}>
      {error && <div role="alert">{t("로그아웃 실패. 다시 시도하세요.")}</div>}
      {children}
    </Auth.Provider>
  );
}
export function Protected() {
  const { user } = useContext(Auth),
    location = useLocation();
  return user ? (
    <Outlet />
  ) : (
    <Navigate replace to="/login" state={{ from: location.pathname }} />
  );
}
