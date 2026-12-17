/* 奇門遁甲 — shared interactive app factory.
 *
 * Used by both hosts:
 *   - dashboard/src/index.jsx  (Hermes Web UI dashboard plugin, IIFE)
 *   - ../desktop/src/plugin.jsx (Hermes desktop app plugin, ESM)
 *
 * Environment injected by the host entry: { React, hooks, fetchJSON, authedFetch }.
 * Data comes from /api/plugins/qimen/* (plugin_api.py -> engine.py).
 */
export function createQimenApp(env) {
  const React = env.React;
  const hooks = env.hooks;
  const fetchJSON = env.fetchJSON;
  const h = React.createElement;
  const Fragment = React.Fragment;
  const { useState, useEffect, useMemo, useRef, useCallback } = hooks;

  const API = '/api/plugins/qimen';
  const NUM_ZH = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八', 9: '九' };
  const GRID = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
  const SANQI = ['乙', '丙', '丁'];

  const GRADE_CLASS = { '上吉': 'top', '吉': 'good', '平': 'plain', '不宜': 'bad' };
  const KIND_CLASS = { '吉': 'good', '凶': 'bad', '中': 'plain' };

  function api(path, params) {
    const q = Object.keys(params || {})
      .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
      .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
      .join('&');
    return fetchJSON(API + path + (q ? '?' + q : ''));
  }

  function cls() {
    return Array.from(arguments).filter(Boolean).join(' ');
  }

  // ---------------------------------------------------------------- small ui

  function Loading(props) {
    return h('div', { className: 'qm-loading' },
      h('span', { className: 'qm-spinner', 'aria-hidden': true }),
      h('span', null, props.label || '載入中…'));
  }

  function ErrorBox(props) {
    return h('div', { className: 'qm-error', role: 'alert' },
      h('span', null, '⚠ ' + props.text),
      props.onRetry ? h('button', { type: 'button', className: 'qm-btn qm-btn-sm', onClick: props.onRetry }, '重試') : null);
  }

  function Chip(props) {
    return h('span', { className: cls('qm-chip', props.tone && 'qm-chip-' + props.tone, props.className), title: props.title },
      props.children);
  }

  function SectionTitle(props) {
    return h('div', { className: 'qm-sec-head' },
      h('h2', { className: 'qm-sec-title' }, props.title),
      props.sub ? h('span', { className: 'qm-sec-sub' }, props.sub) : null);
  }

  // ---------------------------------------------------------------- palace cell + board

  function PalaceCell(props) {
    const p = props.palace;
    const selected = props.selected === p.num;
    const highlight = props.highlight && props.highlight.indexOf(p.num) >= 0;
    if (p.is_center) {
      return h('div', {
        className: cls('qm-palace', 'qm-palace-center', selected && 'sel', highlight && 'hl'),
        onClick: props.onSelect, role: 'button', tabIndex: 0,
      },
        h('div', { className: 'qm-pc-top' },
          h('span', { className: 'qm-palace-name' }, '中五宮'),
          h('span', { className: 'qm-palace-num' }, '5')),
        h('div', { className: 'qm-center-stem' },
          h('span', { className: 'qm-stem-small' }, '地盤'),
          h('span', { className: 'qm-earth-big' }, p.earth_stem)),
        h('div', { className: 'qm-center-note' }, '中五宮 · ' + p.element),
        h('div', { className: 'qm-center-note qm-dim' }, '天禽寄坤二宮'));
    }
    const heaven = p.heaven_stem || '';
    const extra = p.heaven_extra || '';
    return h('div', {
      className: cls('qm-palace', selected && 'sel', highlight && 'hl', p.void && 'is-void'),
      onClick: props.onSelect, role: 'button', tabIndex: 0,
      onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); props.onSelect(); } },
    },
      h('div', { className: 'qm-pc-top' },
        h('span', { className: cls('qm-deity', 'kind-' + ((p.deity_info && p.deity_info.class) || 'plain')) }, p.deity || ''),
        h('span', { className: 'qm-palace-name' }, p.name + '宮'),
        h('span', { className: 'qm-palace-num' }, String(p.num))),
      h('div', { className: 'qm-pc-body' },
        h('div', { className: 'qm-stems' },
          h('div', { className: 'qm-heaven-line' },
            h('span', { className: cls('qm-heaven-stem', SANQI.indexOf(heaven) >= 0 && 'sanqi') }, heaven),
            extra ? h('span', { className: cls('qm-heaven-extra', SANQI.indexOf(extra) >= 0 && 'sanqi') }, '+' + extra) : null),
          h('div', { className: 'qm-earth-line' },
            h('span', { className: 'qm-stem-tag' }, '地'),
            h('span', { className: 'qm-earth-stem' }, p.earth_stem))),
        h('div', { className: 'qm-pc-mid' },
          h('div', { className: cls('qm-star', 'kind-' + ((p.star_info && p.star_info.class) || 'plain')) },
            p.star || '', p.star_extra ? h('span', { className: 'qm-star-extra' }, '・' + p.star_extra) : null),
          h('div', { className: cls('qm-door', 'kind-' + ((p.door_info && p.door_info.class) || 'plain')) },
            p.door || ''))),
      h('div', { className: 'qm-pc-marks' },
        p.void ? h('span', { className: 'qm-mark qm-mark-void' }, '空亡') : null,
        p.horse ? h('span', { className: 'qm-mark qm-mark-horse' }, '馬') : null,
        p.is_zhishi ? h('span', { className: 'qm-mark qm-mark-envoy', title: '值使門所在宮' }, '值使') : null,
        p.is_zhifu ? h('span', { className: 'qm-mark qm-mark-chief', title: '值符星所在宮' }, '值符') : null),
      h('div', { className: 'qm-pc-dir' }, p.dir + ' · ' + p.element),
      p.formations && p.formations.length ? h('div', { className: 'qm-pc-formations' },
        p.formations.slice(0, 2).map((f, i) => h('span', {
          key: i, className: cls('qm-fchip', 'kind-' + KIND_CLASS[f.kind]),
        }, f.zh))) : null,
      p.stem_combo ? h('div', { className: 'qm-pc-combo', title: p.stem_combo.en }, p.stem_combo.zh) : null);
  }

  function ChartBoard(props) {
    const chart = props.chart;
    const selected = props.selected;
    const byNum = useMemo(() => {
      const m = {};
      (chart.palaces || []).forEach((p) => { m[p.num] = p; });
      return m;
    }, [chart]);
    return h('div', { className: 'qm-board', role: 'grid', 'aria-label': '奇門九宮盤' },
      GRID.map((row, ri) => row.map((num) => h(PalaceCell, {
        key: num,
        palace: byNum[num],
        selected: selected,
        highlight: props.highlight,
        onSelect: () => props.onSelect(num),
      }))));
  }

  function PalaceDetail(props) {
    const p = props.palace;
    if (!p) {
      return h('div', { className: 'qm-detail-empty' },
        h('div', { className: 'qm-detail-empty-icon' }, '☰'),
        h('p', null, '點選九宮中任何一宮，查看該宮的八神、九星、八門、天地盤干、格局與解讀。'));
    }
    const combo = p.stem_combo;
    const stems = props.stemsInfo || {};
    const hinfo = stems[p.heaven_stem];
    const einfo = stems[p.earth_stem];
    return h('div', { className: 'qm-detail' },
      h('div', { className: 'qm-detail-head' },
        h('div', null,
          h('div', { className: 'qm-detail-kicker' }, p.dir + ' · ' + p.element + ' · ' + (p.branches || '中宮')),
          h('h3', { className: 'qm-detail-title' }, p.name + NUM_ZH[p.num] + '宮'),
          h('p', { className: 'qm-detail-note' }, p.note)),
        h('div', { className: 'qm-detail-badges' },
          h('span', { className: 'qm-badge' }, '宮氣 ' + p.palace_strength),
          h('span', { className: 'qm-badge' }, '五行 ' + p.element))),
      p.tags && p.tags.length ? h('div', { className: 'qm-detail-tags' },
        p.tags.map((t, i) => h(Chip, { key: i, tone: 'accent' }, t))) : null,
      p.is_center ? h('p', { className: 'qm-p', }, '中五宮不立八門九星；天禽星寄坤二宮，中宮地盤干隨坤宮天盤旋轉（寄干）。') : h('div', { className: 'qm-comp-grid' },
        h('div', { className: 'qm-comp' },
          h('span', { className: 'qm-comp-label' }, '八神'),
          h('span', { className: cls('qm-comp-val', 'kind-' + ((p.deity_info && p.deity_info.class) || 'plain')) }, p.deity || '—'),
          h('span', { className: 'qm-comp-sub' }, p.deity_info ? p.deity_info.en : '')),
        h('div', { className: 'qm-comp' },
          h('span', { className: 'qm-comp-label' }, '九星'),
          h('span', { className: cls('qm-comp-val', 'kind-' + ((p.star_info && p.star_info.class) || 'plain')) }, (p.star || '—') + (p.star_extra ? ' / ' + p.star_extra : '')),
          h('span', { className: 'qm-comp-sub' }, (p.star_info && p.star_info.en) || '')),
        h('div', { className: 'qm-comp' },
          h('span', { className: 'qm-comp-label' }, '八門'),
          h('span', { className: cls('qm-comp-val', 'kind-' + ((p.door_info && p.door_info.class) || 'plain')) }, p.door || '—'),
          h('span', { className: 'qm-comp-sub' }, (p.door_info && p.door_info.en) || '')),
        h('div', { className: 'qm-comp' },
          h('span', { className: 'qm-comp-label' }, '門宮關係'),
          h('span', { className: 'qm-comp-val qm-small' }, (p.door_states || []).join('、') || '—'),
          h('span', { className: 'qm-comp-sub' }, p.door_states && p.door_states.length > 1 ? '門與宮位五行關係' : '')),
        h('div', { className: 'qm-comp' },
          h('span', { className: 'qm-comp-label' }, '天盤干'),
          h('span', { className: cls('qm-comp-val', SANQI.indexOf(p.heaven_stem) >= 0 && 'sanqi') },
            (p.heaven_stem || '—') + (p.heaven_extra ? ' + ' + p.heaven_extra : '')),
          h('span', { className: 'qm-comp-sub' }, hinfo ? (hinfo.en + ' · ' + hinfo.element) : '')),
        h('div', { className: 'qm-comp' },
          h('span', { className: 'qm-comp-label' }, '地盤干'),
          h('span', { className: 'qm-comp-val' }, p.earth_stem || '—'),
          h('span', { className: 'qm-comp-sub' }, einfo ? (einfo.en + ' · ' + einfo.element) : ''))),
      h('div', { className: 'qm-strength-row' },
        p.strength && p.strength.door ? h(Chip, null, '門氣：' + p.strength.door) : null,
        p.strength && p.strength.star ? h(Chip, null, '星氣：' + p.strength.star) : null,
        p.void ? h(Chip, { tone: 'bad' }, '空亡：力量減弱') : null,
        p.horse ? h(Chip, { tone: 'warn' }, '馬星：主移動') : null,
        p.is_zhishi ? h(Chip, { tone: 'accent' }, '值使門') : null,
        p.is_zhifu ? h(Chip, { tone: 'accent' }, '值符星') : null),
      combo ? h('div', { className: 'qm-block' },
        h('div', { className: 'qm-block-title' }, '十干剋應 · 天盤' + combo.key[0] + '加地盤' + combo.key[1]),
        h('div', { className: 'qm-combo-head' },
          h('span', { className: 'qm-combo-zh' }, combo.zh),
          h('span', { className: 'qm-combo-en' }, combo.en),
          h(Chip, { tone: combo.level === '吉' ? 'good' : combo.level === '凶' ? 'bad' : 'plain' }, combo.level)),
        h('p', { className: 'qm-block-desc' }, combo.desc)) : null,
      p.formations && p.formations.length ? h('div', { className: 'qm-block' },
        h('div', { className: 'qm-block-title' }, '格局（' + p.formations.length + '）'),
        p.formations.map((f, i) => h('div', { key: i, className: 'qm-formation' },
          h('div', { className: 'qm-formation-head' },
            h('span', { className: cls('qm-formation-zh', 'kind-' + KIND_CLASS[f.kind]) }, f.zh),
            h('span', { className: 'qm-formation-en' }, f.en),
            h(Chip, { tone: f.kind === '吉' ? 'good' : f.kind === '凶' ? 'bad' : 'plain' }, f.kind)),
          h('p', { className: 'qm-block-desc' }, f.desc)))) : null);
  }

  function Legend() {
    return h('div', { className: 'qm-legend' },
      h('span', { className: 'qm-legend-item' }, h('i', { className: 'qm-dot kind-good' }), '神／星／門 吉'),
      h('span', { className: 'qm-legend-item' }, h('i', { className: 'qm-dot kind-plain' }), '中平'),
      h('span', { className: 'qm-legend-item' }, h('i', { className: 'qm-dot kind-bad' }), '凶'),
      h('span', { className: 'qm-legend-item' }, h('i', { className: 'qm-dot kind-sanqi' }), '天盤三奇（金）'),
      h('span', { className: 'qm-legend-item' }, h('i', { className: 'qm-dot kind-void' }), '空亡'),
      h('span', { className: 'qm-legend-item' }, h('i', { className: 'qm-dot kind-horse' }), '馬星'),
      h('span', { className: 'qm-legend-item qm-legend-note' }, '格局標籤：綠＝吉格、紅＝凶格'));
  }

  function ChartFacts(props) {
    const chart = props.chart;
    const flags = chart.flags || [];
    return h(Fragment, null,
      h('div', { className: 'qm-facts' },
      h('div', { className: 'qm-fact qm-fact-main' },
        h('span', { className: 'qm-fact-k' }, '局'),
        h('span', { className: 'qm-fact-v' }, chart.structure_label),
        h('span', { className: 'qm-fact-s' }, chart.solar_term.name + '（' + chart.solar_term.en + '）· ' + chart.yuan + '元 · 符頭' + chart.fu_tou)),
      h('div', { className: 'qm-fact' },
        h('span', { className: 'qm-fact-k' }, '四柱'),
        h('span', { className: 'qm-fact-v qm-pillars' },
          ['年', '月', '日', '時'].map((lab, i) => {
            const gz = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour][i];
            return h('span', { key: i, className: 'qm-pillar' },
              h('i', { className: 'qm-pillar-k' }, lab),
              h('b', null, gz[0]), h('em', null, gz[1]));
          })),
        h('span', { className: 'qm-fact-s' }, chart.lunar)),
      h('div', { className: 'qm-fact' },
        h('span', { className: 'qm-fact-k' }, '符首 / 旬'),
        h('span', { className: 'qm-fact-v' }, chart.fushou + ' · ' + chart.pillar_used.xun),
        h('span', { className: 'qm-fact-s' }, '值符星：' + chart.zhifu_star + '（' + chart.palaces.find((p) => p.num === chart.zhifu_star_palace).name + '宮）')),
      h('div', { className: 'qm-fact' },
        h('span', { className: 'qm-fact-k' }, '值使'),
        h('span', { className: 'qm-fact-v' }, chart.zhishi_door),
        h('span', { className: 'qm-fact-s' }, '落' + chart.palaces.find((p) => p.num === chart.zhishi_palace).name + '宮 · 時干' + chart.pillar_used.stem)),
      h('div', { className: 'qm-fact' },
        h('span', { className: 'qm-fact-k' }, '空亡 / 馬星'),
        h('span', { className: 'qm-fact-v' }, chart.kongwang.branches.join('') + ' · 馬' + chart.horse.branch),
        h('span', { className: 'qm-fact-s' }, '空亡宮：' + chart.kongwang.palaces.map((n) => NUM_ZH[n] + '宮').join('、') + ' · 馬星落' + NUM_ZH[chart.horse.palace] + '宮'))),
      flags.length ? h('div', { className: 'qm-flags' },
        flags.map((f, i) => h('span', { key: i, className: cls('qm-flag', 'kind-' + KIND_CLASS[f.kind]), title: f.text }, f.zh))) : null);
  }

  function QuickJump(props) {
    const chart = props.chart;
    const items = [
      { key: 'day', label: '日干·自己', palace: chart.stem_locations.day.palace, stem: chart.stem_locations.day.stem },
      { key: 'hour', label: '時干·事情', palace: chart.stem_locations.hour.palace, stem: chart.stem_locations.hour.stem },
      { key: 'month', label: '月干·對手', palace: chart.stem_locations.month.palace, stem: chart.stem_locations.month.stem },
      { key: 'year', label: '年干·環境', palace: chart.stem_locations.year.palace, stem: chart.stem_locations.year.stem },
      { key: 'zhifu', label: '值符 ' + chart.zhifu_star, palace: chart.zhifu_star_palace },
      { key: 'zhishi', label: '值使 ' + chart.zhishi_door, palace: chart.zhishi_palace },
      { key: 'horse', label: '馬星', palace: chart.horse.palace },
    ];
    return h('div', { className: 'qm-jump' },
      h('span', { className: 'qm-jump-label' }, '快速定位'),
      items.map((it) => h('button', {
        key: it.key, type: 'button',
        className: cls('qm-jump-btn', props.selected === it.palace && 'active'),
        onClick: () => props.onSelect(it.palace),
      }, it.label + (it.stem ? '（' + it.stem + '）' : '') + ' → ' + NUM_ZH[it.palace] + '宮')));
  }

  function Directions(props) {
    const chart = props.chart;
    const best = chart.best_palaces || [];
    const worst = chart.worst_palaces || [];
    return h('div', { className: 'qm-directions' },
      best.length ? h('div', { className: 'qm-dir-col' },
        h('div', { className: 'qm-dir-title' }, '有利方位'),
        best.map((b, i) => h('button', {
          key: i, type: 'button', className: 'qm-dir-item',
          onClick: () => props.onSelect(b.num),
        },
          h('span', { className: 'qm-dir-name' }, b.dir + ' · ' + b.name + '宮'),
          h('span', { className: 'qm-dir-reason' }, b.reason)))) : null,
      worst.length ? h('div', { className: 'qm-dir-col' },
        h('div', { className: 'qm-dir-title' }, '避開方位'),
        worst.map((w, i) => h('button', {
          key: i, type: 'button', className: 'qm-dir-item qm-dir-bad',
          onClick: () => props.onSelect(w.num),
        },
          h('span', { className: 'qm-dir-name' }, w.dir + ' · ' + w.name + '宮'),
          h('span', { className: 'qm-dir-reason' }, (w.door || '') + ' · 氣弱')))) : null);
  }

  // ---------------------------------------------------------------- chart tab

  function ChartTab(props) {
    const chart = props.chart;
    const [selected, setSelected] = useState(null);
    useEffect(() => { setSelected(null); }, [chart && chart.input && chart.input.dt, chart && chart.input && chart.input.mode]);
    const byNum = useMemo(() => {
      const m = {};
      (chart.palaces || []).forEach((p) => { m[p.num] = p; });
      return m;
    }, [chart]);
    return h(Fragment, null,
      h(ChartFacts, { chart }),
      h('div', { className: 'qm-chart-layout' },
        h('div', { className: 'qm-board-col' },
          h('div', { className: 'qm-board-note' }, '九宮方位：上南下北 · 左東右西（巽東南 · 離南 · 坤西南 · 震東 · 兌西 · 艮東北 · 坎北 · 乾西北）'),
          h(ChartBoard, { chart, selected, onSelect: setSelected }),
          h(Legend),
          h(QuickJump, { chart, selected, onSelect: setSelected }),
          h(Directions, { chart, onSelect: setSelected })),
        h('aside', { className: 'qm-aside' },
          h(PalaceDetail, { palace: selected != null ? byNum[selected] : null, stemsInfo: props.stemsInfo }))));
  }

  // ---------------------------------------------------------------- interpret tab

  function VerdictBanner(props) {
    const r = props.reading;
    const v = r.verdict;
    const tone = v === '順' ? 'good' : v === '需謹慎' ? 'bad' : 'plain';
    return h('div', { className: 'qm-verdict qm-verdict-' + tone },
      h('div', { className: 'qm-verdict-top' },
        h('span', { className: 'qm-verdict-grade' }, v),
        h('div', null,
          h('div', { className: 'qm-verdict-cat' }, r.category_label + ' · ' + r.category_en),
          h('div', { className: 'qm-verdict-head' }, r.headline)),
        h('span', { className: 'qm-verdict-score', title: '規則式綜合分數' }, (r.score > 0 ? '+' : '') + r.score)),
      h('p', { className: 'qm-verdict-intro' }, r.intro));
  }

  function GodCard(props) {
    const g = props.god;
    const tone = g.score >= 3 ? 'good' : g.score <= -2 ? 'bad' : 'plain';
    return h('div', { className: 'qm-god qm-god-' + tone },
      h('div', { className: 'qm-god-head' },
        h('div', null,
          h('div', { className: 'qm-god-label' }, g.label),
          h('div', { className: 'qm-god-palace' }, g.palace_label + ' · ' + g.strength + ' · ' + g.element)),
        h('span', { className: cls('qm-god-score', 'kind-' + tone) }, (g.score > 0 ? '+' : '') + g.score)),
      h('div', { className: 'qm-god-comps' },
        g.deity ? h(Chip, null, '神 ' + g.deity) : null,
        g.star ? h(Chip, null, '星 ' + g.star + (g.star_extra ? '・' + g.star_extra : '')) : null,
        g.door ? h(Chip, null, '門 ' + g.door) : null,
        g.heaven_stem ? h(Chip, { tone: SANQI.indexOf(g.heaven_stem) >= 0 ? 'accent' : null }, '天 ' + g.heaven_stem + (g.heaven_extra ? '+' + g.heaven_extra : '')) : null,
        h(Chip, null, '地 ' + g.earth_stem),
        g.void ? h(Chip, { tone: 'bad' }, '空亡') : null,
        g.horse ? h(Chip, { tone: 'warn' }, '馬星') : null),
      g.formations && g.formations.length ? h('div', { className: 'qm-god-forms' },
        g.formations.map((f, i) => h(Chip, { key: i, tone: f.kind === '吉' ? 'good' : 'bad' }, f.zh))) : null,
      g.stem_combo ? h('div', { className: 'qm-god-combo' },
        '十干剋應：' + g.stem_combo.zh + '（' + g.stem_combo.level + '）') : null,
      g.strengths.length ? h('ul', { className: 'qm-list qm-list-good' },
        g.strengths.slice(0, 2).map((t, i) => h('li', { key: i }, t))) : null,
      g.cautions.length ? h('ul', { className: 'qm-list qm-list-bad' },
        g.cautions.slice(0, 2).map((t, i) => h('li', { key: i }, t))) : null,
      h('div', { className: 'qm-god-rel' }, '與日干宮：' + g.relation_text));
  }

  function InterpretTab(props) {
    const meta = props.meta;
    const [category, setCategory] = useState('general');
    const [state, setState] = useState({ loading: true, data: null, error: null });
    const load = useCallback(() => {
      setState({ loading: true, data: state.data, error: null });
      api('/interpret', { dt: props.dtParam, tz: props.tz, mode: props.mode, category })
        .then((d) => setState({ loading: false, data: d, error: null }))
        .catch((e) => setState({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, [props.dtParam, props.tz, props.mode, category]);
    useEffect(() => { load(); }, [load]);

    const r = state.data;
    return h('div', { className: 'qm-stack' },
      h('div', { className: 'qm-cat-pills' },
        (meta.categories || []).map((c) => h('button', {
          key: c.id, type: 'button',
          className: cls('qm-pill', category === c.id && 'active'),
          onClick: () => setCategory(c.id),
        }, c.label))),
      state.loading && !r ? h(Loading, { label: '正在以用神規則解讀…' }) : null,
      state.error ? h(ErrorBox, { text: state.error, onRetry: load }) : null,
      r ? h(Fragment, null,
        h(VerdictBanner, { reading: r }),
        h('div', { className: 'qm-vs' },
          h('div', { className: 'qm-vs-card' },
            h('span', { className: 'qm-vs-k' }, '自己 · 日干' + r.self_vs_event.self.stem),
            h('span', { className: 'qm-vs-v' }, r.self_vs_event.self.name + NUM_ZH[r.self_vs_event.self.palace_num] + '宮（' + r.self_vs_event.self.dir + '·' + r.self_vs_event.self.element + '）')),
          h('div', { className: 'qm-vs-arrow' },
            h('span', { className: 'qm-vs-rel' }, r.self_vs_event.verdict),
            h('span', { className: 'qm-vs-text' }, r.self_vs_event.text)),
          h('div', { className: 'qm-vs-card' },
            h('span', { className: 'qm-vs-k' }, '事情 · 時干' + r.self_vs_event.event.stem),
            h('span', { className: 'qm-vs-v' }, r.self_vs_event.event.name + NUM_ZH[r.self_vs_event.event.palace_num] + '宮（' + r.self_vs_event.event.dir + '·' + r.self_vs_event.event.element + '）'))),
        h(SectionTitle, { title: '用神落宮', sub: '規則式：以工具計算落宮、旺衰、生剋與格局' }),
        h('div', { className: 'qm-gods' },
          (r.gods || []).map((g, i) => h(GodCard, { key: i, god: g }))),
        h('div', { className: 'qm-three' },
          h('div', { className: 'qm-panel qm-panel-good' },
            h('div', { className: 'qm-panel-title' }, '有利因素'),
            (r.strengths && r.strengths.length) ? h('ul', { className: 'qm-list' }, r.strengths.map((t, i) => h('li', { key: i }, t)))
              : h('p', { className: 'qm-dim' }, '盤面未見明顯吉象，宜守、宜累積。')),
          h('div', { className: 'qm-panel qm-panel-bad' },
            h('div', { className: 'qm-panel-title' }, '需要留意'),
            (r.cautions && r.cautions.length) ? h('ul', { className: 'qm-list' }, r.cautions.map((t, i) => h('li', { key: i }, t)))
              : h('p', { className: 'qm-dim' }, '未見明顯凶象；仍須看空亡與時機。')),
          h('div', { className: 'qm-panel' },
            h('div', { className: 'qm-panel-title' }, '建議與方位'),
            h('ul', { className: 'qm-list' }, (r.advice || []).map((t, i) => h('li', { key: i }, t))),
            r.flags && r.flags.length ? h('div', { className: 'qm-flags-row' },
              r.flags.map((f, i) => h('span', { key: i, className: cls('qm-flag', 'kind-' + KIND_CLASS[f.kind]), title: f.text }, f.zh))) : null)),
        h('p', { className: 'qm-disclaimer' }, r.disclaimer)) : null);
  }

  // ---------------------------------------------------------------- auspicious times tab

  function TimeTab(props) {
    const meta = props.meta;
    const [purpose, setPurpose] = useState('general');
    const [startDate, setStartDate] = useState((props.date || '').slice(0, 10));
    const [days, setDays] = useState(3);
    const [hourFrom, setHourFrom] = useState(7);
    const [hourTo, setHourTo] = useState(23);
    const [state, setState] = useState({ loading: false, data: null, error: null });
    useEffect(() => { setStartDate((props.date || '').slice(0, 10)); }, [props.date]);
    const scan = useCallback(() => {
      setState({ loading: true, data: state.data, error: null });
      api('/auspicious', { date: startDate, days, purpose, tz: props.tz, hour_from: hourFrom, hour_to: hourTo, limit: 14 })
        .then((d) => setState({ loading: false, data: d, error: null }))
        .catch((e) => setState({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, [startDate, days, purpose, props.tz, hourFrom, hourTo]);
    useEffect(() => { scan(); /* eslint-disable-next-line */ }, [purpose, props.tz]);

    const r = state.data;
    return h('div', { className: 'qm-stack' },
      h('div', { className: 'qm-scan-controls' },
        h('label', { className: 'qm-field' }, h('span', null, '用途'),
          h('select', { value: purpose, onChange: (e) => setPurpose(e.target.value) },
            (meta.purposes || []).map((p) => h('option', { key: p.id, value: p.id }, p.label)))),
        h('label', { className: 'qm-field' }, h('span', null, '起始日期'),
          h('input', { type: 'date', value: startDate, onChange: (e) => setStartDate(e.target.value) })),
        h('label', { className: 'qm-field qm-field-sm' }, h('span', null, '日數'),
          h('select', { value: days, onChange: (e) => setDays(Number(e.target.value)) },
            [1, 2, 3, 5, 7, 14].map((n) => h('option', { key: n, value: n }, n + ' 日')))),
        h('label', { className: 'qm-field qm-field-sm' }, h('span', null, '由'),
          h('select', { value: hourFrom, onChange: (e) => setHourFrom(Number(e.target.value)) },
            [0, 5, 7, 9, 11, 13].map((n) => h('option', { key: n, value: n }, n + ':00')))),
        h('label', { className: 'qm-field qm-field-sm' }, h('span', null, '至'),
          h('select', { value: hourTo, onChange: (e) => setHourTo(Number(e.target.value)) },
            [15, 17, 19, 21, 23, 24].filter((n) => n > hourFrom).map((n) => h('option', { key: n, value: n }, n + ':00')))),
        h('button', { type: 'button', className: 'qm-btn qm-btn-primary', onClick: scan, disabled: state.loading },
          state.loading ? '掃描中…' : '掃描吉時')),
      state.loading && !r ? h(Loading, { label: '正在逐個時辰起盤評分…' }) : null,
      state.error ? h(ErrorBox, { text: state.error, onRetry: scan }) : null,
      r ? h(Fragment, null,
        h('div', { className: 'qm-scan-summary' },
          h('span', null, r.start_date + ' 起 ' + r.days + ' 日 · ' + r.purpose_label + ' · 共 ' + r.count + ' 個時辰 · 吉／上吉 ' + r.good_count + ' 個')),
        h('div', { className: 'qm-sec-head' },
          h('h2', { className: 'qm-sec-title' }, '掃描結果'),
          h('span', { className: 'qm-sec-sub' }, '按評分由高至低；點「套用」即起該時辰盤')),
        h('div', { className: 'qm-times' },
          (r.results || []).map((t, i) => {
            const sideKids = [];
            if (props.onUse) {
              sideKids.push(h('button', {
                key: 'use', type: 'button', className: 'qm-btn qm-btn-sm',
                onClick: () => props.onUse(t.dt),
              }, '套用'));
            }
            const tagKids = [];
            (t.reasons || []).forEach((x, j) => tagKids.push(h(Chip, { key: 'r' + j, tone: 'good' }, x)));
            (t.warnings || []).forEach((x, j) => tagKids.push(h(Chip, { key: 'w' + j, tone: 'bad' }, x)));
            if (t.direction) tagKids.push(h(Chip, { key: 'dir', tone: 'accent' }, '方位 ' + t.direction.dir + '（' + t.direction.palace + '宮）'));
            return h('div', { key: i, className: 'qm-time qm-time-' + (GRADE_CLASS[t.grade] || 'plain') },
              h('div', { className: 'qm-time-grade' },
                h('span', null, t.grade),
                h('span', { className: 'qm-time-score-sm' }, (t.score > 0 ? '+' : '') + t.score)),
              h('div', { className: 'qm-time-main' },
                h('div', { className: 'qm-time-when' },
                  h('span', { className: 'qm-time-date' }, t.date),
                  h('span', { className: 'qm-time-slot' }, t.slot_label),
                  h('span', { className: 'qm-time-struct' }, t.structure + ' · ' + t.pillars.hour + '時')),
                h('div', { className: 'qm-time-tags' }, tagKids)),
              h('div', { className: 'qm-time-side' }, sideKids));
          }),
          (r.results || []).length === 0 ? h('p', { className: 'qm-dim' }, '指定時段內沒有可掃描的時辰。') : null),
        h('p', { className: 'qm-note' }, r.note + ' ' + r.disclaimer)) : null);
  }

  // ---------------------------------------------------------------- month tab

  function MonthTab(props) {
    const [state, setState] = useState({ loading: true, data: null, error: null });
    const load = useCallback(() => {
      setState({ loading: true, data: state.data, error: null });
      api('/month', { dt: props.dtParam, tz: props.tz })
        .then((d) => setState({ loading: false, data: d, error: null }))
        .catch((e) => setState({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, [props.dtParam, props.tz]);
    useEffect(() => { load(); }, [load]);
    if (state.loading && !state.data) return h(Loading, { label: '正在起月盤…' });
    if (state.error) return h(ErrorBox, { text: state.error, onRetry: load });
    const d = state.data;
    if (!d) return null;
    const ch = d.chart;
    return h('div', { className: 'qm-stack' },
      h('div', { className: 'qm-notebox' },
        h('b', null, '月盤說明：'),
        d.note,
        h('span', { className: 'qm-dim' }, '（' + ch.pillars.year + '年 ' + ch.pillars.month + '月 · ' + ch.structure_label + '）')),
      h(ChartFacts, { chart: ch }),
      h('div', { className: 'qm-chart-layout' },
        h('div', { className: 'qm-board-col' },
          h(ChartBoard, { chart: ch, selected: props.selected, onSelect: props.onSelect }),
          h(Legend),
          h(QuickJump, { chart: ch, selected: props.selected, onSelect: props.onSelect }),
          h(Directions, { chart: ch, onSelect: props.onSelect })),
        h('aside', { className: 'qm-aside' },
          h(PalaceDetail, { palace: props.selected ? ch.palaces.find((p) => p.num === props.selected) : null, stemsInfo: props.stemsInfo }))));
  }

  // ---------------------------------------------------------------- dictionary tab

  const TOPICS = [
    { id: 'doors', label: '八門' }, { id: 'stars', label: '九星' }, { id: 'deities', label: '八神' },
    { id: 'stems', label: '十干' }, { id: 'formations', label: '格局' }, { id: 'combos', label: '十干剋應' },
    { id: 'terms', label: '名詞' }, { id: 'suntzu', label: '孫子兵法' }, { id: 'usage', label: '用法' },
    { id: 'books', label: '書目' },
  ];

  function KindChip(props) {
    const k = props.kind;
    if (!k) return null;
    const tone = k === '吉' || k === '半吉' || k === '上吉' ? 'good' : (k === '凶' || k === '不宜') ? 'bad' : 'plain';
    return h(Chip, { tone }, k);
  }

  function DoorStarCard(props) {
    const name = props.name;
    const info = props.info;
    return h('div', { className: 'qm-dict-card' },
      h('div', { className: 'qm-dict-head' },
        h('div', null,
          h('div', { className: 'qm-dict-zh' }, name),
          h('div', { className: 'qm-dict-en' }, info.en || '')),
        h('div', { className: 'qm-dict-side' },
          info.element ? h(Chip, null, info.element) : null,
          info.class ? h(KindChip, { kind: info.class }) : null)),
      info.keywords && info.keywords.length ? h('div', { className: 'qm-dict-kw' }, info.keywords.map((k, i) => h('span', { key: i }, k))) : null,
      info.overview ? h('p', { className: 'qm-p', }, info.overview) : null,
      info.strengths ? h('p', { className: 'qm-p qm-small' }, h('b', null, '宜：'), info.strengths) : null,
      info.weaknesses ? h('p', { className: 'qm-p qm-small' }, h('b', null, '忌：'), info.weaknesses) : null,
      info.people ? h('p', { className: 'qm-p qm-small qm-dim' }, '人物：' + info.people + (info.places ? ' · 場所：' + info.places : '') + (info.health ? ' · 健康：' + info.health : '')) : null);
  }

  function DictTab(props) {
    const [topic, setTopic] = useState('doors');
    const [query, setQuery] = useState('');
    const [state, setState] = useState({ loading: true, data: null, error: null });
    const [combos, setCombos] = useState(null);
    const [comboH, setComboH] = useState('丙');
    const [comboE, setComboE] = useState('戊');
    useEffect(() => {
      setState({ loading: true, data: null, error: null });
      api('/glossary', { topic })
        .then((d) => setState({ loading: false, data: d, error: null }))
        .catch((e) => setState({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, [topic]);
    useEffect(() => {
      if (topic === 'combos' && !combos) {
        api('/glossary', { topic: 'combos' }).then((d) => setCombos(d)).catch(() => {});
      }
    }, [topic, combos]);
    const obj = state.data && state.data.topics ? state.data.topics[topic] : null;
    const q = query.trim().toLowerCase();
    const hit = (x) => !q || JSON.stringify(x).toLowerCase().indexOf(q) >= 0;
    const combosItems = (topic === 'combos' && combos && combos.topics && combos.topics.combos) ? combos.topics.combos.items : null;
    const combo = combosItems ? combosItems[comboH + comboE] : null;

    return h('div', { className: 'qm-stack' },
      h('div', { className: 'qm-dict-topbar' },
        h('div', { className: 'qm-cat-pills' },
          TOPICS.map((t) => h('button', {
            key: t.id, type: 'button', className: cls('qm-pill', topic === t.id && 'active'),
            onClick: () => { setTopic(t.id); setQuery(''); },
          }, t.label))),
        h('input', {
          type: 'search', className: 'qm-search', placeholder: '搜尋辭典（例如：生門、青龍返首、丙戊）',
          value: query, onChange: (e) => setQuery(e.target.value),
        })),
      state.loading ? h(Loading, { label: '載入辭典…' }) : null,
      state.error ? h(ErrorBox, { text: state.error }) : null,
      obj ? h('div', { className: 'qm-dict-body' },
        topic === 'doors' || topic === 'stars' || topic === 'deities' ? h('div', { className: 'qm-dict-grid' },
          Object.keys(obj.items).filter((k) => hit(k) || hit(obj.items[k])).map((k) => h(DoorStarCard, { key: k, name: k, info: obj.items[k] }))) : null,
        topic === 'stems' ? h('div', { className: 'qm-dict-grid' },
          Object.keys(obj.items).filter((k) => hit(k) || hit(obj.items[k])).map((k) => {
            const info = obj.items[k];
            return h('div', { key: k, className: 'qm-dict-card' },
              h('div', { className: 'qm-dict-head' },
                h('div', null,
                  h('div', { className: 'qm-dict-zh' }, k + ' · ' + info.title),
                  h('div', { className: 'qm-dict-en' }, info.en + ' · ' + info.polarity + info.element)),
                h('div', { className: 'qm-dict-side' }, h(Chip, null, info.polarity + '干'))),
              h('div', { className: 'qm-dict-kw' }, (info.keywords || []).map((x, i) => h('span', { key: i }, x))),
              h('p', { className: 'qm-p' }, info.role));
          })) : null,
        topic === 'formations' ? h('div', { className: 'qm-dict-grid' },
          Object.keys(obj.items).filter((k) => hit(k) || hit(obj.items[k])).map((k) => {
            const f = obj.items[k];
            return h('div', { key: k, className: 'qm-dict-card' },
              h('div', { className: 'qm-dict-head' },
                h('div', null,
                  h('div', { className: 'qm-dict-zh' }, f.zh),
                  h('div', { className: 'qm-dict-en' }, f.en)),
                h(KindChip, { kind: f.kind })),
              h('p', { className: 'qm-p qm-small' }, f.desc));
          })) : null,
        topic === 'combos' ? h('div', { className: 'qm-combos' },
          h('p', { className: 'qm-p qm-small' }, '選天盤干（上）與地盤干（下），查看 100 組十干剋應的格局名、吉凶與解說（引自 540 Yang Structure）。'),
          h('div', { className: 'qm-combo-pick' },
            h('div', { className: 'qm-combo-row' },
              h('span', { className: 'qm-combo-rowlabel' }, '天盤'),
              '甲乙丙丁戊己庚辛壬癸'.split('').map((s) => h('button', {
                key: s, type: 'button', className: cls('qm-stem-btn', comboH === s && 'active'),
                onClick: () => setComboH(s),
              }, s))),
            h('div', { className: 'qm-combo-row' },
              h('span', { className: 'qm-combo-rowlabel' }, '地盤'),
              '甲乙丙丁戊己庚辛壬癸'.split('').map((s) => h('button', {
                key: s, type: 'button', className: cls('qm-stem-btn', comboE === s && 'active'),
                onClick: () => setComboE(s),
              }, s)))),
          combosItems ? h('div', { className: 'qm-combo-card' },
            combo ? h(Fragment, null,
              h('div', { className: 'qm-combo-title' },
                h('span', { className: 'qm-combo-big' }, '天盤' + comboH + ' 加 地盤' + comboE),
                h('span', { className: 'qm-combo-zh' }, combo.zh),
                h('span', { className: 'qm-combo-en' }, combo.en),
                h(KindChip, { kind: combo.level })),
              h('p', { className: 'qm-p' }, combo.desc)) : h('p', { className: 'qm-dim' }, '找不到此組合'),
            h('details', { className: 'qm-combo-all' },
              h('summary', null, '展開全部 100 組列表'),
              h('div', { className: 'qm-combo-grid' },
                Object.keys(combosItems).filter((k) => hit(k) || hit(combosItems[k])).map((k) => {
                  const c = combosItems[k];
                  return h('button', {
                    key: k, type: 'button', className: 'qm-combo-mini',
                    onClick: () => { setComboH(k[0]); setComboE(k[1]); },
                  },
                    h('b', null, k), h('span', null, c.zh), h('i', { className: cls('kind-' + (c.level === '吉' ? 'good' : c.level === '凶' ? 'bad' : 'plain')) }, c.level));
                })))) : h(Loading, { label: '載入十干剋應…' })) : null,
        topic === 'terms' ? h('div', { className: 'qm-terms' },
          obj.items.filter(hit).map((t, i) => h('details', { key: i, className: 'qm-term', open: i === 0 },
            h('summary', null, h('b', null, t.term), h('span', { className: 'qm-term-en' }, t.en)),
            h('p', { className: 'qm-p' }, t.text)))) : null,
        topic === 'suntzu' ? h('div', { className: 'qm-dict-grid' },
          obj.items.filter(hit).map((s, i) => h('div', { key: i, className: 'qm-dict-card' },
            h('div', { className: 'qm-dict-head' },
              h('div', null,
                h('div', { className: 'qm-dict-zh' }, s.no + '. ' + s.zh),
                h('div', { className: 'qm-dict-en' }, s.en)),
              h(Chip, { tone: 'accent' }, '孫子兵法')),
            h('p', { className: 'qm-p qm-small' }, h('b', null, '原意：'), s.idea),
            h('p', { className: 'qm-p qm-small' }, h('b', null, '奇門：'), s.qimen),
            h('p', { className: 'qm-p qm-small qm-dim' }, '看盤重點：' + s.look)))) : null,
        topic === 'usage' ? h('div', { className: 'qm-dict-grid' },
          obj.items.filter(hit).map((u, i) => h('div', { key: u.id || i, className: 'qm-dict-card' },
            h('div', { className: 'qm-dict-head' }, h('div', { className: 'qm-dict-zh' }, u.title)),
            h('p', { className: 'qm-p' }, u.text)))) : null,
        topic === 'books' ? h('div', { className: 'qm-dict-grid' },
          obj.items.filter(hit).map((b, i) => h('div', { key: i, className: 'qm-dict-card' },
            h('div', { className: 'qm-dict-zh' }, b.title),
            h('p', { className: 'qm-p qm-small' }, b.use)))) : null) : null);
  }

  // ---------------------------------------------------------------- how-to tab

  function HowTab(props) {
    const meta = props.meta;
    return h('div', { className: 'qm-stack' },
      h('div', { className: 'qm-how-intro' },
        h('h2', { className: 'qm-how-title' }, '奇門遁甲 · 可以點用？'),
        h('p', { className: 'qm-p' },
          '奇門遁甲係一套「時間 × 方位 × 人事」嘅決策框架：同一個時辰，九宮方位各有八門、九星、八神與天地盤干，反映唔同方向嘅機會與阻力。'),
        h('p', { className: 'qm-p' },
          '你可以當佢係「紫微斗數看大勢、奇門遁甲看當下時機同方位」：紫微分頁（側欄「紫微斗數」）睇十年大限與流年，奇門分頁喺你要行動嘅一刻，幫你揀時辰、方位同策略。')),
      h('div', { className: 'qm-how-grid' },
        (meta.usage || []).map((u, i) => h('div', { key: u.id || i, className: 'qm-how-card' },
          h('div', { className: 'qm-how-card-title' }, u.title),
          h('p', { className: 'qm-p qm-small' }, u.text)))),
      h('div', { className: 'qm-panel' },
        h('div', { className: 'qm-panel-title' }, '點樣開始（3 步）'),
        h('ol', { className: 'qm-ol' },
          h('li', null, '在「盤面」分頁，輸入日期時間（預設現在 HKT）按「起局」，睇九宮盤；點宮位睇星門神干同格局。'),
          h('li', null, '去「解讀」分頁揀範疇（事業／求財／感情…），睇用神落宮同五行生剋，再睇有利／避開方位。'),
          h('li', null, '要揀時間就去「擇時」分頁掃描；想睇整月節奏去「月盤」；唔明術語去「辭典」。'),
          h('li', null, '在對話中可以直接叫我（Hermes）：「幫我起奇門盤」「今日邊個時辰適合簽約」「我今年轉工點睇」；我會用 qimen_* 工具起盤再解釋。'))),
      h('div', { className: 'qm-panel' },
        h('div', { className: 'qm-panel-title' }, '月家奇門同孫子兵法'),
        h('p', { className: 'qm-p qm-small' },
          '月盤全用陰局（陰一／陰四／陰七），以月柱起符首、值符、值使，適合中長期規劃。孫子兵法十三篇可以對照奇門：日月干作敵我對比、九宮作地形、八門作戰地、三奇作正奇、九遁作變通 — 詳見「辭典 → 孫子兵法」。')),
      h('div', { className: 'qm-panel' },
        h('div', { className: 'qm-panel-title' }, '方法與限制'),
        h('ul', { className: 'qm-list' },
          h('li', null, '時家奇門用拆補法：以實際節氣定局，以日柱符頭地支定上中下元；子時 23:00 換日。'),
          h('li', null, '月家奇門全用陰局：年柱三元定陰一／陰四／陰七局，月柱起局。'),
          h('li', null, '節氣與干支由本機 lunar_python 計算；解讀係規則式（用神落宮、五行生剋、旺衰、格局、空亡），唔係 AI 自由發揮。'),
          h('li', null, '奇門只供認識處境、規劃與決策參考，唔係預言或定論；健康、法律、財務等重大決定請諮詢專業人士。'))),
      h('div', { className: 'qm-panel' },
        h('div', { className: 'qm-panel-title' }, '研讀來源（5 本）'),
        (meta.books || []).map((b, i) => h('p', { key: i, className: 'qm-p qm-small' },
          h('b', null, b.title), ' — ' + b.use))),
      h('p', { className: 'qm-disclaimer' }, meta.disclaimer));
  }

  // ---------------------------------------------------------------- simple (layman) tab

  function plainBullet(t) {
    const text = String(t || '');
    const parts = text.split('：');
    if (parts.length < 2) return text;
    const head = parts[0].split('@')[0].trim();
    const m = head.match(/（([^）]+)）/);
    const subj = m && !/[A-Za-z]/.test(m[1]) ? m[1] : head.replace(/（[^）]*）/g, '').trim();
    const clean = (x) => String(x || '')
      .replace(/（[A-Za-z][^）]*）/g, '')
      .replace(/（[^，）]*，[^）]*）/g, '')
      .trim();
    if (parts.length >= 3) {
      let mid = clean(parts[1]).replace(/^八神/, '');
      if (mid.indexOf('宮位') >= 0 || mid.indexOf('五行') >= 0) mid = '';
      const meaning = clean(parts[parts.length - 1]);
      return (subj ? subj + '・' : '') + (mid ? mid + '：' : '') + meaning;
    }
    const meaning = clean(parts[1]);
    return (subj ? subj + '：' : '') + meaning;
  }

  function plainStep(relVerdict, best) {
    const map = {
      '順': '事情會回流幫你：可以借力、請人幫手，把握機會。',
      '可控': '你佔主導：可以主動開口、拍板，但要留餘地。',
      '平': '局面平穩：按原本步調去做，保持節奏。',
      '付出': '主動付出、多做一步：過程較費力，但方向可行。',
      '需謹慎': '事情較受制：先觀察、等條件好轉，唔好硬碰。',
    };
    let tip = map[relVerdict] || '按原本計劃一步一步做，唔好急。';
    if (best && best.length) tip += ' 去向以' + best[0].dir + '（' + best[0].name + '宮）較有利。';
    return tip;
  }

  function afterColon(t) {
    const s = String(t || '');
    const i = s.indexOf('：');
    return i >= 0 ? s.slice(i + 1) : s;
  }

  function uniqPlain(list) {
    const seen = {};
    const out = [];
    (list || []).forEach((t) => {
      const line = plainBullet(t);
      if (line && !seen[line]) { seen[line] = 1; out.push(line); }
    });
    return out;
  }

  const PURPOSE_BY_CAT = {
    general: 'general', career: 'career', wealth: 'wealth', relationship: 'relationship',
    health: 'health', study: 'study', travel: 'travel', property: 'wealth', competition: 'career',
  };

  const BIRTH_KEY = 'qimen-birth-v1';
  const YM_KEY = 'qimen-ym-birthdate-v1';

  function loadCachedBirth() {
    try {
      const raw = window.localStorage.getItem(BIRTH_KEY);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && o.date) return o;
      }
    } catch (e) { /* localStorage unavailable */ }
    return null;
  }

  function saveCachedBirth(o) {
    try {
      if (o) window.localStorage.setItem(BIRTH_KEY, JSON.stringify(o));
      else window.localStorage.removeItem(BIRTH_KEY);
    } catch (e) { /* ignore */ }
  }

  function loadYmDate() {
    try { return window.localStorage.getItem(YM_KEY) || ''; } catch (e) { return ''; }
  }

  function saveYmDate(v) {
    try { if (v) window.localStorage.setItem(YM_KEY, v); else window.localStorage.removeItem(YM_KEY); } catch (e) { /* ignore */ }
  }

  function AskSimple(props) {
    const meta = props.meta;
    const chart = props.chart;
    const [category, setCategory] = useState('general');
    const [birthDate, setBirthDate] = useState(() => loadYmDate());
    const [reading, setReading] = useState({ loading: true, data: null, error: null });
    const [times, setTimes] = useState({ loading: true, data: null, error: null });

    const wantPurpose = PURPOSE_BY_CAT[category] || 'general';
    const purpose = (meta.purposes || []).some((p) => p.id === wantPurpose) ? wantPurpose : 'general';
    const day = (chart && chart.display_dt ? chart.display_dt.slice(0, 10) : '') || props.date || '';

    const loadReading = useCallback(() => {
      if (!props.dtParam) return;
      setReading((st) => ({ loading: true, data: st.data, error: null }));
      api('/interpret', { dt: props.dtParam, tz: props.tz, mode: 'hour', category, birth_date: birthDate || undefined })
        .then((d) => setReading({ loading: false, data: d, error: null }))
        .catch((e) => setReading({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, [props.dtParam, props.tz, category, birthDate]);

    useEffect(() => { loadReading(); }, [loadReading]);

    useEffect(() => {
      if (!day) return;
      setTimes((st) => ({ loading: true, data: st.data, error: null }));
      api('/auspicious', { date: day, days: 1, purpose, tz: props.tz, hour_from: 7, hour_to: 23, limit: 6 })
        .then((d) => setTimes({ loading: false, data: d, error: null }))
        .catch((e) => setTimes({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, [day, purpose, props.tz]);

    const r = reading.data;
    const tdata = times.data;
    const goodSlots = tdata ? (tdata.results || []).filter((t) => t.grade === '上吉' || t.grade === '吉') : [];
    const showSlots = (goodSlots.length ? goodSlots : (tdata ? (tdata.results || []) : [])).slice(0, 3);
    const best = (chart && chart.best_palaces) || [];
    const worst = (chart && chart.worst_palaces) || [];
    const catLabel = (meta.categories.find((c) => c.id === category) || {}).label || '';
    const purposeLabel = (meta.purposes.find((p) => p.id === purpose) || {}).label || '';
    
    return h('div', { className: 'qm-simple' },
      h('section', { className: 'qm-simple-now' },
        h('div', { className: 'qm-simple-nowrow' },
          h('div', null,
            h('div', { className: 'qm-simple-kicker' }, '問事一刻'),
            h('div', { className: 'qm-simple-when' },
              (chart ? chart.display_dt : (props.date + ' ' + props.time)) + ' · ' + (props.tz === 'Asia/Hong_Kong' ? '香港時間' : props.tz)),
            h('div', { className: 'qm-simple-meta' },
              chart ? (chart.structure_label + ' · ' + chart.solar_term.name + ' ' + chart.yuan + '元 · 四柱 ' +
                [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour].join(' ')) : '')),
          h('button', { type: 'button', className: 'qm-big-btn', onClick: props.onNow },
            h('span', { className: 'qm-big-btn-ico', 'aria-hidden': true }, '⟳'), '現在起局')),
        h('p', { className: 'qm-simple-hint' },
          '奇門遁甲用你「問嘅一刻」起盤，唔使輸入出生日期。撳「現在起局」更新時間，再揀你想問嘅事 — 下面會用日常說話講結果。')),
      h('section', { className: 'qm-simple-ask' },
        h('div', { className: 'qm-simple-label' }, '你想問邊方面？'),
        h('div', { className: 'qm-cat-pills qm-cat-pills-lg' },
          (meta.categories || []).map((c) => h('button', {
            key: c.id, type: 'button',
            className: cls('qm-pill', 'qm-pill-lg', category === c.id && 'active'),
            onClick: () => setCategory(c.id),
          }, c.label)))),
      h('details', { className: 'qm-simple-ym', open: !!birthDate },
        h('summary', null, '想再準啲？（可選）填出生日期，用「年命」睇'),
        h('div', { className: 'qm-simple-ym-body' },
          h('label', { className: 'qm-simple-ym-field' }, h('span', null, '出生日期（只需日期）'),
            h('input', { type: 'date', value: birthDate, onChange: (e) => { const v = e.target.value; setBirthDate(v); saveYmDate(v); } })),
          birthDate ? h('button', { type: 'button', className: 'qm-btn qm-btn-sm', onClick: () => { setBirthDate(''); saveYmDate(''); } }, '清除') : null,
          h('span', { className: 'qm-simple-ym-hint' }, '出生年干＝年命，代表較穩定嘅根基；重大／長遠問題以年命落宮做主線會更準（重大事情以年命為主，未知年命以日干為主）。會記住喺呢部裝置。想用出生時間睇一生，請上面揀「睇我嘅本命盤」。'))),
      h('section', { className: 'qm-simple-answer' },
        reading.loading && !r ? h(Loading, { label: '正在解讀…' }) : null,
        reading.error ? h(ErrorBox, { text: reading.error, onRetry: loadReading }) : null,
        r ? h(Fragment, null,
          h('div', { className: 'qm-simple-verdict qm-simple-verdict-' + (r.verdict === '順' ? 'good' : r.verdict === '需謹慎' ? 'bad' : 'plain') },
            h('span', { className: 'qm-simple-grade' }, r.verdict),
            h('div', null,
              h('div', { className: 'qm-simple-what' }, catLabel + ' · 用你問嘅一刻起盤' + (r.year_ming ? ' · 年命 ' + (r.birth_year_pillar || r.year_ming) : '')),
              h('div', { className: 'qm-simple-headline' }, r.headline),
              r.year_ming ? h('div', { className: 'qm-simple-ym-used' }, '已用年命（出生年干 ' + r.year_ming + '）落宮做主線') : null)),
          r.self_vs_event ? h('p', { className: 'qm-simple-plain' }, afterColon(r.self_vs_event.text)) : null,
          h('div', { className: 'qm-simple-cols' },
            h('div', { className: 'qm-simple-card qm-simple-good' },
              h('div', { className: 'qm-simple-card-title' }, '幫到你嘅'),
              uniqPlain(r.strengths).length
                ? h('ul', { className: 'qm-simple-list' }, uniqPlain(r.strengths).slice(0, 3).map((t, i) => h('li', { key: i }, t)))
                : h('p', { className: 'qm-simple-empty' }, '呢個時候未見特別幫到手嘅因素，可以睇定啲先。')),
            h('div', { className: 'qm-simple-card qm-simple-bad' },
              h('div', { className: 'qm-simple-card-title' }, '要留意嘅'),
              uniqPlain(r.cautions).length
                ? h('ul', { className: 'qm-simple-list' }, uniqPlain(r.cautions).slice(0, 3).map((t, i) => h('li', { key: i }, t)))
                : h('p', { className: 'qm-simple-empty' }, '未見明顯要避忌嘅因素。'))),
          h('div', { className: 'qm-simple-dirs' },
            best.slice(0, 2).map((b, i) => h('div', { key: 'b' + i, className: 'qm-simple-dir' },
              h('span', { className: 'qm-dir-tag-ok' }, '有利方位'),
              h('b', null, b.dir), '（' + b.name + '宮）',
              h('span', { className: 'qm-dim' }, ' · ' + (b.reason || b.door || '')))),
            worst.slice(0, 1).map((w, i) => h('div', { key: 'w' + i, className: 'qm-simple-dir qm-simple-dir-bad' },
              h('span', { className: 'qm-dir-tag-bad' }, '避開方位'),
              h('b', null, w.dir), '（' + w.name + '宮）', h('span', { className: 'qm-dim' }, ' · ' + (w.door || '') + '（氣較弱）')))),
          h('div', { className: 'qm-simple-step' },
            h('span', { className: 'qm-simple-step-k' }, '而家可以做嘅一步'),
            h('span', null, plainStep(r.self_vs_event ? r.self_vs_event.verdict : '', best))),
          h('details', { className: 'qm-simple-more' },
            h('summary', null, '想知多啲（未必要睇）'),
            h('div', { className: 'qm-simple-more-body' },
              r.self_vs_event ? h('p', { className: 'qm-simple-more-line' },
                h('b', null, '你嘅狀態：'), r.self_vs_event.self.dir + '（' + r.self_vs_event.self.element + '）') : null,
              r.self_vs_event ? h('p', { className: 'qm-simple-more-line' },
                h('b', null, '件事嘅走向：'), r.self_vs_event.event.dir + '（' + r.self_vs_event.event.element + '）') : null,
              r.strengths && r.strengths.length ? h('p', { className: 'qm-simple-more-line' },
                h('b', null, '盤面依據：'), r.strengths.slice(0, 2).join('；')) : null,
              r.flags && r.flags.length ? h('p', { className: 'qm-simple-more-line' },
                h('b', null, '特別提示：'), r.flags.map((f) => f.text).join(' ')) : null,
              r.advice && r.advice.length ? h('p', { className: 'qm-simple-more-line' },
                h('b', null, '詳細建議：'), r.advice.join(' ')) : null))) : null),
      h('section', { className: 'qm-simple-times' },
        h('div', { className: 'qm-simple-times-head' },
          h('div', null,
            h('div', { className: 'qm-simple-label' }, '今日邊個時辰好？'),
            h('div', { className: 'qm-simple-times-sub' }, (day || '今日') + ' · ' + purposeLabel + ' · 日間 07:00–23:00')),
          props.onOpenAdvanced ? h('button', { type: 'button', className: 'qm-btn qm-btn-sm', onClick: () => props.onOpenAdvanced('time') }, '睇完整擇時') : null),
        times.loading && !tdata ? h(Loading, { label: '睇緊今日時辰…' }) : null,
        times.error ? h(ErrorBox, { text: times.error }) : null,
        tdata ? (showSlots.length
          ? h('div', { className: 'qm-simple-slots' },
            showSlots.map((t, i) => h('button', {
              key: i, type: 'button', className: 'qm-simple-slot',
              onClick: () => props.onUseSlot(t.dt), title: '用呢個時辰再問一次',
            },
              h('span', { className: cls('qm-simple-slot-grade', 'grade-' + (GRADE_CLASS[t.grade] || 'plain')) }, t.grade),
              h('span', { className: 'qm-simple-slot-time' }, t.slot_label),
              h('span', { className: 'qm-simple-slot-dir' }, t.direction ? ('方位 ' + t.direction.dir) : ''),
              h('span', { className: 'qm-simple-slot-use' }, '用呢個時辰 →'))))
          : h('p', { className: 'qm-simple-empty' }, '今日日間未見特別好嘅時辰，可以聽日再睇，或者照原本計劃但預備多啲。')) : null,
        h('p', { className: 'qm-simple-tip' },
          '小提示：撳「用呢個時辰」會用嗰個時辰重新起盤再睇結果。想自己揀日期時間、睇九宮盤或者查格局，就開下面「詳細盤」。')),
      h('div', { className: 'qm-simple-footer' },
        h('button', { type: 'button', className: 'qm-btn qm-btn-primary', onClick: () => props.onOpenAdvanced('chart') }, '想深入研究？開詳細盤'),
        h('span', { className: 'qm-dim qm-small' }, '九宮盤面、用神解讀、自由擇時、月盤、辭典、用法')));
  }

  function LifePanel(props) {
    const meta = props.meta;
    const tzList = meta.tz_choices && meta.tz_choices.length ? meta.tz_choices : [{ id: 'Asia/Hong_Kong', label: '香港 HKT' }];
    const cachedBirth = useMemo(() => loadCachedBirth(), []);
    const [bDate, setBDate] = useState(cachedBirth ? cachedBirth.date : '');
    const [bTime, setBTime] = useState(cachedBirth ? cachedBirth.time : '');
    const [tz, setTz] = useState(cachedBirth && cachedBirth.tz ? cachedBirth.tz : 'Asia/Hong_Kong');
    const [domain, setDomain] = useState('personality');
    const [birthParam, setBirthParam] = useState(cachedBirth && cachedBirth.date && cachedBirth.time ? cachedBirth.date + 'T' + cachedBirth.time : '');
    const [cached, setCached] = useState(!!(cachedBirth && cachedBirth.date));
    const [formErr, setFormErr] = useState('');
    const [res, setRes] = useState({ loading: false, data: null, error: null });
    const domains = meta.life_domains || [];
    const load = useCallback((param, dom, tzV) => {
      if (!param) return;
      setRes((st) => ({ loading: true, data: st.data, error: null }));
      api('/interpret_life', { birth_dt: param, tz: tzV, domain: dom })
        .then((d) => setRes({ loading: false, data: d, error: null }))
        .catch((e) => setRes({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, []);
    useEffect(() => { if (birthParam) load(birthParam, domain, tz); /* eslint-disable-next-line */ }, [domain, tz]);
    useEffect(() => { if (birthParam) load(birthParam, domain, tz); /* eslint-disable-next-line */ }, []);
    const submit = () => {
      if (!bDate || !bTime) { setFormErr('請填寫出生日期同出生時間（時間會影響命宮）。'); return; }
      setFormErr('');
      const p = bDate + 'T' + bTime;
      setBirthParam(p);
      saveCachedBirth({ date: bDate, time: bTime, tz });
      setCached(true);
      load(p, domain, tz);
    };
    const clearCached = () => {
      saveCachedBirth(null);
      setCached(false); setBDate(''); setBTime(''); setBirthParam('');
      setRes({ loading: false, data: null, error: null }); setFormErr('');
    };
    const r = res.data;
    const friendly = (t) => (String(t || '').indexOf(' @ ') >= 0 ? plainBullet(t) : String(t || ''));
    const life = r ? r.life : null;
    const steps = r ? (r.advice || []).slice(1) : [];
    return h('div', { className: 'qm-life' },
      h('section', { className: 'qm-simple-now qm-life-form' },
        h('div', { className: 'qm-simple-kicker' }, '本命盤 · 命盤（Destiny Chart）'),
        h('h2', { className: 'qm-life-title' }, '輸入你嘅出生年月日時'),
        h('p', { className: 'qm-simple-hint' },
          '用出生嘅一刻起奇門命盤：睇性格、天賦、事業、財運、感情、健康、家庭。時間越準越好（時辰會改變命宮）。只會即時計算，唔會儲存。'),
        h('div', { className: 'qm-life-fields' },
          h('label', { className: 'qm-field' }, h('span', null, '出生日期'),
            h('input', { type: 'date', value: bDate, onChange: (e) => setBDate(e.target.value) })),
          h('label', { className: 'qm-field' }, h('span', null, '出生時間（幾點幾分）'),
            h('input', { type: 'time', value: bTime, step: 60, onChange: (e) => setBTime(e.target.value) })),
          h('label', { className: 'qm-field' }, h('span', null, '出生時區'),
            h('select', { value: tz, onChange: (e) => setTz(e.target.value) },
              tzList.map((z) => h('option', { key: z.id, value: z.id }, z.label)))),
          h('button', { type: 'button', className: 'qm-big-btn qm-life-btn', onClick: submit }, cached && birthParam ? '更新本命盤' : '排我嘅本命盤')),
        cached && birthParam ? h('div', { className: 'qm-life-cached' },
          h('span', null, '✓ 已記住你嘅出生資料（只存喺呢部裝置）— 下次入嚟唔使再填'),
          h('button', { type: 'button', className: 'qm-btn qm-btn-sm', onClick: clearCached }, '清除已儲存資料')) : null,
        formErr ? h('div', { className: 'qm-life-err', role: 'alert' }, formErr) : null,
        h('p', { className: 'qm-simple-tip' },
          '唔記得時間？可以先填最接近嘅時間睇個大概；想準啲可以喺對話同我講，我用你過去嘅事幫你核對時辰。')),
      domains.length ? h('section', { className: 'qm-simple-ask' },
        h('div', { className: 'qm-simple-label' }, '睇邊方面？'),
        h('div', { className: 'qm-cat-pills qm-cat-pills-lg' },
          domains.map((c) => h('button', {
            key: c.id, type: 'button',
            className: cls('qm-pill', 'qm-pill-lg', domain === c.id && 'active'),
            onClick: () => setDomain(c.id),
          }, c.label)))) : null,
      res.loading && !r ? h(Loading, { label: '正在排本命盤…' }) : null,
      res.error ? h(ErrorBox, { text: res.error, onRetry: () => load(birthParam, domain, tz) }) : null,
      r && life ? h('section', { className: 'qm-simple-answer' },
        h('div', { className: 'qm-simple-verdict qm-simple-verdict-' + (r.verdict === '順' ? 'good' : r.verdict === '需謹慎' ? 'bad' : 'plain') },
          h('span', { className: 'qm-simple-grade' }, r.domain_label),
          h('div', null,
            h('div', { className: 'qm-simple-what' },
              '命主 ' + life.life_stem + (life.life_stem_title ? '（' + life.life_stem_title + '）' : '') + ' · 命宮 ' + life.life_palace_label),
            h('div', { className: 'qm-simple-headline' }, r.headline))),
        h('div', { className: 'qm-life-chips' },
          h(Chip, { tone: 'accent' }, '日主 ' + life.life_stem),
          h(Chip, null, '命宮 ' + life.life_palace_label),
          h(Chip, null, '命門 ' + (life.destiny_door || '—')),
          h(Chip, null, '九星 ' + (life.life_star || '—') + (life.life_star_extra ? '・' + life.life_star_extra : '')),
          h(Chip, null, '八神 ' + (life.life_deity || '—')),
          life.void ? h(Chip, { tone: 'bad' }, '命宮空亡') : null),
        r.character && r.character.length ? h('div', { className: 'qm-simple-card qm-simple-good' },
          h('div', { className: 'qm-simple-card-title' }, r.domain === 'personality' ? '你嘅特質' : '命宮特質'),
          h('ul', { className: 'qm-simple-list' },
            (r.domain === 'personality' ? r.character : r.character.slice(0, 2)).map((t, i) => h('li', { key: i }, t)))) : null,
        r.domain === 'personality' ? h('div', { className: 'qm-simple-cols' },
          h('div', { className: 'qm-simple-card qm-simple-good' },
            h('div', { className: 'qm-simple-card-title' }, '你嘅長處'),
            (r.strengths || []).length ? h('ul', { className: 'qm-simple-list' }, r.strengths.map((t, i) => h('li', { key: i }, t)))
              : h('p', { className: 'qm-simple-empty' }, '—')),
          h('div', { className: 'qm-simple-card qm-simple-bad' },
            h('div', { className: 'qm-simple-card-title' }, '要留意嘅'),
            (r.cautions || []).length ? h('ul', { className: 'qm-simple-list' }, r.cautions.map((t, i) => h('li', { key: i }, t)))
              : h('p', { className: 'qm-simple-empty' }, '未見明顯要注意嘅地方。'))) : h('div', { className: 'qm-simple-cols' },
          h('div', { className: 'qm-simple-card qm-simple-good' },
            h('div', { className: 'qm-simple-card-title' }, '幫到你嘅'),
            (r.strengths || []).length ? h('ul', { className: 'qm-simple-list' }, r.strengths.map((t, i) => h('li', { key: i }, friendly(t))))
              : h('p', { className: 'qm-simple-empty' }, '呢方面未見特別突出嘅助力。')),
          h('div', { className: 'qm-simple-card qm-simple-bad' },
            h('div', { className: 'qm-simple-card-title' }, '要留意嘅'),
            (r.cautions || []).length ? h('ul', { className: 'qm-simple-list' }, r.cautions.map((t, i) => h('li', { key: i }, friendly(t))))
              : h('p', { className: 'qm-simple-empty' }, '未見明顯要注意嘅地方。'))),
        r.family && r.family.length ? h('div', { className: 'qm-life-family' },
          r.family.map((f, i) => h('div', { key: i, className: 'qm-life-family-row' },
            h('b', null, f.label.split('（')[0] + '（' + f.stem + '）'),
            h('span', { className: 'qm-dim' }, f.palace_label),
            h('span', null, f.relation_text)))) : null,
        steps.length ? h('div', { className: 'qm-simple-step' },
          h('span', { className: 'qm-simple-step-k' }, '建議'),
          steps.map((t, i) => h('div', { key: i, className: 'qm-life-step-line' }, t))) : null,
        (r.domain !== 'personality' || (r.omens && r.omens.length) || life.stem_role) ? h('details', { className: 'qm-simple-more' },
          h('summary', null, '想知多啲（命宮星門神干・星象提示）'),
          h('div', { className: 'qm-simple-more-body' },
            r.domain !== 'personality' && r.character && r.character.length
              ? r.character.map((t, i) => h('p', { key: i, className: 'qm-simple-more-line' }, t)) : null,
            r.omens && r.omens.length ? h('p', { className: 'qm-simple-more-line' },
              h('b', null, '星象提示：'), r.omens.join(' ')) : null,
            life.stem_role ? h('p', { className: 'qm-simple-more-line' },
              h('b', null, '十干人物象：'), '日主 ' + life.life_stem + ' — ' + life.stem_role) : null)) : null) : null,
      h('p', { className: 'qm-simple-tip' },
        '命盤（終身局）同「問而家嘅事」唔同：命盤用出生時間，睇一生傾向同性格；問事盤用你問嘅一刻，睇當下件事。兩樣可以一齊用。'));
  }

  function SimpleTab(props) {
    const [view, setView] = useState('ask');
    return h('div', { className: 'qm-simple-wrap' },
      h('div', { className: 'qm-mode-switch', role: 'tablist', 'aria-label': '模式' },
        h('button', {
          type: 'button', role: 'tab', 'aria-selected': view === 'ask',
          className: cls('qm-mode-btn', view === 'ask' && 'active'),
          onClick: () => setView('ask'),
        }, h('span', { className: 'qm-mode-ico', 'aria-hidden': true }, '☯'),
          h('span', { className: 'qm-mode-text' }, h('b', null, '問而家嘅事'), h('small', null, '用問嘅一刻起盤，唔使輸入任何資料'))),
        h('button', {
          type: 'button', role: 'tab', 'aria-selected': view === 'life',
          className: cls('qm-mode-btn', view === 'life' && 'active'),
          onClick: () => setView('life'),
        }, h('span', { className: 'qm-mode-ico', 'aria-hidden': true }, '✧'),
          h('span', { className: 'qm-mode-text' }, h('b', null, '睇我嘅本命盤'), h('small', null, '用出生年月日時，睇性格同人生方向')))),
      view === 'life'
        ? h(LifePanel, { meta: props.meta, onOpenAdvanced: props.onOpenAdvanced })
        : h(AskSimple, props));
  }

  // ---------------------------------------------------------------- main page

  function QimenPage() {
    const [meta, setMeta] = useState(null);
    const [metaError, setMetaError] = useState(null);
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [tz, setTz] = useState('Asia/Hong_Kong');
    const [dtParam, setDtParam] = useState('');
    const [tab, setTab] = useState('simple');
    const [advanced, setAdvanced] = useState(false);
    const [chartState, setChartState] = useState({ loading: true, data: null, error: null });
    const [stemsInfo, setStemsInfo] = useState({});
    const [monthSel, setMonthSel] = useState(null);
    const [refreshTick, setRefreshTick] = useState(0);

    // initial meta
    useEffect(() => {
      api('/meta').then((m) => {
        setMeta(m);
        const now = (m.now || '').slice(0, 16);
        const [d, t] = now.split('T');
        setDate(d || '');
        setTime((t || '00:00').slice(0, 5));
        setTz(m.default_tz || 'Asia/Hong_Kong');
        setDtParam(now);
      }).catch((e) => setMetaError(String(e && e.message ? e.message : e)));
      // stems info for palace detail
      api('/glossary', { topic: 'stems' }).then((g) => {
        if (g && g.topics && g.topics.stems) setStemsInfo(g.topics.stems.items || {});
      }).catch(() => {});
    }, []);

    const loadChart = useCallback((param, tzVal) => {
      setChartState((s) => ({ loading: true, data: s.data, error: null }));
      api('/chart', { dt: param || undefined, tz: tzVal || tz, mode: 'hour' })
        .then((d) => {
          setChartState({ loading: false, data: d, error: null });
          if (!param) {
            const [dd, tt] = d.display_dt.split(' ');
            setDate(dd);
            setTime(tt);
            setDtParam(dd + 'T' + tt);
            setTz(d.tz || tzVal);
          }
        })
        .catch((e) => setChartState({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, [tz]);

    useEffect(() => {
      if (!meta) return;
      loadChart(dtParam, tz);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [meta, refreshTick]);

    const cast = useCallback(() => {
      if (!date) return;
      const param = date + 'T' + (time || '00:00');
      setDtParam(param);
      loadChart(param, tz);
      setMonthSel(null);
    }, [date, time, tz, loadChart]);

    const useNow = useCallback(() => {
      setChartState((s) => ({ loading: true, data: s.data, error: null }));
      api('/chart', { tz, mode: 'hour' }).then((d) => {
        const [dd, tt] = d.display_dt.split(' ');
        setDate(dd); setTime(tt); setDtParam(dd + 'T' + tt);
        setChartState({ loading: false, data: d, error: null });
      }).catch((e) => setChartState({ loading: false, data: null, error: String(e && e.message ? e.message : e) }));
    }, [tz]);

    const useTimeSlot = useCallback((dt) => {
      const [dd, tt] = dt.split('T');
      setDate(dd); setTime(tt); setDtParam(dt);
      loadChart(dt, tz);
      setTab('chart');
    }, [tz, loadChart]);

    const useSimpleSlot = useCallback((dt) => {
      const [dd, tt] = dt.split('T');
      setDate(dd); setTime(tt); setDtParam(dt);
      loadChart(dt, tz);
      setTab('simple');
    }, [tz, loadChart]);

    const chart = chartState.data;
    const fullTabs = [
      { id: 'chart', label: '盤面', icon: '☰' },
      { id: 'read', label: '解讀', icon: '☯' },
      { id: 'time', label: '擇時', icon: '⏱' },
      { id: 'month', label: '月盤', icon: '☾' },
      { id: 'dict', label: '辭典', icon: '📖' },
      { id: 'how', label: '用法', icon: '✦' },
    ];
    const tabs = advanced ? [{ id: 'simple', label: '問事', icon: '✦' }].concat(fullTabs) : [{ id: 'simple', label: '問事', icon: '✦' }];

    return h('div', { className: 'qm-page' },
      h('header', { className: 'qm-hero' },
        h('div', { className: 'qm-hero-top' },
          h('div', null,
            h('div', { className: 'qm-eyebrow' }, h('span', { className: 'qm-eyebrow-dot' }), 'QI MEN DUN JIA · 奇門遁甲'),
            h('h1', { className: 'qm-title' }, advanced ? '奇門遁甲 · 時空盤' : '奇門遁甲 · 問事'),
            h('p', { className: 'qm-sub' }, advanced
              ? '依節氣、四柱與拆補法起局：九宮八門九星八神、十干剋應、格局與用神解讀、吉時掃描。'
              : '唔使識奇門：用你問嘅一刻起盤，睇當下嘅提示同有利方位。')),
          chart ? h('div', { className: 'qm-hero-stamp' },
            h('span', { className: 'qm-hero-stamp-k' }, '即時局'),
            h('span', { className: 'qm-hero-stamp-v' }, chart.structure_label)) : null),
        advanced ? h('div', { className: 'qm-controls' },
          h('label', { className: 'qm-field' }, h('span', null, '日期'),
            h('input', { type: 'date', value: date, onChange: (e) => setDate(e.target.value) })),
          h('label', { className: 'qm-field' }, h('span', null, '時間'),
            h('input', { type: 'time', value: time, step: 60, onChange: (e) => setTime(e.target.value) })),
          h('label', { className: 'qm-field' }, h('span', null, '時區'),
            h('select', { value: tz, onChange: (e) => setTz(e.target.value) },
              (meta && meta.tz_choices ? meta.tz_choices : [{ id: 'Asia/Hong_Kong', label: '香港 HKT' }]).map((z) =>
                h('option', { key: z.id, value: z.id }, z.label)))),
          h('button', { type: 'button', className: 'qm-btn', onClick: useNow }, '現在'),
          h('button', { type: 'button', className: 'qm-btn qm-btn-primary', onClick: cast }, '起局'),
          h('span', { className: 'qm-controls-hint' }, '時家奇門 · 拆補法 · 23:00 換日')) : null),
      metaError ? h(ErrorBox, { text: '無法載入奇門資料：' + metaError, onRetry: () => setRefreshTick((x) => x + 1) }) : null,
      !meta && !metaError ? h(Loading, { label: '初始化奇門遁甲…' }) : null,
      meta ? h(Fragment, null,
        h('nav', { className: 'qm-tabs', role: 'tablist', 'aria-label': '奇門功能' },
          tabs.map((t) => h('button', {
            key: t.id, type: 'button', role: 'tab', 'aria-selected': tab === t.id,
            className: cls('qm-tab', tab === t.id && 'active'),
            onClick: () => setTab(t.id),
          }, h('span', { className: 'qm-tab-icon', 'aria-hidden': true }, t.icon), t.label)),
          h('button', {
            type: 'button', className: 'qm-tab-toggle',
            onClick: () => {
              const next = !advanced;
              setAdvanced(next);
              if (!next) setTab('simple');
              else if (tab === 'simple') setTab('chart');
            },
          }, advanced ? '◂ 返回簡易模式' : '詳細盤（九宮・格局・辭典）▸')),
        tab === 'simple' ? (chartState.loading && !chart ? h(Loading, { label: '正在起局…' })
          : chartState.error ? h(ErrorBox, { text: '起局失敗：' + chartState.error, onRetry: () => loadChart(dtParam, tz) })
            : chart ? h(SimpleTab, {
              meta, chart, dtParam, tz, date, time,
              onNow: useNow,
              onUseSlot: useSimpleSlot,
              onOpenAdvanced: (t) => { setAdvanced(true); setTab(t || 'chart'); },
            }) : null) : null,
        tab === 'chart' ? (chartState.loading && !chart ? h(Loading, { label: '正在起局…' })
          : chartState.error ? h(ErrorBox, { text: '起局失敗：' + chartState.error, onRetry: () => loadChart(dtParam, tz) })
            : chart ? h(ChartTab, { chart, stemsInfo }) : null) : null,
        tab === 'read' ? (dtParam ? h(InterpretTab, { meta, dtParam, tz, mode: 'hour' }) : h(Loading, { label: '等待起局…' })) : null,
        tab === 'time' ? h(TimeTab, { meta, date, tz, onUse: useTimeSlot }) : null,
        tab === 'month' ? h(MonthTab, { dtParam, tz, selected: monthSel, onSelect: setMonthSel, stemsInfo }) : null,
        tab === 'dict' ? h(DictTab, {}) : null,
        tab === 'how' ? h(HowTab, { meta }) : null,
        h('footer', { className: 'qm-footer' },
          h('span', null, '奇門遁甲 v' + (meta.version || '1.0.0') + ' · 規則式排盤與解讀 · 資料只在本機計算'),
          h('span', { className: 'qm-footer-dot' }, '·'),
          h('span', null, meta.disclaimer))) : null);
  }

  return QimenPage;
}
