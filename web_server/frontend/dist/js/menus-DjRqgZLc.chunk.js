import{e as v,r as vt,d as kt,w as ot,i as k,o as G,j as qt,s as se,a as qe,k as it,c as Pe,n as Ae}from"./palette-C1grXWbb.chunk.js";import{l as Q,S as j,T as W,i as Ce,R as Re,f as Pt,j as Be,s as Me,a as Fe,k as He,m as At}from"./settings-uisHdhgE.chunk.js";const{baseUrl:Ne="",nissayaLabel:dt=""}=window.BOOK_CONFIG||window.INDEX_CONFIG||{};document.getElementById("settings-modal")||document.body.insertAdjacentHTML("beforeend",`<div id="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
  <div class="modal-box">
    <div class="modal-header">
      <div id="settings-title" class="modal-header-title">Settings</div>
      <button type="button" class="modal-close-x" id="settings-cancel" aria-label="Close">✕</button>
    </div>

    <form id="settings-form" novalidate>
      <div class="modal-scroll">
        <div class="modal-section">
          <div class="modal-section-title">Display</div>

          <div class="modal-field">
            <label class="field-label" for="theme-select">Theme</label>
            <select id="theme-select" class="script-select">
              <option value="system">System default</option>
              <option value="light">Light</option>
              <option value="sepia">Sepia</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          <div class="modal-field">
            <label class="field-label">Languages</label>
            <div class="lang-check-group">
              <label class="lang-chip-toggle"><input type="checkbox" id="cb-pali"        name="pali">        Pāli</label>
              <label class="lang-chip-toggle"><input type="checkbox" id="cb-translation" name="translation"> Translation</label>
            ${dt?`<label class="lang-chip-toggle" title="Show ${v(dt)} translation">
              <input type="checkbox" id="cb-nissaya" name="nissaya"> ${v(dt)}
            </label>`:""}
            </div>
          </div>

          <div class="modal-field">
            <label class="field-label">Layout</label>
            <div class="radio-group">
              <label class="radio-label"><input type="radio" name="layout" value="stacked">    Stacked</label>
              <label class="radio-label"><input type="radio" name="layout" value="sidebyside"> Side by side</label>
            </div>
          </div>

          <div class="modal-field">
            <label class="field-label">Grouping</label>
            <div class="radio-group">
              <label class="radio-label"><input type="radio" name="grouping" value="sentence">  By sentence</label>
              <label class="radio-label"><input type="radio" name="grouping" value="paragraph"> By paragraph</label>
            </div>
          </div>

          <div class="modal-field">
            <label class="check-label">
              <input type="checkbox" id="cb-load-attha" name="load_attha">
              Show cross-book links
            </label>
          </div>

          <div class="modal-field">
            <label class="field-label" for="page-system-select">Page numbers</label>
            <select id="page-system-select" class="script-select">
              <option value="vri">VRI edition</option>
              <option value="pts">PTS edition</option>
              <option value="myanmar">Myanmar edition</option>
              <option value="thai">Thai edition</option>
              <option value="none">Hide</option>
            </select>
          </div>

          <div class="modal-field">
            <label class="field-label">
              Font size &nbsp;<span id="font-size-label" style="color:var(--accent);font-weight:600;">16px</span>
            </label>
            <div class="font-size-row">
              <span style="font-size:0.78rem;color:var(--muted);">A</span>
              <input type="range" id="range-font-size" min="10" max="32" step="1" value="16">
              <span style="font-size:1.18rem;color:var(--muted);">A</span>
            </div>
          </div>
        </div>
        <div class="modal-section">
          <div class="modal-section-title">Font</div>
          <div class="modal-field">
            <select id="reader-font-select" class="script-select" aria-label="Font">
              <option value="default">Default</option>
              <option value="noto">Noto Serif</option>
              <option value="crimson">Crimson</option>
              <option value="sans">DM Sans</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>
        <div class="modal-section">
          <div class="modal-section-title">Pāli Script</div>
          <div class="modal-field">
            <select id="pali-script-select" class="script-select"></select>
          </div>
        </div>
        <div class="modal-section">
          <div class="modal-section-title">Dictionaries</div>
          <p class="dict-settings-help">
            Choose which dictionaries appear in word lookups. Drag a row or
            use the arrows to reorder them.
          </p>
          <ul id="dictionary-settings-list" class="dict-settings-list"
              aria-label="Dictionary order and visibility"></ul>
        </div>
        <div class="modal-section">
          <div class="modal-section-title">Colors</div>
          <div class="color-row"><span>Pāli text</span>    <input type="color" id="color-pali" value="#7c2d12"></div>
          <div class="color-row"><span>Translation</span>  <input type="color" id="color-trans"  value="#1e3a5f"></div>
        </div>

      </div>

      <div class="modal-footer">
        <button type="button" class="btn-credits" id="open-credits-btn">Credits</button>
        <button type="button" class="btn-credits" data-open-shortcuts>Shortcuts</button>
        <div class="modal-actions">
          <button type="button" class="btn" id="settings-cancel-2">Cancel</button>
          <button type="submit" class="btn btn-primary">Save</button>
        </div>
      </div>
    </form>
  </div>
</div>
<div id="credits-modal" role="dialog" aria-modal="true" aria-label="Credits">
  <div class="credits-box">
    <div class="credits-box-title">Credits &amp; Acknowledgements</div>

    <div class="credit-item">
      <span>Translation supported by Myanmar Nissaya texts, digitalized by
        <a href="https://www.wikipali.cc/library/tipitaka/" target="_blank" rel="noopener">wikipali.cc</a>
      </span>
    </div>

    <div class="credit-item">
      <span>Font &amp; Pāli converter script from
        <a href="https://github.com/pathnirvana/" target="_blank" rel="noopener">github.com/pathnirvana</a>
      </span>
    </div>

    <div class="credit-item">
      <span>Digital Pāli Dictionary —
        <a href="https://github.com/digitalpalidictionary/dpd-db" target="_blank" rel="noopener">github.com/digitalpalidictionary/dpd-db</a>
      </span>
    </div>

    <div class="credit-item">
      <span>Dictionary tables from TPR —
        <a href="https://github.com/bksubhuti/tipitaka-pali-reader" target="_blank" rel="noopener">github.com/bksubhuti/tipitaka-pali-reader</a>
      </span>
    </div>

    <div class="credit-item">
      <span>Teachers and fellow monks at IIT  —
        <a href="https://theravado.com" target="_blank" rel="noopener">theravado.com</a>
      </span>
    </div>
    <div class="credit-item">
      <span>Quảng An for his server donation and management</span>
      <span>Various friends for their support and encouragement</span>
    </div>
    <div class="credit-item credit-about-link">
      <a href="${Ne}/about" class="about-credit-btn">
        About the Translation
      </a>
    </div>

    <button type="button" class="credits-close" id="close-credits-btn">Close</button>
  </div>
</div>`);const ie=document.getElementById("settings-modal"),_t=document.getElementById("credits-modal"),St=e=>e.classList.remove("show");document.getElementById("range-font-size").addEventListener("input",e=>{document.getElementById("font-size-label").textContent=`${e.target.value}px`});for(const e of["settings-cancel","settings-cancel-2"])document.getElementById(e).addEventListener("click",()=>St(ie));document.getElementById("open-credits-btn").addEventListener("click",()=>_t.classList.add("show"));document.getElementById("close-credits-btn").addEventListener("click",()=>St(_t));for(const e of[ie,_t])e.addEventListener("click",t=>{t.target===e&&St(e)});const{bookId:ne,baseUrl:ae,lang:oe,paraId:De}=window.BOOK_CONFIG;let X=De||null;const Oe=()=>X;function zs(e){return e===X?!1:(X=e,window.dispatchEvent(new Event("epitaka:section")),!0)}const le=e=>document.querySelector(`.reading-flow .section-block[data-para-id="${Number(e)}"]`),Ws=e=>{var t;return Number((t=e==null?void 0:e.closest(".section-block"))==null?void 0:t.dataset.paraId)||X};function Ue(e){const t=new URL(e,window.location.href),s=/\/([a-z]{2,3})\/book\/([^/]+)\/([^/]+)$/.exec(t.pathname);if(t.origin!==window.location.origin||!s||s[1]!==oe||decodeURIComponent(s[2])!==ne)return null;const n=le(s[3].split("-").pop());if(!n)return null;const[i,a]=t.hash.slice(1).split("-").map(Number);return{block:n,para:i||null,line:a||null}}const Z=new Map;function Ks(e=X){return e?(Z.has(e)||Z.set(e,fetch(`${ae}/api/book/${encodeURIComponent(ne)}/context?para_id=${e}`).then(t=>t.ok?t.json():Promise.reject(new Error(`HTTP ${t.status}`))).catch(t=>{throw Z.delete(e),t})),Z.get(e)):Promise.resolve(null)}const Vs=(e,t)=>e.items.findLast(s=>s.para<=t)||e.items[0]||null,Gs=(e,t,s)=>`${ae}/${oe}/book/${encodeURIComponent(e)}${t?`/${encodeURIComponent(t)}`:""}${s?`#${s}`:""}`,Ct=150,je=()=>[...document.querySelectorAll(".section-content.open .para-group")];function Qs(e){var t;(t=document.querySelector(".para-current"))==null||t.classList.remove("para-current"),e==null||e.classList.add("para-current"),window.dispatchEvent(new Event("epitaka:paragraph"))}function ze(){const e=document.querySelector(".para-group.para-current");if(e){const{top:i,bottom:a}=e.getBoundingClientRect();if(a>Ct-80&&i<window.innerHeight-40)return e}const t=je();let s=0,n=t.length-1;for(;s<n;){const i=s+n>>1;t[i].getBoundingClientRect().bottom>Ct?n=i:s=i+1}return t[s]||null}function Ys(e){let t=null,s=!1;const n=()=>{var o;s=!1;const a=Number((o=ze())==null?void 0:o.dataset.paraId)||null;a&&a!==t&&(t=a,e(a))},i=()=>{s||(s=!0,requestAnimationFrame(n))};window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("epitaka:paragraph",i),i()}const{baseUrl:lt}=window.BOOK_CONFIG;var Jt,Zt;const Rt=((Jt=window.BOOK_CONFIG)==null?void 0:Jt.lang)||((Zt=window.INDEX_CONFIG)==null?void 0:Zt.lang)||"";let S,A,x,K,Bt=!1,H=null,$=-1;function st(e){if(!e)return e;try{const t=W.convertFromMixed(e);return W.convert(t,j.RO).trim()||e}catch{return e}}function We(){if(!Bt){if(Bt=!0,S=document.getElementById("dict-word-input"),A=document.getElementById("dict-suggestions"),x=document.getElementById("dict-results"),K=document.getElementById("dict-neighbors"),!S){console.warn("[dict] #dict-word-input not found — sidebar may not have rendered yet");return}kt(S,{mode:"both"}),S.addEventListener("input",()=>{const e=S.value.trim();if($=-1,!e){C();return}ts(st(e))}),S.addEventListener("keydown",e=>{const t=A.querySelectorAll(".dict-suggestion-item");e.key==="ArrowDown"?(e.preventDefault(),$=Math.min($+1,t.length-1),Ht(t)):e.key==="ArrowUp"?(e.preventDefault(),$=Math.max($-1,-1),Ht(t)):e.key==="Enter"?(e.preventDefault(),$>=0&&t[$]?nt(st(t[$].dataset.word)):nt(st(S.value.trim()))):e.key==="Escape"&&C()}),document.getElementById("dict-back").addEventListener("click",()=>Mt(-1)),document.getElementById("dict-forward").addEventListener("click",()=>Mt(1)),document.getElementById("dict-history-btn").addEventListener("click",()=>{rt&&M?ct(M):ft()}),K.addEventListener("click",Ft),x.addEventListener("click",Ft),ft(),ce(),document.addEventListener("click",e=>{!e.target.closest(".sb-dict-header")&&e.target!==S&&C()})}}function Xs(e){e.querySelectorAll(".pali-text").forEach(t=>{t.closest(".section-heading-link, .section-heading-empty, .book-link-popup, .dict-suggestion-item")||t.dataset.dictBound!=="true"&&(t.dataset.dictBound="true",t.hasAttribute("title")||t.setAttribute("title","Click a word to look it up in the dictionary"),t.addEventListener("click",Ke))})}function Ke(e){const t=window.getSelection();if(t&&t.toString().trim())return;const s=ls(e);if(!s)return;const n=Q();let i=s;if(n.paliScript!==j.RO){const a=W.convertFrom(s,n.paliScript);i=W.convert(a,j.RO)}i=$t(i),i&&Ve(i)}function Ve(e){if(!S)return;S.value=e,C();const t=document.querySelector('#sb-activity .sb-activity-btn[data-panel="dict"]');t&&t.click(),Et(e)}function Ge(e){S&&(S.value=e,C(),Et(st(e)))}const wt="epitaka_dict_history",Qe=60,re="epitaka_dict_trail";let _=vt(sessionStorage,re,{words:[],at:-1}),M="",rt=!1,Y=0;const R=new Map;function $t(e){return String(e||"").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"")}function Et(e){const t=$t(e);!t||!x||(_.words[_.at]!==t&&(_.words=[..._.words.slice(0,_.at+1),t].slice(-50),_.at=_.words.length-1),ct(t))}function Mt(e){const t=M?_.at+e:_.at,s=_.words[t];s&&(_.at=t,C(),ct(s))}function ce(){ot(sessionStorage,re,_),document.getElementById("dict-back").disabled=!_.words[M?_.at-1:_.at],document.getElementById("dict-forward").disabled=!M||!_.words[_.at+1]}async function ct(e){var s;const t=++Y;M=e,S.value=e,he(!1),ce(),K.hidden=!0,x.innerHTML='<div class="dx-note">Looking up…</div>';try{const n=await ue(e);if(t!==Y)return;x.innerHTML="",x.scrollTop=0,be(x,e,n),n.length&&Je(e);const i=((s=n.find(a=>!a.type&&new RegExp("^\\p{L}+$","u").test(a.word)))==null?void 0:s.word)||e;Xe(i,t)}catch{t===Y&&(x.innerHTML=de)}}const de='<div class="dx-note dx-note--error">The lookup failed. Please try again.</div>';function ue(e){if(!R.has(e)){R.size>100&&R.clear();const t=Ye(e);R.set(e,t),t.catch(()=>{R.get(e)===t&&R.delete(e)})}return R.get(e)}async function Ye(e){const t=new URLSearchParams({word:e}),s=await Ze();s!==null&&t.set("sources",s.join(",")),Rt&&t.set("lang",Rt);const n=await fetch(`${lt}/api/dictionary?${t}`);if(!n.ok)throw new Error(`HTTP ${n.status}`);return n.json()}async function Xe(e,t){try{const s=await fetch(`${lt}/api/dictionary/neighbors?${new URLSearchParams({word:e})}`);if(!s.ok)return;const{prev:n,next:i}=await s.json();if(t!==Y||rt||!(n||i))return;const a=(o,l,r)=>o?`
      <button type="button" class="dx-neighbor dx-neighbor--${l}" data-lookup="${v(o)}" title="${r}: ${v(o)}">
        ${k(l,16)}<span class="pali-text">${v(o)}</span>
      </button>`:"<span></span>";K.innerHTML=a(n,"left","Previous word")+a(i,"right","Next word"),K.hidden=!1}catch{}}function Ft(e){const t=e.target.closest("[data-lookup]");t&&nt(t.dataset.lookup)}const pe=()=>vt(localStorage,wt,[]);function Je(e){ot(localStorage,wt,[e,...pe().filter(t=>t!==e)].slice(0,Qe))}function he(e){rt=e,document.getElementById("dict-history-btn").setAttribute("aria-pressed",String(e))}function ft(){Y++,he(!0),K.hidden=!0;const e=pe();if(!e.length){x.innerHTML=`<div class="dx-note">
      Click any Pāli word in the text, or type one above. Words you look up are listed here.</div>`;return}x.innerHTML=`
    <div class="dx-history-head"><span>Recent words</span>
      <button type="button" class="dx-link">Clear</button></div>
    <ul class="dx-history">${e.map(t=>`
      <li><button type="button" data-lookup="${v(t)}"><span class="pali-text">${v(t)}</span></button></li>`).join("")}
    </ul>`,x.querySelector(".dx-link").addEventListener("click",()=>{ot(localStorage,wt,[]),ft()})}async function Ze(){const e=Q(),t=Array.isArray(e.dictionaryOrder)?e.dictionaryOrder:[],s=e.dictionaryEnabled||{};if(!t.length)return null;const n=await Ce();if(!n.length)return t.filter(o=>s[o]!==!1);const i=new Set(n.map(o=>o.id)),a=t.filter(o=>i.has(o));for(const o of n)a.includes(o.id)||a.push(o.id);return a.filter(o=>s[o]!==!1)}function Js(){R.clear(),M&&!rt&&ct(M)}async function ts(e){H&&H.abort(),H=new AbortController;try{const s=await(await fetch(`${lt}/api/suggest_word?q=${encodeURIComponent(e)}`,{signal:H.signal})).json();es(s)}catch(t){t.name!=="AbortError"&&C()}}function es(e){if(!(e!=null&&e.length)||!A){C();return}A.innerHTML=e.map(t=>`
    <li class="dict-suggestion-item"
        role="option"
        data-word="${t}"
        tabindex="-1">
      <span class="suggest-word pali-text">${t}</span>
    </li>
  `).join(""),A.querySelectorAll(".dict-suggestion-item").forEach(t=>{t.addEventListener("mousedown",s=>{s.preventDefault(),nt(t.dataset.word)})}),A.classList.add("open")}function Ht(e){var t;e.forEach((s,n)=>s.classList.toggle("active",n===$)),$>=0&&((t=e[$])==null||t.scrollIntoView({block:"nearest"}))}function nt(e){!e||!S||(S.value=e,C(),Et(e))}function C(){H==null||H.abort(),A&&(A.innerHTML="",A.classList.remove("open")),$=-1}const ss=2;function be(e,t,s,n=0){const i=s.filter(o=>{var l;return o.type==="deconstruction"&&((l=o.components)==null?void 0:l.length)}).map(o=>o.components),a=s.filter(o=>o.type!=="deconstruction");if(!s.length){e.innerHTML=`<div class="dx-note">Nothing found for
      <span class="pali-text">${v(t)}</span>.</div>`;return}if(i.length){e.append(ge(t,i,a,n));return}e.insertAdjacentHTML("beforeend",fe(a,n>0)),is(e,t,n)}function ge(e,t,s,n){const i=document.createElement("div");i.className=`dx-breakdown${n?" dx-breakdown--nested":""}`;const a=(d,p=!1)=>`
    <button type="button" class="dx-tab" aria-pressed="false"
            data-part="${v(p?"":d)}"><span class="pali-text">${v(d)}</span></button>`,o=t.length-1;i.innerHTML=`
    <div class="dx-parts-head">
      ${s.length?a(e,!0):`<span class="dx-whole pali-text">${v(e)}</span>`}
    </div>
    <div class="dx-parts"></div>
    ${o?`<details class="dx-others">
      <summary>${o} other ${o===1?"way":"ways"} to split it</summary>
      <div class="dx-others-list"></div>
    </details>`:""}
    <div class="dx-pane" aria-live="polite"></div>`;const l=i.querySelector(".dx-parts"),r=i.querySelector(".dx-others"),c=i.querySelector(".dx-pane");let u=null;function b(d){l.innerHTML=t[d].map(p=>a(p)).join('<span class="dx-plus" aria-hidden="true">+</span>'),r&&(r.open=!1,r.querySelector(".dx-others-list").innerHTML=t.map((p,g)=>g===d?"":`
      <button type="button" class="dx-other pali-text" data-split="${g}">${v(p.join(" + "))}</button>`).join(""))}const f=()=>i.querySelectorAll(":scope > .dx-parts-head .dx-tab, :scope > .dx-parts .dx-tab").forEach(d=>d.setAttribute("aria-pressed",String(d.dataset.part===u)));function m(){const d=i.closest(".sb-dict-results");if(!d||n)return;const p=d.getBoundingClientRect().top+l.offsetHeight-c.getBoundingClientRect().top;p>0&&(d.scrollTop-=p)}async function h(d){if(d!==u){if(u=d,f(),m(),!d){c.innerHTML=fe(s,!1);return}c.innerHTML='<div class="dx-note">Looking up…</div>';try{const p=await ue($t(d));if(u!==d)return;c.innerHTML="",be(c,d,p,n+1)}catch{if(u!==d)return;c.innerHTML=de,u=null}}}return i.addEventListener("click",d=>{if(d.target.closest(".dx-breakdown")!==i)return;const p=d.target.closest(".dx-tab"),g=d.target.closest(".dx-other");if(p&&h(p.dataset.part),g){const y=t[g.dataset.split];b(Number(g.dataset.split)),y.includes(u)?f():h(y[0])}}),b(0),n<=ss&&h(t[0][0]),i}function is(e,t,s){const n=[...e.querySelectorAll(".dpd-deconstructor")];if(!n.length)return;const i=n[0].closest(".dx-group"),a=[...n[0].querySelectorAll(".dpd-decon-part")].map(l=>l.textContent.split("+").map(r=>r.trim()).filter(Boolean)).filter(l=>l.length>1);if(n.forEach(l=>l.remove()),!a.length)return;const o=document.createElement("details");o.className="dx-group",o.innerHTML="<summary>Possible word breakdown</summary>",o.addEventListener("toggle",()=>{o.append(ge(t,a,[],s+1))},{once:!0}),i.after(o)}function fe(e,t){const s=new Map;for(const n of e){const i=n.source_id||n.book_name||"";s.has(i)||s.set(i,[]),s.get(i).push(n)}return[...s.values()].map(n=>{const i=n.flatMap(l=>l.type==="usages"?l.usages||[]:[]),a=n[0].source_name||n[0].book_name||"Dictionary";return`<details class="dx-group"${i.length&&t?"":" open"}>
      <summary>${v(a)}</summary>
      ${i.length?i.map(as).join(""):ns(n)}
    </details>`}).join("")}function ns(e){const t=new Map;for(const s of e)t.has(s.word)||t.set(s.word,[]),t.get(s.word).push(s.definition);return[...t].map(([s,n])=>`
    <section class="dx-entry">
      <h3 class="dx-headword"><span class="pali-text">${v(s)}</span></h3>
      ${n.length===1?`<div class="dx-def">${n[0]}</div>`:`<ol class="dx-senses">${n.map(i=>`<li class="dx-def">${i}</li>`).join("")}</ol>`}
    </section>`).join("")}function as(e){const t=lt+e.reader_url,s=!!Ue(t);return`<div class="dx-usage">
    <div class="dx-usage-pali pali-text">${os(e.pali||"",[e.word+(e.ending||""),e.word])}</div>
    ${e.translation?`<div class="dx-usage-trans">${e.translation}</div>`:""}
    <a class="dx-usage-link" href="${v(t)}"${s?"":' target="_blank" rel="noopener"'}>
      <span class="pali-text">${v(e.book_name)}</span>${k(s?"arrow":"external",14)}
    </a>
  </div>`}function os(e,t){for(const s of t){if(!s)continue;let n=!1;const i=String(e).replace(/(<[^>]+>)|([^<]+)/g,(a,o,l)=>{if(o||n)return a;const r=l.toLowerCase().indexOf(s.toLowerCase());if(r===-1)return a;n=!0;const c=r+s.length;return`${l.slice(0,r)}<mark>${l.slice(r,c)}</mark>${l.slice(c)}`});if(n)return i}return e}function ls(e){var l,r,c,u;if(!document.caretRangeFromPoint)return null;const t=document.caretRangeFromPoint(e.clientX,e.clientY);if(!t)return null;const s=t.startContainer,n=t.startOffset;if(s.nodeType!==Node.TEXT_NODE)return null;const i=s.textContent,a=((r=(l=s.parentElement)==null?void 0:l.closest("[lang]"))==null?void 0:r.getAttribute("lang"))||"en",o=((u=(c=s.parentElement)==null?void 0:c.closest("[data-script]"))==null?void 0:u.getAttribute("data-script"))||null;return rs(i,n,a,o)}function rs(e,t,s,n){const i=["ro","si","hi","be","as","gm","gj","te","ka","mm","tb","cy","br"];return["en","in","es","pt","hi","si","ch"].includes(s)||i.includes(n)?cs(e,t):typeof Intl<"u"&&Intl.Segmenter?ds(e,t,s):me(e,t)}function cs(e,t){const s=/[\s\u200b\u00a0।॥၊။,\.\!\?;:\"\'()\[\]{}<>\/\\]/,n=e[t];if(n===void 0||s.test(n))return null;let i=t,a=t;for(;i>0&&!s.test(e[i-1]);)i--;for(;a<e.length&&!s.test(e[a]);)a++;return e.slice(i,a).trim()||null}function ds(e,t,s){const i={th:"th",my:"my",lo:"lo",km:"km",tt:"th",en:"en",hi:"hi",si:"si",be:"bn",as:"as",gm:"pa",gj:"gu",te:"te",ka:"kn",mm:"ml",tb:"bo",cy:"ru"}[s]||s;try{const o=[...new Intl.Segmenter(i,{granularity:"word"}).segment(e)];for(const l of o){const r=l.index,c=l.index+l.segment.length;if(t>=r&&t<=c)return l.isWordLike===!1?null:l.segment.trim()||null}}catch{}return me(e,t)}function me(e,t){const s=[[3584,3711],[3712,3839],[4096,4255],[6016,6143],[6688,6831]];function n(l){const r=l.codePointAt(0);return s.some(([c,u])=>r>=c&&r<=u)}const i=e[t];if(i===void 0||!n(i))return null;let a=t,o=t;for(;a>0&&n(e[a-1]);)a--;for(;o<e.length&&n(e[o]);)o++;return e.slice(a,o).trim()||null}const Nt=[{id:"sutta",label:"Sutta",match:e=>{var t;return(t=e.nikaya)==null?void 0:t.includes("Sutta")}},{id:"vinaya",label:"Vinaya",match:e=>{var t;return(t=e.nikaya)==null?void 0:t.includes("Vinaya")}},{id:"abhidhamma",label:"Abhidhamma",match:e=>{var t;return(t=e.nikaya)==null?void 0:t.includes("Abhidhamma")}},{id:"anna",label:"Añña",match:e=>e.category==="Añña"}],Dt=[{id:"mula",label:"Mūla",match:e=>e.category==="Mūla"},{id:"attha",label:"Aṭṭhakathā",match:e=>e.category==="Aṭṭhakathā"},{id:"tika",label:"Ṭīkā",match:e=>e.category==="Ṭīkā"}];class us{constructor(t,{onChange:s}={}){this.hierarchy=t,this.onChange=s||(()=>{}),this._pitakas=new Set,this._layers=new Set,this._el=null}getActiveBookIds(){const t=this._pitakas.size>0,s=this._layers.size>0;if(!t&&!s)return null;const n=new Set;for(const[i,a]of Object.entries(this.hierarchy)){const o=!t||Nt.filter(r=>this._pitakas.has(r.id)).some(r=>r.match(a)),l=!s||Dt.filter(r=>this._layers.has(r.id)).some(r=>r.match(a));o&&l&&n.add(i)}return n}filterResults(t){const s=this.getActiveBookIds();return s?t.filter(n=>s.has(n.book_id)):t}getFilterParams(){return{pitakas:[...this._pitakas],layers:[...this._layers]}}setFilterParams({pitakas:t=[],layers:s=[]}={}){this._pitakas=new Set(Array.isArray(t)?t:[]),this._layers=new Set(Array.isArray(s)?s:[]),this.refresh(),this.onChange()}mount(t){this._el=document.createElement("div"),this._el.className="book-filter",this._el.innerHTML=this._buildHTML(),t.appendChild(this._el),this._bindEvents()}unmount(){this._el&&(this._el.remove(),this._el=null)}refresh(){this._el&&(this._el.querySelectorAll('.bf-chip[data-group="pitaka"]').forEach(t=>{t.classList.toggle("active",this._pitakas.has(t.dataset.id))}),this._el.querySelectorAll('.bf-chip[data-group="layer"]').forEach(t=>{t.classList.toggle("active",this._layers.has(t.dataset.id))}),this._updateClearBtn())}_buildHTML(){const t=Nt.map(n=>`<button class="bf-chip" data-group="pitaka" data-id="${n.id}">${n.label}</button>`).join(""),s=Dt.map(n=>`<button class="bf-chip" data-group="layer" data-id="${n.id}">${n.label}</button>`).join("");return`
      <div class="bf-row">
        <span class="bf-label">Piṭaka</span>
        <div class="bf-chips" id="bf-pitaka-chips">${t}</div>
      </div>
      <div class="bf-row">
        <span class="bf-label">Group</span>
        <div class="bf-chips" id="bf-layer-chips">${s}</div>
      </div>
      <button class="bf-clear" id="bf-clear-btn" style="display:none">✕ Clear filters</button>
    `}_bindEvents(){this._el.querySelectorAll('.bf-chip[data-group="pitaka"]').forEach(t=>{t.addEventListener("click",()=>this._toggle(this._pitakas,t))}),this._el.querySelectorAll('.bf-chip[data-group="layer"]').forEach(t=>{t.addEventListener("click",()=>this._toggle(this._layers,t))}),this._el.querySelector("#bf-clear-btn").addEventListener("click",()=>{this._pitakas.clear(),this._layers.clear(),this.refresh(),this.onChange()})}_toggle(t,s){const n=s.dataset.id;t.has(n)?(t.delete(n),s.classList.remove("active")):(t.add(n),s.classList.add("active")),this._updateClearBtn(),this.onChange()}_updateClearBtn(){var n;const t=(n=this._el)==null?void 0:n.querySelector("#bf-clear-btn");if(!t)return;const s=this._pitakas.size>0||this._layers.size>0;t.style.display=s?"inline-flex":"none"}}const P=[{id:"fulltext",icon:"🔍",label:"Full Text",desc:"Search Pāli & translations",placeholder:'Type words to search… ("exact phrase")',hasAutocomplete:!0,hasFtsOptions:!1,autocompleteMode:"word"},{id:"headings",icon:"☰",label:"Headings",desc:"Find by section titles",placeholder:"Search section headings…",hasAutocomplete:!0,hasFtsOptions:!1},{id:"pali-def",icon:"📖",label:"Pāli Definitions",desc:"Look up Pāli dictionary",placeholder:"Search Pāli word…",hasAutocomplete:!0,hasFtsOptions:!1}],ps={searchRow:"home-search-row",searchInputWrap:"home-search-input-wrap",typeBtn:"search-type-btn",typeMenu:"search-type-menu",searchInput:"home-search-input",suggestions:"home-suggestions",goBtn:"home-search-go",resultsPanel:"home-results-panel",filterWrap:"home-filter-wrap"};function hs(e,t,s=""){const n=P.find(i=>i.id===t)??P[0];return`
    <div id="${e.searchRow}">
      <div style="position:relative">
        <button id="${e.typeBtn}" type="button" aria-haspopup="true">
          <span class="type-icon">${n.icon}</span>
          <span class="type-label">${n.label}</span>
          <span class="arrow">▾</span>
        </button>
        <div id="${e.typeMenu}" role="listbox">
          ${P.map(i=>`
            <div class="search-type-option${i.id===n.id?" selected":""}"
                 data-type="${i.id}" role="option" tabindex="0">
              <span class="opt-icon">${i.icon}</span>
              <div>
                <div class="opt-label">${i.label}</div>
                <div class="opt-desc">${i.desc}</div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div id="${e.searchInputWrap}">
        <input id="${e.searchInput}"
               type="search"
               autocomplete="off"
               spellcheck="false"
               placeholder="${n.placeholder}"
               aria-label="Search"
               aria-autocomplete="list"
               aria-controls="${e.suggestions}"
               value="${gs(s)}">
        <div id="${e.suggestions}" role="listbox" aria-label="Suggestions"></div>
      </div>

      <button id="${e.goBtn}" type="button">Go</button>
    </div>
  `}class bs{constructor({baseUrl:t,lang:s,initialState:n={},hierarchy:i={},ids:a=ps,onResultSelect:o,onShowResults:l,onShowBooks:r,onRenderResults:c}){this.baseUrl=t,this.lang=s,this.defaultPaliScript=s==="si"?j.SI:j.RO,this.hierarchy=i,this.ids=a,this.onResultSelect=o,this.onShowResults=l,this.onShowBooks=r,this.onRenderResults=c||null;const u=P.find(b=>b.id===n.searchTypeId);this.currentType=u??P[0],this._acDebounce=null,this._acController=null,this._focusedIdx=-1,this._suggestions=[],this.bookFilter=new us(i,{onChange:()=>this._onFilterChange()}),this.typeBtn=null,this.typeMenu=null,this.searchInput=null,this.suggestionsEl=null,this.goBtn=null,this.resultsPanel=null,this.filterWrap=null,this._lastResults=null,this._lastQuery="",this._lastType=null,this._ftsData=null,this._ftsPage=1,this._ftsTotalPages=1,this._ftsWords=[],this._ftsLoading=!1,this._ftsReqId=0,this._ftsExpandedBookId=null,this._lastSelectedUrl=null}bind(){const t=s=>document.getElementById(s);this.typeBtn=t(this.ids.typeBtn),this.typeMenu=t(this.ids.typeMenu),this.searchInput=t(this.ids.searchInput),this.suggestionsEl=t(this.ids.suggestions),this.goBtn=t(this.ids.goBtn),this.resultsPanel=t(this.ids.resultsPanel),this.filterWrap=t(this.ids.filterWrap),this._bindTypeDropdown(),this._bindInput(),this._bindGoButton(),this.filterWrap&&this.bookFilter.mount(this.filterWrap),this._applyTypeUI(this.currentType)}getState(){var t,s,n;return{typeId:((t=this.currentType)==null?void 0:t.id)||P[0].id,query:((n=(s=this.searchInput)==null?void 0:s.value)==null?void 0:n.trim())||"",pitakas:[...this.bookFilter.getFilterParams().pitakas],layers:[...this.bookFilter.getFilterParams().layers],ftsBookId:this._ftsExpandedBookId||null,ftsPage:this._ftsPage||1,selectedUrl:this._lastSelectedUrl||null}}async restore(t){var s,n;if(t){if(t.typeId){const i=P.find(a=>a.id===t.typeId);i&&i.id!==this.currentType.id&&this._selectType(i)}t.query&&this.searchInput&&(this.searchInput.value=t.query),((s=t.pitakas)!=null&&s.length||(n=t.layers)!=null&&n.length)&&this.bookFilter&&this.bookFilter.setFilterParams({pitakas:t.pitakas,layers:t.layers}),t.query&&await this._executeSearch(),t.ftsBookId&&this._lastType==="fulltext"&&await this._expandFtsBook(t.ftsBookId,t.ftsPage||1),t.selectedUrl&&(this._lastSelectedUrl=t.selectedUrl,this._highlightSelected(t.selectedUrl))}}_bindTypeDropdown(){this.typeBtn.addEventListener("click",t=>{t.stopPropagation(),this._toggleTypeMenu()}),this.typeMenu.querySelectorAll(".search-type-option").forEach(t=>{t.addEventListener("click",()=>{const s=P.find(n=>n.id===t.dataset.type);s&&this._selectType(s)})}),document.addEventListener("click",()=>this._closeTypeMenu())}_toggleTypeMenu(){this.typeMenu.classList.contains("show")?this._closeTypeMenu():this._openTypeMenu()}_openTypeMenu(){this._positionBelow(this.typeBtn,this.typeMenu),this.typeMenu.classList.add("show"),this.typeBtn.classList.add("open")}_closeTypeMenu(){this.typeMenu.classList.remove("show"),this.typeBtn.classList.remove("open")}_positionBelow(t,s){const n=t.getBoundingClientRect();if(getComputedStyle(s).position==="absolute"){const a=t.offsetParent;if(a){const o=a.getBoundingClientRect();s.style.top=`${n.bottom-o.top+4}px`,s.style.left=`${n.left-o.left}px`,s.style.maxWidth=`${a.clientWidth-(n.left-o.left)}px`;return}}s.style.top=`${n.bottom+4}px`,s.style.left=`${n.left}px`,s.style.maxWidth=`${window.innerWidth-n.left-8}px`}_selectType(t){this.currentType=t,this._lastResults=null,this._applyTypeUI(t),this._closeTypeMenu(),this._closeSuggestions(),this.searchInput.value="",this.searchInput.focus(),this.resultsPanel&&(this.resultsPanel.innerHTML="",this.resultsPanel.classList.remove("active")),this.onShowBooks()}_applyTypeUI(t){this.typeBtn.innerHTML=`<span class="type-icon">${t.icon}</span> <span class="type-label">${t.label}</span><span class="arrow">▾</span>`,this.searchInput.placeholder=t.placeholder,this.typeMenu.querySelectorAll(".search-type-option").forEach(s=>{s.classList.toggle("selected",s.dataset.type===t.id)})}_onFilterChange(){if(this._lastQuery)if(this._lastType==="headings"){const t=this.bookFilter.filterResults(this._lastResults||[]);this._renderHeadingResults(t,this._lastQuery)}else if(this._lastType==="pali-def"){const t=this.bookFilter.filterResults(this._lastResults||[]);this._renderDictResults(t,this._lastQuery)}else this._lastType==="fulltext"&&(this._ftsPage=1,this._ftsExpandedBookId=null,this._ftsData=null,this._executeFtsSearch(this._lastQuery))}_bindInput(){this.searchInput.addEventListener("input",()=>this._onInput()),this.searchInput.addEventListener("keydown",t=>this._onKeydown(t)),this.searchInput.addEventListener("blur",()=>{setTimeout(()=>this._closeSuggestions(),160)}),this.removePaliHandler=kt(this.searchInput,{mode:"both",onConvert:t=>{const s=t.trim();if(!s){this._closeSuggestions();return}this.currentType.hasAutocomplete&&(clearTimeout(this._acDebounce),this._acDebounce=setTimeout(()=>this._fetchSuggestions(s),220))}})}_onInput(){const t=this.searchInput.value.trim();if(!t){this._closeSuggestions();return}this.currentType.hasAutocomplete&&(clearTimeout(this._acDebounce),this._acDebounce=setTimeout(()=>this._fetchSuggestions(t),220))}async _fetchSuggestions(t){this._acController&&this._acController.abort(),this._acController=new AbortController,this._showSuggestionsLoading();const s=this._toRoman(t);try{let n;if(this.currentType.id==="headings")n=`${this.baseUrl}/api/search_headings?q=${encodeURIComponent(s)}&limit=12`;else if(this.currentType.id==="pali-def")n=`${this.baseUrl}/api/bold_suggest?q=${encodeURIComponent(s)}&limit=12`;else if(this.currentType.autocompleteMode==="word"){const o=s.split(/\s+/).pop();if(!o){this._closeSuggestions();return}n=`${this.baseUrl}/api/suggest_word?q=${encodeURIComponent(o)}&limit=10`}else return;const a=await(await fetch(n,{signal:this._acController.signal})).json();if(this.currentType.autocompleteMode==="word")this._renderWordSuggestions(a,s);else{const o=this.bookFilter.filterResults(a);this._renderSuggestions(o,s)}}catch(n){n.name!=="AbortError"&&this._closeSuggestions()}}_renderWordSuggestions(t,s){if(this._positionBelow(this.searchInput,this.suggestionsEl),this.suggestionsEl.style.width=`${this.searchInput.getBoundingClientRect().width}px`,!(t!=null&&t.length)){this.suggestionsEl.innerHTML='<div class="suggestion-empty">No suggestions</div>',this.suggestionsEl.classList.add("show"),this._suggestions=[];return}this._suggestions=t.map(o=>({_word:o})),this._focusedIdx=-1;const n=s.split(/\s+/).pop(),i=s.slice(0,s.length-n.length),a=o=>o.replace(new RegExp(`^(${tt(n)})`,"i"),"<mark>$1</mark>");this.suggestionsEl.innerHTML=t.map((o,l)=>`<div class="suggestion-item suggestion-word" data-idx="${l}" tabindex="-1">
        <span class="sug-pali pali-text">${a(o)}</span>
      </div>`).join(""),this.suggestionsEl.classList.add("show"),this.suggestionsEl.querySelectorAll(".suggestion-word").forEach(o=>{o.addEventListener("mousedown",l=>{var c;l.preventDefault();const r=(c=this._suggestions[parseInt(o.dataset.idx)])==null?void 0:c._word;r&&(this.searchInput.value=i+r+" ",this._closeSuggestions(),this.searchInput.focus())})})}_showSuggestionsLoading(){this._positionBelow(this.searchInput,this.suggestionsEl),this.suggestionsEl.style.width=`${this.searchInput.getBoundingClientRect().width}px`,this.suggestionsEl.innerHTML='<div class="suggestion-loading">Searching…</div>',this.suggestionsEl.classList.add("show"),this._focusedIdx=-1,this._suggestions=[]}_renderSuggestions(t,s){if(this._positionBelow(this.searchInput,this.suggestionsEl),this.suggestionsEl.style.width=`${this.searchInput.getBoundingClientRect().width}px`,!(t!=null&&t.length)){this.suggestionsEl.innerHTML='<div class="suggestion-empty">No results</div>',this.suggestionsEl.classList.add("show"),this._suggestions=[];return}this._suggestions=t,this._focusedIdx=-1;const n=i=>i.replace(new RegExp(`(${tt(s)})`,"gi"),"<mark>$1</mark>");this.suggestionsEl.innerHTML=t.map((i,a)=>this.currentType.id==="headings"?`<div class="suggestion-item" data-idx="${a}" tabindex="-1">
          <span class="sug-pali pali-text">${n(i.title||"")}</span>
          <span class="sug-book pali-text">${i.book_name||i.book_id||""}</span>
          <span class="sug-para">#${i.para_id||""}</span>
        </div>`:`<div class="suggestion-item" data-idx="${a}" tabindex="-1">
          <span class="sug-pali pali-text">${n(i.word||i.title||"")}</span>
          <span class="sug-book">${i.definition_short||""}</span>
        </div>`).join(""),this.suggestionsEl.classList.add("show"),this.suggestionsEl.querySelectorAll(".suggestion-item").forEach(i=>{i.addEventListener("mousedown",a=>{a.preventDefault(),this._selectSuggestion(parseInt(i.dataset.idx))})})}_selectSuggestion(t){const s=this._suggestions[t];if(s){if(s._word!==void 0){const n=this.searchInput.value,i=n.split(/\s+/).pop(),a=n.slice(0,n.length-i.length);this.searchInput.value=a+s._word+" ",this._closeSuggestions(),this.searchInput.focus();return}if(this._closeSuggestions(),this.currentType.id==="headings"){const n=s.slug||"";this._navigateToResult(`${this.baseUrl}/${this.lang}/book/${s.book_id}/${n}#${s.para_id}`)}else if(this.currentType.id==="pali-def"){const n=s.slug||"";this._navigateToResult(`${this.baseUrl}/${this.lang}/book/${s.book_id}/${n}#${s.para_id}-${s.line_id}`)}}}_closeSuggestions(){this.suggestionsEl.classList.remove("show"),this.suggestionsEl.innerHTML="",this._focusedIdx=-1,this._suggestions=[]}_onKeydown(t){const s=this.suggestionsEl.querySelectorAll(".suggestion-item");if(s.length&&this.suggestionsEl.classList.contains("show")){if(t.key==="ArrowDown"){t.preventDefault(),this._focusedIdx=Math.min(this._focusedIdx+1,s.length-1),this._updateFocused(s);return}if(t.key==="ArrowUp"){t.preventDefault(),this._focusedIdx=Math.max(this._focusedIdx-1,-1),this._updateFocused(s);return}if(t.key==="Enter"&&this._focusedIdx>=0){t.preventDefault(),this._selectSuggestion(this._focusedIdx);return}if(t.key==="Escape"){this._closeSuggestions();return}}t.key==="Enter"&&(t.preventDefault(),this._executeSearch())}_updateFocused(t){t.forEach((s,n)=>s.classList.toggle("focused",n===this._focusedIdx)),this._focusedIdx>=0&&t[this._focusedIdx].scrollIntoView({block:"nearest"})}_bindGoButton(){this.goBtn.addEventListener("click",()=>this._executeSearch())}async _executeSearch(){var i;const t=this.searchInput.value.trim();if(!t)return;clearTimeout(this._acDebounce),(i=this._acController)==null||i.abort(),this._closeSuggestions();const s=this._toRoman(t),n=this.currentType;if(n.id==="headings"){this._showResultsLoading();const a=await this._apiFetch(`${this.baseUrl}/api/search_headings?q=${encodeURIComponent(s)}&limit=30`);this._lastResults=a||[],this._lastQuery=s,this._lastType="headings",this._renderHeadingResults(this.bookFilter.filterResults(this._lastResults),s)}else if(n.id==="fulltext")this._ftsPage=1,this._ftsData=null,await this._executeFtsSearch(s);else if(n.id==="pali-def"){this._showResultsLoading();const a=await this._apiFetch(`${this.baseUrl}/api/bold_definition?q=${encodeURIComponent(s)}&lang=${this.lang}&limit=80`);this._lastResults=a||[],this._lastQuery=s,this._lastType="pali-def",this._renderDictResults(this.bookFilter.filterResults(this._lastResults),s)}else if(n.id==="ai"){const a=new URLSearchParams({q:s,mode:"ai"});this._appendFilterParams(a),window.location.href=`${this.baseUrl}/${this.lang}/search?${a}`}}_appendFilterParams(t){const{pitakas:s,layers:n}=this.bookFilter.getFilterParams();s.length&&t.set("pitakas",s.join(",")),n.length&&t.set("layers",n.join(","))}_showResultsLoading(){this.onShowResults(),this.resultsPanel.innerHTML='<div class="hd-loading">Searching…</div>'}_renderHeadingResults(t,s){if(this.onShowResults(),!t.length){this.resultsPanel.innerHTML='<div class="hd-empty">No results found.</div>';return}const n=i=>i.replace(new RegExp(`(${tt(s)})`,"gi"),"<mark>$1</mark>");this.resultsPanel.innerHTML=G(t).map(i=>{const a=i.slug||"",o=`${this.baseUrl}/${this.lang}/book/${i.book_id}/${a}#${i.para_id}`;return`
      <a href="${o}"
         class="search-result-item"
         data-url="${o}">
        <div class="search-result-book">${i.book_name||i.book_id}</div>
        <div class="search-result-heading pali-text">${n(i.title||"")}</div>
        <div class="search-result-meta">Paragraph ${i.para_id}</div>
      </a>
    `}).join(""),this.resultsPanel.querySelectorAll(".search-result-item").forEach(i=>{i.addEventListener("click",a=>{a.preventDefault(),this._navigateToResult(i.dataset.url)})}),this._notifyRendered()}_renderDictResults(t,s){if(this.onShowResults(),!t.length){this.resultsPanel.innerHTML='<div class="hd-empty">No definitions found.</div>';return}const n=c=>c.replace(new RegExp(`(${tt(s)})`,"gi"),"<mark>$1</mark>"),i=new Map;for(const c of G(t))i.has(c.book_id)||i.set(c.book_id,{book_id:c.book_id,book_name:c.book_name||c.book_id,items:[]}),i.get(c.book_id).items.push(c);const a=i.size,o=t.length;let l=`<div class="dict-results-summary">${o} result${o!==1?"s":""} in ${a} book${a!==1?"s":""}</div>`,r=0;for(const[,c]of i){const u=`dict-group-${r++}`,b=r===1;l+=`
        <div class="dict-book-group ${b?"expanded":""}" id="${u}">
          <button class="dict-book-header" data-group="${u}" aria-expanded="${b}">
            <span class="dict-book-caret">▶</span>
            <span class="dict-book-name pali-text">${c.book_name}</span>
            <span class="dict-book-count">${c.items.length}</span>
          </button>
          <div class="dict-book-body">
            ${c.items.map(f=>{const m=f.slug||"",h=`${this.baseUrl}/${this.lang}/book/${f.book_id}/${m}#${f.para_id}-${f.line_id}`;return`
              <a href="${h}"
                 class="search-result-item dict-entry"
                 data-url="${h}">
                <div class="search-result-heading pali-text">${n(f.title||"")}</div>
                ${f.definition_pali?`<div class="search-result-meta pali pali-text">${f.definition_pali}</div>`:""}
                ${f.definition_en?`<div class="search-result-meta translation">${f.definition_en}</div>`:""}
              </a>
            `}).join("")}
          </div>
        </div>`}this.resultsPanel.innerHTML=l,this.resultsPanel.querySelectorAll(".dict-book-header").forEach(c=>{c.addEventListener("click",()=>{const u=this.resultsPanel.querySelector(`#${CSS.escape(c.dataset.group)}`);if(!u)return;const b=u.classList.contains("expanded");u.classList.toggle("expanded",!b),c.setAttribute("aria-expanded",String(!b))})})}async _executeFtsSearch(t,s=null){var c,u;const n=++this._ftsReqId;this._ftsLoading=!0,s!==null&&(this._ftsPage=s);const i=new URLSearchParams({q:t,page:this._ftsPage,limit:30,lang:this.lang}),{pitakas:a,layers:o}=this.bookFilter.getFilterParams();a.length&&i.set("pitakas",a.join(",")),o.length&&i.set("layers",o.join(",")),this._showResultsLoading();const l=await this._apiFetch(`${this.baseUrl}/api/fts_search?${i}`);if(n!==this._ftsReqId)return;if(this._ftsLoading=!1,!l){this.resultsPanel.innerHTML='<div class="hd-empty">Search failed. Please try again.</div>';return}this._ftsData=l,this._ftsWords=l.words||[],this._ftsExpandedBookId=null,this._lastQuery=t,this._lastType="fulltext",this._renderFtsResults(l,t);const r=qt();!((c=l.results)!=null&&c.length)&&((u=l.books)!=null&&u.some(b=>b.book_id===r))&&await this._expandFtsBook(r)}_renderFtsResults(t,s){this.onShowResults();const n=G(t.books||[]),i=G(t.results||[]),a=t.total||0,o=t.page||1,l=t.pages||1;if(!a){this.resultsPanel.innerHTML='<div class="hd-empty">No results found.</div>';return}i.length?this._renderFtsFullResults(i,a,o,l,s):this._renderFtsBookSummary(n,a,s)}_bookLabel(t,s){const n=qt();if(!n||s>1)return"";const i=t[0].book_id===n,{pitakas:a,layers:o}=this.bookFilter.getFilterParams(),l=a.length||o.length,r=i?["This book","Other books"][s]:s===0&&!l?"Not in this book. Other books":"";return r&&`<div class="fts-here-label">${r}</div>`}_renderFtsBookSummary(t,s,n){const i=this._getLayoutMode();let a=`<div class="dict-results-summary1">${s.toLocaleString()} results in ${t.length} book${t.length!==1?"s":""}</div>`;a+='<div class="fts-book-list">';for(const[o,l]of t.entries())a+=`${this._bookLabel(t,o)}
        <div class="fts-book-card-wrap">
          <button class="fts-book-card" data-book-id="${l.book_id}" data-book-name="${this._escapeAttr(l.book_name)}">
            <span class="fts-book-name pali-text">${l.book_name}</span>
            <span class="fts-book-count-badge">${l.count.toLocaleString()}</span>
          </button>
          <div class="fts-book-results ${i}" data-book-id="${l.book_id}"></div>
        </div>`;a+="</div>",this.resultsPanel.innerHTML=a,this.resultsPanel.querySelectorAll(".fts-book-card").forEach(o=>{o.addEventListener("click",async()=>{const l=o.dataset.bookId,r=o.dataset.bookName,c=o.closest(".fts-book-card-wrap"),u=c==null?void 0:c.querySelector(".fts-book-results");if(!(!l||!u)){if(l==="undefined"||l==="null"){u.innerHTML="",u.classList.remove("expanded");return}if(this._ftsExpandedBookId===l){o.classList.remove("active"),u.innerHTML="",u.classList.remove("expanded"),this._ftsExpandedBookId=null,this._ftsData=null;return}if(this._ftsExpandedBookId){const b=this.resultsPanel.querySelector(`.fts-book-card[data-book-id="${this._ftsExpandedBookId}"]`),f=b==null?void 0:b.closest(".fts-book-card-wrap");if(b&&b.classList.remove("active"),f){const m=f.querySelector(".fts-book-results");m&&(m.innerHTML="",m.classList.remove("expanded"))}}o.classList.add("active"),u.innerHTML='<div class="hd-loading">Loading…</div>',u.classList.add("expanded"),this._ftsExpandedBookId=l,this._ftsPage=1,this._ftsData=null,await this._loadBookResults(l,r,u),u.scrollIntoView({behavior:"smooth",block:"nearest"})}})}),this._notifyRendered()}async _expandFtsBook(t,s=1){var o;const n=(o=this.resultsPanel)==null?void 0:o.querySelector(`.fts-book-card[data-book-id="${t}"]`);if(!n)return;const i=n.closest(".fts-book-card-wrap"),a=i==null?void 0:i.querySelector(".fts-book-results");a&&(this.resultsPanel.querySelectorAll(".fts-book-card.active").forEach(l=>l.classList.remove("active")),this.resultsPanel.querySelectorAll(".fts-book-results.expanded").forEach(l=>{l!==a&&(l.innerHTML="",l.classList.remove("expanded"))}),n.classList.add("active"),a.innerHTML='<div class="hd-loading">Loading…</div>',a.classList.add("expanded"),this._ftsExpandedBookId=t,this._ftsPage=s,await this._loadBookResults(t,n.dataset.bookName||t,a,s))}_highlightSelected(t){if(!t||!this.resultsPanel)return;const s=this.resultsPanel.querySelector(`[data-url="${CSS.escape(t)}"]`)||[...this.resultsPanel.querySelectorAll("[data-url]")].find(n=>{var i;return n.dataset.url===t||((i=n.dataset.url)==null?void 0:i.endsWith(t.replace(/^https?:\/\/[^/]+/,"")))});s&&(this.resultsPanel.querySelectorAll(".last-clicked").forEach(n=>n.classList.remove("last-clicked")),s.classList.add("last-clicked"),s.scrollIntoView({behavior:"smooth",block:"center"}))}async _loadBookResults(t,s,n,i=1){var c;if(!t||t==="undefined"||t==="null"){console.warn("[FTS] _loadBookResults called with invalid book_id:",t);return}if(!n)return;this._ftsPage=i;const a=new URLSearchParams({q:this._lastQuery,book_id:t,page:i,limit:30,lang:this.lang}),{pitakas:o,layers:l}=this.bookFilter.getFilterParams();o.length&&a.set("pitakas",o.join(",")),l.length&&a.set("layers",l.join(","));const r=await this._apiFetch(`${this.baseUrl}/api/fts_search?${a}`);if(!r||!((c=r.results)!=null&&c.length)){n.innerHTML='<div class="hd-empty">No results found for this book.</div>';return}this._ftsData=r,this._renderPerBookView(r,s||t,n)}_renderPerBookView(t,s,n){var u,b;if(!n)return;const i=t.results||[],a=t.total||0,o=t.page||1,l=t.pages||1,r=this._getLayoutMode();let c=`
      <div class="fts-results-header">
        <span class="fts-results-name pali-text">${this._escapeHtml(s)}</span>
        <span class="fts-results-count">${a} result${a!==1?"s":""}</span>
      </div>`;for(const f of i)c+=`
        <div class="dict-book-group expanded">
          <div class="dict-book-body" style="display:block">
            ${f.items.map(m=>{const h=m.slug||"",d=`${this.baseUrl}/${this.lang}/book/${m.book_id}/${h}#${m.para_id}`,p=m.lines||[];let g="";for(const y of p){if(!y.matched)continue;g+=`
                  <div class="fts-line-row fts-line-matched${r==="sidebyside"?" side-by-side":""}">
                    <div class="fts-line-pali pali-text">${y.pali||""}</div>
                    ${y.translation?`<div class="fts-line-trans">${y.translation}</div>`:""}
                  </div>`}return`
                <a href="${d}" class="search-result-item dict-entry fts-entry" data-url="${d}">
                  <div class="fts-para-meta">Paragraph ${m.para_id}</div>
                  ${g}
                </a>`}).join("")}
          </div>
        </div>`;l>1&&(c+=`
        <div class="fts-pagination">
          <button class="fts-page-btn fts-prev" ${o<=1?"disabled":""}>← Prev</button>
          <span class="fts-page-info">Page ${o} / ${l}</span>
          <button class="fts-page-btn fts-next" ${o>=l?"disabled":""}>Next →</button>
        </div>`),n.innerHTML=c,n.querySelectorAll(".fts-entry").forEach(f=>{f.addEventListener("click",m=>{m.preventDefault(),this._navigateToResult(f.dataset.url)})}),(u=n.querySelector(".fts-prev"))==null||u.addEventListener("click",()=>{this._handleFtsPage(this._ftsPage-1)}),(b=n.querySelector(".fts-next"))==null||b.addEventListener("click",()=>{this._handleFtsPage(this._ftsPage+1)}),this._notifyRendered()}_renderFtsFullResults(t,s,n,i,a){var r,c,u,b,f;let o=`<div class="dict-results-summary1">${s.toLocaleString()} result${s!==1?"s":""}`;t.length>1&&((c=(r=this._ftsData)==null?void 0:r.books)==null?void 0:c.length)>1&&(o+=' &mdash; <button class="fts-back-btn" id="fts-back-summary">← Back to all books</button>'),o+="</div>";let l=0;for(const m of t){const h=`fts-group-${l++}`,d=l===1;o+=`${this._bookLabel(t,l-1)}
        <div class="dict-book-group ${d?"expanded":""}" id="${h}">
          <button class="dict-book-header" data-group="${h}" aria-expanded="${d}">
            <span class="dict-book-caret">▶</span>
            <span class="dict-book-name pali-text">${m.book_name}</span>
            <span class="dict-book-count">${m.items.length}</span>
          </button>
          <div class="dict-book-body">
            ${m.items.map(p=>{const g=p.slug||"",y=`${this.baseUrl}/${this.lang}/book/${p.book_id}/${g}#${p.para_id}`,q=p.lines||[];let F="";for(const O of q)O.matched&&(F+=`
                  <div class="fts-line-row fts-line-matched">
                    <div class="fts-line-pali pali-text">${O.pali||""}</div>
                    ${O.translation?`<div class="fts-line-trans">${O.translation}</div>`:""}
                  </div>`);return`
                <a href="${y}" class="search-result-item dict-entry fts-entry" data-url="${y}">
                  <div class="fts-para-meta">Paragraph ${p.para_id}</div>
                  ${F}
                </a>`}).join("")}
          </div>
        </div>`}i>1&&(o+=`
        <div class="fts-pagination">
          <button class="fts-page-btn" id="fts-prev" ${n<=1?"disabled":""}>← Prev</button>
          <span class="fts-page-info">Page ${n} / ${i}</span>
          <button class="fts-page-btn" id="fts-next" ${n>=i?"disabled":""}>Next →</button>
        </div>`),this.resultsPanel.innerHTML=o,this.resultsPanel.querySelectorAll(".dict-book-header").forEach(m=>{m.addEventListener("click",()=>{const h=this.resultsPanel.querySelector(`#${CSS.escape(m.dataset.group)}`);if(!h)return;const d=h.classList.contains("expanded");h.classList.toggle("expanded",!d),m.setAttribute("aria-expanded",String(!d))})}),this.resultsPanel.querySelectorAll(".fts-entry").forEach(m=>{m.addEventListener("click",h=>{h.preventDefault(),this._navigateToResult(m.dataset.url)})}),(u=this.resultsPanel.querySelector("#fts-prev"))==null||u.addEventListener("click",()=>{this._handleFtsPage(this._ftsPage-1)}),(b=this.resultsPanel.querySelector("#fts-next"))==null||b.addEventListener("click",()=>{this._handleFtsPage(this._ftsPage+1)}),(f=this.resultsPanel.querySelector("#fts-back-summary"))==null||f.addEventListener("click",()=>{this._renderFtsBookSummary(G(this._ftsData.books),this._ftsData.total,this._lastQuery)}),this._notifyRendered()}async _handleFtsPage(t){var r,c;const s=this._ftsExpandedBookId;if(!s)return;const n=this.resultsPanel.querySelector(".fts-book-results.expanded");if(!n)return;n.innerHTML='<div class="hd-loading">Loading…</div>';const i=new URLSearchParams({q:this._lastQuery,book_id:s,page:t,limit:30,lang:this.lang}),{pitakas:a,layers:o}=this.bookFilter.getFilterParams();a.length&&i.set("pitakas",a.join(",")),o.length&&i.set("layers",o.join(","));const l=await this._apiFetch(`${this.baseUrl}/api/fts_search?${i}`);if(l&&((r=l.results)!=null&&r.length)){this._ftsData=l,this._ftsPage=t;const u=(c=n.closest(".fts-book-card-wrap"))==null?void 0:c.querySelector(".fts-book-card"),b=(u==null?void 0:u.dataset.bookName)||s;this._renderPerBookView(l,b,n)}}_notifyRendered(){this.onRenderResults&&this.onRenderResults()}_toRoman(t){if(!t)return t;try{const s=W.convertFromMixed(t);return W.convert(s,j.RO).trim()||t}catch{return t}}_navigateToResult(t){this._lastSelectedUrl=t;try{const s=localStorage.getItem("epitaka_settings_v3"),n=s?JSON.parse(s):{};n.paliScript||localStorage.setItem("epitaka_settings_v3",JSON.stringify({...n,paliScript:this.defaultPaliScript}))}catch{}this.onResultSelect(t)}async _apiFetch(t){try{return await(await fetch(t)).json()}catch{return null}}_getLayoutMode(){try{return JSON.parse(localStorage.getItem("epitaka_settings_v3")||"{}").layout==="sidebyside"?"sidebyside":"stacked"}catch{return"stacked"}}_escapeHtml(t){return t?t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}_escapeAttr(t){return t?t.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"):""}}function tt(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function gs(e){return String(e??"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/'/g,"&#39;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}const Lt="epitaka_sidebar_state";function fs(e){try{sessionStorage.setItem(Lt,JSON.stringify(e))}catch{}}function xt(){try{const e=sessionStorage.getItem(Lt);return e?JSON.parse(e):null}catch{return null}}function It(){try{sessionStorage.removeItem(Lt)}catch{}}const Tt="epitaka_sidebar_pin";function ye(e){try{localStorage.setItem(Tt,JSON.stringify(e))}catch{}}function ve(){try{const e=localStorage.getItem(Tt);return e?JSON.parse(e):null}catch{return null}}function ms(){try{localStorage.removeItem(Tt)}catch{}}const{baseUrl:D="",lang:J="en"}=window.BOOK_CONFIG||{},ys=["Vinaya","Suttanta","Sutta","Abhidhamma"],ke=["library","search","toc","outline","dict"],_e={library:"Library",search:"Search",toc:"Table of Contents",outline:"Outline",dict:"Dictionary"},Ot={library:k("library",20),search:k("search",20),toc:k("list",20),outline:k("outline",20),dict:k("dict",20)},vs=[{panel:"library",label:"Library",key:"l"},{panel:"search",label:"Search"},{panel:"toc",label:"Table of contents",key:"c"},{panel:"outline",label:"Outline",key:"o"},{panel:"dict",label:"Dictionary",key:"d"}],ut=["toc","outline"];var te,ee;const Se=((ee=(te=xt())==null?void 0:te.search)==null?void 0:ee.typeId)||P[0].id,N={searchRow:"sb-search-row",searchInputWrap:"sb-search-input-wrap",typeBtn:"sb-search-type-btn",typeMenu:"sb-search-type-menu",searchInput:"sb-search-input",suggestions:"sb-search-suggestions",goBtn:"sb-search-go",resultsPanel:"sb-results-panel",filterWrap:"sb-filter-wrap"};let U,L,z,we,$e,w,et=null,E="",at="library";function Zs({bookId:e=""}={}){return U||(E=e,ks(),We(),yt(),$s(),Es(),Ls(),xs(),Fs(),Is(),Ts(),se({openPanel:T,lookup:t=>{T("dict"),Ge(t)}}),qe("Panels",[{keys:["l"],label:"Library",run:()=>mt("library")},{keys:["d"],label:"Dictionary",run:()=>mt("dict")}]),_s()),Ut}function mt(e){at===e&&L.classList.contains("open")?I():T(e)}const Ut={openPanel:T,toggle:mt,close:I,isOpen:()=>L.classList.contains("open")};function ks(){U=document.createElement("div"),U.id="sb-root",U.innerHTML=`
    <nav id="sb-activity" aria-label="Sidebar">
      ${vs.filter(e=>E||!ut.includes(e.panel)).map(e=>`
        <button type="button" class="sb-activity-btn" data-panel="${e.panel}"
                aria-label="${e.label}" title="${e.label}${e.key&&(E||!ut.includes(e.panel))?` (${e.key})`:""}">${Ot[e.panel]}</button>
      `).join("")}
    </nav>

    <div id="sb-drawer" role="complementary" aria-labelledby="sb-panel-title">
      <div id="sb-drawer-header">
        <span id="sb-panel-title">Library</span>
        <div class="sb-header-actions">
          <button type="button" id="sb-size-btn" aria-expanded="false" aria-controls="sb-size"
                  aria-label="Sidebar text size" title="Text size"><span>A</span>A</button>
          <button type="button" id="sb-pin" aria-label="Pin sidebar open"
                  title="Keep sidebar open" aria-pressed="false">${k("pin",16)}</button>
          <button type="button" id="sb-close" aria-label="Close sidebar">${k("close",16)}</button>
        </div>
      </div>

      <div id="sb-size" role="dialog" aria-label="Sidebar text size" hidden>
        <div class="sb-size-head"><span>Text size</span><output></output></div>
        <div class="sb-size-row">
          <button type="button" data-step="-10" aria-label="Smaller text">A</button>
          <input type="range" min="80" max="180" step="10" aria-label="Text size in percent">
          <button type="button" data-step="10" aria-label="Larger text">A</button>
        </div>
        <button type="button" class="sb-size-reset">Reset</button>
      </div>

      <div id="sb-tabs" role="tablist" aria-label="Sidebar panels">
        ${ke.filter(e=>E||!ut.includes(e)).map(e=>`
          <button type="button" class="sb-tab" data-panel="${e}"
                  role="tab" aria-selected="false"
                  title="${_e[e]}">${Ot[e]}</button>
        `).join("")}
      </div>

      <div id="sb-panel-library" class="sb-panel" role="tabpanel">
        <div id="sb-lib-header">
          <input id="sb-library-filter" type="search" placeholder="Filter books…"
                 autocomplete="off" aria-label="Filter books">
          <div id="sb-lib-tabs" role="tablist" aria-label="Library categories"></div>
        </div>
        <div id="sb-lib-panels"></div>
      </div>

      <div id="sb-panel-search" class="sb-panel" role="tabpanel">
        <div class="sb-search-wrap">
          ${hs(N,Se)}
          <div id="sb-filter-wrap"></div>
        </div>
        <div id="sb-results-panel"></div>
      </div>

      <div id="sb-panel-toc" class="sb-panel" role="tabpanel">
        <div class="sb-toc-head">
          <a id="sb-toc-outline" class="sb-outline-link"
             href="${D}/en/book/${E}/outline">${k("outline",16)} Outline of this book</a>
          <input id="toc-search" type="search" placeholder="Filter headings…"
                 autocomplete="off" aria-label="Filter table of contents">
        </div>
        <ul id="toc-list" role="list"></ul>
      </div>

      <div id="sb-panel-outline" class="sb-panel" role="tabpanel">
        <div class="sb-outline-wrap">
          <a id="sb-outline-full" class="sb-outline-full" style="display:none">Full outline →</a>
          <div id="sb-outline-loading" class="sb-outline-loading">Loading outline…</div>
          <div id="sb-outline-tree" class="sb-outline-tree"></div>
        </div>
      </div>

      <div id="sb-panel-dict" class="sb-panel" role="tabpanel">
        <div class="sb-dict-wrap">
          <div class="sb-dict-header">
            <div class="dx-bar">
              <button type="button" id="dict-back" class="dx-btn dx-flip" disabled
                      aria-label="Back to the last word" title="Back to the last word">${k("arrow",18)}</button>
              <button type="button" id="dict-forward" class="dx-btn" disabled
                      aria-label="Forward" title="Forward">${k("arrow",18)}</button>
              <div class="dx-field">
                ${k("search",16)}
                <input id="dict-word-input" type="text" autocomplete="off" spellcheck="false"
                       aria-label="Dictionary search word" placeholder="Look up a Pāli word">
              </div>
              <button type="button" id="dict-history-btn" class="dx-btn" aria-pressed="false"
                      aria-label="Word history" title="Word history">${k("clock",18)}</button>
            </div>
            <ul id="dict-suggestions" role="listbox" aria-label="Suggestions"></ul>
          </div>
          <div id="dict-results" class="sb-dict-results"></div>
          <nav id="dict-neighbors" class="dx-neighbors" aria-label="Neighbouring words" hidden></nav>
        </div>
      </div>

      <div id="sb-resize-handle" aria-label="Resize sidebar" title="Drag to resize"></div>
    </div>
  `,document.body.appendChild(U),z=document.createElement("div"),z.id="sb-backdrop",document.body.appendChild(z),L=document.getElementById("sb-drawer"),we=document.getElementById("sb-activity"),$e=document.getElementById("sb-panel-title"),w=document.getElementById("toc-toggle-btn")}async function _s(){var n,i;const e=await qs(),t=(e==null?void 0:e.hierarchy)||{};et=new bs({baseUrl:D,lang:J,hierarchy:t,ids:N,initialState:{searchTypeId:Se},onResultSelect:a=>{fs({panel:"search",search:et.getState()}),window.location.href=a},onShowResults:()=>Ss(),onShowBooks:()=>ws()}),et.bind(),Ps((e==null?void 0:e.menu)||{});const s=xt();(n=s==null?void 0:s.search)!=null&&n.query?(T("search"),et.restore(s.search)):V()&&T(((i=ve())==null?void 0:i.panel)||"library"),It()}function T(e){ke.includes(e)||(e="library"),at=e,V()&&ye({pinned:!0,panel:e}),document.querySelectorAll("#sb-root .sb-panel").forEach(t=>t.classList.toggle("active",t.id===`sb-panel-${e}`)),document.querySelectorAll("#sb-root .sb-activity-btn").forEach(t=>t.classList.toggle("active",t.dataset.panel===e)),document.querySelectorAll("#sb-root .sb-tab").forEach(t=>{const s=t.dataset.panel===e;t.classList.toggle("active",s),t.setAttribute("aria-selected",String(s))}),$e.textContent=_e[e],e==="outline"&&Ns(),e==="toc"&&Hs(),L.classList.add("open"),z.classList.add("show"),document.body.classList.add("sb-drawer-open"),w==null||w.setAttribute("aria-expanded","true"),requestAnimationFrame(()=>{if(window.innerWidth<768)return;const t=e==="search"?document.getElementById(N.searchInput):e==="toc"?document.getElementById("toc-search"):e==="dict"?document.getElementById("dict-word-input"):document.getElementById("sb-library-filter");t==null||t.focus({preventScroll:!0})})}function I(){var e;L.classList.remove("open"),z.classList.remove("show"),document.body.classList.remove("sb-drawer-open"),w==null||w.setAttribute("aria-expanded","false"),(e=document.activeElement)!=null&&e.closest("#sb-root")&&(w==null||w.focus())}function Ss(){var e,t;(e=document.getElementById(N.resultsPanel))==null||e.classList.add("active"),(t=document.getElementById(N.filterWrap))==null||t.classList.add("show")}function ws(){var e,t;(e=document.getElementById(N.resultsPanel))==null||e.classList.remove("active"),(t=document.getElementById(N.filterWrap))==null||t.classList.remove("show")}function $s(){w==null||w.addEventListener("click",e=>{var s;if(e.preventDefault(),e.stopPropagation(),L.classList.contains("open")){I();return}const t=xt();T((s=t==null?void 0:t.search)!=null&&s.query?"search":"library")})}function Es(){we.addEventListener("click",e=>{const t=e.target.closest(".sb-activity-btn");if(!t)return;const s=t.dataset.panel;s===at&&L.classList.contains("open")&&s!=="dict"&&!V()?I():T(s)}),document.getElementById("sb-tabs").addEventListener("click",e=>{const t=e.target.closest(".sb-tab");t&&T(t.dataset.panel)}),document.getElementById("sb-pin").addEventListener("click",e=>{e.stopPropagation(),V()?(ms(),yt(),I()):(ye({pinned:!0,panel:at}),yt())}),document.getElementById("sb-close").addEventListener("click",I),window.addEventListener("epitaka:jump",()=>{window.innerWidth<768&&I()})}function V(){var e;return!!((e=ve())!=null&&e.pinned)}function yt(){const e=document.getElementById("sb-pin"),t=V();e==null||e.classList.toggle("active",t),e==null||e.setAttribute("aria-pressed",String(t)),e==null||e.setAttribute("aria-label",t?"Unpin sidebar":"Pin sidebar open"),e==null||e.setAttribute("title",t?"Unpin sidebar":"Keep sidebar open"),document.body.classList.toggle("sb-pinned",t)}function Ls(){z.addEventListener("click",I),document.addEventListener("click",e=>{if(!V()&&L.classList.contains("open")){const t=e.target;!e.composedPath().includes(U)&&!t.closest("#toc-toggle-btn")&&!t.closest(":is(.para-group, .par-line) .pali-text")&&I()}})}function xs(){document.addEventListener("keydown",e=>{e.key==="Escape"&&L.classList.contains("open")&&I()})}const jt="epitaka_sidebar_width",zt=240,Wt=600;function Is(){const e=document.getElementById("sb-resize-handle");if(!e)return;try{const a=parseInt(localStorage.getItem(jt));a>=zt&&a<=Wt&&document.documentElement.style.setProperty("--sb-width",a+"px")}catch{}let t,s;e.addEventListener("mousedown",a=>{a.preventDefault(),t=a.clientX,s=L.offsetWidth,document.body.classList.add("sb-resizing"),document.addEventListener("mousemove",n),document.addEventListener("mouseup",i)});function n(a){const o=a.clientX-t,l=Math.min(Wt,Math.max(zt,s+o));document.documentElement.style.setProperty("--sb-width",l+"px")}function i(){document.body.classList.remove("sb-resizing"),document.removeEventListener("mousemove",n),document.removeEventListener("mouseup",i);try{const a=parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sb-width"));a&&localStorage.setItem(jt,String(a))}catch{}}}const Kt="epitaka_sidebar_text";function Ts(){const e=document.getElementById("sb-size-btn"),t=document.getElementById("sb-size"),s=t.querySelector("input");let n=100;function i(l){n=Math.min(+s.max,Math.max(+s.min,Number(l)||100)),s.value=n,t.querySelector("output").textContent=`${n}%`,t.querySelector('[data-step="-10"]').disabled=n<=+s.min,t.querySelector('[data-step="10"]').disabled=n>=+s.max,L.style.setProperty("--sb-scale",n/100)}function a(l){i(l),ot(localStorage,Kt,n)}function o(l){t.hidden=!l,e.setAttribute("aria-expanded",String(l)),l&&s.focus({preventScroll:!0})}i(vt(localStorage,Kt,100)),e.addEventListener("click",()=>o(t.hidden)),s.addEventListener("input",()=>a(s.value)),t.addEventListener("click",l=>{const r=l.target.closest("[data-step]");r?a(n+Number(r.dataset.step)):l.target.closest(".sb-size-reset")&&a(100)}),document.addEventListener("keydown",l=>{l.key!=="Escape"||t.hidden||(l.preventDefault(),l.stopPropagation(),o(!1),e.focus())},!0),document.addEventListener("pointerdown",l=>{!t.hidden&&!t.contains(l.target)&&!e.contains(l.target)&&o(!1)})}async function qs(){try{const e=await fetch(`${D}/api/menu?lang=${encodeURIComponent(J)}`);if(!e.ok)throw new Error(`HTTP ${e.status}`);return await e.json()}catch(e){return console.warn("[sidebar] failed to load menu",e),{menu:{},hierarchy:{}}}}function Ps(e){const t=document.getElementById("sb-lib-tabs"),s=document.getElementById("sb-lib-panels");if(!t||!s)return;t.innerHTML="",s.innerHTML="",As(e).forEach((i,a)=>{const o=document.createElement("button");o.type="button",o.className="lib-tab"+(a===0?" active":""),o.dataset.tab=String(a),o.setAttribute("role","tab"),o.setAttribute("aria-selected",a===0?"true":"false"),o.textContent=i.label,t.appendChild(o);const l=document.createElement("div");l.className="lib-tab-panel"+(a===0?" active":""),l.dataset.panel=String(a),l.setAttribute("role","tabpanel"),Cs(l,i.data),s.appendChild(l)}),t.addEventListener("click",i=>{const a=i.target.closest(".lib-tab");if(!a)return;const o=a.dataset.tab;t.querySelectorAll(".lib-tab").forEach(l=>{l.classList.toggle("active",l===a),l.setAttribute("aria-selected",l===a?"true":"false")}),s.querySelectorAll(".lib-tab-panel").forEach(l=>l.classList.toggle("active",l.dataset.panel===o))}),s.querySelectorAll(".book-nikaya-title").forEach(i=>{i.addEventListener("click",()=>{var a;i.classList.toggle("open"),(a=i.nextElementSibling)==null||a.classList.toggle("open")})}),Ms()}function As(e){const t=Object.keys(e),s=[];for(const i of["Mūla","Aṭṭhakathā","Ṭīkā"])t.includes(i)&&s.push({label:i,data:e[i]});const n=t.filter(i=>!["Mūla","Aṭṭhakathā","Ṭīkā"].includes(i));if(n.length){const i={};for(const a of n)Object.assign(i,e[a]||{});s.push({label:"Añña",data:i})}return s}function Cs(e,t){if(!t||typeof t!="object")return;const s=Object.keys(t).sort((n,i)=>{const a=o=>{const l=ys.findIndex(r=>o.includes(r));return l===-1?99:l};return a(n)-a(i)});for(const n of s){const i=document.createElement("div");i.className="lib-pitaka-group";const a=document.createElement("div");a.className="lib-pitaka-title pali-text",a.textContent=n,i.appendChild(a);const o=document.createElement("div");o.className="lib-pitaka-content",Rs(o,t[n]),i.appendChild(o),e.appendChild(i)}}function Rs(e,t){if(!(!t||typeof t!="object")){if(t[""]){const s=document.createElement("div");s.className="book-nikaya flat-group";const n=document.createElement("ol");n.className="book-nikaya-list open",Vt(n,t[""]),s.appendChild(n),e.appendChild(s)}for(const[s,n]of Pe(t)){if(s==="")continue;const i=document.createElement("div");i.className="book-nikaya";const a=document.createElement("div");a.className="book-nikaya-title pali-text",a.innerHTML=`${xe(s)} <span class="nikaya-chevron" aria-hidden="true">▶</span>`;const o=document.createElement("ol");o.className="book-nikaya-list",Vt(o,n),i.append(a,o),e.appendChild(i)}}}function Vt(e,t){Array.isArray(t)&&t.forEach(([s,n])=>{const i=document.createElement("li");i.appendChild(Bs([s,n])),e.appendChild(i)})}function Bs([e,t]){const s=document.createElement("a");return s.className="book-entry pali-text"+(e===E?" current":""),s.href=`${D}/${J}/book/${e}`,s.dataset.bookId=e,s.innerHTML=`<span class="book-name pali-text">${xe(t)}</span>`,s.addEventListener("click",()=>It()),s}function Ms(){const e=document.getElementById("sb-library-filter"),t=document.getElementById("sb-lib-panels");if(!e||!t)return;const s=[...t.querySelectorAll(".book-entry")],n=s.map(a=>it(a.textContent||"").toLowerCase()),i=s.map(a=>a.closest("li"));e.addEventListener("input",()=>{const a=it(e.value).toLowerCase();s.forEach((l,r)=>{const c=!a||n[r].includes(a);l.style.display=c?"":"none",i[r]&&(i[r].style.display=c?"":"none")}),t.querySelectorAll(".book-nikaya").forEach(l=>{var u;const r=[...l.querySelectorAll(".book-entry")].some(b=>b.style.display!=="none");if(l.style.display=!a||r?"":"none",!a||!r)return;const c=l.querySelector(".book-nikaya-list");c&&(c.classList.add("open"),(u=c.previousElementSibling)==null||u.classList.add("open"))}),t.querySelectorAll(".lib-pitaka-group").forEach(l=>{const r=[...l.querySelectorAll(".book-entry")].some(c=>c.style.display!=="none");l.style.display=!a||r?"":"none"});const o=document.getElementById("sb-lib-tabs");t.querySelectorAll(".lib-tab-panel").forEach((l,r)=>{const c=[...l.querySelectorAll(".book-entry")].some(b=>b.style.display!=="none");l.style.display=!a||c?"":"none";const u=o==null?void 0:o.querySelector(`.lib-tab[data-tab="${r}"]`);u&&u.classList.toggle("has-match",!!a&&c)}),t.querySelectorAll("li").forEach(l=>{const r=[...l.querySelectorAll(".book-entry")].some(c=>c.style.display!=="none");l.style.display=r?"":"none"})})}function Fs(){var s,n;const e=document.getElementById("toc-list"),t=document.getElementById("toc-search");if(!E){(s=document.getElementById("sb-toc-outline"))==null||s.remove();const i=document.createElement("li");i.className="sb-outline-empty",i.innerHTML='Open a book from the Library to browse its contents. <button type="button" id="sb-toc-open-lib" class="sb-outline-full" style="margin:0.4rem 0 0">Open Library</button>',e.appendChild(i),(n=i.querySelector("#sb-toc-open-lib"))==null||n.addEventListener("click",()=>T("library"));return}kt(t,{mode:"both",onConvert:i=>{t.value=i,t.dispatchEvent(new Event("input"))}}),t.addEventListener("input",Ee),e.addEventListener("click",i=>{const a=i.target.closest(".toc-item");a&&Gt(a)}),e.addEventListener("keydown",i=>{const a=i.target.closest(".toc-item");a&&(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),Gt(a))}),window.addEventListener("epitaka:section",Le)}let B=null,pt=!1;async function Hs(){const e=document.getElementById("toc-list");if(!(B||pt||!E)){pt=!0,e.innerHTML='<li class="sb-outline-loading">Loading contents…</li>';try{const t=await fetch(`${D}/api/book/${encodeURIComponent(E)}/toc?lang=${encodeURIComponent(J)}`);if(!t.ok)throw new Error(`HTTP ${t.status}`);const s=await t.json();let n="";for(const a of[...s].reverse())a[4]&&(n=a[3]),a.push(n||a[3]);const i=document.body.dataset.serverScript||"ro";e.innerHTML=s.map(([a,o,l,,,r])=>`
      <li><div class="toc-item" role="button" tabindex="0" data-para-id="${a}" data-level="${o}" data-slug="${v(r)}"><span class="toc-item-text pali-text" data-pali-script="${i}">${v(l)}</span></div></li>`).join(""),B=[...e.querySelectorAll(".toc-item")].map((a,o)=>({el:a,text:it(s[o][2]||"").toLowerCase()})),Ee(),Le()}catch{e.innerHTML='<li class="sb-outline-empty">The contents could not be loaded. Open the panel again to retry.</li>'}pt=!1}}function Ee(){const e=it(document.getElementById("toc-search").value).toLowerCase();B==null||B.forEach(({el:t,text:s})=>{t.closest("li").style.display=!e||s.includes(e)?"":"none"})}function Gt(e){window.innerWidth<768&&I(),It();const t=le(e.dataset.paraId);t?t.scrollIntoView({behavior:"instant",block:"start"}):window.location.href=`${D}/${J}/book/${encodeURIComponent(E)}/${encodeURIComponent(e.dataset.slug)}`}function Le(){B==null||B.forEach(({el:e})=>{const t=Number(e.dataset.paraId)===Oe();e.classList.toggle("active",t),t&&L.classList.contains("open")&&e.scrollIntoView({block:"nearest"})})}let ht=!1,bt=!1;function Ns(){var n;if(ht||bt)return;const e=document.getElementById("sb-outline-tree"),t=document.getElementById("sb-outline-loading"),s=document.getElementById("sb-outline-full");if(!(!e||!t)){if(!E){t.style.display="none",s&&(s.style.display="none"),e.innerHTML="";const i=document.createElement("div");i.className="sb-outline-empty",i.innerHTML='The outline shows every section of the open book with its study guide. <button type="button" id="sb-outline-open-lib" class="sb-outline-full" style="margin:0.5rem 0.7rem 0">Open Library</button>',e.appendChild(i),(n=i.querySelector("#sb-outline-open-lib"))==null||n.addEventListener("click",()=>T("library")),ht=!0;return}bt=!0,fetch(`${D}/api/outline/${encodeURIComponent(E)}`).then(i=>{if(!i.ok)throw new Error(`HTTP ${i.status}`);return i.json()}).then(i=>{t.style.display="none",i.outline_url&&s&&(s.href=i.outline_url,s.style.display=""),Ds(e,i.groups||[]),ht=!0}).catch(i=>{console.warn("[sidebar] outline failed",i),t.textContent="Outline unavailable."}).finally(()=>{bt=!1})}}function Ds(e,t){if(e.innerHTML="",!t.length){const s=document.createElement("div");s.className="sb-outline-empty",s.textContent="No sections found for this book.",e.appendChild(s);return}t.forEach((s,n)=>{const i=document.createElement("div");i.className="sb-outline-vagga";const a=(s.suttas||[]).reduce((c,u)=>c+(u.sections||[]).length,0),o=document.createElement("div");o.className="sb-outline-vagga-title open",o.setAttribute("role","button"),o.setAttribute("tabindex","0"),o.innerHTML='<span></span><span class="sb-caret">▾</span>',o.querySelector("span").textContent=`${s.title||""} (${a})`;const l=document.createElement("div");l.className="sb-outline-vagga-body open",(s.suttas||[]).forEach(c=>{if(c.title){const b=document.createElement("div");b.className="sb-outline-sutta-title",b.textContent=c.title,l.appendChild(b)}const u=document.createElement("ul");u.className="sb-outline-list",(c.sections||[]).forEach(b=>{const f=document.createElement("li");f.className="sb-outline-item";const m=document.createElement("a");if(m.className="sb-outline-item-link",m.textContent=b.title||"Section",m.href=b.book_url||"#",b.book_url&&(m.target="_blank",m.rel="noopener noreferrer"),f.appendChild(m),b.study_url){const h=document.createElement("a");h.className="sb-outline-study",h.href=b.study_url,h.target="_blank",h.rel="noopener noreferrer",h.title=b.study_title||"Study guide",h.setAttribute("aria-label","Study guide"),h.innerHTML=k("book",16),f.appendChild(h)}u.appendChild(f)}),l.appendChild(u)});const r=()=>{o.classList.toggle("open"),l.classList.toggle("open")};o.addEventListener("click",r),o.addEventListener("keydown",c=>{(c.key==="Enter"||c.key===" ")&&(c.preventDefault(),r())}),i.append(o,l),e.appendChild(i)})}function xe(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const Os=[["light","Light"],["sepia","Sepia"],["dark","Dark"],["system","Auto"]],gt={paliColor:["#000000","#5b2d0e","#8b1e1e","#14532d","#1e3a8a"],transColor:["#1e3a5f","#2d2420","#6b3f1d","#14532d","#5b21b6"]},Qt={"#000000":"Black","#5b2d0e":"Brown","#8b1e1e":"Red","#14532d":"Green","#1e3a8a":"Blue","#1e3a5f":"Navy","#2d2420":"Dark grey","#6b3f1d":"Brown","#5b21b6":"Purple"},Yt=14,Xt=32;function ti({openFull:e,onApply:t}){const{lang:s}=Ae(),n=document.querySelector(".topbar-more__toggle");let i=null;const a=(h,d,p="")=>`
    <div class="qs-seg ${p}">${d.map(([g,y,q=""])=>`
      <label ${q}><input type="radio" name="${h}" value="${g}"><span>${y}</span></label>`).join("")}</div>`,o=(h,d)=>`
    <div class="qs-row" role="radiogroup" aria-label="${d} colour"><span class="qs-name">${d}</span>
      <div class="qs-swatches">${gt[h].map(p=>`
        <label title="${Qt[p]}"><input type="radio" name="qs-${h}" value="${p}" aria-label="${Qt[p]}"><span></span></label>`).join("")}
        <label class="qs-custom" title="Other colour"><input type="color" data-custom="${h}" aria-label="Other ${d} colour"><span>+</span></label>
      </div></div>`;function l(){const h=[...document.querySelectorAll(".lang-dropdown__item")];i=document.createElement("div"),i.className="qs",i.id="quick-settings",i.tabIndex=-1,i.setAttribute("role","dialog"),i.setAttribute("aria-label","Reading settings"),i.innerHTML=`
      <div class="qs-head"><span>Reading settings</span>
        <button type="button" class="qs-close" aria-label="Close">${k("close",16)}</button></div>
      <div class="qs-body">
        <div class="qs-size">
          <button type="button" data-step="-1" aria-label="Smaller text">A</button>
          <input type="range" min="${Yt}" max="${Xt}" step="1" name="qs-size" aria-label="Text size">
          <button type="button" data-step="1" aria-label="Larger text">A</button>
          <output></output>
        </div>
        <fieldset><legend>Font</legend>
          ${a("qs-font",Object.entries(Re).map(([d,p])=>[d,p,`data-font="${d}"`]),"qs-fonts")}
        </fieldset>
        <fieldset><legend>Theme</legend>
          ${a("qs-theme",Os.map(([d,p])=>[d,p,`data-swatch="${d}"`]),"qs-themes")}
        </fieldset>
        <fieldset><legend>Text colour</legend>
          ${o("paliColor","Pāli")}${o("transColor","Translation")}
        </fieldset>
        <fieldset><legend>Show</legend>
          ${a("qs-show",[["both","Both"],["pali","Pāli"],["translation","Translation"]])}
          ${a("qs-layout",[["stacked","Stacked"],["sidebyside","Side by side"]])}
        </fieldset>
        ${h.length?`<label class="qs-row"><span class="qs-name">Translation language</span>
          <select name="qs-lang">${h.map((d,p)=>{var g;return`<option value="${p}" ${d.classList.contains("selected")?"selected":""}>${v(((g=d.querySelector(".lang-native"))==null?void 0:g.textContent)||d.textContent.trim())}</option>`}).join("")}</select></label>`:""}
        <button type="button" class="qs-keys" data-open-shortcuts>${k("keyboard")} Keyboard shortcuts <kbd>?</kbd></button>
      </div>
      <div class="qs-foot">
        <button type="button" class="qs-reset">Reset</button>
        <button type="button" class="qs-more">More settings ${k("right",16)}</button>
      </div>`,document.body.appendChild(i),i.addEventListener("input",d=>{const{name:p,value:g,dataset:y}=d.target;p==="qs-size"?r({fontSize:+g}):p==="qs-font"?r({readerFont:g}):p==="qs-theme"?(Pt(g),r({})):p==="qs-paliColor"?r({paliColor:g}):p==="qs-transColor"?r({transColor:g}):y.custom?r({[y.custom]:g}):p==="qs-show"?r({pali:g!=="translation",translation:g!=="pali"},!0):p==="qs-layout"?r({layout:g},!0):p==="qs-lang"&&h[g].click()}),i.addEventListener("click",d=>{const p=d.target.closest("[data-step]");if(p){const g=(parseInt(Q(s).fontSize,10)||22)+Number(p.dataset.step);r({fontSize:Math.min(Xt,Math.max(Yt,g))})}else if(d.target.closest(".qs-close"))f();else if(d.target.closest(".qs-keys"))f();else if(d.target.closest(".qs-more"))f(),e();else if(d.target.closest(".qs-reset")){const{fontSize:g,readerFont:y,paliColor:q,transColor:F,pali:O,translation:Ie,layout:Te}=Be();Pt("system"),r({fontSize:g,readerFont:y,paliColor:q,transColor:F,pali:O,translation:Ie,layout:Te},!0)}})}function r(h,d=!1){const p={...Q(s),...h};Me(p),Fe(p),d&&(t==null||t()),c()}function c(){if(!i)return;const h=Q(s),d=(p,g)=>i.querySelectorAll(`[name="${p}"]`).forEach(y=>{y.checked=y.value===g});i.querySelector('[name="qs-size"]').value=h.fontSize,i.querySelector("output").textContent=h.fontSize,d("qs-font",h.readerFont),d("qs-theme",He()),d("qs-show",h.pali&&h.translation?"both":h.translation?"translation":"pali"),d("qs-layout",h.layout),i.querySelectorAll('[name="qs-layout"]').forEach(p=>{p.disabled=!(h.pali&&h.translation)});for(const p of Object.keys(gt)){const g=String(h[p]).toLowerCase();d(`qs-${p}`,g),i.querySelectorAll(`[name="qs-${p}"]`).forEach(F=>{F.nextElementSibling.style.background=At(p,F.value)});const y=i.querySelector(`[data-custom="${p}"]`),q=!gt[p].includes(g);y.value=g,y.parentElement.classList.toggle("on",q),y.nextElementSibling.style.background=q?At(p,g):""}}const u=()=>!!(i!=null&&i.classList.contains("open"));function b(){i||l(),c(),i.classList.add("open"),i.focus({preventScroll:!0})}function f({refocus:h=!1}={}){i==null||i.classList.remove("open"),h&&(n==null||n.focus())}document.addEventListener("click",h=>{u()&&!i.contains(h.target)&&f()}),document.addEventListener("keydown",h=>{h.key!=="Escape"||!u()||document.querySelector(".pal-overlay.show, .kb-overlay.show")||(h.stopPropagation(),f({refocus:!0}))},!0),window.addEventListener("epitaka:settings",()=>{u()&&c()});const m=()=>u()?f():b();return se({openSettings:b}),{open:b,close:f,toggle:m}}function ei(){const e=document.querySelector(".lang-dropdown__toggle"),t=document.querySelector(".lang-dropdown__menu");if(!e||!t)return()=>{};const s=t.querySelector(".lang-dropdown__filter"),n=t.querySelector(".lang-dropdown__empty"),i=[...t.querySelectorAll(".lang-dropdown__list > li")],a=()=>{const l=s.value.trim().toLowerCase();let r=0;for(const c of i){const u=!l||(c.dataset.search||c.textContent).toLowerCase().includes(l);c.hidden=!u,u&&r++}n&&(n.hidden=r!==0)},o=()=>{e.setAttribute("aria-expanded","false"),t.classList.remove("open")};return s==null||s.addEventListener("input",a),t.addEventListener("click",l=>l.stopPropagation()),e.addEventListener("click",l=>{var c;l.stopPropagation();const r=!t.classList.contains("open");e.setAttribute("aria-expanded",String(r)),t.classList.toggle("open",r),r&&(s&&(s.value="",a()),(c=t.querySelector(".lang-dropdown__item.selected"))==null||c.scrollIntoView({block:"nearest"}),s==null||s.focus({preventScroll:!0}))}),document.addEventListener("click",o),document.addEventListener("keydown",l=>{l.key==="Escape"&&o()}),o}function si(){const e=[...document.querySelectorAll(".ref-dropdown__toggle")],t=(s,n)=>{var i;s.setAttribute("aria-expanded",String(n)),(i=s.nextElementSibling)==null||i.classList.toggle("open",n)};for(const s of e)s.addEventListener("click",n=>{n.stopPropagation(),t(s,s.getAttribute("aria-expanded")!=="true")});document.addEventListener("click",()=>e.forEach(s=>t(s,!1)))}export{Dt as L,Nt as P,Qs as a,Gs as b,Oe as c,Xs as d,ze as e,Ks as f,Ws as g,zs as h,Vs as i,Zs as j,ti as k,ei as l,si as m,Ue as n,Ys as o,je as p,Js as r,le as s};
