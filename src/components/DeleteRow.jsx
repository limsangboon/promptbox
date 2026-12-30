import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request } from "../lib/data";
import { useLang } from "../hooks/useLang";
import { Notice } from "./ui";
export default function DeleteRow({ id }) {
  const { t } = useLang(),
    [busy, set] = useState(false),
    navigate = useNavigate(),
    show = useContext(Notice);
  async function remove() {
    if (!confirm(t("이 프롬프트를 삭제할까요?"))) return;
    set(true);
    try {
      await request("delete", id);
      navigate("/prompts");
      show("삭제했습니다.");
    } catch {
      set(false);
      show("삭제에 실패했습니다.");
    }
  }
  return (
    <footer>
      <button disabled={busy} onClick={remove}>
        {t(busy ? "삭제 중…" : "삭제")}
      </button>
      {!busy && (
        <Link className="primary" to={"/prompts/" + id + "/edit"}>
          {t("수정")}
        </Link>
      )}
    </footer>
  );
}
