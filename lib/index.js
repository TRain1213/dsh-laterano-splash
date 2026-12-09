/* ============================================================================
 * dsh-masses-startup — Host 半侧
 * ----------------------------------------------------------------------------
 * 1) 通过 ctx.webServer.tapIndex 往 index.html 注入启动界面兜底与运行时
 * 2) 注册路由：
 *      /dsh-masses-startup/splash.css
 *      /dsh-masses-startup/splash.js
 *      /dsh-masses-startup/config        (GET / POST)
 *      /dsh-masses-startup/asset/<file>  (音频素材)
 * 3) 配置持久化到 ~/.dsh/dsh-masses-startup.json
 * ========================================================================== */

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
const CONFIG_FILE = path.join(DSH_HOME, 'dsh-laterano-splash.json')

const NS = 'dsh-laterano-splash'
const ROUTE_BASE = '/dsh-masses-startup'

const PLUGIN_VERSION = (() => {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'))
    return String(pkg.version || '').trim() || '1.0.0'
  } catch {
    return '1.0.0'
  }
})()

const DEFAULTS = {
  enabled: true,
  mode: 'session',        // always | session | daily
  theme: 'auto',          // light | dark | auto (跟随软件主题颜色)
  blueprintGrid: false,   // 工程构造网格底纹
  exitStyle: 'wipe',      // wipe | mosaic | scan
  showLoader: true,       // 显示左下角独立极细加载条
  allowSkip: true,        // 允许右上角 SKIP / Esc 跳过
  music: true,            // 开启启动音乐 (00:01 -> 00:17 停顿处)
  musicVolume: 0.72       // 0 ~ 1
}

const BOOL_KEYS = ['enabled', 'blueprintGrid', 'showLoader', 'allowSkip', 'music']
const ENUMS = {
  mode: ['always', 'session', 'daily'],
  theme: ['light', 'dark', 'auto'],
  exitStyle: ['wipe', 'mosaic', 'scan']
}
const RANGES = {
  musicVolume: [0, 1]
}

function normalize(input) {
  const out = { ...DEFAULTS }
  const src = input && typeof input === 'object' ? input : {}
  for (const key of Object.keys(DEFAULTS)) {
    if (!(key in src) || src[key] === undefined || src[key] === null) continue
    const val = src[key]
    if (BOOL_KEYS.includes(key)) {
      out[key] = val === true || val === 'true' || val === 1 || val === '1'
    } else if (ENUMS[key]) {
      out[key] = ENUMS[key].includes(val) ? val : DEFAULTS[key]
    } else if (RANGES[key]) {
      const [lo, hi] = RANGES[key]
      const n = Number(val)
      out[key] = Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : DEFAULTS[key]
    }
  }
  return out
}

function readConfig() {
  try {
    return normalize(JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')))
  } catch {
    return { ...DEFAULTS }
  }
}

function writeConfig(next) {
  const cfg = normalize(next)
  fs.mkdirSync(path.dirname(CONFIG_FILE), { recursive: true })
  const tmp = CONFIG_FILE + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2), 'utf8')
  fs.renameSync(tmp, CONFIG_FILE)
  return cfg
}

function makeReader(rel) {
  let cache = null
  return function read() {
    const file = path.join(PACKAGE_ROOT, rel)
    try {
      const st = fs.statSync(file)
      if (!cache || cache.mtimeMs !== st.mtimeMs) {
        cache = { mtimeMs: st.mtimeMs, text: fs.readFileSync(file, 'utf8') }
      }
      return cache.text
    } catch {
      return ''
    }
  }
}

const readSplashCss = makeReader('lib/splash.css')
const readSplashJs = makeReader('lib/splash.js')

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '')
}

/* 首屏兜底样式：防止挂载前闪白/闪黑 */
const CRITICAL_CSS = [
  'html.dms-lock,html.dms-lock body{overflow:hidden!important}',
  '#dsh-masses-root.dms-boot{position:fixed;inset:0;z-index:2147483000;background:#dfe7e4}',
  '#dsh-masses-root.dms-boot[data-dms-theme="dark"]{background:#0f131a}'
].join('')

const BOOTSTRAP_JS = `(function(){try{
var c=window.__DSH_MASSES_CFG__||{};
var root=document.getElementById('dsh-masses-root');
var off=!c.enabled;
if(!off&&c.mode==='session'&&sessionStorage.getItem('dsh-masses-startup:shown')==='1')off=true;
if(!off&&c.mode==='daily'&&localStorage.getItem('dsh-masses-startup:day')===new Date().toISOString().slice(0,10))off=true;
if(off){window.__DSH_MASSES_SKIP__=true;if(root&&root.parentNode)root.parentNode.removeChild(root);return;}
var t=c.theme||'auto';
if(t==='auto'){
  var h=document.documentElement;
  var attr=(h.getAttribute('data-theme')||h.getAttribute('data-color-mode')||'').toLowerCase();
  if(attr.indexOf('dark')!==-1||h.classList.contains('dark'))t='dark';
  else if(attr.indexOf('light')!==-1||h.classList.contains('light'))t='light';
  else t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';
}
if(root)root.setAttribute('data-dms-theme',t);
document.documentElement.classList.add('dms-lock');
setTimeout(function(){try{
  if(window.__DSH_MASSES_RUNNING__===true)return;
  var r=document.getElementById('dsh-masses-root');
  if(r&&r.parentNode)r.parentNode.removeChild(r);
  document.documentElement.classList.remove('dms-lock');
  if(document.body)document.body.style.overflow='';
  window.__DSH_MASSES_FAILED__=true;
}catch(e){}},9000);
}catch(e){}})()`

const name = NS
const inject = ['webServer', 'connection']

function resolveWebServer(ctx) {
  try {
    const viaGet = typeof ctx.get === 'function' ? ctx.get('webServer') : undefined
    if (viaGet) return viaGet
  } catch { /* ignore */ }
  return ctx.webServer
}

function hasRoutes(server) {
  return !!server && typeof server.register === 'function' && typeof server.tapIndex === 'function'
}

function apply(ctx) {
  const disposers = []
  const webServer = resolveWebServer(ctx)

  if (!hasRoutes(webServer)) {
    try {
      ctx.logger?.warn?.('[' + NS + '] 当前 profile 没有可用的 webServer，Host 跳过注入，交由客户端半侧处理。')
    } catch { /* ignore */ }
    return
  }

  function rejected(req, res) {
    try {
      const conn = (typeof ctx.get === 'function' ? ctx.get('connection') : undefined) || ctx.connection
      if (!conn || typeof conn.requestRejection !== 'function') return false
      const code = conn.requestRejection(req)
      if (code === undefined || code === null || code === false) return false
      res.statusCode = typeof code === 'number' ? code : 403
      res.end()
      return true
    } catch {
      return false
    }
  }

  function registerRoute(route) {
    const inner = route && route.handler
    return webServer.register(Object.assign({}, route, {
      handler: async (req, res) => {
        if (rejected(req, res)) return
        return inner(req, res)
      }
    }))
  }

  function sendJson(res, code, payload) {
    const body = Buffer.from(JSON.stringify(payload), 'utf8')
    res.writeHead(code, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Length': String(body.length)
    })
    res.end(body)
  }

  function sendText(res, type, text) {
    const body = Buffer.from(text, 'utf8')
    res.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'Content-Length': String(body.length)
    })
    res.end(body)
  }

  function readBody(req, limit = 64 * 1024) {
    return new Promise((resolve) => {
      let size = 0
      const chunks = []
      req.on('data', (c) => {
        size += c.length
        if (size > limit) { req.destroy(); resolve(''); return }
        chunks.push(c)
      })
      req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
      req.on('error', () => resolve(''))
    })
  }

  disposers.push(registerRoute({
    kind: 'exact',
    path: ROUTE_BASE + '/splash.css',
    handler: (req, res) => sendText(res, 'text/css; charset=utf-8', readSplashCss())
  }))

  disposers.push(registerRoute({
    kind: 'exact',
    path: ROUTE_BASE + '/splash.js',
    handler: (req, res) => sendText(res, 'application/javascript; charset=utf-8', readSplashJs())
  }))

  disposers.push(registerRoute({
    kind: 'prefix',
    path: ROUTE_BASE + '/asset',
    handler: (req, res) => {
      const fileName = path.basename(decodeURIComponent((req.url || '').split('?')[0]))
      if (!/^[a-z0-9._-]+\.(mp3|ogg|wav)$/i.test(fileName) || fileName.includes('..')) {
        res.writeHead(404); res.end(); return
      }
      const filePath = path.join(PACKAGE_ROOT, 'lib', 'assets', fileName)
      let bytes
      try { bytes = fs.readFileSync(filePath) } catch {
        res.writeHead(404); res.end(); return
      }
      const ext = path.extname(fileName).toLowerCase()
      const mime = ext === '.ogg' ? 'audio/ogg' : (ext === '.wav' ? 'audio/wav' : 'audio/mpeg')
      res.writeHead(200, {
        'Content-Type': mime,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400',
        'Content-Length': String(bytes.length)
      })
      res.end(bytes)
    }
  }))

  disposers.push(registerRoute({
    kind: 'exact',
    path: ROUTE_BASE + '/config',
    handler: async (req, res) => {
      const method = (req.method || 'GET').toUpperCase()
      if (method === 'GET') {
        sendJson(res, 200, { ok: true, version: PLUGIN_VERSION, config: readConfig(), defaults: DEFAULTS, file: CONFIG_FILE })
        return
      }
      if (method !== 'POST') {
        sendJson(res, 405, { ok: false, error: 'method not allowed' })
        return
      }
      const text = await readBody(req)
      let payload = {}
      try { payload = text ? JSON.parse(text) : {} } catch {
        sendJson(res, 400, { ok: false, error: 'invalid json' }); return
      }
      try {
        if (payload && payload.action === 'reset') {
          const cfgNow = writeConfig(DEFAULTS)
          sendJson(res, 200, { ok: true, version: PLUGIN_VERSION, config: cfgNow, defaults: DEFAULTS })
          return
        }
        const current = readConfig()
        const patch = payload && typeof payload.patch === 'object' && payload.patch ? payload.patch : payload
        const cfgNow = writeConfig({ ...current, ...patch })
        sendJson(res, 200, { ok: true, version: PLUGIN_VERSION, config: cfgNow, defaults: DEFAULTS })
      } catch (err) {
        sendJson(res, 500, { ok: false, error: String((err && err.message) || err) })
      }
    }
  }))

  disposers.push(webServer.tapIndex((html) => {
    if (!html || html.includes(ROUTE_BASE + '/splash.js')) return html
    const cfg = readConfig()
    const head =
      '<link rel="stylesheet" href="' + ROUTE_BASE + '/splash.css">' +
      '<style id="dsh-masses-critical">' + CRITICAL_CSS + '</style>'
    const body =
      '<div id="dsh-masses-root" class="dms-root dms-boot"></div>' +
      '<script>window.__DSH_MASSES_BOOT__="index";window.__DSH_MASSES_VERSION__=' + safeJson(PLUGIN_VERSION) + ';window.__DSH_MASSES_CFG__=' + safeJson(cfg) + ';' + BOOTSTRAP_JS + '</script>' +
      '<script defer src="' + ROUTE_BASE + '/splash.js"></script>'

    let out = html
    if (out.includes('</head>')) out = out.replace('</head>', head + '</head>')
    else out = head + out
    if (out.includes('<body>')) out = out.replace('<body>', '<body>' + body)
    else if (out.includes('</body>')) out = out.replace('</body>', body + '</body>')
    else out = out + body
    return out
  }))

  ctx.effect(() => () => {
    for (const dispose of disposers) {
      try { dispose() } catch { /* noop */ }
    }
  })
}

export { apply, inject, name }
