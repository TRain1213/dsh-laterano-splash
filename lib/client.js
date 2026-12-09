/**
 * dsh-masses-startup — 浏览器半侧（DSH 设置页「众生行记启动页」+ 桌面端自举兜底）
 * ----------------------------------------------------------------------------
 * 注册 id 必须与包名一致（dsh-masses-startup）。
 */
window.__ModuleLoader__.load({
  id: 'dsh-laterano-splash',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    var react = require('react')
    var h = react.createElement

    var ROUTE = '/dsh-masses-startup'
    var API = ROUTE + '/config'
    var BGM_URL = ROUTE + '/asset/bgm.mp3'

    var CSS = [
      '.__dms_root{max-width:620px;display:flex;flex-direction:column;gap:14px;font-size:13px;color:var(--dsw-alias-label-primary)}',
      '.__dms_ver{font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary)}',
      '.__dms_group{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:13px 15px;display:flex;flex-direction:column;gap:12px}',
      '.__dms_groupTitle{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}',
      '.__dms_field{display:flex;flex-direction:column;gap:6px}',
      '.__dms_label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.__dms_hint{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-tertiary)}',
      '.__dms_row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.__dms_select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 10px;font:inherit;font-size:13px;min-width:200px}',
      '.__dms_check{display:flex;align-items:flex-start;gap:8px;cursor:pointer}',
      '.__dms_check input{margin-top:2px;accent-color:var(--dsw-alias-state-business-primary,#3a5bc2)}',
      '.__dms_checkText{display:flex;flex-direction:column;gap:2px}',
      /* 三选一主题卡片 */
      '.__dms_themeGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}',
      '.__dms_themeCard{display:flex;flex-direction:column;gap:6px;padding:10px 11px;border-radius:9px;border:1.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left;transition:border-color .18s,box-shadow .18s}',
      '.__dms_themeCard:hover{border-color:var(--dsw-alias-state-business-primary,#3a5bc2)}',
      '.__dms_themeCard.active{border-color:var(--dsw-alias-state-business-primary,#3a5bc2);box-shadow:0 0 0 2px rgba(77,107,254,.18)}',
      '.__dms_swatchBar{height:26px;border-radius:5px;border:1px solid rgba(128,128,128,.25);position:relative;overflow:hidden}',
      '.__dms_swLight{background:linear-gradient(135deg,#f3f5f4 55%,#3a5bc2 55%,#3a5bc2 68%,#dfe7e4 68%)}',
      '.__dms_swDark{background:linear-gradient(135deg,#0f131a 55%,#4d6bfe 55%,#4d6bfe 68%,#1a2232 68%)}',
      '.__dms_swAuto{background:linear-gradient(90deg,#dfe7e4 0%,#dfe7e4 50%,#0f131a 50%,#0f131a 100%)}',
      '.__dms_themeName{font-size:12px;font-weight:600}',
      '.__dms_themeSub{font-size:10.5px;color:var(--dsw-alias-label-tertiary);line-height:1.35}',
      /* 底部操作条 */
      '.__dms_actionsSticky{position:sticky;bottom:-2px;z-index:3;padding:10px 0 6px;background:var(--dsw-alias-bg-layer-1,transparent);border-top:1px solid var(--dsw-alias-border-l2);display:flex;flex-direction:column;gap:6px}',
      '.__dms_actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.__dms_btn{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer}',
      '.__dms_btn:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary,#3a5bc2)}',
      '.__dms_btn:disabled{opacity:.5;cursor:default}',
      '.__dms_btnPrimary{border-color:var(--dsw-alias-state-business-primary,#3a5bc2);background:var(--dsw-alias-state-business-primary,#3a5bc2);color:#fff}',
      '.__dms_btnPlaying{border-color:#c9525c;color:#c9525c}',
      '.__dms_dirty{font-size:12px;color:var(--dsw-alias-state-business-primary,#3a5bc2);font-weight:600}',
      '.__dms_ok{font-size:12px;color:var(--dsw-alias-state-business-primary,#3a5bc2)}',
      '.__dms_err{font-size:12px;color:var(--dsw-alias-state-error-primary,#f85149)}',
      '.__dms_status{font-size:12px;color:var(--dsw-alias-label-tertiary);font-family:ui-monospace,Consolas,monospace}'
    ].join('')

    var styleId = 'dsh-laterano-splash/settings.css'
    if (typeof document !== 'undefined' && !document.querySelector('style[data-plugin-css="' + styleId + '"]')) {
      var st = document.createElement('style')
      st.dataset.plugin = 'dsh-laterano-splash'
      st.dataset.pluginCss = styleId
      st.textContent = CSS
      document.head.appendChild(st)
    }

    var FALLBACK = {
      enabled: true,
      mode: 'session',
      theme: 'auto',
      blueprintGrid: false,
      exitStyle: 'wipe',
      showLoader: true,
      allowSkip: true,
      music: true,
      musicVolume: 0.72
    }

    function Check(props) {
      return h('label', { className: '__dms_check' },
        h('input', {
          type: 'checkbox',
          checked: !!props.checked,
          onChange: function (e) { props.onChange(e.target.checked) }
        }),
        h('span', { className: '__dms_checkText' },
          h('span', null, props.label),
          props.hint ? h('span', { className: '__dms_hint' }, props.hint) : null
        )
      )
    }

    function Select(props) {
      return h('select', {
        className: '__dms_select',
        value: props.value,
        onChange: function (e) { props.onChange(e.target.value) }
      }, props.options.map(function (o) {
        return h('option', { key: o[0], value: o[0] }, o[1])
      }))
    }

    function Panel() {
      var [draft, setDraft] = react.useState(null)
      var [version, setVersion] = react.useState(function () {
        return (window.__DSH_MASSES_VERSION__ && String(window.__DSH_MASSES_VERSION__)) || '1.0.0'
      })
      var [file, setFile] = react.useState('')
      var [dirty, setDirty] = react.useState(false)
      var [busy, setBusy] = react.useState(false)
      var [notice, setNotice] = react.useState(null)
      var [error, setError] = react.useState(null)

      /* 音频试听状态 */
      var [auditioning, setAuditioning] = react.useState(false)
      var audioRef = react.useRef(null)

      function stopAudition() {
        if (audioRef.current) {
          try { audioRef.current.pause(); audioRef.current.currentTime = 0 } catch (e) {}
        }
        setAuditioning(false)
      }

      react.useEffect(function () {
        return function () { stopAudition() }
      }, [])

      function load() {
        setError(null)
        return fetch(API, { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json() })
          .then(function (j) {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'load failed')
            setDraft(Object.assign({}, FALLBACK, j.config))
            setDirty(false)
            setFile(j.file || '')
            if (j.version) setVersion(String(j.version))
          })
          .catch(function (e) { setError('读取配置失败：' + String(e && e.message ? e.message : e)) })
      }

      react.useEffect(function () { load() }, [])

      function set(key, value) {
        setNotice(null)
        setDirty(true)
        setDraft(function (d) { return Object.assign({}, d, { [key]: value }) })
        if (key === 'musicVolume' && audioRef.current) {
          audioRef.current.volume = Math.min(1, Math.max(0, Number(value) || 0))
        }
        if (key === 'music' && !value) {
          stopAudition()
        }
      }

      function toggleAudition() {
        if (auditioning) {
          stopAudition()
          return
        }
        try {
          if (!audioRef.current) {
            audioRef.current = new Audio(BGM_URL)
            audioRef.current.addEventListener('ended', function () { setAuditioning(false) })
            audioRef.current.addEventListener('error', function () {
              setAuditioning(false)
              setError('音频试听加载失败，请确认插件已重启生效。')
            })
          }
          audioRef.current.currentTime = 0
          audioRef.current.volume = Math.min(1, Math.max(0, Number(draft && draft.musicVolume != null ? draft.musicVolume : 0.72)))
          var p = audioRef.current.play()
          setAuditioning(true)
          if (p && typeof p.catch === 'function') {
            p.catch(function () { setAuditioning(false) })
          }
        } catch (e) {
          setAuditioning(false)
        }
      }

      function save() {
        if (!draft) return
        setBusy(true); setNotice(null); setError(null)
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ patch: draft })
        })
          .then(function (r) { return r.json() })
          .then(function (j) {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'save failed')
            setDraft(j.config)
            window.__DSH_MASSES_CFG__ = j.config
            setDirty(false)
            setNotice('已保存，下次启动 DSH 立即生效。')
          })
          .catch(function (e) { setError('保存失败：' + String(e && e.message ? e.message : e)) })
          .then(function () { setBusy(false) })
      }

      function reset() {
        setBusy(true); setNotice(null); setError(null)
        stopAudition()
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset' })
        })
          .then(function (r) { return r.json() })
          .then(function (j) {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'reset failed')
            setDraft(j.config)
            window.__DSH_MASSES_CFG__ = j.config
            setDirty(false)
            setNotice('已恢复默认配置。')
          })
          .catch(function (e) { setError('恢复默认失败：' + String(e && e.message ? e.message : e)) })
          .then(function () { setBusy(false) })
      }

      function previewNow() {
        stopAudition()
        var api = window.__DSH_MASSES_API__
        if (api && typeof api.replay === 'function') {
          api.replay(draft || FALLBACK, { preview: true, durationSec: 11.0 })
          return
        }
        window.location.reload()
      }

      var versionLine = h('div', { className: '__dms_ver' }, '众生行记 · DSH 启动界面动画 · v' + version)

      if (!draft) {
        return h('div', { className: '__dms_root' },
          versionLine,
          h('div', { className: '__dms_status' }, error || '读取配置中…'),
          error ? h('div', { className: '__dms_actions' },
            h('button', { className: '__dms_btn', type: 'button', onClick: load }, '重试')
          ) : null
        )
      }

      var themeCards = [
        ['light', '白色蓝图背景', '纸白底色 + 钴蓝构造线', '__dms_swLight'],
        ['dark', '黑色蓝图背景', '深炭蓝底色 + 亮蓝构造线', '__dms_swDark'],
        ['auto', '跟随软件主题', '自动同步 DSH 深浅主题', '__dms_swAuto']
      ]

      return h('div', { className: '__dms_root' },
        versionLine,

        /* 1. 主题外观 */
        h('div', { className: '__dms_group' },
          h('div', { className: '__dms_groupTitle' }, '蓝图背景与主题'),
          h('div', { className: '__dms_themeGrid' },
            themeCards.map(function (t) {
              var active = draft.theme === t[0]
              return h('button', {
                key: t[0],
                type: 'button',
                className: '__dms_themeCard' + (active ? ' active' : ''),
                onClick: function () { set('theme', t[0]) }
              },
                h('div', { className: '__dms_swatchBar ' + t[3] }),
                h('div', { className: '__dms_themeName' }, t[1]),
                h('div', { className: '__dms_themeSub' }, t[2])
              )
            })
          ),
          h(Check, {
            label: '显示工程构造网格底纹',
            hint: '将背景纸面点阵切换为更鲜明的建筑蓝图方格网。',
            checked: draft.blueprintGrid,
            onChange: function (v) { set('blueprintGrid', v) }
          })
        ),

        /* 2. 启动音乐与试听 */
        h('div', { className: '__dms_group' },
          h('div', { className: '__dms_groupTitle' }, '启动音乐与音量'),
          h(Check, {
            label: '开启启动音乐',
            hint: '播放 00:01 → 00:17 停顿处音频；DSH 提前就绪时平滑淡出，超过 17 秒后自然停住不突兀。',
            checked: draft.music,
            onChange: function (v) { set('music', v) }
          }),
          h('div', { className: '__dms_field' },
            h('label', { className: '__dms_label' }, '音乐音量'),
            h('div', { className: '__dms_row' },
              h('input', {
                type: 'range',
                min: 0,
                max: 1,
                step: 0.02,
                disabled: !draft.music,
                value: Number(draft.musicVolume != null ? draft.musicVolume : 0.72),
                style: { flex: '1 1 200px' },
                onChange: function (e) { set('musicVolume', Number(e.target.value)) }
              }),
              h('span', { className: '__dms_status', style: { minWidth: '42px', textAlign: 'right' } },
                Math.round(Number(draft.musicVolume != null ? draft.musicVolume : 0.72) * 100) + '%'
              ),
              h('button', {
                type: 'button',
                disabled: !draft.music,
                className: '__dms_btn' + (auditioning ? ' __dms_btnPlaying' : ''),
                onClick: toggleAudition
              }, auditioning ? '■ 停止试听' : '▶ 试听')
            ),
            h('div', { className: '__dms_hint' }, '拖动滑块可实时调节试听音量。')
          )
        ),

        /* 3. 播放与退场 */
        h('div', { className: '__dms_group' },
          h('div', { className: '__dms_groupTitle' }, '播放与退场'),
          h(Check, {
            label: '启用启动界面动画',
            hint: '关闭后直接进入 DSH 主界面。',
            checked: draft.enabled,
            onChange: function (v) { set('enabled', v) }
          }),
          h('div', { className: '__dms_field' },
            h('label', { className: '__dms_label' }, '播放时机'),
            h(Select, {
              value: draft.mode,
              options: [
                ['session', '每次打开会话播放一次'],
                ['daily', '每天首次打开播放'],
                ['always', '每次刷新 / 打开都播放']
              ],
              onChange: function (v) { set('mode', v) }
            })
          ),
          h('div', { className: '__dms_field' },
            h('label', { className: '__dms_label' }, '谢幕转场风格'),
            h(Select, {
              value: draft.exitStyle,
              options: [
                ['wipe', '斜向光扫（Wipe）'],
                ['mosaic', '像素定格切场（Mosaic）'],
                ['scan', '水平扫描带（Scan）']
              ],
              onChange: function (v) { set('exitStyle', v) }
            })
          ),
          h(Check, {
            label: '显示左下角极细进度条',
            hint: '独立于画面生长的极简加载指示器；关闭后画面更纯粹。',
            checked: draft.showLoader,
            onChange: function (v) { set('showLoader', v) }
          }),
          h(Check, {
            label: '允许跳过（右上角 SKIP / Esc 键）',
            checked: draft.allowSkip,
            onChange: function (v) { set('allowSkip', v) }
          })
        ),

        /* 底部固定操作栏 */
        h('div', { className: '__dms_actionsSticky' },
          h('div', { className: '__dms_actions' },
            h('button', { type: 'button', className: '__dms_btn __dms_btnPrimary', disabled: busy, onClick: save }, busy ? '处理中…' : '保存'),
            h('button', { type: 'button', className: '__dms_btn', onClick: previewNow }, '▶ 立即预览'),
            h('button', { type: 'button', className: '__dms_btn', disabled: busy, onClick: reset }, '恢复默认'),
            h('button', { type: 'button', className: '__dms_btn', disabled: busy, onClick: load }, '放弃修改'),
            dirty ? h('span', { className: '__dms_dirty' }, '● 未保存') : null,
            notice ? h('span', { className: '__dms_ok' }, notice) : null,
            error ? h('span', { className: '__dms_err' }, error) : null
          ),
          file ? h('div', { className: '__dms_hint' }, '配置文件：' + file) : null
        )
      )
    }

    /* ── 桌面端自举兜底（Host tapIndex 未生效时自动拉起） ──────────────── */
    function selfBoot() {
      try {
        if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) return
        if (window.__DSH_MASSES_BOOT__ || window.__DSH_MASSES_CFG__ || window.__DSH_MASSES_FAILED__) return
        if (document.getElementById('dsh-masses-root')) return
        window.__DSH_MASSES_BOOT__ = 'client'
        fetch(API, { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json() })
          .then(function (j) { return j && j.ok === true ? j.config : null })
          .catch(function () { return null })
          .then(function (cfg) {
            cfg = Object.assign({}, FALLBACK, cfg || {})
            if (!cfg.enabled) return
            var today = new Date().toISOString().slice(0, 10)
            try {
              if (cfg.mode === 'session' && sessionStorage.getItem('dsh-masses-startup:shown') === '1') return
              if (cfg.mode === 'daily' && localStorage.getItem('dsh-masses-startup:day') === today) return
            } catch (e) {}
            window.__DSH_MASSES_CFG__ = cfg
            var link = document.createElement('link')
            link.rel = 'stylesheet'
            link.href = ROUTE + '/splash.css'
            document.head.appendChild(link)
            var sc = document.createElement('script')
            sc.src = ROUTE + '/splash.js?t=' + Date.now()
            document.head.appendChild(sc)
          })
      } catch (e) {}
    }

    var inject = ['slots']

    function apply(ctx) {
      selfBoot()
      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register(
          { name: 'settings.section', id: 'masses-startup', order: 27, label: '众生行记启动页' },
          function () { return h(Panel, {}) }
        )
      })
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  }
})
