/**
 * 奇門遁甲 — Hermes desktop app plugin (/qimen).
 *
 * Shares dashboard/src/app.jsx with the web UI dashboard plugin. Data goes
 * through ctx.rest (namespace /api/plugins/qimen) — no external link, no iframe.
 */
import React from 'react'
import { host, PALETTE_AREA, ROUTES_AREA, SIDEBAR_NAV_AREA } from '@hermes/plugin-sdk'
import { createQimenApp } from '../../dashboard/src/app.jsx'
import cssText from '../../dashboard/dist/style.css'

let rest = null

function toPath(url) {
  const u = String(url || '')
  const prefix = '/api/plugins/qimen'
  return u.indexOf(prefix) === 0 ? (u.slice(prefix.length) || '/') : u
}

async function fetchJSON(url, init = {}) {
  if (!rest) throw new Error('奇門後端未準備好')
  const opts = {}
  if (init && init.method) opts.method = init.method
  if (init && init.body) {
    try {
      opts.body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body
    } catch (e) {
      opts.body = init.body
    }
  }
  return rest(toPath(url), opts)
}

async function authedFetch(url) {
  if (!rest) throw new Error('奇門後端未準備好')
  const data = await rest(toPath(url))
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
  return new Response(blob, { status: 200, headers: { 'Content-Type': 'application/json' } })
}

const QimenPage = createQimenApp({
  React,
  hooks: {
    useState: React.useState,
    useEffect: React.useEffect,
    useMemo: React.useMemo,
    useRef: React.useRef,
    useCallback: React.useCallback
  },
  fetchJSON,
  authedFetch
})

function QimenDesktopPage() {
  return React.createElement('div', { className: 'qm-desktop-shell' }, React.createElement(QimenPage, {}))
}

function injectStyle() {
  if (typeof document === 'undefined' || document.getElementById('qimen-page-css')) return
  const style = document.createElement('style')
  style.id = 'qimen-page-css'
  style.textContent = cssText + `
.qm-desktop-shell {
  --midground: var(--ui-text-primary, var(--color-text-primary, #ececee));
  --background-base: var(--ui-bg-primary, var(--color-background, #101012));
  height: 100%;
  overflow-y: auto;
  padding: 14px 22px 48px;
  box-sizing: border-box;
}
.qm-desktop-shell .qm-palace { background: var(--ui-bg-card, var(--qm-card)); }
.qm-desktop-shell .qm-dict-card,
.qm-desktop-shell .qm-panel,
.qm-desktop-shell .qm-god,
.qm-desktop-shell .qm-how-card { background: var(--ui-bg-card, var(--qm-card)); }
`
  document.head.appendChild(style)
}

export default {
  id: 'qimen',
  name: '奇門遁甲',
  description: '奇門遁甲：時家／月家排盤、九宮八門九星八神、用神解讀、吉時掃描與典籍。',
  register(ctx) {
    rest = ctx.rest
    injectStyle()
    if (ctx.onDispose) {
      ctx.onDispose(() => { rest = null })
    }
    ctx.register({
      id: 'route',
      area: ROUTES_AREA,
      title: '奇門遁甲',
      data: { path: '/qimen' },
      render: () => React.createElement(QimenDesktopPage, {})
    })
    ctx.register({
      id: 'nav',
      area: SIDEBAR_NAV_AREA,
      data: { path: '/qimen', label: '奇門遁甲', codicon: 'compass' }
    })
    ctx.register({
      id: 'open',
      area: PALETTE_AREA,
      data: {
        id: 'qimen:open',
        label: '開啟奇門遁甲頁面',
        keywords: ['qimen', 'qmdj', '奇門', '遁甲', '九宮', '擇時'],
        run: () => host.navigate('/qimen')
      }
    })
  }
}
