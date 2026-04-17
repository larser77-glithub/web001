# HWAJONG.AI — Physical AI Developer Portfolio

> **"내 몸안의 혈관에 피가 아닌 생각이 흐르게 하자"**
> — Hwajong Lee, Physical AI Developer · CS Teacher

고등학교 정보 교사이자 피지컬 AI 개발자인 이화종의 인터랙티브 포트폴리오.
Three.js로 렌더링된 춤추는 **옵티머스X 휴머노이드**가 중앙을 지키며,
Day(Clean Tech) / Night(Cybernetic Circuit) 테마와 한국어/영어 동시 지원,
AI 영어일기 파이프라인을 제공합니다.

---

## 🚀 Completed Features

### 🎨 비주얼 & 인터랙션
- ✅ **Three.js 옵티머스X** — 마우스 커서를 시선/눈으로 실시간 추적하며 사인파 기반 댄스 애니메이션
- ✅ **LiDAR 스캔 라인** 네비게이션 호버 효과 (cubic-bezier로 자연스러운 광선 이동)
- ✅ **Day / Night 테마** 토글 (Clean Tech ↔ Cybernetic Circuit), 3D 모델 색상도 동기화
- ✅ **한국어 / 영어** 실시간 전환 (localStorage 보존)
- ✅ **Grid + Radial 글로우** 배경 레이어 (야간 테마에서 펄스 애니메이션)
- ✅ **부팅 스플래시** 화면 + 스크롤 리빌 + 네비 active 동기화

### 📑 콘텐츠 섹션
- ✅ **자기소개** — 3개 철학 기둥(Unlearning / First-Principles / RL Mindset) + 통계 4칸
- ✅ **자격증 & 프로젝트** — 카드 그리드, 연도/발행처/태그 메타데이터
- ✅ **저서 & 논문** — 연도 내림차순 타임라인 (BOOK / PAPER 구분 배지)
- ✅ **AI 영어일기** — 4단계 스테퍼 UI (입력 → 초안 → AI 교정 → 학습 포인트)
- ✅ **스마트 갤러리** — 이미지/YouTube 혼합, URL 기반 업로드 모킹
- ✅ **관심분야 마인드맵** — Three.js 기반 3D 노드/엣지 인터랙션, 마우스 호버 확대

### 🛠 시스템
- ✅ **Admin Inline Editor** — 편집 모드 진입 시 `[data-editable]` 요소 직접 수정 후 PUT API로 저장
- ✅ **외부 연동 스텁** — Google Drive / Firebase / Workers AI 연동 구조 (`/api/integrations/status`)
- ✅ **모바일 반응형** 네비 드롭다운 + 레이아웃

---

## 🌐 Functional Entry URIs

### Page
| Path | 설명 |
|------|------|
| `GET /` | SPA 메인 엔트리 (SSR 부트 스크린 → CSR 렌더링) |

### Content API
| Method | Path | 설명 |
|--------|------|------|
| `GET`  | `/api/content/:key` | 콘텐츠 조회 (`hero`, `about`) |
| `PUT`  | `/api/content/:key` | 콘텐츠 업데이트 (Admin Inline Editor에서 사용) |

### Portfolio API
| Method | Path | 설명 |
|--------|------|------|
| `GET`  | `/api/credentials` | 자격증·프로젝트 목록 (다국어) |
| `GET`  | `/api/publications`| 저서·논문 목록 |
| `GET`  | `/api/interests`   | 관심분야 마인드맵 구조 (root + branches + children) |

### AI Diary API
| Method | Path | Body | 설명 |
|--------|------|------|------|
| `POST` | `/api/diary/translate` | `{ korean: string }` | 한글 → 영어 초안 → AI 교정 → 학습 포인트 (문법/어휘) |

### Gallery API
| Method | Path | 설명 |
|--------|------|------|
| `GET`  | `/api/gallery` | 전체 갤러리 아이템 |
| `POST` | `/api/gallery/upload` | `{ type: 'image'\|'youtube', src, title_ko, title_en }` — 업로드(모킹) |

### System
| Method | Path | 설명 |
|--------|------|------|
| `GET`  | `/api/health` | 헬스체크 |
| `GET`  | `/api/integrations/status` | Google Drive / Firebase / Workers AI 연동 활성화 힌트 |

---

## 🧩 Data Architecture

### Data Models
- **Hero / About** — 언어별 문구 (`slogan_ko`, `slogan_en`, `title_ko`, `title_en` …)
- **Certification** — `{ id, name_ko, name_en, year, issuer, icon }`
- **Project** — `{ id, name_ko, name_en, year, tag, desc_ko, desc_en, icon }`
- **Book / Paper** — `{ id, year, title_ko, title_en, publisher | venue }`
- **Interest Node** — 2-레벨 트리(`root → branch → children`), 각 노드는 다국어 라벨
- **Gallery Item** — `{ id, type: 'image'|'youtube', title_ko, title_en, src }`
- **Diary Result** — `{ korean, draft, refined, learning: { grammar[], vocab[] } }`

### Storage (현재)
- **인메모리 모킹** — `src/routes/api.ts` 내 `contentStore` / `galleryItems`
- 세션 동안만 유지 (Worker 재시작 시 초기화)

### Storage (프로덕션 업그레이드 옵션)
- **Cloudflare D1** — `credentials`, `publications`, `diary_entries` 테이블 (관계형 데이터)
- **Cloudflare KV** — `hero`, `about` 편집 가능한 콘텐츠 (키-값)
- **Cloudflare R2** — 갤러리 이미지 업로드 버킷
- **Workers AI (`@cf/meta/llama-3-8b-instruct` 등)** — AI 영어일기 실제 LLM 호출로 교체

---

## 🧑‍💻 User Guide

1. **테마 전환** — 우측 상단 ☀️/🌙 아이콘 클릭 (Day ↔ Night)
2. **언어 전환** — 우측 상단 `KO`/`EN` 버튼 클릭
3. **편집 모드** — 우측 상단 ✏️ 아이콘 클릭 → 제목/슬로건/자기소개 문구 위에 호버하면 점선 → 클릭 후 직접 편집 → 포커스 해제 시 저장
4. **옵티머스X 인터랙션** — 마우스를 움직이면 로봇의 시선과 눈이 따라옵니다
5. **AI 영어일기**
   - `AI 영어일기` 섹션으로 이동
   - 한국어 일기 입력
   - `AI 변환 실행 →` 클릭
   - 4단계 스테퍼가 순차 활성화: 입력 → 영어 초안 → AI 교정 → 학습 포인트(문법/어휘)
6. **스마트 갤러리 업로드** — 이미지 URL 또는 YouTube `embed` URL 붙여넣기 → 제목 입력 → `갤러리에 추가`
7. **마인드맵** — `관심분야` 섹션에서 마우스를 움직여 3D 회전, 노드 위 호버 시 확대

---

## 🚧 Not Yet Implemented (추천 다음 단계)

- [ ] **실제 LLM 연동** — Cloudflare Workers AI 바인딩으로 `/api/diary/translate` 교체
- [ ] **D1 영속화** — 갤러리 / 콘텐츠 편집 내용을 D1 또는 KV에 저장
- [ ] **R2 파일 업로드** — 로컬 이미지 파일 직접 업로드 (현재는 URL 붙여넣기)
- [ ] **Google Drive OAuth** — 교실 활동 사진 자동 임포트
- [ ] **인증/권한** — Admin Editor에 간단한 PIN/비밀번호 게이트
- [ ] **GLTF 모델 로드** — 기하 도형 기반 옵티머스X를 실제 GLTF 메쉬로 교체
- [ ] **Tailwind PostCSS 빌드** — 현재 CDN 사용, 프로덕션 번들화 권장
- [ ] **OG 이미지 / SEO 메타** — Open Graph 태그 보강

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Backend | **Hono 4** on Cloudflare Pages Functions |
| Frontend | Vanilla ES modules (import maps) + **Three.js 0.160** |
| Styling | TailwindCSS (CDN) + custom CSS variables (Day/Night tokens) |
| Fonts | Noto Sans KR, JetBrains Mono, Orbitron |
| Icons | Font Awesome 6 |
| Build | Vite 6 + `@hono/vite-build/cloudflare-pages` |
| Runtime | Cloudflare Workers (edge) |
| Process Manager | PM2 (sandbox dev) |

---

## 🗂 Project Structure

```
webapp/
├── src/
│   ├── index.tsx          # Hono 앱 엔트리 + SSR 부트 스크린
│   ├── renderer.tsx       # JSX 렌더러 (HTML 셸 + importmap)
│   └── routes/
│       └── api.ts         # 모든 API 라우트 (content, diary, gallery, etc.)
├── public/
│   ├── static/
│   │   ├── app.js         # 메인 SPA 진입점 (렌더링 / 상태 / 이벤트)
│   │   ├── optimus.js     # Three.js 옵티머스X 모델
│   │   ├── mindmap.js     # Three.js 관심분야 마인드맵
│   │   ├── i18n.js        # 한/영 문자열 + store
│   │   ├── style.css      # Day/Night 토큰 + 모든 섹션 스타일
│   │   └── favicon.svg
├── dist/                  # 빌드 산출물 (_worker.js + static)
├── ecosystem.config.cjs   # PM2 설정
├── wrangler.jsonc         # Cloudflare Pages 설정
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## 🚀 Deployment

- **Platform**: Cloudflare Pages
- **Status**: ✅ Development (sandbox, PM2로 구동)
- **Production URL**: 배포 후 업데이트 예정 (`<project>.pages.dev`)
- **Last Updated**: 2026-04-17

### Local Development (sandbox)
```bash
cd /home/user/webapp
npm run build
fuser -k 3000/tcp 2>/dev/null || true
pm2 start ecosystem.config.cjs
curl http://localhost:3000
```

### Production Deploy (나중에 실행)
```bash
# 1. API 키 설정 (한번만)
# → Deploy 탭에서 Cloudflare API key 설정 후

# 2. 빌드 + 배포
npm run build
npx wrangler pages deploy dist --project-name webapp
```

---

## 🧠 Design Philosophy

이 포트폴리오는 단순한 소개 페이지가 아니라, **이화종 교사의 철학을 UI로 구현한 인터랙티브 매니페스토**입니다.

- **언러닝(Unlearning)** → 정적인 그리드 대신 유동적인 3D / 마우스 추적
- **제1원칙 사고** → 장식을 제거하고 `정보 전달`과 `경험 제공`이라는 본질에 집중
- **강화학습 마인드** → 사용자의 움직임(환경)과 UI의 반응(에이전트의 보상)을 유기적으로 연결
- **"생각이 흐르게"** → 그라데이션 흐름, LiDAR 스캔, 순환하는 파티클로 "흐름"을 시각화
