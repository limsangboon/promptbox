import React, { createContext, useContext, useEffect, useState } from "react";
// 화면 문구는 한국어를 기준으로 쓰고, 영어일 때 이 표에서 바꿉니다.
const english = {
  보관함: "Library",
  즐겨찾기: "Favorites",
  "로컬 데모": "Local demo",
  "개인 공간": "My space",
  종료: "Exit",
  로그아웃: "Log out",
  "프롬프트 보관함": "Prompt Library",
  "새 프롬프트": "New prompt",
  검색: "Search",
  "제목이나 내용으로 프롬프트 검색": "Search titles and prompts",
  전체: "All",
  카페: "Café",
  유튜브: "YouTube",
  블로그: "Blog",
  연기: "Acting",
  강의: "Teaching",
  개발: "Coding",
  정렬: "Sort",
  최신순: "Newest",
  오래된순: "Oldest",
  제목순: "Title",
  "격자 보기": "Grid view",
  "목록 보기": "List view",
  "조건에 맞는 프롬프트가 없습니다.": "No prompts match your search.",
  "별표를 눌러 즐겨찾기에 추가하세요.": "Tap a star to add a favorite.",
  "새 프롬프트를 등록해 보세요.": "Add your first prompt.",
  복사: "Copy",
  "프롬프트가 복사되었습니다.": "Prompt copied.",
  "복사 권한을 확인해 주세요.": "Please allow clipboard access.",
  "즐겨찾기 변경에 실패했습니다.": "Couldn't update the favorite.",
  "불러오는 중…": "Loading…",
  "다시 시도": "Try again",
  돌아가기: "Back",
  "해당 프롬프트를 찾을 수 없습니다.": "This prompt was not found.",
  "조회에 실패했습니다. 연결과 권한을 확인해 주세요.":
    "Couldn't load. Please check your connection and access.",
  "이 프롬프트를 삭제할까요?": "Delete this prompt?",
  삭제: "Delete",
  "삭제 중…": "Deleting…",
  "삭제했습니다.": "Deleted.",
  "삭제에 실패했습니다.": "Couldn't delete the prompt.",
  수정: "Edit",
  "프롬프트 수정": "Edit prompt",
  제목: "Title",
  "제목을 입력하세요.": "Please enter a title.",
  카테고리: "Category",
  "프롬프트 내용": "Prompt",
  자: " characters",
  "내용을 입력하세요.": "Please enter the prompt.",
  "영어로도 저장하기 (선택)": "English version (optional)",
  "영어 제목": "English title",
  "영어 내용": "English prompt",
  "비워 두면 영어 화면에서도 위의 내용이 그대로 보입니다.":
    "If left empty, the text above is shown in English mode too.",
  "저장 실패. 네트워크와 접근 권한을 확인하세요.":
    "Couldn't save. Please check your connection and access.",
  "저장 중…": "Saving…",
  저장하기: "Save",
  "저장했습니다.": "Saved.",
  회원가입: "Sign up",
  로그인: "Log in",
  이메일: "Email",
  비밀번호: "Password",
  "8자 이상": "At least 8 characters",
  "처리 중…": "Please wait…",
  "로그인으로 돌아가기": "Back to log in",
  "새 계정 만들기": "Create an account",
  "로컬 데모 시작": "Start local demo",
  "예시 프롬프트로 시작하세요. 변경 사항은 이 브라우저에만 저장됩니다.":
    "Start with sample prompts. Changes are saved only in this browser.",
  "이메일의 인증 링크를 확인한 뒤 로그인해 주세요.":
    "Please open the link in your email, then log in.",
  "가입하지 못했습니다. 이메일과 비밀번호 정책을 확인하세요.":
    "Couldn't sign up. Please check your email and password.",
  "로그인에 실패했습니다. 입력 정보와 이메일 인증 여부를 확인하세요.":
    "Couldn't log in. Please check your details and confirm your email.",
  "로그인 상태 확인 중…": "Checking your login…",
  "로그아웃 실패. 다시 시도하세요.": "Couldn't log out. Please try again.",
  "Supabase URL과 공개 키 설정을 확인해 주세요.":
    "Please check the Supabase URL and public key.",
  "404 · 페이지를 찾을 수 없습니다.": "404 · Page not found.",
};
const Lang = createContext(null);
export const useLang = () => useContext(Lang);
export function LangProvider({ children }) {
  const [lang, set] = useState(() =>
    localStorage.getItem("lang") === "en" ? "en" : "ko",
  );
  const en = lang === "en";
  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);
  return (
    <Lang.Provider
      value={{
        en,
        toggle: () => set(en ? "ko" : "en"),
        t: (text) => (en && english[text]) || text,
        // 영어로 저장한 글이 없으면 원래 글을 보여 줍니다.
        view: (item) => ({
          title: (en && item.title_en) || item.title,
          body: (en && item.body_en) || item.body,
        }),
      }}
    >
      {children}
    </Lang.Provider>
  );
}
