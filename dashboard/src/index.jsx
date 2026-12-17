/* 奇門遁甲 — Hermes Web UI dashboard plugin entry (IIFE).
 * Registers the interactive page as the `qimen` tab (/qimen).
 */
import { createQimenApp } from './app.jsx'

const SDK = window.__HERMES_PLUGIN_SDK__ || {}
if (SDK.React && window.__HERMES_PLUGINS__ && typeof window.__HERMES_PLUGINS__.register === 'function') {
  const fetchJSON = SDK.fetchJSON || ((url, init) =>
    fetch(url, Object.assign({ credentials: 'same-origin' }, init)).then((res) => {
      if (!res.ok) return res.text().then((t) => { throw new Error(res.status + ': ' + t) })
      return res.json()
    })
  )
  const authedFetch = SDK.authedFetch || ((url, init) =>
    fetch(url, Object.assign({ credentials: 'same-origin' }, init))
  )
  const hooks = SDK.hooks || {}
  const Page = createQimenApp({
    React: SDK.React,
    hooks: {
      useState: hooks.useState || SDK.React.useState,
      useEffect: hooks.useEffect || SDK.React.useEffect,
      useMemo: hooks.useMemo || SDK.React.useMemo,
      useRef: hooks.useRef || SDK.React.useRef,
      useCallback: hooks.useCallback || SDK.React.useCallback
    },
    fetchJSON,
    authedFetch
  })
  window.__HERMES_PLUGINS__.register('qimen', Page)
}
