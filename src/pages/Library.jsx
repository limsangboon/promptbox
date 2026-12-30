import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  ArrowDownWideNarrow,
} from "lucide-react";
import { categories } from "../lib/data";
import { usePrompts } from "../hooks/usePrompts";
import { useLang } from "../hooks/useLang";
import { Result, Card, Message } from "../components/ui";
export default function Library({ favorites = false }) {
  const state = usePrompts(),
    { t, view, en } = useLang();
  const [category, choose] = useState("전체"),
    [query, search] = useState(""),
    [sort, order] = useState("최신순"),
    [list, toggle] = useState(false);
  const rows = useMemo(() => {
    const filtered = (state.data ?? []).filter(
      (x) =>
        (!favorites || x.favorite) &&
        (category === "전체" || category === x.category) &&
        [x.title, x.body, x.title_en, x.body_en]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
    return sort === "최신순"
      ? filtered
      : sort === "오래된순"
        ? filtered.reverse()
        : filtered.sort((a, b) =>
            view(a).title.localeCompare(view(b).title, en ? "en" : "ko"),
          );
  }, [state.data, category, query, sort, favorites, en]);
  return (
    <>
      <div className="row">
        <h1>
          {t(favorites ? "즐겨찾기" : "프롬프트 보관함")} <b>{rows.length}</b>
        </h1>
        <Link className="primary" to="/prompts/new">
          <Plus />
          {t("새 프롬프트")}
        </Link>
      </div>
      <div className="search">
        <Search />
        <input
          type="search"
          aria-label={t("검색")}
          placeholder={t("제목이나 내용으로 프롬프트 검색")}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="row filters">
        <div className="tabs">
          {["전체", ...categories].map((c) => (
            <button
              key={c}
              aria-pressed={c === category}
              onClick={() => choose(c)}
            >
              {t(c)}
            </button>
          ))}
        </div>
        <div className="actions">
          <ArrowDownWideNarrow />
          <select
            aria-label={t("정렬")}
            value={sort}
            onChange={(e) => order(e.target.value)}
          >
            {["최신순", "오래된순", "제목순"].map((s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ))}
          </select>
          <button
            aria-label={t("격자 보기")}
            aria-pressed={!list}
            onClick={() => toggle(false)}
          >
            <LayoutGrid />
          </button>
          <button
            aria-label={t("목록 보기")}
            aria-pressed={list}
            onClick={() => toggle(true)}
          >
            <List />
          </button>
        </div>
      </div>
      <Result state={state}>
        {() =>
          rows.length ? (
            <div className={list ? "list" : "grid"}>
              {rows.map((item) => (
                <Card
                  key={item.id}
                  item={item}
                  onChange={(next) => state.updateRow(next)}
                />
              ))}
            </div>
          ) : (
            <Message>
              {query || category !== "전체"
                ? "조건에 맞는 프롬프트가 없습니다."
                : favorites
                  ? "별표를 눌러 즐겨찾기에 추가하세요."
                  : "새 프롬프트를 등록해 보세요."}
            </Message>
          )
        }
      </Result>
    </>
  );
}
