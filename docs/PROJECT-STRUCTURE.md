# 프로젝트 구조 문서

> **Advanced Harness** — FastAPI + Next.js 15 모노레포 with Claude Code 자동화 시스템

---

## 목차

1. [전체 구조](#전체-구조)
2. [백엔드 (FastAPI)](#백엔드-fastapi)
3. [프론트엔드 (Next.js 15)](#프론트엔드-nextjs-15)
4. [모의면접 포트폴리오](#모의면접-포트폴리오)
5. [Claude Code 자동화 시스템](#claude-code-자동화-시스템)
6. [주요 의존성](#주요-의존성)
7. [환경 설정](#환경-설정)

---

## 전체 구조

```
advanced-harness-window/
├── backend/                    # Python FastAPI 백엔드
├── frontend/                   # Next.js 15 프론트엔드
├── docs/                       # 프로젝트 문서
├── .claude/                    # Claude Code 자동화 설정
├── CLAUDE.md                   # Claude Code 프로젝트 지시사항
└── advanced-harness.code-workspace
```

---

## 백엔드 (FastAPI)

### 기술 스택

| 항목 | 내용 |
|------|------|
| 언어 | Python 3.12.3 (exact) |
| 프레임워크 | FastAPI 0.116.1 |
| ORM | SQLModel 0.0.25 + SQLAlchemy 2.0 |
| DB | PostgreSQL (asyncpg 드라이버) |
| 인증 | PyJWT (HS256), bcrypt |
| AI | Anthropic SDK, OpenAI, Pydantic AI, Google Genai |
| 클라우드 | AWS (boto3), Firebase Admin |
| 패키지 관리 | uv |

### 디렉토리 구조

```
backend/
├── backend/                    # 메인 패키지
│   ├── main.py                 # FastAPI 앱 팩토리 (create_application)
│   ├── alembic.ini             # DB 마이그레이션 설정
│   ├── api/
│   │   └── v1/
│   │       └── routers/        # API 엔드포인트
│   │           ├── auth.py     # 인증 라우터 (POST /api/v1/auth/*)
│   │           └── user.py     # 유저 라우터 (GET/PUT /api/v1/users/*)
│   ├── core/
│   │   └── config.py           # Pydantic BaseSettings (환경 변수 관리)
│   ├── db/
│   │   └── orm.py              # DB 연결 풀 + 세션 팩토리 (읽기/쓰기 분리)
│   ├── domain/                 # 도메인 레이어 (DDD)
│   │   ├── shared/             # 공통 유틸리티
│   │   │   ├── base_repository.py      # 레포지토리 추상 기본 클래스
│   │   │   ├── query_helpers.py        # SQL 쿼리 유틸
│   │   │   └── raw_query_repository.py # Raw 쿼리 실행
│   │   └── user/               # 유저 도메인
│   │       ├── model.py        # SQLModel 유저 모델
│   │       ├── repository.py   # 유저 데이터 접근 레이어
│   │       ├── service.py      # 유저 비즈니스 로직
│   │       ├── auth_service.py # 인증 서비스 (JWT 발급/검증)
│   │       └── enums.py        # 유저 관련 열거형
│   ├── dtos/                   # 요청/응답 DTO (Pydantic 모델)
│   │   ├── auth.py             # 인증 DTO
│   │   └── user.py             # 유저 DTO
│   ├── error/                  # 커스텀 에러 정의
│   ├── middleware/
│   │   └── error_handler.py    # 전역 예외 처리 미들웨어
│   ├── scripts/
│   │   └── verify_trigram_support.py   # DB trigram 확장 검증
│   └── utils/
│       ├── logger.py           # 로깅 유틸리티
│       └── password.py         # 비밀번호 해싱 (bcrypt)
├── scripts/
│   ├── entrypoint.sh           # Docker 컨테이너 진입점
│   ├── init_test_db.py         # 테스트 DB 초기화
│   ├── reset_test_db.py        # 테스트 DB 리셋
│   └── debug_sql.sh            # SQL 디버깅 스크립트
├── pyproject.toml              # 의존성 및 프로젝트 설정
├── docker-compose.yaml         # 로컬 Docker 환경
├── Dockerfile                  # 프로덕션 Docker 이미지
└── pytest.ini                  # pytest 설정
```

### 아키텍처 패턴

#### 계층 구조 (Layered Architecture)

```
HTTP 요청
    ↓
Router (api/v1/routers/)     ← 라우팅, 요청/응답 직렬화
    ↓
Service (domain/*/service.py) ← 비즈니스 로직
    ↓
Repository (domain/*/repository.py) ← 데이터 접근
    ↓
Database (PostgreSQL)
```

#### 읽기/쓰기 DB 분리

```python
# 읽기 전용 엔드포인트
session: AsyncSession = Depends(get_read_session_dependency)

# 쓰기 엔드포인트
session: AsyncSession = Depends(get_write_session_dependency)
```

#### 애플리케이션 진입점 (`main.py`)

- `create_application()` 팩토리 함수로 FastAPI 인스턴스 생성
- Lifespan 관리: 프로덕션에서 Mock Auth 활성화 차단
- 개발 환경에서만 `/docs`, `/redoc` 노출
- CORS 미들웨어 설정
- `uvicorn backend.main:app --reload --port 28080` 으로 실행

---

## 프론트엔드 (Next.js 15)

### 기술 스택

| 항목 | 내용 |
|------|------|
| 프레임워크 | Next.js 15.1 (App Router, Turbopack) |
| UI 라이브러리 | React 19 |
| 언어 | TypeScript 5.7 |
| 스타일링 | Tailwind CSS 4 |
| UI 컴포넌트 | Radix UI (shadcn/ui 기반) |
| 인증 | Firebase 11, JWT |
| 차트 | Recharts 3 |
| E2E 테스트 | Playwright |
| 패키지 관리 | pnpm |

### 디렉토리 구조

```
frontend/
├── src/
│   ├── middleware.ts            # Next.js 미들웨어 (인증 라우트 보호)
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # 루트 레이아웃 (Pretendard 폰트, AuthProvider)
│   │   ├── page.tsx            # 홈 페이지 (/)
│   │   ├── error.tsx           # 전역 에러 경계
│   │   ├── loading.tsx         # 전역 로딩 UI
│   │   ├── globals.css         # 전역 스타일 (Tailwind + chat-prose/chat-surface)
│   │   ├── about/
│   │   │   └── page.tsx        # 포트폴리오 소개 (/about)
│   │   ├── interviews/
│   │   │   ├── page.tsx        # 면접 세션 목록 (/interviews)
│   │   │   └── [id]/
│   │   │       └── page.tsx    # 면접 상세(채팅) 뷰 (/interviews/[id]) — SSG
│   │   ├── login/
│   │   │   └── page.tsx        # 로그인 페이지 (/login)
│   │   └── api/
│   │       ├── auth/session/route.ts  # 세션 API (/api/auth/session)
│   │       └── og/route.tsx    # OG 이미지 생성 (/api/og) — Edge Runtime
│   ├── components/
│   │   ├── layout/             # 레이아웃 컴포넌트
│   │   │   ├── Navbar.tsx      # 네비게이션 바
│   │   │   └── Footer.tsx      # 푸터
│   │   ├── chat/               # 채팅 UI 컴포넌트
│   │   │   ├── ChatBubble.tsx  # 메시지 버블 (Server Component, react-markdown)
│   │   │   ├── ChatContainer.tsx # 메시지 목록 컨테이너 (Server Component)
│   │   │   ├── ChatHeader.tsx  # 세션 헤더 (Server Component)
│   │   │   ├── CodeBlock.tsx   # 코드 블록 (async Server Component, Shiki)
│   │   │   └── MessageReveal.tsx # 입장 애니메이션 (Client Component, motion)
│   │   ├── portfolio/
│   │   │   └── InterviewCard.tsx  # 세션 목록 카드 (Server Component)
│   │   └── ui/                 # 재사용 UI 컴포넌트 (Radix UI 기반)
│   │       └── ...
│   ├── data/
│   │   └── interviews/
│   │       ├── index.ts        # 세션 배열 + 런타임 타입 검증 + getInterviewStats
│   │       ├── meta.ts         # OG 라우트 전용 경량 메타 (Edge 런타임 메모리 절감)
│   │       ├── unity-optimization-2026-04.json  # 최적화 세션 데이터
│   │       └── unity-physics-2024-03.json       # 물리 세션 데이터
│   ├── const/
│   │   └── interview.ts        # AI_MODEL_STYLE, DIFFICULTY_STYLE/LABEL (단일 진실 소스)
│   ├── types/
│   │   ├── interview.ts        # InterviewSession, Message, CodeBlock 타입
│   │   └── index.ts            # 앱 공통 타입
│   ├── lib/
│   │   ├── shiki.ts            # Shiki 싱글톤 (github-dark, 에러 복구)
│   │   ├── api.ts              # 백엔드 API 클라이언트
│   │   └── utils.ts            # cn 등 유틸리티
│   ├── providers/
│   │   └── AuthProvider.tsx    # 인증 컨텍스트 프로바이더
│   └── fonts/
│       └── PretendardVariable.woff2  # 한국어 가변 폰트
├── next.config.ts              # Next.js 설정 (Turbopack, 이미지 도메인)
├── tailwind.config.ts          # Tailwind CSS 4 설정
├── tsconfig.json               # TypeScript 설정
└── package.json
```

### 주요 설계 결정

| 항목 | 결정 |
|------|------|
| 폰트 | Pretendard Variable (한국어 최적화, woff2) |
| 테마 컬러 | `#4A6CF7` (블루) |
| 컴포넌트 | Server Component 기본, 필요 시 `"use client"` |
| API 통신 | `src/lib/api.ts` 중앙화 |
| 인증 상태 | `AuthProvider` Context로 전역 관리 |

---

## 모의면접 포트폴리오

Claude / Gemini와 진행한 Unity 개발자 모의면접 대화를 채팅 UI로 기록한 포트폴리오 섹션입니다.
빌드 타임에 정적으로 생성(SSG)되므로 서버 없이 배포 가능합니다.

### 라우팅 구조

| 경로 | 렌더링 | 설명 |
|------|--------|------|
| `/about` | SSG | 포트폴리오 소개 (통계, 진행 방식, 태그 클라우드) |
| `/interviews` | SSG | 면접 세션 카드 목록 |
| `/interviews/[id]` | SSG | 면접 채팅 뷰 (generateStaticParams) |
| `/api/og` | Edge | 동적 OG 이미지 생성 |
| `/sitemap.xml` | SSG | SEO 사이트맵 |
| `/robots.txt` | SSG | 크롤러 지시 |

### 데이터 파이프라인

```
원본 대화 텍스트 (.md / 직접 입력)
    ↓
chat-data-parser 에이전트 (Claude Code)
    ↓
src/data/interviews/*.json   ← 빌드 타임 정적 데이터
    ↓
data/interviews/index.ts     ← toSession() 런타임 타입 검증
    ↓
generateStaticParams()       ← 빌드 타임에 모든 [id] 사전 생성
    ↓
/interviews/[id] 페이지 (HTML)
```

### 컴포넌트 아키텍처

```
interviews/[id]/page.tsx  (Server Component)
├── InterviewJsonLd        — JSON-LD Article 스키마 (SEO)
├── ChatHeader             — 세션 메타 헤더 (Server Component)
└── ChatContainer          — 메시지 목록 (Server Component)
    └── MessageReveal      — 애니메이션 래퍼 (Client Component, motion)
        └── ChatBubble[]   — 각 메시지 버블 (Server Component)
            ├── ReactMarkdown + rehype-sanitize  — 면접관 메시지
            └── CodeBlock  — 코드 블록 (async Server Component, Shiki)
```

### 주요 기술 결정

| 결정 | 이유 |
|------|------|
| Shiki (Server Component) | 클라이언트 JS 번들 0바이트, github-dark 테마 |
| `meta.ts` 분리 | OG Edge 라우트가 전체 messages 배열 로드 방지 (1MB 제한) |
| `toSession()` 런타임 검증 | JSON import 타입 확장(`string`)으로 satisfies 불가 — 명시적 enum 검증 |
| `AI_MODEL_STYLE` 단일 상수 | ChatBubble/ChatHeader/InterviewCard 3곳에서 중복 제거 |
| `MessageReveal` Client 분리 | motion은 클라이언트 전용 — Server Component 경계 보호 |

### 새 면접 세션 추가 방법

1. 원본 대화 텍스트 준비 (`.md` 또는 텍스트 파일)
2. `chat-data-parser` 에이전트 실행: `@.claude/agents/chat-data-parser.md 이 파일을 파싱해줘`
3. 생성된 JSON을 `src/data/interviews/` 에 저장
4. `src/data/interviews/index.ts` 에 import 추가
5. `npm run build` 로 빌드 확인

---

## Claude Code 자동화 시스템

### 전체 구조

```
.claude/
├── settings.json               # Claude Code 전역 설정
├── agents/                     # 12개 전문 에이전트
├── commands/                   # 3개 슬래시 커맨드
├── hooks/                      # 자동 실행 훅 스크립트
└── skills/                     # 15개 자동 트리거 스킬
    └── skill-rules.json        # 스킬 트리거 규칙 정의
```

### 에이전트 (12개)

| 에이전트 | 역할 |
|----------|------|
| `auth-route-debugger` | 인증 이슈(401/403, JWT, 쿠키) 디버깅 |
| `auth-route-tester` | 인증된 API 라우트 자동 테스트 |
| `auto-error-resolver` | TypeScript 컴파일 에러 자동 수정 |
| `code-architecture-reviewer` | 코드 품질 및 아키텍처 리뷰 |
| `code-refactor-master` | 종합 리팩토링 실행 |
| `documentation-architect` | 개발 문서/API 문서 생성 |
| `frontend-error-fixer` | 빌드/런타임 프론트엔드 에러 수정 |
| `plan-reviewer` | 구현 전 개발 계획 리뷰 |
| `planner` | `dev/active/`에 구조화된 개발 계획 생성 |
| `refactor-planner` | 단계별 리팩토링 전략 수립 |
| `web-research-specialist` | GitHub/Reddit/SO 기술 이슈 리서치 |
| `threads-aggro-writer` | 개발자 바이럴 SNS 글 작성 |

### 커맨드 (3개)

| 커맨드 | 역할 |
|--------|------|
| `/dev-docs` | `dev/active/`에 plan/context/tasks 구조 생성 |
| `/dev-docs-update` | 컨텍스트 컴팩션 전 개발 문서 업데이트 |
| `/route-research-for-testing` | 편집된 라우트 감지 후 자동 스모크 테스트 |

### 훅 (Hooks)

| 파일 | 트리거 | 역할 |
|------|--------|------|
| `tsc-check.sh` | PostToolUse | TypeScript 컴파일 검사 |
| `stop-build-check-enhanced.sh` | Stop | 빌드 상태 검증 |
| `trigger-build-resolver.sh` | PreToolUse | 빌드 오류 자동 해결 |
| `error-handling-reminder.sh` | PreToolUse | 에러 처리 패턴 리마인더 |
| `skill-activation-prompt.sh` | UserPromptSubmit | 스킬 자동 활성화 |
| `post-tool-use-tracker.sh` | PostToolUse | 도구 사용 추적 |

### 스킬 (15개)

| 분류 | 스킬 |
|------|------|
| **백엔드** | `fastapi-backend-guidelines`, `error-tracking`, `pytest-backend-testing` |
| **프론트엔드** | `nextjs-frontend-guidelines`, `vercel-react-best-practices`, `frontend-design`, `web-design-guidelines` |
| **문서** | `docx`, `pdf`, `pptx` |
| **디자인** | `brand-guidelines`, `ppt-brand-guidelines` |
| **시각화** | `mermaid` |
| **메타** | `skill-developer` |

---

## 주요 의존성

### 백엔드 (pyproject.toml)

```
핵심:      fastapi, sqlmodel, sqlalchemy, asyncpg
인증:      pyjwt, bcrypt
AI:        anthropic, openai, pydantic-ai, google-genai
클라우드:  boto3, firebase-admin
유틸:      pydantic-settings, sse-starlette, pillow
```

### 프론트엔드 (package.json)

```
프레임워크: next 15.1, react 19
UI:        @radix-ui/*, tailwindcss 4
인증:      firebase 11
차트:      recharts 3
테스트:    @playwright/test
```

---

## 환경 설정

### 백엔드 `.env`

```env
# 환경
ENVIRONMENT=development

# 쓰기 DB (PostgreSQL)
WRITE_DB_USER=...
WRITE_DB_PASSWORD=...
WRITE_DB_HOST=...
WRITE_DB_PORT=5432
WRITE_DB_NAME=...

# 읽기 DB (PostgreSQL)
READ_DB_USER=...
READ_DB_PASSWORD=...
READ_DB_HOST=...
READ_DB_PORT=5432
READ_DB_NAME=...

# JWT
JWT_SECRET_KEY=...
JWT_ALGORITHM=HS256

# 개발용 Mock 인증 (프로덕션 절대 금지)
MOCK_AUTH_ENABLED=false
```

### 프론트엔드 `.env`

```env
# 백엔드 API
NEXT_PUBLIC_API_URL=http://localhost:28080

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...

# AWS S3
AWS_REGION=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET_NAME=...

# Kakao OAuth
NEXT_PUBLIC_KAKAO_CLIENT_ID=...
```

### 실행 명령어

```bash
# 백엔드
cd backend
uv venv && source .venv/bin/activate
uv pip install -e .[dev]
uvicorn backend.main:app --reload --port 28080

# 프론트엔드
cd frontend
pnpm install
pnpm dev   # http://localhost:3000
```

---

## 배포

| 항목 | 내용 |
|------|------|
| 백엔드 CI/CD | GitHub Actions → AWS ECR → ECS 자동 배포 |
| 트리거 | `main` 브랜치 push |
| Docker 이미지 | `206404754787.dkr.ecr.ap-northeast-2.amazonaws.com/qwarty-backend:latest` |
| ECS 클러스터 | `qwarty-backend-cluster` |
| ECS 서비스 | `prod-apne2-qwarty-backend-svc` |
