# 차수정 포트폴리오

외부 라이브러리 없이 **순수 HTML, CSS, JavaScript**로 만든 반응형 포트폴리오 웹사이트입니다.
GitHub API로 내 저장소 목록을 불러오고, 다크 모드·햄버거 메뉴·폼 유효성 검사 같은 인터랙션을 직접 구현했습니다.

- **배포 URL**: https://sjchaa.github.io/1-1/
- **저장소 URL**: https://github.com/sjchaa/1-1

---

## 스크린샷

### 데스크톱

![데스크톱 화면](images/desktop.png)

### 모바일

<img src="images/mobile.png" alt="모바일 화면" width="320">

### 다크 모드

![다크 모드 화면](images/dark.png)

---

## 사용 기술

| 분류 | 기술 |
| --- | --- |
| 마크업 | HTML5 (시맨틱 태그) |
| 스타일 | CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, transition) |
| 동작 | JavaScript ES6+ (DOM, 이벤트, fetch, async/await, Intersection Observer, localStorage) |
| 데이터 | GitHub REST API (`/users/{id}/repos`) |
| 폰트 | Google Fonts (Noto Sans KR) |
| 개발 환경 | VS Code + Live Server, Chrome 개발자 도구 |
| 배포 | GitHub Pages |

React, Vue, jQuery, Bootstrap, Tailwind CSS 같은 외부 라이브러리는 사용하지 않았습니다.

---

## 폴더 구조

```
portfolio/
├── index.html        # 메인 페이지
├── css/
│   └── style.css     # 스타일시트
├── js/
│   └── main.js       # JavaScript (defer로 연결)
├── images/           # 프로필 사진, 스크린샷
└── README.md
```

---

## 주요 기능

### 페이지 구성

| 섹션 | 내용 |
| --- | --- |
| Hero | 인사말, View Projects / Contact 버튼 |
| About | 자기소개, 프로필 이미지 |
| Skills | 기술 스택 카드 |
| Projects | GitHub API로 불러온 저장소 카드 |
| Contact | 이름·이메일·메시지 문의 폼 |
| Footer | 저작권, GitHub·LinkedIn·Email 링크 |

### 인터랙션

| 기능 | 동작 |
| --- | --- |
| 햄버거 메뉴 | 768px 미만에서 버튼 클릭 시 메뉴 열기/닫기 (`classList.toggle('active')`) |
| 부드러운 스크롤 | 메뉴 클릭 시 해당 섹션으로 부드럽게 이동 |
| 스크롤 탑 버튼 | 일정 거리 이상 스크롤하면 나타나고, 클릭 시 맨 위로 이동 |
| 네비게이션 스타일 | 일정 거리 이상 스크롤하면 배경색 변경 |
| 다크 모드 | 토글 버튼으로 테마 전환, localStorage에 저장해 새로고침 후에도 유지 |
| 스크롤 애니메이션 | 섹션이 화면에 들어오면 나타나는 효과 (Intersection Observer) |
| 폼 유효성 검사 | 빈 필드·이메일 형식 검사, 입력칸 아래 에러 메시지, 제출 시 성공 메시지 |
| GitHub 프로젝트 | 로딩 / 성공 / 빈 상태 / 에러(+다시 시도) 상태를 UI로 표시 |

### 기준값

| 항목 | 값 |
| --- | --- |
| 스크롤 탑 버튼 표시 | 스크롤 **300px** 이상 |
| 네비게이션 배경 변경 | 스크롤 **60px** 이상 |
| 스크롤 애니메이션 threshold | **0.2** (요소가 20% 보이면 실행) |
| 반응형 브레이크포인트 | **768px** (태블릿), **1024px** (데스크톱), 모바일 퍼스트 |

---

## 상태 → 렌더링 흐름

모든 기능은 **사용자 이벤트 → 상태 변경 → 화면 업데이트** 순서로 동작합니다.

| 기능 | 이벤트 | 상태 변경 | 화면 업데이트 |
| --- | --- | --- | --- |
| 다크 모드 | 토글 버튼 `click` | `theme`: `light` ↔ `dark`, localStorage 저장 | `<html data-theme>` 변경 → CSS 변수로 전체 색상 변경 |
| 프로젝트 불러오기 | 페이지 로드, 다시 시도 `click` | `loading` → `success` / `empty` / `error` | 스피너, 카드 목록, 빈 메시지, 에러 메시지 중 하나 렌더링 |
| 폼 유효성 검사 | `input`, `submit` | 필드별 유효/무효 | 에러 메시지 표시·숨김, 성공 메시지 표시 |
| 햄버거 메뉴 | 햄버거 버튼 `click` | 메뉴 열림/닫힘 | `.active` 클래스로 메뉴 표시·숨김 |
| 언어 필터 (보너스) | 필터 버튼 `click` | 선택한 언어 | `filter()`로 고른 카드만 다시 렌더링 |

---

## GitHub API 처리

- 엔드포인트: `https://api.github.com/users/sjchaa/repos`
- `fetch` + `async/await`로 호출하고 `try/catch`로 에러를 처리합니다.
- 응답이 실패(`!res.ok`)하면 에러로 처리합니다. 인증 없이 호출하면 **시간당 60회** 제한이 있어, 초과 시 오는 **403 응답**도 에러 상태 UI로 표시됩니다.
- 성공한 데이터는 `map()`과 템플릿 리터럴로 카드 HTML로 바꾸고, 구조분해 할당으로 필요한 값(`name`, `description`, `language`, `stargazers_count`, `html_url`)만 꺼내 씁니다.

---

## 실행 방법

1. 저장소를 내려받습니다.
   ```bash
   git clone https://github.com/sjchaa/1-1.git
   ```
2. VS Code로 폴더를 엽니다.
3. `index.html`에서 오른쪽 클릭 → **Open with Live Server**를 선택합니다.

---

## 요구사항 체크리스트

### 프로젝트 구성
- [x] `index.html`, `css/`, `js/`, `images/`로 역할을 분리했다
- [x] 외부 스타일시트와 JavaScript 파일을 연결했다
- [x] VS Code + Live Server로 개발했다

### HTML
- [x] `header`, `nav`, `main`, `section`, `article`, `footer`를 사용했다
- [x] Hero, About, Skills, Projects, Contact, Footer 섹션이 있다
- [x] 네비게이션에 각 섹션으로 가는 앵커 링크가 있다
- [x] 모든 이미지에 의미 있는 `alt`가 있다
- [x] 폼의 `label for`와 입력칸 `id`가 연결되어 있다

### CSS
- [x] 외부 스타일시트 `css/style.css`를 사용했다
- [x] `:root`에 색상, 폰트, 간격 변수를 정의했다
- [x] `[data-theme="dark"]`에 다크 모드 변수를 정의했다
- [x] 네비게이션은 Flexbox (로고 왼쪽, 메뉴 오른쪽)
- [x] Projects 카드는 Grid (`auto-fit`, `minmax`)
- [x] 모바일 퍼스트, 768px / 1024px 브레이크포인트
- [x] 모바일에서 메뉴가 숨겨지고 햄버거 버튼이 보인다
- [x] 버튼·카드에 hover + transition, 카드에 box-shadow

### JavaScript 기초
- [x] `defer`로 연결했다
- [x] `var` 없이 `const`, `let`만 사용했다
- [x] `onclick` 없이 `addEventListener`만 사용했다
- [x] `querySelector`, `querySelectorAll` 사용
- [x] `textContent`, `innerHTML` 사용
- [x] `classList.add`, `remove`, `toggle` 사용
- [x] `click`, `submit`, `scroll`, `input` 이벤트 처리
- [x] `event.preventDefault()` 사용

### 인터랙션
- [x] 햄버거 메뉴 토글
- [x] 부드러운 스크롤
- [x] 스크롤 탑 버튼 (300px)
- [x] 네비게이션 배경 변경 (60px)
- [x] 다크 모드 + localStorage 유지
- [x] 스크롤 애니메이션 (threshold 0.2)
- [x] 폼: 필수값 검사, 이메일 형식 검사, 필드 근처 에러 메시지, `preventDefault` 후 성공 메시지

### ES6+ 문법
- [x] 화살표 함수
- [x] 템플릿 리터럴로 HTML 생성
- [x] 구조분해 할당
- [x] `map` (데이터 → 카드), `forEach` (순회), `filter` (선택)

### 비동기 & API
- [x] `fetch` + `async/await`로 GitHub API 호출
- [x] 로딩 / 성공 / 에러(+재시도) / 빈 상태 UI
- [x] `try/catch`로 에러 처리, 403(레이트 리밋) 시 에러 UI

### 상태 관리
- [x] "상태 → 렌더링" 흐름 3개 이상

### 제약 사항
- [x] 외부 라이브러리 미사용 (Font Awesome, Google Fonts만 허용)
- [x] 인라인 스타일(`style="..."`) 미사용
- [x] 최신 Chrome에서 정상 동작

### 배포 & 제출
- [ ] GitHub Pages 배포, 배포 URL에서 모든 기능 정상 동작
- [ ] README에 프로젝트 설명, 사용 기술, 배포 URL, 스크린샷 포함
- [ ] 제출: 저장소 URL, 배포 URL, 데스크톱·모바일·다크 모드 스크린샷

### 보너스 (선택)
- [x] 언어별 프로젝트 필터링
- [x] Hero 타이핑 효과
- [ ] Formspree / EmailJS로 실제 전송
- [x] `prefers-color-scheme`으로 시스템 다크 모드 감지
