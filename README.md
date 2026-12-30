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
- **인증**: 두 서비스 모두 이메일 로그인을 제공합니다. Supabase는 접근 규칙을 SQL로 쓰기 때문에 표와 같은 파일에서 관리할 수 있습니다.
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

| 동작 | 화면 | 응답 | 결과 |
|---|---|---|---|
| 등록 | `/prompts/new` | `POST` 201 | 상세 화면으로 이동하고 "저장했습니다." 알림 |
| 조회 | `/prompts`, `/prompts/:id` | `GET` 200 | 목록과 상세에 카드 표시 |
| 수정 | `/prompts/:id/edit` | `PATCH` 200 | 상세 화면에 바뀐 제목 표시 |
| 삭제 | `/prompts/:id` | `DELETE` 200 | 목록으로 이동하고 카드가 사라짐 |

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

| 주소 | 화면 | 하는 일 | CRUD | 예외 |
|---|---|---|---|---|
| `/login` | Login | 회원가입, 로그인 | - | 이미 로그인했으면 목록으로 이동 |
| `/`, `/prompts` | Library | 목록, 검색, 분류, 정렬 | 조회 | 글이 없으면 등록 안내 |
| `/favorites` | Library | 즐겨찾기만 모아 보기 | 조회 | 별표한 글이 없으면 별표 안내 |
| `/prompts/new` | New | 새 글 쓰기 | 등록 | 필수 칸이 비면 저장하지 않음 |
| `/prompts/:id` | Entry | 글 하나 보기, 복사 | 조회, 삭제 | 없는 글이면 찾을 수 없다고 안내 |
| `/prompts/:id/edit` | Entry | 글 고치기 | 수정 | 없는 글이면 찾을 수 없다고 안내 |
| 그 밖의 주소 | Message | 404 안내 | - | 목록으로 돌아가는 링크 |

로그인하지 않으면 `/login`으로 이동하고, 로그인하면 원래 가려던 화면으로 돌아갑니다.

### 입력 기준

| 칸 | 필수 | 기준 |
|---|---|---|
| 제목 | 필수 | 100자 이내, 빈칸만 있으면 안 됨 |
| 프롬프트 내용 | 필수 | 20,000자 이내, 빈칸만 있으면 안 됨 |
| 카테고리 | 필수 | 6개 중 선택. 처음부터 하나가 골라져 있음 |
| 영어 제목, 영어 내용 | 선택 | 비우면 영어 화면에서도 원래 글을 보여 줌 |
| 이메일, 비밀번호 | 필수 | 이메일 형식, 비밀번호 8자 이상 |

글의 필수 여부와 글자 수는 `schema.sql`에도 넣어 데이터베이스에서 한 번 더 확인합니다.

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

### 폴더를 나눈 기준

| 폴더 | 맡은 일 | 맡지 않는 일 |
|---|---|---|
| `pages` | 주소 하나에 화면 하나. 어떤 조각을 놓을지 정함 | 카드나 안내 문구의 모양 |
| `components` | 여러 곳에서 쓰거나 따로 상태가 필요한 조각 | 주소 연결 |
| `hooks` | 화면 모양과 상관없이 다시 쓰는 상태 | 화면 그리기 |
| `lib` | Supabase 요청, 앱 전체가 나눠 쓰는 값(Context) | 화면 하나에만 필요한 상태 |

예외로 `lib/auth.jsx`의 `Protected`는 화면 조각이지만, 로그인 상태와 늘 함께 바뀌어 같은 파일에 두었습니다.

### 컴포넌트를 나눈 이유

| 컴포넌트 | 받는 값(props) | 따로 만든 이유 |
|---|---|---|
| `Card` | `item`, `onChange`, `detail` | 목록과 상세에서 같은 카드를 씀 |
| `Badge` | `category` | 분류마다 아이콘과 이름을 짝지음 |
| `Favorite` | `item`, `onChange` | 요청하는 동안 별만 잠금 |
| `CopyButton` | `body` | 복사와 성공·실패 알림을 한곳에서 처리 |
| `Field` | `label`, `error`, `children` | 모든 입력칸의 이름과 오류 위치를 통일 |
| `Message` | `children`, `retry` | 안내 문구와 다시 시도 버튼의 모양을 통일 |
| `Result` | `state`, `children` | 불러오는 중, 오류, 없는 글을 한곳에서 구분 |
| `Back` | `to` | 돌아가기 링크를 통일 |
| `PromptForm` | `item` | 등록과 수정이 같은 폼을 씀. `item`이 있으면 수정 |
| `DeleteRow` | `id` | 삭제 확인과 진행 중 상태를 맡음 |

### 훅과 Context를 나눈 이유

- `usePrompts`: 목록과 상세가 같은 조회 코드를 쓰고, 화면은 결과를 보여 주는 일만 합니다.
- `useLang`: 거의 모든 조각이 번역을 쓰므로, 언어를 props로 계속 넘기지 않고 바로 꺼내 씁니다.
- `Auth`(Context): 메뉴, 로그인 화면, 보호된 화면이 같은 로그인 정보를 봅니다.

### props와 state가 오가는 길

```text
Library (state: 목록, 검색어, 분류)
  └─ Card          ← props: item(글 하나), onChange(바뀐 글을 알릴 함수)
       └─ Favorite ← props: item, onChange
            별을 누름 → Supabase에 저장 → onChange(새 글) → Library의 목록이 바뀜 → 별 색이 바뀜
```

값은 위에서 아래로 props로 내려가고, 바뀐 내용은 `onChange`를 불러 위로 올라갑니다. `Library`의 state가 바뀌면 `Card`가 새 `item`을 받아 다시 그려집니다. 즐겨찾기 화면에서 별을 끄면 목록에서 그 카드가 빠지고 개수도 줄어듭니다.

### 기능별 흐름: 주소 → 이벤트 → 상태 → 화면

- **조회**: `/prompts/:id` 열기 → `usePrompts(id)`의 `useEffect` 실행 → "불러오는 중…" → 응답이 오면 `data`가 바뀜 → `Result`가 `Card`를 보여 줌
- **등록**: `/prompts/new`에서 입력(`title`, `body`) → 저장(`submit`) → `busy`가 켜져 폼이 잠김 → 저장 성공 → `/prompts/:id`로 이동해 다시 조회
- **수정**: `/prompts/:id/edit` 열기 → 불러온 글로 폼을 채움 → 저장 → 상세 화면에 바뀐 글 표시
- **삭제**: `/prompts/:id`에서 삭제 → 확인 창 → `busy`가 켜져 "삭제 중…" → 성공하면 목록으로 이동해 다시 조회

### 상태별 화면

| 상태 | 언제 | 보이는 것 | 맡은 곳 |
|---|---|---|---|
| 불러오는 중 | 응답을 기다릴 때 | "불러오는 중…" | `Result` → `Message` |
| 실패 | 네트워크나 권한 오류 | 실패 안내와 "다시 시도" 버튼 | `Result` → `Message` |
| 없는 글 | 주소의 글이 없을 때 | "해당 프롬프트를 찾을 수 없습니다." | `Result` → `Message` |
| 빈 목록 | 글, 즐겨찾기, 검색 결과가 없을 때 | 경우에 맞는 안내 문구 | `Library` → `Message` |
| 성공 | 글을 받았을 때 | 카드 | `Card` |

`Result`는 목록과 상세, 수정 화면에서 쓰고, 안내는 모두 `Message` 하나로 그려 모양이 같습니다.

## 상태가 바뀌면 화면이 바뀌는 곳 5가지

| | 사용자가 한 일 | 바뀌는 상태 | 바뀌기 전 → 바뀐 뒤 |
|---|---|---|---|
| 1 | 검색어 입력, 분류 선택 | `query`, `category` | 전체 카드 → 조건에 맞는 카드와 개수 |
| 2 | 별 누르기 | 목록의 `data` | 빈 별 → 채워진 별 |
| 3 | 빈칸으로 저장 | `checked` | 입력칸만 → 칸 아래에 오류 안내 |
| 4 | 저장 누르기 | `busy` | "저장하기" → "저장 중…"과 잠긴 폼 |
| 5 | English 누르기 | `lang` | 한국어 화면 → 영어 화면 |

1번은 `useMemo`가 목록을 다시 고르고, 4번이 실패하면 입력한 내용을 남겨 둡니다.

## 보너스 과제

- **전역 상태**: 로그인 사용자(`Auth`), 알림(`Notice`), 언어(`Lang`)를 Context로 공유
- **성능 최적화**: 검색·분류·정렬 결과를 `useMemo`로 재사용
- **인증**: Supabase Auth와 보호된 화면, 데이터베이스의 RLS로 자기 글만 접근

## 추천 프롬프트

공개 자료에서 고르고 다듬은 프롬프트 14개와 출처를 [docs/prompts.md](docs/prompts.md)에 정리했습니다.

## 만든 과정

ChatGPT, Claude, Gemini의 도움을 받아 만들었습니다. 주제와 분류를 정하고, 화면을 직접 확인하며 고쳤습니다.
