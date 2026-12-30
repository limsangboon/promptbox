import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { categories, request } from "../lib/data";
import { useLang } from "../hooks/useLang";
import { Notice, Field } from "./ui";
export default function PromptForm({ item }) {
  const [title, T] = useState(item?.title ?? ""),
    [body, B] = useState(item?.body ?? ""),
    [titleEn, TE] = useState(item?.title_en ?? ""),
    [bodyEn, BE] = useState(item?.body_en ?? ""),
    [category, C] = useState(item?.category ?? categories[0]);
  const [checked, check] = useState(false),
    [busy, set] = useState(false),
    [error, fail] = useState(false);
  const { t } = useLang(),
    navigate = useNavigate(),
    show = useContext(Notice);
  async function submit(e) {
    e.preventDefault();
    check(true);
    fail(false);
    if (!title.trim() || !body.trim() || busy) return;
    set(true);
    try {
      const row = await request("save", item?.id, {
        title: title.trim(),
        body,
        title_en: titleEn.trim(),
        body_en: bodyEn.trim(),
        category,
      });
      navigate("/prompts/" + row.id);
      show("저장했습니다.");
    } catch {
      fail(true);
      set(false);
    }
  }
  return (
    <form className="single" onSubmit={submit}>
      <h1>{t(item ? "프롬프트 수정" : "새 프롬프트")}</h1>
      <fieldset disabled={busy}>
        <Field
          label="제목"
          error={checked && !title.trim() && "제목을 입력하세요."}
        >
          <input
            maxLength={100}
            value={title}
            onChange={(e) => T(e.target.value)}
          />
        </Field>
        <Field label="카테고리">
          <select value={category} onChange={(e) => C(e.target.value)}>
            {categories.map((c) => (
              <option key={c} value={c}>
                {t(c)}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={t("프롬프트 내용") + " · " + body.length + t("자")}
          error={checked && !body.trim() && "내용을 입력하세요."}
        >
          <textarea
            maxLength={20000}
            rows={10}
            value={body}
            onChange={(e) => B(e.target.value)}
          />
        </Field>
        <details open={Boolean(item?.title_en || item?.body_en)}>
          <summary>{t("영어로도 저장하기 (선택)")}</summary>
          <p>{t("비워 두면 영어 화면에서도 위의 내용이 그대로 보입니다.")}</p>
          <Field label="영어 제목">
            <input
              lang="en"
              maxLength={100}
              value={titleEn}
              onChange={(e) => TE(e.target.value)}
            />
          </Field>
          <Field label="영어 내용">
            <textarea
              lang="en"
              maxLength={20000}
              rows={8}
              value={bodyEn}
              onChange={(e) => BE(e.target.value)}
            />
          </Field>
        </details>
        {error && (
          <small role="alert">
            {t("저장 실패. 네트워크와 접근 권한을 확인하세요.")}
          </small>
        )}
        <button className="primary">{t(busy ? "저장 중…" : "저장하기")}</button>
      </fieldset>
    </form>
  );
}
