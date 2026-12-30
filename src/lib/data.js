import { createClient } from "@supabase/supabase-js";
import { useState, useEffect } from "react";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const demo = import.meta.env.DEV && !url && !key;
// 저장 형식이 바뀌면 이전 데모 기록과 섞이지 않게 이름을 새로 정했습니다.
const demoKey = "promptbox-v3";
export const categories = ["카페", "유튜브", "블로그", "연기", "강의", "개발"];
// 로컬 데모에서만 쓰는 예시: [분류, 제목, 내용, 영어 제목, 영어 내용]
const samples = [
  [
    "카페",
    "신메뉴 소개 문구",
    "당신은 동네 카페의 메뉴 기획자입니다. [메뉴 이름]의 소개 문구를 메뉴판용 한 줄, 인스타그램용 세 줄, 매장 안내용 한 문단으로 써 주세요.\n재료와 맛: [재료, 맛]\n확인되지 않은 효능은 쓰지 마세요.",
    "New menu description",
    "You are a menu planner for a neighborhood café. Write about [menu item]: one line for the menu board, three lines for Instagram, and one paragraph for an in-store sign.\nIngredients and taste: [ingredients, taste]\nDo not mention health benefits that have not been confirmed.",
  ],
  [
    "유튜브",
    "고전소설 쇼츠 대본",
    "[작품명]을 60초 쇼츠 대본으로 만들어 주세요. 첫 문장은 요즘 사람의 고민으로 시작하고, 결말은 말하지 않고 궁금하게 끝내 주세요. 원작에 없는 내용은 넣지 마세요.",
    "Classic novel Shorts script",
    "Turn [title of the work] into a 60-second Shorts script. Open with a worry people have today, and end with curiosity instead of giving away the ending. Do not add anything that is not in the original.",
  ],
  [
    "블로그",
    "일기를 블로그 글로",
    "아래 메모를 1,500자 안팎의 블로그 글로 다듬어 주세요. 제 말투는 살리고, 소제목 세 개와 제목 후보 세 개를 붙여 주세요. 메모에 없는 일은 지어내지 마세요.\n[메모]",
    "From diary to blog post",
    "Turn the notes below into a blog post of about 500 words. Keep my own voice, and add three subheadings and three title ideas. Do not make up anything that is not in the notes.\n[notes]",
  ],
  [
    "연기",
    "대사 속마음 분석",
    "아래 대사에서 인물이 정말 원하는 것, 숨기는 것, 상대에게 바라는 행동을 문장마다 정리해 주세요. 서로 다른 해석도 두 가지 제안해 주세요.\n인물과 상황: [인물, 상황]\n[대사]",
    "What the line really means",
    "For each sentence in the lines below, explain what the character truly wants, what they are hiding, and what they want the other person to do. Also suggest two different interpretations.\nCharacter and situation: [character, situation]\n[lines]",
  ],
  [
    "강의",
    "강의 순서 짜기",
    "[대상]에게 [주제]를 [시간] 동안 가르칩니다. 도입, 설명, 실습, 마무리로 나누어 시간표를 만들고 참여를 이끄는 질문을 단계마다 하나씩 넣어 주세요.",
    "Plan a class",
    "I will teach [topic] to [audience] for [length of time]. Make a timetable with an opening, explanation, practice, and closing, and add one question to each part that gets people involved.",
  ],
  [
    "카페",
    "손님 후기 답글",
    "아래 후기에 달 답글을 정중하고 따뜻하게 세 가지로 써 주세요. 후기에서 말한 점을 하나 꼭 짚고, 불만이 있으면 변명보다 사과를 먼저 해 주세요.\n[후기]",
    "Reply to a customer review",
    "Write three polite, warm replies to the review below. Always mention one specific point from the review. If there is a complaint, apologize first instead of making excuses.\n[review]",
  ],
  [
    "유튜브",
    "영상 제목 고르기",
    "아래 대본에 어울리는 제목을 10개 제안해 주세요. 25자 이내로 쓰고, 내용과 다른 과장은 피하세요. 가장 좋은 3개를 골라 이유도 알려 주세요.\n[대본]",
    "Choose a video title",
    "Suggest 10 titles for the script below. Keep each under 50 characters and avoid exaggeration that does not match the content. Pick the best three and explain why.\n[script]",
  ],
  [
    "블로그",
    "책 리뷰 틀 잡기",
    "[책 제목]을 읽고 남긴 메모입니다. 인상 깊은 점, 내 경험과 이어지는 점, 추천하고 싶은 사람 순서로 리뷰의 뼈대를 잡아 주세요.\n[메모]",
    "Outline a book review",
    "These are my notes after reading [book title]. Outline a review in this order: what stayed with me, how it connects to my own life, and who I would recommend it to.\n[notes]",
  ],
  [
    "연기",
    "독백 연습 상대",
    "당신은 제 연기 연습 상대입니다. [상대 인물]이 되어 한 번에 한 문장씩만 대답해 주세요. 제가 '컷'이라고 하면 멈추고, 말의 의도가 잘 전해졌는지 알려 주세요.",
    "Monologue practice partner",
    "You are my acting practice partner. Play [other character] and reply with only one sentence at a time. When I say 'cut', stop and tell me whether the intention behind my lines came across.",
  ],
  [
    "개발",
    "코드 쉽게 설명받기",
    "아래 코드를 코딩을 처음 배우는 사람에게 설명해 주세요. 먼저 전체가 하는 일을 한 문장으로 말하고, 중요한 부분을 일상 속 비유로 풀어 주세요. 마지막에 이해했는지 확인하는 질문 세 개를 내 주세요.\n[코드]",
    "Explain code simply",
    "Explain the code below to someone who is new to coding. First say in one sentence what the whole thing does, then explain the important parts with everyday comparisons. End with three questions that check my understanding.\n[code]",
  ],
  [
    "개발",
    "오류 원인 찾기",
    "아래 오류를 고치고 싶습니다. 가능성이 큰 원인부터 세 가지 알려 주고, 원인마다 확인하는 방법과 고치는 방법을 순서대로 적어 주세요. 확실하지 않은 것은 추측이라고 말해 주세요.\n하려던 일: [하려던 일]\n오류 메시지: [오류 메시지]\n관련 코드: [코드]",
    "Find the cause of an error",
    "I want to fix the error below. Give me the three most likely causes, starting with the most likely, and for each one list the steps to check it and fix it. If you are not sure, say it is a guess.\nWhat I was trying to do: [goal]\nError message: [error message]\nRelated code: [code]",
  ],
].map(([category, title, body, title_en, body_en], i) => ({
  id: String(i),
  title,
  body,
  title_en,
  body_en,
  category,
  favorite: [0, 2, 5].includes(i),
  created_at: new Date(Date.now() - 86400000 * i),
}));
function connect() {
  if (!url || !key) return null;
  try {
    return createClient(url, key);
  } catch {
    return null;
  }
}
export const client = connect();
export async function request(method, id, values) {
  if (demo) {
    const rows = JSON.parse(localStorage.getItem(demoKey)) ?? samples;
    const row = rows.find((x) => x.id === id);
    if (method === "get") return id ? (row ?? null) : rows;
    if (id && !row) throw Error();
    const result = id
      ? Object.assign(row, values)
      : { ...values, id: crypto.randomUUID(), created_at: new Date() };
    if (!id) rows.unshift(result);
    localStorage.setItem(
      demoKey,
      JSON.stringify(
        method === "delete" ? rows.filter((x) => x !== row) : rows,
      ),
    );
    return result;
  }
  const table = client.from("prompts");
  let query;
  if (method === "get")
    query = id
      ? table.select().eq("id", id).maybeSingle()
      : table.select().order("created_at", { ascending: false });
  else
    query = (
      method === "delete"
        ? table.delete().eq("id", id)
        : id
          ? table.update(values).eq("id", id)
          : table.insert(values)
    )
      .select()
      .single();
  const { data, error } = await query;
  // 주소의 id 형식이 잘못된 경우(22P02)는 "없는 글"로 안내합니다.
  if (method === "get" && error?.code === "22P02") return null;
  if (error) throw error;
  return data;
}
export function usePrompts(id) {
  const [state, set] = useState({}),
    [version, refresh] = useState(0);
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
