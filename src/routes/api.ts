import { Hono } from 'hono'

export const apiRoutes = new Hono()

/* ============================================================
 * 1. AI 영어일기 API
 *    한국어 → 영어 초안 → AI 교정 → 학습 포인트
 *    (실제 LLM 연동 전 단계: 규칙 기반 모킹 엔진)
 *    프로덕션에서는 OpenAI/Gemini/Workers AI 바인딩으로 교체
 * ============================================================ */

// 한국어 키워드 → 영어 매핑 (데모용 초안 생성기)
const koToEnDictionary: Record<string, string> = {
  '오늘': 'Today',
  '나는': 'I',
  '학교': 'school',
  '학생': 'student',
  '가르쳤다': 'taught',
  '배웠다': 'learned',
  '연구': 'research',
  '로봇': 'robot',
  '로보틱스': 'robotics',
  '강화학습': 'reinforcement learning',
  '인공지능': 'artificial intelligence',
  'AI': 'AI',
  '옵티머스': 'Optimus',
  '프로젝트': 'project',
  '개발': 'development',
  '코드': 'code',
  '수업': 'class',
  '생각': 'thought',
  '흐른다': 'flows',
  '혈관': 'blood vessels',
  '행복했다': 'was happy',
  '피곤했다': 'was tired',
  '재미있었다': 'was fun',
  '기뻤다': 'was delighted'
}

function naiveDraftTranslate(ko: string): string {
  // 매우 단순한 초안 생성 (실제 번역이 아닌 학습용 초안 시뮬레이션)
  let out = ko
  for (const [k, v] of Object.entries(koToEnDictionary)) {
    out = out.replaceAll(k, ` ${v} `)
  }
  // 남은 한글 제거 + 공백 정리
  out = out.replace(/[가-힣]+/g, '').replace(/\s+/g, ' ').trim()
  if (!out) out = 'Today I worked on my AI project.'
  // 간단한 문장 부호 정리
  if (!/[.!?]$/.test(out)) out += '.'
  return out[0].toUpperCase() + out.slice(1)
}

function refineEnglish(draft: string, ko: string): string {
  // 시뮬레이션: 드래프트를 자연스러운 문장으로 재구성
  const hasSchool = ko.includes('학교') || ko.includes('학생') || ko.includes('수업')
  const hasAI = ko.includes('AI') || ko.includes('인공지능') || ko.includes('강화학습') || ko.includes('로봇')
  const hasFeeling = /행복|기쁘|피곤|슬프|재미|뿌듯/.test(ko)

  const parts: string[] = []
  parts.push('Today,')
  if (hasSchool) parts.push('I spent time at school teaching my students')
  if (hasAI) parts.push((hasSchool ? 'and' : 'I') + ' explored ideas in AI and reinforcement learning')
  if (!hasSchool && !hasAI) parts.push('I reflected on my journey as a Physical AI developer')
  if (hasFeeling) parts.push('- it was a genuinely rewarding experience')
  const result = parts.join(' ').replace(/\s+/g, ' ').replace(/\s-/, ' —') + '.'
  return result.charAt(0).toUpperCase() + result.slice(1)
}

function generateLearningPoints(ko: string, refined: string) {
  const grammar: Array<{ point: string; example: string }> = []
  const vocab: Array<{ word: string; meaning: string; example: string }> = []

  // Grammar 포인트
  if (/오늘/.test(ko)) {
    grammar.push({
      point: 'Today + 과거시제 패턴',
      example: "Today, I worked on... (오늘 ~했다)"
    })
  }
  if (/AI|인공지능|강화학습/.test(ko)) {
    grammar.push({
      point: '추상 명사 사용시 관사 생략',
      example: 'I study AI. (관사 없음) / I study the AI system. (특정)'
    })
  }
  grammar.push({
    point: '시제 일치 (past simple)',
    example: 'I explored, I taught, I learned — 일관된 과거형 유지'
  })

  // Vocabulary
  if (/로봇|로보틱스/.test(ko)) {
    vocab.push({
      word: 'reinforcement learning',
      meaning: '강화학습 (보상 기반 학습 기법)',
      example: 'Reinforcement learning teaches agents through rewards.'
    })
  }
  if (/생각|아이디어/.test(ko)) {
    vocab.push({
      word: 'reflect on',
      meaning: '~에 대해 성찰하다',
      example: 'I reflected on my teaching methods.'
    })
  }
  vocab.push({
    word: 'Physical AI',
    meaning: '현실 세계에서 물리적으로 작동하는 AI (로봇 등)',
    example: 'Physical AI bridges the digital and real world.'
  })
  vocab.push({
    word: 'rewarding',
    meaning: '보람찬, 가치 있는',
    example: 'Teaching is a rewarding profession.'
  })

  return { grammar, vocab }
}

apiRoutes.post('/diary/translate', async (c) => {
  try {
    const body = await c.req.json<{ korean: string }>()
    const ko = (body.korean || '').trim()
    if (!ko) return c.json({ error: '한국어 문장을 입력해주세요.' }, 400)

    // 1단계: 한글 → 영어 초안
    const draft = naiveDraftTranslate(ko)
    // 2단계: AI 교정 (문법/자연스러움)
    const refined = refineEnglish(draft, ko)
    // 3단계: 학습 포인트
    const learning = generateLearningPoints(ko, refined)

    return c.json({
      korean: ko,
      draft,
      refined,
      learning,
      meta: {
        engine: 'mock-rule-engine-v1',
        note: '프로덕션: Workers AI 또는 OpenAI API로 교체 가능'
      }
    })
  } catch (e: any) {
    return c.json({ error: e?.message || 'server error' }, 500)
  }
})

/* ============================================================
 * 2. 콘텐츠 API (자기소개, 자격증, 저서, 관심분야)
 *    - Admin Inline Editor가 PUT으로 업데이트 가능
 *    - 현재: 인메모리 모킹 / 프로덕션: D1/KV로 교체
 * ============================================================ */

const contentStore: Record<string, any> = {
  hero: {
    slogan_ko: '내 몸안의 혈관에 피가 아닌 생각이 흐르게 하자',
    slogan_en: 'Let thoughts, not blood, flow through my veins',
    title_ko: '피지컬 AI 개발자 이화종',
    title_en: 'Physical AI Developer · Hwajong Lee',
    tagline_ko: '교사 · 연구자 · 개발자 — 생각을 흐르게 하는 사람',
    tagline_en: 'Teacher · Researcher · Developer — a person who makes thoughts flow'
  },
  about: {
    ko: '고등학교 정보 교사이자 피지컬 AI 개발자입니다. "언러닝(Unlearning)"과 "제1원칙 사고"를 기반으로, 강화학습과 로보틱스를 교실에서 현장으로 옮기는 실천적 연구를 수행합니다.',
    en: 'I am a high school computer science teacher and a Physical AI developer. Grounded in "Unlearning" and "First-Principles Thinking," I bring reinforcement learning and robotics from the classroom to the real world.'
  }
}

apiRoutes.get('/content/:key', (c) => {
  const key = c.req.param('key')
  const data = contentStore[key]
  if (!data) return c.json({ error: 'not found' }, 404)
  return c.json(data)
})

apiRoutes.put('/content/:key', async (c) => {
  const key = c.req.param('key')
  const body = await c.req.json()
  contentStore[key] = { ...(contentStore[key] || {}), ...body }
  return c.json({ ok: true, data: contentStore[key] })
})

/* ============================================================
 * 3. 자격증 & 프로젝트 & 저서 (정적 데이터)
 * ============================================================ */

apiRoutes.get('/credentials', (c) => {
  return c.json({
    certifications: [
      { id: 'c1', name_ko: '정보 중등교사 자격증 (2급)', name_en: 'Secondary CS Teacher License', year: 2012, issuer: '대한민국 교육부', icon: 'fa-graduation-cap' },
      { id: 'c2', name_ko: 'Google for Education 공인 트레이너', name_en: 'Google Certified Trainer', year: 2021, issuer: 'Google', icon: 'fa-google' },
      { id: 'c3', name_ko: 'AI 융합교육 전문가', name_en: 'AI Convergence Education Specialist', year: 2022, issuer: 'KERIS', icon: 'fa-brain' },
      { id: 'c4', name_ko: '강화학습 (Deep RL) Specialization', name_en: 'Deep RL Specialization', year: 2023, issuer: 'Coursera / U. Alberta', icon: 'fa-robot' },
      { id: 'c5', name_ko: 'NVIDIA DLI - Jetson 로보틱스', name_en: 'NVIDIA DLI Jetson Robotics', year: 2024, issuer: 'NVIDIA', icon: 'fa-microchip' }
    ],
    projects: [
      { id: 'p1', name_ko: '옵티머스X 교실 데모', name_en: 'OptimusX Classroom Demo', year: 2024, tag: 'Robotics', desc_ko: '휴머노이드 로봇 시뮬레이션을 활용한 학생 참여형 AI 수업 설계', desc_en: 'Student-engaged AI lesson design using humanoid robot simulation', icon: 'fa-robot' },
      { id: 'p2', name_ko: '강화학습 기반 수업 난이도 최적화', name_en: 'RL-based Lesson Difficulty Optimizer', year: 2024, tag: 'RL + EdTech', desc_ko: '학생 피드백을 보상 신호로 사용하여 수업 난이도를 동적으로 조절', desc_en: 'Uses student feedback as reward signal to dynamically adjust lesson difficulty', icon: 'fa-chart-line' },
      { id: 'p3', name_ko: 'AI 영어일기 플랫폼', name_en: 'AI English Diary Platform', year: 2025, tag: 'LLM + Edu', desc_ko: '한글 일기를 영어 학습 자원으로 변환하는 3단계 파이프라인', desc_en: '3-stage pipeline that converts Korean diary into English learning resources', icon: 'fa-book' },
      { id: 'p4', name_ko: '피지컬 AI 랩 (고등학교)', name_en: 'Physical AI Lab at High School', year: 2025, tag: 'Community', desc_ko: '학생이 직접 로봇에 강화학습 에이전트를 탑재하는 동아리 운영', desc_en: 'A club where students deploy RL agents onto real robots', icon: 'fa-flask' }
    ]
  })
})

apiRoutes.get('/publications', (c) => {
  return c.json({
    books: [
      { id: 'b1', year: 2023, title_ko: '생각이 흐르는 교실: AI 시대의 교사 철학', title_en: 'A Classroom Where Thoughts Flow', publisher: '교육과학사', icon: 'fa-book-open' },
      { id: 'b2', year: 2024, title_ko: '손에 잡히는 강화학습 (중등 교육용)', title_en: 'Reinforcement Learning You Can Touch', publisher: '정보교육사', icon: 'fa-book' }
    ],
    papers: [
      { id: 'pa1', year: 2022, title_ko: '고교 정보 교과에서의 AI 실습 사례 연구', title_en: 'A Case Study of AI Practice in High School CS', venue: '정보교육학회 논문지' },
      { id: 'pa2', year: 2023, title_ko: '강화학습 기반 학습자 맞춤형 커리큘럼 설계', title_en: 'RL-based Personalized Curriculum Design', venue: '한국컴퓨터교육학회' },
      { id: 'pa3', year: 2024, title_ko: '피지컬 AI 교육의 제1원칙적 접근', title_en: 'A First-Principles Approach to Physical AI Education', venue: 'KERIS Educational Technology Review' },
      { id: 'pa4', year: 2025, title_ko: '언러닝(Unlearning) 기반 교사 전문성 개발', title_en: 'Teacher Expertise Development via Unlearning', venue: '교원교육학회지' }
    ]
  })
})

apiRoutes.get('/interests', (c) => {
  return c.json({
    root: { label_ko: '피지컬 AI', label_en: 'Physical AI' },
    branches: [
      {
        id: 'rl',
        label_ko: '강화학습',
        label_en: 'Reinforcement Learning',
        children: [
          { label_ko: 'Policy Gradient', label_en: 'Policy Gradient' },
          { label_ko: 'PPO / SAC', label_en: 'PPO / SAC' },
          { label_ko: '보상 설계', label_en: 'Reward Shaping' }
        ]
      },
      {
        id: 'robo',
        label_ko: '로보틱스',
        label_en: 'Robotics',
        children: [
          { label_ko: '휴머노이드', label_en: 'Humanoid' },
          { label_ko: 'Sim2Real', label_en: 'Sim2Real' },
          { label_ko: 'LiDAR / 인지', label_en: 'LiDAR / Perception' }
        ]
      },
      {
        id: 'edu',
        label_ko: 'AI 교육',
        label_en: 'AI Education',
        children: [
          { label_ko: '언러닝', label_en: 'Unlearning' },
          { label_ko: '제1원칙 사고', label_en: 'First-Principles' },
          { label_ko: '교실 실습', label_en: 'Classroom Practice' }
        ]
      },
      {
        id: 'phi',
        label_ko: '철학',
        label_en: 'Philosophy',
        children: [
          { label_ko: '생각의 흐름', label_en: 'Flow of Thoughts' },
          { label_ko: '보상과 의미', label_en: 'Reward & Meaning' }
        ]
      }
    ]
  })
})

/* ============================================================
 * 4. 갤러리 API - 외부 호스팅(Google Drive/R2/Supabase) 연동 대비
 *    현재: 정적 데모 데이터 + 업로드 모킹 엔드포인트
 * ============================================================ */

const galleryItems: Array<{
  id: string
  type: 'image' | 'youtube'
  title_ko: string
  title_en: string
  src: string
  description_ko?: string
  description_en?: string
}> = [
  {
    id: 'g1',
    type: 'image',
    title_ko: '옵티머스X 수업 장면',
    title_en: 'OptimusX classroom session',
    src: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80',
    description_ko: '학생들과 함께한 휴머노이드 로봇 수업',
    description_en: 'A humanoid robot class with students'
  },
  {
    id: 'g2',
    type: 'image',
    title_ko: '강화학습 실습실',
    title_en: 'RL lab',
    src: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80'
  },
  {
    id: 'g3',
    type: 'image',
    title_ko: '프로젝트 노트',
    title_en: 'Project notebook',
    src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80'
  },
  {
    id: 'g4',
    type: 'youtube',
    title_ko: 'DeepMind: 강화학습 소개',
    title_en: 'DeepMind: Introduction to RL',
    src: 'https://www.youtube.com/embed/2pWv7GOvuf0'
  },
  {
    id: 'g5',
    type: 'image',
    title_ko: '회로와 생각',
    title_en: 'Circuits & thoughts',
    src: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&q=80'
  },
  {
    id: 'g6',
    type: 'youtube',
    title_ko: 'Tesla Optimus 데모',
    title_en: 'Tesla Optimus Demo',
    src: 'https://www.youtube.com/embed/cpraXaw7dyc'
  }
]

apiRoutes.get('/gallery', (c) => {
  return c.json({ items: galleryItems })
})

// 업로드 모킹 엔드포인트 - 실제로는 R2/Google Drive API 호출로 교체
apiRoutes.post('/gallery/upload', async (c) => {
  try {
    const body = await c.req.json<{
      type: 'image' | 'youtube'
      title_ko?: string
      title_en?: string
      src: string
    }>()

    if (!body.src) return c.json({ error: 'src is required' }, 400)

    const newItem = {
      id: 'g' + (Date.now()),
      type: body.type || 'image',
      title_ko: body.title_ko || '새 항목',
      title_en: body.title_en || 'New item',
      src: body.src
    }
    galleryItems.unshift(newItem)
    return c.json({ ok: true, item: newItem })
  } catch (e: any) {
    return c.json({ error: e?.message || 'server error' }, 500)
  }
})

/* ============================================================
 * 5. 외부 연동 스텁 (Google Drive / Firebase 연동 예시)
 *    - 프로덕션 시 API Key를 Cloudflare Secrets로 주입
 * ============================================================ */

apiRoutes.get('/integrations/status', (c) => {
  return c.json({
    google_drive: {
      enabled: false,
      hint: 'wrangler secret put GOOGLE_DRIVE_API_KEY 후 활성화'
    },
    firebase: {
      enabled: false,
      hint: 'wrangler secret put FIREBASE_SERVICE_ACCOUNT 후 활성화'
    },
    workers_ai: {
      enabled: false,
      hint: 'wrangler.jsonc 에서 ai 바인딩 활성화 후 AI.run() 사용'
    }
  })
})

apiRoutes.get('/health', (c) => c.json({ ok: true, ts: Date.now() }))
