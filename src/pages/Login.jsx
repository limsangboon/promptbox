import React, { useContext, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Auth } from "../lib/auth";
import { client, demo } from "../lib/data";
import { useLang } from "../hooks/useLang";
import { Field } from "../components/ui";
export default function Login() {
  const { user, startDemo } = useContext(Auth),
    { t } = useLang(),
    location = useLocation();
  const [email, E] = useState(""),
    [password, P] = useState(""),
    [signup, S] = useState(false),
    [busy, B] = useState(false),
    [message, M] = useState("");
  if (user) return <Navigate replace to={location.state?.from || "/prompts"} />;
  async function submit(e) {
    e.preventDefault();
    B(true);
    M("");
    try {
      const credentials = { email: email.trim(), password };
      const { data, error } = signup
        ? await client.auth.signUp(credentials)
        : await client.auth.signInWithPassword(credentials);
      if (error) throw error;
      if (!data.session) {
        M("이메일의 인증 링크를 확인한 뒤 로그인해 주세요.");
        S(false);
        P("");
      }
    } catch {
      M(
        signup
          ? "가입하지 못했습니다. 이메일과 비밀번호 정책을 확인하세요."
          : "로그인에 실패했습니다. 입력 정보와 이메일 인증 여부를 확인하세요.",
      );
    } finally {
      B(false);
    }
  }
  const title = signup ? "회원가입" : "로그인";
  return (
    <article className="login">
      <h1>{t(demo ? "프롬프트 보관함" : title)}</h1>
      {demo ? (
        <>
          <p>
            {t(
              "예시 프롬프트로 시작하세요. 변경 사항은 이 브라우저에만 저장됩니다.",
            )}
          </p>
          <button className="primary" onClick={startDemo}>
            {t("로컬 데모 시작")}
          </button>
        </>
      ) : (
        <form onSubmit={submit}>
          <fieldset disabled={busy}>
            <Field label="이메일">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => E(e.target.value)}
              />
            </Field>
            <Field label="비밀번호">
              <input
                type="password"
                required
                minLength={8}
                placeholder={t("8자 이상")}
                autoComplete={signup ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => P(e.target.value)}
              />
            </Field>
            {message && <small role="status">{t(message)}</small>}
            <button className="primary">{t(busy ? "처리 중…" : title)}</button>
            <button
              type="button"
              onClick={() => {
                S(!signup);
                M("");
              }}
            >
              {t(signup ? "로그인으로 돌아가기" : "새 계정 만들기")}
            </button>
          </fieldset>
        </form>
      )}
    </article>
  );
}
