import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { renderer } from './renderer'
import { apiRoutes } from './routes/api'

type Bindings = {
  // Cloudflare 바인딩 (선택적)
  // DB?: D1Database
  // KV?: KVNamespace
  // R2?: R2Bucket
}

const app = new Hono<{ Bindings: Bindings }>()

// CORS: 외부 서버(Google Drive, Firebase 등) 연동 대비
app.use('/api/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization']
}))

// API 라우트 마운트
app.route('/api', apiRoutes)

// SSR 렌더러
app.use(renderer)

// 메인 페이지 - 클라이언트 사이드 앱의 진입점
app.get('/', (c) => {
  return c.render(
    <div id="root">
      {/* 로딩 시 표시될 초기 화면 */}
      <div id="boot-screen" class="fixed inset-0 flex items-center justify-center bg-black text-white z-[9999]">
        <div class="text-center">
          <div class="boot-logo text-4xl font-black tracking-widest mb-4" style="font-family: 'Orbitron', sans-serif;">
            HWAJONG.AI
          </div>
          <div class="text-sm text-cyan-400 animate-pulse" style="font-family: 'JetBrains Mono', monospace;">
            &gt; Initializing Physical AI System...
          </div>
          <div class="mt-6 w-64 h-1 bg-gray-800 rounded-full overflow-hidden mx-auto">
            <div class="boot-bar h-full bg-gradient-to-r from-cyan-400 to-purple-500"></div>
          </div>
        </div>
      </div>
    </div>
  )
})

export default app
