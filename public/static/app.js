// ==========================================================
// Physical AI Developer Portfolio - Main App
// 이화종 · Hwajong Lee
// ==========================================================

import { STRINGS, store, t, setLang, setTheme } from './i18n.js'
import { mountOptimus } from './optimus.js'
import { mountMindmap } from './mindmap.js'

// ========== Utilities ==========
const h = (tag, props = {}, ...children) => {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') el.className = v
    else if (k === 'html') el.innerHTML = v
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v)
    else if (k === 'dataset') Object.assign(el.dataset, v)
    else if (v !== null && v !== undefined) el.setAttribute(k, v)
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue
    el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c)
  }
  return el
}

const toast = (msg) => {
  let el = document.querySelector('.edit-toast')
  if (!el) {
    el = h('div', { class: 'edit-toast' })
    document.body.appendChild(el)
  }
  el.textContent = msg
  el.classList.add('show')
  clearTimeout(el._timer)
  el._timer = setTimeout(() => el.classList.remove('show'), 2000)
}

// ========== Top Navigation ==========
function renderNav() {
  const navLinks = [
    ['home', '#home'],
    ['about', '#about'],
    ['credentials', '#credentials'],
    ['publications', '#publications'],
    ['diary', '#diary'],
    ['gallery', '#gallery'],
    ['interests', '#interests']
  ]

  const linksEl = h('div', { class: 'nav-links flex items-center gap-1' },
    ...navLinks.map(([key, href]) =>
      h('a', {
        href,
        class: 'nav-btn',
        'data-nav': key,
        onclick: (e) => {
          e.preventDefault()
          const target = document.querySelector(href)
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, t(`nav.${key}`))
    )
  )

  const mobileMenuBtn = h('button', {
    class: 'icon-btn mobile-menu',
    title: 'Menu',
    onclick: () => {
      const dd = document.getElementById('mobile-dropdown')
      dd?.classList.toggle('open')
    }
  }, h('i', { class: 'fa-solid fa-bars' }))

  const themeBtn = h('button', {
    class: 'icon-btn',
    title: 'Theme',
    onclick: () => {
      setTheme(store.theme === 'day' ? 'night' : 'day')
      themeBtn.innerHTML = store.theme === 'day'
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>'
    }
  }, h('i', { class: store.theme === 'day' ? 'fa-solid fa-sun' : 'fa-solid fa-moon' }))

  const langBtn = h('button', {
    class: 'icon-btn font-mono',
    title: 'Language',
    style: 'width:auto; padding: 0 0.8rem; font-weight: 700;',
    onclick: () => {
      setLang(store.lang === 'ko' ? 'en' : 'ko')
      langBtn.textContent = store.lang.toUpperCase()
      rerenderAll()
    }
  }, store.lang.toUpperCase())

  const editBtn = h('button', {
    class: 'icon-btn',
    title: 'Edit mode',
    onclick: () => {
      store.edit = !store.edit
      document.body.classList.toggle('edit-mode', store.edit)
      editBtn.innerHTML = store.edit
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-pen-to-square"></i>'
      toast(store.edit ? t('admin.enter') : t('admin.exit'))
    }
  }, h('i', { class: 'fa-solid fa-pen-to-square' }))

  const nav = h('nav', { class: 'topnav' },
    h('div', { class: 'max-w-[1400px] mx-auto px-6 py-3 flex items-center gap-4' },
      h('a', { href: '#home', class: 'brand-logo text-lg flex items-center gap-2',
        onclick: (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }
      },
        h('i', { class: 'fa-solid fa-microchip', style: 'color: var(--accent)' }),
        'HWAJONG.AI'
      ),
      h('div', { class: 'flex-1' }),
      linksEl,
      h('div', { class: 'flex items-center gap-2 ml-2' },
        editBtn, langBtn, themeBtn, mobileMenuBtn
      )
    )
  )

  // Mobile dropdown
  const mobileDd = h('div', { id: 'mobile-dropdown', class: 'mobile-dropdown' },
    ...navLinks.map(([key, href]) =>
      h('a', {
        href,
        class: 'nav-btn',
        onclick: (e) => {
          e.preventDefault()
          document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
          document.getElementById('mobile-dropdown')?.classList.remove('open')
        }
      }, t(`nav.${key}`))
    )
  )

  return h('div', {}, nav, mobileDd)
}

// ========== Hero ==========
function renderHero() {
  const tagline = h('span', {
    class: 'tagline',
    'data-editable': 'hero.tagline'
  }, t('hero.badge'))

  // Default content (pre-API)
  const defaultTitle = store.lang === 'ko'
    ? '피지컬 AI 개발자 이화종'
    : 'Physical AI Developer · Hwajong Lee'
  const defaultSlogan = store.lang === 'ko'
    ? '내 몸안의 혈관에 피가 아닌 생각이 흐르게 하자'
    : 'Let thoughts, not blood, flow through my veins'

  const h1 = h('h1', {},
    h('span', { 'data-editable': 'hero.title', class: 'gradient-text' }, defaultTitle),
  )

  const slogan = h('p', {
    class: 'slogan',
    'data-editable': 'hero.slogan'
  }, defaultSlogan)

  const tagBottom = h('div', { class: 'font-mono text-xs flex items-center gap-3 mt-2',
    style: 'color: var(--text-dim)'
  },
    h('span', {}, h('i', { class: 'fa-solid fa-circle text-[8px] mr-1',
      style: 'color: #10b981; animation: pulse 2s infinite' }), 'SYSTEM ONLINE'),
    h('span', {}, 'LANG: ' + store.lang.toUpperCase()),
    h('span', {}, 'THEME: ' + store.theme.toUpperCase())
  )

  const copy = h('div', { class: 'hero-copy' },
    tagline, h1, slogan, tagBottom
  )

  // 3D canvas
  const canvas3d = h('div', { class: 'hero-3d', id: 'hero-3d' },
    h('div', { class: 'tag tl' }, t('hero.tag1')),
    h('div', { class: 'tag br' }, t('hero.tag2'))
  )

  const scrollHint = h('div', { class: 'scroll-hint' },
    h('i', { class: 'fa-solid fa-chevron-down mr-2' }),
    t('hero.scrollHint')
  )

  const hero = h('section', { id: 'home', class: 'hero' },
    copy, canvas3d, scrollHint
  )

  // Fetch & fill content from API
  fetch('/api/content/hero').then(r => r.json()).then(d => {
    const lang = store.lang
    h1.firstChild.textContent = d[`title_${lang}`]
    slogan.textContent = d[`slogan_${lang}`]
  })

  return hero
}

// ========== Section Header ==========
function sectionHead(key, idx) {
  return h('div', { class: 'section-head' },
    h('span', { class: 'idx font-mono' }, idx),
    h('h2', {}, t(`sections.${key}.title`)),
    h('span', { class: 'en' }, '// ' + t(`sections.${key}.en`))
  )
}

// ========== About ==========
function renderAbout() {
  const pillar = (icon, titleKey, bodyKey, color) =>
    h('div', { class: 'card fade-in' },
      h('div', { class: 'icon', style: `color: ${color}; background: ${color}20` },
        h('i', { class: `fa-solid ${icon}` })
      ),
      h('h3', { 'data-editable': `about.${titleKey}` }, t(`about.${titleKey}`)),
      h('p', { 'data-editable': `about.${bodyKey}` }, t(`about.${bodyKey}`))
    )

  const stat = (num, keySuffix) =>
    h('div', { class: 'card fade-in', style: 'text-align:center' },
      h('div', { class: 'font-orbitron text-4xl font-black gradient-text mb-1' }, num),
      h('div', { class: 'text-sm', style: 'color: var(--text-dim)' }, t(`about.${keySuffix}`))
    )

  const defaultAbout = store.lang === 'ko'
    ? '고등학교 정보 교사이자 피지컬 AI 개발자입니다. "언러닝(Unlearning)"과 "제1원칙 사고"를 기반으로, 강화학습과 로보틱스를 교실에서 현장으로 옮기는 실천적 연구를 수행합니다.'
    : 'I am a high school computer science teacher and a Physical AI developer. Grounded in "Unlearning" and "First-Principles Thinking," I bring reinforcement learning and robotics from the classroom to the real world.'

  const aboutText = h('p', {
    'data-editable': 'about.main',
    class: 'text-lg leading-relaxed mb-8',
    style: 'color: var(--text-dim); max-width: 860px'
  }, defaultAbout)

  fetch('/api/content/about').then(r => r.json()).then(d => {
    aboutText.textContent = d[store.lang]
  })

  return h('section', { id: 'about', class: 'section scroll-fade' },
    sectionHead('about', '01'),
    aboutText,
    h('div', { class: 'card-grid', style: 'grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))' },
      pillar('fa-recycle', 'pillar1_title', 'pillar1_body', '#22d3ee'),
      pillar('fa-atom', 'pillar2_title', 'pillar2_body', '#a78bfa'),
      pillar('fa-trophy', 'pillar3_title', 'pillar3_body', '#f472b6'),
    ),
    h('div', { class: 'card-grid mt-6',
      style: 'grid-template-columns: repeat(4, 1fr); gap: 0.75rem'
    },
      stat('12+', 'stat1'),
      stat('2', 'stat2'),
      stat('15+', 'stat3'),
      stat('500+', 'stat4')
    )
  )
}

// ========== Credentials & Projects ==========
function renderCredentials() {
  const section = h('section', { id: 'credentials', class: 'section scroll-fade' },
    sectionHead('credentials', '02')
  )

  const grid1 = h('div', { class: 'mb-6' },
    h('h3', { class: 'font-orbitron text-sm mb-4',
      style: 'color: var(--text-dim); letter-spacing: 0.2em' },
      '// CERTIFICATIONS'
    ),
    h('div', { class: 'card-grid', id: 'cert-grid' })
  )

  const grid2 = h('div', {},
    h('h3', { class: 'font-orbitron text-sm mb-4',
      style: 'color: var(--text-dim); letter-spacing: 0.2em' },
      '// PROJECTS'
    ),
    h('div', { class: 'card-grid', id: 'proj-grid' })
  )

  section.appendChild(grid1)
  section.appendChild(grid2)

  fetch('/api/credentials').then(r => r.json()).then(data => {
    const lang = store.lang
    const certGrid = grid1.querySelector('#cert-grid')
    certGrid.innerHTML = ''
    data.certifications.forEach(c => {
      certGrid.appendChild(
        h('div', { class: 'card fade-in' },
          h('div', { class: 'icon' }, h('i', { class: `fa-solid ${c.icon}` })),
          h('div', { class: 'meta' },
            h('span', { class: 'tag' }, String(c.year)),
            h('span', {}, c.issuer)
          ),
          h('h3', {}, c[`name_${lang}`])
        )
      )
    })

    const projGrid = grid2.querySelector('#proj-grid')
    projGrid.innerHTML = ''
    data.projects.forEach(p => {
      projGrid.appendChild(
        h('div', { class: 'card fade-in' },
          h('div', { class: 'icon' }, h('i', { class: `fa-solid ${p.icon}` })),
          h('div', { class: 'meta' },
            h('span', { class: 'tag' }, p.tag),
            h('span', {}, String(p.year))
          ),
          h('h3', {}, p[`name_${lang}`]),
          h('p', {}, p[`desc_${lang}`])
        )
      )
    })
  })

  return section
}

// ========== Publications ==========
function renderPublications() {
  const section = h('section', { id: 'publications', class: 'section scroll-fade' },
    sectionHead('publications', '03'),
    h('div', { class: 'timeline', id: 'tl' })
  )

  fetch('/api/publications').then(r => r.json()).then(data => {
    const tl = section.querySelector('#tl')
    tl.innerHTML = ''
    const lang = store.lang
    const all = [
      ...data.books.map(b => ({ ...b, kind: 'BOOK' })),
      ...data.papers.map(p => ({ ...p, kind: 'PAPER', venue: p.venue }))
    ].sort((a, b) => b.year - a.year)

    all.forEach(item => {
      tl.appendChild(
        h('div', { class: 'tl-item fade-in' },
          h('div', { class: 'year' }, String(item.year)),
          h('h4', {},
            h('span', { class: 'kind' }, item.kind),
            item[`title_${lang}`]
          ),
          h('div', { class: 'venue' }, item.venue || item.publisher || '')
        )
      )
    })
  })

  return section
}

// ========== AI Diary ==========
function renderDiary() {
  const stepsBar = h('div', { class: 'stepper' },
    [1, 2, 3, 4].map(n =>
      h('div', { class: 'step', 'data-step': n,
        id: `step-${n}` },
        h('span', { class: 'num' }, String(n)),
        h('span', {}, t(`diary.step${n}`))
      )
    )
  )

  const textarea = h('textarea', {
    id: 'diary-input',
    placeholder: t('diary.placeholder')
  })

  const inputBlock = h('div', { class: 'io-block' },
    h('label', {}, t('diary.inputLabel')),
    textarea,
    h('div', { class: 'mt-3 flex justify-end' },
      h('button', { class: 'btn-primary', id: 'diary-btn',
        onclick: runDiary
      }, t('diary.submit'))
    )
  )

  const draftBlock = h('div', { class: 'io-block' },
    h('label', {}, t('diary.draftLabel')),
    h('div', { class: 'output', id: 'diary-draft' }, '—')
  )

  const refinedBlock = h('div', { class: 'io-block' },
    h('label', {}, t('diary.refinedLabel')),
    h('div', { class: 'output', id: 'diary-refined' }, '—')
  )

  const learningBlock = h('div', { class: 'io-block', style: 'grid-column: 1 / -1' },
    h('label', {}, t('diary.learningLabel')),
    h('div', { class: 'output', id: 'diary-learning',
      style: 'min-height: auto; background: transparent; border: none; padding: 0'
    }, '—')
  )

  const section = h('section', { id: 'diary', class: 'section scroll-fade' },
    sectionHead('diary', '04'),
    stepsBar,
    h('div', { class: 'diary-box' },
      inputBlock,
      h('div', { class: 'grid gap-5' }, draftBlock, refinedBlock),
      learningBlock
    )
  )

  function setStep(n) {
    for (let i = 1; i <= 4; i++) {
      const el = section.querySelector(`#step-${i}`)
      el.classList.remove('active', 'done')
      if (i < n) el.classList.add('done')
      if (i === n) el.classList.add('active')
    }
  }
  setStep(1)

  async function runDiary() {
    const text = textarea.value.trim()
    if (!text) {
      toast(store.lang === 'ko' ? '한국어 일기를 먼저 입력해주세요' : 'Please enter Korean text first')
      return
    }
    const btn = section.querySelector('#diary-btn')
    btn.disabled = true
    const original = btn.textContent
    btn.textContent = t('diary.loading')

    setStep(2)
    const draftEl = section.querySelector('#diary-draft')
    const refinedEl = section.querySelector('#diary-refined')
    const learningEl = section.querySelector('#diary-learning')
    draftEl.textContent = '...'
    refinedEl.textContent = '...'
    learningEl.innerHTML = '...'

    try {
      const res = await fetch('/api/diary/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ korean: text })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'error')

      // Staged reveal
      await new Promise(r => setTimeout(r, 300))
      setStep(2)
      draftEl.textContent = data.draft
      await new Promise(r => setTimeout(r, 500))
      setStep(3)
      refinedEl.textContent = data.refined
      await new Promise(r => setTimeout(r, 500))
      setStep(4)

      learningEl.innerHTML = ''
      data.learning.grammar.forEach(g => {
        learningEl.appendChild(
          h('div', { class: 'learning-card' },
            h('span', { class: 'tag-small' }, t('diary.grammar').toUpperCase()),
            h('strong', {}, g.point),
            h('div', { class: 'example' }, '» ' + g.example)
          )
        )
      })
      data.learning.vocab.forEach(v => {
        learningEl.appendChild(
          h('div', { class: 'learning-card' },
            h('span', { class: 'tag-small', style: 'background: var(--accent-3)' }, t('diary.vocab').toUpperCase()),
            h('strong', {}, v.word),
            h('span', { style: 'margin-left: 0.5rem; color: var(--text-dim)' }, '— ' + v.meaning),
            h('div', { class: 'example' }, '» ' + v.example)
          )
        )
      })
    } catch (e) {
      toast('Error: ' + e.message)
      setStep(1)
    } finally {
      btn.disabled = false
      btn.textContent = original
    }
  }

  return section
}

// ========== Gallery ==========
function renderGallery() {
  const grid = h('div', { class: 'gallery-grid', id: 'gallery-grid' })

  const urlInput = h('input', {
    type: 'text',
    placeholder: t('gallery.urlPlaceholder'),
    class: 'flex-1 px-3 py-2 rounded-lg',
    style: 'background: var(--bg); border: 1px solid var(--border); color: var(--text)'
  })
  const titleInput = h('input', {
    type: 'text',
    placeholder: t('gallery.titlePlaceholder'),
    class: 'px-3 py-2 rounded-lg',
    style: 'background: var(--bg); border: 1px solid var(--border); color: var(--text); width: 180px'
  })
  const addBtn = h('button', { class: 'btn-primary', onclick: addItem },
    h('i', { class: 'fa-solid fa-plus mr-2' }),
    t('gallery.add')
  )

  const uploadBox = h('div', { class: 'mb-6' },
    h('div', { class: 'text-sm mb-2', style: 'color: var(--text-dim)' },
      h('i', { class: 'fa-solid fa-cloud-arrow-up mr-2' }),
      t('gallery.uploadHint')
    ),
    h('div', { class: 'flex gap-2 flex-wrap' }, urlInput, titleInput, addBtn)
  )

  async function loadGallery() {
    const res = await fetch('/api/gallery')
    const data = await res.json()
    grid.innerHTML = ''
    const lang = store.lang
    data.items.forEach(item => {
      const media = item.type === 'youtube'
        ? h('iframe', { src: item.src, allow: 'accelerometer; encrypted-media; fullscreen', frameborder: '0' })
        : h('img', { src: item.src, alt: item[`title_${lang}`] || '' , loading: 'lazy' })

      grid.appendChild(
        h('div', { class: 'gal-item fade-in' },
          media,
          h('div', { class: 'type' }, item.type === 'youtube' ? t('gallery.youtube') : t('gallery.image')),
          h('div', { class: 'cap' }, item[`title_${lang}`] || '')
        )
      )
    })
  }

  async function addItem() {
    const src = urlInput.value.trim()
    if (!src) return
    const type = /youtube\.com\/embed|youtu\.be/.test(src) ? 'youtube' : 'image'
    const title = titleInput.value.trim() || (type === 'youtube' ? 'New video' : 'New image')
    const res = await fetch('/api/gallery/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, src, title_ko: title, title_en: title })
    })
    if (res.ok) {
      urlInput.value = ''
      titleInput.value = ''
      loadGallery()
      toast(store.lang === 'ko' ? '추가되었습니다' : 'Added')
    } else {
      toast('Upload failed')
    }
  }

  loadGallery()

  return h('section', { id: 'gallery', class: 'section scroll-fade' },
    sectionHead('gallery', '05'),
    uploadBox,
    grid
  )
}

// ========== Interests (MindMap) ==========
let mindmapCleanup = null
function renderInterests() {
  const wrap = h('div', { class: 'mindmap-wrap', id: 'mindmap-wrap' })
  const hint = h('div', {
    class: 'text-xs font-mono mt-3',
    style: 'color: var(--text-dim); text-align: center'
  }, store.lang === 'ko'
    ? '// 마우스로 이동 · 노드 위에 올려보세요'
    : '// move your mouse · hover over nodes')

  const section = h('section', { id: 'interests', class: 'section scroll-fade' },
    sectionHead('interests', '06'),
    wrap,
    hint
  )

  // Mount after insert
  setTimeout(() => {
    if (mindmapCleanup) mindmapCleanup()
    mountMindmap(wrap).then(cleanup => {
      mindmapCleanup = cleanup
    })
  }, 100)

  return section
}

// ========== Footer ==========
function renderFooter() {
  return h('footer', {},
    h('div', { class: 'font-orbitron font-black text-2xl mb-2 gradient-text' }, 'HWAJONG.AI'),
    h('div', { class: 'font-mono text-xs mb-3' }, t('footer.philosophy')),
    h('div', { class: 'text-xs' },
      '© 2025 이화종 · Physical AI Developer · ',
      h('span', { class: 'font-mono' }, t('footer.build') + ' v1.0.0'),
    ),
    h('div', { class: 'mt-4 flex justify-center gap-3' },
      h('a', { href: '#', class: 'icon-btn', title: 'GitHub' }, h('i', { class: 'fa-brands fa-github' })),
      h('a', { href: '#', class: 'icon-btn', title: 'YouTube' }, h('i', { class: 'fa-brands fa-youtube' })),
      h('a', { href: '#', class: 'icon-btn', title: 'Mail' }, h('i', { class: 'fa-solid fa-envelope' }))
    )
  )
}

// ========== Inline Editor ==========
function setupInlineEditor() {
  document.addEventListener('click', async (e) => {
    if (!store.edit) return
    const el = e.target.closest('[data-editable]')
    if (!el) return
    e.preventDefault()
    e.stopPropagation()
    el.contentEditable = 'true'
    el.focus()
    const onBlur = async () => {
      el.contentEditable = 'false'
      el.removeEventListener('blur', onBlur)
      const key = el.dataset.editable // e.g. "hero.title"
      const [section, field] = key.split('.')
      // Save to API (session-scoped mock)
      try {
        const lang = store.lang
        const patch = {}
        // Map editable key back to content store key
        if (section === 'hero' && field === 'title') patch[`title_${lang}`] = el.textContent
        else if (section === 'hero' && field === 'slogan') patch[`slogan_${lang}`] = el.textContent
        else if (section === 'hero' && field === 'tagline') patch[`tagline_${lang}`] = el.textContent
        else if (section === 'about' && field === 'main') patch[lang] = el.textContent
        else {
          // For other editable keys, just keep them in memory (no API)
          toast(t('admin.saved'))
          return
        }
        await fetch(`/api/content/${section}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch)
        })
        toast(t('admin.saved'))
      } catch {
        toast('Save failed')
      }
    }
    el.addEventListener('blur', onBlur)
  })
}

// ========== Scroll Reveal ==========
function setupScrollReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible')
    })
  }, { threshold: 0.12 })

  setTimeout(() => {
    document.querySelectorAll('.scroll-fade').forEach(el => obs.observe(el))
  }, 100)

  // Section tracking for nav active state
  const sections = ['home', 'about', 'credentials', 'publications', 'diary', 'gallery', 'interests']
  const navObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id
        document.querySelectorAll('[data-nav]').forEach(b => {
          b.classList.toggle('active', b.dataset.nav === id)
        })
      }
    })
  }, { rootMargin: '-40% 0px -50% 0px' })
  setTimeout(() => {
    sections.forEach(id => {
      const el = document.getElementById(id)
      if (el) navObs.observe(el)
    })
  }, 200)
}

// ========== Main Render ==========
let optimusCleanup = null
function rerenderAll() {
  const root = document.getElementById('root')
  if (!root) return

  // Cleanup
  if (optimusCleanup) { optimusCleanup(); optimusCleanup = null }
  if (mindmapCleanup) { mindmapCleanup(); mindmapCleanup = null }

  root.innerHTML = ''
  root.appendChild(renderNav())
  root.appendChild(renderHero())
  root.appendChild(renderAbout())
  root.appendChild(renderCredentials())
  root.appendChild(renderPublications())
  root.appendChild(renderDiary())
  root.appendChild(renderGallery())
  root.appendChild(renderInterests())
  root.appendChild(renderFooter())

  // Mount Three.js
  setTimeout(() => {
    const el3d = document.getElementById('hero-3d')
    if (el3d) optimusCleanup = mountOptimus(el3d)
  }, 50)

  setupScrollReveal()
}

// ========== Init ==========
function init() {
  // Apply persisted theme/lang
  document.documentElement.setAttribute('data-theme', store.theme)
  document.documentElement.lang = store.lang === 'ko' ? 'ko' : 'en'

  rerenderAll()
  setupInlineEditor()

  // Hide boot screen
  setTimeout(() => {
    const boot = document.getElementById('boot-screen')
    if (boot) {
      boot.classList.add('hidden')
      setTimeout(() => boot.remove(), 600)
    }
  }, 1400)

  // Language change handler - full rerender
  window.addEventListener('lang-change', () => {
    // Defer: we want current scroll preserved; simplest to rerender
    const scrollY = window.scrollY
    rerenderAll()
    requestAnimationFrame(() => window.scrollTo(0, scrollY))
  })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
