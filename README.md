# PromptBox · AI 프롬프트 보관함

카페, 유튜브, 블로그, 연기, 강의, 개발 공부를 하며 자주 쓰는 AI 프롬프트를 모아 두고, 찾아서 복사해 쓰는 웹사이트입니다.

**바로 보기: https://promptbox-mauve.vercel.app**

![보관함 첫 화면](docs/home.png)

## 할 수 있는 일

- 프롬프트 등록, 수정, 삭제, 복사
- 제목·내용 검색, 분류 선택, 정렬, 격자·목록 보기 전환
- 즐겨찾기 모아 보기
- 한국어와 영어 전환. 프롬프트마다 영어 제목과 내용도 저장할 수 있습니다.
- 휴대폰에서는 주요 메뉴가 화면 아래로 옮겨집니다.
- 회원가입과 로그인. 로그인한 사람은 자기 글만 볼 수 있습니다.

## 사용한 기술

React 19, React Router 7, Vite 8, JavaScript, CSS, Supabase(PostgreSQL, Auth), Lucide 아이콘, Playwright(테스트)

## 실행 방법

Node.js 22.12 이상이 필요합니다.

```sh
npm ci
npm run dev
```

http://localhost:5173 을 엽니다. 환경변수가 없으면 예시 11개가 든 **로컬 데모**로 실행되고, 바꾼 내용은 그 브라우저에만 저장됩니다.

### Supabase 연결

1. Supabase 프로젝트의 SQL Editor에서 `schema.sql`을 한 번 실행합니다.
2. `.env.example`을 복사해 `.env`를 만들고 Project URL과 Publishable key를 넣습니다. `VITE_` 값은 브라우저에 공개되므로 secret, service_role 키는 넣지 않습니다.
3. Authentication → URL Configuration의 Site URL을 접속할 주소로 바꿉니다.
4. 개발 서버를 다시 시작합니다.

`.env`는 `.gitignore`에 들어 있어 GitHub에 올라가지 않습니다. 배포할 때는 호스팅 서비스의 환경변수에 같은 이름으로 등록합니다.

### 빌드와 테스트

```sh
npm run build
npm test
```

`npm test`는 로컬 데모로 켜 둔 서버를 브라우저로 직접 눌러 봅니다. 크롬 위치는 `CHROME_PATH`, 접속 주소는 `BASE_URL`로 바꿀 수 있습니다.

## 화면

| 주소 | 역할 |
|---|---|
| `/login` | 회원가입, 로그인 |
| `/`, `/prompts` | 목록, 검색, 분류, 정렬 |
| `/favorites` | 즐겨찾기 |
| `/prompts/new` | 등록 |
| `/prompts/:id` | 상세, 복사, 삭제 |
| `/prompts/:id/edit` | 수정 |
| 그 밖의 주소 | 404 안내 |

로그인하지 않으면 `/login`으로 이동하고, 로그인하면 원래 가려던 화면으로 돌아갑니다.

## 폴더 구조

```text
src/
  main.jsx             주소와 화면 연결, 공통 메뉴
  pages/               Library(목록), Entry(상세·수정), New(등록), Login
  components/ui.jsx    Card, Badge, Favorite, CopyButton, Field, Message, Result, Back
  components/          PromptForm(등록·수정 폼), DeleteRow(삭제·수정 버튼)
  hooks/               usePrompts(조회와 불러오기 상태), useLang(언어)
  lib/data.js          Supabase 요청
  lib/auth.jsx         로그인 상태 공유(Context), 보호된 화면
  lib/lang.jsx         한국어·영어 전환(Context)
schema.sql             표와 접근 규칙(RLS)
```

## 상태가 바뀌면 화면이 바뀌는 곳

1. **검색과 분류**: 입력하면 `query`, `category`가 바뀌고 `useMemo`가 목록을 다시 골라 카드 수가 달라집니다.
2. **즐겨찾기**: 별을 누르면 요청하는 동안 버튼이 잠기고, 성공하면 바뀐 글을 부모에게 넘겨 별 색이 바뀝니다.
3. **저장**: 빈칸이면 칸 아래에 안내가 나오고, 저장 중에는 폼이 잠깁니다. 성공하면 상세 화면으로 이동하고 실패하면 입력한 내용을 남겨 둡니다.
4. **조회**: `usePrompts`가 불러오는 중, 성공, 오류를 관리하고 `Result`가 모든 화면에서 같은 모양으로 보여 줍니다.

## 보너스 과제

- **전역 상태**: 로그인 사용자(`Auth`), 알림(`Notice`), 언어(`Lang`)를 Context로 공유
- **성능 최적화**: 검색·분류·정렬 결과를 `useMemo`로 재사용
- **인증**: Supabase Auth와 보호된 화면, 데이터베이스의 RLS로 자기 글만 접근

## 추천 프롬프트

공개 자료에서 고르고 다듬은 프롬프트 14개와 출처를 [docs/prompts.md](docs/prompts.md)에 정리했습니다.

## 만든 과정

ChatGPT, Claude, Gemini의 도움을 받아 만들었습니다. 주제와 분류를 정하고, 화면을 직접 확인하며 고쳤습니다.
