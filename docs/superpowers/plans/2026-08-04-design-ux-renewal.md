# 웨이링 디자인·UX 리뉴얼 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 기능과 라우트를 유지한 채 웨이링의 브랜드 경험, 공통 컴포넌트 사용성, 키보드·스크린리더 접근성을 전면 개선한다.

**Architecture:** `src/app`은 페이지 조합만 담당하고, `src/components/ui`에 디자인 토큰을 소비하는 재사용 접근성 컴포넌트를 둔다. 기존의 큰 `UserScreens.tsx`는 화면별 컴포넌트와 작은 공통 계정 컴포넌트로 분리하며, 검색·매장·계정의 도메인 데이터와 동작은 기존 `features` 계층을 그대로 사용한다.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Jest 30, Testing Library

## Global Constraints

- 작업 브랜치는 `feat/design-ux-renewal`, PR 대상은 `dev`, PR 상태는 Draft이며 `dev` 또는 `main`에 병합하지 않는다.
- URL, 목업 데이터, 로그인 세션 구조, 검색·정렬·필터·웨이팅·예약의 도메인 로직은 변경하지 않는다.
- 새 UI 라이브러리·아이콘 패키지·외부 폰트를 추가하지 않는다.
- 앱은 360px 이상 모바일 우선으로 동작하고 콘텐츠 최대 폭은 640px이다.
- 밝은 표면의 일반 텍스트는 4.5:1 이상의 대비를 갖고, 조작 요소의 실제 클릭 영역은 44x44px 이상이다.
- 링크는 이동에만, 버튼은 상태 변경과 행동에만 쓴다. 아이콘 전용 버튼은 모두 접근 가능한 이름을 갖는다.
- 키보드 포커스, Escape 다이얼로그 닫기, 다이얼로그 포커스 복귀, `prefers-reduced-motion`을 지원한다.
- Kakao 지도 키 설정은 포함하지 않는다.

---

## 파일 구조

| 경로 | 책임 |
| --- | --- |
| `src/app/globals.css` | 전역 색상·간격·표면·포커스·모션 토큰 |
| `src/components/ui/classNames.ts` | 조건부 클래스 결합 |
| `src/components/ui/AppButton.tsx` | primary/secondary/ghost/destructive 버튼 |
| `src/components/ui/IconButton.tsx` | 아이콘 전용 접근성 버튼 |
| `src/components/ui/TextField.tsx` | 레이블·힌트·오류가 연결된 입력 |
| `src/components/ui/FilterChip.tsx` | 선택 가능한 필터/키워드 칩 |
| `src/components/ui/KeywordLink.tsx` | 검색 결과로 이동하는 링크 칩 |
| `src/components/ui/SegmentedControl.tsx` | 키보드 조작 가능한 탭형 단일 선택 |
| `src/components/ui/EmptyState.tsx` | 빈 상태 안내와 선택 행동 |
| `src/components/ui/AppDialog.tsx` | 포커스 트랩과 복귀를 갖춘 다이얼로그 |
| `src/components/layout/PageHeader.tsx` | 뒤로가기·제목·보조 행동 헤더 |
| `src/components/layout/AppShell.tsx` | 안전 영역과 하단 내비게이션 여백 |
| `src/components/navigation/BottomNavigation.tsx` | 레이블을 포함한 주요 메뉴 |
| `src/components/discovery/*` | 홈·검색·검색 결과·매장 카드의 리뉴얼 |
| `src/components/store/StoreDetailView.tsx` | 매장 상세 정보와 CTA의 조합 |
| `src/components/store/StorePhotoGallery.tsx` | 이미지 확대 다이얼로그를 포함한 사진 영역 |
| `src/components/store/WaitReservationDialog.tsx` | 인원·시간 선택 다이얼로그 |
| `src/components/account/*.tsx` | 로그인, 계정, 내역, 알림, 더보기의 화면별 분리 |
| `src/**/*.{test.ts,test.tsx}` | 동작·접근성 회귀 테스트 |

## Task 1: 디자인 토큰과 기본 조작 컴포넌트

**Files:**
- Modify: `src/app/globals.css`
- Create: `src/components/ui/classNames.ts`
- Create: `src/components/ui/AppButton.tsx`
- Create: `src/components/ui/IconButton.tsx`
- Create: `src/components/ui/TextField.tsx`
- Create: `src/components/ui/FilterChip.tsx`
- Create: `src/components/ui/KeywordLink.tsx`
- Create: `src/components/ui/EmptyState.tsx`
- Test: `src/components/ui/AppButton.test.tsx`
- Test: `src/components/ui/TextField.test.tsx`
- Test: `src/components/ui/FilterChip.test.tsx`

**Interfaces:**
- Produces `AppButton`, `IconButton`, `TextField`, `FilterChip`, `EmptyState` for all following screen tasks.
- `TextField` accepts `label`, `hint`, `error`, and native input attributes.
- `FilterChip` accepts `selected: boolean`, `onClick`, and visible children.
- `KeywordLink` accepts `href: string` and visible children, and renders a Next.js `Link` rather than a button.

- [ ] **Step 1: 버튼·입력·칩의 실패 테스트를 작성한다.**

```tsx
render(<AppButton disabled>웨이팅 신청</AppButton>);
expect(screen.getByRole("button", { name: "웨이팅 신청" })).toBeDisabled();

render(<AppButton loading>웨이팅 신청</AppButton>);
expect(screen.getByRole("button", { name: "처리 중" })).toHaveAttribute("aria-busy", "true");
expect(screen.getByRole("button", { name: "처리 중" })).toBeDisabled();

render(<TextField error="아이디를 입력하세요" id="login-id" label="아이디" />);
expect(screen.getByLabelText("아이디")).toHaveAttribute("aria-describedby");
expect(screen.getByText("아이디를 입력하세요")).toHaveAttribute("role", "alert");

render(<FilterChip selected>웨이팅 가능</FilterChip>);
expect(screen.getByRole("button", { name: "웨이팅 가능" })).toHaveAttribute("aria-pressed", "true");
```

- [ ] **Step 2: 실패를 확인한다.**

Run: `npm test -- --runTestsByPath src/components/ui/AppButton.test.tsx src/components/ui/TextField.test.tsx src/components/ui/FilterChip.test.tsx`

Expected: FAIL because the components do not exist.

- [ ] **Step 3: 전역 토큰과 컴포넌트를 최소 구현한다.**

```css
@import "tailwindcss";

:root {
  --canvas: #fff9f5;
  --surface: #ffffff;
  --surface-warm: #fff0e6;
  --text-strong: #24150e;
  --text-default: #523b2f;
  --text-muted: #76665d;
  --line: #e9dad0;
  --primary: #b54708;
  --primary-pressed: #8f3607;
  --primary-soft: #fde9dd;
  --focus: #155eef;
  --danger: #b42318;
}

:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; transition-duration: 0.01ms !important; } }
```

```tsx
export type AppButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  fullWidth?: boolean;
  loading?: boolean;
};

export function AppButton({ variant = "primary", fullWidth = false, loading = false, className, disabled, children, ...props }: AppButtonProps) {
  return <button aria-busy={loading || undefined} className={cx(baseClass, variantClass[variant], fullWidth && "w-full", className)} disabled={disabled || loading} {...props}>{loading ? "처리 중" : children}</button>;
}

export type TextFieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};
```

`classNames.ts`에는 falsy 값을 제거해 공백으로 결합하는 `cx(...values: Array<string | false | null | undefined>): string`을 구현한다. `IconButton`은 `aria-label`을 필수 prop으로 만들고, `EmptyState`는 `title`, `description`, `action?: ReactNode`를 받는다. `KeywordLink`는 현재 `FilterChip`과 같은 시각 토큰을 사용하되 `next/link`로 이동을 수행한다.

- [ ] **Step 4: 컴포넌트 테스트와 lint를 통과시킨다.**

Run: `npm test -- --runTestsByPath src/components/ui/AppButton.test.tsx src/components/ui/TextField.test.tsx src/components/ui/FilterChip.test.tsx && npm run lint`

Expected: PASS with no lint errors.

- [ ] **Step 5: 커밋한다.**

```bash
git add src/app/globals.css src/components/ui
git commit -m "feat: add accessible UI primitives"
```

## Task 2: 탭과 다이얼로그 접근성 기반 추가

**Files:**
- Create: `src/components/ui/SegmentedControl.tsx`
- Create: `src/components/ui/AppDialog.tsx`
- Test: `src/components/ui/SegmentedControl.test.tsx`
- Test: `src/components/ui/AppDialog.test.tsx`

**Interfaces:**
- Consumes `cx` and `IconButton` from Task 1.
- Produces `SegmentedControl<T extends string>` and `AppDialog` for 검색 필터, 내역 탭, 사진/신청 모달.
- `AppDialog` accepts `open`, `onClose`, `title`, `children`, and `initialFocusRef?: RefObject<HTMLElement | null>`.

- [ ] **Step 1: 키보드 탭과 모달 포커스의 실패 테스트를 작성한다.**

```tsx
const user = userEvent.setup();
render(<SegmentedControl items={[{ value: "wait", label: "웨이팅" }, { value: "reserve", label: "예약" }]} label="내역 종류" onChange={onChange} value="wait" />);
screen.getByRole("tab", { name: "웨이팅" }).focus();
await user.keyboard("{ArrowRight}");
expect(onChange).toHaveBeenCalledWith("reserve");

const trigger = document.createElement("button");
document.body.append(trigger);
trigger.focus();
const { rerender } = render(<AppDialog onClose={onClose} open title="사진 확대"><button>첫 제어</button></AppDialog>);
expect(screen.getByRole("button", { name: "닫기" })).toHaveFocus();
await user.tab({ shift: true });
expect(screen.getByRole("button", { name: "첫 제어" })).toHaveFocus();
await user.click(screen.getByRole("button", { name: "닫기" }));
expect(onClose).toHaveBeenCalledTimes(1);
rerender(<AppDialog onClose={onClose} open={false} title="사진 확대"><button>첫 제어</button></AppDialog>);
expect(trigger).toHaveFocus();
rerender(<AppDialog onClose={onClose} open title="사진 확대"><button>첫 제어</button></AppDialog>);
await user.keyboard("{Escape}");
expect(onClose).toHaveBeenCalledTimes(2);
```

- [ ] **Step 2: 실패를 확인한다.**

Run: `npm test -- --runTestsByPath src/components/ui/SegmentedControl.test.tsx src/components/ui/AppDialog.test.tsx`

Expected: FAIL because the controls do not exist.

- [ ] **Step 3: roving focus 탭과 포커스 복귀 다이얼로그를 구현한다.**

```tsx
export type SegmentItem<T extends string> = { value: T; label: string; disabled?: boolean };
export function SegmentedControl<T extends string>({ items, value, onChange, label }: {
  items: SegmentItem<T>[]; value: T; onChange: (value: T) => void; label: string;
}) { /* role=tablist, role=tab, aria-selected, ArrowLeft/ArrowRight 처리 */ }

export function AppDialog({ open, onClose, title, children, initialFocusRef }: AppDialogProps) {
  /* 이전 activeElement 저장, 열릴 때 initialFocus 또는 첫 포커스 요소 집중,
     Tab/Shift+Tab을 다이얼로그 안에 가두고 Escape 시 onClose, 닫힌 뒤 이전 요소 복귀 */
}
```

다이얼로그 제목에는 안정적인 `id`를 연결하고, 배경 클릭은 닫되 내부 클릭은 전파하지 않는다. 닫기 버튼은 `aria-label="닫기"`인 `IconButton`으로 구현한다.

- [ ] **Step 4: 키보드 회귀를 검증한다.**

Run: `npm test -- --runTestsByPath src/components/ui/SegmentedControl.test.tsx src/components/ui/AppDialog.test.tsx`

Expected: PASS; 방향키 선택, 초기 포커스, Tab/Shift+Tab 순환, 닫기 버튼, Escape, 포커스 복귀를 모두 검증한다.

- [ ] **Step 5: 커밋한다.**

```bash
git add src/components/ui/SegmentedControl.tsx src/components/ui/AppDialog.tsx src/components/ui/SegmentedControl.test.tsx src/components/ui/AppDialog.test.tsx
git commit -m "feat: add accessible selection controls"
```

## Task 3: 앱 셸·페이지 헤더·하단 내비게이션 리뉴얼

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/components/layout/AppShell.tsx`
- Create: `src/components/layout/PageHeader.tsx`
- Modify: `src/components/navigation/BottomNavigation.tsx`
- Modify: `src/components/navigation/BottomNavigation.test.tsx`
- Create: `src/components/layout/PageHeader.test.tsx`

**Interfaces:**
- Consumes `IconButton` from Task 1.
- Produces `PageHeader({ title, backHref?, action? })` used by account and store screens.
- `BottomNavigation` retains `pathname?: string` so existing route-state tests remain deterministic.

- [ ] **Step 1: 헤더와 레이블 내비게이션의 실패 테스트를 작성한다.**

```tsx
render(<PageHeader backHref="/search" title="매장 상세" />);
expect(screen.getByRole("link", { name: "뒤로가기" })).toHaveAttribute("href", "/search");

render(<BottomNavigation pathname="/etc/review" />);
expect(screen.getByRole("link", { name: "더보기" })).toHaveAttribute("aria-current", "page");
expect(screen.getByRole("link", { name: "더보기" })).toHaveTextContent("더보기");
```

- [ ] **Step 2: 실패를 확인한다.**

Run: `npm test -- --runTestsByPath src/components/layout/PageHeader.test.tsx src/components/navigation/BottomNavigation.test.tsx`

Expected: FAIL because `PageHeader` has not been added.

- [ ] **Step 3: 안전 영역, 72px 내비게이션, 공통 헤더를 구현한다.**

```tsx
export function PageHeader({ title, backHref, action }: {
  title: string; backHref?: string; action?: React.ReactNode;
}) {
  return <header className="flex min-h-14 items-center justify-between gap-3">{/* back link, h1, action */}</header>;
}
```

`AppShell`은 `pb-[calc(72px+env(safe-area-inset-bottom))]`을 사용한다. `BottomNavigation`의 외부 고정 영역은 `h-[calc(72px+env(safe-area-inset-bottom))]`으로 만들고, 내부 메뉴 행에는 최소 72px 높이를 준다. 따라서 안전 영역이 34px여도 각 메뉴 링크의 조작 영역은 44px보다 작아지지 않는다. 각 메뉴 링크에는 이미지 아래 보이는 `span` 레이블을 추가하고 활성 상태는 `aria-current`, 글자 굵기, 인디케이터를 함께 적용한다. `layout.tsx`의 제목과 설명은 한국어 서비스명으로 갱신한다.

- [ ] **Step 4: 앱 셸 테스트와 전체 lint를 통과시킨다.**

Run: `npm test -- --runTestsByPath src/components/layout/PageHeader.test.tsx src/components/navigation/BottomNavigation.test.tsx && npm run lint`

Expected: PASS.

- [ ] **Step 5: 커밋한다.**

```bash
git add src/app/layout.tsx src/components/layout src/components/navigation
git commit -m "feat: renew application navigation shell"
```

## Task 4: 홈·검색·매장 카드의 탐색 경험 리뉴얼

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/App.test.js`
- Modify: `src/components/discovery/SearchForm.tsx`
- Modify: `src/components/discovery/SearchLanding.tsx`
- Modify: `src/components/discovery/SearchResults.tsx`
- Modify: `src/components/discovery/StoreCard.tsx`
- Modify: `src/components/discovery/StoreList.tsx`
- Create: `src/components/discovery/SearchForm.test.tsx`
- Create: `src/components/discovery/SearchResults.test.tsx`
- Create: `src/components/discovery/StoreCard.test.tsx`

**Interfaces:**
- Consumes `AppButton`, `FilterChip`, `KeywordLink`, `EmptyState`, `PageHeader`.
- `SearchForm` continues to accept `initialKeyword?: string` and routes a trimmed query to `/search/[keyword]`.
- `StoreCard` continues to accept `StorePreview` and links to `/store/[id]`.

- [ ] **Step 1: 탐색 컴포넌트의 실패 테스트를 작성한다.**

```tsx
render(<StoreCard store={store} />);
expect(screen.getByRole("link", { name: /고든램지 버거/ })).toHaveAttribute("href", "/store/1");
expect(screen.getByText("웨이팅 가능")).toBeInTheDocument();

const user = userEvent.setup();
render(<SearchForm />);
await user.type(screen.getByLabelText("매장 검색"), "  버거  ");
await user.click(screen.getByRole("button", { name: "검색" }));
expect(push).toHaveBeenCalledWith("/search/%EB%B2%84%EA%B1%B0");

render(<SearchLanding />);
expect(screen.getByRole("link", { name: "#함바그" })).toHaveAttribute("href", "/search/%ED%95%A8%EB%B0%94%EA%B7%B8");
```

- [ ] **Step 2: 실패를 확인한다.**

Run: `npm test -- --runTestsByPath src/components/discovery/SearchForm.test.tsx src/components/discovery/StoreCard.test.tsx src/components/discovery/SearchResults.test.tsx`

Expected: FAIL because availability text and the revised control semantics are absent.

- [ ] **Step 3: 탐색 화면을 공통 컴포넌트로 조합한다.**

`SearchForm`에는 보이는 레이블, 검색 아이콘/텍스트 버튼, 값이 있을 때만 나타나는 `aria-label="검색어 지우기"` 버튼을 추가한다. `StoreCard`에는 평점·지역·태그와 별개로 웨이팅/예약 가능 상태 텍스트를 넣고, 전체 카드 링크 안에 중첩 버튼을 만들지 않는다. `StoreList`는 가로 목록에서 `snap-x`와 충분한 끝 여백을, 세로 목록에서 1열 모바일/2열 넓은 화면 레이아웃을 사용한다.

홈은 `PageHeader`와 섹션 헤더를 사용해 브랜드 인사, 인기 매장, 주변 매장 안내, 리뷰를 재구성한다. `SearchLanding`의 인기 검색어와 추천 키워드는 모두 `KeywordLink`로 `/search/${encodeURIComponent(keyword)}`에 이동시킨다. `SearchResults`만 상태 변경용 `FilterChip`과 명시적 정렬 레이블 및 `EmptyState`를 사용한다.

- [ ] **Step 4: 검색 상호작용과 홈 회귀를 검증한다.**

Run: `npm test -- --runTestsByPath src/App.test.js src/components/discovery/SearchForm.test.tsx src/components/discovery/SearchResults.test.tsx src/components/discovery/StoreCard.test.tsx`

Expected: PASS; 기존 검색 경로와 필터 선택이 유지된다.

- [ ] **Step 5: 커밋한다.**

```bash
git add src/app/page.tsx src/App.test.js src/components/discovery
git commit -m "feat: renew discovery experience"
```

## Task 5: 매장 상세와 웨이팅·예약 다이얼로그 리뉴얼

**Files:**
- Modify: `src/components/store/StoreDetailView.tsx`
- Create: `src/components/store/StorePhotoGallery.tsx`
- Create: `src/components/store/WaitReservationDialog.tsx`
- Create: `src/components/store/StoreDetailView.test.tsx`
- Create: `src/components/store/WaitReservationDialog.test.tsx`
- Modify: `src/app/store/[id]/page.tsx` only if the renamed root component import requires it

**Interfaces:**
- Consumes `AppButton`, `AppDialog`, `PageHeader`, `SegmentedControl` where applicable.
- `StoreDetailView({ store: StoreDetail })` remains the page-level API.
- `StorePhotoGallery({ images, storeName })` owns photo selection and passes `open`/`onClose` to `AppDialog`.
- `WaitReservationDialog({ type, open, onClose, waitingEnabled, reservationEnabled })` owns only temporary selection state; it does not mutate data.

- [ ] **Step 1: 사진과 신청 흐름의 실패 테스트를 작성한다.**

```tsx
const user = userEvent.setup();
render(<StoreDetailView store={store} />);
await user.click(screen.getByRole("button", { name: /매장 사진/ }));
expect(screen.getByRole("dialog", { name: "매장 사진 확대" })).toBeInTheDocument();

await user.click(screen.getByRole("button", { name: "웨이팅 가능" }));
expect(screen.getByRole("button", { name: "웨이팅 신청하기" })).toBeDisabled();
await user.click(screen.getByRole("button", { name: "성인 증가" }));
expect(screen.getByRole("button", { name: "웨이팅 신청하기" })).toBeEnabled();
```

- [ ] **Step 2: 실패를 확인한다.**

Run: `npm test -- --runTestsByPath src/components/store/StoreDetailView.test.tsx src/components/store/WaitReservationDialog.test.tsx`

Expected: FAIL because the revised dialog title and composed form are absent.

- [ ] **Step 3: 상세 헤더·섹션·고정 CTA를 분리 구현한다.**

`StoreDetailView`는 `PageHeader`, 매장 요약, 정보/위치/메뉴/리뷰 섹션, `StorePhotoGallery`, `WaitReservationDialog`를 조합한다. CTA에는 사용 가능한 행동을 `AppButton` primary로, 다른 행동을 secondary로 표시하고, 비활성 CTA 바로 아래에 불가 사유를 텍스트로 표시한다. 주소 복사 결과는 `role="status" aria-live="polite"`로 알린다.

`WaitReservationDialog`는 성인/아동 증감 버튼에 각각 `성인 증가`, `성인 감소`, `아동 증가`, `아동 감소` 이름을 부여하고, 시간 버튼에는 `aria-pressed`를 사용한다. 사진은 각 썸네일이 이름 있는 버튼이고, 확대 다이얼로그는 Task 2의 포커스 동작을 그대로 사용한다.

- [ ] **Step 4: 다이얼로그·CTA·주소 복사를 검증한다.**

Run: `npm test -- --runTestsByPath src/components/store/StoreDetailView.test.tsx src/components/store/WaitReservationDialog.test.tsx && npm run lint`

Expected: PASS.

- [ ] **Step 5: 커밋한다.**

```bash
git add src/components/store src/app/store/[id]/page.tsx
git commit -m "feat: renew store detail actions"
```

## Task 6: 계정 화면 분리와 로그인·내역·알림 UX 개선

**Files:**
- Delete: `src/components/account/UserScreens.tsx`
- Create: `src/components/account/AccountPageFrame.tsx`
- Create: `src/components/account/LoginRequired.tsx`
- Create: `src/components/account/LoginScreen.tsx`
- Create: `src/components/account/SignupScreen.tsx`
- Create: `src/components/account/WaitHistoryScreen.tsx`
- Create: `src/components/account/LikedScreen.tsx`
- Create: `src/components/account/AlarmScreen.tsx`
- Create: `src/components/account/MoreScreen.tsx`
- Create: `src/components/account/ReviewHistoryScreen.tsx`
- Modify: `src/app/login/page.tsx`
- Modify: `src/app/signup/page.tsx`
- Modify: `src/app/my-wait/page.tsx`
- Modify: `src/app/my-wait/reserve/page.tsx`
- Modify: `src/app/liked/page.tsx`
- Modify: `src/app/alarm/page.tsx`
- Modify: `src/app/etc/page.tsx`
- Modify: `src/app/etc/my-wait/page.tsx`
- Modify: `src/app/etc/my-wait/reserve/page.tsx`
- Modify: `src/app/etc/review/page.tsx`
- Test: `src/components/account/LoginScreen.test.tsx`
- Test: `src/components/account/WaitHistoryScreen.test.tsx`
- Test: `src/components/account/AlarmScreen.test.tsx`

**Interfaces:**
- Consumes `AppButton`, `TextField`, `SegmentedControl`, `EmptyState`, `PageHeader` and existing `setStoredSessionUser`, `useSessionUser`.
- `WaitHistoryScreen({ initialTab?: "wait" | "reserve"; history?: boolean })` preserves the existing route APIs.
- Each app page imports exactly one matching screen component instead of importing `UserScreens`.

- [ ] **Step 1: 계정 상호작용의 실패 테스트를 작성한다.**

```tsx
render(<LoginScreen />);
expect(screen.getByLabelText("아이디")).toBeRequired();
expect(screen.getByLabelText("비밀번호")).toHaveAttribute("type", "password");

const user = userEvent.setup();
render(<AlarmScreen />);
await user.click(screen.getByRole("button", { name: "호랑이식당 롯데영등포점 예약 완료 알림 삭제" }));
expect(screen.queryByText("호랑이식당 롯데영등포점 예약 완료")).not.toBeInTheDocument();
```

- [ ] **Step 2: 실패를 확인한다.**

Run: `npm test -- --runTestsByPath src/components/account/LoginScreen.test.tsx src/components/account/WaitHistoryScreen.test.tsx src/components/account/AlarmScreen.test.tsx`

Expected: FAIL because the split screen files and revised accessible labels do not exist.

- [ ] **Step 3: 화면을 책임별로 분리하고 공통 빈 상태를 적용한다.**

`AccountPageFrame`은 `PageHeader`, 페이지 폭, 제목, 설명을 제공한다. `LoginRequired`는 로그인되지 않은 상태에서 `EmptyState`와 로그인 링크를 반환한다. `LoginScreen`은 `TextField` 두 개와 `AppButton`을 사용하고 기존 세션 저장·`window.location.assign("/")`을 유지한다.

`WaitHistoryScreen`은 `SegmentedControl`로 웨이팅/예약을 전환하고, 내역 없음은 상황별 제목·설명·이동 링크를 가진 `EmptyState`로 표시한다. `AlarmScreen`은 이동 링크와 독립 삭제 버튼을 분리하며, 삭제 후 `aria-live` 상태 메시지를 노출한다. `MoreScreen`은 사용자 요약, 통계, 메뉴를 하나의 카드·목록 규칙으로 표현한다. 모든 앱 route 파일은 새 화면 파일에서 해당 default export 또는 named export만 가져오도록 바꾼다.

- [ ] **Step 4: 로그인·탭·알림 삭제와 기존 세션 테스트를 검증한다.**

Run: `npm test -- --runTestsByPath src/components/account/LoginScreen.test.tsx src/components/account/WaitHistoryScreen.test.tsx src/components/account/AlarmScreen.test.tsx src/features/auth/session.test.ts && npm run lint`

Expected: PASS; 계정 UI 분리는 세션 저장 계약을 바꾸지 않는다.

- [ ] **Step 5: 커밋한다.**

```bash
git add src/components/account src/app/login src/app/signup src/app/my-wait src/app/liked src/app/alarm src/app/etc
git commit -m "feat: renew account and history screens"
```

## Task 7: 최종 접근성 회귀·반응형 점검·PR 갱신

**Files:**
- Modify: 필요한 테스트 파일만, Task 1–6의 실제 회귀 결과에 따라 최소 범위
- Modify: `README.md`의 로컬 검증 안내가 현재 명령과 다를 때만 수정
- Modify: `docs/superpowers/specs/2026-08-04-design-ux-renewal-design.md`의 구현 완료 체크가 필요할 때만 수정

**Interfaces:**
- Consumes 모든 Task 1–6의 공개 컴포넌트와 기존 도메인 함수.
- Produces 검증 완료된 `feat/design-ux-renewal -> dev` Draft PR.

- [ ] **Step 1: 주요 화면의 키보드·상태 회귀 테스트를 보강한다.**

```tsx
render(<BottomNavigation pathname="/my-wait/reserve" />);
expect(screen.getByRole("link", { name: "나의 웨이팅" })).toHaveAttribute("aria-current", "page");

render(<SearchResults keyword="없는검색어" />);
expect(screen.getByText("검색 결과가 없습니다.")).toBeInTheDocument();
expect(screen.getByRole("link", { name: "다시 검색하기" })).toHaveAttribute("href", "/search");
```

- [ ] **Step 2: 새 테스트가 구현 전 실패할 경우 원인을 하나씩 확인한다.**

Run: `npm test -- --runTestsByPath src/components/navigation/BottomNavigation.test.tsx src/components/discovery/SearchResults.test.tsx`

Expected: PASS after Tasks 1–6. If a failure occurs, isolate its component contract before editing production code.

- [ ] **Step 3: 전체 자동 검증을 실행한다.**

Run: `npm run lint && npm test && npm run build`

Expected: all commands exit 0.

- [ ] **Step 4: 360px, 390px, 640px에서 수동 점검한다.**

Open: `npm run dev`

Check: 홈, 검색, 검색 결과, 매장 상세, 로그인, 나의 웨이팅, 알림, 더보기에서 가로 넘침이 없고 하단 내비게이션·상세 CTA가 콘텐츠를 가리지 않는지 확인한다. 키보드로 링크/버튼/입력/탭/다이얼로그를 이동하고, 포커스 링·Escape 닫기·포커스 복귀·색 외 상태표시를 확인한다.

- [ ] **Step 5: 검증 결과를 Draft PR #7에 반영하고 커밋·푸시한다.**

```bash
git add README.md docs/superpowers/specs src
git commit -m "test: verify renewed user experience"
git push
```

PR 본문에 lint, test, build 결과와 수동 점검 폭을 추가한다. PR은 Draft 상태로 유지하고 병합하지 않는다.

## Self-Review

- 명세의 브랜드 토큰, 화면 UX, 접근성, 테스트, Draft PR 제약을 Task 1–7에 모두 매핑했다.
- 모든 새 컴포넌트 이름, 파일 경로, 공개 props, 테스트 명령, 커밋 메시지를 명시했다.
- 이 계획에는 미확정 구현 항목이나 외부 의존성 추가가 없으며, Kakao 지도 키 설정은 명시적으로 제외한다.
