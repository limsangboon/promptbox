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

### Supabase를 쓴 이유

미션에서 고를 수 있는 Supabase와 Firebase 가운데 Supabase를 썼습니다.

- **데이터 모양**: 프롬프트는 제목, 내용, 분류처럼 항목이 늘 같아서 표 하나로 충분합니다. Supabase는 표 형태의 PostgreSQL이고, Firebase의 Firestore는 문서 형태입니다.
- **규칙을 한 파일로**: 표, 허용할 분류, 접근 규칙을 `schema.sql`에 모아 두고 그대로 다시 만들 수 있습니다.
- **로그인과 연결**: "자기 글만 볼 수 있다"는 규칙을 로그인 정보와 이어 데이터베이스에서 지킵니다(RLS).

### 연결하면서 어려웠던 점

| 겪은 일 | 원인 | 해결 |
|---|---|---|
| 없는 주소(`/prompts/abc`)를 열면 "없는 글"이 아니라 조회 실패로 나옴 | id가 정해진 형식(UUID)이 아니면 Supabase가 `22P02` 오류를 돌려줌 | `lib/data.js`에서 이 오류만 "없는 글"로 처리 |
| 배포한 뒤에도 가입 메일의 링크가 내 컴퓨터 주소로 설정돼 있음 | Supabase의 Site URL 기본값이 localhost | Site URL을 배포 주소로 변경 |
| 다른 사람은 가입 확인 메일을 받기 어려움 | Supabase 기본 메일은 프로젝트 구성원에게만 발송됨 | 아직 남은 문제. 외부 메일 서비스(SMTP)를 연결하면 해결됨 |

## 배포 확인

공개 주소에서 등록, 조회, 수정, 삭제가 모두 정상 동작하는 것을 확인했습니다. 요청별 응답과 화면은 [docs/deploy-check.md](docs/deploy-check.md)에 있습니다.

| 동작 | 응답 | 결과 |
|---|---|---|
| 등록 | `POST` 201 | 상세 화면으로 이동 |
| 조회 | `GET` 200 | 상세와 목록에 표시 |
| 수정 | `PATCH` 200 | 바뀐 제목 표시 |
| 삭제 | `DELETE` 200 | 목록에서 사라짐 |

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

### 나눈 기준

- **pages**: 주소 하나에 화면 하나. 어떤 조각을 놓을지만 정합니다.
- **components**: 두 곳 이상에서 쓰거나 따로 상태가 필요한 조각. `Card`는 목록과 상세에서, `PromptForm`은 등록과 수정에서 함께 씁니다.
- **hooks**: 화면 모양과 상관없는 일. `usePrompts`로 조회를 빼내서 목록과 상세가 같은 조회 코드를 씁니다.

### props와 state가 오가는 길

```text
Library (state: 목록, 검색어, 분류)
  └─ Card          ← props: item(글 하나), onChange(바뀐 글을 알릴 함수)
       └─ Favorite ← props: item, onChange
            별을 누름 → Supabase에 저장 → onChange(새 글) → Library의 목록이 바뀜 → 별 색이 바뀜
```

값은 위에서 아래로 props로 내려가고, 바뀐 내용은 `onChange`를 불러 위로 올라갑니다.

### 등록 기능 하나를 따라가면

`/prompts/new` 주소 → `New` 화면 → `PromptForm`에 입력(`title`, `body` 상태) → 저장 버튼(`submit`) → `busy`가 켜져 폼이 잠김 → Supabase에 저장 → `/prompts/:id`로 이동 → `usePrompts(id)`가 조회 → `Card` 표시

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
