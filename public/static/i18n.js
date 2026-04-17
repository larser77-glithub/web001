// ==========================================================
// i18n - 한국어/영어 전환
// ==========================================================

export const STRINGS = {
  ko: {
    nav: {
      home: '홈',
      about: '자기소개',
      credentials: '자격증·프로젝트',
      publications: '저서·논문',
      diary: 'AI 영어일기',
      gallery: '스마트 갤러리',
      interests: '관심분야'
    },
    hero: {
      badge: '> PHYSICAL AI DEVELOPER',
      scrollHint: 'SCROLL / 스크롤',
      tag1: '// OPTIMUS-X · TRACKING',
      tag2: 'v1.0 · REAL-TIME'
    },
    sections: {
      about: { title: '자기소개', en: 'About Me' },
      credentials: { title: '자격증 & 프로젝트', en: 'Credentials & Projects' },
      publications: { title: '저서 & 논문', en: 'Books & Papers' },
      diary: { title: 'AI 영어일기', en: 'AI English Diary' },
      gallery: { title: '스마트 갤러리', en: 'Smart Gallery' },
      interests: { title: '관심분야', en: 'Research Interests' }
    },
    about: {
      pillar1_title: '언러닝 (Unlearning)',
      pillar1_body: '기존의 성공 공식을 의심하고 다시 배우는 태도. 교실에서도, 코드에서도.',
      pillar2_title: '제1원칙 사고',
      pillar2_body: '관습이 아닌 "왜?"에서 출발하는 설계. 본질을 만나면 복잡함은 줄어든다.',
      pillar3_title: '강화학습 마인드',
      pillar3_body: '시도 → 보상 → 개선. 학생도, 교사도, 로봇도 같은 원리로 성장한다.',
      stat1: '교직 경력',
      stat2: '출간 저서',
      stat3: '수행 프로젝트',
      stat4: '지도 학생'
    },
    diary: {
      step1: '한국어 입력',
      step2: '영어 초안',
      step3: 'AI 교정',
      step4: '학습 포인트',
      placeholder: '오늘 있었던 일을 한국어로 편하게 적어보세요. 예) 오늘 나는 학교에서 강화학습 수업을 했다. 학생들이 로봇 프로젝트에 대해 배우며 즐거워해서 정말 행복했다.',
      inputLabel: 'KOREAN INPUT · 한글 일기',
      draftLabel: 'ENGLISH DRAFT · 영어 초안',
      refinedLabel: 'AI REFINED · 최적화 번역',
      learningLabel: 'LEARNING POINTS · 학습 포인트',
      submit: 'AI 변환 실행 →',
      loading: 'AI가 생각 중...',
      grammar: '문법',
      vocab: '어휘'
    },
    gallery: {
      uploadHint: '이미지 URL 또는 YouTube 임베드 URL을 붙여넣으면 갤러리에 추가됩니다',
      urlPlaceholder: 'https://... (image or youtube/embed URL)',
      titlePlaceholder: '제목 (선택)',
      add: '갤러리에 추가',
      image: 'IMAGE',
      youtube: 'VIDEO'
    },
    admin: {
      enter: '편집 모드',
      exit: '편집 종료',
      saved: '저장되었습니다 (로컬 세션)'
    },
    footer: {
      build: 'BUILD',
      philosophy: '"생각이 흐르게 하자"'
    }
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      credentials: 'Credentials',
      publications: 'Publications',
      diary: 'AI Diary',
      gallery: 'Gallery',
      interests: 'Interests'
    },
    hero: {
      badge: '> PHYSICAL AI DEVELOPER',
      scrollHint: 'SCROLL',
      tag1: '// OPTIMUS-X · TRACKING',
      tag2: 'v1.0 · REAL-TIME'
    },
    sections: {
      about: { title: 'About Me', en: '01 · Identity' },
      credentials: { title: 'Credentials & Projects', en: '02 · Work' },
      publications: { title: 'Books & Papers', en: '03 · Writing' },
      diary: { title: 'AI English Diary', en: '04 · Practice' },
      gallery: { title: 'Smart Gallery', en: '05 · Moments' },
      interests: { title: 'Research Interests', en: '06 · Mindmap' }
    },
    about: {
      pillar1_title: 'Unlearning',
      pillar1_body: 'The willingness to question past success and relearn — in the classroom and in code.',
      pillar2_title: 'First-Principles',
      pillar2_body: 'Start from "why?", not from convention. Complexity shrinks when you meet the essence.',
      pillar3_title: 'Reinforcement Mindset',
      pillar3_body: 'Try → reward → improve. Students, teachers, and robots grow by the same principle.',
      stat1: 'Years Teaching',
      stat2: 'Books',
      stat3: 'Projects',
      stat4: 'Students Mentored'
    },
    diary: {
      step1: 'Korean Input',
      step2: 'English Draft',
      step3: 'AI Refine',
      step4: 'Learning Points',
      placeholder: 'Write freely in Korean. e.g. 오늘 나는 학교에서 강화학습 수업을 했다...',
      inputLabel: 'KOREAN INPUT',
      draftLabel: 'ENGLISH DRAFT',
      refinedLabel: 'AI REFINED',
      learningLabel: 'LEARNING POINTS',
      submit: 'Run AI Pipeline →',
      loading: 'AI thinking...',
      grammar: 'Grammar',
      vocab: 'Vocabulary'
    },
    gallery: {
      uploadHint: 'Paste an image URL or YouTube embed URL to add it to the gallery',
      urlPlaceholder: 'https://... (image or youtube/embed URL)',
      titlePlaceholder: 'Title (optional)',
      add: 'Add to Gallery',
      image: 'IMAGE',
      youtube: 'VIDEO'
    },
    admin: {
      enter: 'Edit Mode',
      exit: 'Exit Edit',
      saved: 'Saved (local session)'
    },
    footer: {
      build: 'BUILD',
      philosophy: '"Let thoughts flow."'
    }
  }
}

export const store = {
  lang: (localStorage.getItem('lang') || 'ko'),
  theme: (localStorage.getItem('theme') || 'day'),
  edit: false
}

export function t(path) {
  const parts = path.split('.')
  let cur = STRINGS[store.lang]
  for (const p of parts) {
    if (!cur) return path
    cur = cur[p]
  }
  return cur ?? path
}

export function setLang(lang) {
  store.lang = lang
  localStorage.setItem('lang', lang)
  document.documentElement.lang = lang === 'ko' ? 'ko' : 'en'
  window.dispatchEvent(new CustomEvent('lang-change', { detail: { lang } }))
}

export function setTheme(theme) {
  store.theme = theme
  localStorage.setItem('theme', theme)
  document.documentElement.setAttribute('data-theme', theme)
  window.dispatchEvent(new CustomEvent('theme-change', { detail: { theme } }))
}
