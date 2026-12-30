import{l as Ve,s as Ai,a as mn,b as gn,c as Zr,d as es,e as ts,r as ns,f as is,g as Pi,o as rs,p as ss}from"./settings-U9dsO7Tg.chunk.js";import{s as Li,c as K,p as ht,l as Ri,e as _t,a as vt,b as Oi,d as Be,f as ye,o as os,g as Qt,h as Re,i as ft,j as as,k as cs,m as ls,r as us,n as ds,q as hs,t as Nn}from"./menus-ruS7uUpG.chunk.js";import{i as he,a as wt,b as fs,e as ee,q as ps,f as Mn}from"./palette-CpoRjtaB.chunk.js";import{i as ms,h as xn}from"./hit-nav-CnielfRa.chunk.js";const gs=()=>{};var Dn={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ni=function(t){const e=[];let n=0;for(let i=0;i<t.length;i++){let r=t.charCodeAt(i);r<128?e[n++]=r:r<2048?(e[n++]=r>>6|192,e[n++]=r&63|128):(r&64512)===55296&&i+1<t.length&&(t.charCodeAt(i+1)&64512)===56320?(r=65536+((r&1023)<<10)+(t.charCodeAt(++i)&1023),e[n++]=r>>18|240,e[n++]=r>>12&63|128,e[n++]=r>>6&63|128,e[n++]=r&63|128):(e[n++]=r>>12|224,e[n++]=r>>6&63|128,e[n++]=r&63|128)}return e},bs=function(t){const e=[];let n=0,i=0;for(;n<t.length;){const r=t[n++];if(r<128)e[i++]=String.fromCharCode(r);else if(r>191&&r<224){const s=t[n++];e[i++]=String.fromCharCode((r&31)<<6|s&63)}else if(r>239&&r<365){const s=t[n++],o=t[n++],a=t[n++],c=((r&7)<<18|(s&63)<<12|(o&63)<<6|a&63)-65536;e[i++]=String.fromCharCode(55296+(c>>10)),e[i++]=String.fromCharCode(56320+(c&1023))}else{const s=t[n++],o=t[n++];e[i++]=String.fromCharCode((r&15)<<12|(s&63)<<6|o&63)}}return e.join("")},Mi={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();const n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let r=0;r<t.length;r+=3){const s=t[r],o=r+1<t.length,a=o?t[r+1]:0,c=r+2<t.length,l=c?t[r+2]:0,d=s>>2,p=(s&3)<<4|a>>4;let _=(a&15)<<2|l>>6,g=l&63;c||(g=64,o||(_=64)),i.push(n[d],n[p],n[_],n[g])}return i.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(Ni(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):bs(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();const n=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let r=0;r<t.length;){const s=n[t.charAt(r++)],a=r<t.length?n[t.charAt(r)]:0;++r;const l=r<t.length?n[t.charAt(r)]:64;++r;const p=r<t.length?n[t.charAt(r)]:64;if(++r,s==null||a==null||l==null||p==null)throw new ys;const _=s<<2|a>>4;if(i.push(_),l!==64){const g=a<<4&240|l>>2;if(i.push(g),p!==64){const y=l<<6&192|p;i.push(y)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}};class ys extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const _s=function(t){const e=Ni(t);return Mi.encodeByteArray(e,!0)},xi=function(t){return _s(t).replace(/\./g,"")},Di=function(t){try{return Mi.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function vs(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ws=()=>vs().__FIREBASE_DEFAULTS__,Is=()=>{if(typeof process>"u"||typeof Dn>"u")return;const t=Dn.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},ks=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=t&&Di(t[1]);return e&&JSON.parse(e)},bn=()=>{try{return gs()||ws()||Is()||ks()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},Es=t=>{var e,n;return(n=(e=bn())==null?void 0:e.emulatorHosts)==null?void 0:n[t]},$i=()=>{var t;return(t=bn())==null?void 0:t.config},Ui=t=>{var e;return(e=bn())==null?void 0:e[`_${t}`]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ss{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,i)=>{n?this.reject(n):this.resolve(i),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,i))}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function B(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Ts(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(B())}function Cs(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function As(){const t=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof t=="object"&&t.id!==void 0}function Ps(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Ls(){const t=B();return t.indexOf("MSIE ")>=0||t.indexOf("Trident/")>=0}function Rs(){try{return typeof indexedDB=="object"}catch{return!1}}function Os(){return new Promise((t,e)=>{try{let n=!0;const i="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(i);r.onsuccess=()=>{r.result.close(),n||self.indexedDB.deleteDatabase(i),t(!0)},r.onupgradeneeded=()=>{n=!1},r.onerror=()=>{var s;e(((s=r.error)==null?void 0:s.message)||"")}}catch(n){e(n)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ns="FirebaseError";class ke extends Error{constructor(e,n,i){super(n),this.code=e,this.customData=i,this.name=Ns,Object.setPrototypeOf(this,ke.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,et.prototype.create)}}class et{constructor(e,n,i){this.service=e,this.serviceName=n,this.errors=i}create(e,...n){const i=n[0]||{},r=`${this.service}/${e}`,s=this.errors[e],o=s?Ms(s,i):"Error",a=`${this.serviceName}: ${o} (${r}).`;return new ke(r,a,i)}}function Ms(t,e){return t.replace(xs,(n,i)=>{const r=e[i];return r!=null?String(r):`<${i}?>`})}const xs=/\{\$([^}]+)}/g;function Ds(t){for(const e in t)if(Object.prototype.hasOwnProperty.call(t,e))return!1;return!0}function Fe(t,e){if(t===e)return!0;const n=Object.keys(t),i=Object.keys(e);for(const r of n){if(!i.includes(r))return!1;const s=t[r],o=e[r];if($n(s)&&$n(o)){if(!Fe(s,o))return!1}else if(s!==o)return!1}for(const r of i)if(!n.includes(r))return!1;return!0}function $n(t){return t!==null&&typeof t=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function tt(t){const e=[];for(const[n,i]of Object.entries(t))Array.isArray(i)?i.forEach(r=>{e.push(encodeURIComponent(n)+"="+encodeURIComponent(r))}):e.push(encodeURIComponent(n)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function $s(t,e){const n=new Us(t,e);return n.subscribe.bind(n)}class Us{constructor(e,n){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=n,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(n=>{n.next(e)})}error(e){this.forEachObserver(n=>{n.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,n,i){let r;if(e===void 0&&n===void 0&&i===void 0)throw new Error("Missing Observer.");Bs(e,["next","error","complete"])?r=e:r={next:e,error:n,complete:i},r.next===void 0&&(r.next=qt),r.error===void 0&&(r.error=qt),r.complete===void 0&&(r.complete=qt);const s=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?r.error(this.finalError):r.complete()}catch{}}),this.observers.push(r),s}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let n=0;n<this.observers.length;n++)this.sendOne(n,e)}sendOne(e,n){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{n(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function Bs(t,e){if(typeof t!="object"||t===null)return!1;for(const n of e)if(n in t&&typeof t[n]=="function")return!0;return!1}function qt(){}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ee(t){return t&&t._delegate?t._delegate:t}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function yn(t){try{return(t.startsWith("http://")||t.startsWith("https://")?new URL(t).hostname:t).endsWith(".cloudworkstations.dev")}catch{return!1}}async function Fs(t){return(await fetch(t,{credentials:"include"})).ok}class He{constructor(e,n,i){this.name=e,this.instanceFactory=n,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Se="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Hs{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){const i=new Ss;if(this.instancesDeferred.set(n,i),this.isInitialized(n)||this.shouldAutoInitialize())try{const r=this.getOrInitializeService({instanceIdentifier:n});r&&i.resolve(r)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){const n=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),i=(e==null?void 0:e.optional)??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(r){if(i)return null;throw r}else{if(i)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(js(e))try{this.getOrInitializeService({instanceIdentifier:Se})}catch{}for(const[n,i]of this.instancesDeferred.entries()){const r=this.normalizeInstanceIdentifier(n);try{const s=this.getOrInitializeService({instanceIdentifier:r});i.resolve(s)}catch{}}}}clearInstance(e=Se){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=Se){return this.instances.has(e)}getOptions(e=Se){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:n={}}=e,i=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(i))throw Error(`${this.name}(${i}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const r=this.getOrInitializeService({instanceIdentifier:i,options:n});for(const[s,o]of this.instancesDeferred.entries()){const a=this.normalizeInstanceIdentifier(s);i===a&&o.resolve(r)}return r}onInit(e,n){const i=this.normalizeInstanceIdentifier(n),r=this.onInitCallbacks.get(i)??new Set;r.add(e),this.onInitCallbacks.set(i,r);const s=this.instances.get(i);return s&&e(s,i),()=>{r.delete(e)}}invokeOnInitCallbacks(e,n){const i=this.onInitCallbacks.get(n);if(i)for(const r of i)try{r(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let i=this.instances.get(e);if(!i&&this.component&&(i=this.component.instanceFactory(this.container,{instanceIdentifier:qs(e),options:n}),this.instances.set(e,i),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(i,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,i)}catch{}return i||null}normalizeInstanceIdentifier(e=Se){return this.component?this.component.multipleInstances?e:Se:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function qs(t){return t===Se?void 0:t}function js(t){return t.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vs{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const n=new Hs(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var T;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(T||(T={}));const Ws={debug:T.DEBUG,verbose:T.VERBOSE,info:T.INFO,warn:T.WARN,error:T.ERROR,silent:T.SILENT},zs=T.INFO,Ks={[T.DEBUG]:"log",[T.VERBOSE]:"log",[T.INFO]:"info",[T.WARN]:"warn",[T.ERROR]:"error"},Gs=(t,e,...n)=>{if(e<t.logLevel)return;const i=new Date().toISOString(),r=Ks[e];if(r)console[r](`[${i}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Bi{constructor(e){this.name=e,this._logLevel=zs,this._logHandler=Gs,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in T))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Ws[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,T.DEBUG,...e),this._logHandler(this,T.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,T.VERBOSE,...e),this._logHandler(this,T.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,T.INFO,...e),this._logHandler(this,T.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,T.WARN,...e),this._logHandler(this,T.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,T.ERROR,...e),this._logHandler(this,T.ERROR,...e)}}const Js=(t,e)=>e.some(n=>t instanceof n);let Un,Bn;function Ys(){return Un||(Un=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Xs(){return Bn||(Bn=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Fi=new WeakMap,Zt=new WeakMap,Hi=new WeakMap,jt=new WeakMap,_n=new WeakMap;function Qs(t){const e=new Promise((n,i)=>{const r=()=>{t.removeEventListener("success",s),t.removeEventListener("error",o)},s=()=>{n(_e(t.result)),r()},o=()=>{i(t.error),r()};t.addEventListener("success",s),t.addEventListener("error",o)});return e.then(n=>{n instanceof IDBCursor&&Fi.set(n,t)}).catch(()=>{}),_n.set(e,t),e}function Zs(t){if(Zt.has(t))return;const e=new Promise((n,i)=>{const r=()=>{t.removeEventListener("complete",s),t.removeEventListener("error",o),t.removeEventListener("abort",o)},s=()=>{n(),r()},o=()=>{i(t.error||new DOMException("AbortError","AbortError")),r()};t.addEventListener("complete",s),t.addEventListener("error",o),t.addEventListener("abort",o)});Zt.set(t,e)}let en={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return Zt.get(t);if(e==="objectStoreNames")return t.objectStoreNames||Hi.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return _e(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function eo(t){en=t(en)}function to(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){const i=t.call(Vt(this),e,...n);return Hi.set(i,e.sort?e.sort():[e]),_e(i)}:Xs().includes(t)?function(...e){return t.apply(Vt(this),e),_e(Fi.get(this))}:function(...e){return _e(t.apply(Vt(this),e))}}function no(t){return typeof t=="function"?to(t):(t instanceof IDBTransaction&&Zs(t),Js(t,Ys())?new Proxy(t,en):t)}function _e(t){if(t instanceof IDBRequest)return Qs(t);if(jt.has(t))return jt.get(t);const e=no(t);return e!==t&&(jt.set(t,e),_n.set(e,t)),e}const Vt=t=>_n.get(t);function io(t,e,{blocked:n,upgrade:i,blocking:r,terminated:s}={}){const o=indexedDB.open(t,e),a=_e(o);return i&&o.addEventListener("upgradeneeded",c=>{i(_e(o.result),c.oldVersion,c.newVersion,_e(o.transaction),c)}),n&&o.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),a.then(c=>{s&&c.addEventListener("close",()=>s()),r&&c.addEventListener("versionchange",l=>r(l.oldVersion,l.newVersion,l))}).catch(()=>{}),a}const ro=["get","getKey","getAll","getAllKeys","count"],so=["put","add","delete","clear"],Wt=new Map;function Fn(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Wt.get(e))return Wt.get(e);const n=e.replace(/FromIndex$/,""),i=e!==n,r=so.includes(n);if(!(n in(i?IDBIndex:IDBObjectStore).prototype)||!(r||ro.includes(n)))return;const s=async function(o,...a){const c=this.transaction(o,r?"readwrite":"readonly");let l=c.store;return i&&(l=l.index(a.shift())),(await Promise.all([l[n](...a),r&&c.done]))[0]};return Wt.set(e,s),s}eo(t=>({...t,get:(e,n,i)=>Fn(e,n)||t.get(e,n,i),has:(e,n)=>!!Fn(e,n)||t.has(e,n)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class oo{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(ao(n)){const i=n.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(n=>n).join(" ")}}function ao(t){const e=t.getComponent();return(e==null?void 0:e.type)==="VERSION"}const tn="@firebase/app",Hn="0.15.1";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const fe=new Bi("@firebase/app"),co="@firebase/app-compat",lo="@firebase/analytics-compat",uo="@firebase/analytics",ho="@firebase/app-check-compat",fo="@firebase/app-check",po="@firebase/auth",mo="@firebase/auth-compat",go="@firebase/database",bo="@firebase/data-connect",yo="@firebase/database-compat",_o="@firebase/functions",vo="@firebase/functions-compat",wo="@firebase/installations",Io="@firebase/installations-compat",ko="@firebase/messaging",Eo="@firebase/messaging-compat",So="@firebase/performance",To="@firebase/performance-compat",Co="@firebase/remote-config",Ao="@firebase/remote-config-compat",Po="@firebase/storage",Lo="@firebase/storage-compat",Ro="@firebase/firestore",Oo="@firebase/ai",No="@firebase/firestore-compat",Mo="firebase",xo="12.16.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const nn="[DEFAULT]",Do={[tn]:"fire-core",[co]:"fire-core-compat",[uo]:"fire-analytics",[lo]:"fire-analytics-compat",[fo]:"fire-app-check",[ho]:"fire-app-check-compat",[po]:"fire-auth",[mo]:"fire-auth-compat",[go]:"fire-rtdb",[bo]:"fire-data-connect",[yo]:"fire-rtdb-compat",[_o]:"fire-fn",[vo]:"fire-fn-compat",[wo]:"fire-iid",[Io]:"fire-iid-compat",[ko]:"fire-fcm",[Eo]:"fire-fcm-compat",[So]:"fire-perf",[To]:"fire-perf-compat",[Co]:"fire-rc",[Ao]:"fire-rc-compat",[Po]:"fire-gcs",[Lo]:"fire-gcs-compat",[Ro]:"fire-fst",[No]:"fire-fst-compat",[Oo]:"fire-vertex","fire-js":"fire-js",[Mo]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const It=new Map,$o=new Map,rn=new Map;function qn(t,e){try{t.container.addComponent(e)}catch(n){fe.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function Xe(t){const e=t.name;if(rn.has(e))return fe.debug(`There were multiple attempts to register component ${e}.`),!1;rn.set(e,t);for(const n of It.values())qn(n,t);for(const n of $o.values())qn(n,t);return!0}function qi(t,e){const n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}function Z(t){return t==null?!1:t.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Uo={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},ve=new et("app","Firebase",Uo);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bo{constructor(e,n,i){this._isDeleted=!1,this._options={...e},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=i,this.container.addComponent(new He("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw ve.create("app-deleted",{appName:this._name})}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const nt=xo;function ji(t,e={}){let n=t;typeof e!="object"&&(e={name:e});const i={name:nn,automaticDataCollectionEnabled:!0,...e},r=i.name;if(typeof r!="string"||!r)throw ve.create("bad-app-name",{appName:String(r)});if(n||(n=$i()),!n)throw ve.create("no-options");const s=It.get(r);if(s){if(Fe(n,s.options)&&Fe(i,s.config))return s;throw ve.create("duplicate-app",{appName:r})}const o=new Vs(r);for(const c of rn.values())o.addComponent(c);const a=new Bo(n,i,o);return It.set(r,a),a}function Fo(t=nn){const e=It.get(t);if(!e&&t===nn&&$i())return ji();if(!e)throw ve.create("no-app",{appName:t});return e}function xe(t,e,n){let i=Do[t]??t;n&&(i+=`-${n}`);const r=i.match(/\s|\//),s=e.match(/\s|\//);if(r||s){const o=[`Unable to register library "${i}" with version "${e}":`];r&&o.push(`library name "${i}" contains illegal characters (whitespace or "/")`),r&&s&&o.push("and"),s&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),fe.warn(o.join(" "));return}Xe(new He(`${i}-version`,()=>({library:i,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ho="firebase-heartbeat-database",qo=1,Qe="firebase-heartbeat-store";let zt=null;function Vi(){return zt||(zt=io(Ho,qo,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(Qe)}catch(n){console.warn(n)}}}}).catch(t=>{throw ve.create("idb-open",{originalErrorMessage:t.message})})),zt}async function jo(t){try{const n=(await Vi()).transaction(Qe),i=await n.objectStore(Qe).get(Wi(t));return await n.done,i}catch(e){if(e instanceof ke)fe.warn(e.message);else{const n=ve.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});fe.warn(n.message)}}}async function jn(t,e){try{const i=(await Vi()).transaction(Qe,"readwrite");await i.objectStore(Qe).put(e,Wi(t)),await i.done}catch(n){if(n instanceof ke)fe.warn(n.message);else{const i=ve.create("idb-set",{originalErrorMessage:n==null?void 0:n.message});fe.warn(i.message)}}}function Wi(t){return`${t.name}!${t.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Vo=1024,Wo=30;class zo{constructor(e){this.container=e,this._heartbeatsCache=null;const n=this.container.getProvider("app").getImmediate();this._storage=new Go(n),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){var e,n;try{const r=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),s=Vn();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)==null?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===s||this._heartbeatsCache.heartbeats.some(o=>o.date===s))return;if(this._heartbeatsCache.heartbeats.push({date:s,agent:r}),this._heartbeatsCache.heartbeats.length>Wo){const o=Jo(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(i){fe.warn(i)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const n=Vn(),{heartbeatsToSend:i,unsentEntries:r}=Ko(this._heartbeatsCache.heartbeats),s=xi(JSON.stringify({version:2,heartbeats:i}));return this._heartbeatsCache.lastSentHeartbeatDate=n,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),s}catch(n){return fe.warn(n),""}}}function Vn(){return new Date().toISOString().substring(0,10)}function Ko(t,e=Vo){const n=[];let i=t.slice();for(const r of t){const s=n.find(o=>o.agent===r.agent);if(s){if(s.dates.push(r.date),Wn(n)>e){s.dates.pop();break}}else if(n.push({agent:r.agent,dates:[r.date]}),Wn(n)>e){n.pop();break}i=i.slice(1)}return{heartbeatsToSend:n,unsentEntries:i}}class Go{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Rs()?Os().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const n=await jo(this.app);return n!=null&&n.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return jn(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return jn(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}}function Wn(t){return xi(JSON.stringify({version:2,heartbeats:t})).length}function Jo(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let i=1;i<t.length;i++)t[i].date<n&&(n=t[i].date,e=i);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Yo(t){Xe(new He("platform-logger",e=>new oo(e),"PRIVATE")),Xe(new He("heartbeat",e=>new zo(e),"PRIVATE")),xe(tn,Hn,t),xe(tn,Hn,"esm2020"),xe("fire-js","")}Yo("");var Xo="firebase",Qo="12.16.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */xe(Xo,Qo,"app");function zi(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const Zo=zi,Ki=new et("auth","Firebase",zi());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const kt=new Bi("@firebase/auth");function ea(t,...e){kt.logLevel<=T.WARN&&kt.warn(`Auth (${nt}): ${t}`,...e)}function pt(t,...e){kt.logLevel<=T.ERROR&&kt.error(`Auth (${nt}): ${t}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ne(t,...e){throw wn(t,...e)}function Y(t,...e){return wn(t,...e)}function vn(t,e,n){const i={...Zo(),[e]:n};return new et("auth","Firebase",i).create(e,{appName:t.name})}function Ae(t){return vn(t,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function ta(t,e,n){const i=n;if(!(e instanceof i))throw i.name!==e.constructor.name&&ne(t,"argument-error"),vn(t,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function wn(t,...e){if(typeof t!="string"){const n=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=t.name),t._errorFactory.create(n,...i)}return Ki.create(t,...e)}function I(t,e,...n){if(!t)throw wn(e,...n)}function ue(t){const e="INTERNAL ASSERTION FAILED: "+t;throw pt(e),new Error(e)}function pe(t,e){t||ue(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function sn(){var t;return typeof self<"u"&&((t=self.location)==null?void 0:t.href)||""}function na(){return zn()==="http:"||zn()==="https:"}function zn(){var t;return typeof self<"u"&&((t=self.location)==null?void 0:t.protocol)||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ia(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(na()||As()||"connection"in navigator)?navigator.onLine:!0}function ra(){if(typeof navigator>"u")return null;const t=navigator;return t.languages&&t.languages[0]||t.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class it{constructor(e,n){this.shortDelay=e,this.longDelay=n,pe(n>e,"Short delay should be less than long delay!"),this.isMobile=Ts()||Ps()}get(){return ia()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function In(t,e){pe(t.emulator,"Emulator should always be set here");const{url:n}=t.emulator;return e?`${n}${e.startsWith("/")?e.slice(1):e}`:n}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gi{static initialize(e,n,i){this.fetchImpl=e,n&&(this.headersImpl=n),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;ue("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;ue("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;ue("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const sa={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const oa=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],aa=new it(3e4,6e4);function kn(t,e){return t.tenantId&&!e.tenantId?{...e,tenantId:t.tenantId}:e}async function We(t,e,n,i,r={}){return Ji(t,r,async()=>{let s={},o={};i&&(e==="GET"?o=i:s={body:JSON.stringify(i)});const a=tt({...o,key:t.config.apiKey}).slice(1),c=await t._getAdditionalHeaders();c["Content-Type"]="application/json",t.languageCode&&(c["X-Firebase-Locale"]=t.languageCode);const l={method:e,headers:c,...s};return Cs()||(l.referrerPolicy="strict-origin-when-cross-origin"),t.emulatorConfig&&yn(t.emulatorConfig.host)&&(l.credentials="include"),Gi.fetch()(await Yi(t,t.config.apiHost,n,a),l)})}async function Ji(t,e,n){t._canInitEmulator=!1;const i={...sa,...e};try{const r=new la(t),s=await Promise.race([n(),r.promise]);r.clearNetworkTimeout();const o=await s.json();if("needConfirmation"in o)throw ct(t,"account-exists-with-different-credential",o);if(s.ok&&!("errorMessage"in o))return o;{const a=s.ok?o.errorMessage:o.error.message,[c,l]=a.split(" : ");if(c==="FEDERATED_USER_ID_ALREADY_LINKED")throw ct(t,"credential-already-in-use",o);if(c==="EMAIL_EXISTS")throw ct(t,"email-already-in-use",o);if(c==="USER_DISABLED")throw ct(t,"user-disabled",o);const d=i[c]||c.toLowerCase().replace(/[_\s]+/g,"-");if(l)throw vn(t,d,l);ne(t,d)}}catch(r){if(r instanceof ke)throw r;ne(t,"network-request-failed",{message:String(r)})}}async function ca(t,e,n,i,r={}){const s=await We(t,e,n,i,r);return"mfaPendingCredential"in s&&ne(t,"multi-factor-auth-required",{_serverResponse:s}),s}async function Yi(t,e,n,i){const r=`${e}${n}?${i}`,s=t,o=s.config.emulator?In(t.config,r):`${t.config.apiScheme}://${r}`;return oa.includes(n)&&(await s._persistenceManagerAvailable,s._getPersistenceType()==="COOKIE")?s._getPersistence()._getFinalTarget(o).toString():o}class la{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((n,i)=>{this.timer=setTimeout(()=>i(Y(this.auth,"network-request-failed")),aa.get())})}}function ct(t,e,n){const i={appName:t.name};n.email&&(i.email=n.email),n.phoneNumber&&(i.phoneNumber=n.phoneNumber);const r=Y(t,e,i);return r.customData._tokenResponse=n,r}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ua(t,e){return We(t,"POST","/v1/accounts:delete",e)}async function Et(t,e){return We(t,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Je(t){if(t)try{const e=new Date(Number(t));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function da(t,e=!1){const n=Ee(t),i=await n.getIdToken(e),r=En(i);I(r&&r.exp&&r.auth_time&&r.iat,n.auth,"internal-error");const s=typeof r.firebase=="object"?r.firebase:void 0,o=s==null?void 0:s.sign_in_provider;return{claims:r,token:i,authTime:Je(Kt(r.auth_time)),issuedAtTime:Je(Kt(r.iat)),expirationTime:Je(Kt(r.exp)),signInProvider:o||null,signInSecondFactor:(s==null?void 0:s.sign_in_second_factor)||null}}function Kt(t){return Number(t)*1e3}function En(t){const[e,n,i]=t.split(".");if(e===void 0||n===void 0||i===void 0)return pt("JWT malformed, contained fewer than 3 sections"),null;try{const r=Di(n);return r?JSON.parse(r):(pt("Failed to decode base64 JWT payload"),null)}catch(r){return pt("Caught error parsing JWT payload as JSON",r==null?void 0:r.toString()),null}}function Kn(t){const e=En(t);return I(e,"internal-error"),I(typeof e.exp<"u","internal-error"),I(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ze(t,e,n=!1){if(n)return e;try{return await e}catch(i){throw i instanceof ke&&ha(i)&&t.auth.currentUser===t&&await t.auth.signOut(),i}}function ha({code:t}){return t==="auth/user-disabled"||t==="auth/user-token-expired"}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class fa{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const n=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),n}else{this.errorBackoff=3e4;const i=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,i)}}schedule(e=!1){if(!this.isRunning)return;const n=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},n)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class on{constructor(e,n){this.createdAt=e,this.lastLoginAt=n,this._initializeTime()}_initializeTime(){this.lastSignInTime=Je(this.lastLoginAt),this.creationTime=Je(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function St(t){var p;const e=t.auth,n=await t.getIdToken(),i=await Ze(t,Et(e,{idToken:n}));I(i==null?void 0:i.users.length,e,"internal-error");const r=i.users[0];t._notifyReloadListener(r);const s=(p=r.providerUserInfo)!=null&&p.length?Xi(r.providerUserInfo):[],o=ma(t.providerData,s),a=t.isAnonymous,c=!(t.email&&r.passwordHash)&&!(o!=null&&o.length),l=a?c:!1,d={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:o,metadata:new on(r.createdAt,r.lastLoginAt),isAnonymous:l};Object.assign(t,d)}async function pa(t){const e=Ee(t);await St(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function ma(t,e){return[...t.filter(i=>!e.some(r=>r.providerId===i.providerId)),...e]}function Xi(t){return t.map(({providerId:e,...n})=>({providerId:e,uid:n.rawId||"",displayName:n.displayName||null,email:n.email||null,phoneNumber:n.phoneNumber||null,photoURL:n.photoUrl||null}))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ga(t,e){const n=await Ji(t,{},async()=>{const i=tt({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:r,apiKey:s}=t.config,o=await Yi(t,r,"/v1/token",`key=${s}`),a=await t._getAdditionalHeaders();a["Content-Type"]="application/x-www-form-urlencoded";const c={method:"POST",headers:a,body:i};return t.emulatorConfig&&yn(t.emulatorConfig.host)&&(c.credentials="include"),Gi.fetch()(o,c)});return{accessToken:n.access_token,expiresIn:n.expires_in,refreshToken:n.refresh_token}}async function ba(t,e){return We(t,"POST","/v2/accounts:revokeToken",kn(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class De{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){I(e.idToken,"internal-error"),I(typeof e.idToken<"u","internal-error"),I(typeof e.refreshToken<"u","internal-error");const n="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):Kn(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,n)}updateFromIdToken(e){I(e.length!==0,"internal-error");const n=Kn(e);this.updateTokensAndExpiration(e,null,n)}async getToken(e,n=!1){return!n&&this.accessToken&&!this.isExpired?this.accessToken:(I(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,n){const{accessToken:i,refreshToken:r,expiresIn:s}=await ga(e,n);this.updateTokensAndExpiration(i,r,Number(s))}updateTokensAndExpiration(e,n,i){this.refreshToken=n||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,n){const{refreshToken:i,accessToken:r,expirationTime:s}=n,o=new De;return i&&(I(typeof i=="string","internal-error",{appName:e}),o.refreshToken=i),r&&(I(typeof r=="string","internal-error",{appName:e}),o.accessToken=r),s&&(I(typeof s=="number","internal-error",{appName:e}),o.expirationTime=s),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new De,this.toJSON())}_performRefresh(){return ue("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function me(t,e){I(typeof t=="string"||typeof t>"u","internal-error",{appName:e})}class G{constructor({uid:e,auth:n,stsTokenManager:i,...r}){this.providerId="firebase",this.proactiveRefresh=new fa(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=n,this.stsTokenManager=i,this.accessToken=i.accessToken,this.displayName=r.displayName||null,this.email=r.email||null,this.emailVerified=r.emailVerified||!1,this.phoneNumber=r.phoneNumber||null,this.photoURL=r.photoURL||null,this.isAnonymous=r.isAnonymous||!1,this.tenantId=r.tenantId||null,this.providerData=r.providerData?[...r.providerData]:[],this.metadata=new on(r.createdAt||void 0,r.lastLoginAt||void 0)}async getIdToken(e){const n=await Ze(this,this.stsTokenManager.getToken(this.auth,e));return I(n,this.auth,"internal-error"),this.accessToken!==n&&(this.accessToken=n,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),n}getIdTokenResult(e){return da(this,e)}reload(){return pa(this)}_assign(e){this!==e&&(I(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(n=>({...n})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const n=new G({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return n.metadata._copy(this.metadata),n}_onReload(e){I(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,n=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),n&&await St(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(Z(this.auth.app))return Promise.reject(Ae(this.auth));const e=await this.getIdToken();return await Ze(this,ua(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,n){const i=n.displayName??void 0,r=n.email??void 0,s=n.phoneNumber??void 0,o=n.photoURL??void 0,a=n.tenantId??void 0,c=n._redirectEventId??void 0,l=n.createdAt??void 0,d=n.lastLoginAt??void 0,{uid:p,emailVerified:_,isAnonymous:g,providerData:y,stsTokenManager:C}=n;I(p&&C,e,"internal-error");const O=De.fromJSON(this.name,C);I(typeof p=="string",e,"internal-error"),me(i,e.name),me(r,e.name),I(typeof _=="boolean",e,"internal-error"),I(typeof g=="boolean",e,"internal-error"),me(s,e.name),me(o,e.name),me(a,e.name),me(c,e.name),me(l,e.name),me(d,e.name);const L=new G({uid:p,auth:e,email:r,emailVerified:_,displayName:i,isAnonymous:g,photoURL:o,phoneNumber:s,tenantId:a,stsTokenManager:O,createdAt:l,lastLoginAt:d});return y&&Array.isArray(y)&&(L.providerData=y.map(f=>({...f}))),c&&(L._redirectEventId=c),L}static async _fromIdTokenResponse(e,n,i=!1){const r=new De;r.updateFromServerResponse(n);const s=new G({uid:n.localId,auth:e,stsTokenManager:r,isAnonymous:i});return await St(s),s}static async _fromGetAccountInfoResponse(e,n,i){const r=n.users[0];I(r.localId!==void 0,"internal-error");const s=r.providerUserInfo!==void 0?Xi(r.providerUserInfo):[],o=!(r.email&&r.passwordHash)&&!(s!=null&&s.length),a=new De;a.updateFromIdToken(i);const c=new G({uid:r.localId,auth:e,stsTokenManager:a,isAnonymous:o}),l={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:s,metadata:new on(r.createdAt,r.lastLoginAt),isAnonymous:!(r.email&&r.passwordHash)&&!(s!=null&&s.length)};return Object.assign(c,l),c}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Gn=new Map;function de(t){pe(t instanceof Function,"Expected a class definition");let e=Gn.get(t);return e?(pe(e instanceof t,"Instance stored in cache mismatched with class"),e):(e=new t,Gn.set(t,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Qi{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,n){this.storage[e]=n}async _get(e){const n=this.storage[e];return n===void 0?null:n}async _remove(e){delete this.storage[e]}_addListener(e,n){}_removeListener(e,n){}}Qi.type="NONE";const Jn=Qi;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mt(t,e,n){return`firebase:${t}:${e}:${n}`}class $e{constructor(e,n,i){this.persistence=e,this.auth=n,this.userKey=i;const{config:r,name:s}=this.auth;this.fullUserKey=mt(this.userKey,r.apiKey,s),this.fullPersistenceKey=mt("persistence",r.apiKey,s),this.boundEventHandler=n._onStorageEvent.bind(n),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const n=await Et(this.auth,{idToken:e}).catch(()=>{});return n?G._fromGetAccountInfoResponse(this.auth,n,e):null}return G._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const n=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,n)return this.setCurrentUser(n)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,n,i="authUser"){if(!n.length)return new $e(de(Jn),e,i);const r=(await Promise.all(n.map(async l=>{if(await l._isAvailable())return l}))).filter(l=>l);let s=r[0]||de(Jn);const o=mt(i,e.config.apiKey,e.name);let a=null;for(const l of n)try{const d=await l._get(o);if(d){let p;if(typeof d=="string"){const _=await Et(e,{idToken:d}).catch(()=>{});if(!_)break;p=await G._fromGetAccountInfoResponse(e,_,d)}else p=G._fromJSON(e,d);l!==s&&(a=p),s=l;break}}catch{}const c=r.filter(l=>l._shouldAllowMigration);return!s._shouldAllowMigration||!c.length?new $e(s,e,i):(s=c[0],a&&await s._set(o,a.toJSON()),await Promise.all(n.map(async l=>{if(l!==s)try{await l._remove(o)}catch{}})),new $e(s,e,i))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Yn(t){const e=t.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(nr(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Zi(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(rr(e))return"Blackberry";if(sr(e))return"Webos";if(er(e))return"Safari";if((e.includes("chrome/")||tr(e))&&!e.includes("edge/"))return"Chrome";if(ir(e))return"Android";{const n=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=t.match(n);if((i==null?void 0:i.length)===2)return i[1]}return"Other"}function Zi(t=B()){return/firefox\//i.test(t)}function er(t=B()){const e=t.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function tr(t=B()){return/crios\//i.test(t)}function nr(t=B()){return/iemobile/i.test(t)}function ir(t=B()){return/android/i.test(t)}function rr(t=B()){return/blackberry/i.test(t)}function sr(t=B()){return/webos/i.test(t)}function Sn(t=B()){return/iphone|ipad|ipod/i.test(t)||/macintosh/i.test(t)&&/mobile/i.test(t)}function ya(t=B()){var e;return Sn(t)&&!!((e=window.navigator)!=null&&e.standalone)}function _a(){return Ls()&&document.documentMode===10}function or(t=B()){return Sn(t)||ir(t)||sr(t)||rr(t)||/windows phone/i.test(t)||nr(t)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ar(t,e=[]){let n;switch(t){case"Browser":n=Yn(B());break;case"Worker":n=`${Yn(B())}-${t}`;break;default:n=t}const i=e.length?e.join(","):"FirebaseCore-web";return`${n}/JsCore/${nt}/${i}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class va{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,n){const i=s=>new Promise((o,a)=>{try{const c=e(s);o(c)}catch(c){a(c)}});i.onAbort=n,this.queue.push(i);const r=this.queue.length-1;return()=>{this.queue[r]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const n=[];try{for(const i of this.queue)await i(e),i.onAbort&&n.push(i.onAbort)}catch(i){n.reverse();for(const r of n)try{r()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i==null?void 0:i.message})}}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function wa(t,e={}){return We(t,"GET","/v2/passwordPolicy",kn(t,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ia=6;class ka{constructor(e){var i;const n=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=n.minPasswordLength??Ia,n.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=n.maxPasswordLength),n.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=n.containsLowercaseCharacter),n.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=n.containsUppercaseCharacter),n.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=n.containsNumericCharacter),n.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=n.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=((i=e.allowedNonAlphanumericCharacters)==null?void 0:i.join(""))??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const n={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,n),this.validatePasswordCharacterOptions(e,n),n.isValid&&(n.isValid=n.meetsMinPasswordLength??!0),n.isValid&&(n.isValid=n.meetsMaxPasswordLength??!0),n.isValid&&(n.isValid=n.containsLowercaseLetter??!0),n.isValid&&(n.isValid=n.containsUppercaseLetter??!0),n.isValid&&(n.isValid=n.containsNumericCharacter??!0),n.isValid&&(n.isValid=n.containsNonAlphanumericCharacter??!0),n}validatePasswordLengthOptions(e,n){const i=this.customStrengthOptions.minPasswordLength,r=this.customStrengthOptions.maxPasswordLength;i&&(n.meetsMinPasswordLength=e.length>=i),r&&(n.meetsMaxPasswordLength=e.length<=r)}validatePasswordCharacterOptions(e,n){this.updatePasswordCharacterOptionsStatuses(n,!1,!1,!1,!1);let i;for(let r=0;r<e.length;r++)i=e.charAt(r),this.updatePasswordCharacterOptionsStatuses(n,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,n,i,r,s){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=n)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=r)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=s))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ea{constructor(e,n,i,r){this.app=e,this.heartbeatServiceProvider=n,this.appCheckServiceProvider=i,this.config=r,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new Xn(this),this.idTokenSubscription=new Xn(this),this.beforeStateQueue=new va(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Ki,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=r.sdkClientVersion,this._persistenceManagerAvailable=new Promise(s=>this._resolvePersistenceManagerAvailable=s)}_initializeWithPersistence(e,n){return n&&(this._popupRedirectResolver=de(n)),this._initializationPromise=this.queue(async()=>{var i,r,s;if(!this._deleted&&(this.persistenceManager=await $e.create(this,e),(i=this._resolvePersistenceManagerAvailable)==null||i.call(this),!this._deleted)){if((r=this._popupRedirectResolver)!=null&&r._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(n),this.lastNotifiedUid=((s=this.currentUser)==null?void 0:s.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const n=await Et(this,{idToken:e}),i=await G._fromGetAccountInfoResponse(this,n,e);await this.directlySetCurrentUser(i)}catch(n){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",n),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var s;if(Z(this.app)){const o=this.app.settings.authIdToken;return o?new Promise(a=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(a,a))}):this.directlySetCurrentUser(null)}const n=await this.assertedPersistence.getCurrentUser();let i=n,r=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const o=(s=this.redirectUser)==null?void 0:s._redirectEventId,a=i==null?void 0:i._redirectEventId,c=await this.tryRedirectSignIn(e);(!o||o===a)&&(c!=null&&c.user)&&(i=c.user,r=!0)}if(!i)return this.directlySetCurrentUser(null);if(!i._redirectEventId){if(r)try{await this.beforeStateQueue.runMiddleware(i)}catch(o){i=n,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return i?this.reloadAndSetCurrentUserOrClear(i):this.directlySetCurrentUser(null)}return I(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===i._redirectEventId?this.directlySetCurrentUser(i):this.reloadAndSetCurrentUserOrClear(i)}async tryRedirectSignIn(e){let n=null;try{n=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return n}async reloadAndSetCurrentUserOrClear(e){try{await St(e)}catch(n){if((n==null?void 0:n.code)!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=ra()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(Z(this.app))return Promise.reject(Ae(this));const n=e?Ee(e):null;return n&&I(n.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(n&&n._clone(this))}async _updateCurrentUser(e,n=!1){if(!this._deleted)return e&&I(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),n||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return Z(this.app)?Promise.reject(Ae(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return Z(this.app)?Promise.reject(Ae(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(de(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const n=this._getPasswordPolicyInternal();return n.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):n.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await wa(this),n=new ka(e);this.tenantId===null?this._projectPasswordPolicy=n:this._tenantPasswordPolicies[this.tenantId]=n}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new et("auth","Firebase",e())}onAuthStateChanged(e,n,i){return this.registerStateListener(this.authStateSubscription,e,n,i)}beforeAuthStateChanged(e,n){return this.beforeStateQueue.pushCallback(e,n)}onIdTokenChanged(e,n,i){return this.registerStateListener(this.idTokenSubscription,e,n,i)}authStateReady(){return new Promise((e,n)=>{if(this.currentUser)e();else{const i=this.onAuthStateChanged(()=>{i(),e()},n)}})}async revokeAccessToken(e){if(this.currentUser){const n=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:n};this.tenantId!=null&&(i.tenantId=this.tenantId),await ba(this,i)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)==null?void 0:e.toJSON()}}async _setRedirectUser(e,n){const i=await this.getOrInitRedirectPersistenceManager(n);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const n=e&&de(e)||this._popupRedirectResolver;I(n,this,"argument-error"),this.redirectPersistenceManager=await $e.create(this,[de(n._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var n,i;return this._isInitialized&&await this.queue(async()=>{}),((n=this._currentUser)==null?void 0:n._redirectEventId)===e?this._currentUser:((i=this.redirectUser)==null?void 0:i._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var n;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=((n=this.currentUser)==null?void 0:n.uid)??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,n,i,r){if(this._deleted)return()=>{};const s=typeof n=="function"?n:n.next.bind(n);let o=!1;const a=this._isInitialized?Promise.resolve():this._initializationPromise;if(I(a,this,"internal-error"),a.then(()=>{o||s(this.currentUser)}),typeof n=="function"){const c=e.addObserver(n,i,r);return()=>{o=!0,c()}}else{const c=e.addObserver(n);return()=>{o=!0,c()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return I(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=ar(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var r;const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const n=await((r=this.heartbeatServiceProvider.getImmediate({optional:!0}))==null?void 0:r.getHeartbeatsHeader());n&&(e["X-Firebase-Client"]=n);const i=await this._getAppCheckToken();return i&&(e["X-Firebase-AppCheck"]=i),e}async _getAppCheckToken(){var n;if(Z(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await((n=this.appCheckServiceProvider.getImmediate({optional:!0}))==null?void 0:n.getToken());return e!=null&&e.error&&ea(`Error while retrieving App Check token: ${e.error}`),e==null?void 0:e.token}}function Dt(t){return Ee(t)}class Xn{constructor(e){this.auth=e,this.observer=null,this.addObserver=$s(n=>this.observer=n)}get next(){return I(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Tn={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function Sa(t){Tn=t}function Ta(t){return Tn.loadJS(t)}function Ca(){return Tn.gapiScript}function Aa(t){return`__${t}${Math.floor(Math.random()*1e6)}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Pa(t,e){const n=qi(t,"auth");if(n.isInitialized()){const r=n.getImmediate(),s=n.getOptions();if(Fe(s,e??{}))return r;ne(r,"already-initialized")}return n.initialize({options:e})}function La(t,e){const n=(e==null?void 0:e.persistence)||[],i=(Array.isArray(n)?n:[n]).map(de);e!=null&&e.errorMap&&t._updateErrorMap(e.errorMap),t._initializeWithPersistence(i,e==null?void 0:e.popupRedirectResolver)}function Ra(t,e,n){const i=Dt(t);I(/^https?:\/\//.test(e),i,"invalid-emulator-scheme");const r=!1,s=cr(e),{host:o,port:a}=Oa(e),c=a===null?"":`:${a}`,l={url:`${s}//${o}${c}/`},d=Object.freeze({host:o,port:a,protocol:s.replace(":",""),options:Object.freeze({disableWarnings:r})});if(!i._canInitEmulator){I(i.config.emulator&&i.emulatorConfig,i,"emulator-config-failed"),I(Fe(l,i.config.emulator)&&Fe(d,i.emulatorConfig),i,"emulator-config-failed");return}i.config.emulator=l,i.emulatorConfig=d,i.settings.appVerificationDisabledForTesting=!0,yn(o)?Fs(`${s}//${o}${c}`):Na()}function cr(t){const e=t.indexOf(":");return e<0?"":t.substr(0,e+1)}function Oa(t){const e=cr(t),n=/(\/\/)?([^?#/]+)/.exec(t.substr(e.length));if(!n)return{host:"",port:null};const i=n[2].split("@").pop()||"",r=/^(\[[^\]]+\])(:|$)/.exec(i);if(r){const s=r[1];return{host:s,port:Qn(i.substr(s.length+1))}}else{const[s,o]=i.split(":");return{host:s,port:Qn(o)}}}function Qn(t){if(!t)return null;const e=Number(t);return isNaN(e)?null:e}function Na(){function t(){const e=document.createElement("p"),n=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",n.position="fixed",n.width="100%",n.backgroundColor="#ffffff",n.border=".1em solid #000000",n.color="#b50000",n.bottom="0px",n.left="0px",n.margin="0px",n.zIndex="10000",n.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",t):t())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class lr{constructor(e,n){this.providerId=e,this.signInMethod=n}toJSON(){return ue("not implemented")}_getIdTokenResponse(e){return ue("not implemented")}_linkToIdToken(e,n){return ue("not implemented")}_getReauthenticationResolver(e){return ue("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ue(t,e){return ca(t,"POST","/v1/accounts:signInWithIdp",kn(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ma="http://localhost";class Oe extends lr{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const n=new Oe(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(n.idToken=e.idToken),e.accessToken&&(n.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(n.nonce=e.nonce),e.pendingToken&&(n.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(n.accessToken=e.oauthToken,n.secret=e.oauthTokenSecret):ne("argument-error"),n}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const n=typeof e=="string"?JSON.parse(e):e,{providerId:i,signInMethod:r,...s}=n;if(!i||!r)return null;const o=new Oe(i,r);return o.idToken=s.idToken||void 0,o.accessToken=s.accessToken||void 0,o.secret=s.secret,o.nonce=s.nonce,o.pendingToken=s.pendingToken||null,o}_getIdTokenResponse(e){const n=this.buildRequest();return Ue(e,n)}_linkToIdToken(e,n){const i=this.buildRequest();return i.idToken=n,Ue(e,i)}_getReauthenticationResolver(e){const n=this.buildRequest();return n.autoCreate=!1,Ue(e,n)}buildRequest(){const e={requestUri:Ma,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const n={};this.idToken&&(n.id_token=this.idToken),this.accessToken&&(n.access_token=this.accessToken),this.secret&&(n.oauth_token_secret=this.secret),n.providerId=this.providerId,this.nonce&&!this.pendingToken&&(n.nonce=this.nonce),e.postBody=tt(n)}return e}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Cn{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class rt extends Cn{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ce extends rt{constructor(){super("facebook.com")}static credential(e){return Oe._fromParams({providerId:ce.PROVIDER_ID,signInMethod:ce.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return ce.credentialFromTaggedObject(e)}static credentialFromError(e){return ce.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return ce.credential(e.oauthAccessToken)}catch{return null}}}ce.FACEBOOK_SIGN_IN_METHOD="facebook.com";ce.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class le extends rt{constructor(){super("google.com"),this.addScope("profile")}static credential(e,n){return Oe._fromParams({providerId:le.PROVIDER_ID,signInMethod:le.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:n})}static credentialFromResult(e){return le.credentialFromTaggedObject(e)}static credentialFromError(e){return le.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:n,oauthAccessToken:i}=e;if(!n&&!i)return null;try{return le.credential(n,i)}catch{return null}}}le.GOOGLE_SIGN_IN_METHOD="google.com";le.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ge extends rt{constructor(){super("github.com")}static credential(e){return Oe._fromParams({providerId:ge.PROVIDER_ID,signInMethod:ge.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return ge.credentialFromTaggedObject(e)}static credentialFromError(e){return ge.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return ge.credential(e.oauthAccessToken)}catch{return null}}}ge.GITHUB_SIGN_IN_METHOD="github.com";ge.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class be extends rt{constructor(){super("twitter.com")}static credential(e,n){return Oe._fromParams({providerId:be.PROVIDER_ID,signInMethod:be.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:n})}static credentialFromResult(e){return be.credentialFromTaggedObject(e)}static credentialFromError(e){return be.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:n,oauthTokenSecret:i}=e;if(!n||!i)return null;try{return be.credential(n,i)}catch{return null}}}be.TWITTER_SIGN_IN_METHOD="twitter.com";be.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class qe{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,n,i,r=!1){const s=await G._fromIdTokenResponse(e,i,r),o=Zn(i);return new qe({user:s,providerId:o,_tokenResponse:i,operationType:n})}static async _forOperation(e,n,i){await e._updateTokensIfNecessary(i,!0);const r=Zn(i);return new qe({user:e,providerId:r,_tokenResponse:i,operationType:n})}}function Zn(t){return t.providerId?t.providerId:"phoneNumber"in t?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Tt extends ke{constructor(e,n,i,r){super(n.code,n.message),this.operationType=i,this.user=r,Object.setPrototypeOf(this,Tt.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:n.customData._serverResponse,operationType:i}}static _fromErrorAndOperation(e,n,i,r){return new Tt(e,n,i,r)}}function ur(t,e,n,i){return(e==="reauthenticate"?n._getReauthenticationResolver(t):n._getIdTokenResponse(t)).catch(s=>{throw s.code==="auth/multi-factor-auth-required"?Tt._fromErrorAndOperation(t,s,e,i):s})}async function xa(t,e,n=!1){const i=await Ze(t,e._linkToIdToken(t.auth,await t.getIdToken()),n);return qe._forOperation(t,"link",i)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Da(t,e,n=!1){const{auth:i}=t;if(Z(i.app))return Promise.reject(Ae(i));const r="reauthenticate";try{const s=await Ze(t,ur(i,r,e,t),n);I(s.idToken,i,"internal-error");const o=En(s.idToken);I(o,i,"internal-error");const{sub:a}=o;return I(t.uid===a,i,"user-mismatch"),qe._forOperation(t,r,s)}catch(s){throw(s==null?void 0:s.code)==="auth/user-not-found"&&ne(i,"user-mismatch"),s}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function $a(t,e,n=!1){if(Z(t.app))return Promise.reject(Ae(t));const i="signIn",r=await ur(t,i,e),s=await qe._fromIdTokenResponse(t,i,r);return n||await t._updateCurrentUser(s.user),s}function Ua(t,e,n,i){return Ee(t).onIdTokenChanged(e,n,i)}function Ba(t,e,n){return Ee(t).beforeAuthStateChanged(e,n)}function Fa(t,e,n,i){return Ee(t).onAuthStateChanged(e,n,i)}function Ha(t){return Ee(t).signOut()}const Ct="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class dr{constructor(e,n){this.storageRetriever=e,this.type=n}_isAvailable(){try{return this.storage?(this.storage.setItem(Ct,"1"),this.storage.removeItem(Ct),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,n){return this.storage.setItem(e,JSON.stringify(n)),Promise.resolve()}_get(e){const n=this.storage.getItem(e);return Promise.resolve(n?JSON.parse(n):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const qa=1e3,ja=10;class hr extends dr{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,n)=>this.onStorageEvent(e,n),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=or(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const n of Object.keys(this.listeners)){const i=this.storage.getItem(n),r=this.localCache[n];i!==r&&e(n,r,i)}}onStorageEvent(e,n=!1){if(!e.key){this.forAllChangedKeys((o,a,c)=>{this.notifyListeners(o,c)});return}const i=e.key;n?this.detachListener():this.stopPolling();const r=()=>{const o=this.storage.getItem(i);!n&&this.localCache[i]===o||this.notifyListeners(i,o)},s=this.storage.getItem(i);_a()&&s!==e.newValue&&e.newValue!==e.oldValue?setTimeout(r,ja):r()}notifyListeners(e,n){this.localCache[e]=n;const i=this.listeners[e];if(i)for(const r of Array.from(i))r(n&&JSON.parse(n))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,n,i)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:n,newValue:i}),!0)})},qa)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,n){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,n){await super._set(e,n),this.localCache[e]=JSON.stringify(n)}async _get(e){const n=await super._get(e);return this.localCache[e]=JSON.stringify(n),n}async _remove(e){await super._remove(e),delete this.localCache[e]}}hr.type="LOCAL";const Va=hr;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class fr extends dr{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,n){}_removeListener(e,n){}}fr.type="SESSION";const pr=fr;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Wa(t){return Promise.all(t.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(n){return{fulfilled:!1,reason:n}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class $t{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const n=this.receivers.find(r=>r.isListeningto(e));if(n)return n;const i=new $t(e);return this.receivers.push(i),i}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const n=e,{eventId:i,eventType:r,data:s}=n.data,o=this.handlersMap[r];if(!(o!=null&&o.size))return;n.ports[0].postMessage({status:"ack",eventId:i,eventType:r});const a=Array.from(o).map(async l=>l(n.origin,s)),c=await Wa(a);n.ports[0].postMessage({status:"done",eventId:i,eventType:r,response:c})}_subscribe(e,n){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(n)}_unsubscribe(e,n){this.handlersMap[e]&&n&&this.handlersMap[e].delete(n),(!n||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}$t.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function An(t="",e=10){let n="";for(let i=0;i<e;i++)n+=Math.floor(Math.random()*10);return t+n}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class za{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,n,i=50){const r=typeof MessageChannel<"u"?new MessageChannel:null;if(!r)throw new Error("connection_unavailable");let s,o;return new Promise((a,c)=>{const l=An("",20);r.port1.start();const d=setTimeout(()=>{c(new Error("unsupported_event"))},i);o={messageChannel:r,onMessage(p){const _=p;if(_.data.eventId===l)switch(_.data.status){case"ack":clearTimeout(d),s=setTimeout(()=>{c(new Error("timeout"))},3e3);break;case"done":clearTimeout(s),a(_.data.response);break;default:clearTimeout(d),clearTimeout(s),c(new Error("invalid_response"));break}}},this.handlers.add(o),r.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:l,data:n},[r.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function te(){return window}function Ka(t){te().location.href=t}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function mr(){return typeof te().WorkerGlobalScope<"u"&&typeof te().importScripts=="function"}async function Ga(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function Ja(){var t;return((t=navigator==null?void 0:navigator.serviceWorker)==null?void 0:t.controller)||null}function Ya(){return mr()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const gr="firebaseLocalStorageDb",Xa=1,At="firebaseLocalStorage",br="fbase_key";class st{constructor(e){this.request=e}toPromise(){return new Promise((e,n)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{n(this.request.error)})})}}function Ut(t,e){return t.transaction([At],e?"readwrite":"readonly").objectStore(At)}function Qa(){const t=indexedDB.deleteDatabase(gr);return new st(t).toPromise()}function yr(){const t=indexedDB.open(gr,Xa);return new Promise((e,n)=>{t.addEventListener("error",()=>{n(t.error)}),t.addEventListener("upgradeneeded",()=>{const i=t.result;try{i.createObjectStore(At,{keyPath:br})}catch(r){n(r)}}),t.addEventListener("success",async()=>{const i=t.result;i.objectStoreNames.contains(At)?e(i):(i.close(),await Qa(),e(await yr()))})})}async function ei(t,e,n){const i=Ut(t,!0).put({[br]:e,value:n});return new st(i).toPromise()}async function Za(t,e){const n=Ut(t,!1).get(e),i=await new st(n).toPromise();return i===void 0?null:i.value}function ti(t,e){const n=Ut(t,!0).delete(e);return new st(n).toPromise()}const ec=800,tc=3;class _r{constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.dbPromise?this.dbPromise:(this.dbPromise=yr(),this.dbPromise.catch(()=>{this.dbPromise=null}),this.dbPromise)}async _withRetries(e){let n=0;for(;;)try{const i=await this._openDb();return await e(i)}catch(i){if(n++>tc)throw i;this.dbPromise&&((await this.dbPromise).close(),this.dbPromise=null)}}async initializeServiceWorkerMessaging(){return mr()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=$t._getInstance(Ya()),this.receiver._subscribe("keyChanged",async(e,n)=>({keyProcessed:(await this._poll()).includes(n.key)})),this.receiver._subscribe("ping",async(e,n)=>["keyChanged"])}async initializeSender(){var n,i;if(this.activeServiceWorker=await Ga(),!this.activeServiceWorker)return;this.sender=new za(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&(n=e[0])!=null&&n.fulfilled&&(i=e[0])!=null&&i.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||Ja()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{return indexedDB?(await this._withRetries(async e=>{await ei(e,Ct,"1"),await ti(e,Ct)}),!0):!1}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,n){return this._withPendingWrite(async()=>(await this._withRetries(i=>ei(i,e,n)),this.localCache[e]=n,this.notifyServiceWorker(e)))}async _get(e){const n=await this._withRetries(i=>Za(i,e));return this.localCache[e]=n,n}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(n=>ti(n,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){const e=await this._withRetries(r=>{const s=Ut(r,!1).getAll();return new st(s).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];const n=[],i=new Set;if(e.length!==0)for(const{fbase_key:r,value:s}of e)i.add(r),JSON.stringify(this.localCache[r])!==JSON.stringify(s)&&(this.notifyListeners(r,s),n.push(r));for(const r of Object.keys(this.localCache))this.localCache[r]&&!i.has(r)&&(this.notifyListeners(r,null),n.push(r));return n}notifyListeners(e,n){this.localCache[e]=n;const i=this.listeners[e];if(i)for(const r of Array.from(i))r(n)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),ec)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,n){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}}_r.type="LOCAL";const nc=_r;new it(3e4,6e4);/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function vr(t,e){return e?de(e):(I(t._popupRedirectResolver,t,"argument-error"),t._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pn extends lr{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Ue(e,this._buildIdpRequest())}_linkToIdToken(e,n){return Ue(e,this._buildIdpRequest(n))}_getReauthenticationResolver(e){return Ue(e,this._buildIdpRequest())}_buildIdpRequest(e){const n={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(n.idToken=e),n}}function ic(t){return $a(t.auth,new Pn(t),t.bypassAuthState)}function rc(t){const{auth:e,user:n}=t;return I(n,e,"internal-error"),Da(n,new Pn(t),t.bypassAuthState)}async function sc(t){const{auth:e,user:n}=t;return I(n,e,"internal-error"),xa(n,new Pn(t),t.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wr{constructor(e,n,i,r,s=!1){this.auth=e,this.resolver=i,this.user=r,this.bypassAuthState=s,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(n)?n:[n]}execute(){return new Promise(async(e,n)=>{this.pendingPromise={resolve:e,reject:n};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(i){this.reject(i)}})}async onAuthEvent(e){const{urlResponse:n,sessionId:i,postBody:r,tenantId:s,error:o,type:a}=e;if(o){this.reject(o);return}const c={auth:this.auth,requestUri:n,sessionId:i,tenantId:s||void 0,postBody:r||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(a)(c))}catch(l){this.reject(l)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return ic;case"linkViaPopup":case"linkViaRedirect":return sc;case"reauthViaPopup":case"reauthViaRedirect":return rc;default:ne(this.auth,"internal-error")}}resolve(e){pe(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){pe(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const oc=new it(2e3,1e4);async function Ir(t,e,n){if(Z(t.app))return Promise.reject(Y(t,"operation-not-supported-in-this-environment"));const i=Dt(t);ta(t,e,Cn);const r=vr(i,n);return new Te(i,"signInViaPopup",e,r).executeNotNull()}class Te extends wr{constructor(e,n,i,r,s){super(e,n,r,s),this.provider=i,this.authWindow=null,this.pollId=null,Te.currentPopupAction&&Te.currentPopupAction.cancel(),Te.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return I(e,this.auth,"internal-error"),e}async onExecution(){pe(this.filter.length===1,"Popup operations only handle one event");const e=An();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(n=>{this.reject(n)}),this.resolver._isIframeWebStorageSupported(this.auth,n=>{n||this.reject(Y(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)==null?void 0:e.associatedEvent)||null}cancel(){this.reject(Y(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,Te.currentPopupAction=null}pollUserCancellation(){const e=()=>{var n,i;if((i=(n=this.authWindow)==null?void 0:n.window)!=null&&i.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(Y(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,oc.get())};e()}}Te.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ac="pendingRedirect",gt=new Map;class cc extends wr{constructor(e,n,i=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],n,void 0,i),this.eventId=null}async execute(){let e=gt.get(this.auth._key());if(!e){try{const i=await lc(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(i)}catch(n){e=()=>Promise.reject(n)}gt.set(this.auth._key(),e)}return this.bypassAuthState||gt.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const n=await this.auth._redirectUserForId(e.eventId);if(n)return this.user=n,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function lc(t,e){const n=hc(e),i=dc(t);if(!await i._isAvailable())return!1;const r=await i._get(n)==="true";return await i._remove(n),r}function uc(t,e){gt.set(t._key(),e)}function dc(t){return de(t._redirectPersistence)}function hc(t){return mt(ac,t.config.apiKey,t.name)}async function fc(t,e,n=!1){if(Z(t.app))return Promise.reject(Ae(t));const i=Dt(t),r=vr(i,e),o=await new cc(i,r,n).execute();return o&&!n&&(delete o.user._redirectEventId,await i._persistUserIfCurrent(o.user),await i._setRedirectUser(null,e)),o}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const pc=600*1e3;class mc{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let n=!1;return this.consumers.forEach(i=>{this.isEventForConsumer(e,i)&&(n=!0,this.sendToConsumer(e,i),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!gc(e)||(this.hasHandledPotentialRedirect=!0,n||(this.queuedRedirectEvent=e,n=!0)),n}sendToConsumer(e,n){var i;if(e.error&&!kr(e)){const r=((i=e.error.code)==null?void 0:i.split("auth/")[1])||"internal-error";n.onError(Y(this.auth,r))}else n.onAuthEvent(e)}isEventForConsumer(e,n){const i=n.eventId===null||!!e.eventId&&e.eventId===n.eventId;return n.filter.includes(e.type)&&i}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=pc&&this.cachedEventUids.clear(),this.cachedEventUids.has(ni(e))}saveEventToCache(e){this.cachedEventUids.add(ni(e)),this.lastProcessedEventTime=Date.now()}}function ni(t){return[t.type,t.eventId,t.sessionId,t.tenantId].filter(e=>e).join("-")}function kr({type:t,error:e}){return t==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function gc(t){switch(t.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return kr(t);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function bc(t,e={}){return We(t,"GET","/v1/projects",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const yc=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,_c=/^https?/;async function vc(t){if(t.config.emulator)return;const{authorizedDomains:e}=await bc(t);for(const n of e)try{if(wc(n))return}catch{}ne(t,"unauthorized-domain")}function wc(t){const e=sn(),{protocol:n,hostname:i}=new URL(e);if(t.startsWith("chrome-extension://")){const o=new URL(t);return o.hostname===""&&i===""?n==="chrome-extension:"&&t.replace("chrome-extension://","")===e.replace("chrome-extension://",""):n==="chrome-extension:"&&o.hostname===i}if(!_c.test(n))return!1;if(yc.test(t))return i===t;const r=t.replace(/\./g,"\\.");return new RegExp("^(.+\\."+r+"|"+r+")$","i").test(i)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ic=new it(3e4,6e4);function ii(){const t=te().___jsl;if(t!=null&&t.H){for(const e of Object.keys(t.H))if(t.H[e].r=t.H[e].r||[],t.H[e].L=t.H[e].L||[],t.H[e].r=[...t.H[e].L],t.CP)for(let n=0;n<t.CP.length;n++)t.CP[n]=null}}function kc(t){return new Promise((e,n)=>{var r,s,o;function i(){ii(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{ii(),n(Y(t,"network-request-failed"))},timeout:Ic.get()})}if((s=(r=te().gapi)==null?void 0:r.iframes)!=null&&s.Iframe)e(gapi.iframes.getContext());else if((o=te().gapi)!=null&&o.load)i();else{const a=Aa("iframefcb");return te()[a]=()=>{gapi.load?i():n(Y(t,"network-request-failed"))},Ta(`${Ca()}?onload=${a}`).catch(c=>n(c))}}).catch(e=>{throw bt=null,e})}let bt=null;function Ec(t){return bt=bt||kc(t),bt}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Sc=new it(5e3,15e3),Tc="__/auth/iframe",Cc="emulator/auth/iframe",Ac={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},Pc=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function Lc(t){const e=t.config;I(e.authDomain,t,"auth-domain-config-required");const n=e.emulator?In(e,Cc):`https://${t.config.authDomain}/${Tc}`,i={apiKey:e.apiKey,appName:t.name,v:nt},r=Pc.get(t.config.apiHost);r&&(i.eid=r);const s=t._getFrameworks();return s.length&&(i.fw=s.join(",")),`${n}?${tt(i).slice(1)}`}async function Rc(t){const e=await Ec(t),n=te().gapi;return I(n,t,"internal-error"),e.open({where:document.body,url:Lc(t),messageHandlersFilter:n.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:Ac,dontclear:!0},i=>new Promise(async(r,s)=>{await i.restyle({setHideOnLeave:!1});const o=Y(t,"network-request-failed"),a=te().setTimeout(()=>{s(o)},Sc.get());function c(){te().clearTimeout(a),r(i)}i.ping(c).then(c,()=>{s(o)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Oc={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Nc=500,Mc=600,xc="_blank",Dc="http://localhost";class ri{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function $c(t,e,n,i=Nc,r=Mc){const s=Math.max((window.screen.availHeight-r)/2,0).toString(),o=Math.max((window.screen.availWidth-i)/2,0).toString();let a="";const c={...Oc,width:i.toString(),height:r.toString(),top:s,left:o},l=B().toLowerCase();n&&(a=tr(l)?xc:n),Zi(l)&&(e=e||Dc,c.scrollbars="yes");const d=Object.entries(c).reduce((_,[g,y])=>`${_}${g}=${y},`,"");if(ya(l)&&a!=="_self")return Uc(e||"",a),new ri(null);const p=window.open(e||"",a,d);I(p,t,"popup-blocked");try{p.focus()}catch{}return new ri(p)}function Uc(t,e){const n=document.createElement("a");n.href=t,n.target=e;const i=document.createEvent("MouseEvent");i.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),n.dispatchEvent(i)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Bc="__/auth/handler",Fc="emulator/auth/handler",Hc=encodeURIComponent("fac");async function si(t,e,n,i,r,s){I(t.config.authDomain,t,"auth-domain-config-required"),I(t.config.apiKey,t,"invalid-api-key");const o={apiKey:t.config.apiKey,appName:t.name,authType:n,redirectUrl:i,v:nt,eventId:r};if(e instanceof Cn){e.setDefaultLanguage(t.languageCode),o.providerId=e.providerId||"",Ds(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(const[d,p]of Object.entries({}))o[d]=p}if(e instanceof rt){const d=e.getScopes().filter(p=>p!=="");d.length>0&&(o.scopes=d.join(","))}t.tenantId&&(o.tid=t.tenantId);const a=o;for(const d of Object.keys(a))a[d]===void 0&&delete a[d];const c=await t._getAppCheckToken(),l=c?`#${Hc}=${encodeURIComponent(c)}`:"";return`${qc(t)}?${tt(a).slice(1)}${l}`}function qc({config:t}){return t.emulator?In(t,Fc):`https://${t.authDomain}/${Bc}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Gt="webStorageSupport";class jc{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=pr,this._completeRedirectFn=fc,this._overrideRedirectResult=uc}async _openPopup(e,n,i,r){var o;pe((o=this.eventManagers[e._key()])==null?void 0:o.manager,"_initialize() not called before _openPopup()");const s=await si(e,n,i,sn(),r);return $c(e,s,An())}async _openRedirect(e,n,i,r){await this._originValidation(e);const s=await si(e,n,i,sn(),r);return Ka(s),new Promise(()=>{})}_initialize(e){const n=e._key();if(this.eventManagers[n]){const{manager:r,promise:s}=this.eventManagers[n];return r?Promise.resolve(r):(pe(s,"If manager is not set, promise should be"),s)}const i=this.initAndGetManager(e);return this.eventManagers[n]={promise:i},i.catch(()=>{delete this.eventManagers[n]}),i}async initAndGetManager(e){const n=await Rc(e),i=new mc(e);return n.register("authEvent",r=>(I(r==null?void 0:r.authEvent,e,"invalid-auth-event"),{status:i.onEvent(r.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:i},this.iframes[e._key()]=n,i}_isIframeWebStorageSupported(e,n){this.iframes[e._key()].send(Gt,{type:Gt},r=>{var o;const s=(o=r==null?void 0:r[0])==null?void 0:o[Gt];s!==void 0&&n(!!s),ne(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const n=e._key();return this.originValidationPromises[n]||(this.originValidationPromises[n]=vc(e)),this.originValidationPromises[n]}get _shouldInitProactively(){return or()||er()||Sn()}}const Vc=jc;var oi="@firebase/auth",ai="1.13.3";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Wc{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)==null?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const n=this.auth.onIdTokenChanged(i=>{e((i==null?void 0:i.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,n),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const n=this.internalListeners.get(e);n&&(this.internalListeners.delete(e),n(),this.updateProactiveRefresh())}assertAuthConfigured(){I(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function zc(t){switch(t){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function Kc(t){Xe(new He("auth",(e,{options:n})=>{const i=e.getProvider("app").getImmediate(),r=e.getProvider("heartbeat"),s=e.getProvider("app-check-internal"),{apiKey:o,authDomain:a}=i.options;I(o&&!o.includes(":"),"invalid-api-key",{appName:i.name});const c={apiKey:o,authDomain:a,clientPlatform:t,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:ar(t)},l=new Ea(i,r,s,c);return La(l,n),l},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,n,i)=>{e.getProvider("auth-internal").initialize()})),Xe(new He("auth-internal",e=>{const n=Dt(e.getProvider("auth").getImmediate());return(i=>new Wc(i))(n)},"PRIVATE").setInstantiationMode("EXPLICIT")),xe(oi,ai,zc(t)),xe(oi,ai,"esm2020")}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Gc=300,Jc=Ui("authIdTokenMaxAge")||Gc;let ci=null;const Yc=t=>async e=>{const n=e&&await e.getIdTokenResult(),i=n&&(new Date().getTime()-Date.parse(n.issuedAtTime))/1e3;if(i&&i>Jc)return;const r=n==null?void 0:n.token;ci!==r&&(ci=r,await fetch(t,{method:r?"POST":"DELETE",headers:r?{Authorization:`Bearer ${r}`}:{}}))};function Xc(t=Fo()){const e=qi(t,"auth");if(e.isInitialized())return e.getImmediate();const n=Pa(t,{popupRedirectResolver:Vc,persistence:[nc,Va,pr]}),i=Ui("authTokenSyncURL");if(i&&typeof isSecureContext=="boolean"&&isSecureContext){const s=new URL(i,location.origin);if(location.origin===s.origin){const o=Yc(s.toString());Ba(n,o,()=>o(n.currentUser)),Ua(n,a=>o(a))}}const r=Es("auth");return r&&Ra(n,`http://${r}`),n}function Qc(){var t;return((t=document.getElementsByTagName("head"))==null?void 0:t[0])??document}Sa({loadJS(t){return new Promise((e,n)=>{const i=document.createElement("script");i.setAttribute("src",t),i.onload=e,i.onerror=r=>{const s=Y("internal-error");s.customData=r,n(s)},i.type="text/javascript",i.charset="UTF-8",Qc().appendChild(i)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});Kc("Browser");let Ie=null,Er=null,Sr=null;try{const t=ji(window.FIREBASE_CONFIG);Ie=Xc(t),Er=new le,Sr=new ce}catch(t){console.warn("[auth] Firebase unavailable, running signed-out:",(t==null?void 0:t.message)||t)}let Pe=null,je=null;const an=new Set,we={get user(){return Pe},get profile(){return je},get loggedIn(){return!!Pe},onChange(t){return an.add(t),t(Pe,je),()=>an.delete(t)}};function Tr(){an.forEach(t=>t(Pe,je))}async function Cr(){return Pe?Pe.getIdToken():null}async function Ar(t,e={}){const n=await Cr();return fetch(t,{...e,headers:{"Content-Type":"application/json",...e.headers||{},...n?{Authorization:`Bearer ${n}`}:{}}})}async function Zc(t){if(!t)return null;try{const e=await t.getIdToken(),n=await fetch(`${window.BOOK_CONFIG.baseUrl}/api/auth/sync`,{method:"POST",headers:{Authorization:`Bearer ${e}`}});if(n.ok)return await n.json()}catch(e){console.warn("Auth sync failed",e)}return{uid:t.uid,display_name:t.displayName||"",email:t.email||"",photo_url:t.photoURL||""}}Ie&&Fa(Ie,async t=>{Pe=t,je=t?await Zc(t):null,Tr()});function Pr(){if(!Ie)throw new Error("Sign-in is not configured on this server.")}async function el(){return Pr(),(await Ir(Ie,Er)).user}async function tl(){return Pr(),(await Ir(Ie,Sr)).user}async function li(){Ie&&await Ha(Ie)}async function nl({display_name:t,photo_url:e}){const n={};t!==void 0&&(n.display_name=t),e!==void 0&&(n.photo_url=e);const i=await Ar(`${window.BOOK_CONFIG.baseUrl}/api/auth/profile`,{method:"PATCH",body:JSON.stringify(n)});if(!i.ok)throw new Error(await i.text());return je=await i.json(),Tr(),je}const{baseUrl:Lr}=window.BOOK_CONFIG;function il(){document.getElementById("lib-dialog")||document.body.insertAdjacentHTML("beforeend",`
<div id="lib-dialog" class="lib-backdrop" aria-modal="true" role="dialog" aria-label="My Library">
  <div class="lib-box">
    <div class="lib-header">
      <div class="lib-title">My Library</div>
      <button class="lib-close" data-close-lib aria-label="Close">✕</button>
    </div>

    <div class="lib-tabs" role="tablist">
      <button class="lib-tab is-active" data-tab="history"   role="tab">📚 History</button>
      <button class="lib-tab"           data-tab="bookmarks" role="tab">🔖 Bookmarks</button>
      <button class="lib-tab"           data-tab="notes"     role="tab">📝 Notes</button>
      <button class="lib-tab"           data-tab="comments"  role="tab">💬 Comments</button>
    </div>

    <div class="lib-body">
      <div class="lib-loading" id="lib-loading">Loading…</div>
      <div id="lib-pane-history"   class="lib-pane"></div>
      <div id="lib-pane-bookmarks" class="lib-pane" style="display:none"></div>
      <div id="lib-pane-notes"     class="lib-pane" style="display:none"></div>
      <div id="lib-pane-comments"  class="lib-pane" style="display:none"></div>
    </div>
  </div>
</div>`)}function rl(){const t=document.getElementById("lib-dialog");t&&(t.classList.add("is-visible"),requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add("open"))),sl())}function ui(){const t=document.getElementById("lib-dialog");if(!t)return;t.classList.remove("open");const e=()=>t.classList.remove("is-visible");t.addEventListener("transitionend",e,{once:!0}),setTimeout(e,300)}async function sl(){const t=document.getElementById("lib-loading");t.style.display="block",document.querySelectorAll(".lib-pane").forEach(n=>n.style.display="none");try{const n=await Ar(`${Lr}/api/user/library`);if(!n.ok)throw new Error("Not authenticated");const i=await n.json();lt("history",ol(i.history)),lt("bookmarks",al(i.bookmarks)),lt("notes",cl(i.notes)),lt("comments",ll(i.comments))}catch{document.getElementById("lib-pane-history").innerHTML='<p class="lib-empty">Could not load library. Please sign in.</p>'}t.style.display="none";const e=document.querySelector(".lib-tab.is-active");Rr((e==null?void 0:e.dataset.tab)||"history")}function lt(t,e){document.getElementById(`lib-pane-${t}`).innerHTML=e}function Rr(t){document.querySelectorAll(".lib-pane").forEach(n=>n.style.display="none");const e=document.getElementById(`lib-pane-${t}`);e&&(e.style.display="block")}function Bt(t){return t?new Date(t*1e3).toLocaleDateString(void 0,{year:"numeric",month:"short",day:"numeric"}):""}function Ft(t,e){return`${Lr}/book/${t}?para=${e}`}function ol(t){return t!=null&&t.length?t.map(e=>`
    <a class="lib-card lib-card-link" href="${Ft(e.book_id,e.para_id)}">
      <div class="lib-card-title">${Ne(e.book_title)}</div>
      <div class="lib-card-sub">
        ${e.section_title?`<span class="lib-section">${Ne(e.section_title)}</span>`:""}
        <span class="lib-para">¶${e.para_id}</span>
      </div>
      <div class="lib-card-date">${Bt(e.updated_at)}</div>
    </a>`).join(""):'<p class="lib-empty">No reading history yet.</p>'}function al(t){return t!=null&&t.length?t.map(e=>`
    <a class="lib-card lib-card-link" href="${Ft(e.book_id,e.para_id)}">
      <div class="lib-card-title">${Ne(e.book_title)}</div>
      <div class="lib-card-sub">
        <span class="lib-para">¶${e.para_id} · line ${e.line_id}</span>
      </div>
      <div class="lib-card-date">${Bt(e.created_at)}</div>
    </a>`).join(""):'<p class="lib-empty">No bookmarks yet.</p>'}function cl(t){return t!=null&&t.length?t.map(e=>`
    <a class="lib-card lib-card-link" href="${Ft(e.book_id,e.para_id)}">
      <div class="lib-card-title">${Ne(e.book_title)}
        <span class="lib-para"> · ¶${e.para_id}</span>
      </div>
      <div class="lib-card-note">${Ne(e.text)}</div>
      <div class="lib-card-date">${Bt(e.updated_at)}</div>
    </a>`).join(""):'<p class="lib-empty">No personal notes yet.</p>'}function ll(t){return t!=null&&t.length?t.map(e=>`
    <a class="lib-card lib-card-link" href="${Ft(e.book_id,e.para_id)}">
      <div class="lib-card-title">${Ne(e.book_title)}
        <span class="lib-para"> · ¶${e.para_id}</span>
      </div>
      <div class="lib-card-note">${Ne(e.text)}</div>
      <div class="lib-card-date">${Bt(e.created_at)}</div>
    </a>`).join(""):'<p class="lib-empty">No comments yet.</p>'}function Ne(t=""){return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function ul(){il(),document.addEventListener("click",t=>{const e=t.target.closest(".lib-tab");if(e){document.querySelectorAll(".lib-tab").forEach(n=>n.classList.remove("is-active")),e.classList.add("is-active"),Rr(e.dataset.tab);return}if(t.target.closest("[data-close-lib]")){ui();return}if(t.target.id==="lib-dialog"){ui();return}})}function dl(){var t;if(!document.getElementById("auth-avatar-btn")){const e=document.createElement("button");e.id="auth-avatar-btn",e.className="topbar-btn auth-avatar-btn",e.setAttribute("aria-label","Account"),e.innerHTML=`
      <span class="auth-avatar-inner">
        <img id="auth-avatar-img" src="" alt="" hidden>
        <span id="auth-avatar-initials" aria-hidden="true">${he("user")}</span>
      </span>`,(t=document.querySelector(".topbar-right"))==null||t.prepend(e)}document.getElementById("auth-login-dialog")||document.body.insertAdjacentHTML("beforeend",`
<div id="auth-login-dialog" class="auth-backdrop" aria-modal="true" role="dialog" aria-labelledby="auth-login-title">
  <div class="auth-dialog auth-login-box">
    <button class="auth-dialog-close" data-close="auth-login-dialog" aria-label="Close">✕</button>
    <div class="auth-brand">${he("book",34)}</div>
    <div id="auth-login-title" class="auth-dialog-title">Sign in to E-Piṭaka</div>
    <p class="auth-dialog-sub">Add notes and study alongside the community</p>
    <div class="auth-providers">
      <button id="btn-google"   class="auth-provider-btn" type="button">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
      </button>
      <button id="btn-facebook" class="auth-provider-btn" type="button">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
        Continue with Facebook
      </button>
    </div>
    <p id="auth-login-error" class="auth-error-msg" style="display:none"></p>
    <p class="auth-legal">By continuing you agree to our <a href="#">Terms</a></p>
  </div>
</div>`),document.getElementById("auth-profile-dialog")||document.body.insertAdjacentHTML("beforeend",`
<div id="auth-profile-dialog" class="auth-backdrop" aria-modal="true" role="dialog" aria-labelledby="auth-profile-title">
  <div class="auth-dialog auth-profile-box">
    <button class="auth-dialog-close" data-close="auth-profile-dialog" aria-label="Close">✕</button>
    <div id="auth-profile-title" class="auth-dialog-title">My Profile</div>

    <div class="auth-profile-hero">
      <div class="auth-profile-avatar" id="profile-avatar-wrap">
        <img id="profile-avatar-img" src="" alt="" hidden>
        <span id="profile-avatar-initials"></span>
      </div>
      <div>
        <div id="profile-hero-name"  class="auth-profile-name"></div>
        <div id="profile-hero-email" class="auth-profile-email"></div>
      </div>
    </div>

    <form id="auth-profile-form" novalidate>
      <label class="auth-label" for="profile-input-name">Display name</label>
      <input id="profile-input-name"  class="auth-input" type="text" maxlength="80" placeholder="Your name" autocomplete="off">

      <label class="auth-label" for="profile-input-photo">Avatar URL <small>(optional)</small></label>
      <input id="profile-input-photo" class="auth-input" type="url"  maxlength="512" placeholder="https://…" autocomplete="off">

      <button type="submit" class="auth-submit-btn">Save changes</button>
      <p id="profile-status" class="auth-status-msg" aria-live="polite"></p>
    </form>

    <hr class="auth-rule">
    <button id="btn-signout" class="auth-signout-btn" type="button">Sign out</button>
  </div>
</div>`),document.getElementById("auth-user-menu")||document.body.insertAdjacentHTML("beforeend",`
<div id="auth-user-menu" class="auth-user-menu" role="menu">
  <div id="auth-menu-name"  class="auth-menu-name"></div>
  <div id="auth-menu-email" class="auth-menu-email"></div>
  <hr class="auth-menu-rule">
  <button class="auth-menu-item" id="auth-menu-library-btn" role="menuitem">📚 My Library</button>
  <button class="auth-menu-item" id="auth-menu-profile-btn" role="menuitem">⚙&#xFE0E; Manage profile</button>
  <button class="auth-menu-item auth-menu-danger" id="auth-menu-signout-btn" role="menuitem">↩ Sign out</button>
</div>`)}function Or(t){const e=document.getElementById(t);e&&(e.classList.add("is-visible"),requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add("open"))))}function Pt(t){const e=document.getElementById(t);if(!e)return;e.classList.remove("open");const n=()=>{e.classList.remove("is-visible")};e.addEventListener("transitionend",n,{once:!0}),setTimeout(n,300)}function Nr(){Me(),Or("auth-login-dialog")}function di(){Pt("auth-login-dialog")}function Mr(){Me(),Dr(),Or("auth-profile-dialog")}function hl(){Pt("auth-profile-dialog")}function fl(){const t=document.getElementById("auth-user-menu"),e=document.getElementById("auth-avatar-btn");if(!t||!e)return;const n=e.getBoundingClientRect();t.style.top=`${n.bottom+6}px`,t.style.right=`${window.innerWidth-n.right}px`,t.classList.add("is-visible"),requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add("open")))}function Me(){const t=document.getElementById("auth-user-menu");if(!t)return;t.classList.remove("open");const e=()=>{t.classList.remove("is-visible")};t.addEventListener("transitionend",e,{once:!0}),setTimeout(e,200)}function pl(t){return(t||"?").trim().split(/\s+/).map(e=>{var n;return((n=e[0])==null?void 0:n.toUpperCase())||""}).join("").slice(0,2)||"?"}function xr(t,e,n){n!=null&&n.photo_url?(t.src=n.photo_url,t.hidden=!1,e.hidden=!0):(t.hidden=!0,e.hidden=!1,e.textContent=pl(n==null?void 0:n.display_name))}function Dr(){const t=we.profile;t&&(document.getElementById("profile-hero-name").textContent=t.display_name||"",document.getElementById("profile-hero-email").textContent=t.email||"",document.getElementById("profile-input-name").value=t.display_name||"",document.getElementById("profile-input-photo").value=t.photo_url||"",xr(document.getElementById("profile-avatar-img"),document.getElementById("profile-avatar-initials"),t))}function ml(t,e){const n=document.getElementById("auth-avatar-btn"),i=document.getElementById("auth-avatar-img"),r=document.getElementById("auth-avatar-initials");if(n)if(t&&e){n.classList.add("is-signed-in"),xr(i,r,e);const s=document.getElementById("auth-menu-name"),o=document.getElementById("auth-menu-email");s&&(s.textContent=e.display_name||"User"),o&&(o.textContent=e.email||"")}else n.classList.remove("is-signed-in"),i&&(i.hidden=!0),r&&(r.hidden=!1,r.innerHTML=he("user"))}function gl(){document.addEventListener("click",async t=>{var i;const e=t.target;if(e.closest("#auth-avatar-btn")){if(t.stopPropagation(),we.loggedIn){const r=document.getElementById("auth-user-menu");r!=null&&r.classList.contains("is-visible")?Me():fl()}else Nr();return}const n=(i=e.closest("[data-close]"))==null?void 0:i.dataset.close;if(n){Pt(n);return}if(e.classList.contains("auth-backdrop")&&e.id){Pt(e.id);return}if(!e.closest("#auth-user-menu")&&!e.closest("#auth-avatar-btn")&&Me(),e.closest("#btn-google")){ut(!0);try{await el(),di()}catch(r){console.error("Google sign-in error:",r),hi(r.code==="auth/popup-closed-by-user"||r.code==="auth/cancelled-popup-request"?"Sign-in cancelled.":`Sign-in failed: ${r.message||r.code||"unknown error"}`)}finally{ut(!1)}return}if(e.closest("#btn-facebook")){ut(!0);try{await tl(),di()}catch(r){console.error("Facebook sign-in error:",r),hi(r.code==="auth/popup-closed-by-user"||r.code==="auth/cancelled-popup-request"?"Sign-in cancelled.":`Sign-in failed: ${r.message||r.code||"unknown error"}`)}finally{ut(!1)}return}if(e.closest("#btn-signout")){await li(),hl();return}if(e.closest("#auth-menu-library-btn")){Me(),rl();return}if(e.closest("#auth-menu-profile-btn")){Mr();return}if(e.closest("#auth-menu-signout-btn")){Me(),await li();return}}),document.addEventListener("submit",async t=>{if(!t.target.closest("#auth-profile-form"))return;t.preventDefault();const e=document.getElementById("profile-input-name").value.trim(),n=document.getElementById("profile-input-photo").value.trim(),i=document.getElementById("profile-status");i.textContent="Saving…",i.className="auth-status-msg";try{await nl({display_name:e,photo_url:n||void 0}),i.textContent="✓ Saved",i.classList.add("success"),Dr()}catch(r){console.error("Profile update error:",r),i.textContent="Failed to save.",i.classList.add("error")}})}function ut(t){["btn-google","btn-facebook"].forEach(e=>{const n=document.getElementById(e);n&&(n.disabled=t,n.classList.toggle("is-loading",t))})}function hi(t){const e=document.getElementById("auth-login-error");e&&(e.textContent=t,e.style.display="block")}function bl(){dl(),gl(),we.onChange(ml)}const fi="https://apps.apple.com/app/epitaka-tipitaka-ai-trans/id6830715108",Jt={android:{name:"Google Play",device:"phone",detect:()=>/Android/i.test(navigator.userAgent),url:"https://play.google.com/store/apps/details?id=com.dn.epitaka"},ios:{name:"App Store",device:"iPhone or iPad",detect:()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1,url:fi},macos:{name:"App Store",device:"Mac",detect:()=>/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints<=1,url:fi},windows:{name:"Microsoft Store",device:"PC",detect:()=>/Windows NT/i.test(navigator.userAgent),url:"https://apps.microsoft.com/detail/9nr3sjfr6cf9?hl=en-us&gl=US"}},pi="epitaka_app_banner_shown",$r="epitaka_app_banner_dismissed",yl=720*60*60*1e3,_l=9e3,vl=400;function wl(){for(const t of Object.keys(Jt))try{if(Jt[t].detect())return Jt[t]}catch{}return null}function Il(){try{const t=parseInt(localStorage.getItem($r)||"0",10);return t>0&&Date.now()-t<yl}catch{return!1}}function mi(t){t.classList.remove("show"),t.classList.add("hide"),setTimeout(()=>t.remove(),vl)}function kl(){const t=wl();if(!t)return;let e=!1;try{e=sessionStorage.getItem(pi)==="1"}catch{}if(e||Il())return;try{sessionStorage.setItem(pi,"1")}catch{}const n=document.createElement("div");n.className="app-banner",n.setAttribute("role","status"),n.setAttribute("aria-label","E-Piṭaka app"),n.innerHTML=`
    <div class="app-banner-icon" aria-hidden="true"><img src="/static/icon.png" width="38" height="38" alt=""></div>
    <div class="app-banner-body">
      <div class="app-banner-title">Read with the E-Piṭaka app</div>
      <div class="app-banner-text">Faster reading &amp; offline access on your ${t.device}.</div>
    </div>
    <a class="app-banner-btn" href="${t.url}"
       target="_blank" rel="noopener noreferrer">
      Get it on ${t.name}
    </a>
    <button class="app-banner-close" type="button" aria-label="Dismiss">✕</button>
  `,n.querySelector(".app-banner-close").addEventListener("click",()=>{try{localStorage.setItem($r,String(Date.now()))}catch{}clearTimeout(i),mi(n)}),document.body.appendChild(n),requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.add("show")));const i=setTimeout(()=>mi(n),_l)}function El({bookId:t,lang:e,flow:n,sidebar:i,toggleSettings:r}){var _;const s=((_=document.querySelector(".book-title"))==null?void 0:_.textContent.trim())||t,o=()=>{var y;const g=Li(K());fs({bookId:t,book:s,section:((y=g==null?void 0:g.querySelector(".section-heading-text"))==null?void 0:y.textContent.trim())||"",url:window.location.pathname+window.location.hash,at:Date.now()})};o(),window.addEventListener("epitaka:section",o);function a(g){var y;n?n.turn(g):g>0&&((y=document.querySelector(".book-contents a.section-heading-link"))==null||y.click())}const c=document.getElementById("topbar");let l=null;function d(g){const y=ht().flatMap(b=>Ri(b).map(({el:v})=>({el:v,group:b})));if(!y.length)return;const C=c.offsetHeight+24,O=b=>y[b].el.getBoundingClientRect().top-C;let L=l?y.findIndex(b=>b.el===l.el):-1;if(L!==-1&&(Math.abs(window.scrollY-l.scrollY)<2||Math.abs(O(L))<80))L+=g;else{const b=_t(y.map(v=>v.el),C);L=y.findIndex(v=>v.el===b),(g>0?O(L)<=4:O(L)>=-4)&&(L+=g)}const f=y[L];f&&(window.scrollBy({top:O(L),behavior:"instant"}),l={el:f.el,scrollY:window.scrollY},vt(f.group,f.el))}function p(g){const y=Ve(e);y.fontSize=g?Math.min(32,Math.max(10,(parseInt(y.fontSize,10)||22)+g)):22,Ai(y),mn(y)}wt("Reading",[{keys:["j"],label:"Next line",run:()=>d(1)},{keys:["k"],label:"Previous line",run:()=>d(-1)},{keys:["]","ArrowRight"],label:"Next section",run:()=>a(1)},{keys:["[","ArrowLeft"],label:"Previous section",run:()=>a(-1)},{keys:["+","="],show:["+"],label:"Larger text",run:()=>p(1)},{keys:["-"],label:"Smaller text",run:()=>p(-1)},{keys:["0"],label:"Default text size",run:()=>p(0)}]),wt("Panels",[{keys:["c"],label:"Table of contents",run:()=>i.toggle("toc")},{keys:["o"],label:"Outline with study guides",run:()=>i.toggle("outline")},{keys:["s"],label:"Settings",run:r}])}const{bookId:Sl,baseUrl:Tl}=window.BOOK_CONFIG,Ur=1e3,Cl=1e4,Ht=(t,e)=>t*Ur+e,Ye=t=>Math.floor(t/Ur),Yt=t=>Ri(t).map(e=>({key:Ht(e.para,e.line),el:e.el}));function Le(t,e,n){let i=-1,r=t-1;for(;i<r;){const s=i+r+1>>1;e(s)<=n?i=s:r=s-1}return i}const ze=new Map;function gi(t,e,n){const i=`${t}|${e}`;return ze.has(i)||(ze.set(i,null),fetch(`${Tl}/api/book/${encodeURIComponent(t)}/sync/${encodeURIComponent(e)}`).then(r=>r.ok?r.json():Promise.reject(new Error(`HTTP ${r.status}`))).catch(()=>(setTimeout(()=>ze.delete(i),Cl),[])).then(r=>{ze.set(i,r),n()})),ze.get(i)}function Al(t,e,n,i){const r=t>e,s=r?gi(e,t,i):gi(t,e,i);if(!s)return;if(!s.length)return null;const o=d=>s[2*d+(r?1:0)],a=d=>s[2*d+(r?0:1)],c=s.length/2,l=Math.max(0,Le(c,o,n));return a(Le(c,o,o(l)-1)+1)}const Pl=75,Ll=window.matchMedia("(prefers-reduced-motion: reduce)");function Br(t){let e=null,n=!1,i=0;function r(a){n=!1;const c=1-Math.exp(-Math.max(8,a-i)/Pl);if(i=a,!(e!=null&&e.el.isConnected)){e=null;return}const l=e.el.getBoundingClientRect().top-e.y;if(Math.abs(l)<1){e=null;return}const p=Ll.matches||Math.abs(l)>2*window.innerHeight?l:Math.sign(l)*Math.max(1,Math.abs(l)*c);t(p)&&s()}function s(){n=!0,requestAnimationFrame(r)}function o(){n||(i=performance.now(),s())}return{to(a,c){e={el:a,y:c},o()},resume(){e&&o()},stop(){e=null}}}function Fr(){let t=null;return e=>{t!==e&&(t==null||t.classList.remove("par-at"),t=e,t==null||t.classList.add("par-at"))}}function Rl(t){const e=Fr();let n=null,i=!1;const r=Br(d=>{const p=window.scrollY;return window.scrollBy({top:d,behavior:"instant"}),window.scrollY!==p}),s=document.querySelector(".reading-flow");s&&new ResizeObserver(()=>r.resume()).observe(s);const o=d=>Number(d.dataset.paraId);function a(d){var y;const p=ht(),_=p[Math.max(0,Le(p.length,C=>o(p[C]),Ye(d)))];if(!_)return null;const g=Yt(_);return((y=g[Math.max(0,Le(g.length,C=>g[C].key,d))])==null?void 0:y.el)||_}function c(d){const p=ht();return p.length?d<o(p[0])?"prev":d>o(p.at(-1))?"next":null:null}async function l(d,p){if(n={key:d,y:p},i)return;i=!0;for(let g=0;n&&g<8;g++){const y=c(Ye(n.key));if(!y||!await t(y))break}i=!1;const _=n&&a(n.key);_&&(e(_),r.to(_,n.y))}return{book:Sl,reveal:l,mark:d=>e(d===null?null:a(d)),stop(){n=null,r.stop()},lineAt(d){const p=_t(ht(),d),_=p?Yt(p):[],g=_t(_.map(y=>y.el),d);return _.find(y=>y.el===g)||null},lineOf(d){const p=d.closest(".para-group"),_=p?Yt(p):[];return _.find(g=>g.el.contains(d))||_[0]||null}}}const{baseUrl:Ol,lang:Hr}=window.BOOK_CONFIG,bi=20,yi=900,_i=16;function Nl(t){const e=Ve(Hr),n=r=>r?"":' style="display:none"',i=document.createElement("div");return i.className="par-chunk",i.innerHTML=t.lines.map((r,s)=>{var a;const o=r.para!==((a=t.lines[s-1])==null?void 0:a.para);return`<div class="par-line${r.title?" par-title":""}${o?" par-first":""}" data-key="${Ht(r.para,r.line)}">
      ${r.pali?`<div class="pali-text" lang="pi"${n(e.pali||r.title||!r.translation)}>${r.pali}</div>`:""}
      ${r.translation?`<div class="translation-text"${n(e.translation||r.title)}>${r.translation}</div>`:""}
    </div>`}).join(""),Be(i),i}function Ml(t,e){const n=document.createElement("section");n.className=`par-col layer-${t.id}`,n.dataset.column=t.id,n.setAttribute("aria-label",`${t.name} beside the text`),n.innerHTML=`
    <div class="par-row">
      <span class="par-title-slot"></span>
      <span class="par-num"></span>
      <button type="button" class="par-btn" data-go="prev" aria-label="Previous passage" title="Previous passage (,)">${he("left",18)}</button>
      <button type="button" class="par-btn" data-go="next" aria-label="Next passage" title="Next passage (.)">${he("right",18)}</button>
      <a class="par-btn" aria-label="Open this book" title="Open this book here (g)">${he("external",17)}</a>
    </div>
    <div class="par-body" tabindex="0"></div>
    <p class="par-note" hidden></p>`;const i=m=>n.querySelector(m),r=i(".par-body"),s=Fr();let o=null,a=[],c=[],l=[],d=null,p=0,_=0;const g={next:!1,prev:!1,goal:!1};let y=null,C="";const O=()=>a.map(m=>`${m.el.offsetWidth}x${m.el.offsetHeight}`).join();function L(m){O()===C&&(y=m&&{el:m,offset:m.getBoundingClientRect().top-r.getBoundingClientRect().top})}const f=new ResizeObserver(()=>{C=O(),!(!(y!=null&&y.el.isConnected)||!n.isConnected)&&(r.scrollTop+=y.el.getBoundingClientRect().top-r.getBoundingClientRect().top-y.offset)}),b=Br(m=>{y=null;const k=r.scrollTop;return r.scrollTop+=m,r.scrollTop!==k});async function v(m){const k=p,S=await fetch(`${Ol}/api/book/${encodeURIComponent(o)}/text/${m}?lang=${encodeURIComponent(Hr)}`);if(!S.ok)throw new Error(`HTTP ${S.status}`);const M=await S.json();return k===p?{...M,el:Nl(M)}:null}function E(){f.disconnect(),a.forEach(m=>f.observe(m.el)),C=O(),c=[...r.querySelectorAll(".par-line")],l=c.map(m=>Number(m.dataset.key))}async function P(m){const k=m==="next"?a.at(-1):a[0];if(!k||k[m]===null||g[m])return!1;g[m]=!0;const S=_;try{const M=await v(k[m]);if(!M||S!==_)return!1;if(m==="next")a.push(M),r.append(M.el);else{a.unshift(M);const $=k.el.getBoundingClientRect().top;r.prepend(M.el),r.scrollTop+=k.el.getBoundingClientRect().top-$}return E(),b.resume(),!0}catch{return!1}finally{S===_&&(g[m]=!1)}}function x(){!a.length||g.goal||(r.scrollHeight-r.scrollTop-r.clientHeight<yi&&P("next").then(m=>m&&x()),r.scrollTop<yi&&P("prev").then(m=>m&&x()))}const V=m=>a.length&&m>=a[0].index&&m<=a.at(-1).index;async function ie(m){const k=await v(m);k&&(_++,g.next=g.prev=!1,a=[k],r.replaceChildren(k.el),r.scrollTop=0,E())}async function W(m,k){if(d={key:m,y:k},g.goal)return;g.goal=!0;const S=p;try{for(let $;d&&!V($=Math.floor(Ye(d.key)/bi));){r.setAttribute("aria-busy","true");const H=["next","prev"].find(z=>{var u;return((u=z==="next"?a.at(-1):a[0])==null?void 0:u[z])===$});if((!H||!await P(H))&&await ie($),S!==p)return}const M=d&&c[Math.max(0,Le(l.length,$=>l[$],d.key))];if(M){s(M);const{top:$,bottom:H}=r.getBoundingClientRect();b.to(M,Math.max($+_i,Math.min(d.y,H-120)))}}catch{if(S!==p)return;a=[],r.innerHTML='<p class="par-empty">The text could not be loaded. <button type="button" class="par-retry">Try again</button></p>',E()}finally{S===p&&(g.goal=!1,r.removeAttribute("aria-busy"),X(),x())}}const re=()=>r.getBoundingClientRect().top+_i,se=()=>a.flatMap((m,k)=>k?m.marks.filter(S=>S.para>=m.index*bi):m.marks);function F(m){const k=_t(c,m);return k&&{key:Number(k.dataset.key),el:k}}function q(m){const k=se();return k[Le(k.length,S=>k[S].para,m)]||null}function X(){const m=F(re()+6);if(L(m==null?void 0:m.el),!m)return;const k=Ye(m.key),S=q(k);i(".par-num").textContent=S!=null&&S.number?`§ ${S.number}`:"",i("a.par-btn").href=Oi(o,S==null?void 0:S.slug,k),i('[data-go="prev"]').disabled=a[0].prev===null&&r.scrollTop<2,i('[data-go="next"]').disabled=a.at(-1).next===null&&r.scrollTop+r.clientHeight>r.scrollHeight-2}async function oe(m){const k=F(re()+6);if(!k)return;const S=Ye(k.key),M=()=>{const H=se().filter(z=>z.numbered);return m==="next"?H.find(z=>z.para>S):H.findLast(z=>z.para<S)};let $=M();for(let H=0;!$&&H<6&&await P(m);H++)$=M();$?await W(Ht($.para,0),re()):r.scrollBy({top:(m==="next"?.8:-.8)*r.clientHeight})}let Q=!1;return r.addEventListener("scroll",()=>{Q||(Q=!0,requestAnimationFrame(()=>{Q=!1,n.isConnected&&(X(),x(),e.onScroll())}))},{passive:!0}),n.addEventListener("change",m=>{m.target.matches(".par-book")&&e.onPick(m.target.value)}),{layer:t.id,root:n,unplaced:!0,get book(){return o},setBook(m,k){m.book_id!==o&&(o=m.book_id,p++,_++,a=[],d=null,g.next=g.prev=g.goal=!1,b.stop(),s(null),r.replaceChildren(),r.setAttribute("aria-busy","true"),E(),this.unplaced=!0),i(".par-title-slot").innerHTML=k.length>1?`<select class="par-book" aria-label="Book">${k.map(S=>`<option value="${ee(S.book_id)}" ${S.book_id===o?"selected":""}>${ee(S.name)}</option>`).join("")}</select>`:`<span class="par-name pali-text">${ee(m.name)}</span>`},note(m){i(".par-note").textContent=m,i(".par-note").hidden=!m},fail(m){r.removeAttribute("aria-busy"),r.innerHTML=`<p class="par-empty">${ee(m)}</p>`},reveal:W,retry(){d&&W(d.key,d.y)},turn:oe,top:re,mark:m=>s(m===null?null:c[Le(l.length,k=>l[k],m)]||null),stop:()=>b.stop(),lineAt:F,lineOf(m){const k=m.closest(".par-line");return k&&{key:Number(k.dataset.key),el:k}}}}const dt={mula:{id:"mula",name:"Mūla",hint:"root text"},attha:{id:"attha",name:"Aṭṭhakathā",hint:"commentary"},tika:{id:"tika",name:"Ṭīkā",hint:"sub-commentary"}},qr="epitaka_parallel",vi="epitaka_parallel_lock",wi=768,xl=928,Ii=150,ki=()=>{try{return JSON.parse(sessionStorage.getItem(qr))||{}}catch{return{}}},Dl=t=>{try{sessionStorage.setItem(qr,JSON.stringify(t))}catch{}},cn=()=>`epitaka_parallel_width${document.body.classList.contains("par-two")?"_2":""}`;function jr(t){Number.isFinite(t)?document.body.style.setProperty("--par-share",`${Math.min(100,Math.max(0,t))}vw`):document.body.style.removeProperty("--par-share")}function $l(){let t=NaN;try{t=parseFloat(localStorage.getItem(cn()))}catch{}jr(t)}function Vr(t,e=ye()){const n=e==null?void 0:e.getBoundingClientRect().top;t(),e&&window.scrollBy({top:e.getBoundingClientRect().top-n,behavior:"instant"})}function Ul(t){const e=t.querySelector(".par-resize"),n=s=>s/window.innerWidth*100;function i(s,o){Vr(()=>jr(s),o),e.setAttribute("aria-valuenow",String(Math.round(n(t.offsetWidth))))}function r(){try{localStorage.setItem(cn(),n(t.offsetWidth).toFixed(2))}catch{}}e.addEventListener("pointerdown",s=>{if(s.button)return;s.preventDefault(),e.setPointerCapture(s.pointerId);const o=s.clientX-t.getBoundingClientRect().left,a=ye();let c=!1;document.body.classList.add("par-resizing");const l=d=>{c=!0,i(n(window.innerWidth-d.clientX+o),a)};e.addEventListener("pointermove",l),e.addEventListener("lostpointercapture",()=>{e.removeEventListener("pointermove",l),document.body.classList.remove("par-resizing"),c&&r()},{once:!0})}),e.addEventListener("dblclick",()=>{i(null);try{localStorage.removeItem(cn())}catch{}}),e.addEventListener("keydown",s=>{const o={ArrowLeft:24,ArrowRight:-24}[s.key];o&&(s.preventDefault(),s.stopPropagation(),i(n(t.offsetWidth+o)),r())})}function Bl(t){const e=Object.keys(dt).flatMap(u=>[...document.querySelectorAll(`.ref-btn--${u}, .topbar-more__ref-btn--${u}`)].map(h=>[u,h]));if(!e.length)return;let n=null,i=null,r=[],s=ki().books||{},o=!0;try{o=localStorage.getItem(vi)!=="off"}catch{}const a=Rl(t);let c=a,l=null;const d=()=>r.length>0,p=u=>r.find(h=>h.layer===u),_=()=>{var u;return Number((u=ye())==null?void 0:u.dataset.paraId)||K()},g=()=>Dl({layers:r.map(u=>u.layer),books:s});function y(){const h=document.body.matches(".sb-pinned.sb-drawer-open")&&parseFloat(getComputedStyle(document.body).getPropertyValue("--sb-width"))||0;return window.innerWidth-h>=xl?2:1}const C=u=>u!==a?u.top():window.innerWidth<wi?Ii:r[0].top();function O(u){const h=C(u),w=u.lineAt(h+6);return w&&{key:w.key,y:h}}let L=null,f=null;function b({place:u=O(c),force:h=!1}={}){if(!d()||!u)return;const w=[a,...r].filter(R=>R!==c&&R.book&&(o||R.unplaced)),A=`${c.book}:${u.key}`;if(!w.length||!h&&A===L&&!w.some(R=>R.unplaced))return;L=A;const D=()=>b({place:f===null?void 0:u,force:!0}),U=new Map([[c,u.key]]),N=new Set;for(const R of[!0,!1])for(const ae of w)if(!(U.has(ae)||N.has(ae)))for(const[ot,Qr]of R?[[c,u.key]]:[...U]){const at=Al(ot.book,ae.book,Qr,D);if(at===void 0?N.add(ae):at!==null&&U.set(ae,at),at!==null)break}o&&c.mark(u.key);for(const R of w)U.has(R)?(R.reveal(U.get(R),R===a?v(u.y):u.y),R.unplaced=!1):R.unplaced&&!N.has(R)&&E(R)}const v=u=>window.innerWidth<wi?Ii:Math.max(r[0].top(),Math.min(u,window.innerHeight-160));function E(u){var w;const h=(w=ft(n,_()))==null?void 0:w.targets[u.book];u.reveal(Ht((h==null?void 0:h.para)||0,0),u.top()),u.unplaced=!1}let P=!1;function x(){P||(P=!0,requestAnimationFrame(()=>{P=!1,b()}))}window.addEventListener("scroll",()=>{!d()||c!==a||f!==null&&Math.abs(window.scrollY-f)<2||(f=null,x())},{passive:!0});function V(u){u.stop(),f=null,u!==a&&(l=u),c=u}const ie=/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| |Enter)$/;for(const u of["wheel","touchstart","pointerdown","keydown"])document.addEventListener(u,h=>{var A,D;if(!d()||u==="keydown"&&!ie.test(h.key))return;((D=(A=h.target).closest)==null?void 0:D.call(A,".par"))?h.target.closest(".par-body")&&V(p(h.target.closest(".par-col").dataset.column)):V(a)},{capture:!0,passive:!0});function W(u,h){!o||!h||(V(u),u===a&&(f=window.scrollY),b({place:{key:h.key,y:h.el.getBoundingClientRect().top},force:!0}))}const re=u=>!u.target.closest("a, button, input, select")&&window.getSelection().isCollapsed;function se(u){o=u;try{localStorage.setItem(vi,u?"on":"off")}catch{}if(X(),u){F(),b({force:!0});return}for(const h of[a,...r])h.stop(),h.mark(null);r.forEach(h=>h.note(""))}function F(){const u=ft(n,_()),h=(u==null?void 0:u.targets)||{};for(const w of r){const A=n.books.filter(N=>N.layer===w.layer),D=A.find(N=>N.book_id===s[w.layer])||A.find(N=>{var R;return(R=h[N.book_id])==null?void 0:R.exact})||A.find(N=>h[N.book_id])||A.find(N=>N.book_id===w.book)||A[0];D.book_id!==w.book&&w.setBook(D,A);const U=h[D.book_id];w.note(!u||U!=null&&U.exact?"":U?`No separate passage for § ${u.number}. Showing the nearest one before it, § ${U.number}.`:`No passage for § ${u.number} was found in this book.`)}}function q(){i=document.createElement("aside"),i.className="par",i.id="parallel-panel",i.tabIndex=-1,i.setAttribute("aria-label","Related books beside the text"),i.innerHTML=`
      <div class="par-resize" role="separator" aria-orientation="vertical" tabindex="0"
           aria-label="Width of the panel" title="Drag to change the width, double-click to reset"></div>
      <div class="par-head">
        <div class="par-layers">${Object.values(dt).filter(({id:u})=>e.some(([h])=>h===u)).map(({id:u,name:h,hint:w})=>`<button type="button" class="layer-${u}" data-layer="${u}" title="${h}, ${w}">${h}</button>`).join("")}</div>
        <button type="button" class="par-lock"></button>
        <button type="button" class="par-close" aria-label="Close" title="Close (Esc)">${he("close",18)}</button>
      </div>
      <div class="par-cols"></div>`,document.body.appendChild(i),Ul(i),i.addEventListener("click",u=>{var A;const h=u.target.closest("[data-layer]"),w=p((A=u.target.closest(".par-col"))==null?void 0:A.dataset.column);if(h)M(h.dataset.layer);else if(u.target.closest(".par-lock"))se(!o);else if(u.target.closest(".par-close"))S();else if(w)u.target.closest(".par-retry")?w.retry():u.target.closest("[data-go]")?oe(w,u.target.closest("[data-go]").dataset.go):re(u)&&W(w,w.lineOf(u.target));else return})}function X(){document.body.classList.toggle("par-locked",o&&d());for(const[h,w]of e)w.classList.toggle("is-open",!!p(h));i.querySelectorAll("[data-layer]").forEach(h=>h.setAttribute("aria-pressed",String(!!p(h.dataset.layer))));const u=i.querySelector(".par-lock");u.setAttribute("aria-pressed",String(o)),u.setAttribute("aria-label","Scroll together"),u.title=o?"The texts scroll together. Click to scroll each one separately (x)":"Each text scrolls separately. Click to scroll them together (x)",u.innerHTML=he(o?"lock":"unlock",18)}function oe(u,h){u&&(V(u),u.turn(h))}function Q(){Vr(()=>{document.body.classList.toggle("par-open",d()),document.body.classList.toggle("par-two",r.length>1),$l();const u=i.querySelector(".par-cols");[...u.children].forEach(h=>{r.some(w=>w.root===h)||h.remove()}),r.forEach((h,w)=>{u.children[w]!==h.root&&u.insertBefore(h.root,u.children[w]||null)})}),X(),g()}async function m(...u){i||q();for(const h of u){if(p(h))continue;r=r.slice(0,y()-1);const w=Ml(dt[h],{onScroll:()=>{c===w&&x()},onPick:D=>{s={...s,[h]:D},g(),n&&(F(),b())}}),A=Object.keys(dt);r=[...r,w].sort((D,U)=>A.indexOf(D.layer)-A.indexOf(U.layer)),l=w}if(r.includes(c)||(c=a),Q(),!n){try{n=await Qt(Re(ye()))}catch{}if(!n){r.forEach(h=>h.fail("The text could not be loaded. Close this panel and open it again."));return}}F(),b({force:!0})}function k(u){r=r.filter(h=>!u.includes(h)),c!==a&&!r.includes(c)&&(c=a),r.includes(l)||(l=r[0]||null),d()||(a.stop(),a.mark(null)),Q()}const S=()=>k(r),M=u=>p(u)?k([p(u)]):m(u);window.addEventListener("resize",()=>{r.length>y()&&k(r.slice(1))});function $(u){var A,D,U;const h=((A=ft(n,u))==null?void 0:A.targets)||{},w={};for(const N of n.books){const R=w[N.layer]=(w[N.layer]||0)+1,ae=h[N.book_id];if(!ae)continue;const ot=Oi(N.book_id,ae.slug,ae.para);(D=document.getElementById(`ref-${N.layer}-${R}`))==null||D.setAttribute("href",ot),R===1&&((U=document.getElementById(`ref-${N.layer}-mobile`))==null||U.setAttribute("href",ot))}}if(K()){document.addEventListener("click",h=>{var A;if(h.button||h.metaKey||h.ctrlKey||h.shiftKey||h.altKey)return;const w=e.find(([,D])=>D.contains(h.target));w&&(h.preventDefault(),h.stopPropagation(),(A=document.getElementById("topbar-more-menu"))==null||A.classList.remove("open"),M(w[0]))},!0),document.getElementById("main-content").addEventListener("click",h=>{const w=h.target.closest(".section-content.open .para-group");!w||!d()||(vt(w),re(h)&&W(a,a.lineOf(h.target)))}),window.addEventListener("epitaka:paragraph",h=>{d()&&W(a,a.lineOf(h.detail.line||ye()))}),os(async h=>{let w;try{w=await Qt(Re(ye()))}catch{return}!w||_()!==h||(n=w,$(h),!(!d()||!o||c!==a)&&(F(),b()))});const u=(ki().layers||[]).filter(h=>e.some(([w])=>w===h));u.length&&m(...u.slice(0,y()))}document.addEventListener("keydown",u=>{u.key!=="Escape"||!d()||u.defaultPrevented||document.querySelector(".pal-overlay.show, .kb-overlay.show, .qs.open, .modal.show, #settings-modal.show, #credits-modal.show, #sb-drawer.open, .cite.open, .book-link-popup.show, .topbar-more__menu.open, .lang-dropdown__menu.open")||S()},!0);function H(u){if(K()){M(u);return}e.find(([h])=>h===u)[1].click()}const z=u=>()=>e.some(([h])=>h===u);wt("Compare",[{keys:["m"],label:"Mūla (root text) beside the text",when:z("mula"),run:()=>H("mula")},{keys:["a"],label:"Aṭṭhakathā (commentary) beside the text",when:z("attha"),run:()=>H("attha")},{keys:["t"],label:"Ṭīkā (sub-commentary) beside the text",when:z("tika"),run:()=>H("tika")},{keys:["x"],label:"Scroll the texts together, or each one separately",when:d,run:()=>se(!o)},{keys:["."],label:"Next passage in the panel",when:d,run:()=>oe(l,"next")},{keys:[","],label:"Previous passage in the panel",when:d,run:()=>oe(l,"prev")},{keys:["g"],label:"Open the panel’s book",when:d,run:()=>{var u;return(u=l==null?void 0:l.root.querySelector("a.par-btn[href]"))==null?void 0:u.click()}}])}async function Fl(t,e={}){const{successMessage:n="Copied ✓",errorMessage:i="Copy failed – please select & copy manually",toast:r=null}=e;if(navigator.clipboard&&window.isSecureContext)try{return await navigator.clipboard.writeText(t),r?r(n):console.log(n),!0}catch(a){console.warn("Clipboard API failed:",a)}const s=document.createElement("textarea");Object.assign(s.style,{position:"fixed",top:"0",left:"0",width:"1px",height:"1px",fontSize:"16px",border:"none",outline:"none",background:"transparent",color:"transparent",caretColor:"transparent"}),s.setAttribute("readonly",""),s.value=t,document.body.appendChild(s),s.focus(),s.setSelectionRange(0,t.length);let o=!1;try{o=document.execCommand("copy")}catch(a){console.warn("execCommand('copy') failed:",a)}return document.body.removeChild(s),o?(r?r(n):console.log(n),!0):(Hl(t),!1)}function Hl(t){var r;(r=document.getElementById("_cb-modal"))==null||r.remove();const e=document.createElement("div");e.id="_cb-modal",Object.assign(e.style,{position:"fixed",inset:"0",zIndex:"999999",background:"rgba(0,0,0,0.55)",display:"flex",alignItems:"center",justifyContent:"center",padding:"16px",boxSizing:"border-box"}),e.innerHTML=`
    <div style="
      background:#fff; color:#111; border-radius:12px;
      padding:20px; width:100%; max-width:480px;
      box-shadow:0 8px 32px rgba(0,0,0,.35); font-family:sans-serif;
    ">
      <p style="margin:0 0 10px; font-size:15px; font-weight:600;">
        Tap &amp; hold the text below, then choose <em>Copy</em>:
      </p>
      <textarea readonly style="
        width:100%; box-sizing:border-box; height:120px;
        font-size:14px; line-height:1.5; padding:8px;
        border:1px solid #ccc; border-radius:6px;
        resize:none; background:#f9f9f9; color:#111;
      ">${t.replace(/</g,"&lt;")}</textarea>
      <button id="_cb-close" style="
        margin-top:12px; width:100%; padding:10px;
        background:#4a90e2; color:#fff; border:none;
        border-radius:8px; font-size:15px; cursor:pointer;
      ">Close</button>
    </div>`,document.body.appendChild(e);const n=e.querySelector("textarea");setTimeout(()=>{n.focus(),n.select()},50);const i=()=>e.remove();e.querySelector("#_cb-close").addEventListener("click",i),e.addEventListener("click",s=>{s.target===e&&i()})}const Wr={pts:"PTS",vri:"VRI",myanmar:"Myanmar",thai:"Thai"},ql=["","i","ii","iii","iv","v","vi","vii","viii","ix","x"],{baseUrl:jl,bookId:Vl,lang:zr}=window.BOOK_CONFIG,Lt=new Map;let J=null;const Rt=t=>t.replace(/\s+/g," ").trim(),Xt=t=>Rt(t||"").replace(/^\d+\.\s*/,"");function Wl(t,e,n){var p;let i=(p=n==null?void 0:n.pages)==null?void 0:p[e],r=i;for(const _ of t.closest(".section-content").querySelectorAll(".para-group")){const g=[..._.querySelectorAll(`.page-num-badge[data-page-system="${e}"]`)].map(y=>y.textContent.trim().split(/\s+/).pop());if(_===t){const y=_.querySelector(".sentence-row");g.length&&(!i||y!=null&&y.querySelector(`.page-num-badge[data-page-system="${e}"]`))&&(i=g[0]),r=g.at(-1)||i;break}g.length&&(i=g.at(-1))}if(!i)return"";const[s,o]=i.split("."),[a,c]=r.split("."),l=_=>String(_).replace(/^0+/,""),d=s===a&&c!==o?`–${l(c)}`:"";return[Wr[e],n.abbr,ql[s]??s,l(o)+d].filter(Boolean).join(" ")}function Kr(t){var n;return`${new URL(((n=document.querySelector('link[rel="canonical"]'))==null?void 0:n.href)||window.location.href).origin}${jl}/${zr}/book/${encodeURIComponent(Vl)}/${Re(t)}#${t.dataset.paraId}`}function Ot(t){var C;const e=Number(t.dataset.paraId),n=Lt.get(Re(t)),i=t.closest(".section-block").querySelector(".section-heading-text"),r=(C=document.querySelector(".book-title"))==null?void 0:C.textContent,s=n==null?void 0:n.sutta,o=Xt(i==null?void 0:i.textContent),a=n&&ft(n,e),c=Ve(zr).pageSystem,l=[...new Set(["pts",Wr[c]?c:"vri"])],d=a&&a.para<=e?a.number:"",p=/^(.*?)(\d+)-(\d+)$/.exec((s==null?void 0:s.ref)||""),_=p&&+d>=+p[2]&&+d<=+p[3],g=[_?p[1]+d:s==null?void 0:s.ref,s!=null&&s.ref&&!o.includes(Xt(s.title))?Xt(s.title):"",o,s!=null&&s.ref?"":Rt(r||""),d&&!_?`§ ${d}`:""].filter((O,L,f)=>O&&f.indexOf(O)===L).join(", "),y=n?l.map(O=>Wl(t,O,n)).filter(Boolean).join("; "):"";return`${g}. ${y?`${y}. `:""}E-Piṭaka, ${Kr(t)}`}function zl(t){const e=window.getSelection();if(e&&!e.isCollapsed&&t.contains(e.anchorNode)){const r=Rt(e.toString());if(r)return`“${r}”`}const n=r=>{const s=r.cloneNode(!0);return s.querySelectorAll("sup").forEach(o=>o.remove()),s.textContent},i=r=>Rt([...t.querySelectorAll(r)].filter(s=>s.style.display!=="none").map(n).join(" "));return[i(".pali-text"),i(".translation-text")].filter(Boolean).join(`

`)}let Ei;function Kl(t){let e=document.querySelector(".toast");e||(e=document.createElement("div"),e.className="toast",e.setAttribute("role","status"),document.body.appendChild(e)),e.textContent=t,e.classList.add("show"),clearTimeout(Ei),Ei=setTimeout(()=>e.classList.remove("show"),2400)}const Si={passage:{text:t=>`${zl(t)}

${Ot(t)}`,done:"Text and citation copied"},cite:{text:Ot,done:"Citation copied"},link:{text:Kr,done:"Link copied"}};function ln(t,e){e&&Fl(Si[t].text(e),{successMessage:Si[t].done,errorMessage:"Copying was blocked by the browser",toast:Kl})}function Nt(t=!1){if(!J)return;const{button:e}=J;J.el.remove(),J=null,e.setAttribute("aria-expanded","false"),t&&e.focus()}function Gl(t){const e=t.closest(".para-group"),n=(J==null?void 0:J.button)===t;if(Nt(),n)return;const i=document.createElement("div");i.className="cite open",i.setAttribute("role","dialog"),i.setAttribute("aria-label","Cite this passage"),i.innerHTML=`
    <p class="cite-text">${ee(Ot(e))}</p>
    <div class="cite-actions">
      <button type="button" data-copy="passage">Copy text and citation <kbd>y</kbd></button>
      <button type="button" data-copy="cite">Citation only <kbd>⇧ Y</kbd></button>
      <button type="button" data-copy="link">Link only</button>
    </div>`,i.addEventListener("click",r=>{var o;const s=(o=r.target.closest("[data-copy]"))==null?void 0:o.dataset.copy;s&&(ln(s,e),Nt(!0))}),t.after(i),t.setAttribute("aria-expanded","true"),J={el:i,button:t},Lt.has(Re(e))||un(Re(e)).then(()=>{i.querySelector(".cite-text").textContent=Ot(e)})}async function un(t){if(!(!t||Lt.has(t)))try{Lt.set(t,await Qt(t))}catch{}}function Gr(t){for(const e of t.querySelectorAll(".para-group")){const n=document.createElement("button");n.type="button",n.className="cite-btn",n.title="Cite this passage (y)",n.setAttribute("aria-label","Cite this passage"),n.setAttribute("aria-expanded","false"),n.innerHTML=he("quote",17),n.addEventListener("mousedown",i=>i.preventDefault()),e.prepend(n)}}function Jl(){if(!K())return;Gr(document),un(K()),window.addEventListener("epitaka:section",()=>un(K())),document.addEventListener("click",e=>{const n=e.target.closest(".cite-btn");n?Gl(n):J&&!J.el.contains(e.target)&&Nt()}),document.addEventListener("keydown",e=>{e.key==="Escape"&&J&&(e.stopPropagation(),Nt(!0))},!0);const t=()=>{var n,i,r;const e=((n=window.getSelection())==null?void 0:n.isCollapsed)===!1?window.getSelection().anchorNode:null;return((r=(i=(e==null?void 0:e.nodeType)===3?e.parentElement:e)==null?void 0:i.closest)==null?void 0:r.call(i,".para-group"))||ye()};wt("Reading",[{keys:["y"],label:"Copy the paragraph with its citation",run:()=>ln("passage",t())},{keys:["Y"],label:"Copy the citation only",run:()=>ln("cite",t())}])}const{bookId:Yl,baseUrl:Xl,lang:Ti}=window.BOOK_CONFIG,Ql=1600,Zl=300,Ln=document.querySelector(".reading-flow"),j={next:document.querySelector(".flow-next"),prev:document.querySelector(".flow-prev")},Mt=()=>[...Ln.querySelectorAll(".section-block")],eu=t=>!!(t!=null&&t.querySelector(".section-content")),Ke={next:null,prev:null};function yt(t,e){return j[t]?(Ke[t]||(Ke[t]=tu(t,e).finally(()=>{Ke[t]=null})),Ke[t]):Promise.resolve(!1)}async function tu(t,e){const n=j[t],i=t==="next"?Mt().at(-1):Mt()[0],r=new URLSearchParams({[t==="next"?"after":"before"]:i.dataset.paraId,lang:Ti});n.classList.remove("is-failed"),n.setAttribute("aria-busy","true");let s;try{const c=await fetch(`${Xl}/api/book/${encodeURIComponent(Yl)}/flow?${r}`);if(!c.ok)throw new Error(`HTTP ${c.status}`);s=await c.json()}catch{return n.classList.add("is-failed"),!1}finally{n.removeAttribute("aria-busy")}const o=document.createElement("div");o.innerHTML=s.html;const a=[...o.children];if(gn(Zr(),o),es(Ve(Ti),o),Be(o),e(o),t==="next")Ln.append(...a);else{const c=document.documentElement;c.style.overflowAnchor="none";const l=i.getBoundingClientRect().top;return i.before(...a),Ci(t,s.link),window.scrollBy({top:i.getBoundingClientRect().top-l,behavior:"instant"}),requestAnimationFrame(()=>{c.style.overflowAnchor=""}),!0}return Ci(t,s.link),!0}function Ci(t,e){const n=j[t];if(e){n.href=e.url;const i=document.createElement("span");i.className="pali-text",i.lang="pi",i.dataset.paliScript=document.body.dataset.serverScript||"ro",i.textContent=e.title,n.querySelector(".pali-text").replaceWith(i);return}n.remove(),j[t]=null,t==="next"&&(document.querySelector(".flow-end").hidden=!1)}function Jr(){const t=document.getElementById("topbar").offsetHeight+24,e=Mt();let n=0,i=e.length-1;for(;n<i;){const r=n+i+1>>1;e[r].getBoundingClientRect().top<=t?n=r:i=r-1}return e[n]}const nu=t=>t.querySelector(".section-heading-text").textContent.trim();function iu(){var c;const t=Jr(),e=Number(t.dataset.paraId),n=ye(),i=n&&Re(n)===e?{para:Number(n.dataset.paraId),top:Math.round(n.getBoundingClientRect().top)}:{para:e,top:Math.round(t.getBoundingClientRect().top)},r=new URL(t.dataset.url,window.location.href),s=r.pathname!==window.location.pathname;if(history.replaceState({...history.state,place:i},"",s?r.pathname:window.location.href),!as(e))return;const o=((c=document.querySelector(".book-title"))==null?void 0:c.textContent.trim())||"";document.title=`${nu(t)} | ${o} | E-Piṭaka`;const a=r.pathname.split("/").pop();document.querySelectorAll(".lang-dropdown__item").forEach(l=>{l.href=l.href.replace(/(\/[a-z]{2,3}\/book\/[^/]+).*$/,`$1/${a}`)})}function Yr(t){t.scrollIntoView({behavior:"instant",block:"start"})}async function ru(t,e){const n=t>0?"next":"prev",i=Jr(),r=()=>{const o=Mt();return(t>0?o.slice(o.indexOf(i)+1):o.slice(0,o.indexOf(i)).reverse()).find(eu)};let s=r();!s&&await yt(n,e)&&(s=r()),s&&Yr(s)}function su({onAdded:t}){var i;if(!Ln)return null;history.scrollRestoration="manual";const e=new IntersectionObserver(async r=>{if(!r.some(o=>o.isIntersecting))return;const s=j.next;e.unobserve(s),await yt("next",t)&&j.next&&e.observe(j.next)},{rootMargin:`0px 0px ${Ql}px 0px`});j.next&&e.observe(j.next);for(const r of["next","prev"])(i=j[r])==null||i.addEventListener("click",async s=>{const o=s.currentTarget;s.button||s.metaKey||s.ctrlKey||s.shiftKey||s.altKey||o.classList.contains("is-failed")||(s.preventDefault(),await yt(r,t)?(r==="next"&&j.next&&e.observe(j.next),r==="prev"&&window.scrollBy({top:-.6*window.innerHeight})):j[r]&&(window.location.href=o.href))});let n;return window.addEventListener("scroll",()=>{clearTimeout(n),n=setTimeout(iu,Zl)},{passive:!0}),{turn:r=>ru(r,t),load:r=>yt(r,t)}}const{baseUrl:ou,lang:au}=window.BOOK_CONFIG;let Ce=null;function dn(){Ce==null||Ce.remove(),Ce=null}async function cu(t){dn();const[e,n,i]=t.dataset.to.split("|"),r=document.createElement("div");r.className="book-link-popup",r.innerHTML=`
    <div class="blp-header">${ee(t.title)}</div>
    <div class="blp-preview"><div class="blp-row">Loading…</div></div>
    <a class="blp-more-btn" href="${ee(t.href)}" target="_blank" rel="noopener">Open ${ee(t.title)} ↗</a>`,document.body.appendChild(r),Ce=r;const s=t.getBoundingClientRect(),o=Math.min(s.left,document.documentElement.clientWidth-r.offsetWidth-8);r.style.top=`${s.bottom+window.scrollY+6}px`,r.style.left=`${Math.max(8,o)+window.scrollX}px`;let a;try{const c=await fetch(`${ou}/api/book/${encodeURIComponent(e)}/link_preview/${n}/${i}?lang=${encodeURIComponent(au)}`);if(!c.ok)throw new Error(`HTTP ${c.status}`);a=(await c.json()).map(l=>`
      <div class="blp-row${l.is_target?" blp-target":""}">
        ${l.pali?`<span class="pali-text blp-pali">${l.pali}</span>`:""}
        ${l.translation?`<span class="translation-text blp-trans">${l.translation}</span>`:""}
      </div>`).join("")}catch{a='<div class="blp-row">The preview could not be loaded.</div>'}r.querySelector(".blp-preview").innerHTML=a}function lu(t){const e=t.closest(".para-link-group, .sentence-row, .book-links-end"),n=t.getAttribute("aria-expanded")!=="true",i=[...e.querySelectorAll(".book-link-badge")].filter(r=>r.dataset.rest||r.classList.contains("book-link-badge--hidden"));i.forEach(r=>{r.dataset.rest="1",r.classList.toggle("book-link-badge--hidden",!n)}),t.setAttribute("aria-expanded",String(n)),t.textContent=`${n?"−":"+"}${i.length}`}function uu(){document.addEventListener("click",t=>{const e=t.target.closest(".book-link-badge");if(e){if(t.metaKey||t.ctrlKey||t.shiftKey||t.altKey)return;t.preventDefault(),cu(e);return}const n=t.target.closest(".book-link-more");n?lu(n):Ce&&!Ce.contains(t.target)&&dn()}),document.addEventListener("keydown",t=>{t.key==="Escape"&&dn()})}const{baseUrl:du,bookId:hu,lang:fu}=window.BOOK_CONFIG;let Ge=null;function hn(){Ge==null||Ge.remove(),Ge=null}async function pu(t){hn();const e=document.createElement("div");e.className="study-modal",e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.setAttribute("aria-label","Study guide"),e.innerHTML=`
    <div class="study-modal-box">
      <div class="study-modal-header">
        <span class="study-modal-kicker">Study guide</span>
        <button type="button" class="modal-close-x" aria-label="Close">✕</button>
      </div>
      <div class="study-modal-body"><div class="study-loading">Loading study guide…</div></div>
      <div class="study-modal-footer"></div>
    </div>`,e.addEventListener("click",i=>{(i.target===e||i.target.closest(".modal-close-x"))&&hn()}),document.body.appendChild(e),Ge=e;const n=e.querySelector(".study-modal-body");try{const i=await fetch(`${du}/api/study/${encodeURIComponent(hu)}/${t}?lang=${encodeURIComponent(fu)}`);if(!i.ok)throw new Error(`HTTP ${i.status}`);const r=await i.json();n.innerHTML=`${r.title?`<h2 class="study-modal-title">${ee(r.title)}</h2>`:""}
      <div class="study-content">${r.content_html}</div>`,r.url&&(e.querySelector(".study-modal-footer").innerHTML=`<a class="study-full-link" href="${ee(r.url)}" target="_blank" rel="noopener">Open full study guide ↗</a>`)}catch{n.innerHTML='<p class="study-loading error">Study guide not available.</p>'}}function mu(){document.addEventListener("click",t=>{const e=t.target.closest(".study-icon");e&&pu(e.dataset.sectionId)}),document.addEventListener("keydown",t=>{t.key==="Escape"&&hn()})}const{bookId:Rn,baseUrl:gu,lang:fn}=window.BOOK_CONFIG,pn=document.getElementById("settings-btn"),Xr=document.getElementById("settings-modal"),bu=document.getElementById("settings-form");ts();const yu=cs({bookId:Rn});function xt(t=document){const e=document.body.getAttribute("data-flow")==="true";t.querySelectorAll(".para-group").forEach(n=>{let i=n.querySelector(".book-links-end");if(e){const r=n.querySelectorAll(".sentence-row .book-link-badge, .sentence-row .book-link-more");if(!r.length)return;i||(i=document.createElement("div"),i.className="book-links-end",n.appendChild(i)),i.innerHTML="",r.forEach(s=>i.appendChild(s.cloneNode(!0)))}else i&&i.remove()})}function _u(){const t=Ve();ss(t),Pi(document.getElementById("pali-script-select"),t.paliScript),Xr.classList.add("show")}const On=ls({openFull:_u,onApply:()=>{Be(document.getElementById("main-content")),xt()}});pn.addEventListener("click",t=>{if(t.stopPropagation(),window.innerWidth<768){const n=document.getElementById("topbar-more-menu"),i=n==null?void 0:n.classList.contains("open");n==null||n.classList.toggle("open"),pn.setAttribute("aria-expanded",!i)}else On.toggle()});bu.addEventListener("submit",t=>{t.preventDefault();const e=ns();e.scriptManuallySet=!0,Ai(e),is(e.theme),mn(e),gn(e.paliScript),Be(document.getElementById("main-content")),xt(),us(),Xr.classList.remove("show")});function vu(){var o,a;const t=document.getElementById("topbar-more-menu");if(!t)return;function e(){t.classList.remove("open"),pn.setAttribute("aria-expanded","false")}(o=t.querySelector(".topbar-more__settings"))==null||o.addEventListener("click",c=>{c.stopPropagation(),e(),On.open()}),(a=t.querySelector(".topbar-more__auth"))==null||a.addEventListener("click",c=>{c.stopPropagation(),e(),we.loggedIn?Mr():Nr()}),document.addEventListener("click",c=>{c.target.closest("#topbar-more")||e()}),document.addEventListener("keydown",c=>{c.key==="Escape"&&t.classList.contains("open")&&e()}),t.querySelectorAll(".topbar-more__link").forEach(c=>{c.addEventListener("click",e)});const n=document.getElementById("topbar-more-tika-group"),i=n==null?void 0:n.querySelector(".topbar-more__tika-menu"),r=n==null?void 0:n.querySelector(".topbar-more__ref-btn");r&&i&&(r.addEventListener("click",c=>{c.stopPropagation();const l=i.classList.contains("open");i.classList.toggle("open"),r.setAttribute("aria-expanded",!l)}),document.addEventListener("click",c=>{c.target.closest("#topbar-more-tika-group")||(i.classList.remove("open"),r==null||r.setAttribute("aria-expanded","false"))}));function s(c){const l=t.querySelector(".topbar-more__auth");l&&(we.loggedIn&&c?l.textContent=c.display_name||"Profile":l.textContent="Sign in")}we.onChange(s)}function wu(){if(!window.BOOK_CONFIG)return;const{baseUrl:t,bookId:e}=window.BOOK_CONFIG;let n=null,i=null,r=null;function s(a){i=a,we.loggedIn&&a!==n&&(n=a,clearTimeout(r),r=setTimeout(async()=>{var g,y;const c=document.querySelector(`.section-block[data-para-id="${a}"]`),l=c==null?void 0:c.querySelector(".section-heading-text"),d=((g=l==null?void 0:l.textContent)==null?void 0:g.trim())||"",p=document.querySelector(".book-title"),_=((y=p==null?void 0:p.textContent)==null?void 0:y.trim())||"";try{const C=await Cr();if(!C)return;fetch(`${t}/api/book/${e}/history`,{method:"PUT",headers:{"Content-Type":"application/json",Authorization:`Bearer ${C}`},body:JSON.stringify({para_id:a,section_title:d,book_title:_})})}catch{}},5e3))}const o=()=>{K()&&s(K())};o(),window.addEventListener("epitaka:section",o),we.onChange(a=>{a&&i!==null&&s(i)})}async function Iu(){if(!K())try{const t=await fetch(`${gu}/api/book/${Rn}/heading_translations?lang=${encodeURIComponent(fn)}`);if(!t.ok)return;const e=await t.json();for(const[n,i]of Object.entries(e)){const r=document.querySelector(`.section-block[data-para-id="${n}"]`);if(!r)continue;let s=r.querySelector(".section-heading-translation");if(!s){const o=r.querySelector(".section-heading-link, .section-heading-empty");if(!o)continue;s=document.createElement("span"),s.className="section-heading-translation",o.appendChild(s)}s.innerHTML=i}}catch(t){console.debug("[book] failed to fetch heading translations",t)}}function ku(){var t;(t=document.querySelector(".section-overview-toggle"))==null||t.addEventListener("click",e=>{const n=e.currentTarget,i=document.getElementById(n.getAttribute("aria-controls")).classList.toggle("is-collapsed");n.setAttribute("aria-expanded",String(!i)),n.textContent=i?"Show the full summary":"Show less"})}document.addEventListener("DOMContentLoaded",async()=>{Be(document.getElementById("main-content"));const t=Ve(fn);mn(t),gn(t.paliScript),Pi(document.getElementById("pali-script-select"),t.paliScript),Be(document.getElementById("main-content")),xt(),document.querySelectorAll(".lang-dropdown__menu a").forEach(f=>{f.addEventListener("click",b=>{var E;const v=(E=f.getAttribute("href"))==null?void 0:E.match(/\/([a-z]{2})\b/);v&&rs(v[1])})}),bl(),ul(),kl(),vu(),ds(),hs(),uu(),mu(),ku();const e=su({onAdded:f=>{Gr(f),xt(f)}});El({bookId:Rn,lang:fn,flow:e,sidebar:yu,toggleSettings:On.toggle}),Bl(f=>(e==null?void 0:e.load(f))??Promise.resolve(!1)),Jl(),ms(),wu(),Iu();function n(f){const b=document.querySelectorAll(".section-block");let v=null;for(const E of b){const P=parseInt(E.dataset.paraId);!isNaN(P)&&P<=f&&(v=E)}return v}function i(f){return[...document.querySelectorAll(".sentence-row")].find(v=>{const E=v.id.match(/^p-(\d+)-l-(\d+)$/);return E&&parseInt(E[1],10)===f})||null}function r(f,b){const v=document.getElementById(`p-${f}-l-${b}`);return(v==null?void 0:v.id)===`p-${f}-l-${b}`?v:null}function s(){document.querySelectorAll(".jump-target-highlight").forEach(f=>{f.classList.remove("jump-target-highlight")})}function o(f,b){var V;const v=ps(b||"").map(Mn).filter(Boolean);if(!f||!v.length)return;const E=document.createTreeWalker(f,NodeFilter.SHOW_TEXT),P=[];let x;for(;x=E.nextNode();)(V=x.parentElement)!=null&&V.closest("script, style, mark")||P.push(x);P.forEach(ie=>{const W=ie.nodeValue,re=Mn(W),se=document.createDocumentFragment();let F=0;for(;;){let q=-1,X=0;for(const Q of v){const m=re.indexOf(Q,F);m!==-1&&(q===-1||m<q||m===q&&Q.length>X)&&(q=m,X=Q.length)}if(q===-1)break;const oe=document.createElement("mark");oe.className="jump-search-term",oe.textContent=W.slice(q,q+X),se.append(W.slice(F,q),oe),F=q+X}F&&(se.append(W.slice(F)),ie.replaceWith(se))})}function a(f,b=""){requestAnimationFrame(()=>{s();const v=f.closest(".para-group")||f;v.classList.remove("jump-target-highlight"),v.offsetWidth,v.classList.add("jump-target-highlight"),v.matches(".para-group")&&vt(v),o(v,b),f.scrollIntoView({behavior:"smooth",block:"center"}),setTimeout(()=>v.classList.remove("jump-target-highlight"),5e3)})}function c(f,b,v){s();const E=f.closest(".para-group")||f;E.offsetWidth,E.classList.add("jump-target-highlight"),E.matches(".para-group")&&vt(E),o(E,b),f.scrollIntoView({behavior:v,block:"center"}),setTimeout(()=>E.classList.remove("jump-target-highlight"),5e3)}let l=!1;for(const f of["wheel","touchmove","keydown","mousedown"])window.addEventListener(f,()=>{l=!0},{once:!0,passive:!0});function d(f){const b=()=>{l||f()};document.fonts&&document.fonts.ready&&document.fonts.ready.then(b).catch(()=>{}),document.readyState==="complete"?requestAnimationFrame(b):window.addEventListener("load",b,{once:!0}),setTimeout(b,800)}function p(f,b,v){let E=0;const P=()=>{const x=isNaN(b)?i(f):r(f,b);if(!x){if(!isNaN(b)&&E++<20){requestAnimationFrame(P);return}_(f);return}c(x,v,"instant"),d(()=>{const V=isNaN(b)?i(f):r(f,b);if(V)c(V,v,"instant");else{const ie=n(f);ie&&ie.scrollIntoView({behavior:"instant",block:"start"})}})};requestAnimationFrame(P)}function _(f){let b=0;const v=()=>{if(!n(f)){b++<20&&requestAnimationFrame(v);return}const P=()=>{const x=n(f);x&&x.scrollIntoView({behavior:"instant",block:"start"})};P(),d(P)};requestAnimationFrame(v)}function g({block:f,para:b,line:v},E=""){window.dispatchEvent(new Event("epitaka:jump"));const P=b&&(v?r(b,v):i(b));P?a(P,E):Yr(f)}document.addEventListener("click",f=>{if(f.defaultPrevented||f.button||f.metaKey||f.ctrlKey||f.shiftKey||f.altKey)return;const b=f.target.closest("a[href]");if(!b||b.target==="_blank")return;const v=Nn(b.href);if(!v)return;f.preventDefault();const E=new URL(b.href);history.pushState(null,"",E.pathname+E.hash),g(v,E.searchParams.get("q")||xn())}),window.addEventListener("popstate",()=>{const f=Nn(window.location.href);if(!f){K()&&window.location.reload();return}const{place:b}=history.state||{};b?y(b):g(f)});function y({para:f,top:b}){const v=document.querySelector(`.para-group[data-para-id="${Number(f)}"]`)||Li(f);return v&&window.scrollBy({top:v.getBoundingClientRect().top-b,behavior:"instant"}),!!v}const{place:C}=history.state||{},O=window.location.hash.replace(/^#/,""),L=new URLSearchParams(window.location.search).get("q")||xn();if(C&&K()&&y(C))d(()=>y(C));else if(O){const f=O.split("-"),b=parseInt(f[0]),v=f.length>=2?parseInt(f[1],10):NaN;isNaN(b)||p(b,v,L)}});
