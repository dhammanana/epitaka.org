import{e as y,i as k,r as _e,d as we,w as oe,o as Y,j as Pe,s as at,a as Nt,k as ie,c as Dt,n as Ut}from"./palette-CpoRjtaB.chunk.js";import{s as me,l as L,i as ot,S as z,T as K,R as jt,f as Ce,a as zt,j as Wt,k as Re}from"./settings-U9dsO7Tg.chunk.js";const{baseUrl:Kt="",nissayaLabel:de=""}=window.BOOK_CONFIG||window.INDEX_CONFIG||{};document.getElementById("settings-modal")||document.body.insertAdjacentHTML("beforeend",`<div id="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title">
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
            ${de?`<label class="lang-chip-toggle" title="Show ${y(de)} translation">
              <input type="checkbox" id="cb-nissaya" name="nissaya"> ${y(de)}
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
          <button type="button" class="btn-credits" data-open-dictionary-settings>Choose and order dictionaries</button>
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
      <a href="${Kt}/about" class="about-credit-btn">
        About the Translation
      </a>
    </div>

    <button type="button" class="credits-close" id="close-credits-btn">Close</button>
  </div>
</div>`);const lt=document.getElementById("settings-modal"),Se=document.getElementById("credits-modal"),$e=t=>t.classList.remove("show");document.getElementById("range-font-size").addEventListener("input",t=>{document.getElementById("font-size-label").textContent=`${t.target.value}px`});for(const t of["settings-cancel","settings-cancel-2"])document.getElementById(t).addEventListener("click",()=>$e(lt));document.getElementById("open-credits-btn").addEventListener("click",()=>Se.classList.add("show"));document.getElementById("close-credits-btn").addEventListener("click",()=>$e(Se));for(const t of[lt,Se])t.addEventListener("click",e=>{e.target===t&&$e(t)});const{baseUrl:Vt="",lang:Gt=""}=window.BOOK_CONFIG||window.INDEX_CONFIG||{},Yt=[["one","One at a time"],["all","All open"],["none","All closed"]];let ue=null;function rt(){return ue||(ue=fetch(`${Vt}/api/dictionaries?lang=${encodeURIComponent(Gt)}`).then(t=>t.ok?t.json():Promise.reject(new Error(`HTTP ${t.status}`))).catch(t=>{throw ue=null,t})),ue}function Be(t,e,s){const i=n=>{const a=e.indexOf(s(n));return a===-1?e.length:a};return[...t].sort((n,a)=>i(n)-i(a))}const ct=(t,e)=>e.dictionaryEnabled[t.id]??t.enabled;function dt(t,e){const s=new Map;for(const i of t)s.has(i.lang)||s.set(i.lang,{...i,items:[]}),s.get(i.lang).items.push(i);return Be(s.values(),e.dictionaryLangs,i=>i.lang).map(i=>({...i,items:Be(i.items,e.dictionaryOrder,n=>n.id)}))}async function ut(){const t=L();if(!t.dictionaryLangs.length&&!t.dictionaryOrder.length&&!Object.keys(t.dictionaryEnabled).length)return null;const e=await rt();return dt(e,t).flatMap(s=>s.items).filter(s=>ct(s,t)).map(s=>s.id)}const pt=`<button type="button" class="ds-grip" title="Drag to move">${k("grip",16)}</button>`,Qt=(t,e)=>`
  <li class="ds-item" data-id="${y(t.id)}">
    <label><input type="checkbox" ${e?"checked":""}><span>${y(t.name)}</span></label>
    ${pt}
  </li>`;function Xt(t,e,s){const i=y(t.language);return`
    <details class="ds-group" data-lang="${y(t.lang)}" ${s?"open":""}>
      <summary>
        <input type="checkbox" aria-label="All ${i} dictionaries" title="All ${i} dictionaries">
        <span class="ds-lang">${i}${t.native===t.language?"":` <span lang="${y(t.lang)}">${y(t.native)}</span>`}</span>
        <span class="ds-count"></span>
        ${pt}
      </summary>
      <ul>${t.items.map(n=>Qt(n,ct(n,e))).join("")}</ul>
    </details>`}function Jt(t,e,s){let i=null;function n(){const{row:o,y:r}=i,c=u=>{const h=u.getBoundingClientRect();return h.top+h.height/2};let d;for(;(d=o.previousElementSibling)&&r<c(d);)d.before(o);for(;(d=o.nextElementSibling)&&r>c(d);)d.after(o)}function a(){if(!(i!=null&&i.active))return;const{top:o,bottom:r}=e.getBoundingClientRect();i.y<o+36?e.scrollTop-=7:i.y>r-36&&(e.scrollTop+=7),n(),requestAnimationFrame(a)}t.addEventListener("pointerdown",o=>{var c;if(i||o.button!==0||o.pointerType!=="mouse"&&!o.target.closest(".ds-grip"))return;const r=o.target.closest(".ds-item")||((c=o.target.closest(".ds-group > summary"))==null?void 0:c.parentElement);r&&(i={row:r,id:o.pointerId,startY:o.clientY,y:o.clientY,next:r.nextElementSibling})}),document.addEventListener("pointermove",o=>{o.pointerId===(i==null?void 0:i.id)&&(i.y=o.clientY,!(i.active||Math.abs(i.y-i.startY)<5)&&(i.active=!0,t.setPointerCapture(o.pointerId),t.classList.add("is-sorting"),i.row.classList.add("is-dragged"),i.wasOpen=i.row.open,i.wasOpen&&(i.row.open=!1),a()))});function l(o){if(o.pointerId!==(i==null?void 0:i.id))return;const{row:r,next:c,wasOpen:d,active:u}=i;if(u&&(o.type==="pointerup"?n():r.parentElement.insertBefore(r,c)),i=null,!u)return;t.classList.remove("is-sorting"),r.classList.remove("is-dragged"),d&&(r.open=!0);const h=b=>{b.preventDefault(),b.stopPropagation()};t.addEventListener("click",h,{capture:!0}),setTimeout(()=>t.removeEventListener("click",h,{capture:!0})),r.nextElementSibling!==c&&s(r)}document.addEventListener("pointerup",l),document.addEventListener("pointercancel",l)}function Zt(t,e){t.innerHTML=`
    <div class="ds-title" id="ds-open-title">Dictionaries in a result</div>
    <div class="ds-modes" role="radiogroup" aria-labelledby="ds-open-title">${Yt.map(([r,c])=>`
      <label><input type="radio" name="ds-open" value="${r}"><span>${c}</span></label>`).join("")}</div>
    <div class="ds-title">Dictionaries to search <span>Drag to change the order</span></div>
    <div class="ds-groups"></div>
    <button type="button" class="sb-size-reset ds-reset">Reset dictionaries</button>`;const s=t.querySelector(".ds-groups");let i;function n(r){me({...L(),...r}),clearTimeout(i),i=setTimeout(e.onSources,500)}function a(){const r=d=>d.forEach((u,h)=>{const b=u.querySelector(".ds-lang, label").textContent.trim();u.querySelector(".ds-grip").setAttribute("aria-label",`Move ${b}, ${h+1} of ${d.length}: up and down arrow keys`)}),c=[...s.querySelectorAll(".ds-group")];r(c);for(const d of c){const u=[...d.querySelectorAll(".ds-item")];r(u);const h=u.filter(f=>f.querySelector("input").checked).length,b=d.querySelector("summary input");b.checked=h===u.length,b.indeterminate=h>0&&h<u.length,d.querySelector(".ds-count").textContent=`${h}/${u.length}`}}function l(r){a(),n(r.matches(".ds-group")?{dictionaryLangs:[...s.querySelectorAll(".ds-group")].map(c=>c.dataset.lang)}:{dictionaryOrder:[...s.querySelectorAll(".ds-item")].map(c=>c.dataset.id)})}async function o(){const r=L().dictionaryOpen;t.querySelectorAll('[name="ds-open"]').forEach(h=>{h.checked=h.value===r});let c;try{c=await rt()}catch{s.innerHTML='<p class="ds-error">The dictionaries could not be listed. Close this and open it again.</p>';return}const d=L(),u=[...s.querySelectorAll(".ds-group[open]")].map(h=>h.dataset.lang);s.innerHTML=dt(c,d).map((h,b)=>Xt(h,d,u.length?u.includes(h.lang):b===0)).join(""),a()}return t.addEventListener("change",r=>{if(r.target.name==="ds-open"){me({...L(),dictionaryOpen:r.target.value}),e.onOpenMode();return}const c=r.target.closest(".ds-item"),d=c?[c]:[...r.target.closest(".ds-group").querySelectorAll(".ds-item")],u={...L().dictionaryEnabled};for(const h of d)h.querySelector("input").checked=r.target.checked,u[h.dataset.id]=r.target.checked;a(),n({dictionaryEnabled:u})}),t.addEventListener("click",r=>{if(r.target.closest(".ds-grip"))r.preventDefault();else if(r.target.closest(".ds-reset")){const{dictionaryLangs:c,dictionaryOrder:d,dictionaryEnabled:u}=ot();n({dictionaryLangs:c,dictionaryOrder:d,dictionaryEnabled:u}),o()}}),s.addEventListener("keydown",r=>{var d,u;if(!r.target.matches(".ds-grip")||!["ArrowUp","ArrowDown"].includes(r.key))return;r.preventDefault(),r.stopPropagation();const c=r.target.closest(".ds-item, .ds-group");r.key==="ArrowUp"?(d=c.previousElementSibling)==null||d.before(c):(u=c.nextElementSibling)==null||u.after(c),l(c),r.target.focus()}),Jt(s,t.parentElement,l),{render:o}}const{bookId:ht,baseUrl:gt,lang:ft,paraId:es}=window.BOOK_CONFIG;let X=es||null;const ts=()=>X;function ln(t){return t===X?!1:(X=t,window.dispatchEvent(new Event("epitaka:section")),!0)}const bt=t=>document.querySelector(`.reading-flow .section-block[data-para-id="${Number(t)}"]`),rn=t=>{var e;return Number((e=t==null?void 0:t.closest(".section-block"))==null?void 0:e.dataset.paraId)||X};function ss(t){const e=new URL(t,window.location.href),s=/\/([a-z]{2,3})\/book\/([^/]+)\/([^/]+)$/.exec(e.pathname);if(e.origin!==window.location.origin||!s||s[1]!==ft||decodeURIComponent(s[2])!==ht)return null;const i=bt(s[3].split("-").pop());if(!i)return null;const[n,a]=e.hash.slice(1).split("-").map(Number);return{block:i,para:n||null,line:a||null}}const ee=new Map;function cn(t=X){return t?(ee.has(t)||ee.set(t,fetch(`${gt}/api/book/${encodeURIComponent(ht)}/context?para_id=${t}`).then(e=>e.ok?e.json():Promise.reject(new Error(`HTTP ${e.status}`))).catch(e=>{throw ee.delete(t),e})),ee.get(t)):Promise.resolve(null)}const dn=(t,e)=>t.items.findLast(s=>s.para<=e)||t.items[0]||null,un=(t,e,s)=>`${gt}/${ft}/book/${encodeURIComponent(t)}${e?`/${encodeURIComponent(e)}`:""}${s?`#${s}`:""}`,Me=150,ns=()=>[...document.querySelectorAll(".section-content.open .para-group")];function pn(t){return(t._paraRows||[...t.querySelectorAll(":scope > .sentence-row")]).map(s=>{const[,i,n]=/^p-(\d+)-l-(\d+)$/.exec(s.id).map(Number),a=(s._paraOrigNodes||[]).filter(l=>{var o;return(o=l.matches)==null?void 0:o.call(l,".pali-text, .translation-text")});return{para:i,line:n,el:a.find(l=>l.style.display!=="none")||s}})}function hn(t,e){let s=0,i=t.length-1;for(;s<i;){const n=s+i>>1;t[n].getBoundingClientRect().bottom>e?i=n:s=n+1}return t[s]||null}function gn(t,e=null){var s,i;(s=document.querySelector(".para-current"))==null||s.classList.remove("para-current"),(i=document.querySelector(".line-current"))==null||i.classList.remove("line-current"),t==null||t.classList.add("para-current"),e==null||e.classList.add("line-current"),window.dispatchEvent(new CustomEvent("epitaka:paragraph",{detail:{line:e}}))}function is(){const t=document.querySelector(".para-group.para-current");if(t){const{top:n,bottom:a}=t.getBoundingClientRect();if(a>Me-80&&n<window.innerHeight-40)return t}const e=ns();let s=0,i=e.length-1;for(;s<i;){const n=s+i>>1;e[n].getBoundingClientRect().bottom>Me?i=n:s=n+1}return e[s]||null}function fn(t){let e=null,s=!1;const i=()=>{var l;s=!1;const a=Number((l=is())==null?void 0:l.dataset.paraId)||null;a&&a!==e&&(e=a,t(a))},n=()=>{s||(s=!0,requestAnimationFrame(i))};window.addEventListener("scroll",n,{passive:!0}),window.addEventListener("epitaka:paragraph",n),n()}const{baseUrl:le}=window.BOOK_CONFIG;var tt,st;const Fe=((tt=window.BOOK_CONFIG)==null?void 0:tt.lang)||((st=window.INDEX_CONFIG)==null?void 0:st.lang)||"";let w,C,S,V,He=!1,O=null,E=-1;function ne(t){if(!t)return t;try{const e=K.convertFromMixed(t);return K.convert(e,z.RO).trim()||t}catch{return t}}function as(){if(!He){if(He=!0,w=document.getElementById("dict-word-input"),C=document.getElementById("dict-suggestions"),S=document.getElementById("dict-results"),V=document.getElementById("dict-neighbors"),!w){console.warn("[dict] #dict-word-input not found — sidebar may not have rendered yet");return}we(w,{mode:"both"}),w.addEventListener("input",()=>{const t=w.value.trim();if(E=-1,!t){R();return}gs(ne(t))}),w.addEventListener("keydown",t=>{const e=C.querySelectorAll(".dict-suggestion-item");t.key==="ArrowDown"?(t.preventDefault(),E=Math.min(E+1,e.length-1),De(e)):t.key==="ArrowUp"?(t.preventDefault(),E=Math.max(E-1,-1),De(e)):t.key==="Enter"?(t.preventDefault(),E>=0&&e[E]?ae(ne(e[E].dataset.word)):ae(ne(w.value.trim()))):t.key==="Escape"&&R()}),document.getElementById("dict-back").addEventListener("click",()=>Oe(-1)),document.getElementById("dict-forward").addEventListener("click",()=>Oe(1)),document.getElementById("dict-history-btn").addEventListener("click",()=>{re&&F?ce(F):ye()}),V.addEventListener("click",Ne),S.addEventListener("click",Ne),ye(),yt(),document.addEventListener("click",t=>{!t.target.closest(".sb-dict-header")&&t.target!==w&&R()})}}function bn(t){t.querySelectorAll(".pali-text").forEach(e=>{e.closest(".section-heading-link, .section-heading-empty, .book-link-popup, .dict-suggestion-item")||e.dataset.dictBound!=="true"&&(e.dataset.dictBound="true",e.hasAttribute("title")||e.setAttribute("title","Click a word to look it up in the dictionary"),e.addEventListener("click",os))})}function os(t){const e=window.getSelection();if(e&&e.toString().trim())return;const s=Ss(t);if(!s)return;const i=L();let n=s;if(i.paliScript!==z.RO){const a=K.convertFrom(s,i.paliScript);n=K.convert(a,z.RO)}n=Le(n),n&&ls(n)}function ls(t){if(!w)return;w.value=t,R();const e=document.querySelector('#sb-activity .sb-activity-btn[data-panel="dict"]');e&&e.click(),xe(t)}function rs(t){w&&(w.value=t,R(),xe(ne(t)))}const Ee="epitaka_dict_history",cs=60,mt="epitaka_dict_trail";let _=_e(sessionStorage,mt,{words:[],at:-1}),F="",re=!1,Q=0;const B=new Map;function Le(t){return String(t||"").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"")}function xe(t){const e=Le(t);!e||!S||(_.words[_.at]!==e&&(_.words=[..._.words.slice(0,_.at+1),e].slice(-50),_.at=_.words.length-1),ce(e))}function Oe(t){const e=F?_.at+t:_.at,s=_.words[e];s&&(_.at=e,R(),ce(s))}function yt(){oe(sessionStorage,mt,_),document.getElementById("dict-back").disabled=!_.words[F?_.at-1:_.at],document.getElementById("dict-forward").disabled=!F||!_.words[_.at+1]}async function ce(t){var s;const e=++Q;F=t,w.value=t,wt(!1),yt(),V.hidden=!0,S.innerHTML='<div class="dx-note">Looking up…</div>';try{const[i,n]=await Promise.all([kt(t),ut()]);if(e!==Q)return;if((n==null?void 0:n.length)===0){S.innerHTML='<div class="dx-note">Every dictionary is switched off. Choose some with the <b>AA</b> button above.</div>';return}S.innerHTML="",S.scrollTop=0,St(S,t,i),i.length&&ps(t);const a=((s=i.find(l=>!l.type&&new RegExp("^\\p{L}+$","u").test(l.word)))==null?void 0:s.word)||t;us(a,e)}catch{e===Q&&(S.innerHTML=vt)}}const vt='<div class="dx-note dx-note--error">The lookup failed. Please try again.</div>';function kt(t){if(!B.has(t)){B.size>100&&B.clear();const e=ds(t);B.set(t,e),e.catch(()=>{B.get(t)===e&&B.delete(t)})}return B.get(t)}async function ds(t){const e=new URLSearchParams({word:t}),s=await ut();s!==null&&e.set("sources",s.join(",")),Fe&&e.set("lang",Fe);const i=await fetch(`${le}/api/dictionary?${e}`);if(!i.ok)throw new Error(`HTTP ${i.status}`);return i.json()}async function us(t,e){try{const s=await fetch(`${le}/api/dictionary/neighbors?${new URLSearchParams({word:t})}`);if(!s.ok)return;const{prev:i,next:n}=await s.json();if(e!==Q||re||!(i||n))return;const a=(l,o,r)=>l?`
      <button type="button" class="dx-neighbor dx-neighbor--${o}" data-lookup="${y(l)}" title="${r}: ${y(l)}">
        ${k(o,16)}<span class="pali-text">${y(l)}</span>
      </button>`:"<span></span>";V.innerHTML=a(i,"left","Previous word")+a(n,"right","Next word"),V.hidden=!1}catch{}}function Ne(t){const e=t.target.closest("[data-lookup]");e&&ae(e.dataset.lookup)}const _t=()=>_e(localStorage,Ee,[]);function ps(t){oe(localStorage,Ee,[t,..._t().filter(e=>e!==t)].slice(0,cs))}function wt(t){re=t,document.getElementById("dict-history-btn").setAttribute("aria-pressed",String(t))}function ye(){Q++,wt(!0),V.hidden=!0;const t=_t();if(!t.length){S.innerHTML=`<div class="dx-note">
      Click any Pāli word in the text, or type one above. Words you look up are listed here.</div>`;return}S.innerHTML=`
    <div class="dx-history-head"><span>Recent words</span>
      <button type="button" class="dx-link">Clear</button></div>
    <ul class="dx-history">${t.map(e=>`
      <li><button type="button" data-lookup="${y(e)}"><span class="pali-text">${y(e)}</span></button></li>`).join("")}
    </ul>`,S.querySelector(".dx-link").addEventListener("click",()=>{oe(localStorage,Ee,[]),ye()})}function hs(){B.clear(),F&&!re&&ce(F)}async function gs(t){O&&O.abort(),O=new AbortController;try{const s=await(await fetch(`${le}/api/suggest_word?q=${encodeURIComponent(t)}`,{signal:O.signal})).json();fs(s)}catch(e){e.name!=="AbortError"&&R()}}function fs(t){if(!(t!=null&&t.length)||!C){R();return}C.innerHTML=t.map(e=>`
    <li class="dict-suggestion-item"
        role="option"
        data-word="${e}"
        tabindex="-1">
      <span class="suggest-word pali-text">${e}</span>
    </li>
  `).join(""),C.querySelectorAll(".dict-suggestion-item").forEach(e=>{e.addEventListener("mousedown",s=>{s.preventDefault(),ae(e.dataset.word)})}),C.classList.add("open")}function De(t){var e;t.forEach((s,i)=>s.classList.toggle("active",i===E)),E>=0&&((e=t[E])==null||e.scrollIntoView({block:"nearest"}))}function ae(t){!t||!w||(w.value=t,R(),xe(t))}function R(){O==null||O.abort(),C&&(C.innerHTML="",C.classList.remove("open")),E=-1}const bs=2;function St(t,e,s,i=0){const n=s.filter(l=>{var o;return l.type==="deconstruction"&&((o=l.components)==null?void 0:o.length)}).map(l=>l.components),a=s.filter(l=>l.type!=="deconstruction");if(!s.length){t.innerHTML=`<div class="dx-note">Nothing found for
      <span class="pali-text">${y(e)}</span>.</div>`;return}if(n.length){t.append($t(e,n,a,i));return}t.insertAdjacentHTML("beforeend",Lt(a)),ms(t,e,i)}function $t(t,e,s,i){const n=document.createElement("div");n.className=`dx-breakdown${i?" dx-breakdown--nested":""}`;const a=(p,g=!1)=>`
    <button type="button" class="dx-tab" aria-pressed="false"
            data-part="${y(g?"":p)}"><span class="pali-text">${y(p)}</span></button>`,l=e.length-1;n.innerHTML=`
    <div class="dx-parts-head">
      ${s.length?a(t,!0):`<span class="dx-whole pali-text">${y(t)}</span>`}
    </div>
    <div class="dx-parts"></div>
    ${l?`<details class="dx-others">
      <summary>${l} other ${l===1?"way":"ways"} to split it</summary>
      <div class="dx-others-list"></div>
    </details>`:""}
    <div class="dx-pane" aria-live="polite"></div>`;const o=n.querySelector(".dx-parts"),r=n.querySelector(".dx-others"),c=n.querySelector(".dx-pane");let d=null;function u(p){o.innerHTML=e[p].map(g=>a(g)).join('<span class="dx-plus" aria-hidden="true">+</span>'),r&&(r.open=!1,r.querySelector(".dx-others-list").innerHTML=e.map((g,m)=>m===p?"":`
      <button type="button" class="dx-other pali-text" data-split="${m}">${y(g.join(" + "))}</button>`).join(""))}const h=()=>n.querySelectorAll(":scope > .dx-parts-head .dx-tab, :scope > .dx-parts .dx-tab").forEach(p=>p.setAttribute("aria-pressed",String(p.dataset.part===d)));function b(){const p=n.closest(".sb-dict-results");if(!p||i)return;const g=p.getBoundingClientRect().top+o.offsetHeight-c.getBoundingClientRect().top;g>0&&(p.scrollTop-=g)}async function f(p){if(p!==d){if(d=p,h(),b(),!p){c.innerHTML=Lt(s);return}c.innerHTML='<div class="dx-note">Looking up…</div>';try{const g=await kt(Le(p));if(d!==p)return;c.innerHTML="",St(c,p,g,i+1)}catch{if(d!==p)return;c.innerHTML=vt,d=null}}}return n.addEventListener("click",p=>{if(p.target.closest(".dx-breakdown")!==n)return;const g=p.target.closest(".dx-tab"),m=p.target.closest(".dx-other");if(g&&f(g.dataset.part),m){const v=e[m.dataset.split];u(Number(m.dataset.split)),v.includes(d)?h():f(v[0])}}),u(0),i<=bs&&f(e[0][0]),n}function ms(t,e,s){const i=[...t.querySelectorAll(".dpd-deconstructor")];if(!i.length)return;const n=i[0].closest(".dx-group"),a=[...i[0].querySelectorAll(".dpd-decon-part")].map(o=>o.textContent.split("+").map(r=>r.trim()).filter(Boolean)).filter(o=>o.length>1);if(i.forEach(o=>o.remove()),!a.length)return;const l=document.createElement("details");l.className="dx-group",l.innerHTML="<summary>Possible word breakdown</summary>",l.addEventListener("toggle",()=>{l.append($t(e,a,[],s+1))},{once:!0}),n.after(l)}let ys=0;const Et=(t,e)=>t==="all"||t==="one"&&e===0;function Lt(t){const e=new Map;for(const n of t){const a=n.source_id||n.book_name||"";e.has(a)||e.set(a,[]),e.get(a).push(n)}const s=L().dictionaryOpen,i=`dx-${++ys}`;return[...e.values()].map((n,a)=>{const l=n.flatMap(r=>r.type==="usages"?r.usages||[]:[]),o=n[0].source_name||n[0].book_name||"Dictionary";return`<details class="dx-group" data-result="${i}"${s==="one"?` name="${i}"`:""}${Et(s,a)?" open":""}>
      <summary>${y(o)}</summary>
      ${l.length?l.map(_s).join(""):ks(n)}
    </details>`}).join("")}function vs(){const t=L().dictionaryOpen,e=new Map,s=[...S.querySelectorAll(".dx-group[data-result]")];s.forEach(i=>i.removeAttribute("name"));for(const i of s){const n=e.get(i.dataset.result)||0;e.set(i.dataset.result,n+1),i.open=Et(t,n),t==="one"&&i.setAttribute("name",i.dataset.result)}}function ks(t){const e=new Map;for(const s of t)e.has(s.word)||e.set(s.word,[]),e.get(s.word).push(s.definition);return[...e].map(([s,i])=>`
    <section class="dx-entry">
      <h3 class="dx-headword"><span class="pali-text">${y(s)}</span></h3>
      ${i.length===1?`<div class="dx-def">${i[0]}</div>`:`<ol class="dx-senses">${i.map(n=>`<li class="dx-def">${n}</li>`).join("")}</ol>`}
    </section>`).join("")}function _s(t){const e=le+t.reader_url,s=!!ss(e);return`<div class="dx-usage">
    <div class="dx-usage-pali pali-text">${ws(t.pali||"",[t.word+(t.ending||""),t.word])}</div>
    ${t.translation?`<div class="dx-usage-trans">${t.translation}</div>`:""}
    <a class="dx-usage-link" href="${y(e)}"${s?"":' target="_blank" rel="noopener"'}>
      <span class="pali-text">${y(t.book_name)}</span>${k(s?"arrow":"external",14)}
    </a>
  </div>`}function ws(t,e){for(const s of e){if(!s)continue;let i=!1;const n=String(t).replace(/(<[^>]+>)|([^<]+)/g,(a,l,o)=>{if(l||i)return a;const r=o.toLowerCase().indexOf(s.toLowerCase());if(r===-1)return a;i=!0;const c=r+s.length;return`${o.slice(0,r)}<mark>${o.slice(r,c)}</mark>${o.slice(c)}`});if(i)return n}return t}function Ss(t){var o,r,c,d;if(!document.caretRangeFromPoint)return null;const e=document.caretRangeFromPoint(t.clientX,t.clientY);if(!e)return null;const s=e.startContainer,i=e.startOffset;if(s.nodeType!==Node.TEXT_NODE)return null;const n=s.textContent,a=((r=(o=s.parentElement)==null?void 0:o.closest("[lang]"))==null?void 0:r.getAttribute("lang"))||"en",l=((d=(c=s.parentElement)==null?void 0:c.closest("[data-script]"))==null?void 0:d.getAttribute("data-script"))||null;return $s(n,i,a,l)}function $s(t,e,s,i){const n=["ro","si","hi","be","as","gm","gj","te","ka","mm","tb","cy","br"];return["en","in","es","pt","hi","si","ch"].includes(s)||n.includes(i)?Es(t,e):typeof Intl<"u"&&Intl.Segmenter?Ls(t,e,s):xt(t,e)}function Es(t,e){const s=/[\s\u200b\u00a0।॥၊။,\.\!\?;:\"\'()\[\]{}<>\/\\]/,i=t[e];if(i===void 0||s.test(i))return null;let n=e,a=e;for(;n>0&&!s.test(t[n-1]);)n--;for(;a<t.length&&!s.test(t[a]);)a++;return t.slice(n,a).trim()||null}function Ls(t,e,s){const n={th:"th",my:"my",lo:"lo",km:"km",tt:"th",en:"en",hi:"hi",si:"si",be:"bn",as:"as",gm:"pa",gj:"gu",te:"te",ka:"kn",mm:"ml",tb:"bo",cy:"ru"}[s]||s;try{const l=[...new Intl.Segmenter(n,{granularity:"word"}).segment(t)];for(const o of l){const r=o.index,c=o.index+o.segment.length;if(e>=r&&e<=c)return o.isWordLike===!1?null:o.segment.trim()||null}}catch{}return xt(t,e)}function xt(t,e){const s=[[3584,3711],[3712,3839],[4096,4255],[6016,6143],[6688,6831]];function i(o){const r=o.codePointAt(0);return s.some(([c,d])=>r>=c&&r<=d)}const n=t[e];if(n===void 0||!i(n))return null;let a=e,l=e;for(;a>0&&i(t[a-1]);)a--;for(;l<t.length&&i(t[l]);)l++;return t.slice(a,l).trim()||null}const Ue=[{id:"sutta",label:"Sutta",match:t=>{var e;return(e=t.nikaya)==null?void 0:e.includes("Sutta")}},{id:"vinaya",label:"Vinaya",match:t=>{var e;return(e=t.nikaya)==null?void 0:e.includes("Vinaya")}},{id:"abhidhamma",label:"Abhidhamma",match:t=>{var e;return(e=t.nikaya)==null?void 0:e.includes("Abhidhamma")}},{id:"anna",label:"Añña",match:t=>t.category==="Añña"}],je=[{id:"mula",label:"Mūla",match:t=>t.category==="Mūla"},{id:"attha",label:"Aṭṭhakathā",match:t=>t.category==="Aṭṭhakathā"},{id:"tika",label:"Ṭīkā",match:t=>t.category==="Ṭīkā"}];class xs{constructor(e,{onChange:s}={}){this.hierarchy=e,this.onChange=s||(()=>{}),this._pitakas=new Set,this._layers=new Set,this._el=null}getActiveBookIds(){const e=this._pitakas.size>0,s=this._layers.size>0;if(!e&&!s)return null;const i=new Set;for(const[n,a]of Object.entries(this.hierarchy)){const l=!e||Ue.filter(r=>this._pitakas.has(r.id)).some(r=>r.match(a)),o=!s||je.filter(r=>this._layers.has(r.id)).some(r=>r.match(a));l&&o&&i.add(n)}return i}filterResults(e){const s=this.getActiveBookIds();return s?e.filter(i=>s.has(i.book_id)):e}getFilterParams(){return{pitakas:[...this._pitakas],layers:[...this._layers]}}setFilterParams({pitakas:e=[],layers:s=[]}={}){this._pitakas=new Set(Array.isArray(e)?e:[]),this._layers=new Set(Array.isArray(s)?s:[]),this.refresh(),this.onChange()}mount(e){this._el=document.createElement("div"),this._el.className="book-filter",this._el.innerHTML=this._buildHTML(),e.appendChild(this._el),this._bindEvents()}unmount(){this._el&&(this._el.remove(),this._el=null)}refresh(){this._el&&(this._el.querySelectorAll('.bf-chip[data-group="pitaka"]').forEach(e=>{e.classList.toggle("active",this._pitakas.has(e.dataset.id))}),this._el.querySelectorAll('.bf-chip[data-group="layer"]').forEach(e=>{e.classList.toggle("active",this._layers.has(e.dataset.id))}),this._updateClearBtn())}_buildHTML(){const e=Ue.map(i=>`<button class="bf-chip" data-group="pitaka" data-id="${i.id}">${i.label}</button>`).join(""),s=je.map(i=>`<button class="bf-chip" data-group="layer" data-id="${i.id}">${i.label}</button>`).join("");return`
      <div class="bf-row">
        <span class="bf-label">Piṭaka</span>
        <div class="bf-chips" id="bf-pitaka-chips">${e}</div>
      </div>
      <div class="bf-row">
        <span class="bf-label">Group</span>
        <div class="bf-chips" id="bf-layer-chips">${s}</div>
      </div>
      <button class="bf-clear" id="bf-clear-btn" style="display:none">✕ Clear filters</button>
    `}_bindEvents(){this._el.querySelectorAll('.bf-chip[data-group="pitaka"]').forEach(e=>{e.addEventListener("click",()=>this._toggle(this._pitakas,e))}),this._el.querySelectorAll('.bf-chip[data-group="layer"]').forEach(e=>{e.addEventListener("click",()=>this._toggle(this._layers,e))}),this._el.querySelector("#bf-clear-btn").addEventListener("click",()=>{this._pitakas.clear(),this._layers.clear(),this.refresh(),this.onChange()})}_toggle(e,s){const i=s.dataset.id;e.has(i)?(e.delete(i),s.classList.remove("active")):(e.add(i),s.classList.add("active")),this._updateClearBtn(),this.onChange()}_updateClearBtn(){var i;const e=(i=this._el)==null?void 0:i.querySelector("#bf-clear-btn");if(!e)return;const s=this._pitakas.size>0||this._layers.size>0;e.style.display=s?"inline-flex":"none"}}const P=[{id:"fulltext",icon:"🔍",label:"Full Text",desc:"Search Pāli & translations",placeholder:'Type words to search… ("exact phrase")',hasAutocomplete:!0,hasFtsOptions:!1,autocompleteMode:"word"},{id:"headings",icon:"☰",label:"Headings",desc:"Find by section titles",placeholder:"Search section headings…",hasAutocomplete:!0,hasFtsOptions:!1},{id:"pali-def",icon:"📖",label:"Pāli Definitions",desc:"Look up Pāli dictionary",placeholder:"Search Pāli word…",hasAutocomplete:!0,hasFtsOptions:!1}],Is={searchRow:"home-search-row",searchInputWrap:"home-search-input-wrap",typeBtn:"search-type-btn",typeMenu:"search-type-menu",searchInput:"home-search-input",suggestions:"home-suggestions",goBtn:"home-search-go",resultsPanel:"home-results-panel",filterWrap:"home-filter-wrap"};function Ts(t,e,s=""){const i=P.find(n=>n.id===e)??P[0];return`
    <div id="${t.searchRow}">
      <div style="position:relative">
        <button id="${t.typeBtn}" type="button" aria-haspopup="true">
          <span class="type-icon">${i.icon}</span>
          <span class="type-label">${i.label}</span>
          <span class="arrow">▾</span>
        </button>
        <div id="${t.typeMenu}" role="listbox">
          ${P.map(n=>`
            <div class="search-type-option${n.id===i.id?" selected":""}"
                 data-type="${n.id}" role="option" tabindex="0">
              <span class="opt-icon">${n.icon}</span>
              <div>
                <div class="opt-label">${n.label}</div>
                <div class="opt-desc">${n.desc}</div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div id="${t.searchInputWrap}">
        <input id="${t.searchInput}"
               type="search"
               autocomplete="off"
               spellcheck="false"
               placeholder="${i.placeholder}"
               aria-label="Search"
               aria-autocomplete="list"
               aria-controls="${t.suggestions}"
               value="${As(s)}">
        <div id="${t.suggestions}" role="listbox" aria-label="Suggestions"></div>
      </div>

      <button id="${t.goBtn}" type="button">Go</button>
    </div>
  `}class qs{constructor({baseUrl:e,lang:s,initialState:i={},hierarchy:n={},ids:a=Is,onResultSelect:l,onShowResults:o,onShowBooks:r,onRenderResults:c}){this.baseUrl=e,this.lang=s,this.defaultPaliScript=s==="si"?z.SI:z.RO,this.hierarchy=n,this.ids=a,this.onResultSelect=l,this.onShowResults=o,this.onShowBooks=r,this.onRenderResults=c||null;const d=P.find(u=>u.id===i.searchTypeId);this.currentType=d??P[0],this._acDebounce=null,this._acController=null,this._focusedIdx=-1,this._suggestions=[],this.bookFilter=new xs(n,{onChange:()=>this._onFilterChange()}),this.typeBtn=null,this.typeMenu=null,this.searchInput=null,this.suggestionsEl=null,this.goBtn=null,this.resultsPanel=null,this.filterWrap=null,this._lastResults=null,this._lastQuery="",this._lastType=null,this._ftsData=null,this._ftsPage=1,this._ftsTotalPages=1,this._ftsWords=[],this._ftsLoading=!1,this._ftsReqId=0,this._ftsExpandedBookId=null,this._lastSelectedUrl=null}bind(){const e=s=>document.getElementById(s);this.typeBtn=e(this.ids.typeBtn),this.typeMenu=e(this.ids.typeMenu),this.searchInput=e(this.ids.searchInput),this.suggestionsEl=e(this.ids.suggestions),this.goBtn=e(this.ids.goBtn),this.resultsPanel=e(this.ids.resultsPanel),this.filterWrap=e(this.ids.filterWrap),this._bindTypeDropdown(),this._bindInput(),this._bindGoButton(),this.filterWrap&&this.bookFilter.mount(this.filterWrap),this._applyTypeUI(this.currentType)}getState(){var e,s,i;return{typeId:((e=this.currentType)==null?void 0:e.id)||P[0].id,query:((i=(s=this.searchInput)==null?void 0:s.value)==null?void 0:i.trim())||"",pitakas:[...this.bookFilter.getFilterParams().pitakas],layers:[...this.bookFilter.getFilterParams().layers],ftsBookId:this._ftsExpandedBookId||null,ftsPage:this._ftsPage||1,selectedUrl:this._lastSelectedUrl||null}}async restore(e){var s,i;if(e){if(e.typeId){const n=P.find(a=>a.id===e.typeId);n&&n.id!==this.currentType.id&&this._selectType(n)}e.query&&this.searchInput&&(this.searchInput.value=e.query),((s=e.pitakas)!=null&&s.length||(i=e.layers)!=null&&i.length)&&this.bookFilter&&this.bookFilter.setFilterParams({pitakas:e.pitakas,layers:e.layers}),e.query&&await this._executeSearch(),e.ftsBookId&&this._lastType==="fulltext"&&await this._expandFtsBook(e.ftsBookId,e.ftsPage||1),e.selectedUrl&&(this._lastSelectedUrl=e.selectedUrl,this._highlightSelected(e.selectedUrl))}}_bindTypeDropdown(){this.typeBtn.addEventListener("click",e=>{e.stopPropagation(),this._toggleTypeMenu()}),this.typeMenu.querySelectorAll(".search-type-option").forEach(e=>{e.addEventListener("click",()=>{const s=P.find(i=>i.id===e.dataset.type);s&&this._selectType(s)})}),document.addEventListener("click",()=>this._closeTypeMenu())}_toggleTypeMenu(){this.typeMenu.classList.contains("show")?this._closeTypeMenu():this._openTypeMenu()}_openTypeMenu(){this._positionBelow(this.typeBtn,this.typeMenu),this.typeMenu.classList.add("show"),this.typeBtn.classList.add("open")}_closeTypeMenu(){this.typeMenu.classList.remove("show"),this.typeBtn.classList.remove("open")}_positionBelow(e,s){const i=e.getBoundingClientRect();if(getComputedStyle(s).position==="absolute"){const a=e.offsetParent;if(a){const l=a.getBoundingClientRect();s.style.top=`${i.bottom-l.top+4}px`,s.style.left=`${i.left-l.left}px`,s.style.maxWidth=`${a.clientWidth-(i.left-l.left)}px`;return}}s.style.top=`${i.bottom+4}px`,s.style.left=`${i.left}px`,s.style.maxWidth=`${window.innerWidth-i.left-8}px`}_selectType(e){this.currentType=e,this._lastResults=null,this._applyTypeUI(e),this._closeTypeMenu(),this._closeSuggestions(),this.searchInput.value="",this.searchInput.focus(),this.resultsPanel&&(this.resultsPanel.innerHTML="",this.resultsPanel.classList.remove("active")),this.onShowBooks()}_applyTypeUI(e){this.typeBtn.innerHTML=`<span class="type-icon">${e.icon}</span> <span class="type-label">${e.label}</span><span class="arrow">▾</span>`,this.searchInput.placeholder=e.placeholder,this.typeMenu.querySelectorAll(".search-type-option").forEach(s=>{s.classList.toggle("selected",s.dataset.type===e.id)})}_onFilterChange(){if(this._lastQuery)if(this._lastType==="headings"){const e=this.bookFilter.filterResults(this._lastResults||[]);this._renderHeadingResults(e,this._lastQuery)}else if(this._lastType==="pali-def"){const e=this.bookFilter.filterResults(this._lastResults||[]);this._renderDictResults(e,this._lastQuery)}else this._lastType==="fulltext"&&(this._ftsPage=1,this._ftsExpandedBookId=null,this._ftsData=null,this._executeFtsSearch(this._lastQuery))}_bindInput(){this.searchInput.addEventListener("input",()=>this._onInput()),this.searchInput.addEventListener("keydown",e=>this._onKeydown(e)),this.searchInput.addEventListener("blur",()=>{setTimeout(()=>this._closeSuggestions(),160)}),this.removePaliHandler=we(this.searchInput,{mode:"both",onConvert:e=>{const s=e.trim();if(!s){this._closeSuggestions();return}this.currentType.hasAutocomplete&&(clearTimeout(this._acDebounce),this._acDebounce=setTimeout(()=>this._fetchSuggestions(s),220))}})}_onInput(){const e=this.searchInput.value.trim();if(!e){this._closeSuggestions();return}this.currentType.hasAutocomplete&&(clearTimeout(this._acDebounce),this._acDebounce=setTimeout(()=>this._fetchSuggestions(e),220))}async _fetchSuggestions(e){this._acController&&this._acController.abort(),this._acController=new AbortController,this._showSuggestionsLoading();const s=this._toRoman(e);try{let i;if(this.currentType.id==="headings")i=`${this.baseUrl}/api/search_headings?q=${encodeURIComponent(s)}&limit=12`;else if(this.currentType.id==="pali-def")i=`${this.baseUrl}/api/bold_suggest?q=${encodeURIComponent(s)}&limit=12`;else if(this.currentType.autocompleteMode==="word"){const l=s.split(/\s+/).pop();if(!l){this._closeSuggestions();return}i=`${this.baseUrl}/api/suggest_word?q=${encodeURIComponent(l)}&limit=10`}else return;const a=await(await fetch(i,{signal:this._acController.signal})).json();if(this.currentType.autocompleteMode==="word")this._renderWordSuggestions(a,s);else{const l=this.bookFilter.filterResults(a);this._renderSuggestions(l,s)}}catch(i){i.name!=="AbortError"&&this._closeSuggestions()}}_renderWordSuggestions(e,s){if(this._positionBelow(this.searchInput,this.suggestionsEl),this.suggestionsEl.style.width=`${this.searchInput.getBoundingClientRect().width}px`,!(e!=null&&e.length)){this.suggestionsEl.innerHTML='<div class="suggestion-empty">No suggestions</div>',this.suggestionsEl.classList.add("show"),this._suggestions=[];return}this._suggestions=e.map(l=>({_word:l})),this._focusedIdx=-1;const i=s.split(/\s+/).pop(),n=s.slice(0,s.length-i.length),a=l=>l.replace(new RegExp(`^(${te(i)})`,"i"),"<mark>$1</mark>");this.suggestionsEl.innerHTML=e.map((l,o)=>`<div class="suggestion-item suggestion-word" data-idx="${o}" tabindex="-1">
        <span class="sug-pali pali-text">${a(l)}</span>
      </div>`).join(""),this.suggestionsEl.classList.add("show"),this.suggestionsEl.querySelectorAll(".suggestion-word").forEach(l=>{l.addEventListener("mousedown",o=>{var c;o.preventDefault();const r=(c=this._suggestions[parseInt(l.dataset.idx)])==null?void 0:c._word;r&&(this.searchInput.value=n+r+" ",this._closeSuggestions(),this.searchInput.focus())})})}_showSuggestionsLoading(){this._positionBelow(this.searchInput,this.suggestionsEl),this.suggestionsEl.style.width=`${this.searchInput.getBoundingClientRect().width}px`,this.suggestionsEl.innerHTML='<div class="suggestion-loading">Searching…</div>',this.suggestionsEl.classList.add("show"),this._focusedIdx=-1,this._suggestions=[]}_renderSuggestions(e,s){if(this._positionBelow(this.searchInput,this.suggestionsEl),this.suggestionsEl.style.width=`${this.searchInput.getBoundingClientRect().width}px`,!(e!=null&&e.length)){this.suggestionsEl.innerHTML='<div class="suggestion-empty">No results</div>',this.suggestionsEl.classList.add("show"),this._suggestions=[];return}this._suggestions=e,this._focusedIdx=-1;const i=n=>n.replace(new RegExp(`(${te(s)})`,"gi"),"<mark>$1</mark>");this.suggestionsEl.innerHTML=e.map((n,a)=>this.currentType.id==="headings"?`<div class="suggestion-item" data-idx="${a}" tabindex="-1">
          <span class="sug-pali pali-text">${i(n.title||"")}</span>
          <span class="sug-book pali-text">${n.book_name||n.book_id||""}</span>
          <span class="sug-para">#${n.para_id||""}</span>
        </div>`:`<div class="suggestion-item" data-idx="${a}" tabindex="-1">
          <span class="sug-pali pali-text">${i(n.word||n.title||"")}</span>
          <span class="sug-book">${n.definition_short||""}</span>
        </div>`).join(""),this.suggestionsEl.classList.add("show"),this.suggestionsEl.querySelectorAll(".suggestion-item").forEach(n=>{n.addEventListener("mousedown",a=>{a.preventDefault(),this._selectSuggestion(parseInt(n.dataset.idx))})})}_selectSuggestion(e){const s=this._suggestions[e];if(s){if(s._word!==void 0){const i=this.searchInput.value,n=i.split(/\s+/).pop(),a=i.slice(0,i.length-n.length);this.searchInput.value=a+s._word+" ",this._closeSuggestions(),this.searchInput.focus();return}if(this._closeSuggestions(),this.currentType.id==="headings"){const i=s.slug||"";this._navigateToResult(`${this.baseUrl}/${this.lang}/book/${s.book_id}/${i}#${s.para_id}`)}else if(this.currentType.id==="pali-def"){const i=s.slug||"";this._navigateToResult(`${this.baseUrl}/${this.lang}/book/${s.book_id}/${i}#${s.para_id}-${s.line_id}`)}}}_closeSuggestions(){this.suggestionsEl.classList.remove("show"),this.suggestionsEl.innerHTML="",this._focusedIdx=-1,this._suggestions=[]}_onKeydown(e){const s=this.suggestionsEl.querySelectorAll(".suggestion-item");if(s.length&&this.suggestionsEl.classList.contains("show")){if(e.key==="ArrowDown"){e.preventDefault(),this._focusedIdx=Math.min(this._focusedIdx+1,s.length-1),this._updateFocused(s);return}if(e.key==="ArrowUp"){e.preventDefault(),this._focusedIdx=Math.max(this._focusedIdx-1,-1),this._updateFocused(s);return}if(e.key==="Enter"&&this._focusedIdx>=0){e.preventDefault(),this._selectSuggestion(this._focusedIdx);return}if(e.key==="Escape"){this._closeSuggestions();return}}e.key==="Enter"&&(e.preventDefault(),this._executeSearch())}_updateFocused(e){e.forEach((s,i)=>s.classList.toggle("focused",i===this._focusedIdx)),this._focusedIdx>=0&&e[this._focusedIdx].scrollIntoView({block:"nearest"})}_bindGoButton(){this.goBtn.addEventListener("click",()=>this._executeSearch())}async _executeSearch(){var n;const e=this.searchInput.value.trim();if(!e)return;clearTimeout(this._acDebounce),(n=this._acController)==null||n.abort(),this._closeSuggestions();const s=this._toRoman(e),i=this.currentType;if(i.id==="headings"){this._showResultsLoading();const a=await this._apiFetch(`${this.baseUrl}/api/search_headings?q=${encodeURIComponent(s)}&limit=30`);this._lastResults=a||[],this._lastQuery=s,this._lastType="headings",this._renderHeadingResults(this.bookFilter.filterResults(this._lastResults),s)}else if(i.id==="fulltext")this._ftsPage=1,this._ftsData=null,await this._executeFtsSearch(s);else if(i.id==="pali-def"){this._showResultsLoading();const a=await this._apiFetch(`${this.baseUrl}/api/bold_definition?q=${encodeURIComponent(s)}&lang=${this.lang}&limit=80`);this._lastResults=a||[],this._lastQuery=s,this._lastType="pali-def",this._renderDictResults(this.bookFilter.filterResults(this._lastResults),s)}else if(i.id==="ai"){const a=new URLSearchParams({q:s,mode:"ai"});this._appendFilterParams(a),window.location.href=`${this.baseUrl}/${this.lang}/search?${a}`}}_appendFilterParams(e){const{pitakas:s,layers:i}=this.bookFilter.getFilterParams();s.length&&e.set("pitakas",s.join(",")),i.length&&e.set("layers",i.join(","))}_showResultsLoading(){this.onShowResults(),this.resultsPanel.innerHTML='<div class="hd-loading">Searching…</div>'}_renderHeadingResults(e,s){if(this.onShowResults(),!e.length){this.resultsPanel.innerHTML='<div class="hd-empty">No results found.</div>';return}const i=n=>n.replace(new RegExp(`(${te(s)})`,"gi"),"<mark>$1</mark>");this.resultsPanel.innerHTML=Y(e).map(n=>{const a=n.slug||"",l=`${this.baseUrl}/${this.lang}/book/${n.book_id}/${a}#${n.para_id}`;return`
      <a href="${l}"
         class="search-result-item"
         data-url="${l}">
        <div class="search-result-book">${n.book_name||n.book_id}</div>
        <div class="search-result-heading pali-text">${i(n.title||"")}</div>
        <div class="search-result-meta">Paragraph ${n.para_id}</div>
      </a>
    `}).join(""),this.resultsPanel.querySelectorAll(".search-result-item").forEach(n=>{n.addEventListener("click",a=>{a.preventDefault(),this._navigateToResult(n.dataset.url)})}),this._notifyRendered()}_renderDictResults(e,s){if(this.onShowResults(),!e.length){this.resultsPanel.innerHTML='<div class="hd-empty">No definitions found.</div>';return}const i=c=>c.replace(new RegExp(`(${te(s)})`,"gi"),"<mark>$1</mark>"),n=new Map;for(const c of Y(e))n.has(c.book_id)||n.set(c.book_id,{book_id:c.book_id,book_name:c.book_name||c.book_id,items:[]}),n.get(c.book_id).items.push(c);const a=n.size,l=e.length;let o=`<div class="dict-results-summary">${l} result${l!==1?"s":""} in ${a} book${a!==1?"s":""}</div>`,r=0;for(const[,c]of n){const d=`dict-group-${r++}`,u=r===1;o+=`
        <div class="dict-book-group ${u?"expanded":""}" id="${d}">
          <button class="dict-book-header" data-group="${d}" aria-expanded="${u}">
            <span class="dict-book-caret">▶</span>
            <span class="dict-book-name pali-text">${c.book_name}</span>
            <span class="dict-book-count">${c.items.length}</span>
          </button>
          <div class="dict-book-body">
            ${c.items.map(h=>{const b=h.slug||"",f=`${this.baseUrl}/${this.lang}/book/${h.book_id}/${b}#${h.para_id}-${h.line_id}`;return`
              <a href="${f}"
                 class="search-result-item dict-entry"
                 data-url="${f}">
                <div class="search-result-heading pali-text">${i(h.title||"")}</div>
                ${h.definition_pali?`<div class="search-result-meta pali pali-text">${h.definition_pali}</div>`:""}
                ${h.definition_en?`<div class="search-result-meta translation">${h.definition_en}</div>`:""}
              </a>
            `}).join("")}
          </div>
        </div>`}this.resultsPanel.innerHTML=o,this.resultsPanel.querySelectorAll(".dict-book-header").forEach(c=>{c.addEventListener("click",()=>{const d=this.resultsPanel.querySelector(`#${CSS.escape(c.dataset.group)}`);if(!d)return;const u=d.classList.contains("expanded");d.classList.toggle("expanded",!u),c.setAttribute("aria-expanded",String(!u))})})}async _executeFtsSearch(e,s=null){var c,d;const i=++this._ftsReqId;this._ftsLoading=!0,s!==null&&(this._ftsPage=s);const n=new URLSearchParams({q:e,page:this._ftsPage,limit:30,lang:this.lang}),{pitakas:a,layers:l}=this.bookFilter.getFilterParams();a.length&&n.set("pitakas",a.join(",")),l.length&&n.set("layers",l.join(",")),this._showResultsLoading();const o=await this._apiFetch(`${this.baseUrl}/api/fts_search?${n}`);if(i!==this._ftsReqId)return;if(this._ftsLoading=!1,!o){this.resultsPanel.innerHTML='<div class="hd-empty">Search failed. Please try again.</div>';return}this._ftsData=o,this._ftsWords=o.words||[],this._ftsExpandedBookId=null,this._lastQuery=e,this._lastType="fulltext",this._renderFtsResults(o,e);const r=Pe();!((c=o.results)!=null&&c.length)&&((d=o.books)!=null&&d.some(u=>u.book_id===r))&&await this._expandFtsBook(r)}_renderFtsResults(e,s){this.onShowResults();const i=Y(e.books||[]),n=Y(e.results||[]),a=e.total||0,l=e.page||1,o=e.pages||1;if(!a){this.resultsPanel.innerHTML='<div class="hd-empty">No results found.</div>';return}n.length?this._renderFtsFullResults(n,a,l,o,s):this._renderFtsBookSummary(i,a,s)}_bookLabel(e,s){const i=Pe();if(!i||s>1)return"";const n=e[0].book_id===i,{pitakas:a,layers:l}=this.bookFilter.getFilterParams(),o=a.length||l.length,r=n?["This book","Other books"][s]:s===0&&!o?"Not in this book. Other books":"";return r&&`<div class="fts-here-label">${r}</div>`}_renderFtsBookSummary(e,s,i){const n=this._getLayoutMode();let a=`<div class="dict-results-summary1">${s.toLocaleString()} results in ${e.length} book${e.length!==1?"s":""}</div>`;a+='<div class="fts-book-list">';for(const[l,o]of e.entries())a+=`${this._bookLabel(e,l)}
        <div class="fts-book-card-wrap">
          <button class="fts-book-card" data-book-id="${o.book_id}" data-book-name="${this._escapeAttr(o.book_name)}">
            <span class="fts-book-name pali-text">${o.book_name}</span>
            <span class="fts-book-count-badge">${o.count.toLocaleString()}</span>
          </button>
          <div class="fts-book-results ${n}" data-book-id="${o.book_id}"></div>
        </div>`;a+="</div>",this.resultsPanel.innerHTML=a,this.resultsPanel.querySelectorAll(".fts-book-card").forEach(l=>{l.addEventListener("click",async()=>{const o=l.dataset.bookId,r=l.dataset.bookName,c=l.closest(".fts-book-card-wrap"),d=c==null?void 0:c.querySelector(".fts-book-results");if(!(!o||!d)){if(o==="undefined"||o==="null"){d.innerHTML="",d.classList.remove("expanded");return}if(this._ftsExpandedBookId===o){l.classList.remove("active"),d.innerHTML="",d.classList.remove("expanded"),this._ftsExpandedBookId=null,this._ftsData=null;return}if(this._ftsExpandedBookId){const u=this.resultsPanel.querySelector(`.fts-book-card[data-book-id="${this._ftsExpandedBookId}"]`),h=u==null?void 0:u.closest(".fts-book-card-wrap");if(u&&u.classList.remove("active"),h){const b=h.querySelector(".fts-book-results");b&&(b.innerHTML="",b.classList.remove("expanded"))}}l.classList.add("active"),d.innerHTML='<div class="hd-loading">Loading…</div>',d.classList.add("expanded"),this._ftsExpandedBookId=o,this._ftsPage=1,this._ftsData=null,await this._loadBookResults(o,r,d),d.scrollIntoView({behavior:"smooth",block:"nearest"})}})}),this._notifyRendered()}async _expandFtsBook(e,s=1){var l;const i=(l=this.resultsPanel)==null?void 0:l.querySelector(`.fts-book-card[data-book-id="${e}"]`);if(!i)return;const n=i.closest(".fts-book-card-wrap"),a=n==null?void 0:n.querySelector(".fts-book-results");a&&(this.resultsPanel.querySelectorAll(".fts-book-card.active").forEach(o=>o.classList.remove("active")),this.resultsPanel.querySelectorAll(".fts-book-results.expanded").forEach(o=>{o!==a&&(o.innerHTML="",o.classList.remove("expanded"))}),i.classList.add("active"),a.innerHTML='<div class="hd-loading">Loading…</div>',a.classList.add("expanded"),this._ftsExpandedBookId=e,this._ftsPage=s,await this._loadBookResults(e,i.dataset.bookName||e,a,s))}_highlightSelected(e){if(!e||!this.resultsPanel)return;const s=this.resultsPanel.querySelector(`[data-url="${CSS.escape(e)}"]`)||[...this.resultsPanel.querySelectorAll("[data-url]")].find(i=>{var n;return i.dataset.url===e||((n=i.dataset.url)==null?void 0:n.endsWith(e.replace(/^https?:\/\/[^/]+/,"")))});s&&(this.resultsPanel.querySelectorAll(".last-clicked").forEach(i=>i.classList.remove("last-clicked")),s.classList.add("last-clicked"),s.scrollIntoView({behavior:"smooth",block:"center"}))}async _loadBookResults(e,s,i,n=1){var c;if(!e||e==="undefined"||e==="null"){console.warn("[FTS] _loadBookResults called with invalid book_id:",e);return}if(!i)return;this._ftsPage=n;const a=new URLSearchParams({q:this._lastQuery,book_id:e,page:n,limit:30,lang:this.lang}),{pitakas:l,layers:o}=this.bookFilter.getFilterParams();l.length&&a.set("pitakas",l.join(",")),o.length&&a.set("layers",o.join(","));const r=await this._apiFetch(`${this.baseUrl}/api/fts_search?${a}`);if(!r||!((c=r.results)!=null&&c.length)){i.innerHTML='<div class="hd-empty">No results found for this book.</div>';return}this._ftsData=r,this._renderPerBookView(r,s||e,i)}_renderPerBookView(e,s,i){var d,u;if(!i)return;const n=e.results||[],a=e.total||0,l=e.page||1,o=e.pages||1,r=this._getLayoutMode();let c=`
      <div class="fts-results-header">
        <span class="fts-results-name pali-text">${this._escapeHtml(s)}</span>
        <span class="fts-results-count">${a} result${a!==1?"s":""}</span>
      </div>`;for(const h of n)c+=`
        <div class="dict-book-group expanded">
          <div class="dict-book-body" style="display:block">
            ${h.items.map(b=>{const f=b.slug||"",p=`${this.baseUrl}/${this.lang}/book/${b.book_id}/${f}#${b.para_id}`,g=b.lines||[];let m="";for(const v of g){if(!v.matched)continue;m+=`
                  <div class="fts-line-row fts-line-matched${r==="sidebyside"?" side-by-side":""}">
                    <div class="fts-line-pali pali-text">${v.pali||""}</div>
                    ${v.translation?`<div class="fts-line-trans">${v.translation}</div>`:""}
                  </div>`}return`
                <a href="${p}" class="search-result-item dict-entry fts-entry" data-url="${p}">
                  <div class="fts-para-meta">Paragraph ${b.para_id}</div>
                  ${m}
                </a>`}).join("")}
          </div>
        </div>`;o>1&&(c+=`
        <div class="fts-pagination">
          <button class="fts-page-btn fts-prev" ${l<=1?"disabled":""}>← Prev</button>
          <span class="fts-page-info">Page ${l} / ${o}</span>
          <button class="fts-page-btn fts-next" ${l>=o?"disabled":""}>Next →</button>
        </div>`),i.innerHTML=c,i.querySelectorAll(".fts-entry").forEach(h=>{h.addEventListener("click",b=>{b.preventDefault(),this._navigateToResult(h.dataset.url)})}),(d=i.querySelector(".fts-prev"))==null||d.addEventListener("click",()=>{this._handleFtsPage(this._ftsPage-1)}),(u=i.querySelector(".fts-next"))==null||u.addEventListener("click",()=>{this._handleFtsPage(this._ftsPage+1)}),this._notifyRendered()}_renderFtsFullResults(e,s,i,n,a){var r,c,d,u,h;let l=`<div class="dict-results-summary1">${s.toLocaleString()} result${s!==1?"s":""}`;e.length>1&&((c=(r=this._ftsData)==null?void 0:r.books)==null?void 0:c.length)>1&&(l+=' &mdash; <button class="fts-back-btn" id="fts-back-summary">← Back to all books</button>'),l+="</div>";let o=0;for(const b of e){const f=`fts-group-${o++}`,p=o===1;l+=`${this._bookLabel(e,o-1)}
        <div class="dict-book-group ${p?"expanded":""}" id="${f}">
          <button class="dict-book-header" data-group="${f}" aria-expanded="${p}">
            <span class="dict-book-caret">▶</span>
            <span class="dict-book-name pali-text">${b.book_name}</span>
            <span class="dict-book-count">${b.items.length}</span>
          </button>
          <div class="dict-book-body">
            ${b.items.map(g=>{const m=g.slug||"",v=`${this.baseUrl}/${this.lang}/book/${g.book_id}/${m}#${g.para_id}`,A=g.lines||[];let H="";for(const U of A)U.matched&&(H+=`
                  <div class="fts-line-row fts-line-matched">
                    <div class="fts-line-pali pali-text">${U.pali||""}</div>
                    ${U.translation?`<div class="fts-line-trans">${U.translation}</div>`:""}
                  </div>`);return`
                <a href="${v}" class="search-result-item dict-entry fts-entry" data-url="${v}">
                  <div class="fts-para-meta">Paragraph ${g.para_id}</div>
                  ${H}
                </a>`}).join("")}
          </div>
        </div>`}n>1&&(l+=`
        <div class="fts-pagination">
          <button class="fts-page-btn" id="fts-prev" ${i<=1?"disabled":""}>← Prev</button>
          <span class="fts-page-info">Page ${i} / ${n}</span>
          <button class="fts-page-btn" id="fts-next" ${i>=n?"disabled":""}>Next →</button>
        </div>`),this.resultsPanel.innerHTML=l,this.resultsPanel.querySelectorAll(".dict-book-header").forEach(b=>{b.addEventListener("click",()=>{const f=this.resultsPanel.querySelector(`#${CSS.escape(b.dataset.group)}`);if(!f)return;const p=f.classList.contains("expanded");f.classList.toggle("expanded",!p),b.setAttribute("aria-expanded",String(!p))})}),this.resultsPanel.querySelectorAll(".fts-entry").forEach(b=>{b.addEventListener("click",f=>{f.preventDefault(),this._navigateToResult(b.dataset.url)})}),(d=this.resultsPanel.querySelector("#fts-prev"))==null||d.addEventListener("click",()=>{this._handleFtsPage(this._ftsPage-1)}),(u=this.resultsPanel.querySelector("#fts-next"))==null||u.addEventListener("click",()=>{this._handleFtsPage(this._ftsPage+1)}),(h=this.resultsPanel.querySelector("#fts-back-summary"))==null||h.addEventListener("click",()=>{this._renderFtsBookSummary(Y(this._ftsData.books),this._ftsData.total,this._lastQuery)}),this._notifyRendered()}async _handleFtsPage(e){var r,c;const s=this._ftsExpandedBookId;if(!s)return;const i=this.resultsPanel.querySelector(".fts-book-results.expanded");if(!i)return;i.innerHTML='<div class="hd-loading">Loading…</div>';const n=new URLSearchParams({q:this._lastQuery,book_id:s,page:e,limit:30,lang:this.lang}),{pitakas:a,layers:l}=this.bookFilter.getFilterParams();a.length&&n.set("pitakas",a.join(",")),l.length&&n.set("layers",l.join(","));const o=await this._apiFetch(`${this.baseUrl}/api/fts_search?${n}`);if(o&&((r=o.results)!=null&&r.length)){this._ftsData=o,this._ftsPage=e;const d=(c=i.closest(".fts-book-card-wrap"))==null?void 0:c.querySelector(".fts-book-card"),u=(d==null?void 0:d.dataset.bookName)||s;this._renderPerBookView(o,u,i)}}_notifyRendered(){this.onRenderResults&&this.onRenderResults()}_toRoman(e){if(!e)return e;try{const s=K.convertFromMixed(e);return K.convert(s,z.RO).trim()||e}catch{return e}}_navigateToResult(e){this._lastSelectedUrl=e;try{const s=localStorage.getItem("epitaka_settings_v3"),i=s?JSON.parse(s):{};i.paliScript||localStorage.setItem("epitaka_settings_v3",JSON.stringify({...i,paliScript:this.defaultPaliScript}))}catch{}this.onResultSelect(e)}async _apiFetch(e){try{return await(await fetch(e)).json()}catch{return null}}_getLayoutMode(){try{return JSON.parse(localStorage.getItem("epitaka_settings_v3")||"{}").layout==="sidebyside"?"sidebyside":"stacked"}catch{return"stacked"}}_escapeHtml(e){return e?e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"):""}_escapeAttr(e){return e?e.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"):""}}function te(t){return t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function As(t){return String(t??"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/'/g,"&#39;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}const Ie="epitaka_sidebar_state";function Ps(t){try{sessionStorage.setItem(Ie,JSON.stringify(t))}catch{}}function Te(){try{const t=sessionStorage.getItem(Ie);return t?JSON.parse(t):null}catch{return null}}function qe(){try{sessionStorage.removeItem(Ie)}catch{}}const Ae="epitaka_sidebar_pin";function It(t){try{localStorage.setItem(Ae,JSON.stringify(t))}catch{}}function Tt(){try{const t=localStorage.getItem(Ae);return t?JSON.parse(t):null}catch{return null}}function Cs(){try{localStorage.removeItem(Ae)}catch{}}const{baseUrl:D="",lang:Z="en"}=window.BOOK_CONFIG||{},Rs=["Vinaya","Suttanta","Sutta","Abhidhamma"],qt=["library","search","toc","outline","dict"],At={library:"Library",search:"Search",toc:"Table of Contents",outline:"Outline",dict:"Dictionary"},ze={library:k("library",20),search:k("search",20),toc:k("list",20),outline:k("outline",20),dict:k("dict",20)},Bs=[{panel:"library",label:"Library",key:"l"},{panel:"search",label:"Search"},{panel:"toc",label:"Table of contents",key:"c"},{panel:"outline",label:"Outline",key:"o"},{panel:"dict",label:"Dictionary",key:"d"}],pe=["toc","outline"];var nt,it;const Pt=((it=(nt=Te())==null?void 0:nt.search)==null?void 0:it.typeId)||P[0].id,N={searchRow:"sb-search-row",searchInputWrap:"sb-search-input-wrap",typeBtn:"sb-search-type-btn",typeMenu:"sb-search-type-menu",searchInput:"sb-search-input",suggestions:"sb-search-suggestions",goBtn:"sb-search-go",resultsPanel:"sb-results-panel",filterWrap:"sb-filter-wrap"};let j,T,W,Ct,Rt,$,se=null,x="",J="library";function mn({bookId:t=""}={}){return j||(x=t,Ms(),as(),ke(),Ns(),Ds(),Us(),js(),Zs(),zs(),Ws(),at({openPanel:I,lookup:e=>{I("dict"),rs(e)}}),Nt("Panels",[{keys:["l"],label:"Library",run:()=>ve("library")},{keys:["d"],label:"Dictionary",run:()=>ve("dict")}]),Fs()),We}function ve(t){J===t&&T.classList.contains("open")?q():I(t)}const We={openPanel:I,toggle:ve,close:q,isOpen:()=>T.classList.contains("open")};function Ms(){j=document.createElement("div"),j.id="sb-root",j.innerHTML=`
    <nav id="sb-activity" aria-label="Sidebar">
      ${Bs.filter(t=>x||!pe.includes(t.panel)).map(t=>`
        <button type="button" class="sb-activity-btn" data-panel="${t.panel}"
                aria-label="${t.label}" title="${t.label}${t.key&&(x||!pe.includes(t.panel))?` (${t.key})`:""}">${ze[t.panel]}</button>
      `).join("")}
    </nav>

    <div id="sb-drawer" role="complementary" aria-labelledby="sb-panel-title">
      <div id="sb-drawer-header">
        <span id="sb-panel-title">Library</span>
        <div class="sb-header-actions">
          <button type="button" id="sb-size-btn" aria-expanded="false" aria-controls="sb-size"
                  aria-label="Text size and dictionaries" title="Text size and dictionaries"><span>A</span>A</button>
          <button type="button" id="sb-pin" aria-label="Pin sidebar open"
                  title="Keep sidebar open" aria-pressed="false">${k("pin",16)}</button>
          <button type="button" id="sb-close" aria-label="Close sidebar">${k("close",16)}</button>
        </div>
      </div>

      <div id="sb-size" role="dialog" aria-label="Sidebar settings" hidden>
        <div class="sb-size-head"><span>Text size</span><output></output></div>
        <div class="sb-size-row">
          <button type="button" data-step="-10" aria-label="Smaller text">A</button>
          <input type="range" min="80" max="180" step="10" aria-label="Text size in percent">
          <button type="button" data-step="10" aria-label="Larger text">A</button>
        </div>
        <button type="button" class="sb-size-reset" data-size-reset>Reset</button>
        <div id="sb-dict-settings" hidden></div>
      </div>

      <div id="sb-tabs" role="tablist" aria-label="Sidebar panels">
        ${qt.filter(t=>x||!pe.includes(t)).map(t=>`
          <button type="button" class="sb-tab" data-panel="${t}"
                  role="tab" aria-selected="false"
                  title="${At[t]}">${ze[t]}</button>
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
          ${Ts(N,Pt)}
          <div id="sb-filter-wrap"></div>
        </div>
        <div id="sb-results-panel"></div>
      </div>

      <div id="sb-panel-toc" class="sb-panel" role="tabpanel">
        <div class="sb-toc-head">
          <a id="sb-toc-outline" class="sb-outline-link"
             href="${D}/en/book/${x}/outline">${k("outline",16)} Outline of this book</a>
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
  `,document.body.appendChild(j),W=document.createElement("div"),W.id="sb-backdrop",document.body.appendChild(W),T=document.getElementById("sb-drawer"),Ct=document.getElementById("sb-activity"),Rt=document.getElementById("sb-panel-title"),$=document.getElementById("toc-toggle-btn")}async function Fs(){var i,n;const t=await Ks(),e=(t==null?void 0:t.hierarchy)||{};se=new qs({baseUrl:D,lang:Z,hierarchy:e,ids:N,initialState:{searchTypeId:Pt},onResultSelect:a=>{Ps({panel:"search",search:se.getState()}),window.location.href=a},onShowResults:()=>Hs(),onShowBooks:()=>Os()}),se.bind(),Vs((t==null?void 0:t.menu)||{});const s=Te();(i=s==null?void 0:s.search)!=null&&i.query?(I("search"),se.restore(s.search)):G()&&I(((n=Tt())==null?void 0:n.panel)||"library"),qe()}function I(t){qt.includes(t)||(t="library"),J=t,G()&&It({pinned:!0,panel:t}),document.querySelectorAll("#sb-root .sb-panel").forEach(e=>e.classList.toggle("active",e.id===`sb-panel-${t}`)),document.querySelectorAll("#sb-root .sb-activity-btn").forEach(e=>e.classList.toggle("active",e.dataset.panel===t)),document.querySelectorAll("#sb-root .sb-tab").forEach(e=>{const s=e.dataset.panel===t;e.classList.toggle("active",s),e.setAttribute("aria-selected",String(s))}),Rt.textContent=At[t],t==="outline"&&tn(),t==="toc"&&en(),T.classList.add("open"),W.classList.add("show"),document.body.classList.add("sb-drawer-open"),$==null||$.setAttribute("aria-expanded","true"),requestAnimationFrame(()=>{if(window.innerWidth<768)return;const e=t==="search"?document.getElementById(N.searchInput):t==="toc"?document.getElementById("toc-search"):t==="dict"?document.getElementById("dict-word-input"):document.getElementById("sb-library-filter");e==null||e.focus({preventScroll:!0})})}function q(){var t;T.classList.remove("open"),W.classList.remove("show"),document.body.classList.remove("sb-drawer-open"),$==null||$.setAttribute("aria-expanded","false"),(t=document.activeElement)!=null&&t.closest("#sb-root")&&($==null||$.focus())}function Hs(){var t,e;(t=document.getElementById(N.resultsPanel))==null||t.classList.add("active"),(e=document.getElementById(N.filterWrap))==null||e.classList.add("show")}function Os(){var t,e;(t=document.getElementById(N.resultsPanel))==null||t.classList.remove("active"),(e=document.getElementById(N.filterWrap))==null||e.classList.remove("show")}function Ns(){$==null||$.addEventListener("click",t=>{var s;if(t.preventDefault(),t.stopPropagation(),T.classList.contains("open")){q();return}const e=Te();I((s=e==null?void 0:e.search)!=null&&s.query?"search":"library")})}function Ds(){Ct.addEventListener("click",t=>{const e=t.target.closest(".sb-activity-btn");if(!e)return;const s=e.dataset.panel;s===J&&T.classList.contains("open")&&s!=="dict"&&!G()?q():I(s)}),document.getElementById("sb-tabs").addEventListener("click",t=>{const e=t.target.closest(".sb-tab");e&&I(e.dataset.panel)}),document.getElementById("sb-pin").addEventListener("click",t=>{t.stopPropagation(),G()?(Cs(),ke(),q()):(It({pinned:!0,panel:J}),ke())}),document.getElementById("sb-close").addEventListener("click",q),window.addEventListener("epitaka:jump",()=>{window.innerWidth<768&&q()})}function G(){var t;return!!((t=Tt())!=null&&t.pinned)}function ke(){const t=document.getElementById("sb-pin"),e=G();t==null||t.classList.toggle("active",e),t==null||t.setAttribute("aria-pressed",String(e)),t==null||t.setAttribute("aria-label",e?"Unpin sidebar":"Pin sidebar open"),t==null||t.setAttribute("title",e?"Unpin sidebar":"Keep sidebar open"),document.body.classList.toggle("sb-pinned",e)}function Us(){W.addEventListener("click",q),document.addEventListener("click",t=>{if(!G()&&T.classList.contains("open")){const e=t.target;!t.composedPath().includes(j)&&!e.closest("#toc-toggle-btn")&&!e.closest(":is(.para-group, .par-line) .pali-text")&&q()}})}function js(){document.addEventListener("keydown",t=>{t.key==="Escape"&&T.classList.contains("open")&&q()})}const Ke="epitaka_sidebar_width",Ve=240,Ge=600;function zs(){const t=document.getElementById("sb-resize-handle");if(!t)return;try{const a=parseInt(localStorage.getItem(Ke));a>=Ve&&a<=Ge&&document.documentElement.style.setProperty("--sb-width",a+"px")}catch{}let e,s;t.addEventListener("mousedown",a=>{a.preventDefault(),e=a.clientX,s=T.offsetWidth,document.body.classList.add("sb-resizing"),document.addEventListener("mousemove",i),document.addEventListener("mouseup",n)});function i(a){const l=a.clientX-e,o=Math.min(Ge,Math.max(Ve,s+l));document.documentElement.style.setProperty("--sb-width",o+"px")}function n(){document.body.classList.remove("sb-resizing"),document.removeEventListener("mousemove",i),document.removeEventListener("mouseup",n);try{const a=parseInt(getComputedStyle(document.documentElement).getPropertyValue("--sb-width"));a&&localStorage.setItem(Ke,String(a))}catch{}}}const Ye="epitaka_sidebar_text";function Ws(){const t=document.getElementById("sb-size-btn"),e=document.getElementById("sb-size"),s=e.querySelector("input"),i=document.getElementById("sb-dict-settings"),n=Zt(i,{onSources:hs,onOpenMode:vs});let a=100;function l(c){a=Math.min(+s.max,Math.max(+s.min,Number(c)||100)),s.value=a,e.querySelector("output").textContent=`${a}%`,e.querySelector('[data-step="-10"]').disabled=a<=+s.min,e.querySelector('[data-step="10"]').disabled=a>=+s.max,T.style.setProperty("--sb-scale",a/100)}function o(c){l(c),oe(localStorage,Ye,a)}function r(c){c&&(i.hidden=J!=="dict",i.hidden||n.render()),e.hidden=!c,t.setAttribute("aria-expanded",String(c)),c&&s.focus({preventScroll:!0})}l(_e(localStorage,Ye,100)),t.addEventListener("click",()=>r(e.hidden)),s.addEventListener("input",()=>o(s.value)),e.addEventListener("click",c=>{const d=c.target.closest("[data-step]");d?o(a+Number(d.dataset.step)):c.target.closest("[data-size-reset]")&&o(100)}),document.addEventListener("keydown",c=>{c.key!=="Escape"||e.hidden||(c.preventDefault(),c.stopPropagation(),r(!1),t.focus())},!0),document.addEventListener("pointerdown",c=>{!e.hidden&&!e.contains(c.target)&&!t.contains(c.target)&&r(!1)}),document.addEventListener("click",c=>{c.target.closest("[data-open-dictionary-settings]")&&(document.getElementById("settings-modal").classList.remove("show"),setTimeout(()=>{I("dict"),r(!0)}))})}async function Ks(){try{const t=await fetch(`${D}/api/menu?lang=${encodeURIComponent(Z)}`);if(!t.ok)throw new Error(`HTTP ${t.status}`);return await t.json()}catch(t){return console.warn("[sidebar] failed to load menu",t),{menu:{},hierarchy:{}}}}function Vs(t){const e=document.getElementById("sb-lib-tabs"),s=document.getElementById("sb-lib-panels");if(!e||!s)return;e.innerHTML="",s.innerHTML="",Gs(t).forEach((n,a)=>{const l=document.createElement("button");l.type="button",l.className="lib-tab"+(a===0?" active":""),l.dataset.tab=String(a),l.setAttribute("role","tab"),l.setAttribute("aria-selected",a===0?"true":"false"),l.textContent=n.label,e.appendChild(l);const o=document.createElement("div");o.className="lib-tab-panel"+(a===0?" active":""),o.dataset.panel=String(a),o.setAttribute("role","tabpanel"),Ys(o,n.data),s.appendChild(o)}),e.addEventListener("click",n=>{const a=n.target.closest(".lib-tab");if(!a)return;const l=a.dataset.tab;e.querySelectorAll(".lib-tab").forEach(o=>{o.classList.toggle("active",o===a),o.setAttribute("aria-selected",o===a?"true":"false")}),s.querySelectorAll(".lib-tab-panel").forEach(o=>o.classList.toggle("active",o.dataset.panel===l))}),s.querySelectorAll(".book-nikaya-title").forEach(n=>{n.addEventListener("click",()=>{var a;n.classList.toggle("open"),(a=n.nextElementSibling)==null||a.classList.toggle("open")})}),Js()}function Gs(t){const e=Object.keys(t),s=[];for(const n of["Mūla","Aṭṭhakathā","Ṭīkā"])e.includes(n)&&s.push({label:n,data:t[n]});const i=e.filter(n=>!["Mūla","Aṭṭhakathā","Ṭīkā"].includes(n));if(i.length){const n={};for(const a of i)Object.assign(n,t[a]||{});s.push({label:"Añña",data:n})}return s}function Ys(t,e){if(!e||typeof e!="object")return;const s=Object.keys(e).sort((i,n)=>{const a=l=>{const o=Rs.findIndex(r=>l.includes(r));return o===-1?99:o};return a(i)-a(n)});for(const i of s){const n=document.createElement("div");n.className="lib-pitaka-group";const a=document.createElement("div");a.className="lib-pitaka-title pali-text",a.textContent=i,n.appendChild(a);const l=document.createElement("div");l.className="lib-pitaka-content",Qs(l,e[i]),n.appendChild(l),t.appendChild(n)}}function Qs(t,e){if(!(!e||typeof e!="object")){if(e[""]){const s=document.createElement("div");s.className="book-nikaya flat-group";const i=document.createElement("ol");i.className="book-nikaya-list open",Qe(i,e[""]),s.appendChild(i),t.appendChild(s)}for(const[s,i]of Dt(e)){if(s==="")continue;const n=document.createElement("div");n.className="book-nikaya";const a=document.createElement("div");a.className="book-nikaya-title pali-text",a.innerHTML=`${Ft(s)} <span class="nikaya-chevron" aria-hidden="true">▶</span>`;const l=document.createElement("ol");l.className="book-nikaya-list",Qe(l,i),n.append(a,l),t.appendChild(n)}}}function Qe(t,e){Array.isArray(e)&&e.forEach(([s,i])=>{const n=document.createElement("li");n.appendChild(Xs([s,i])),t.appendChild(n)})}function Xs([t,e]){const s=document.createElement("a");return s.className="book-entry pali-text"+(t===x?" current":""),s.href=`${D}/${Z}/book/${t}`,s.dataset.bookId=t,s.innerHTML=`<span class="book-name pali-text">${Ft(e)}</span>`,s.addEventListener("click",()=>qe()),s}function Js(){const t=document.getElementById("sb-library-filter"),e=document.getElementById("sb-lib-panels");if(!t||!e)return;const s=[...e.querySelectorAll(".book-entry")],i=s.map(a=>ie(a.textContent||"").toLowerCase()),n=s.map(a=>a.closest("li"));t.addEventListener("input",()=>{const a=ie(t.value).toLowerCase();s.forEach((o,r)=>{const c=!a||i[r].includes(a);o.style.display=c?"":"none",n[r]&&(n[r].style.display=c?"":"none")}),e.querySelectorAll(".book-nikaya").forEach(o=>{var d;const r=[...o.querySelectorAll(".book-entry")].some(u=>u.style.display!=="none");if(o.style.display=!a||r?"":"none",!a||!r)return;const c=o.querySelector(".book-nikaya-list");c&&(c.classList.add("open"),(d=c.previousElementSibling)==null||d.classList.add("open"))}),e.querySelectorAll(".lib-pitaka-group").forEach(o=>{const r=[...o.querySelectorAll(".book-entry")].some(c=>c.style.display!=="none");o.style.display=!a||r?"":"none"});const l=document.getElementById("sb-lib-tabs");e.querySelectorAll(".lib-tab-panel").forEach((o,r)=>{const c=[...o.querySelectorAll(".book-entry")].some(u=>u.style.display!=="none");o.style.display=!a||c?"":"none";const d=l==null?void 0:l.querySelector(`.lib-tab[data-tab="${r}"]`);d&&d.classList.toggle("has-match",!!a&&c)}),e.querySelectorAll("li").forEach(o=>{const r=[...o.querySelectorAll(".book-entry")].some(c=>c.style.display!=="none");o.style.display=r?"":"none"})})}function Zs(){var s,i;const t=document.getElementById("toc-list"),e=document.getElementById("toc-search");if(!x){(s=document.getElementById("sb-toc-outline"))==null||s.remove();const n=document.createElement("li");n.className="sb-outline-empty",n.innerHTML='Open a book from the Library to browse its contents. <button type="button" id="sb-toc-open-lib" class="sb-outline-full" style="margin:0.4rem 0 0">Open Library</button>',t.appendChild(n),(i=n.querySelector("#sb-toc-open-lib"))==null||i.addEventListener("click",()=>I("library"));return}we(e,{mode:"both",onConvert:n=>{e.value=n,e.dispatchEvent(new Event("input"))}}),e.addEventListener("input",Bt),t.addEventListener("click",n=>{const a=n.target.closest(".toc-item");a&&Xe(a)}),t.addEventListener("keydown",n=>{const a=n.target.closest(".toc-item");a&&(n.key==="Enter"||n.key===" ")&&(n.preventDefault(),Xe(a))}),window.addEventListener("epitaka:section",Mt)}let M=null,he=!1;async function en(){const t=document.getElementById("toc-list");if(!(M||he||!x)){he=!0,t.innerHTML='<li class="sb-outline-loading">Loading contents…</li>';try{const e=await fetch(`${D}/api/book/${encodeURIComponent(x)}/toc?lang=${encodeURIComponent(Z)}`);if(!e.ok)throw new Error(`HTTP ${e.status}`);const s=await e.json();let i="";for(const a of[...s].reverse())a[4]&&(i=a[3]),a.push(i||a[3]);const n=document.body.dataset.serverScript||"ro";t.innerHTML=s.map(([a,l,o,,,r])=>`
      <li><div class="toc-item" role="button" tabindex="0" data-para-id="${a}" data-level="${l}" data-slug="${y(r)}"><span class="toc-item-text pali-text" data-pali-script="${n}">${y(o)}</span></div></li>`).join(""),M=[...t.querySelectorAll(".toc-item")].map((a,l)=>({el:a,text:ie(s[l][2]||"").toLowerCase()})),Bt(),Mt()}catch{t.innerHTML='<li class="sb-outline-empty">The contents could not be loaded. Open the panel again to retry.</li>'}he=!1}}function Bt(){const t=ie(document.getElementById("toc-search").value).toLowerCase();M==null||M.forEach(({el:e,text:s})=>{e.closest("li").style.display=!t||s.includes(t)?"":"none"})}function Xe(t){window.innerWidth<768&&q(),qe();const e=bt(t.dataset.paraId);e?e.scrollIntoView({behavior:"instant",block:"start"}):window.location.href=`${D}/${Z}/book/${encodeURIComponent(x)}/${encodeURIComponent(t.dataset.slug)}`}function Mt(){M==null||M.forEach(({el:t})=>{const e=Number(t.dataset.paraId)===ts();t.classList.toggle("active",e),e&&T.classList.contains("open")&&t.scrollIntoView({block:"nearest"})})}let ge=!1,fe=!1;function tn(){var i;if(ge||fe)return;const t=document.getElementById("sb-outline-tree"),e=document.getElementById("sb-outline-loading"),s=document.getElementById("sb-outline-full");if(!(!t||!e)){if(!x){e.style.display="none",s&&(s.style.display="none"),t.innerHTML="";const n=document.createElement("div");n.className="sb-outline-empty",n.innerHTML='The outline shows every section of the open book with its study guide. <button type="button" id="sb-outline-open-lib" class="sb-outline-full" style="margin:0.5rem 0.7rem 0">Open Library</button>',t.appendChild(n),(i=n.querySelector("#sb-outline-open-lib"))==null||i.addEventListener("click",()=>I("library")),ge=!0;return}fe=!0,fetch(`${D}/api/outline/${encodeURIComponent(x)}`).then(n=>{if(!n.ok)throw new Error(`HTTP ${n.status}`);return n.json()}).then(n=>{e.style.display="none",n.outline_url&&s&&(s.href=n.outline_url,s.style.display=""),sn(t,n.groups||[]),ge=!0}).catch(n=>{console.warn("[sidebar] outline failed",n),e.textContent="Outline unavailable."}).finally(()=>{fe=!1})}}function sn(t,e){if(t.innerHTML="",!e.length){const s=document.createElement("div");s.className="sb-outline-empty",s.textContent="No sections found for this book.",t.appendChild(s);return}e.forEach((s,i)=>{const n=document.createElement("div");n.className="sb-outline-vagga";const a=(s.suttas||[]).reduce((c,d)=>c+(d.sections||[]).length,0),l=document.createElement("div");l.className="sb-outline-vagga-title open",l.setAttribute("role","button"),l.setAttribute("tabindex","0"),l.innerHTML='<span></span><span class="sb-caret">▾</span>',l.querySelector("span").textContent=`${s.title||""} (${a})`;const o=document.createElement("div");o.className="sb-outline-vagga-body open",(s.suttas||[]).forEach(c=>{if(c.title){const u=document.createElement("div");u.className="sb-outline-sutta-title",u.textContent=c.title,o.appendChild(u)}const d=document.createElement("ul");d.className="sb-outline-list",(c.sections||[]).forEach(u=>{const h=document.createElement("li");h.className="sb-outline-item";const b=document.createElement("a");if(b.className="sb-outline-item-link",b.textContent=u.title||"Section",b.href=u.book_url||"#",u.book_url&&(b.target="_blank",b.rel="noopener noreferrer"),h.appendChild(b),u.study_url){const f=document.createElement("a");f.className="sb-outline-study",f.href=u.study_url,f.target="_blank",f.rel="noopener noreferrer",f.title=u.study_title||"Study guide",f.setAttribute("aria-label","Study guide"),f.innerHTML=k("book",16),h.appendChild(f)}d.appendChild(h)}),o.appendChild(d)});const r=()=>{l.classList.toggle("open"),o.classList.toggle("open")};l.addEventListener("click",r),l.addEventListener("keydown",c=>{(c.key==="Enter"||c.key===" ")&&(c.preventDefault(),r())}),n.append(l,o),t.appendChild(n)})}function Ft(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}const nn=[["light","Light"],["sepia","Sepia"],["dark","Dark"],["system","Auto"]],be={paliColor:["#000000","#5b2d0e","#8b1e1e","#14532d","#1e3a8a"],transColor:["#1e3a5f","#2d2420","#6b3f1d","#14532d","#5b21b6"]},Je={"#000000":"Black","#5b2d0e":"Brown","#8b1e1e":"Red","#14532d":"Green","#1e3a8a":"Blue","#1e3a5f":"Navy","#2d2420":"Dark grey","#6b3f1d":"Brown","#5b21b6":"Purple"},Ze=14,et=32;function yn({openFull:t,onApply:e}){const{lang:s}=Ut(),i=document.querySelector(".topbar-more__toggle");let n=null;const a=(f,p,g="")=>`
    <div class="qs-seg ${g}">${p.map(([m,v,A=""])=>`
      <label ${A}><input type="radio" name="${f}" value="${m}"><span>${v}</span></label>`).join("")}</div>`,l=(f,p)=>`
    <div class="qs-row" role="radiogroup" aria-label="${p} colour"><span class="qs-name">${p}</span>
      <div class="qs-swatches">${be[f].map(g=>`
        <label title="${Je[g]}"><input type="radio" name="qs-${f}" value="${g}" aria-label="${Je[g]}"><span></span></label>`).join("")}
        <label class="qs-custom" title="Other colour"><input type="color" data-custom="${f}" aria-label="Other ${p} colour"><span>+</span></label>
      </div></div>`;function o(){const f=[...document.querySelectorAll(".lang-dropdown__item")];n=document.createElement("div"),n.className="qs",n.id="quick-settings",n.tabIndex=-1,n.setAttribute("role","dialog"),n.setAttribute("aria-label","Reading settings"),n.innerHTML=`
      <div class="qs-head"><span>Reading settings</span>
        <button type="button" class="qs-close" aria-label="Close">${k("close",16)}</button></div>
      <div class="qs-body">
        <div class="qs-size">
          <button type="button" data-step="-1" aria-label="Smaller text">A</button>
          <input type="range" min="${Ze}" max="${et}" step="1" name="qs-size" aria-label="Text size">
          <button type="button" data-step="1" aria-label="Larger text">A</button>
          <output></output>
        </div>
        <fieldset><legend>Font</legend>
          ${a("qs-font",Object.entries(jt).map(([p,g])=>[p,g,`data-font="${p}"`]),"qs-fonts")}
        </fieldset>
        <fieldset><legend>Theme</legend>
          ${a("qs-theme",nn.map(([p,g])=>[p,g,`data-swatch="${p}"`]),"qs-themes")}
        </fieldset>
        <fieldset><legend>Text colour</legend>
          ${l("paliColor","Pāli")}${l("transColor","Translation")}
        </fieldset>
        <fieldset><legend>Show</legend>
          ${a("qs-show",[["both","Both"],["pali","Pāli"],["translation","Translation"]])}
          ${a("qs-layout",[["stacked","Stacked"],["sidebyside","Side by side"]])}
        </fieldset>
        ${f.length?`<label class="qs-row"><span class="qs-name">Translation language</span>
          <select name="qs-lang">${f.map((p,g)=>{var m;return`<option value="${g}" ${p.classList.contains("selected")?"selected":""}>${y(((m=p.querySelector(".lang-native"))==null?void 0:m.textContent)||p.textContent.trim())}</option>`}).join("")}</select></label>`:""}
        <button type="button" class="qs-keys" data-open-shortcuts>${k("keyboard")} Keyboard shortcuts <kbd>?</kbd></button>
      </div>
      <div class="qs-foot">
        <button type="button" class="qs-reset">Reset</button>
        <button type="button" class="qs-more">More settings ${k("right",16)}</button>
      </div>`,document.body.appendChild(n),n.addEventListener("input",p=>{const{name:g,value:m,dataset:v}=p.target;g==="qs-size"?r({fontSize:+m}):g==="qs-font"?r({readerFont:m}):g==="qs-theme"?(Ce(m),r({})):g==="qs-paliColor"?r({paliColor:m}):g==="qs-transColor"?r({transColor:m}):v.custom?r({[v.custom]:m}):g==="qs-show"?r({pali:m!=="translation",translation:m!=="pali"},!0):g==="qs-layout"?r({layout:m},!0):g==="qs-lang"&&f[m].click()}),n.addEventListener("click",p=>{const g=p.target.closest("[data-step]");if(g){const m=(parseInt(L(s).fontSize,10)||22)+Number(g.dataset.step);r({fontSize:Math.min(et,Math.max(Ze,m))})}else if(p.target.closest(".qs-close"))h();else if(p.target.closest(".qs-keys"))h();else if(p.target.closest(".qs-more"))h(),t();else if(p.target.closest(".qs-reset")){const{fontSize:m,readerFont:v,paliColor:A,transColor:H,pali:U,translation:Ht,layout:Ot}=ot();Ce("system"),r({fontSize:m,readerFont:v,paliColor:A,transColor:H,pali:U,translation:Ht,layout:Ot},!0)}})}function r(f,p=!1){const g={...L(s),...f};me(g),zt(g),p&&(e==null||e()),c()}function c(){if(!n)return;const f=L(s),p=(g,m)=>n.querySelectorAll(`[name="${g}"]`).forEach(v=>{v.checked=v.value===m});n.querySelector('[name="qs-size"]').value=f.fontSize,n.querySelector("output").textContent=f.fontSize,p("qs-font",f.readerFont),p("qs-theme",Wt()),p("qs-show",f.pali&&f.translation?"both":f.translation?"translation":"pali"),p("qs-layout",f.layout),n.querySelectorAll('[name="qs-layout"]').forEach(g=>{g.disabled=!(f.pali&&f.translation)});for(const g of Object.keys(be)){const m=String(f[g]).toLowerCase();p(`qs-${g}`,m),n.querySelectorAll(`[name="qs-${g}"]`).forEach(H=>{H.nextElementSibling.style.background=Re(g,H.value)});const v=n.querySelector(`[data-custom="${g}"]`),A=!be[g].includes(m);v.value=m,v.parentElement.classList.toggle("on",A),v.nextElementSibling.style.background=A?Re(g,m):""}}const d=()=>!!(n!=null&&n.classList.contains("open"));function u(){n||o(),c(),n.classList.add("open"),n.focus({preventScroll:!0})}function h({refocus:f=!1}={}){n==null||n.classList.remove("open"),f&&(i==null||i.focus())}document.addEventListener("click",f=>{d()&&!n.contains(f.target)&&h()}),document.addEventListener("keydown",f=>{f.key!=="Escape"||!d()||document.querySelector(".pal-overlay.show, .kb-overlay.show")||(f.stopPropagation(),h({refocus:!0}))},!0),window.addEventListener("epitaka:settings",()=>{d()&&c()});const b=()=>d()?h():u();return at({openSettings:u}),{open:u,close:h,toggle:b}}function vn(){const t=document.querySelector(".lang-dropdown__toggle"),e=document.querySelector(".lang-dropdown__menu");if(!t||!e)return()=>{};const s=e.querySelector(".lang-dropdown__filter"),i=e.querySelector(".lang-dropdown__empty"),n=[...e.querySelectorAll(".lang-dropdown__list > li")],a=()=>{const o=s.value.trim().toLowerCase();let r=0;for(const c of n){const d=!o||(c.dataset.search||c.textContent).toLowerCase().includes(o);c.hidden=!d,d&&r++}i&&(i.hidden=r!==0)},l=()=>{t.setAttribute("aria-expanded","false"),e.classList.remove("open")};return s==null||s.addEventListener("input",a),e.addEventListener("click",o=>o.stopPropagation()),t.addEventListener("click",o=>{var c;o.stopPropagation();const r=!e.classList.contains("open");t.setAttribute("aria-expanded",String(r)),e.classList.toggle("open",r),r&&(s&&(s.value="",a()),(c=e.querySelector(".lang-dropdown__item.selected"))==null||c.scrollIntoView({block:"nearest"}),s==null||s.focus({preventScroll:!0}))}),document.addEventListener("click",l),document.addEventListener("keydown",o=>{o.key==="Escape"&&l()}),l}function kn(){const t=[...document.querySelectorAll(".ref-dropdown__toggle")],e=(s,i)=>{var n;s.setAttribute("aria-expanded",String(i)),(n=s.nextElementSibling)==null||n.classList.toggle("open",i)};for(const s of t)s.addEventListener("click",i=>{i.stopPropagation(),e(s,s.getAttribute("aria-expanded")!=="true")});document.addEventListener("click",()=>t.forEach(s=>e(s,!1)))}export{je as L,Ue as P,gn as a,un as b,ts as c,bn as d,hn as e,is as f,cn as g,rn as h,dn as i,ln as j,mn as k,pn as l,yn as m,vn as n,fn as o,ns as p,kn as q,hs as r,bt as s,ss as t};
