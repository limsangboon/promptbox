import { useContext } from "react";
import { Lang } from "../lib/lang";
// 지금 언어와 번역 함수를 꺼내 씁니다.
export const useLang = () => useContext(Lang);
