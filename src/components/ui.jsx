import React, { createContext, useContext, useState } from "react";
import { Link } from "react-router-dom";
import {
  Coffee,
  Clapperboard,
  PenLine,
  Drama,
  Presentation,
  CodeXml,
  Copy,
  Star,
  ArrowLeft,
} from "lucide-react";
import { categories, request } from "../lib/data";
import { useLang } from "../hooks/useLang";
export const Notice = createContext(null);
export function Badge({ category }) {
  const { t } = useLang(),
    i = categories.indexOf(category),
    Icon = [Coffee, Clapperboard, PenLine, Drama, Presentation, CodeXml][i];
  return (
    <span className="badge">
      <Icon size={19} />
      {t(category)}
    </span>
  );
}
export function CopyButton({ body }) {
  const show = useContext(Notice),
    { t } = useLang();
  return (
    <button
      className="copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(body);
          show("프롬프트가 복사되었습니다.");
        } catch {
          show("복사 권한을 확인해 주세요.");
        }
      }}
    >
      <Copy />
      {t("복사")}
    </button>
  );
}
export function Favorite({ item, onChange }) {
  const [busy, set] = useState(false),
    show = useContext(Notice),
    { t } = useLang();
  return (
    <button
      aria-label={t("즐겨찾기")}
      aria-pressed={item.favorite}
      className="star"
      disabled={busy}
      onClick={async () => {
        set(true);
        try {
          onChange(
            await request("save", item.id, { favorite: !item.favorite }),
          );
        } catch {
          show("즐겨찾기 변경에 실패했습니다.");
        } finally {
          set(false);
        }
      }}
    >
      <Star fill={item.favorite ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({ item, onChange, detail = false }) {
  const { en, view } = useLang(),
    { title, body } = view(item);
  return (
    <article className={"c" + categories.indexOf(item.category)}>
      <div className="meta">
        <Badge category={item.category} />
        <time>
          {new Date(item.created_at).toLocaleDateString(
            en ? "en-US" : "ko-KR",
            {
              year: "numeric",
              month: en ? "short" : "2-digit",
              day: "2-digit",
            },
          )}
        </time>
        <Favorite item={item} onChange={onChange} />
      </div>
      <h2>
        {detail ? title : <Link to={"/prompts/" + item.id}>{title}</Link>}
      </h2>
      <p>{body}</p>
      <CopyButton body={body} />
    </article>
  );
}
export function Message({ children, retry }) {
  const { t } = useLang();
  return (
    <section role="status">
      {typeof children === "string" ? t(children) : children}
      {retry && <button onClick={retry}>{t("다시 시도")}</button>}
    </section>
  );
}
export function Result({ state, children }) {
  if (state.error) return <Message retry={state.retry}>{state.error}</Message>;
  if (state.data === undefined) return <Message>불러오는 중…</Message>;
  if (!state.data) return <Message>해당 프롬프트를 찾을 수 없습니다.</Message>;
  return children(state.data);
}
export function Back({ to = "/prompts" }) {
  const { t } = useLang();
  return (
    <Link className="back" to={to}>
      <ArrowLeft /> {t("돌아가기")}
    </Link>
  );
}
export function Field({ label, error, children }) {
  const { t } = useLang();
  return (
    <label>
      {t(label)}
      {children}
      {error && <small role="alert">{t(error)}</small>}
    </label>
  );
}
