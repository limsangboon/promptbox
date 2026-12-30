import { Auth, AuthProvider, Protected } from "./lib/auth";
import Login from "./pages/Login";
import { useContext } from "react";
import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useLocation,
} from "react-router-dom";
import { Layers, Star, LibraryBig, Languages } from "lucide-react";
import "@fontsource-variable/noto-sans-kr";
import "./style.css";
import { demo } from "./lib/data";
import { LangProvider } from "./lib/lang";
import { useLang } from "./hooks/useLang";
import { Notice, Message, Back } from "./components/ui";
import Library from "./pages/Library";
import Entry from "./pages/Entry";
import New from "./pages/New";
function App() {
  const { user, logout } = useContext(Auth),
    { en, t, toggle } = useLang();
  const { pathname } = useLocation(),
    [notice, set] = useState(""),
    timer = useRef();
  function show(message) {
    clearTimeout(timer.current);
    set(message);
    timer.current = setTimeout(() => set(""), 2600);
  }
  return (
    <Notice.Provider value={show}>
      <header>
        <nav>
          <Link className="logo" to="/">
            <Layers />
            PromptBox
          </Link>
          {user && (
            <div className="menu">
              <NavLink
                className={pathname === "/" ? "active" : undefined}
                to="/prompts"
              >
                <LibraryBig />
                {t("보관함")}
              </NavLink>
              <NavLink to="/favorites">
                <Star />
                {t("즐겨찾기")}
              </NavLink>
            </div>
          )}
          <button
            className="lang"
            lang={en ? "ko" : "en"}
            aria-label={en ? "한국어로 보기" : "View in English"}
            onClick={toggle}
          >
            <Languages />
            {en ? "한국어" : "English"}
          </button>
          {user && (
            <>
              <span>{t(demo ? "로컬 데모" : "개인 공간")}</span>
              <button onClick={logout}>{t(demo ? "종료" : "로그아웃")}</button>
            </>
          )}
        </nav>
      </header>
      <main key={pathname}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Protected />}>
            <Route path="/" element={<Library />} />
            <Route path="/prompts" element={<Library />} />
            <Route path="/favorites" element={<Library favorites />} />
            <Route path="/prompts/new" element={<New />} />
            <Route path="/prompts/:id" element={<Entry />} />
            <Route path="/prompts/:id/edit" element={<Entry edit />} />
          </Route>
          <Route
            path="*"
            element={
              <Message>
                {t("404 · 페이지를 찾을 수 없습니다.")}
                <Back />
              </Message>
            }
          />
        </Routes>
      </main>
      {notice && <aside role="status">{t(notice)}</aside>}
    </Notice.Provider>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <LangProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </LangProvider>
  </BrowserRouter>,
);
