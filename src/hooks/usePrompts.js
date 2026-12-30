import { useEffect, useState } from "react";
import { request } from "../lib/data";
// 조회와 그 상태(불러오는 중·성공·오류)를 맡아, 화면은 보여 주는 일만 합니다.
// id가 있으면 한 건, 없으면 목록을 가져옵니다.
export function usePrompts(id) {
  const [state, set] = useState({}),
    [version, refresh] = useState(0);
  // 실행되는 때: 화면이 처음 나타났을 때, 다른 글로 옮겨 id가 바뀔 때,
  // "다시 시도"를 눌러 version이 바뀔 때. 검색이나 별표로는 다시 조회하지 않습니다.
  useEffect(() => {
    let live = true;
    set({});
    request("get", id)
      .then((data) => live && set({ data }))
      .catch(
        () =>
          live &&
          set({ error: "조회에 실패했습니다. 연결과 권한을 확인해 주세요." }),
      );
    // 화면을 떠난 뒤 늦게 도착한 응답은 버립니다.
    return () => {
      live = false;
    };
  }, [id, version]);
  return {
    ...state,
    updateRow: (next) =>
      set((s) =>
        s.data ? { data: s.data.map((x) => (x.id === next.id ? next : x)) } : s,
      ),
    retry: () => refresh((v) => v + 1),
    replace: (data) => set({ data }),
  };
}
