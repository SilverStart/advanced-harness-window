---
name: add-interview-session
description: 모의면접 마크다운 파일을 프론트엔드 인터뷰 데이터(JSON)로 변환하고 등록한다. questions/*.md 파일명을 받아 JSON 생성, meta JSON 생성, index.ts/meta.ts 업데이트까지 자동 처리.
---

# 모의면접 데이터 추가 스킬

## 사용 시점

사용자가 `questions/` 폴더의 모의면접 마크다운 파일을 포트폴리오 인터뷰 데이터로 추가하려 할 때 사용한다.

예시 트리거:
- "question5.md 추가해줘"
- "새 모의면접 파일 등록"
- "면접 데이터 추가"

---

## 전체 작업 순서

### 1. 입력 파일 읽기

`questions/{파일명}.md` 를 읽어 다음 구조를 파악한다:
- 최상단 `# 모의 면접 — 카테고리 N: {카테고리명}` 헤더
- 각 `## Q{n}. {제목}` 섹션 (면접관 질문 / 나의 답변 / 피드백+모범답안)
- 마지막 `## 카테고리 N 총평` 섹션 (없을 수도 있음)

### 2. JSON ID 및 파일명 결정

기존 파일명 패턴: `{topic-slug}-2026-{MM}.json`

| questions 파일 | JSON id |
|---|---|
| question.md | unity-optimization-2026-04 |
| question2.md | csharp-advanced-2026-04 |
| question3.md | unity-rendering-2026-04 |
| question4.md | unity-system-2026-04 |

새 파일은 카테고리명에서 topic slug를 만들고 날짜는 오늘 날짜(YYYY-MM)로 설정한다.

### 3. messages 배열 변환 규칙

각 Q마다 3개 메시지 생성:

```
[interviewer] "## Q{n}. {제목}\n\n{면접관 질문}"
[interviewee] "{나의 답변}"
[interviewer] "**잘한 점**: ...\n\n**아쉬운 점**: ...\n\n**모범 답안**: ..."
```

원본 마크다운에 `## 카테고리 N 총평` 섹션이 **있는 경우에만** 마지막에 1개 추가:
```
[interviewer] "## 카테고리 N 총평\n\n- **강점**: ...\n- **보완점**: ..."
```

- 총평 있음: messageCount = Q개수 × 3 + 1
- 총평 없음: messageCount = Q개수 × 3

**총평이 없을 때 절대 합성하지 않는다.** 원본에 없는 내용을 만들어 넣으면 데이터 무결성이 깨진다.

피드백 메시지 변환 시:
- `**잘한 점**` → 유지
- `**혼동/아쉬운 점**` → `**아쉬운 점**` 으로 변경 (기존 JSON 패턴 통일)
- `**면접관 (모범 답안)**` → `**모범 답안**` 으로 변경
- 불릿 리스트(`-`)는 그대로 유지

### 4. 생성할 파일

**`frontend/src/data/interviews/{id}.json`**
```json
{
  "id": "{id}",
  "title": "{카테고리명} 면접",
  "date": "YYYY-MM-DD",
  "aiModel": "claude",
  "topic": "{토픽}",
  "difficulty": "mid",
  "messageCount": N,
  "tags": [...],
  "messages": [...]
}
```

**`frontend/src/data/interviews/{id}.meta.json`**
```json
{
  "id": "{id}",
  "title": "{카테고리명} 면접",
  "aiModel": "claude",
  "topic": "{토픽}",
  "difficulty": "mid",
  "date": "YYYY-MM-DD",
  "tags": [...],
  "messageCount": N
}
```

### 5. 업데이트할 파일

**`frontend/src/data/interviews/index.ts`**
- import 추가: `import {camelId}Json from './{id}.json';`
- `interviews` 배열에 `toSession({camelId}Json as Record<string, unknown>)` 추가

**`frontend/src/data/interviews/meta.ts`**
- import 추가: `import {camelId}Meta from './{id}.meta.json';`
- `interviewMetas` 배열에 `{camelId}Meta as InterviewMeta` 추가

### 6. tags 생성 기준

md 파일의 주요 기술 용어에서 추출. 항상 `"Unity"`, `"C#"` 포함.

### 7. 검증

모든 파일 생성/수정 후 TypeScript 타입 체크:
```bash
cd D:/workspace/advanced-harness-window/frontend && npx tsc --noEmit
```

오류 없으면 완료 보고.
