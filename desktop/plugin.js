import M from"react";import{host as Ue,PALETTE_AREA as Qe,ROUTES_AREA as Ye,SIDEBAR_NAV_AREA as Fe}from"@hermes/plugin-sdk";function ue(S){let A=S.React,B=S.hooks,ie=S.fetchJSON,e=A.createElement,U=A.Fragment,{useState:u,useEffect:R,useMemo:ee,useRef:$e,useCallback:K}=B,he="/api/plugins/qimen",Q={1:"\u4E00",2:"\u4E8C",3:"\u4E09",4:"\u56DB",5:"\u4E94",6:"\u516D",7:"\u4E03",8:"\u516B",9:"\u4E5D"},Ne=[[4,9,2],[3,5,7],[8,1,6]],G=["\u4E59","\u4E19","\u4E01"],me={\u4E0A\u5409:"top",\u5409:"good",\u5E73:"plain",\u4E0D\u5B9C:"bad"},Z={\u5409:"good",\u51F6:"bad",\u4E2D:"plain"};function I(l,a){let t=Object.keys(a||{}).filter(s=>a[s]!==void 0&&a[s]!==null&&a[s]!=="").map(s=>encodeURIComponent(s)+"="+encodeURIComponent(a[s])).join("&");return ie(he+l+(t?"?"+t:""))}function y(){return Array.from(arguments).filter(Boolean).join(" ")}function D(l){return e("div",{className:"qm-loading"},e("span",{className:"qm-spinner","aria-hidden":!0}),e("span",null,l.label||"\u8F09\u5165\u4E2D\u2026"))}function J(l){return e("div",{className:"qm-error",role:"alert"},e("span",null,"\u26A0 "+l.text),l.onRetry?e("button",{type:"button",className:"qm-btn qm-btn-sm",onClick:l.onRetry},"\u91CD\u8A66"):null)}function N(l){return e("span",{className:y("qm-chip",l.tone&&"qm-chip-"+l.tone,l.className),title:l.title},l.children)}function ye(l){return e("div",{className:"qm-sec-head"},e("h2",{className:"qm-sec-title"},l.title),l.sub?e("span",{className:"qm-sec-sub"},l.sub):null)}function we(l){let a=l.palace,t=l.selected===a.num,s=l.highlight&&l.highlight.indexOf(a.num)>=0;if(a.is_center)return e("div",{className:y("qm-palace","qm-palace-center",t&&"sel",s&&"hl"),onClick:l.onSelect,role:"button",tabIndex:0},e("div",{className:"qm-pc-top"},e("span",{className:"qm-palace-name"},"\u4E2D\u4E94\u5BAE"),e("span",{className:"qm-palace-num"},"5")),e("div",{className:"qm-center-stem"},e("span",{className:"qm-stem-small"},"\u5730\u76E4"),e("span",{className:"qm-earth-big"},a.earth_stem)),e("div",{className:"qm-center-note"},"\u4E2D\u4E94\u5BAE \xB7 "+a.element),e("div",{className:"qm-center-note qm-dim"},"\u5929\u79BD\u5BC4\u5764\u4E8C\u5BAE"));let m=a.heaven_stem||"",n=a.heaven_extra||"";return e("div",{className:y("qm-palace",t&&"sel",s&&"hl",a.void&&"is-void"),onClick:l.onSelect,role:"button",tabIndex:0,onKeyDown:c=>{(c.key==="Enter"||c.key===" ")&&(c.preventDefault(),l.onSelect())}},e("div",{className:"qm-pc-top"},e("span",{className:y("qm-deity","kind-"+(a.deity_info&&a.deity_info.class||"plain"))},a.deity||""),e("span",{className:"qm-palace-name"},a.name+"\u5BAE"),e("span",{className:"qm-palace-num"},String(a.num))),e("div",{className:"qm-pc-body"},e("div",{className:"qm-stems"},e("div",{className:"qm-heaven-line"},e("span",{className:y("qm-heaven-stem",G.indexOf(m)>=0&&"sanqi")},m),n?e("span",{className:y("qm-heaven-extra",G.indexOf(n)>=0&&"sanqi")},"+"+n):null),e("div",{className:"qm-earth-line"},e("span",{className:"qm-stem-tag"},"\u5730"),e("span",{className:"qm-earth-stem"},a.earth_stem))),e("div",{className:"qm-pc-mid"},e("div",{className:y("qm-star","kind-"+(a.star_info&&a.star_info.class||"plain"))},a.star||"",a.star_extra?e("span",{className:"qm-star-extra"},"\u30FB"+a.star_extra):null),e("div",{className:y("qm-door","kind-"+(a.door_info&&a.door_info.class||"plain"))},a.door||""))),e("div",{className:"qm-pc-marks"},a.void?e("span",{className:"qm-mark qm-mark-void"},"\u7A7A\u4EA1"):null,a.horse?e("span",{className:"qm-mark qm-mark-horse"},"\u99AC"):null,a.is_zhishi?e("span",{className:"qm-mark qm-mark-envoy",title:"\u503C\u4F7F\u9580\u6240\u5728\u5BAE"},"\u503C\u4F7F"):null,a.is_zhifu?e("span",{className:"qm-mark qm-mark-chief",title:"\u503C\u7B26\u661F\u6240\u5728\u5BAE"},"\u503C\u7B26"):null),e("div",{className:"qm-pc-dir"},a.dir+" \xB7 "+a.element),a.formations&&a.formations.length?e("div",{className:"qm-pc-formations"},a.formations.slice(0,2).map((c,q)=>e("span",{key:q,className:y("qm-fchip","kind-"+Z[c.kind])},c.zh))):null,a.stem_combo?e("div",{className:"qm-pc-combo",title:a.stem_combo.en},a.stem_combo.zh):null)}function re(l){let a=l.chart,t=l.selected,s=ee(()=>{let m={};return(a.palaces||[]).forEach(n=>{m[n.num]=n}),m},[a]);return e("div",{className:"qm-board",role:"grid","aria-label":"\u5947\u9580\u4E5D\u5BAE\u76E4"},Ne.map((m,n)=>m.map(c=>e(we,{key:c,palace:s[c],selected:t,highlight:l.highlight,onSelect:()=>l.onSelect(c)}))))}function oe(l){let a=l.palace;if(!a)return e("div",{className:"qm-detail-empty"},e("div",{className:"qm-detail-empty-icon"},"\u2630"),e("p",null,"\u9EDE\u9078\u4E5D\u5BAE\u4E2D\u4EFB\u4F55\u4E00\u5BAE\uFF0C\u67E5\u770B\u8A72\u5BAE\u7684\u516B\u795E\u3001\u4E5D\u661F\u3001\u516B\u9580\u3001\u5929\u5730\u76E4\u5E72\u3001\u683C\u5C40\u8207\u89E3\u8B80\u3002"));let t=a.stem_combo,s=l.stemsInfo||{},m=s[a.heaven_stem],n=s[a.earth_stem];return e("div",{className:"qm-detail"},e("div",{className:"qm-detail-head"},e("div",null,e("div",{className:"qm-detail-kicker"},a.dir+" \xB7 "+a.element+" \xB7 "+(a.branches||"\u4E2D\u5BAE")),e("h3",{className:"qm-detail-title"},a.name+Q[a.num]+"\u5BAE"),e("p",{className:"qm-detail-note"},a.note)),e("div",{className:"qm-detail-badges"},e("span",{className:"qm-badge"},"\u5BAE\u6C23 "+a.palace_strength),e("span",{className:"qm-badge"},"\u4E94\u884C "+a.element))),a.tags&&a.tags.length?e("div",{className:"qm-detail-tags"},a.tags.map((c,q)=>e(N,{key:q,tone:"accent"},c))):null,a.is_center?e("p",{className:"qm-p"},"\u4E2D\u4E94\u5BAE\u4E0D\u7ACB\u516B\u9580\u4E5D\u661F\uFF1B\u5929\u79BD\u661F\u5BC4\u5764\u4E8C\u5BAE\uFF0C\u4E2D\u5BAE\u5730\u76E4\u5E72\u96A8\u5764\u5BAE\u5929\u76E4\u65CB\u8F49\uFF08\u5BC4\u5E72\uFF09\u3002"):e("div",{className:"qm-comp-grid"},e("div",{className:"qm-comp"},e("span",{className:"qm-comp-label"},"\u516B\u795E"),e("span",{className:y("qm-comp-val","kind-"+(a.deity_info&&a.deity_info.class||"plain"))},a.deity||"\u2014"),e("span",{className:"qm-comp-sub"},a.deity_info?a.deity_info.en:"")),e("div",{className:"qm-comp"},e("span",{className:"qm-comp-label"},"\u4E5D\u661F"),e("span",{className:y("qm-comp-val","kind-"+(a.star_info&&a.star_info.class||"plain"))},(a.star||"\u2014")+(a.star_extra?" / "+a.star_extra:"")),e("span",{className:"qm-comp-sub"},a.star_info&&a.star_info.en||"")),e("div",{className:"qm-comp"},e("span",{className:"qm-comp-label"},"\u516B\u9580"),e("span",{className:y("qm-comp-val","kind-"+(a.door_info&&a.door_info.class||"plain"))},a.door||"\u2014"),e("span",{className:"qm-comp-sub"},a.door_info&&a.door_info.en||"")),e("div",{className:"qm-comp"},e("span",{className:"qm-comp-label"},"\u9580\u5BAE\u95DC\u4FC2"),e("span",{className:"qm-comp-val qm-small"},(a.door_states||[]).join("\u3001")||"\u2014"),e("span",{className:"qm-comp-sub"},a.door_states&&a.door_states.length>1?"\u9580\u8207\u5BAE\u4F4D\u4E94\u884C\u95DC\u4FC2":"")),e("div",{className:"qm-comp"},e("span",{className:"qm-comp-label"},"\u5929\u76E4\u5E72"),e("span",{className:y("qm-comp-val",G.indexOf(a.heaven_stem)>=0&&"sanqi")},(a.heaven_stem||"\u2014")+(a.heaven_extra?" + "+a.heaven_extra:"")),e("span",{className:"qm-comp-sub"},m?m.en+" \xB7 "+m.element:"")),e("div",{className:"qm-comp"},e("span",{className:"qm-comp-label"},"\u5730\u76E4\u5E72"),e("span",{className:"qm-comp-val"},a.earth_stem||"\u2014"),e("span",{className:"qm-comp-sub"},n?n.en+" \xB7 "+n.element:""))),e("div",{className:"qm-strength-row"},a.strength&&a.strength.door?e(N,null,"\u9580\u6C23\uFF1A"+a.strength.door):null,a.strength&&a.strength.star?e(N,null,"\u661F\u6C23\uFF1A"+a.strength.star):null,a.void?e(N,{tone:"bad"},"\u7A7A\u4EA1\uFF1A\u529B\u91CF\u6E1B\u5F31"):null,a.horse?e(N,{tone:"warn"},"\u99AC\u661F\uFF1A\u4E3B\u79FB\u52D5"):null,a.is_zhishi?e(N,{tone:"accent"},"\u503C\u4F7F\u9580"):null,a.is_zhifu?e(N,{tone:"accent"},"\u503C\u7B26\u661F"):null),t?e("div",{className:"qm-block"},e("div",{className:"qm-block-title"},"\u5341\u5E72\u524B\u61C9 \xB7 \u5929\u76E4"+t.key[0]+"\u52A0\u5730\u76E4"+t.key[1]),e("div",{className:"qm-combo-head"},e("span",{className:"qm-combo-zh"},t.zh),e("span",{className:"qm-combo-en"},t.en),e(N,{tone:t.level==="\u5409"?"good":t.level==="\u51F6"?"bad":"plain"},t.level)),e("p",{className:"qm-block-desc"},t.desc)):null,a.formations&&a.formations.length?e("div",{className:"qm-block"},e("div",{className:"qm-block-title"},"\u683C\u5C40\uFF08"+a.formations.length+"\uFF09"),a.formations.map((c,q)=>e("div",{key:q,className:"qm-formation"},e("div",{className:"qm-formation-head"},e("span",{className:y("qm-formation-zh","kind-"+Z[c.kind])},c.zh),e("span",{className:"qm-formation-en"},c.en),e(N,{tone:c.kind==="\u5409"?"good":c.kind==="\u51F6"?"bad":"plain"},c.kind)),e("p",{className:"qm-block-desc"},c.desc)))):null)}function ne(){return e("div",{className:"qm-legend"},e("span",{className:"qm-legend-item"},e("i",{className:"qm-dot kind-good"}),"\u795E\uFF0F\u661F\uFF0F\u9580 \u5409"),e("span",{className:"qm-legend-item"},e("i",{className:"qm-dot kind-plain"}),"\u4E2D\u5E73"),e("span",{className:"qm-legend-item"},e("i",{className:"qm-dot kind-bad"}),"\u51F6"),e("span",{className:"qm-legend-item"},e("i",{className:"qm-dot kind-sanqi"}),"\u5929\u76E4\u4E09\u5947\uFF08\u91D1\uFF09"),e("span",{className:"qm-legend-item"},e("i",{className:"qm-dot kind-void"}),"\u7A7A\u4EA1"),e("span",{className:"qm-legend-item"},e("i",{className:"qm-dot kind-horse"}),"\u99AC\u661F"),e("span",{className:"qm-legend-item qm-legend-note"},"\u683C\u5C40\u6A19\u7C64\uFF1A\u7DA0\uFF1D\u5409\u683C\u3001\u7D05\uFF1D\u51F6\u683C"))}function de(l){let a=l.chart,t=a.flags||[];return e(U,null,e("div",{className:"qm-facts"},e("div",{className:"qm-fact qm-fact-main"},e("span",{className:"qm-fact-k"},"\u5C40"),e("span",{className:"qm-fact-v"},a.structure_label),e("span",{className:"qm-fact-s"},a.solar_term.name+"\uFF08"+a.solar_term.en+"\uFF09\xB7 "+a.yuan+"\u5143 \xB7 \u7B26\u982D"+a.fu_tou)),e("div",{className:"qm-fact"},e("span",{className:"qm-fact-k"},"\u56DB\u67F1"),e("span",{className:"qm-fact-v qm-pillars"},["\u5E74","\u6708","\u65E5","\u6642"].map((s,m)=>{let n=[a.pillars.year,a.pillars.month,a.pillars.day,a.pillars.hour][m];return e("span",{key:m,className:"qm-pillar"},e("i",{className:"qm-pillar-k"},s),e("b",null,n[0]),e("em",null,n[1]))})),e("span",{className:"qm-fact-s"},a.lunar)),e("div",{className:"qm-fact"},e("span",{className:"qm-fact-k"},"\u7B26\u9996 / \u65EC"),e("span",{className:"qm-fact-v"},a.fushou+" \xB7 "+a.pillar_used.xun),e("span",{className:"qm-fact-s"},"\u503C\u7B26\u661F\uFF1A"+a.zhifu_star+"\uFF08"+a.palaces.find(s=>s.num===a.zhifu_star_palace).name+"\u5BAE\uFF09")),e("div",{className:"qm-fact"},e("span",{className:"qm-fact-k"},"\u503C\u4F7F"),e("span",{className:"qm-fact-v"},a.zhishi_door),e("span",{className:"qm-fact-s"},"\u843D"+a.palaces.find(s=>s.num===a.zhishi_palace).name+"\u5BAE \xB7 \u6642\u5E72"+a.pillar_used.stem)),e("div",{className:"qm-fact"},e("span",{className:"qm-fact-k"},"\u7A7A\u4EA1 / \u99AC\u661F"),e("span",{className:"qm-fact-v"},a.kongwang.branches.join("")+" \xB7 \u99AC"+a.horse.branch),e("span",{className:"qm-fact-s"},"\u7A7A\u4EA1\u5BAE\uFF1A"+a.kongwang.palaces.map(s=>Q[s]+"\u5BAE").join("\u3001")+" \xB7 \u99AC\u661F\u843D"+Q[a.horse.palace]+"\u5BAE"))),t.length?e("div",{className:"qm-flags"},t.map((s,m)=>e("span",{key:m,className:y("qm-flag","kind-"+Z[s.kind]),title:s.text},s.zh))):null)}function ce(l){let a=l.chart,t=[{key:"day",label:"\u65E5\u5E72\xB7\u81EA\u5DF1",palace:a.stem_locations.day.palace,stem:a.stem_locations.day.stem},{key:"hour",label:"\u6642\u5E72\xB7\u4E8B\u60C5",palace:a.stem_locations.hour.palace,stem:a.stem_locations.hour.stem},{key:"month",label:"\u6708\u5E72\xB7\u5C0D\u624B",palace:a.stem_locations.month.palace,stem:a.stem_locations.month.stem},{key:"year",label:"\u5E74\u5E72\xB7\u74B0\u5883",palace:a.stem_locations.year.palace,stem:a.stem_locations.year.stem},{key:"zhifu",label:"\u503C\u7B26 "+a.zhifu_star,palace:a.zhifu_star_palace},{key:"zhishi",label:"\u503C\u4F7F "+a.zhishi_door,palace:a.zhishi_palace},{key:"horse",label:"\u99AC\u661F",palace:a.horse.palace}];return e("div",{className:"qm-jump"},e("span",{className:"qm-jump-label"},"\u5FEB\u901F\u5B9A\u4F4D"),t.map(s=>e("button",{key:s.key,type:"button",className:y("qm-jump-btn",l.selected===s.palace&&"active"),onClick:()=>l.onSelect(s.palace)},s.label+(s.stem?"\uFF08"+s.stem+"\uFF09":"")+" \u2192 "+Q[s.palace]+"\u5BAE")))}function pe(l){let a=l.chart,t=a.best_palaces||[],s=a.worst_palaces||[];return e("div",{className:"qm-directions"},t.length?e("div",{className:"qm-dir-col"},e("div",{className:"qm-dir-title"},"\u6709\u5229\u65B9\u4F4D"),t.map((m,n)=>e("button",{key:n,type:"button",className:"qm-dir-item",onClick:()=>l.onSelect(m.num)},e("span",{className:"qm-dir-name"},m.dir+" \xB7 "+m.name+"\u5BAE"),e("span",{className:"qm-dir-reason"},m.reason)))):null,s.length?e("div",{className:"qm-dir-col"},e("div",{className:"qm-dir-title"},"\u907F\u958B\u65B9\u4F4D"),s.map((m,n)=>e("button",{key:n,type:"button",className:"qm-dir-item qm-dir-bad",onClick:()=>l.onSelect(m.num)},e("span",{className:"qm-dir-name"},m.dir+" \xB7 "+m.name+"\u5BAE"),e("span",{className:"qm-dir-reason"},(m.door||"")+" \xB7 \u6C23\u5F31")))):null)}function ke(l){let a=l.chart,[t,s]=u(null);R(()=>{s(null)},[a&&a.input&&a.input.dt,a&&a.input&&a.input.mode]);let m=ee(()=>{let n={};return(a.palaces||[]).forEach(c=>{n[c.num]=c}),n},[a]);return e(U,null,e(de,{chart:a}),e("div",{className:"qm-chart-layout"},e("div",{className:"qm-board-col"},e("div",{className:"qm-board-note"},"\u4E5D\u5BAE\u65B9\u4F4D\uFF1A\u4E0A\u5357\u4E0B\u5317 \xB7 \u5DE6\u6771\u53F3\u897F\uFF08\u5DFD\u6771\u5357 \xB7 \u96E2\u5357 \xB7 \u5764\u897F\u5357 \xB7 \u9707\u6771 \xB7 \u514C\u897F \xB7 \u826E\u6771\u5317 \xB7 \u574E\u5317 \xB7 \u4E7E\u897F\u5317\uFF09"),e(re,{chart:a,selected:t,onSelect:s}),e(ne),e(ce,{chart:a,selected:t,onSelect:s}),e(pe,{chart:a,onSelect:s})),e("aside",{className:"qm-aside"},e(oe,{palace:t!=null?m[t]:null,stemsInfo:l.stemsInfo}))))}function ze(l){let a=l.reading,t=a.verdict;return e("div",{className:"qm-verdict qm-verdict-"+(t==="\u9806"?"good":t==="\u9700\u8B39\u614E"?"bad":"plain")},e("div",{className:"qm-verdict-top"},e("span",{className:"qm-verdict-grade"},t),e("div",null,e("div",{className:"qm-verdict-cat"},a.category_label+" \xB7 "+a.category_en),e("div",{className:"qm-verdict-head"},a.headline)),e("span",{className:"qm-verdict-score",title:"\u898F\u5247\u5F0F\u7D9C\u5408\u5206\u6578"},(a.score>0?"+":"")+a.score)),e("p",{className:"qm-verdict-intro"},a.intro))}function _e(l){let a=l.god,t=a.score>=3?"good":a.score<=-2?"bad":"plain";return e("div",{className:"qm-god qm-god-"+t},e("div",{className:"qm-god-head"},e("div",null,e("div",{className:"qm-god-label"},a.label),e("div",{className:"qm-god-palace"},a.palace_label+" \xB7 "+a.strength+" \xB7 "+a.element)),e("span",{className:y("qm-god-score","kind-"+t)},(a.score>0?"+":"")+a.score)),e("div",{className:"qm-god-comps"},a.deity?e(N,null,"\u795E "+a.deity):null,a.star?e(N,null,"\u661F "+a.star+(a.star_extra?"\u30FB"+a.star_extra:"")):null,a.door?e(N,null,"\u9580 "+a.door):null,a.heaven_stem?e(N,{tone:G.indexOf(a.heaven_stem)>=0?"accent":null},"\u5929 "+a.heaven_stem+(a.heaven_extra?"+"+a.heaven_extra:"")):null,e(N,null,"\u5730 "+a.earth_stem),a.void?e(N,{tone:"bad"},"\u7A7A\u4EA1"):null,a.horse?e(N,{tone:"warn"},"\u99AC\u661F"):null),a.formations&&a.formations.length?e("div",{className:"qm-god-forms"},a.formations.map((s,m)=>e(N,{key:m,tone:s.kind==="\u5409"?"good":"bad"},s.zh))):null,a.stem_combo?e("div",{className:"qm-god-combo"},"\u5341\u5E72\u524B\u61C9\uFF1A"+a.stem_combo.zh+"\uFF08"+a.stem_combo.level+"\uFF09"):null,a.strengths.length?e("ul",{className:"qm-list qm-list-good"},a.strengths.slice(0,2).map((s,m)=>e("li",{key:m},s))):null,a.cautions.length?e("ul",{className:"qm-list qm-list-bad"},a.cautions.slice(0,2).map((s,m)=>e("li",{key:m},s))):null,e("div",{className:"qm-god-rel"},"\u8207\u65E5\u5E72\u5BAE\uFF1A"+a.relation_text))}function Se(l){let a=l.meta,[t,s]=u("general"),[m,n]=u({loading:!0,data:null,error:null}),c=K(()=>{n({loading:!0,data:m.data,error:null}),I("/interpret",{dt:l.dtParam,tz:l.tz,mode:l.mode,category:t}).then(o=>n({loading:!1,data:o,error:null})).catch(o=>n({loading:!1,data:null,error:String(o&&o.message?o.message:o)}))},[l.dtParam,l.tz,l.mode,t]);R(()=>{c()},[c]);let q=m.data;return e("div",{className:"qm-stack"},e("div",{className:"qm-cat-pills"},(a.categories||[]).map(o=>e("button",{key:o.id,type:"button",className:y("qm-pill",t===o.id&&"active"),onClick:()=>s(o.id)},o.label))),m.loading&&!q?e(D,{label:"\u6B63\u5728\u4EE5\u7528\u795E\u898F\u5247\u89E3\u8B80\u2026"}):null,m.error?e(J,{text:m.error,onRetry:c}):null,q?e(U,null,e(ze,{reading:q}),e("div",{className:"qm-vs"},e("div",{className:"qm-vs-card"},e("span",{className:"qm-vs-k"},"\u81EA\u5DF1 \xB7 \u65E5\u5E72"+q.self_vs_event.self.stem),e("span",{className:"qm-vs-v"},q.self_vs_event.self.name+Q[q.self_vs_event.self.palace_num]+"\u5BAE\uFF08"+q.self_vs_event.self.dir+"\xB7"+q.self_vs_event.self.element+"\uFF09")),e("div",{className:"qm-vs-arrow"},e("span",{className:"qm-vs-rel"},q.self_vs_event.verdict),e("span",{className:"qm-vs-text"},q.self_vs_event.text)),e("div",{className:"qm-vs-card"},e("span",{className:"qm-vs-k"},"\u4E8B\u60C5 \xB7 \u6642\u5E72"+q.self_vs_event.event.stem),e("span",{className:"qm-vs-v"},q.self_vs_event.event.name+Q[q.self_vs_event.event.palace_num]+"\u5BAE\uFF08"+q.self_vs_event.event.dir+"\xB7"+q.self_vs_event.event.element+"\uFF09"))),e(ye,{title:"\u7528\u795E\u843D\u5BAE",sub:"\u898F\u5247\u5F0F\uFF1A\u4EE5\u5DE5\u5177\u8A08\u7B97\u843D\u5BAE\u3001\u65FA\u8870\u3001\u751F\u524B\u8207\u683C\u5C40"}),e("div",{className:"qm-gods"},(q.gods||[]).map((o,w)=>e(_e,{key:w,god:o}))),e("div",{className:"qm-three"},e("div",{className:"qm-panel qm-panel-good"},e("div",{className:"qm-panel-title"},"\u6709\u5229\u56E0\u7D20"),q.strengths&&q.strengths.length?e("ul",{className:"qm-list"},q.strengths.map((o,w)=>e("li",{key:w},o))):e("p",{className:"qm-dim"},"\u76E4\u9762\u672A\u898B\u660E\u986F\u5409\u8C61\uFF0C\u5B9C\u5B88\u3001\u5B9C\u7D2F\u7A4D\u3002")),e("div",{className:"qm-panel qm-panel-bad"},e("div",{className:"qm-panel-title"},"\u9700\u8981\u7559\u610F"),q.cautions&&q.cautions.length?e("ul",{className:"qm-list"},q.cautions.map((o,w)=>e("li",{key:w},o))):e("p",{className:"qm-dim"},"\u672A\u898B\u660E\u986F\u51F6\u8C61\uFF1B\u4ECD\u9808\u770B\u7A7A\u4EA1\u8207\u6642\u6A5F\u3002")),e("div",{className:"qm-panel"},e("div",{className:"qm-panel-title"},"\u5EFA\u8B70\u8207\u65B9\u4F4D"),e("ul",{className:"qm-list"},(q.advice||[]).map((o,w)=>e("li",{key:w},o))),q.flags&&q.flags.length?e("div",{className:"qm-flags-row"},q.flags.map((o,w)=>e("span",{key:w,className:y("qm-flag","kind-"+Z[o.kind]),title:o.text},o.zh))):null)),e("p",{className:"qm-disclaimer"},q.disclaimer)):null)}function Ce(l){let a=l.meta,[t,s]=u("general"),[m,n]=u((l.date||"").slice(0,10)),[c,q]=u(3),[o,w]=u(7),[z,E]=u(23),[v,h]=u({loading:!1,data:null,error:null});R(()=>{n((l.date||"").slice(0,10))},[l.date]);let C=K(()=>{h({loading:!0,data:v.data,error:null}),I("/auspicious",{date:m,days:c,purpose:t,tz:l.tz,hour_from:o,hour_to:z,limit:14}).then(r=>h({loading:!1,data:r,error:null})).catch(r=>h({loading:!1,data:null,error:String(r&&r.message?r.message:r)}))},[m,c,t,l.tz,o,z]);R(()=>{C()},[t,l.tz]);let d=v.data;return e("div",{className:"qm-stack"},e("div",{className:"qm-scan-controls"},e("label",{className:"qm-field"},e("span",null,"\u7528\u9014"),e("select",{value:t,onChange:r=>s(r.target.value)},(a.purposes||[]).map(r=>e("option",{key:r.id,value:r.id},r.label)))),e("label",{className:"qm-field"},e("span",null,"\u8D77\u59CB\u65E5\u671F"),e("input",{type:"date",value:m,onChange:r=>n(r.target.value)})),e("label",{className:"qm-field qm-field-sm"},e("span",null,"\u65E5\u6578"),e("select",{value:c,onChange:r=>q(Number(r.target.value))},[1,2,3,5,7,14].map(r=>e("option",{key:r,value:r},r+" \u65E5")))),e("label",{className:"qm-field qm-field-sm"},e("span",null,"\u7531"),e("select",{value:o,onChange:r=>w(Number(r.target.value))},[0,5,7,9,11,13].map(r=>e("option",{key:r,value:r},r+":00")))),e("label",{className:"qm-field qm-field-sm"},e("span",null,"\u81F3"),e("select",{value:z,onChange:r=>E(Number(r.target.value))},[15,17,19,21,23,24].filter(r=>r>o).map(r=>e("option",{key:r,value:r},r+":00")))),e("button",{type:"button",className:"qm-btn qm-btn-primary",onClick:C,disabled:v.loading},v.loading?"\u6383\u63CF\u4E2D\u2026":"\u6383\u63CF\u5409\u6642")),v.loading&&!d?e(D,{label:"\u6B63\u5728\u9010\u500B\u6642\u8FB0\u8D77\u76E4\u8A55\u5206\u2026"}):null,v.error?e(J,{text:v.error,onRetry:C}):null,d?e(U,null,e("div",{className:"qm-scan-summary"},e("span",null,d.start_date+" \u8D77 "+d.days+" \u65E5 \xB7 "+d.purpose_label+" \xB7 \u5171 "+d.count+" \u500B\u6642\u8FB0 \xB7 \u5409\uFF0F\u4E0A\u5409 "+d.good_count+" \u500B")),e("div",{className:"qm-sec-head"},e("h2",{className:"qm-sec-title"},"\u6383\u63CF\u7D50\u679C"),e("span",{className:"qm-sec-sub"},"\u6309\u8A55\u5206\u7531\u9AD8\u81F3\u4F4E\uFF1B\u9EDE\u300C\u5957\u7528\u300D\u5373\u8D77\u8A72\u6642\u8FB0\u76E4")),e("div",{className:"qm-times"},(d.results||[]).map((r,_)=>{let i=[];l.onUse&&i.push(e("button",{key:"use",type:"button",className:"qm-btn qm-btn-sm",onClick:()=>l.onUse(r.dt)},"\u5957\u7528"));let b=[];return(r.reasons||[]).forEach((P,O)=>b.push(e(N,{key:"r"+O,tone:"good"},P))),(r.warnings||[]).forEach((P,O)=>b.push(e(N,{key:"w"+O,tone:"bad"},P))),r.direction&&b.push(e(N,{key:"dir",tone:"accent"},"\u65B9\u4F4D "+r.direction.dir+"\uFF08"+r.direction.palace+"\u5BAE\uFF09")),e("div",{key:_,className:"qm-time qm-time-"+(me[r.grade]||"plain")},e("div",{className:"qm-time-grade"},e("span",null,r.grade),e("span",{className:"qm-time-score-sm"},(r.score>0?"+":"")+r.score)),e("div",{className:"qm-time-main"},e("div",{className:"qm-time-when"},e("span",{className:"qm-time-date"},r.date),e("span",{className:"qm-time-slot"},r.slot_label),e("span",{className:"qm-time-struct"},r.structure+" \xB7 "+r.pillars.hour+"\u6642")),e("div",{className:"qm-time-tags"},b)),e("div",{className:"qm-time-side"},i))}),(d.results||[]).length===0?e("p",{className:"qm-dim"},"\u6307\u5B9A\u6642\u6BB5\u5167\u6C92\u6709\u53EF\u6383\u63CF\u7684\u6642\u8FB0\u3002"):null),e("p",{className:"qm-note"},d.note+" "+d.disclaimer)):null)}function je(l){let[a,t]=u({loading:!0,data:null,error:null}),s=K(()=>{t({loading:!0,data:a.data,error:null}),I("/month",{dt:l.dtParam,tz:l.tz}).then(c=>t({loading:!1,data:c,error:null})).catch(c=>t({loading:!1,data:null,error:String(c&&c.message?c.message:c)}))},[l.dtParam,l.tz]);if(R(()=>{s()},[s]),a.loading&&!a.data)return e(D,{label:"\u6B63\u5728\u8D77\u6708\u76E4\u2026"});if(a.error)return e(J,{text:a.error,onRetry:s});let m=a.data;if(!m)return null;let n=m.chart;return e("div",{className:"qm-stack"},e("div",{className:"qm-notebox"},e("b",null,"\u6708\u76E4\u8AAA\u660E\uFF1A"),m.note,e("span",{className:"qm-dim"},"\uFF08"+n.pillars.year+"\u5E74 "+n.pillars.month+"\u6708 \xB7 "+n.structure_label+"\uFF09")),e(de,{chart:n}),e("div",{className:"qm-chart-layout"},e("div",{className:"qm-board-col"},e(re,{chart:n,selected:l.selected,onSelect:l.onSelect}),e(ne),e(ce,{chart:n,selected:l.selected,onSelect:l.onSelect}),e(pe,{chart:n,onSelect:l.onSelect})),e("aside",{className:"qm-aside"},e(oe,{palace:l.selected?n.palaces.find(c=>c.num===l.selected):null,stemsInfo:l.stemsInfo}))))}let Te=[{id:"doors",label:"\u516B\u9580"},{id:"stars",label:"\u4E5D\u661F"},{id:"deities",label:"\u516B\u795E"},{id:"stems",label:"\u5341\u5E72"},{id:"formations",label:"\u683C\u5C40"},{id:"combos",label:"\u5341\u5E72\u524B\u61C9"},{id:"terms",label:"\u540D\u8A5E"},{id:"suntzu",label:"\u5B6B\u5B50\u5175\u6CD5"},{id:"usage",label:"\u7528\u6CD5"},{id:"books",label:"\u66F8\u76EE"}];function ae(l){let a=l.kind;return a?e(N,{tone:a==="\u5409"||a==="\u534A\u5409"||a==="\u4E0A\u5409"?"good":a==="\u51F6"||a==="\u4E0D\u5B9C"?"bad":"plain"},a):null}function Ae(l){let a=l.name,t=l.info;return e("div",{className:"qm-dict-card"},e("div",{className:"qm-dict-head"},e("div",null,e("div",{className:"qm-dict-zh"},a),e("div",{className:"qm-dict-en"},t.en||"")),e("div",{className:"qm-dict-side"},t.element?e(N,null,t.element):null,t.class?e(ae,{kind:t.class}):null)),t.keywords&&t.keywords.length?e("div",{className:"qm-dict-kw"},t.keywords.map((s,m)=>e("span",{key:m},s))):null,t.overview?e("p",{className:"qm-p"},t.overview):null,t.strengths?e("p",{className:"qm-p qm-small"},e("b",null,"\u5B9C\uFF1A"),t.strengths):null,t.weaknesses?e("p",{className:"qm-p qm-small"},e("b",null,"\u5FCC\uFF1A"),t.weaknesses):null,t.people?e("p",{className:"qm-p qm-small qm-dim"},"\u4EBA\u7269\uFF1A"+t.people+(t.places?" \xB7 \u5834\u6240\uFF1A"+t.places:"")+(t.health?" \xB7 \u5065\u5EB7\uFF1A"+t.health:"")):null)}function Ee(l){let[a,t]=u("doors"),[s,m]=u(""),[n,c]=u({loading:!0,data:null,error:null}),[q,o]=u(null),[w,z]=u("\u4E19"),[E,v]=u("\u620A");R(()=>{c({loading:!0,data:null,error:null}),I("/glossary",{topic:a}).then(i=>c({loading:!1,data:i,error:null})).catch(i=>c({loading:!1,data:null,error:String(i&&i.message?i.message:i)}))},[a]),R(()=>{a==="combos"&&!q&&I("/glossary",{topic:"combos"}).then(i=>o(i)).catch(()=>{})},[a,q]);let h=n.data&&n.data.topics?n.data.topics[a]:null,C=s.trim().toLowerCase(),d=i=>!C||JSON.stringify(i).toLowerCase().indexOf(C)>=0,r=a==="combos"&&q&&q.topics&&q.topics.combos?q.topics.combos.items:null,_=r?r[w+E]:null;return e("div",{className:"qm-stack"},e("div",{className:"qm-dict-topbar"},e("div",{className:"qm-cat-pills"},Te.map(i=>e("button",{key:i.id,type:"button",className:y("qm-pill",a===i.id&&"active"),onClick:()=>{t(i.id),m("")}},i.label))),e("input",{type:"search",className:"qm-search",placeholder:"\u641C\u5C0B\u8FAD\u5178\uFF08\u4F8B\u5982\uFF1A\u751F\u9580\u3001\u9752\u9F8D\u8FD4\u9996\u3001\u4E19\u620A\uFF09",value:s,onChange:i=>m(i.target.value)})),n.loading?e(D,{label:"\u8F09\u5165\u8FAD\u5178\u2026"}):null,n.error?e(J,{text:n.error}):null,h?e("div",{className:"qm-dict-body"},a==="doors"||a==="stars"||a==="deities"?e("div",{className:"qm-dict-grid"},Object.keys(h.items).filter(i=>d(i)||d(h.items[i])).map(i=>e(Ae,{key:i,name:i,info:h.items[i]}))):null,a==="stems"?e("div",{className:"qm-dict-grid"},Object.keys(h.items).filter(i=>d(i)||d(h.items[i])).map(i=>{let b=h.items[i];return e("div",{key:i,className:"qm-dict-card"},e("div",{className:"qm-dict-head"},e("div",null,e("div",{className:"qm-dict-zh"},i+" \xB7 "+b.title),e("div",{className:"qm-dict-en"},b.en+" \xB7 "+b.polarity+b.element)),e("div",{className:"qm-dict-side"},e(N,null,b.polarity+"\u5E72"))),e("div",{className:"qm-dict-kw"},(b.keywords||[]).map((P,O)=>e("span",{key:O},P))),e("p",{className:"qm-p"},b.role))})):null,a==="formations"?e("div",{className:"qm-dict-grid"},Object.keys(h.items).filter(i=>d(i)||d(h.items[i])).map(i=>{let b=h.items[i];return e("div",{key:i,className:"qm-dict-card"},e("div",{className:"qm-dict-head"},e("div",null,e("div",{className:"qm-dict-zh"},b.zh),e("div",{className:"qm-dict-en"},b.en)),e(ae,{kind:b.kind})),e("p",{className:"qm-p qm-small"},b.desc))})):null,a==="combos"?e("div",{className:"qm-combos"},e("p",{className:"qm-p qm-small"},"\u9078\u5929\u76E4\u5E72\uFF08\u4E0A\uFF09\u8207\u5730\u76E4\u5E72\uFF08\u4E0B\uFF09\uFF0C\u67E5\u770B 100 \u7D44\u5341\u5E72\u524B\u61C9\u7684\u683C\u5C40\u540D\u3001\u5409\u51F6\u8207\u89E3\u8AAA\uFF08\u5F15\u81EA 540 Yang Structure\uFF09\u3002"),e("div",{className:"qm-combo-pick"},e("div",{className:"qm-combo-row"},e("span",{className:"qm-combo-rowlabel"},"\u5929\u76E4"),"\u7532\u4E59\u4E19\u4E01\u620A\u5DF1\u5E9A\u8F9B\u58EC\u7678".split("").map(i=>e("button",{key:i,type:"button",className:y("qm-stem-btn",w===i&&"active"),onClick:()=>z(i)},i))),e("div",{className:"qm-combo-row"},e("span",{className:"qm-combo-rowlabel"},"\u5730\u76E4"),"\u7532\u4E59\u4E19\u4E01\u620A\u5DF1\u5E9A\u8F9B\u58EC\u7678".split("").map(i=>e("button",{key:i,type:"button",className:y("qm-stem-btn",E===i&&"active"),onClick:()=>v(i)},i)))),r?e("div",{className:"qm-combo-card"},_?e(U,null,e("div",{className:"qm-combo-title"},e("span",{className:"qm-combo-big"},"\u5929\u76E4"+w+" \u52A0 \u5730\u76E4"+E),e("span",{className:"qm-combo-zh"},_.zh),e("span",{className:"qm-combo-en"},_.en),e(ae,{kind:_.level})),e("p",{className:"qm-p"},_.desc)):e("p",{className:"qm-dim"},"\u627E\u4E0D\u5230\u6B64\u7D44\u5408"),e("details",{className:"qm-combo-all"},e("summary",null,"\u5C55\u958B\u5168\u90E8 100 \u7D44\u5217\u8868"),e("div",{className:"qm-combo-grid"},Object.keys(r).filter(i=>d(i)||d(r[i])).map(i=>{let b=r[i];return e("button",{key:i,type:"button",className:"qm-combo-mini",onClick:()=>{z(i[0]),v(i[1])}},e("b",null,i),e("span",null,b.zh),e("i",{className:y("kind-"+(b.level==="\u5409"?"good":b.level==="\u51F6"?"bad":"plain"))},b.level))})))):e(D,{label:"\u8F09\u5165\u5341\u5E72\u524B\u61C9\u2026"})):null,a==="terms"?e("div",{className:"qm-terms"},h.items.filter(d).map((i,b)=>e("details",{key:b,className:"qm-term",open:b===0},e("summary",null,e("b",null,i.term),e("span",{className:"qm-term-en"},i.en)),e("p",{className:"qm-p"},i.text)))):null,a==="suntzu"?e("div",{className:"qm-dict-grid"},h.items.filter(d).map((i,b)=>e("div",{key:b,className:"qm-dict-card"},e("div",{className:"qm-dict-head"},e("div",null,e("div",{className:"qm-dict-zh"},i.no+". "+i.zh),e("div",{className:"qm-dict-en"},i.en)),e(N,{tone:"accent"},"\u5B6B\u5B50\u5175\u6CD5")),e("p",{className:"qm-p qm-small"},e("b",null,"\u539F\u610F\uFF1A"),i.idea),e("p",{className:"qm-p qm-small"},e("b",null,"\u5947\u9580\uFF1A"),i.qimen),e("p",{className:"qm-p qm-small qm-dim"},"\u770B\u76E4\u91CD\u9EDE\uFF1A"+i.look)))):null,a==="usage"?e("div",{className:"qm-dict-grid"},h.items.filter(d).map((i,b)=>e("div",{key:i.id||b,className:"qm-dict-card"},e("div",{className:"qm-dict-head"},e("div",{className:"qm-dict-zh"},i.title)),e("p",{className:"qm-p"},i.text)))):null,a==="books"?e("div",{className:"qm-dict-grid"},h.items.filter(d).map((i,b)=>e("div",{key:b,className:"qm-dict-card"},e("div",{className:"qm-dict-zh"},i.title),e("p",{className:"qm-p qm-small"},i.use)))):null):null)}function Oe(l){let a=l.meta;return e("div",{className:"qm-stack"},e("div",{className:"qm-how-intro"},e("h2",{className:"qm-how-title"},"\u5947\u9580\u9041\u7532 \xB7 \u53EF\u4EE5\u9EDE\u7528\uFF1F"),e("p",{className:"qm-p"},"\u5947\u9580\u9041\u7532\u4FC2\u4E00\u5957\u300C\u6642\u9593 \xD7 \u65B9\u4F4D \xD7 \u4EBA\u4E8B\u300D\u5605\u6C7A\u7B56\u6846\u67B6\uFF1A\u540C\u4E00\u500B\u6642\u8FB0\uFF0C\u4E5D\u5BAE\u65B9\u4F4D\u5404\u6709\u516B\u9580\u3001\u4E5D\u661F\u3001\u516B\u795E\u8207\u5929\u5730\u76E4\u5E72\uFF0C\u53CD\u6620\u5514\u540C\u65B9\u5411\u5605\u6A5F\u6703\u8207\u963B\u529B\u3002"),e("p",{className:"qm-p"},"\u4F60\u53EF\u4EE5\u7576\u4F62\u4FC2\u300C\u7D2B\u5FAE\u6597\u6578\u770B\u5927\u52E2\u3001\u5947\u9580\u9041\u7532\u770B\u7576\u4E0B\u6642\u6A5F\u540C\u65B9\u4F4D\u300D\uFF1A\u7D2B\u5FAE\u5206\u9801\uFF08\u5074\u6B04\u300C\u7D2B\u5FAE\u6597\u6578\u300D\uFF09\u7747\u5341\u5E74\u5927\u9650\u8207\u6D41\u5E74\uFF0C\u5947\u9580\u5206\u9801\u55BA\u4F60\u8981\u884C\u52D5\u5605\u4E00\u523B\uFF0C\u5E6B\u4F60\u63C0\u6642\u8FB0\u3001\u65B9\u4F4D\u540C\u7B56\u7565\u3002")),e("div",{className:"qm-how-grid"},(a.usage||[]).map((t,s)=>e("div",{key:t.id||s,className:"qm-how-card"},e("div",{className:"qm-how-card-title"},t.title),e("p",{className:"qm-p qm-small"},t.text)))),e("div",{className:"qm-panel"},e("div",{className:"qm-panel-title"},"\u9EDE\u6A23\u958B\u59CB\uFF083 \u6B65\uFF09"),e("ol",{className:"qm-ol"},e("li",null,"\u5728\u300C\u76E4\u9762\u300D\u5206\u9801\uFF0C\u8F38\u5165\u65E5\u671F\u6642\u9593\uFF08\u9810\u8A2D\u73FE\u5728 HKT\uFF09\u6309\u300C\u8D77\u5C40\u300D\uFF0C\u7747\u4E5D\u5BAE\u76E4\uFF1B\u9EDE\u5BAE\u4F4D\u7747\u661F\u9580\u795E\u5E72\u540C\u683C\u5C40\u3002"),e("li",null,"\u53BB\u300C\u89E3\u8B80\u300D\u5206\u9801\u63C0\u7BC4\u7587\uFF08\u4E8B\u696D\uFF0F\u6C42\u8CA1\uFF0F\u611F\u60C5\u2026\uFF09\uFF0C\u7747\u7528\u795E\u843D\u5BAE\u540C\u4E94\u884C\u751F\u524B\uFF0C\u518D\u7747\u6709\u5229\uFF0F\u907F\u958B\u65B9\u4F4D\u3002"),e("li",null,"\u8981\u63C0\u6642\u9593\u5C31\u53BB\u300C\u64C7\u6642\u300D\u5206\u9801\u6383\u63CF\uFF1B\u60F3\u7747\u6574\u6708\u7BC0\u594F\u53BB\u300C\u6708\u76E4\u300D\uFF1B\u5514\u660E\u8853\u8A9E\u53BB\u300C\u8FAD\u5178\u300D\u3002"),e("li",null,"\u5728\u5C0D\u8A71\u4E2D\u53EF\u4EE5\u76F4\u63A5\u53EB\u6211\uFF08Hermes\uFF09\uFF1A\u300C\u5E6B\u6211\u8D77\u5947\u9580\u76E4\u300D\u300C\u4ECA\u65E5\u908A\u500B\u6642\u8FB0\u9069\u5408\u7C3D\u7D04\u300D\u300C\u6211\u4ECA\u5E74\u8F49\u5DE5\u9EDE\u7747\u300D\uFF1B\u6211\u6703\u7528 qimen_* \u5DE5\u5177\u8D77\u76E4\u518D\u89E3\u91CB\u3002"))),e("div",{className:"qm-panel"},e("div",{className:"qm-panel-title"},"\u6708\u5BB6\u5947\u9580\u540C\u5B6B\u5B50\u5175\u6CD5"),e("p",{className:"qm-p qm-small"},"\u6708\u76E4\u5168\u7528\u9670\u5C40\uFF08\u9670\u4E00\uFF0F\u9670\u56DB\uFF0F\u9670\u4E03\uFF09\uFF0C\u4EE5\u6708\u67F1\u8D77\u7B26\u9996\u3001\u503C\u7B26\u3001\u503C\u4F7F\uFF0C\u9069\u5408\u4E2D\u9577\u671F\u898F\u5283\u3002\u5B6B\u5B50\u5175\u6CD5\u5341\u4E09\u7BC7\u53EF\u4EE5\u5C0D\u7167\u5947\u9580\uFF1A\u65E5\u6708\u5E72\u4F5C\u6575\u6211\u5C0D\u6BD4\u3001\u4E5D\u5BAE\u4F5C\u5730\u5F62\u3001\u516B\u9580\u4F5C\u6230\u5730\u3001\u4E09\u5947\u4F5C\u6B63\u5947\u3001\u4E5D\u9041\u4F5C\u8B8A\u901A \u2014 \u8A73\u898B\u300C\u8FAD\u5178 \u2192 \u5B6B\u5B50\u5175\u6CD5\u300D\u3002")),e("div",{className:"qm-panel"},e("div",{className:"qm-panel-title"},"\u65B9\u6CD5\u8207\u9650\u5236"),e("ul",{className:"qm-list"},e("li",null,"\u6642\u5BB6\u5947\u9580\u7528\u62C6\u88DC\u6CD5\uFF1A\u4EE5\u5BE6\u969B\u7BC0\u6C23\u5B9A\u5C40\uFF0C\u4EE5\u65E5\u67F1\u7B26\u982D\u5730\u652F\u5B9A\u4E0A\u4E2D\u4E0B\u5143\uFF1B\u5B50\u6642 23:00 \u63DB\u65E5\u3002"),e("li",null,"\u6708\u5BB6\u5947\u9580\u5168\u7528\u9670\u5C40\uFF1A\u5E74\u67F1\u4E09\u5143\u5B9A\u9670\u4E00\uFF0F\u9670\u56DB\uFF0F\u9670\u4E03\u5C40\uFF0C\u6708\u67F1\u8D77\u5C40\u3002"),e("li",null,"\u7BC0\u6C23\u8207\u5E72\u652F\u7531\u672C\u6A5F lunar_python \u8A08\u7B97\uFF1B\u89E3\u8B80\u4FC2\u898F\u5247\u5F0F\uFF08\u7528\u795E\u843D\u5BAE\u3001\u4E94\u884C\u751F\u524B\u3001\u65FA\u8870\u3001\u683C\u5C40\u3001\u7A7A\u4EA1\uFF09\uFF0C\u5514\u4FC2 AI \u81EA\u7531\u767C\u63EE\u3002"),e("li",null,"\u5947\u9580\u53EA\u4F9B\u8A8D\u8B58\u8655\u5883\u3001\u898F\u5283\u8207\u6C7A\u7B56\u53C3\u8003\uFF0C\u5514\u4FC2\u9810\u8A00\u6216\u5B9A\u8AD6\uFF1B\u5065\u5EB7\u3001\u6CD5\u5F8B\u3001\u8CA1\u52D9\u7B49\u91CD\u5927\u6C7A\u5B9A\u8ACB\u8AEE\u8A62\u5C08\u696D\u4EBA\u58EB\u3002"))),e("div",{className:"qm-panel"},e("div",{className:"qm-panel-title"},"\u7814\u8B80\u4F86\u6E90\uFF085 \u672C\uFF09"),(a.books||[]).map((t,s)=>e("p",{key:s,className:"qm-p qm-small"},e("b",null,t.title)," \u2014 "+t.use))),e("p",{className:"qm-disclaimer"},a.disclaimer))}function ge(l){let a=String(l||""),t=a.split("\uFF1A");if(t.length<2)return a;let s=t[0].split("@")[0].trim(),m=s.match(/（([^）]+)）/),n=m&&!/[A-Za-z]/.test(m[1])?m[1]:s.replace(/（[^）]*）/g,"").trim(),c=o=>String(o||"").replace(/（[A-Za-z][^）]*）/g,"").replace(/（[^，）]*，[^）]*）/g,"").trim();if(t.length>=3){let o=c(t[1]).replace(/^八神/,"");(o.indexOf("\u5BAE\u4F4D")>=0||o.indexOf("\u4E94\u884C")>=0)&&(o="");let w=c(t[t.length-1]);return(n?n+"\u30FB":"")+(o?o+"\uFF1A":"")+w}let q=c(t[1]);return(n?n+"\uFF1A":"")+q}function Re(l,a){let s={\u9806:"\u4E8B\u60C5\u6703\u56DE\u6D41\u5E6B\u4F60\uFF1A\u53EF\u4EE5\u501F\u529B\u3001\u8ACB\u4EBA\u5E6B\u624B\uFF0C\u628A\u63E1\u6A5F\u6703\u3002",\u53EF\u63A7:"\u4F60\u4F54\u4E3B\u5C0E\uFF1A\u53EF\u4EE5\u4E3B\u52D5\u958B\u53E3\u3001\u62CD\u677F\uFF0C\u4F46\u8981\u7559\u9918\u5730\u3002",\u5E73:"\u5C40\u9762\u5E73\u7A69\uFF1A\u6309\u539F\u672C\u6B65\u8ABF\u53BB\u505A\uFF0C\u4FDD\u6301\u7BC0\u594F\u3002",\u4ED8\u51FA:"\u4E3B\u52D5\u4ED8\u51FA\u3001\u591A\u505A\u4E00\u6B65\uFF1A\u904E\u7A0B\u8F03\u8CBB\u529B\uFF0C\u4F46\u65B9\u5411\u53EF\u884C\u3002",\u9700\u8B39\u614E:"\u4E8B\u60C5\u8F03\u53D7\u5236\uFF1A\u5148\u89C0\u5BDF\u3001\u7B49\u689D\u4EF6\u597D\u8F49\uFF0C\u5514\u597D\u786C\u78B0\u3002"}[l]||"\u6309\u539F\u672C\u8A08\u5283\u4E00\u6B65\u4E00\u6B65\u505A\uFF0C\u5514\u597D\u6025\u3002";return a&&a.length&&(s+=" \u53BB\u5411\u4EE5"+a[0].dir+"\uFF08"+a[0].name+"\u5BAE\uFF09\u8F03\u6709\u5229\u3002"),s}function Ie(l){let a=String(l||""),t=a.indexOf("\uFF1A");return t>=0?a.slice(t+1):a}function V(l){let a={},t=[];return(l||[]).forEach(s=>{let m=ge(s);m&&!a[m]&&(a[m]=1,t.push(m))}),t}let De={general:"general",career:"career",wealth:"wealth",relationship:"relationship",health:"health",study:"study",travel:"travel",property:"wealth",competition:"career"},le="qimen-birth-v1",te="qimen-ym-birthdate-v1";function Pe(){try{let l=window.localStorage.getItem(le);if(l){let a=JSON.parse(l);if(a&&a.date)return a}}catch{}return null}function qe(l){try{l?window.localStorage.setItem(le,JSON.stringify(l)):window.localStorage.removeItem(le)}catch{}}function He(){try{return window.localStorage.getItem(te)||""}catch{return""}}function fe(l){try{l?window.localStorage.setItem(te,l):window.localStorage.removeItem(te)}catch{}}function Be(l){let a=l.meta,t=l.chart,[s,m]=u("general"),[n,c]=u(()=>He()),[q,o]=u({loading:!0,data:null,error:null}),[w,z]=u({loading:!0,data:null,error:null}),E=De[s]||"general",v=(a.purposes||[]).some(f=>f.id===E)?E:"general",h=(t&&t.display_dt?t.display_dt.slice(0,10):"")||l.date||"",C=K(()=>{l.dtParam&&(o(f=>({loading:!0,data:f.data,error:null})),I("/interpret",{dt:l.dtParam,tz:l.tz,mode:"hour",category:s,birth_date:n||void 0}).then(f=>o({loading:!1,data:f,error:null})).catch(f=>o({loading:!1,data:null,error:String(f&&f.message?f.message:f)})))},[l.dtParam,l.tz,s,n]);R(()=>{C()},[C]),R(()=>{h&&(z(f=>({loading:!0,data:f.data,error:null})),I("/auspicious",{date:h,days:1,purpose:v,tz:l.tz,hour_from:7,hour_to:23,limit:6}).then(f=>z({loading:!1,data:f,error:null})).catch(f=>z({loading:!1,data:null,error:String(f&&f.message?f.message:f)})))},[h,v,l.tz]);let d=q.data,r=w.data,_=r?(r.results||[]).filter(f=>f.grade==="\u4E0A\u5409"||f.grade==="\u5409"):[],i=(_.length?_:r?r.results||[]:[]).slice(0,3),b=t&&t.best_palaces||[],P=t&&t.worst_palaces||[],O=(a.categories.find(f=>f.id===s)||{}).label||"",F=(a.purposes.find(f=>f.id===v)||{}).label||"";return e("div",{className:"qm-simple"},e("section",{className:"qm-simple-now"},e("div",{className:"qm-simple-nowrow"},e("div",null,e("div",{className:"qm-simple-kicker"},"\u554F\u4E8B\u4E00\u523B"),e("div",{className:"qm-simple-when"},(t?t.display_dt:l.date+" "+l.time)+" \xB7 "+(l.tz==="Asia/Hong_Kong"?"\u9999\u6E2F\u6642\u9593":l.tz)),e("div",{className:"qm-simple-meta"},t?t.structure_label+" \xB7 "+t.solar_term.name+" "+t.yuan+"\u5143 \xB7 \u56DB\u67F1 "+[t.pillars.year,t.pillars.month,t.pillars.day,t.pillars.hour].join(" "):"")),e("button",{type:"button",className:"qm-big-btn",onClick:l.onNow},e("span",{className:"qm-big-btn-ico","aria-hidden":!0},"\u27F3"),"\u73FE\u5728\u8D77\u5C40")),e("p",{className:"qm-simple-hint"},"\u5947\u9580\u9041\u7532\u7528\u4F60\u300C\u554F\u5605\u4E00\u523B\u300D\u8D77\u76E4\uFF0C\u5514\u4F7F\u8F38\u5165\u51FA\u751F\u65E5\u671F\u3002\u64B3\u300C\u73FE\u5728\u8D77\u5C40\u300D\u66F4\u65B0\u6642\u9593\uFF0C\u518D\u63C0\u4F60\u60F3\u554F\u5605\u4E8B \u2014 \u4E0B\u9762\u6703\u7528\u65E5\u5E38\u8AAA\u8A71\u8B1B\u7D50\u679C\u3002")),e("section",{className:"qm-simple-ask"},e("div",{className:"qm-simple-label"},"\u4F60\u60F3\u554F\u908A\u65B9\u9762\uFF1F"),e("div",{className:"qm-cat-pills qm-cat-pills-lg"},(a.categories||[]).map(f=>e("button",{key:f.id,type:"button",className:y("qm-pill","qm-pill-lg",s===f.id&&"active"),onClick:()=>m(f.id)},f.label)))),e("details",{className:"qm-simple-ym",open:!!n},e("summary",null,"\u60F3\u518D\u6E96\u5572\uFF1F\uFF08\u53EF\u9078\uFF09\u586B\u51FA\u751F\u65E5\u671F\uFF0C\u7528\u300C\u5E74\u547D\u300D\u7747"),e("div",{className:"qm-simple-ym-body"},e("label",{className:"qm-simple-ym-field"},e("span",null,"\u51FA\u751F\u65E5\u671F\uFF08\u53EA\u9700\u65E5\u671F\uFF09"),e("input",{type:"date",value:n,onChange:f=>{let p=f.target.value;c(p),fe(p)}})),n?e("button",{type:"button",className:"qm-btn qm-btn-sm",onClick:()=>{c(""),fe("")}},"\u6E05\u9664"):null,e("span",{className:"qm-simple-ym-hint"},"\u51FA\u751F\u5E74\u5E72\uFF1D\u5E74\u547D\uFF0C\u4EE3\u8868\u8F03\u7A69\u5B9A\u5605\u6839\u57FA\uFF1B\u91CD\u5927\uFF0F\u9577\u9060\u554F\u984C\u4EE5\u5E74\u547D\u843D\u5BAE\u505A\u4E3B\u7DDA\u6703\u66F4\u6E96\uFF08\u91CD\u5927\u4E8B\u60C5\u4EE5\u5E74\u547D\u70BA\u4E3B\uFF0C\u672A\u77E5\u5E74\u547D\u4EE5\u65E5\u5E72\u70BA\u4E3B\uFF09\u3002\u6703\u8A18\u4F4F\u55BA\u5462\u90E8\u88DD\u7F6E\u3002\u60F3\u7528\u51FA\u751F\u6642\u9593\u7747\u4E00\u751F\uFF0C\u8ACB\u4E0A\u9762\u63C0\u300C\u7747\u6211\u5605\u672C\u547D\u76E4\u300D\u3002"))),e("section",{className:"qm-simple-answer"},q.loading&&!d?e(D,{label:"\u6B63\u5728\u89E3\u8B80\u2026"}):null,q.error?e(J,{text:q.error,onRetry:C}):null,d?e(U,null,e("div",{className:"qm-simple-verdict qm-simple-verdict-"+(d.verdict==="\u9806"?"good":d.verdict==="\u9700\u8B39\u614E"?"bad":"plain")},e("span",{className:"qm-simple-grade"},d.verdict),e("div",null,e("div",{className:"qm-simple-what"},O+" \xB7 \u7528\u4F60\u554F\u5605\u4E00\u523B\u8D77\u76E4"+(d.year_ming?" \xB7 \u5E74\u547D "+(d.birth_year_pillar||d.year_ming):"")),e("div",{className:"qm-simple-headline"},d.headline),d.year_ming?e("div",{className:"qm-simple-ym-used"},"\u5DF2\u7528\u5E74\u547D\uFF08\u51FA\u751F\u5E74\u5E72 "+d.year_ming+"\uFF09\u843D\u5BAE\u505A\u4E3B\u7DDA"):null)),d.self_vs_event?e("p",{className:"qm-simple-plain"},Ie(d.self_vs_event.text)):null,e("div",{className:"qm-simple-cols"},e("div",{className:"qm-simple-card qm-simple-good"},e("div",{className:"qm-simple-card-title"},"\u5E6B\u5230\u4F60\u5605"),V(d.strengths).length?e("ul",{className:"qm-simple-list"},V(d.strengths).slice(0,3).map((f,p)=>e("li",{key:p},f))):e("p",{className:"qm-simple-empty"},"\u5462\u500B\u6642\u5019\u672A\u898B\u7279\u5225\u5E6B\u5230\u624B\u5605\u56E0\u7D20\uFF0C\u53EF\u4EE5\u7747\u5B9A\u5572\u5148\u3002")),e("div",{className:"qm-simple-card qm-simple-bad"},e("div",{className:"qm-simple-card-title"},"\u8981\u7559\u610F\u5605"),V(d.cautions).length?e("ul",{className:"qm-simple-list"},V(d.cautions).slice(0,3).map((f,p)=>e("li",{key:p},f))):e("p",{className:"qm-simple-empty"},"\u672A\u898B\u660E\u986F\u8981\u907F\u5FCC\u5605\u56E0\u7D20\u3002"))),e("div",{className:"qm-simple-dirs"},b.slice(0,2).map((f,p)=>e("div",{key:"b"+p,className:"qm-simple-dir"},e("span",{className:"qm-dir-tag-ok"},"\u6709\u5229\u65B9\u4F4D"),e("b",null,f.dir),"\uFF08"+f.name+"\u5BAE\uFF09",e("span",{className:"qm-dim"}," \xB7 "+(f.reason||f.door||"")))),P.slice(0,1).map((f,p)=>e("div",{key:"w"+p,className:"qm-simple-dir qm-simple-dir-bad"},e("span",{className:"qm-dir-tag-bad"},"\u907F\u958B\u65B9\u4F4D"),e("b",null,f.dir),"\uFF08"+f.name+"\u5BAE\uFF09",e("span",{className:"qm-dim"}," \xB7 "+(f.door||"")+"\uFF08\u6C23\u8F03\u5F31\uFF09")))),e("div",{className:"qm-simple-step"},e("span",{className:"qm-simple-step-k"},"\u800C\u5BB6\u53EF\u4EE5\u505A\u5605\u4E00\u6B65"),e("span",null,Re(d.self_vs_event?d.self_vs_event.verdict:"",b))),e("details",{className:"qm-simple-more"},e("summary",null,"\u60F3\u77E5\u591A\u5572\uFF08\u672A\u5FC5\u8981\u7747\uFF09"),e("div",{className:"qm-simple-more-body"},d.self_vs_event?e("p",{className:"qm-simple-more-line"},e("b",null,"\u4F60\u5605\u72C0\u614B\uFF1A"),d.self_vs_event.self.dir+"\uFF08"+d.self_vs_event.self.element+"\uFF09"):null,d.self_vs_event?e("p",{className:"qm-simple-more-line"},e("b",null,"\u4EF6\u4E8B\u5605\u8D70\u5411\uFF1A"),d.self_vs_event.event.dir+"\uFF08"+d.self_vs_event.event.element+"\uFF09"):null,d.strengths&&d.strengths.length?e("p",{className:"qm-simple-more-line"},e("b",null,"\u76E4\u9762\u4F9D\u64DA\uFF1A"),d.strengths.slice(0,2).join("\uFF1B")):null,d.flags&&d.flags.length?e("p",{className:"qm-simple-more-line"},e("b",null,"\u7279\u5225\u63D0\u793A\uFF1A"),d.flags.map(f=>f.text).join(" ")):null,d.advice&&d.advice.length?e("p",{className:"qm-simple-more-line"},e("b",null,"\u8A73\u7D30\u5EFA\u8B70\uFF1A"),d.advice.join(" ")):null))):null),e("section",{className:"qm-simple-times"},e("div",{className:"qm-simple-times-head"},e("div",null,e("div",{className:"qm-simple-label"},"\u4ECA\u65E5\u908A\u500B\u6642\u8FB0\u597D\uFF1F"),e("div",{className:"qm-simple-times-sub"},(h||"\u4ECA\u65E5")+" \xB7 "+F+" \xB7 \u65E5\u9593 07:00\u201323:00")),l.onOpenAdvanced?e("button",{type:"button",className:"qm-btn qm-btn-sm",onClick:()=>l.onOpenAdvanced("time")},"\u7747\u5B8C\u6574\u64C7\u6642"):null),w.loading&&!r?e(D,{label:"\u7747\u7DCA\u4ECA\u65E5\u6642\u8FB0\u2026"}):null,w.error?e(J,{text:w.error}):null,r?i.length?e("div",{className:"qm-simple-slots"},i.map((f,p)=>e("button",{key:p,type:"button",className:"qm-simple-slot",onClick:()=>l.onUseSlot(f.dt),title:"\u7528\u5462\u500B\u6642\u8FB0\u518D\u554F\u4E00\u6B21"},e("span",{className:y("qm-simple-slot-grade","grade-"+(me[f.grade]||"plain"))},f.grade),e("span",{className:"qm-simple-slot-time"},f.slot_label),e("span",{className:"qm-simple-slot-dir"},f.direction?"\u65B9\u4F4D "+f.direction.dir:""),e("span",{className:"qm-simple-slot-use"},"\u7528\u5462\u500B\u6642\u8FB0 \u2192")))):e("p",{className:"qm-simple-empty"},"\u4ECA\u65E5\u65E5\u9593\u672A\u898B\u7279\u5225\u597D\u5605\u6642\u8FB0\uFF0C\u53EF\u4EE5\u807D\u65E5\u518D\u7747\uFF0C\u6216\u8005\u7167\u539F\u672C\u8A08\u5283\u4F46\u9810\u5099\u591A\u5572\u3002"):null,e("p",{className:"qm-simple-tip"},"\u5C0F\u63D0\u793A\uFF1A\u64B3\u300C\u7528\u5462\u500B\u6642\u8FB0\u300D\u6703\u7528\u55F0\u500B\u6642\u8FB0\u91CD\u65B0\u8D77\u76E4\u518D\u7747\u7D50\u679C\u3002\u60F3\u81EA\u5DF1\u63C0\u65E5\u671F\u6642\u9593\u3001\u7747\u4E5D\u5BAE\u76E4\u6216\u8005\u67E5\u683C\u5C40\uFF0C\u5C31\u958B\u4E0B\u9762\u300C\u8A73\u7D30\u76E4\u300D\u3002")),e("div",{className:"qm-simple-footer"},e("button",{type:"button",className:"qm-btn qm-btn-primary",onClick:()=>l.onOpenAdvanced("chart")},"\u60F3\u6DF1\u5165\u7814\u7A76\uFF1F\u958B\u8A73\u7D30\u76E4"),e("span",{className:"qm-dim qm-small"},"\u4E5D\u5BAE\u76E4\u9762\u3001\u7528\u795E\u89E3\u8B80\u3001\u81EA\u7531\u64C7\u6642\u3001\u6708\u76E4\u3001\u8FAD\u5178\u3001\u7528\u6CD5")))}function Ke(l){let a=l.meta,t=a.tz_choices&&a.tz_choices.length?a.tz_choices:[{id:"Asia/Hong_Kong",label:"\u9999\u6E2F HKT"}],s=ee(()=>Pe(),[]),[m,n]=u(s?s.date:""),[c,q]=u(s?s.time:""),[o,w]=u(s&&s.tz?s.tz:"Asia/Hong_Kong"),[z,E]=u("personality"),[v,h]=u(s&&s.date&&s.time?s.date+"T"+s.time:""),[C,d]=u(!!(s&&s.date)),[r,_]=u(""),[i,b]=u({loading:!1,data:null,error:null}),P=a.life_domains||[],O=K((x,k,se)=>{x&&(b(L=>({loading:!0,data:L.data,error:null})),I("/interpret_life",{birth_dt:x,tz:se,domain:k}).then(L=>b({loading:!1,data:L,error:null})).catch(L=>b({loading:!1,data:null,error:String(L&&L.message?L.message:L)})))},[]);R(()=>{v&&O(v,z,o)},[z,o]),R(()=>{v&&O(v,z,o)},[]);let F=()=>{if(!m||!c){_("\u8ACB\u586B\u5BEB\u51FA\u751F\u65E5\u671F\u540C\u51FA\u751F\u6642\u9593\uFF08\u6642\u9593\u6703\u5F71\u97FF\u547D\u5BAE\uFF09\u3002");return}_("");let x=m+"T"+c;h(x),qe({date:m,time:c,tz:o}),d(!0),O(x,z,o)},f=()=>{qe(null),d(!1),n(""),q(""),h(""),b({loading:!1,data:null,error:null}),_("")},p=i.data,W=x=>String(x||"").indexOf(" @ ")>=0?ge(x):String(x||""),j=p?p.life:null,X=p?(p.advice||[]).slice(1):[];return e("div",{className:"qm-life"},e("section",{className:"qm-simple-now qm-life-form"},e("div",{className:"qm-simple-kicker"},"\u672C\u547D\u76E4 \xB7 \u547D\u76E4\uFF08Destiny Chart\uFF09"),e("h2",{className:"qm-life-title"},"\u8F38\u5165\u4F60\u5605\u51FA\u751F\u5E74\u6708\u65E5\u6642"),e("p",{className:"qm-simple-hint"},"\u7528\u51FA\u751F\u5605\u4E00\u523B\u8D77\u5947\u9580\u547D\u76E4\uFF1A\u7747\u6027\u683C\u3001\u5929\u8CE6\u3001\u4E8B\u696D\u3001\u8CA1\u904B\u3001\u611F\u60C5\u3001\u5065\u5EB7\u3001\u5BB6\u5EAD\u3002\u6642\u9593\u8D8A\u6E96\u8D8A\u597D\uFF08\u6642\u8FB0\u6703\u6539\u8B8A\u547D\u5BAE\uFF09\u3002\u53EA\u6703\u5373\u6642\u8A08\u7B97\uFF0C\u5514\u6703\u5132\u5B58\u3002"),e("div",{className:"qm-life-fields"},e("label",{className:"qm-field"},e("span",null,"\u51FA\u751F\u65E5\u671F"),e("input",{type:"date",value:m,onChange:x=>n(x.target.value)})),e("label",{className:"qm-field"},e("span",null,"\u51FA\u751F\u6642\u9593\uFF08\u5E7E\u9EDE\u5E7E\u5206\uFF09"),e("input",{type:"time",value:c,step:60,onChange:x=>q(x.target.value)})),e("label",{className:"qm-field"},e("span",null,"\u51FA\u751F\u6642\u5340"),e("select",{value:o,onChange:x=>w(x.target.value)},t.map(x=>e("option",{key:x.id,value:x.id},x.label)))),e("button",{type:"button",className:"qm-big-btn qm-life-btn",onClick:F},C&&v?"\u66F4\u65B0\u672C\u547D\u76E4":"\u6392\u6211\u5605\u672C\u547D\u76E4")),C&&v?e("div",{className:"qm-life-cached"},e("span",null,"\u2713 \u5DF2\u8A18\u4F4F\u4F60\u5605\u51FA\u751F\u8CC7\u6599\uFF08\u53EA\u5B58\u55BA\u5462\u90E8\u88DD\u7F6E\uFF09\u2014 \u4E0B\u6B21\u5165\u569F\u5514\u4F7F\u518D\u586B"),e("button",{type:"button",className:"qm-btn qm-btn-sm",onClick:f},"\u6E05\u9664\u5DF2\u5132\u5B58\u8CC7\u6599")):null,r?e("div",{className:"qm-life-err",role:"alert"},r):null,e("p",{className:"qm-simple-tip"},"\u5514\u8A18\u5F97\u6642\u9593\uFF1F\u53EF\u4EE5\u5148\u586B\u6700\u63A5\u8FD1\u5605\u6642\u9593\u7747\u500B\u5927\u6982\uFF1B\u60F3\u6E96\u5572\u53EF\u4EE5\u55BA\u5C0D\u8A71\u540C\u6211\u8B1B\uFF0C\u6211\u7528\u4F60\u904E\u53BB\u5605\u4E8B\u5E6B\u4F60\u6838\u5C0D\u6642\u8FB0\u3002")),P.length?e("section",{className:"qm-simple-ask"},e("div",{className:"qm-simple-label"},"\u7747\u908A\u65B9\u9762\uFF1F"),e("div",{className:"qm-cat-pills qm-cat-pills-lg"},P.map(x=>e("button",{key:x.id,type:"button",className:y("qm-pill","qm-pill-lg",z===x.id&&"active"),onClick:()=>E(x.id)},x.label)))):null,i.loading&&!p?e(D,{label:"\u6B63\u5728\u6392\u672C\u547D\u76E4\u2026"}):null,i.error?e(J,{text:i.error,onRetry:()=>O(v,z,o)}):null,p&&j?e("section",{className:"qm-simple-answer"},e("div",{className:"qm-simple-verdict qm-simple-verdict-"+(p.verdict==="\u9806"?"good":p.verdict==="\u9700\u8B39\u614E"?"bad":"plain")},e("span",{className:"qm-simple-grade"},p.domain_label),e("div",null,e("div",{className:"qm-simple-what"},"\u547D\u4E3B "+j.life_stem+(j.life_stem_title?"\uFF08"+j.life_stem_title+"\uFF09":"")+" \xB7 \u547D\u5BAE "+j.life_palace_label),e("div",{className:"qm-simple-headline"},p.headline))),e("div",{className:"qm-life-chips"},e(N,{tone:"accent"},"\u65E5\u4E3B "+j.life_stem),e(N,null,"\u547D\u5BAE "+j.life_palace_label),e(N,null,"\u547D\u9580 "+(j.destiny_door||"\u2014")),e(N,null,"\u4E5D\u661F "+(j.life_star||"\u2014")+(j.life_star_extra?"\u30FB"+j.life_star_extra:"")),e(N,null,"\u516B\u795E "+(j.life_deity||"\u2014")),j.void?e(N,{tone:"bad"},"\u547D\u5BAE\u7A7A\u4EA1"):null),p.character&&p.character.length?e("div",{className:"qm-simple-card qm-simple-good"},e("div",{className:"qm-simple-card-title"},p.domain==="personality"?"\u4F60\u5605\u7279\u8CEA":"\u547D\u5BAE\u7279\u8CEA"),e("ul",{className:"qm-simple-list"},(p.domain==="personality"?p.character:p.character.slice(0,2)).map((x,k)=>e("li",{key:k},x)))):null,p.domain==="personality"?e("div",{className:"qm-simple-cols"},e("div",{className:"qm-simple-card qm-simple-good"},e("div",{className:"qm-simple-card-title"},"\u4F60\u5605\u9577\u8655"),(p.strengths||[]).length?e("ul",{className:"qm-simple-list"},p.strengths.map((x,k)=>e("li",{key:k},x))):e("p",{className:"qm-simple-empty"},"\u2014")),e("div",{className:"qm-simple-card qm-simple-bad"},e("div",{className:"qm-simple-card-title"},"\u8981\u7559\u610F\u5605"),(p.cautions||[]).length?e("ul",{className:"qm-simple-list"},p.cautions.map((x,k)=>e("li",{key:k},x))):e("p",{className:"qm-simple-empty"},"\u672A\u898B\u660E\u986F\u8981\u6CE8\u610F\u5605\u5730\u65B9\u3002"))):e("div",{className:"qm-simple-cols"},e("div",{className:"qm-simple-card qm-simple-good"},e("div",{className:"qm-simple-card-title"},"\u5E6B\u5230\u4F60\u5605"),(p.strengths||[]).length?e("ul",{className:"qm-simple-list"},p.strengths.map((x,k)=>e("li",{key:k},W(x)))):e("p",{className:"qm-simple-empty"},"\u5462\u65B9\u9762\u672A\u898B\u7279\u5225\u7A81\u51FA\u5605\u52A9\u529B\u3002")),e("div",{className:"qm-simple-card qm-simple-bad"},e("div",{className:"qm-simple-card-title"},"\u8981\u7559\u610F\u5605"),(p.cautions||[]).length?e("ul",{className:"qm-simple-list"},p.cautions.map((x,k)=>e("li",{key:k},W(x)))):e("p",{className:"qm-simple-empty"},"\u672A\u898B\u660E\u986F\u8981\u6CE8\u610F\u5605\u5730\u65B9\u3002"))),p.family&&p.family.length?e("div",{className:"qm-life-family"},p.family.map((x,k)=>e("div",{key:k,className:"qm-life-family-row"},e("b",null,x.label.split("\uFF08")[0]+"\uFF08"+x.stem+"\uFF09"),e("span",{className:"qm-dim"},x.palace_label),e("span",null,x.relation_text)))):null,X.length?e("div",{className:"qm-simple-step"},e("span",{className:"qm-simple-step-k"},"\u5EFA\u8B70"),X.map((x,k)=>e("div",{key:k,className:"qm-life-step-line"},x))):null,p.domain!=="personality"||p.omens&&p.omens.length||j.stem_role?e("details",{className:"qm-simple-more"},e("summary",null,"\u60F3\u77E5\u591A\u5572\uFF08\u547D\u5BAE\u661F\u9580\u795E\u5E72\u30FB\u661F\u8C61\u63D0\u793A\uFF09"),e("div",{className:"qm-simple-more-body"},p.domain!=="personality"&&p.character&&p.character.length?p.character.map((x,k)=>e("p",{key:k,className:"qm-simple-more-line"},x)):null,p.omens&&p.omens.length?e("p",{className:"qm-simple-more-line"},e("b",null,"\u661F\u8C61\u63D0\u793A\uFF1A"),p.omens.join(" ")):null,j.stem_role?e("p",{className:"qm-simple-more-line"},e("b",null,"\u5341\u5E72\u4EBA\u7269\u8C61\uFF1A"),"\u65E5\u4E3B "+j.life_stem+" \u2014 "+j.stem_role):null)):null):null,e("p",{className:"qm-simple-tip"},"\u547D\u76E4\uFF08\u7D42\u8EAB\u5C40\uFF09\u540C\u300C\u554F\u800C\u5BB6\u5605\u4E8B\u300D\u5514\u540C\uFF1A\u547D\u76E4\u7528\u51FA\u751F\u6642\u9593\uFF0C\u7747\u4E00\u751F\u50BE\u5411\u540C\u6027\u683C\uFF1B\u554F\u4E8B\u76E4\u7528\u4F60\u554F\u5605\u4E00\u523B\uFF0C\u7747\u7576\u4E0B\u4EF6\u4E8B\u3002\u5169\u6A23\u53EF\u4EE5\u4E00\u9F4A\u7528\u3002"))}function Je(l){let[a,t]=u("ask");return e("div",{className:"qm-simple-wrap"},e("div",{className:"qm-mode-switch",role:"tablist","aria-label":"\u6A21\u5F0F"},e("button",{type:"button",role:"tab","aria-selected":a==="ask",className:y("qm-mode-btn",a==="ask"&&"active"),onClick:()=>t("ask")},e("span",{className:"qm-mode-ico","aria-hidden":!0},"\u262F"),e("span",{className:"qm-mode-text"},e("b",null,"\u554F\u800C\u5BB6\u5605\u4E8B"),e("small",null,"\u7528\u554F\u5605\u4E00\u523B\u8D77\u76E4\uFF0C\u5514\u4F7F\u8F38\u5165\u4EFB\u4F55\u8CC7\u6599"))),e("button",{type:"button",role:"tab","aria-selected":a==="life",className:y("qm-mode-btn",a==="life"&&"active"),onClick:()=>t("life")},e("span",{className:"qm-mode-ico","aria-hidden":!0},"\u2727"),e("span",{className:"qm-mode-text"},e("b",null,"\u7747\u6211\u5605\u672C\u547D\u76E4"),e("small",null,"\u7528\u51FA\u751F\u5E74\u6708\u65E5\u6642\uFF0C\u7747\u6027\u683C\u540C\u4EBA\u751F\u65B9\u5411")))),a==="life"?e(Ke,{meta:l.meta,onOpenAdvanced:l.onOpenAdvanced}):e(Be,l))}function Le(){let[l,a]=u(null),[t,s]=u(null),[m,n]=u(""),[c,q]=u(""),[o,w]=u("Asia/Hong_Kong"),[z,E]=u(""),[v,h]=u("simple"),[C,d]=u(!1),[r,_]=u({loading:!0,data:null,error:null}),[i,b]=u({}),[P,O]=u(null),[F,f]=u(0);R(()=>{I("/meta").then(g=>{a(g);let H=(g.now||"").slice(0,16),[T,$]=H.split("T");n(T||""),q(($||"00:00").slice(0,5)),w(g.default_tz||"Asia/Hong_Kong"),E(H)}).catch(g=>s(String(g&&g.message?g.message:g))),I("/glossary",{topic:"stems"}).then(g=>{g&&g.topics&&g.topics.stems&&b(g.topics.stems.items||{})}).catch(()=>{})},[]);let p=K((g,H)=>{_(T=>({loading:!0,data:T.data,error:null})),I("/chart",{dt:g||void 0,tz:H||o,mode:"hour"}).then(T=>{if(_({loading:!1,data:T,error:null}),!g){let[$,xe]=T.display_dt.split(" ");n($),q(xe),E($+"T"+xe),w(T.tz||H)}}).catch(T=>_({loading:!1,data:null,error:String(T&&T.message?T.message:T)}))},[o]);R(()=>{l&&p(z,o)},[l,F]);let W=K(()=>{if(!m)return;let g=m+"T"+(c||"00:00");E(g),p(g,o),O(null)},[m,c,o,p]),j=K(()=>{_(g=>({loading:!0,data:g.data,error:null})),I("/chart",{tz:o,mode:"hour"}).then(g=>{let[H,T]=g.display_dt.split(" ");n(H),q(T),E(H+"T"+T),_({loading:!1,data:g,error:null})}).catch(g=>_({loading:!1,data:null,error:String(g&&g.message?g.message:g)}))},[o]),X=K(g=>{let[H,T]=g.split("T");n(H),q(T),E(g),p(g,o),h("chart")},[o,p]),x=K(g=>{let[H,T]=g.split("T");n(H),q(T),E(g),p(g,o),h("simple")},[o,p]),k=r.data,se=[{id:"chart",label:"\u76E4\u9762",icon:"\u2630"},{id:"read",label:"\u89E3\u8B80",icon:"\u262F"},{id:"time",label:"\u64C7\u6642",icon:"\u23F1"},{id:"month",label:"\u6708\u76E4",icon:"\u263E"},{id:"dict",label:"\u8FAD\u5178",icon:"\u{1F4D6}"},{id:"how",label:"\u7528\u6CD5",icon:"\u2726"}],L=C?[{id:"simple",label:"\u554F\u4E8B",icon:"\u2726"}].concat(se):[{id:"simple",label:"\u554F\u4E8B",icon:"\u2726"}];return e("div",{className:"qm-page"},e("header",{className:"qm-hero"},e("div",{className:"qm-hero-top"},e("div",null,e("div",{className:"qm-eyebrow"},e("span",{className:"qm-eyebrow-dot"}),"QI MEN DUN JIA \xB7 \u5947\u9580\u9041\u7532"),e("h1",{className:"qm-title"},C?"\u5947\u9580\u9041\u7532 \xB7 \u6642\u7A7A\u76E4":"\u5947\u9580\u9041\u7532 \xB7 \u554F\u4E8B"),e("p",{className:"qm-sub"},C?"\u4F9D\u7BC0\u6C23\u3001\u56DB\u67F1\u8207\u62C6\u88DC\u6CD5\u8D77\u5C40\uFF1A\u4E5D\u5BAE\u516B\u9580\u4E5D\u661F\u516B\u795E\u3001\u5341\u5E72\u524B\u61C9\u3001\u683C\u5C40\u8207\u7528\u795E\u89E3\u8B80\u3001\u5409\u6642\u6383\u63CF\u3002":"\u5514\u4F7F\u8B58\u5947\u9580\uFF1A\u7528\u4F60\u554F\u5605\u4E00\u523B\u8D77\u76E4\uFF0C\u7747\u7576\u4E0B\u5605\u63D0\u793A\u540C\u6709\u5229\u65B9\u4F4D\u3002")),k?e("div",{className:"qm-hero-stamp"},e("span",{className:"qm-hero-stamp-k"},"\u5373\u6642\u5C40"),e("span",{className:"qm-hero-stamp-v"},k.structure_label)):null),C?e("div",{className:"qm-controls"},e("label",{className:"qm-field"},e("span",null,"\u65E5\u671F"),e("input",{type:"date",value:m,onChange:g=>n(g.target.value)})),e("label",{className:"qm-field"},e("span",null,"\u6642\u9593"),e("input",{type:"time",value:c,step:60,onChange:g=>q(g.target.value)})),e("label",{className:"qm-field"},e("span",null,"\u6642\u5340"),e("select",{value:o,onChange:g=>w(g.target.value)},(l&&l.tz_choices?l.tz_choices:[{id:"Asia/Hong_Kong",label:"\u9999\u6E2F HKT"}]).map(g=>e("option",{key:g.id,value:g.id},g.label)))),e("button",{type:"button",className:"qm-btn",onClick:j},"\u73FE\u5728"),e("button",{type:"button",className:"qm-btn qm-btn-primary",onClick:W},"\u8D77\u5C40"),e("span",{className:"qm-controls-hint"},"\u6642\u5BB6\u5947\u9580 \xB7 \u62C6\u88DC\u6CD5 \xB7 23:00 \u63DB\u65E5")):null),t?e(J,{text:"\u7121\u6CD5\u8F09\u5165\u5947\u9580\u8CC7\u6599\uFF1A"+t,onRetry:()=>f(g=>g+1)}):null,!l&&!t?e(D,{label:"\u521D\u59CB\u5316\u5947\u9580\u9041\u7532\u2026"}):null,l?e(U,null,e("nav",{className:"qm-tabs",role:"tablist","aria-label":"\u5947\u9580\u529F\u80FD"},L.map(g=>e("button",{key:g.id,type:"button",role:"tab","aria-selected":v===g.id,className:y("qm-tab",v===g.id&&"active"),onClick:()=>h(g.id)},e("span",{className:"qm-tab-icon","aria-hidden":!0},g.icon),g.label)),e("button",{type:"button",className:"qm-tab-toggle",onClick:()=>{let g=!C;d(g),g?v==="simple"&&h("chart"):h("simple")}},C?"\u25C2 \u8FD4\u56DE\u7C21\u6613\u6A21\u5F0F":"\u8A73\u7D30\u76E4\uFF08\u4E5D\u5BAE\u30FB\u683C\u5C40\u30FB\u8FAD\u5178\uFF09\u25B8")),v==="simple"?r.loading&&!k?e(D,{label:"\u6B63\u5728\u8D77\u5C40\u2026"}):r.error?e(J,{text:"\u8D77\u5C40\u5931\u6557\uFF1A"+r.error,onRetry:()=>p(z,o)}):k?e(Je,{meta:l,chart:k,dtParam:z,tz:o,date:m,time:c,onNow:j,onUseSlot:x,onOpenAdvanced:g=>{d(!0),h(g||"chart")}}):null:null,v==="chart"?r.loading&&!k?e(D,{label:"\u6B63\u5728\u8D77\u5C40\u2026"}):r.error?e(J,{text:"\u8D77\u5C40\u5931\u6557\uFF1A"+r.error,onRetry:()=>p(z,o)}):k?e(ke,{chart:k,stemsInfo:i}):null:null,v==="read"?z?e(Se,{meta:l,dtParam:z,tz:o,mode:"hour"}):e(D,{label:"\u7B49\u5F85\u8D77\u5C40\u2026"}):null,v==="time"?e(Ce,{meta:l,date:m,tz:o,onUse:X}):null,v==="month"?e(je,{dtParam:z,tz:o,selected:P,onSelect:O,stemsInfo:i}):null,v==="dict"?e(Ee,{}):null,v==="how"?e(Oe,{meta:l}):null,e("footer",{className:"qm-footer"},e("span",null,"\u5947\u9580\u9041\u7532 v"+(l.version||"1.0.0")+" \xB7 \u898F\u5247\u5F0F\u6392\u76E4\u8207\u89E3\u8B80 \xB7 \u8CC7\u6599\u53EA\u5728\u672C\u6A5F\u8A08\u7B97"),e("span",{className:"qm-footer-dot"},"\xB7"),e("span",null,l.disclaimer))):null)}return Le}var be=`/* \u5947\u9580\u9041\u7532 (Qi Men Dun Jia) \u2014 Hermes plugin page styles.
 * Theme-adaptive: uses host CSS vars (--midground / --background-base) with
 * fallbacks; all surfaces derive from the foreground colour via color-mix.
 */
.qm-page {
  --qm-fg: var(--midground, var(--color-text-primary, #f1e7d3));
  --qm-bg: var(--background-base, #0e1210);
  --qm-card: color-mix(in srgb, var(--qm-fg) 4.5%, transparent);
  --qm-card-2: color-mix(in srgb, var(--qm-fg) 8.5%, transparent);
  --qm-line: color-mix(in srgb, var(--qm-fg) 14%, transparent);
  --qm-line-2: color-mix(in srgb, var(--qm-fg) 24%, transparent);
  --qm-fg-2: color-mix(in srgb, var(--qm-fg) 80%, transparent);
  --qm-fg-3: color-mix(in srgb, var(--qm-fg) 64%, transparent);
  --qm-fg-4: color-mix(in srgb, var(--qm-fg) 50%, transparent);
  --qm-gold: #d9a441;
  --qm-jade: #4fa389;
  --qm-vermilion: #d9694c;
  --qm-indigo: #7c8ad8;
  --qm-good: #5fb98f;
  --qm-bad: #e0705a;
  --qm-warn: #d9a441;
  --qm-good-bg: color-mix(in srgb, var(--qm-good) 14%, transparent);
  --qm-bad-bg: color-mix(in srgb, var(--qm-bad) 14%, transparent);
  --qm-accent-bg: color-mix(in srgb, var(--qm-gold) 16%, transparent);
  color: var(--qm-fg);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  max-width: 1260px;
  margin: 0 auto;
  padding: 2px 2px 28px;
  -webkit-font-smoothing: antialiased;
}
.qm-page *, .qm-page *::before, .qm-page *::after { box-sizing: border-box; }
.qm-page button, .qm-page input, .qm-page select { font-family: inherit; }
.qm-page button { cursor: pointer; }
.qm-page ::selection { background: color-mix(in srgb, var(--qm-gold) 35%, transparent); }

/* scrollbars */
.qm-page * { scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--qm-fg) 26%, transparent) transparent; }
.qm-page *::-webkit-scrollbar { width: 8px; height: 8px; }
.qm-page *::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--qm-fg) 24%, transparent); border-radius: 8px; }
.qm-page *::-webkit-scrollbar-track { background: transparent; }

.qm-dim { color: var(--qm-fg-3); }
.qm-small { font-size: 12.5px; }
.qm-p { margin: 0 0 8px; color: var(--qm-fg-2); }
.qm-note { color: var(--qm-fg-3); font-size: 12px; margin: 10px 0 0; }
.qm-disclaimer { color: var(--qm-fg-4); font-size: 12px; margin: 18px 0 0; line-height: 1.6; }
.qm-stack { display: flex; flex-direction: column; gap: 14px; }

/* buttons / fields */
.qm-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  border: 1px solid var(--qm-line-2); background: var(--qm-card);
  color: var(--qm-fg); border-radius: 9px; padding: 7px 14px; font-size: 13.5px;
  transition: background .15s, border-color .15s, transform .05s;
  white-space: nowrap;
}
.qm-btn:hover { background: var(--qm-card-2); border-color: var(--qm-gold); }
.qm-btn:active { transform: translateY(1px); }
.qm-btn:disabled { opacity: .6; cursor: default; }
.qm-btn-primary { background: var(--qm-gold); border-color: var(--qm-gold); color: #201707; font-weight: 700; }
.qm-btn-primary:hover { background: color-mix(in srgb, var(--qm-gold) 86%, #fff); color: #201707; }
.qm-btn-sm { padding: 4px 10px; font-size: 12px; border-radius: 7px; }

.qm-field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: var(--qm-fg-3); }
.qm-field input, .qm-field select, .qm-search {
  background: var(--qm-card); border: 1px solid var(--qm-line-2); color: var(--qm-fg);
  border-radius: 8px; padding: 6px 9px; font-size: 13.5px; font-variant-numeric: tabular-nums;
  color-scheme: dark light;
}
.qm-field input:focus, .qm-field select:focus, .qm-search:focus { outline: none; border-color: var(--qm-gold); box-shadow: 0 0 0 2px color-mix(in srgb, var(--qm-gold) 25%, transparent); }
.qm-search { min-width: 220px; flex: 1; }

/* hero */
.qm-hero { padding: 16px 18px 14px; border: 1px solid var(--qm-line); border-radius: 16px; background: linear-gradient(135deg, var(--qm-card-2), transparent 72%); margin-bottom: 12px; }
.qm-hero-top { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; flex-wrap: wrap; }
.qm-eyebrow { display: flex; align-items: center; gap: 7px; font-size: 11.5px; letter-spacing: .14em; color: var(--qm-fg-3); text-transform: uppercase; }
.qm-eyebrow-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--qm-gold); box-shadow: 0 0 0 3px color-mix(in srgb, var(--qm-gold) 22%, transparent); }
.qm-title { margin: 4px 0 3px; font-size: 26px; letter-spacing: .04em; font-weight: 800; }
.qm-sub { margin: 0; color: var(--qm-fg-2); font-size: 13px; max-width: 62ch; }
.qm-hero-stamp { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; padding: 8px 12px; border: 1px solid var(--qm-line-2); border-radius: 12px; background: var(--qm-card); min-width: 120px; }
.qm-hero-stamp-k { font-size: 11px; color: var(--qm-fg-3); letter-spacing: .1em; }
.qm-hero-stamp-v { font-size: 17px; font-weight: 800; color: var(--qm-gold); letter-spacing: .04em; }
.qm-controls { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-top: 14px; }
.qm-controls-hint { font-size: 11.5px; color: var(--qm-fg-4); margin-left: 4px; padding-bottom: 6px; }

/* tabs */
.qm-tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--qm-line); margin-bottom: 14px; overflow-x: auto; scrollbar-width: none; }
.qm-tabs::-webkit-scrollbar { display: none; }
.qm-tab { display: inline-flex; align-items: center; gap: 6px; border: none; background: transparent; color: var(--qm-fg-3); padding: 9px 13px; font-size: 14px; border-bottom: 2px solid transparent; margin-bottom: -1px; white-space: nowrap; border-radius: 8px 8px 0 0; }
.qm-tab:hover { color: var(--qm-fg); background: var(--qm-card); }
.qm-tab.active { color: var(--qm-gold); border-bottom-color: var(--qm-gold); font-weight: 700; }
.qm-tab-icon { font-size: 13px; opacity: .8; }

/* states */
.qm-loading { display: flex; align-items: center; gap: 9px; color: var(--qm-fg-3); font-size: 13px; padding: 18px 4px; }
.qm-spinner { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--qm-line-2); border-top-color: var(--qm-gold); animation: qm-spin .8s linear infinite; }
@keyframes qm-spin { to { transform: rotate(360deg); } }
.qm-error { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 12px; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--qm-bad) 45%, transparent); background: var(--qm-bad-bg); color: var(--qm-fg); font-size: 13px; }

/* chips */
.qm-chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-size: 12px; border: 1px solid var(--qm-line-2); background: var(--qm-card); color: var(--qm-fg-2); white-space: nowrap; }
.qm-chip-good { border-color: color-mix(in srgb, var(--qm-good) 45%, transparent); background: var(--qm-good-bg); color: var(--qm-good); }
.qm-chip-bad { border-color: color-mix(in srgb, var(--qm-bad) 45%, transparent); background: var(--qm-bad-bg); color: var(--qm-bad); }
.qm-chip-accent { border-color: color-mix(in srgb, var(--qm-gold) 55%, transparent); background: var(--qm-accent-bg); color: var(--qm-gold); }
.qm-chip-warn { border-color: color-mix(in srgb, var(--qm-warn) 45%, transparent); color: var(--qm-warn); }
.qm-chip-plain { color: var(--qm-fg-3); }

.kind-good { color: var(--qm-good) !important; }
.kind-bad { color: var(--qm-bad) !important; }
.kind-plain { color: var(--qm-fg-2) !important; }
.kind-sanqi { color: var(--qm-gold) !important; }
.kind-void { color: var(--qm-fg-4) !important; }
.kind-horse { color: var(--qm-indigo) !important; }

/* facts strip */
.qm-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px; margin-bottom: 14px; }
.qm-fact { display: flex; flex-direction: column; gap: 2px; padding: 9px 11px; border: 1px solid var(--qm-line); border-radius: 11px; background: var(--qm-card); min-width: 0; }
.qm-fact-main { border-color: color-mix(in srgb, var(--qm-gold) 45%, transparent); background: color-mix(in srgb, var(--qm-gold) 8%, transparent); }
.qm-fact-k { font-size: 11px; color: var(--qm-fg-3); letter-spacing: .08em; }
.qm-fact-v { font-size: 15px; font-weight: 700; color: var(--qm-fg); overflow-wrap: anywhere; }
.qm-fact-s { font-size: 11.5px; color: var(--qm-fg-3); overflow-wrap: anywhere; }
.qm-pillars { display: flex; gap: 6px; flex-wrap: wrap; }
.qm-pillar { display: inline-flex; flex-direction: column; align-items: center; line-height: 1.1; padding: 2px 5px; border-radius: 6px; background: var(--qm-card-2); font-size: 13px; }
.qm-pillar b { font-weight: 700; }
.qm-pillar em { font-style: normal; font-size: 11px; color: var(--qm-fg-3); }
.qm-flags { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 6px; }
.qm-flag { font-size: 12px; padding: 3px 9px; border-radius: 7px; border: 1px solid var(--qm-line-2); background: var(--qm-card); font-weight: 600; }
.qm-flag.kind-good { border-color: color-mix(in srgb, var(--qm-good) 45%, transparent); background: var(--qm-good-bg); }
.qm-flag.kind-bad { border-color: color-mix(in srgb, var(--qm-bad) 45%, transparent); background: var(--qm-bad-bg); }
.qm-flag.kind-plain { color: var(--qm-fg-2); }

/* chart layout + board */
.qm-chart-layout { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(320px, 1fr); gap: 14px; align-items: start; }
.qm-board-col { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.qm-board { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: minmax(188px, auto); gap: 8px; }
.qm-palace {
  position: relative; display: flex; flex-direction: column; gap: 5px; text-align: left;
  border: 1px solid var(--qm-line); border-radius: 13px; background: var(--qm-card);
  padding: 9px 10px 8px; color: var(--qm-fg); min-width: 0; overflow: hidden;
  transition: border-color .15s, background .15s, transform .08s;
  cursor: pointer;
}
.qm-palace:hover { border-color: color-mix(in srgb, var(--qm-gold) 60%, transparent); background: var(--qm-card-2); }
.qm-palace.sel { border-color: var(--qm-gold); box-shadow: 0 0 0 2px color-mix(in srgb, var(--qm-gold) 30%, transparent), inset 0 0 0 1px color-mix(in srgb, var(--qm-gold) 25%, transparent); background: color-mix(in srgb, var(--qm-gold) 7%, var(--qm-card)); }
.qm-palace.hl { border-color: var(--qm-indigo); box-shadow: 0 0 0 2px color-mix(in srgb, var(--qm-indigo) 28%, transparent); }
.qm-palace.is-void { opacity: .82; }
.qm-palace.is-void::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(135deg, transparent 0 9px, color-mix(in srgb, var(--qm-fg) 4%, transparent) 9px 10px); }
.qm-palace-center { background: color-mix(in srgb, var(--qm-gold) 6%, var(--qm-card)); border-style: dashed; cursor: pointer; }
.qm-pc-top { display: flex; align-items: center; gap: 6px; font-size: 12px; min-width: 0; }
.qm-deity { font-size: 11.5px; font-weight: 700; padding: 1px 6px; border-radius: 6px; background: var(--qm-card-2); border: 1px solid var(--qm-line); white-space: nowrap; }
.qm-palace-name { font-weight: 700; color: var(--qm-fg-2); white-space: nowrap; }
.qm-palace-num { margin-left: auto; font-size: 11px; color: var(--qm-fg-4); font-variant-numeric: tabular-nums; }
.qm-pc-body { display: flex; justify-content: space-between; gap: 6px; align-items: flex-start; min-width: 0; }
.qm-stems { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.qm-heaven-line { display: flex; align-items: baseline; gap: 2px; }
.qm-heaven-stem { font-size: 30px; font-weight: 800; line-height: 1.05; letter-spacing: .02em; }
.qm-heaven-stem.sanqi, .qm-heaven-extra.sanqi { color: var(--qm-gold); }
.qm-heaven-extra { font-size: 15px; font-weight: 700; color: var(--qm-indigo); }
.qm-earth-line { display: flex; align-items: center; gap: 4px; }
.qm-stem-tag { font-size: 10px; color: var(--qm-fg-4); border: 1px solid var(--qm-line); border-radius: 4px; padding: 0 3px; }
.qm-earth-stem { font-size: 18px; font-weight: 700; color: var(--qm-fg-2); }
.qm-pc-mid { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; text-align: right; min-width: 0; }
.qm-star { font-size: 12.5px; font-weight: 700; white-space: nowrap; }
.qm-star-extra { font-size: 11px; font-weight: 500; opacity: .85; }
.qm-door { font-size: 15px; font-weight: 800; padding: 2px 8px; border-radius: 7px; background: var(--qm-card-2); border: 1px solid var(--qm-line); white-space: nowrap; }
.qm-pc-marks { display: flex; flex-wrap: wrap; gap: 4px; min-height: 18px; }
.qm-mark { font-size: 10.5px; font-weight: 700; padding: 1px 5px; border-radius: 5px; border: 1px solid var(--qm-line); }
.qm-mark-void { color: var(--qm-fg-3); border-style: dashed; }
.qm-mark-horse { color: var(--qm-indigo); border-color: color-mix(in srgb, var(--qm-indigo) 45%, transparent); }
.qm-mark-envoy { color: var(--qm-vermilion); border-color: color-mix(in srgb, var(--qm-vermilion) 50%, transparent); }
.qm-mark-chief { color: var(--qm-gold); border-color: color-mix(in srgb, var(--qm-gold) 50%, transparent); }
.qm-pc-dir { font-size: 11px; color: var(--qm-fg-4); }
.qm-pc-formations { display: flex; flex-wrap: wrap; gap: 4px; }
.qm-fchip { font-size: 11px; font-weight: 700; padding: 1px 6px; border-radius: 6px; border: 1px solid var(--qm-line); background: var(--qm-card-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.qm-fchip.kind-good { border-color: color-mix(in srgb, var(--qm-good) 45%, transparent); background: var(--qm-good-bg); }
.qm-fchip.kind-bad { border-color: color-mix(in srgb, var(--qm-bad) 45%, transparent); background: var(--qm-bad-bg); }
.qm-pc-combo { font-size: 11px; color: var(--qm-fg-3); border-top: 1px dashed var(--qm-line); padding-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.qm-center-stem { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 8px 0 4px; }
.qm-stem-small { font-size: 11px; color: var(--qm-fg-3); }
.qm-earth-big { font-size: 34px; font-weight: 800; color: var(--qm-fg-2); line-height: 1.05; }
.qm-center-note { text-align: center; font-size: 11.5px; color: var(--qm-fg-3); }

/* legend / jump / directions */
.qm-legend { display: flex; flex-wrap: wrap; gap: 12px; font-size: 12px; color: var(--qm-fg-3); padding: 2px 2px 0; }
.qm-legend-item { display: inline-flex; align-items: center; gap: 5px; }
.qm-dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; background: var(--qm-fg-3); }
.qm-dot.kind-good { background: var(--qm-good); }
.qm-dot.kind-bad { background: var(--qm-bad); }
.qm-dot.kind-plain { background: var(--qm-fg-3); }
.qm-dot.kind-sanqi { background: var(--qm-gold); }
.qm-dot.kind-void { background: var(--qm-fg-4); }
.qm-dot.kind-horse { background: var(--qm-indigo); }

.qm-jump { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.qm-jump-label { font-size: 12px; color: var(--qm-fg-3); margin-right: 2px; }
.qm-jump-btn { font-size: 12px; padding: 4px 8px; border-radius: 8px; border: 1px solid var(--qm-line); background: var(--qm-card); color: var(--qm-fg-2); }
.qm-jump-btn:hover { border-color: var(--qm-gold); color: var(--qm-fg); }
.qm-jump-btn.active { border-color: var(--qm-gold); background: var(--qm-accent-bg); color: var(--qm-gold); font-weight: 600; }

.qm-directions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.qm-dir-col { display: flex; flex-direction: column; gap: 5px; }
.qm-dir-title { font-size: 12px; color: var(--qm-fg-3); letter-spacing: .04em; }
.qm-dir-item { display: flex; flex-direction: column; gap: 1px; text-align: left; padding: 7px 9px; border-radius: 9px; border: 1px solid var(--qm-line); background: var(--qm-card); color: var(--qm-fg); }
.qm-dir-item:hover { border-color: var(--qm-good); }
.qm-dir-bad:hover { border-color: var(--qm-bad); }
.qm-dir-name { font-weight: 700; font-size: 13px; }
.qm-dir-reason { font-size: 11.5px; color: var(--qm-fg-3); }

/* aside detail */
.qm-aside { position: sticky; top: 10px; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.qm-detail-empty { border: 1px dashed var(--qm-line-2); border-radius: 13px; padding: 26px 18px; text-align: center; color: var(--qm-fg-3); font-size: 13px; background: var(--qm-card); }
.qm-detail-empty-icon { font-size: 26px; color: var(--qm-gold); margin-bottom: 6px; }
.qm-detail { border: 1px solid var(--qm-line); border-radius: 14px; background: var(--qm-card); padding: 13px 14px; display: flex; flex-direction: column; gap: 11px; }
.qm-detail-head { display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; }
.qm-detail-kicker { font-size: 11.5px; color: var(--qm-fg-3); letter-spacing: .05em; }
.qm-detail-title { margin: 2px 0 2px; font-size: 21px; font-weight: 800; }
.qm-detail-note { margin: 0; font-size: 12px; color: var(--qm-fg-3); }
.qm-detail-badges { display: flex; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.qm-badge { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 7px; border: 1px solid var(--qm-line-2); background: var(--qm-card-2); white-space: nowrap; }
.qm-detail-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.qm-comp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
.qm-comp { display: flex; flex-direction: column; gap: 1px; padding: 7px 8px; border-radius: 9px; background: var(--qm-card-2); border: 1px solid var(--qm-line); min-width: 0; }
.qm-comp-label { font-size: 10.5px; color: var(--qm-fg-4); letter-spacing: .06em; }
.qm-comp-val { font-size: 15px; font-weight: 800; overflow-wrap: anywhere; }
.qm-comp-val.qm-small { font-size: 12.5px; font-weight: 600; }
.qm-comp-val.sanqi { color: var(--qm-gold); }
.qm-comp-sub { font-size: 11px; color: var(--qm-fg-3); overflow-wrap: anywhere; }
.qm-strength-row { display: flex; flex-wrap: wrap; gap: 5px; }
.qm-block { border-top: 1px dashed var(--qm-line); padding-top: 9px; display: flex; flex-direction: column; gap: 6px; }
.qm-block-title { font-size: 12px; font-weight: 700; color: var(--qm-fg-3); letter-spacing: .04em; }
.qm-block-desc { margin: 0; font-size: 12.5px; color: var(--qm-fg-2); line-height: 1.6; }
.qm-combo-head { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.qm-combo-zh { font-weight: 800; font-size: 14px; }
.qm-combo-en { font-size: 12px; color: var(--qm-fg-3); }
.qm-formation { display: flex; flex-direction: column; gap: 2px; padding: 6px 0 0; }
.qm-formation-head { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.qm-formation-zh { font-weight: 700; font-size: 13px; }
.qm-formation-en { font-size: 11.5px; color: var(--qm-fg-3); }

/* section head */
.qm-sec-head { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
.qm-sec-title { margin: 0; font-size: 16px; font-weight: 800; letter-spacing: .03em; }
.qm-sec-sub { font-size: 12px; color: var(--qm-fg-3); }

/* interpret tab */
.qm-cat-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.qm-pill { border: 1px solid var(--qm-line-2); background: var(--qm-card); color: var(--qm-fg-2); padding: 6px 12px; border-radius: 999px; font-size: 13px; white-space: nowrap; }
.qm-pill:hover { border-color: var(--qm-gold); color: var(--qm-fg); }
.qm-pill.active { background: var(--qm-gold); border-color: var(--qm-gold); color: #201707; font-weight: 700; }
.qm-verdict { border: 1px solid var(--qm-line-2); border-radius: 14px; padding: 12px 14px; background: var(--qm-card); display: flex; flex-direction: column; gap: 6px; }
.qm-verdict-good { border-color: color-mix(in srgb, var(--qm-good) 50%, transparent); background: color-mix(in srgb, var(--qm-good) 8%, transparent); }
.qm-verdict-bad { border-color: color-mix(in srgb, var(--qm-bad) 50%, transparent); background: color-mix(in srgb, var(--qm-bad) 8%, transparent); }
.qm-verdict-top { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.qm-verdict-grade { font-size: 18px; font-weight: 800; padding: 6px 12px; border-radius: 10px; border: 1px solid var(--qm-line-2); background: var(--qm-card-2); white-space: nowrap; }
.qm-verdict-good .qm-verdict-grade { color: var(--qm-good); border-color: color-mix(in srgb, var(--qm-good) 45%, transparent); }
.qm-verdict-bad .qm-verdict-grade { color: var(--qm-bad); border-color: color-mix(in srgb, var(--qm-bad) 45%, transparent); }
.qm-verdict-cat { font-size: 12px; color: var(--qm-fg-3); }
.qm-verdict-head { font-size: 16px; font-weight: 700; }
.qm-verdict-score { margin-left: auto; font-size: 13px; font-weight: 700; color: var(--qm-fg-3); font-variant-numeric: tabular-nums; }
.qm-verdict-intro { margin: 0; font-size: 12.5px; color: var(--qm-fg-3); }

.qm-vs { display: grid; grid-template-columns: 1fr auto 1fr; gap: 10px; align-items: center; }
.qm-vs-card { display: flex; flex-direction: column; gap: 2px; border: 1px solid var(--qm-line); border-radius: 11px; background: var(--qm-card); padding: 9px 11px; min-width: 0; }
.qm-vs-k { font-size: 11.5px; color: var(--qm-fg-3); }
.qm-vs-v { font-size: 14px; font-weight: 700; }
.qm-vs-arrow { display: flex; flex-direction: column; align-items: center; gap: 3px; text-align: center; max-width: 190px; padding: 0 4px; }
.qm-vs-rel { font-size: 13px; font-weight: 800; color: var(--qm-gold); padding: 2px 9px; border-radius: 7px; border: 1px solid color-mix(in srgb, var(--qm-gold) 45%, transparent); background: var(--qm-accent-bg); white-space: nowrap; }
.qm-vs-text { font-size: 11.5px; color: var(--qm-fg-3); line-height: 1.45; }

.qm-gods { display: grid; grid-template-columns: repeat(auto-fit, minmax(255px, 1fr)); gap: 9px; }
.qm-god { border: 1px solid var(--qm-line); border-radius: 12px; background: var(--qm-card); padding: 10px 11px; display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.qm-god-good { border-color: color-mix(in srgb, var(--qm-good) 32%, transparent); }
.qm-god-bad { border-color: color-mix(in srgb, var(--qm-bad) 32%, transparent); }
.qm-god-head { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; }
.qm-god-label { font-size: 13.5px; font-weight: 800; }
.qm-god-palace { font-size: 11.5px; color: var(--qm-fg-3); }
.qm-god-score { font-size: 13px; font-weight: 800; padding: 2px 7px; border-radius: 7px; border: 1px solid var(--qm-line-2); font-variant-numeric: tabular-nums; white-space: nowrap; }
.qm-god-comps { display: flex; flex-wrap: wrap; gap: 4px; }
.qm-god-forms { display: flex; flex-wrap: wrap; gap: 4px; }
.qm-god-combo { font-size: 11.5px; color: var(--qm-fg-3); }
.qm-god-rel { font-size: 11.5px; color: var(--qm-fg-3); border-top: 1px dashed var(--qm-line); padding-top: 5px; }
.qm-list { margin: 0; padding-left: 17px; display: flex; flex-direction: column; gap: 4px; font-size: 12.5px; color: var(--qm-fg-2); line-height: 1.55; }
.qm-list li::marker { color: var(--qm-gold); }
.qm-list-good li::marker { color: var(--qm-good); }
.qm-list-bad li::marker { color: var(--qm-bad); }

.qm-three { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; align-items: start; }
.qm-panel { border: 1px solid var(--qm-line); border-radius: 12px; background: var(--qm-card); padding: 11px 12px; display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.qm-panel-good { border-color: color-mix(in srgb, var(--qm-good) 30%, transparent); }
.qm-panel-bad { border-color: color-mix(in srgb, var(--qm-bad) 30%, transparent); }
.qm-panel-title { font-size: 12.5px; font-weight: 800; letter-spacing: .05em; color: var(--qm-fg-2); }
.qm-flags-row { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }

/* auspicious times tab */
.qm-scan-controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; padding: 11px 12px; border: 1px solid var(--qm-line); border-radius: 12px; background: var(--qm-card); }
.qm-scan-controls .qm-field-sm select { min-width: 78px; }
.qm-scan-controls > .qm-btn { margin-left: auto; }
.qm-scan-summary { font-size: 12.5px; color: var(--qm-fg-3); }
.qm-times { display: flex; flex-direction: column; gap: 8px; }
.qm-time { display: flex; gap: 10px; align-items: stretch; border: 1px solid var(--qm-line); border-radius: 12px; background: var(--qm-card); padding: 9px 10px; }
.qm-time-top { border-color: color-mix(in srgb, var(--qm-gold) 55%, transparent); background: color-mix(in srgb, var(--qm-gold) 7%, transparent); }
.qm-time-good { border-color: color-mix(in srgb, var(--qm-good) 35%, transparent); }
.qm-time-bad { opacity: .8; }
.qm-time-grade { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-width: 54px; padding: 5px 6px; border-radius: 9px; border: 1px solid var(--qm-line-2); font-weight: 800; font-size: 13px; background: var(--qm-card-2); text-align: center; }
.qm-time-score-sm { font-size: 11px; font-weight: 600; opacity: .75; font-variant-numeric: tabular-nums; }
.qm-time-top .qm-time-grade { color: var(--qm-gold); border-color: color-mix(in srgb, var(--qm-gold) 50%, transparent); }
.qm-time-good .qm-time-grade { color: var(--qm-good); border-color: color-mix(in srgb, var(--qm-good) 45%, transparent); }
.qm-time-bad .qm-time-grade { color: var(--qm-fg-3); }
.qm-time-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.qm-time-when { display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline; }
.qm-time-date { font-weight: 700; font-size: 13px; }
.qm-time-slot { font-weight: 700; font-size: 13.5px; color: var(--qm-gold); }
.qm-time-struct { font-size: 12px; color: var(--qm-fg-3); }
.qm-time-tags { display: flex; flex-wrap: wrap; gap: 4px; }
.qm-time-side { display: flex; flex-direction: column; align-items: flex-end; justify-content: space-between; gap: 4px; }
.qm-time-score { font-size: 12px; font-weight: 700; color: var(--qm-fg-3); font-variant-numeric: tabular-nums; }

/* month + notes */
.qm-notebox { font-size: 12.5px; color: var(--qm-fg-2); border: 1px solid var(--qm-line); border-radius: 11px; background: var(--qm-card); padding: 9px 12px; line-height: 1.6; }

/* dictionary tab */
.qm-dict-topbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
.qm-dict-body { min-height: 120px; }
.qm-dict-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 10px; align-items: start; }
.qm-dict-card { border: 1px solid var(--qm-line); border-radius: 12px; background: var(--qm-card); padding: 11px 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.qm-dict-head { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; }
.qm-dict-zh { font-size: 15px; font-weight: 800; }
.qm-dict-en { font-size: 12px; color: var(--qm-fg-3); }
.qm-dict-side { display: flex; gap: 4px; flex-wrap: wrap; justify-content: flex-end; }
.qm-dict-kw { display: flex; flex-wrap: wrap; gap: 4px; }
.qm-dict-kw span { font-size: 11.5px; color: var(--qm-fg-3); border: 1px solid var(--qm-line); border-radius: 6px; padding: 1px 6px; background: var(--qm-card-2); }

.qm-combos { display: flex; flex-direction: column; gap: 10px; }
.qm-combo-pick { display: flex; flex-direction: column; gap: 6px; }
.qm-combo-row { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.qm-combo-rowlabel { font-size: 12px; color: var(--qm-fg-3); width: 34px; }
.qm-stem-btn { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--qm-line-2); background: var(--qm-card); color: var(--qm-fg); font-size: 14px; font-weight: 700; }
.qm-stem-btn:hover { border-color: var(--qm-gold); }
.qm-stem-btn.active { background: var(--qm-gold); border-color: var(--qm-gold); color: #201707; }
.qm-combo-card { border: 1px solid var(--qm-line); border-radius: 12px; background: var(--qm-card); padding: 12px 13px; display: flex; flex-direction: column; gap: 8px; }
.qm-combo-title { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.qm-combo-big { font-size: 13px; color: var(--qm-fg-3); }
.qm-combo-all { margin-top: 2px; }
.qm-combo-all summary { cursor: pointer; font-size: 12.5px; color: var(--qm-fg-3); }
.qm-combo-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(148px, 1fr)); gap: 5px; margin-top: 8px; }
.qm-combo-mini { display: flex; flex-direction: column; align-items: flex-start; gap: 1px; text-align: left; border: 1px solid var(--qm-line); border-radius: 8px; background: var(--qm-card); padding: 5px 7px; color: var(--qm-fg); font-size: 12px; }
.qm-combo-mini b { font-size: 12px; color: var(--qm-gold); }
.qm-combo-mini span { font-size: 12px; }
.qm-combo-mini i { font-style: normal; font-size: 11px; font-weight: 700; }
.qm-terms { display: flex; flex-direction: column; gap: 6px; }
.qm-term { border: 1px solid var(--qm-line); border-radius: 10px; background: var(--qm-card); padding: 8px 11px; }
.qm-term summary { cursor: pointer; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.qm-term-en { font-size: 12px; color: var(--qm-fg-3); }
.qm-term p { margin: 6px 0 0; }

/* how-to tab */
.qm-how-intro { display: flex; flex-direction: column; gap: 4px; }
.qm-how-title { margin: 0 0 4px; font-size: 20px; font-weight: 800; }
.qm-how-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 10px; }
.qm-how-card { border: 1px solid var(--qm-line); border-radius: 12px; background: var(--qm-card); padding: 11px 12px; }
.qm-how-card-title { font-size: 13.5px; font-weight: 800; margin-bottom: 4px; }
.qm-ol { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 5px; font-size: 12.5px; color: var(--qm-fg-2); line-height: 1.6; }

/* footer */
.qm-footer { display: flex; flex-wrap: wrap; gap: 6px; align-items: baseline; margin-top: 26px; padding-top: 12px; border-top: 1px solid var(--qm-line); font-size: 11.5px; color: var(--qm-fg-4); line-height: 1.6; }
.qm-footer-dot { opacity: .6; }

/* responsive */
@media (max-width: 1020px) {
  .qm-chart-layout { grid-template-columns: minmax(0, 1fr); }
  .qm-aside { position: static; }
  .qm-three { grid-template-columns: minmax(0, 1fr); }
  .qm-board { grid-auto-rows: minmax(170px, auto); }
}
@media (max-width: 700px) {
  .qm-title { font-size: 21px; }
  .qm-hero { padding: 12px 12px 11px; }
  .qm-board { gap: 5px; grid-auto-rows: minmax(146px, auto); }
  .qm-palace { padding: 6px 6px 6px; border-radius: 10px; gap: 3px; }
  .qm-heaven-stem { font-size: 23px; }
  .qm-heaven-extra { font-size: 12px; }
  .qm-earth-stem { font-size: 15px; }
  .qm-palace-name { font-size: 11px; }
  .qm-deity { font-size: 10px; padding: 0 4px; }
  .qm-door { font-size: 12px; padding: 1px 5px; }
  .qm-star { font-size: 10.5px; }
  .qm-pc-dir { display: none; }
  .qm-pc-combo { display: none; }
  .qm-comp-grid { grid-template-columns: 1fr 1fr; }
  .qm-vs { grid-template-columns: 1fr; }
  .qm-vs-arrow { max-width: none; }
  .qm-directions { grid-template-columns: 1fr; }
  .qm-scan-controls { gap: 8px; }
}

.qm-pillar-k { font-style: normal; font-size: 9.5px; color: var(--qm-fg-4); letter-spacing: .04em; }
.qm-flags { display: flex; flex-wrap: wrap; gap: 6px; margin: -4px 0 12px; }
.qm-board-note { font-size: 11.5px; color: var(--qm-fg-4); padding: 0 2px 2px; line-height: 1.5; }
.qm-legend-note { opacity: .8; }

/* ---- simple (layman) mode ---- */
.qm-simple { display: flex; flex-direction: column; gap: 14px; }
.qm-simple-now { border: 1px solid color-mix(in srgb, var(--qm-gold) 42%, transparent); border-radius: 16px; padding: 15px 18px; background: linear-gradient(135deg, color-mix(in srgb, var(--qm-gold) 11%, transparent), transparent 72%); display: flex; flex-direction: column; gap: 9px; }
.qm-simple-nowrow { display: flex; justify-content: space-between; gap: 16px; align-items: center; flex-wrap: wrap; }
.qm-simple-kicker { font-size: 11.5px; letter-spacing: .12em; color: var(--qm-fg-3); }
.qm-simple-when { font-size: 22px; font-weight: 800; letter-spacing: .02em; line-height: 1.3; }
.qm-simple-meta { font-size: 12.5px; color: var(--qm-fg-3); margin-top: 2px; overflow-wrap: anywhere; }
.qm-big-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; border: none; border-radius: 14px; background: var(--qm-gold); color: #201707; font-size: 17px; font-weight: 800; padding: 14px 26px; cursor: pointer; box-shadow: 0 4px 18px color-mix(in srgb, var(--qm-gold) 32%, transparent); transition: background .15s, transform .05s; }
.qm-big-btn:hover { background: color-mix(in srgb, var(--qm-gold) 88%, #fff); }
.qm-big-btn:active { transform: translateY(1px); }
.qm-big-btn-ico { font-size: 19px; line-height: 1; }
.qm-simple-hint { margin: 0; font-size: 13px; color: var(--qm-fg-3); line-height: 1.65; }
.qm-simple-label { font-size: 15px; font-weight: 800; margin-bottom: 7px; }
.qm-pill-lg { font-size: 14px; padding: 8px 15px; }
.qm-cat-pills-lg { gap: 8px; }
.qm-simple-answer { border: 1px solid var(--qm-line); border-radius: 16px; background: var(--qm-card); padding: 15px 18px; display: flex; flex-direction: column; gap: 12px; }
.qm-simple-verdict { display: flex; gap: 14px; align-items: center; }
.qm-simple-grade { display: inline-flex; align-items: center; justify-content: center; min-width: 80px; padding: 11px 12px; border-radius: 14px; font-size: 20px; font-weight: 800; border: 1px solid var(--qm-line-2); background: var(--qm-card-2); white-space: nowrap; }
.qm-simple-verdict-good .qm-simple-grade { color: var(--qm-good); border-color: color-mix(in srgb, var(--qm-good) 50%, transparent); background: var(--qm-good-bg); }
.qm-simple-verdict-bad .qm-simple-grade { color: var(--qm-bad); border-color: color-mix(in srgb, var(--qm-bad) 50%, transparent); background: var(--qm-bad-bg); }
.qm-simple-what { font-size: 12px; color: var(--qm-fg-3); }
.qm-simple-headline { font-size: 19px; font-weight: 800; line-height: 1.4; }
.qm-simple-plain { margin: 0; font-size: 15px; line-height: 1.7; color: var(--qm-fg); padding: 10px 12px; border-radius: 10px; background: var(--qm-card-2); }
.qm-simple-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.qm-simple-card { border: 1px solid var(--qm-line); border-radius: 12px; padding: 11px 13px; background: var(--qm-card); min-width: 0; }
.qm-simple-good { border-color: color-mix(in srgb, var(--qm-good) 34%, transparent); }
.qm-simple-bad { border-color: color-mix(in srgb, var(--qm-bad) 30%, transparent); }
.qm-simple-card-title { font-size: 13.5px; font-weight: 800; margin-bottom: 6px; }
.qm-simple-good .qm-simple-card-title { color: var(--qm-good); }
.qm-simple-bad .qm-simple-card-title { color: var(--qm-bad); }
.qm-simple-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 5px; font-size: 14px; line-height: 1.6; }
.qm-simple-list li::marker { color: currentColor; opacity: .7; }
.qm-simple-empty { margin: 0; font-size: 13.5px; color: var(--qm-fg-3); }
.qm-simple-dirs { display: flex; flex-wrap: wrap; gap: 8px; }
.qm-simple-dir { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; font-size: 13.5px; border: 1px solid color-mix(in srgb, var(--qm-good) 35%, transparent); background: var(--qm-good-bg); border-radius: 10px; padding: 7px 11px; }
.qm-simple-dir-bad { border-color: color-mix(in srgb, var(--qm-bad) 30%, transparent); background: var(--qm-bad-bg); }
.qm-dir-tag-ok { font-size: 11px; font-weight: 700; color: var(--qm-good); }
.qm-dir-tag-bad { font-size: 11px; font-weight: 700; color: var(--qm-bad); }
.qm-simple-step { display: flex; flex-direction: column; gap: 2px; border-left: 3px solid var(--qm-gold); padding: 4px 0 4px 11px; font-size: 14.5px; line-height: 1.65; }
.qm-simple-step-k { font-size: 11.5px; font-weight: 700; letter-spacing: .06em; color: var(--qm-gold); }
.qm-simple-more { border-top: 1px dashed var(--qm-line); padding-top: 9px; font-size: 13px; color: var(--qm-fg-3); }
.qm-simple-more summary { cursor: pointer; }
.qm-simple-more-body { display: flex; flex-direction: column; gap: 5px; margin-top: 7px; }
.qm-simple-more-line { margin: 0; font-size: 12.5px; line-height: 1.6; overflow-wrap: anywhere; }
.qm-simple-times { border: 1px solid var(--qm-line); border-radius: 16px; background: var(--qm-card); padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }
.qm-simple-times-head { display: flex; justify-content: space-between; gap: 10px; align-items: flex-end; flex-wrap: wrap; }
.qm-simple-times-sub { font-size: 12.5px; color: var(--qm-fg-3); margin-top: -3px; }
.qm-simple-slots { display: flex; flex-direction: column; gap: 7px; }
.qm-simple-slot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; width: 100%; text-align: left; border: 1px solid var(--qm-line); border-radius: 11px; background: var(--qm-card-2); padding: 10px 12px; color: var(--qm-fg); font-size: 14px; cursor: pointer; }
.qm-simple-slot:hover { border-color: var(--qm-gold); background: var(--qm-accent-bg); }
.qm-simple-slot-grade { font-weight: 800; padding: 2px 9px; border-radius: 7px; border: 1px solid var(--qm-line-2); font-size: 12.5px; }
.qm-simple-slot-grade.grade-top { color: var(--qm-gold); border-color: color-mix(in srgb, var(--qm-gold) 50%, transparent); }
.qm-simple-slot-grade.grade-good { color: var(--qm-good); border-color: color-mix(in srgb, var(--qm-good) 45%, transparent); }
.qm-simple-slot-time { font-weight: 700; }
.qm-simple-slot-dir { font-size: 12.5px; color: var(--qm-fg-3); }
.qm-simple-slot-use { margin-left: auto; font-size: 12.5px; font-weight: 700; color: var(--qm-gold); }
.qm-simple-tip { margin: 0; font-size: 12px; color: var(--qm-fg-3); line-height: 1.6; }
.qm-simple-footer { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 4px; }
.qm-tab-toggle { margin-left: auto; align-self: center; border: 1px dashed var(--qm-line-2); background: transparent; color: var(--qm-fg-3); padding: 6px 11px; border-radius: 9px; font-size: 12.5px; margin-bottom: 4px; white-space: nowrap; cursor: pointer; }
.qm-tab-toggle:hover { color: var(--qm-gold); border-color: var(--qm-gold); }
@media (max-width: 640px) {
  .qm-simple-cols { grid-template-columns: 1fr; }
  .qm-simple-when { font-size: 18px; }
  .qm-big-btn { width: 100%; padding: 13px 18px; }
  .qm-simple-verdict { align-items: flex-start; }
  .qm-simple-grade { min-width: 64px; font-size: 17px; padding: 8px 9px; }
  .qm-simple-now { padding: 13px 14px; }
  .qm-simple-answer { padding: 13px 14px; }
  .qm-tab-toggle { font-size: 11.5px; padding: 5px 8px; }
}

/* ---- simple mode: view switch + \u5E74\u547D + \u672C\u547D\u76E4 ---- */
.qm-mode-switch { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
.qm-mode-btn { flex: 1 1 220px; display: flex; align-items: center; gap: 10px; text-align: left; border: 1px solid var(--qm-line-2); border-radius: 13px; background: var(--qm-card); padding: 10px 13px; color: var(--qm-fg-2); cursor: pointer; transition: border-color .15s, background .15s; }
.qm-mode-btn:hover { border-color: var(--qm-gold); color: var(--qm-fg); }
.qm-mode-btn.active { border-color: var(--qm-gold); background: color-mix(in srgb, var(--qm-gold) 12%, var(--qm-card)); color: var(--qm-fg); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--qm-gold) 35%, transparent); }
.qm-mode-ico { font-size: 20px; line-height: 1; color: var(--qm-gold); }
.qm-mode-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.qm-mode-text b { font-size: 14.5px; font-weight: 800; }
.qm-mode-text small { font-size: 11.5px; color: var(--qm-fg-3); line-height: 1.4; }
.qm-simple-ym { border: 1px dashed var(--qm-line-2); border-radius: 11px; padding: 8px 12px; font-size: 12.5px; color: var(--qm-fg-3); }
.qm-simple-ym summary { cursor: pointer; }
.qm-simple-ym-body { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 8px; }
.qm-simple-ym-field { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; }
.qm-simple-ym-field input { background: var(--qm-card); border: 1px solid var(--qm-line-2); color: var(--qm-fg); border-radius: 8px; padding: 5px 8px; font-size: 13px; color-scheme: dark light; }
.qm-simple-ym-hint { flex: 1 1 260px; font-size: 12px; line-height: 1.55; }
.qm-simple-ym-used { margin-top: 4px; font-size: 12px; color: var(--qm-good); font-weight: 600; }
.qm-life { display: flex; flex-direction: column; gap: 14px; }
.qm-life-form { gap: 8px; }
.qm-life-title { margin: 0; font-size: 20px; font-weight: 800; }
.qm-life-fields { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-top: 4px; }
.qm-life-btn { padding: 11px 20px; font-size: 15.5px; margin-left: auto; }
.qm-life-err { color: var(--qm-bad); font-size: 13px; font-weight: 600; }
.qm-life-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.qm-life-family { display: flex; flex-direction: column; gap: 6px; }
.qm-life-family-row { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; font-size: 13px; padding: 7px 10px; border-radius: 9px; background: var(--qm-card-2); border: 1px solid var(--qm-line); }
.qm-life-family-row b { font-weight: 800; }
.qm-life-step-line { font-size: 13.5px; line-height: 1.65; }
@media (max-width: 640px) {
  .qm-mode-btn { flex: 1 1 100%; }
  .qm-life-title { font-size: 17px; }
  .qm-life-btn { width: 100%; margin-left: 0; }
  .qm-life-fields .qm-field { flex: 1 1 130px; }
  .qm-life-fields .qm-field input, .qm-life-fields .qm-field select { width: 100%; }
}

/* brighter, larger life form controls + cache note */
.qm-life-fields { gap: 12px; }
.qm-life-fields .qm-field > span { font-size: 13px; font-weight: 700; color: var(--qm-fg-2); letter-spacing: .02em; }
.qm-life-fields .qm-field input, .qm-life-fields .qm-field select {
  font-size: 15px; padding: 9px 11px; min-height: 40px; min-width: 138px;
  border: 1px solid color-mix(in srgb, var(--qm-fg) 34%, transparent);
  background: var(--qm-card-2); color: var(--qm-fg);
}
.qm-life-fields input[type="time"] { min-width: 148px; }
.qm-life-cached { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12.5px; color: var(--qm-good); font-weight: 600; padding: 7px 10px; border-radius: 9px; border: 1px solid color-mix(in srgb, var(--qm-good) 35%, transparent); background: var(--qm-good-bg); }
.qm-life-cached .qm-btn { font-weight: 500; }
`;var Y=null;function ve(S){let A=String(S||""),B="/api/plugins/qimen";return A.indexOf(B)===0?A.slice(B.length)||"/":A}async function Ge(S,A={}){if(!Y)throw new Error("\u5947\u9580\u5F8C\u7AEF\u672A\u6E96\u5099\u597D");let B={};if(A&&A.method&&(B.method=A.method),A&&A.body)try{B.body=typeof A.body=="string"?JSON.parse(A.body):A.body}catch{B.body=A.body}return Y(ve(S),B)}async function Ze(S){if(!Y)throw new Error("\u5947\u9580\u5F8C\u7AEF\u672A\u6E96\u5099\u597D");let A=await Y(ve(S)),B=new Blob([JSON.stringify(A)],{type:"application/json"});return new Response(B,{status:200,headers:{"Content-Type":"application/json"}})}var Ve=ue({React:M,hooks:{useState:M.useState,useEffect:M.useEffect,useMemo:M.useMemo,useRef:M.useRef,useCallback:M.useCallback},fetchJSON:Ge,authedFetch:Ze});function We(){return M.createElement("div",{className:"qm-desktop-shell"},M.createElement(Ve,{}))}function Xe(){if(typeof document>"u"||document.getElementById("qimen-page-css"))return;let S=document.createElement("style");S.id="qimen-page-css",S.textContent=be+`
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
`,document.head.appendChild(S)}var ma={id:"qimen",name:"\u5947\u9580\u9041\u7532",description:"\u5947\u9580\u9041\u7532\uFF1A\u6642\u5BB6\uFF0F\u6708\u5BB6\u6392\u76E4\u3001\u4E5D\u5BAE\u516B\u9580\u4E5D\u661F\u516B\u795E\u3001\u7528\u795E\u89E3\u8B80\u3001\u5409\u6642\u6383\u63CF\u8207\u5178\u7C4D\u3002",register(S){Y=S.rest,Xe(),S.onDispose&&S.onDispose(()=>{Y=null}),S.register({id:"route",area:Ye,title:"\u5947\u9580\u9041\u7532",data:{path:"/qimen"},render:()=>M.createElement(We,{})}),S.register({id:"nav",area:Fe,data:{path:"/qimen",label:"\u5947\u9580\u9041\u7532",codicon:"compass"}}),S.register({id:"open",area:Qe,data:{id:"qimen:open",label:"\u958B\u555F\u5947\u9580\u9041\u7532\u9801\u9762",keywords:["qimen","qmdj","\u5947\u9580","\u9041\u7532","\u4E5D\u5BAE","\u64C7\u6642"],run:()=>Ue.navigate("/qimen")}})}};export{ma as default};
