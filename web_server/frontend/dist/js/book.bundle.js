import{l as Le,s as Vn,a as Mt,b as nr,r as ir,c as rr,d as jn,e as Wn,o as sr,p as or}from"./settings-BGa7qBRe.chunk.js";import{a as Ae,i as ar,b as cr,r as lr}from"./quick-settings-ooxKgYTX.chunk.js";import{i as j,a as ur,b as We,e as U,q as dr,f as en}from"./palette-BV1IlCIX.chunk.js";import{i as hr,h as tn}from"./hit-nav-o6tU--DN.chunk.js";const fr=()=>{};var nn={};/**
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
 */const zn=function(n){const e=[];let t=0;for(let i=0;i<n.length;i++){let r=n.charCodeAt(i);r<128?e[t++]=r:r<2048?(e[t++]=r>>6|192,e[t++]=r&63|128):(r&64512)===55296&&i+1<n.length&&(n.charCodeAt(i+1)&64512)===56320?(r=65536+((r&1023)<<10)+(n.charCodeAt(++i)&1023),e[t++]=r>>18|240,e[t++]=r>>12&63|128,e[t++]=r>>6&63|128,e[t++]=r&63|128):(e[t++]=r>>12|224,e[t++]=r>>6&63|128,e[t++]=r&63|128)}return e},pr=function(n){const e=[];let t=0,i=0;for(;t<n.length;){const r=n[t++];if(r<128)e[i++]=String.fromCharCode(r);else if(r>191&&r<224){const s=n[t++];e[i++]=String.fromCharCode((r&31)<<6|s&63)}else if(r>239&&r<365){const s=n[t++],o=n[t++],c=n[t++],a=((r&7)<<18|(s&63)<<12|(o&63)<<6|c&63)-65536;e[i++]=String.fromCharCode(55296+(a>>10)),e[i++]=String.fromCharCode(56320+(a&1023))}else{const s=n[t++],o=n[t++];e[i++]=String.fromCharCode((r&15)<<12|(s&63)<<6|o&63)}}return e.join("")},Gn={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let r=0;r<n.length;r+=3){const s=n[r],o=r+1<n.length,c=o?n[r+1]:0,a=r+2<n.length,u=a?n[r+2]:0,m=s>>2,b=(s&3)<<4|c>>4;let w=(c&15)<<2|u>>6,E=u&63;a||(E=64,o||(w=64)),i.push(t[m],t[b],t[w],t[E])}return i.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(zn(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):pr(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let r=0;r<n.length;){const s=t[n.charAt(r++)],c=r<n.length?t[n.charAt(r)]:0;++r;const u=r<n.length?t[n.charAt(r)]:64;++r;const b=r<n.length?t[n.charAt(r)]:64;if(++r,s==null||c==null||u==null||b==null)throw new mr;const w=s<<2|c>>4;if(i.push(w),u!==64){const E=c<<4&240|u>>2;if(i.push(E),b!==64){const d=u<<6&192|b;i.push(d)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class mr extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const gr=function(n){const e=zn(n);return Gn.encodeByteArray(e,!0)},Kn=function(n){return gr(n).replace(/\./g,"")},Jn=function(n){try{return Gn.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function br(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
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
 */const yr=()=>br().__FIREBASE_DEFAULTS__,_r=()=>{if(typeof process>"u"||typeof nn>"u")return;const n=nn.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},vr=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&Jn(n[1]);return e&&JSON.parse(e)},xt=()=>{try{return fr()||yr()||_r()||vr()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},Ir=n=>{var e,t;return(t=(e=xt())==null?void 0:e.emulatorHosts)==null?void 0:t[n]},Yn=()=>{var n;return(n=xt())==null?void 0:n.config},Xn=n=>{var e;return(e=xt())==null?void 0:e[`_${n}`]};/**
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
 */class wr{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,i)=>{t?this.reject(t):this.resolve(i),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,i))}}}/**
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
 */function O(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Er(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(O())}function kr(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Sr(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function Tr(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Ar(){const n=O();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function Cr(){try{return typeof indexedDB=="object"}catch{return!1}}function Pr(){return new Promise((n,e)=>{try{let t=!0;const i="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(i);r.onsuccess=()=>{r.result.close(),t||self.indexedDB.deleteDatabase(i),n(!0)},r.onupgradeneeded=()=>{t=!1},r.onerror=()=>{var s;e(((s=r.error)==null?void 0:s.message)||"")}}catch(t){e(t)}})}/**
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
 */const Rr="FirebaseError";class ie extends Error{constructor(e,t,i){super(t),this.code=e,this.customData=i,this.name=Rr,Object.setPrototypeOf(this,ie.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Oe.prototype.create)}}class Oe{constructor(e,t,i){this.service=e,this.serviceName=t,this.errors=i}create(e,...t){const i=t[0]||{},r=`${this.service}/${e}`,s=this.errors[e],o=s?Lr(s,i):"Error",c=`${this.serviceName}: ${o} (${r}).`;return new ie(r,c,i)}}function Lr(n,e){return n.replace(Or,(t,i)=>{const r=e[i];return r!=null?String(r):`<${i}?>`})}const Or=/\{\$([^}]+)}/g;function Nr(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function ye(n,e){if(n===e)return!0;const t=Object.keys(n),i=Object.keys(e);for(const r of t){if(!i.includes(r))return!1;const s=n[r],o=e[r];if(rn(s)&&rn(o)){if(!ye(s,o))return!1}else if(s!==o)return!1}for(const r of i)if(!t.includes(r))return!1;return!0}function rn(n){return n!==null&&typeof n=="object"}/**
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
 */function Ne(n){const e=[];for(const[t,i]of Object.entries(n))Array.isArray(i)?i.forEach(r=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(r))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function Dr(n,e){const t=new Mr(n,e);return t.subscribe.bind(t)}class Mr{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,i){let r;if(e===void 0&&t===void 0&&i===void 0)throw new Error("Missing Observer.");xr(e,["next","error","complete"])?r=e:r={next:e,error:t,complete:i},r.next===void 0&&(r.next=lt),r.error===void 0&&(r.error=lt),r.complete===void 0&&(r.complete=lt);const s=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?r.error(this.finalError):r.complete()}catch{}}),this.observers.push(r),s}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function xr(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function lt(){}/**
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
 */function re(n){return n&&n._delegate?n._delegate:n}/**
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
 */function $t(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function $r(n){return(await fetch(n,{credentials:"include"})).ok}class _e{constructor(e,t,i){this.name=e,this.instanceFactory=t,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */const se="[DEFAULT]";/**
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
 */class Ur{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const i=new wr;if(this.instancesDeferred.set(t,i),this.isInitialized(t)||this.shouldAutoInitialize())try{const r=this.getOrInitializeService({instanceIdentifier:t});r&&i.resolve(r)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){const t=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),i=(e==null?void 0:e.optional)??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(r){if(i)return null;throw r}else{if(i)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Fr(e))try{this.getOrInitializeService({instanceIdentifier:se})}catch{}for(const[t,i]of this.instancesDeferred.entries()){const r=this.normalizeInstanceIdentifier(t);try{const s=this.getOrInitializeService({instanceIdentifier:r});i.resolve(s)}catch{}}}}clearInstance(e=se){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=se){return this.instances.has(e)}getOptions(e=se){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,i=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(i))throw Error(`${this.name}(${i}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const r=this.getOrInitializeService({instanceIdentifier:i,options:t});for(const[s,o]of this.instancesDeferred.entries()){const c=this.normalizeInstanceIdentifier(s);i===c&&o.resolve(r)}return r}onInit(e,t){const i=this.normalizeInstanceIdentifier(t),r=this.onInitCallbacks.get(i)??new Set;r.add(e),this.onInitCallbacks.set(i,r);const s=this.instances.get(i);return s&&e(s,i),()=>{r.delete(e)}}invokeOnInitCallbacks(e,t){const i=this.onInitCallbacks.get(t);if(i)for(const r of i)try{r(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let i=this.instances.get(e);if(!i&&this.component&&(i=this.component.instanceFactory(this.container,{instanceIdentifier:Br(e),options:t}),this.instances.set(e,i),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(i,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,i)}catch{}return i||null}normalizeInstanceIdentifier(e=se){return this.component?this.component.multipleInstances?e:se:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function Br(n){return n===se?void 0:n}function Fr(n){return n.instantiationMode==="EAGER"}/**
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
 */class Hr{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new Ur(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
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
 */var k;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(k||(k={}));const qr={debug:k.DEBUG,verbose:k.VERBOSE,info:k.INFO,warn:k.WARN,error:k.ERROR,silent:k.SILENT},Vr=k.INFO,jr={[k.DEBUG]:"log",[k.VERBOSE]:"log",[k.INFO]:"info",[k.WARN]:"warn",[k.ERROR]:"error"},Wr=(n,e,...t)=>{if(e<n.logLevel)return;const i=new Date().toISOString(),r=jr[e];if(r)console[r](`[${i}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Qn{constructor(e){this.name=e,this._logLevel=Vr,this._logHandler=Wr,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in k))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?qr[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,k.DEBUG,...e),this._logHandler(this,k.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,k.VERBOSE,...e),this._logHandler(this,k.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,k.INFO,...e),this._logHandler(this,k.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,k.WARN,...e),this._logHandler(this,k.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,k.ERROR,...e),this._logHandler(this,k.ERROR,...e)}}const zr=(n,e)=>e.some(t=>n instanceof t);let sn,on;function Gr(){return sn||(sn=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Kr(){return on||(on=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Zn=new WeakMap,wt=new WeakMap,ei=new WeakMap,ut=new WeakMap,Ut=new WeakMap;function Jr(n){const e=new Promise((t,i)=>{const r=()=>{n.removeEventListener("success",s),n.removeEventListener("error",o)},s=()=>{t(Z(n.result)),r()},o=()=>{i(n.error),r()};n.addEventListener("success",s),n.addEventListener("error",o)});return e.then(t=>{t instanceof IDBCursor&&Zn.set(t,n)}).catch(()=>{}),Ut.set(e,n),e}function Yr(n){if(wt.has(n))return;const e=new Promise((t,i)=>{const r=()=>{n.removeEventListener("complete",s),n.removeEventListener("error",o),n.removeEventListener("abort",o)},s=()=>{t(),r()},o=()=>{i(n.error||new DOMException("AbortError","AbortError")),r()};n.addEventListener("complete",s),n.addEventListener("error",o),n.addEventListener("abort",o)});wt.set(n,e)}let Et={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return wt.get(n);if(e==="objectStoreNames")return n.objectStoreNames||ei.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return Z(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function Xr(n){Et=n(Et)}function Qr(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const i=n.call(dt(this),e,...t);return ei.set(i,e.sort?e.sort():[e]),Z(i)}:Kr().includes(n)?function(...e){return n.apply(dt(this),e),Z(Zn.get(this))}:function(...e){return Z(n.apply(dt(this),e))}}function Zr(n){return typeof n=="function"?Qr(n):(n instanceof IDBTransaction&&Yr(n),zr(n,Gr())?new Proxy(n,Et):n)}function Z(n){if(n instanceof IDBRequest)return Jr(n);if(ut.has(n))return ut.get(n);const e=Zr(n);return e!==n&&(ut.set(n,e),Ut.set(e,n)),e}const dt=n=>Ut.get(n);function es(n,e,{blocked:t,upgrade:i,blocking:r,terminated:s}={}){const o=indexedDB.open(n,e),c=Z(o);return i&&o.addEventListener("upgradeneeded",a=>{i(Z(o.result),a.oldVersion,a.newVersion,Z(o.transaction),a)}),t&&o.addEventListener("blocked",a=>t(a.oldVersion,a.newVersion,a)),c.then(a=>{s&&a.addEventListener("close",()=>s()),r&&a.addEventListener("versionchange",u=>r(u.oldVersion,u.newVersion,u))}).catch(()=>{}),c}const ts=["get","getKey","getAll","getAllKeys","count"],ns=["put","add","delete","clear"],ht=new Map;function an(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(ht.get(e))return ht.get(e);const t=e.replace(/FromIndex$/,""),i=e!==t,r=ns.includes(t);if(!(t in(i?IDBIndex:IDBObjectStore).prototype)||!(r||ts.includes(t)))return;const s=async function(o,...c){const a=this.transaction(o,r?"readwrite":"readonly");let u=a.store;return i&&(u=u.index(c.shift())),(await Promise.all([u[t](...c),r&&a.done]))[0]};return ht.set(e,s),s}Xr(n=>({...n,get:(e,t,i)=>an(e,t)||n.get(e,t,i),has:(e,t)=>!!an(e,t)||n.has(e,t)}));/**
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
 */class is{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(rs(t)){const i=t.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(t=>t).join(" ")}}function rs(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const kt="@firebase/app",cn="0.15.1";/**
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
 */const G=new Qn("@firebase/app"),ss="@firebase/app-compat",os="@firebase/analytics-compat",as="@firebase/analytics",cs="@firebase/app-check-compat",ls="@firebase/app-check",us="@firebase/auth",ds="@firebase/auth-compat",hs="@firebase/database",fs="@firebase/data-connect",ps="@firebase/database-compat",ms="@firebase/functions",gs="@firebase/functions-compat",bs="@firebase/installations",ys="@firebase/installations-compat",_s="@firebase/messaging",vs="@firebase/messaging-compat",Is="@firebase/performance",ws="@firebase/performance-compat",Es="@firebase/remote-config",ks="@firebase/remote-config-compat",Ss="@firebase/storage",Ts="@firebase/storage-compat",As="@firebase/firestore",Cs="@firebase/ai",Ps="@firebase/firestore-compat",Rs="firebase",Ls="12.16.0";/**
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
 */const St="[DEFAULT]",Os={[kt]:"fire-core",[ss]:"fire-core-compat",[as]:"fire-analytics",[os]:"fire-analytics-compat",[ls]:"fire-app-check",[cs]:"fire-app-check-compat",[us]:"fire-auth",[ds]:"fire-auth-compat",[hs]:"fire-rtdb",[fs]:"fire-data-connect",[ps]:"fire-rtdb-compat",[ms]:"fire-fn",[gs]:"fire-fn-compat",[bs]:"fire-iid",[ys]:"fire-iid-compat",[_s]:"fire-fcm",[vs]:"fire-fcm-compat",[Is]:"fire-perf",[ws]:"fire-perf-compat",[Es]:"fire-rc",[ks]:"fire-rc-compat",[Ss]:"fire-gcs",[Ts]:"fire-gcs-compat",[As]:"fire-fst",[Ps]:"fire-fst-compat",[Cs]:"fire-vertex","fire-js":"fire-js",[Rs]:"fire-js-all"};/**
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
 */const ze=new Map,Ns=new Map,Tt=new Map;function ln(n,e){try{n.container.addComponent(e)}catch(t){G.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function Ce(n){const e=n.name;if(Tt.has(e))return G.debug(`There were multiple attempts to register component ${e}.`),!1;Tt.set(e,n);for(const t of ze.values())ln(t,n);for(const t of Ns.values())ln(t,n);return!0}function ti(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function B(n){return n==null?!1:n.settings!==void 0}/**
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
 */const Ds={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},ee=new Oe("app","Firebase",Ds);/**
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
 */class Ms{constructor(e,t,i){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=i,this.container.addComponent(new _e("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw ee.create("app-deleted",{appName:this._name})}}/**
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
 */const De=Ls;function ni(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const i={name:St,automaticDataCollectionEnabled:!0,...e},r=i.name;if(typeof r!="string"||!r)throw ee.create("bad-app-name",{appName:String(r)});if(t||(t=Yn()),!t)throw ee.create("no-options");const s=ze.get(r);if(s){if(ye(t,s.options)&&ye(i,s.config))return s;throw ee.create("duplicate-app",{appName:r})}const o=new Hr(r);for(const a of Tt.values())o.addComponent(a);const c=new Ms(t,i,o);return ze.set(r,c),c}function xs(n=St){const e=ze.get(n);if(!e&&n===St&&Yn())return ni();if(!e)throw ee.create("no-app",{appName:n});return e}function fe(n,e,t){let i=Os[n]??n;t&&(i+=`-${t}`);const r=i.match(/\s|\//),s=e.match(/\s|\//);if(r||s){const o=[`Unable to register library "${i}" with version "${e}":`];r&&o.push(`library name "${i}" contains illegal characters (whitespace or "/")`),r&&s&&o.push("and"),s&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),G.warn(o.join(" "));return}Ce(new _e(`${i}-version`,()=>({library:i,version:e}),"VERSION"))}/**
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
 */const $s="firebase-heartbeat-database",Us=1,Pe="firebase-heartbeat-store";let ft=null;function ii(){return ft||(ft=es($s,Us,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(Pe)}catch(t){console.warn(t)}}}}).catch(n=>{throw ee.create("idb-open",{originalErrorMessage:n.message})})),ft}async function Bs(n){try{const t=(await ii()).transaction(Pe),i=await t.objectStore(Pe).get(ri(n));return await t.done,i}catch(e){if(e instanceof ie)G.warn(e.message);else{const t=ee.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});G.warn(t.message)}}}async function un(n,e){try{const i=(await ii()).transaction(Pe,"readwrite");await i.objectStore(Pe).put(e,ri(n)),await i.done}catch(t){if(t instanceof ie)G.warn(t.message);else{const i=ee.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});G.warn(i.message)}}}function ri(n){return`${n.name}!${n.options.appId}`}/**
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
 */const Fs=1024,Hs=30;class qs{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new js(t),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){var e,t;try{const r=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),s=dn();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)==null?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===s||this._heartbeatsCache.heartbeats.some(o=>o.date===s))return;if(this._heartbeatsCache.heartbeats.push({date:s,agent:r}),this._heartbeatsCache.heartbeats.length>Hs){const o=Ws(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(i){G.warn(i)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=dn(),{heartbeatsToSend:i,unsentEntries:r}=Vs(this._heartbeatsCache.heartbeats),s=Kn(JSON.stringify({version:2,heartbeats:i}));return this._heartbeatsCache.lastSentHeartbeatDate=t,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),s}catch(t){return G.warn(t),""}}}function dn(){return new Date().toISOString().substring(0,10)}function Vs(n,e=Fs){const t=[];let i=n.slice();for(const r of n){const s=t.find(o=>o.agent===r.agent);if(s){if(s.dates.push(r.date),hn(t)>e){s.dates.pop();break}}else if(t.push({agent:r.agent,dates:[r.date]}),hn(t)>e){t.pop();break}i=i.slice(1)}return{heartbeatsToSend:t,unsentEntries:i}}class js{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return Cr()?Pr().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await Bs(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return un(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const i=await this.read();return un(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??i.lastSentHeartbeatDate,heartbeats:[...i.heartbeats,...e.heartbeats]})}else return}}function hn(n){return Kn(JSON.stringify({version:2,heartbeats:n})).length}function Ws(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let i=1;i<n.length;i++)n[i].date<t&&(t=n[i].date,e=i);return e}/**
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
 */function zs(n){Ce(new _e("platform-logger",e=>new is(e),"PRIVATE")),Ce(new _e("heartbeat",e=>new qs(e),"PRIVATE")),fe(kt,cn,n),fe(kt,cn,"esm2020"),fe("fire-js","")}zs("");var Gs="firebase",Ks="12.16.0";/**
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
 */fe(Gs,Ks,"app");function si(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const Js=si,oi=new Oe("auth","Firebase",si());/**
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
 */const Ge=new Qn("@firebase/auth");function Ys(n,...e){Ge.logLevel<=k.WARN&&Ge.warn(`Auth (${De}): ${n}`,...e)}function He(n,...e){Ge.logLevel<=k.ERROR&&Ge.error(`Auth (${De}): ${n}`,...e)}/**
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
 */function H(n,...e){throw Ft(n,...e)}function x(n,...e){return Ft(n,...e)}function Bt(n,e,t){const i={...Js(),[e]:t};return new Oe("auth","Firebase",i).create(e,{appName:n.name})}function ae(n){return Bt(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function Xs(n,e,t){const i=t;if(!(e instanceof i))throw i.name!==e.constructor.name&&H(n,"argument-error"),Bt(n,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Ft(n,...e){if(typeof n!="string"){const t=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=n.name),n._errorFactory.create(t,...i)}return oi.create(n,...e)}function g(n,e,...t){if(!n)throw Ft(e,...t)}function W(n){const e="INTERNAL ASSERTION FAILED: "+n;throw He(e),new Error(e)}function K(n,e){n||W(e)}/**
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
 */function At(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.href)||""}function Qs(){return fn()==="http:"||fn()==="https:"}function fn(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.protocol)||null}/**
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
 */function Zs(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(Qs()||Sr()||"connection"in navigator)?navigator.onLine:!0}function eo(){if(typeof navigator>"u")return null;const n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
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
 */class Me{constructor(e,t){this.shortDelay=e,this.longDelay=t,K(t>e,"Short delay should be less than long delay!"),this.isMobile=Er()||Tr()}get(){return Zs()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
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
 */function Ht(n,e){K(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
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
 */class ai{static initialize(e,t,i){this.fetchImpl=e,t&&(this.headersImpl=t),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;W("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;W("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;W("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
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
 */const to={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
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
 */const no=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],io=new Me(3e4,6e4);function qt(n,e){return n.tenantId&&!e.tenantId?{...e,tenantId:n.tenantId}:e}async function we(n,e,t,i,r={}){return ci(n,r,async()=>{let s={},o={};i&&(e==="GET"?o=i:s={body:JSON.stringify(i)});const c=Ne({...o,key:n.config.apiKey}).slice(1),a=await n._getAdditionalHeaders();a["Content-Type"]="application/json",n.languageCode&&(a["X-Firebase-Locale"]=n.languageCode);const u={method:e,headers:a,...s};return kr()||(u.referrerPolicy="strict-origin-when-cross-origin"),n.emulatorConfig&&$t(n.emulatorConfig.host)&&(u.credentials="include"),ai.fetch()(await li(n,n.config.apiHost,t,c),u)})}async function ci(n,e,t){n._canInitEmulator=!1;const i={...to,...e};try{const r=new so(n),s=await Promise.race([t(),r.promise]);r.clearNetworkTimeout();const o=await s.json();if("needConfirmation"in o)throw Ue(n,"account-exists-with-different-credential",o);if(s.ok&&!("errorMessage"in o))return o;{const c=s.ok?o.errorMessage:o.error.message,[a,u]=c.split(" : ");if(a==="FEDERATED_USER_ID_ALREADY_LINKED")throw Ue(n,"credential-already-in-use",o);if(a==="EMAIL_EXISTS")throw Ue(n,"email-already-in-use",o);if(a==="USER_DISABLED")throw Ue(n,"user-disabled",o);const m=i[a]||a.toLowerCase().replace(/[_\s]+/g,"-");if(u)throw Bt(n,m,u);H(n,m)}}catch(r){if(r instanceof ie)throw r;H(n,"network-request-failed",{message:String(r)})}}async function ro(n,e,t,i,r={}){const s=await we(n,e,t,i,r);return"mfaPendingCredential"in s&&H(n,"multi-factor-auth-required",{_serverResponse:s}),s}async function li(n,e,t,i){const r=`${e}${t}?${i}`,s=n,o=s.config.emulator?Ht(n.config,r):`${n.config.apiScheme}://${r}`;return no.includes(t)&&(await s._persistenceManagerAvailable,s._getPersistenceType()==="COOKIE")?s._getPersistence()._getFinalTarget(o).toString():o}class so{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,i)=>{this.timer=setTimeout(()=>i(x(this.auth,"network-request-failed")),io.get())})}}function Ue(n,e,t){const i={appName:n.name};t.email&&(i.email=t.email),t.phoneNumber&&(i.phoneNumber=t.phoneNumber);const r=x(n,e,i);return r.customData._tokenResponse=t,r}/**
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
 */async function oo(n,e){return we(n,"POST","/v1/accounts:delete",e)}async function Ke(n,e){return we(n,"POST","/v1/accounts:lookup",e)}/**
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
 */function Se(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function ao(n,e=!1){const t=re(n),i=await t.getIdToken(e),r=Vt(i);g(r&&r.exp&&r.auth_time&&r.iat,t.auth,"internal-error");const s=typeof r.firebase=="object"?r.firebase:void 0,o=s==null?void 0:s.sign_in_provider;return{claims:r,token:i,authTime:Se(pt(r.auth_time)),issuedAtTime:Se(pt(r.iat)),expirationTime:Se(pt(r.exp)),signInProvider:o||null,signInSecondFactor:(s==null?void 0:s.sign_in_second_factor)||null}}function pt(n){return Number(n)*1e3}function Vt(n){const[e,t,i]=n.split(".");if(e===void 0||t===void 0||i===void 0)return He("JWT malformed, contained fewer than 3 sections"),null;try{const r=Jn(t);return r?JSON.parse(r):(He("Failed to decode base64 JWT payload"),null)}catch(r){return He("Caught error parsing JWT payload as JSON",r==null?void 0:r.toString()),null}}function pn(n){const e=Vt(n);return g(e,"internal-error"),g(typeof e.exp<"u","internal-error"),g(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function Re(n,e,t=!1){if(t)return e;try{return await e}catch(i){throw i instanceof ie&&co(i)&&n.auth.currentUser===n&&await n.auth.signOut(),i}}function co({code:n}){return n==="auth/user-disabled"||n==="auth/user-token-expired"}/**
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
 */class lo{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;const i=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,i)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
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
 */class Ct{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=Se(this.lastLoginAt),this.creationTime=Se(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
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
 */async function Je(n){var b;const e=n.auth,t=await n.getIdToken(),i=await Re(n,Ke(e,{idToken:t}));g(i==null?void 0:i.users.length,e,"internal-error");const r=i.users[0];n._notifyReloadListener(r);const s=(b=r.providerUserInfo)!=null&&b.length?ui(r.providerUserInfo):[],o=ho(n.providerData,s),c=n.isAnonymous,a=!(n.email&&r.passwordHash)&&!(o!=null&&o.length),u=c?a:!1,m={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:o,metadata:new Ct(r.createdAt,r.lastLoginAt),isAnonymous:u};Object.assign(n,m)}async function uo(n){const e=re(n);await Je(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function ho(n,e){return[...n.filter(i=>!e.some(r=>r.providerId===i.providerId)),...e]}function ui(n){return n.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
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
 */async function fo(n,e){const t=await ci(n,{},async()=>{const i=Ne({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:r,apiKey:s}=n.config,o=await li(n,r,"/v1/token",`key=${s}`),c=await n._getAdditionalHeaders();c["Content-Type"]="application/x-www-form-urlencoded";const a={method:"POST",headers:c,body:i};return n.emulatorConfig&&$t(n.emulatorConfig.host)&&(a.credentials="include"),ai.fetch()(o,a)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function po(n,e){return we(n,"POST","/v2/accounts:revokeToken",qt(n,e))}/**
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
 */class pe{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){g(e.idToken,"internal-error"),g(typeof e.idToken<"u","internal-error"),g(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):pn(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){g(e.length!==0,"internal-error");const t=pn(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(g(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:i,refreshToken:r,expiresIn:s}=await fo(e,t);this.updateTokensAndExpiration(i,r,Number(s))}updateTokensAndExpiration(e,t,i){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,t){const{refreshToken:i,accessToken:r,expirationTime:s}=t,o=new pe;return i&&(g(typeof i=="string","internal-error",{appName:e}),o.refreshToken=i),r&&(g(typeof r=="string","internal-error",{appName:e}),o.accessToken=r),s&&(g(typeof s=="number","internal-error",{appName:e}),o.expirationTime=s),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new pe,this.toJSON())}_performRefresh(){return W("not implemented")}}/**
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
 */function Y(n,e){g(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class D{constructor({uid:e,auth:t,stsTokenManager:i,...r}){this.providerId="firebase",this.proactiveRefresh=new lo(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=i,this.accessToken=i.accessToken,this.displayName=r.displayName||null,this.email=r.email||null,this.emailVerified=r.emailVerified||!1,this.phoneNumber=r.phoneNumber||null,this.photoURL=r.photoURL||null,this.isAnonymous=r.isAnonymous||!1,this.tenantId=r.tenantId||null,this.providerData=r.providerData?[...r.providerData]:[],this.metadata=new Ct(r.createdAt||void 0,r.lastLoginAt||void 0)}async getIdToken(e){const t=await Re(this,this.stsTokenManager.getToken(this.auth,e));return g(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return ao(this,e)}reload(){return uo(this)}_assign(e){this!==e&&(g(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new D({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){g(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),t&&await Je(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(B(this.auth.app))return Promise.reject(ae(this.auth));const e=await this.getIdToken();return await Re(this,oo(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){const i=t.displayName??void 0,r=t.email??void 0,s=t.phoneNumber??void 0,o=t.photoURL??void 0,c=t.tenantId??void 0,a=t._redirectEventId??void 0,u=t.createdAt??void 0,m=t.lastLoginAt??void 0,{uid:b,emailVerified:w,isAnonymous:E,providerData:d,stsTokenManager:p}=t;g(b&&p,e,"internal-error");const f=pe.fromJSON(this.name,p);g(typeof b=="string",e,"internal-error"),Y(i,e.name),Y(r,e.name),g(typeof w=="boolean",e,"internal-error"),g(typeof E=="boolean",e,"internal-error"),Y(s,e.name),Y(o,e.name),Y(c,e.name),Y(a,e.name),Y(u,e.name),Y(m,e.name);const _=new D({uid:b,auth:e,email:r,emailVerified:w,displayName:i,isAnonymous:E,photoURL:o,phoneNumber:s,tenantId:c,stsTokenManager:f,createdAt:u,lastLoginAt:m});return d&&Array.isArray(d)&&(_.providerData=d.map(y=>({...y}))),a&&(_._redirectEventId=a),_}static async _fromIdTokenResponse(e,t,i=!1){const r=new pe;r.updateFromServerResponse(t);const s=new D({uid:t.localId,auth:e,stsTokenManager:r,isAnonymous:i});return await Je(s),s}static async _fromGetAccountInfoResponse(e,t,i){const r=t.users[0];g(r.localId!==void 0,"internal-error");const s=r.providerUserInfo!==void 0?ui(r.providerUserInfo):[],o=!(r.email&&r.passwordHash)&&!(s!=null&&s.length),c=new pe;c.updateFromIdToken(i);const a=new D({uid:r.localId,auth:e,stsTokenManager:c,isAnonymous:o}),u={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:s,metadata:new Ct(r.createdAt,r.lastLoginAt),isAnonymous:!(r.email&&r.passwordHash)&&!(s!=null&&s.length)};return Object.assign(a,u),a}}/**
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
 */const mn=new Map;function z(n){K(n instanceof Function,"Expected a class definition");let e=mn.get(n);return e?(K(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,mn.set(n,e),e)}/**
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
 */class di{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}di.type="NONE";const gn=di;/**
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
 */function qe(n,e,t){return`firebase:${n}:${e}:${t}`}class me{constructor(e,t,i){this.persistence=e,this.auth=t,this.userKey=i;const{config:r,name:s}=this.auth;this.fullUserKey=qe(this.userKey,r.apiKey,s),this.fullPersistenceKey=qe("persistence",r.apiKey,s),this.boundEventHandler=t._onStorageEvent.bind(t),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await Ke(this.auth,{idToken:e}).catch(()=>{});return t?D._fromGetAccountInfoResponse(this.auth,t,e):null}return D._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,t,i="authUser"){if(!t.length)return new me(z(gn),e,i);const r=(await Promise.all(t.map(async u=>{if(await u._isAvailable())return u}))).filter(u=>u);let s=r[0]||z(gn);const o=qe(i,e.config.apiKey,e.name);let c=null;for(const u of t)try{const m=await u._get(o);if(m){let b;if(typeof m=="string"){const w=await Ke(e,{idToken:m}).catch(()=>{});if(!w)break;b=await D._fromGetAccountInfoResponse(e,w,m)}else b=D._fromJSON(e,m);u!==s&&(c=b),s=u;break}}catch{}const a=r.filter(u=>u._shouldAllowMigration);return!s._shouldAllowMigration||!a.length?new me(s,e,i):(s=a[0],c&&await s._set(o,c.toJSON()),await Promise.all(t.map(async u=>{if(u!==s)try{await u._remove(o)}catch{}})),new me(s,e,i))}}/**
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
 */function bn(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(mi(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(hi(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(bi(e))return"Blackberry";if(yi(e))return"Webos";if(fi(e))return"Safari";if((e.includes("chrome/")||pi(e))&&!e.includes("edge/"))return"Chrome";if(gi(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=n.match(t);if((i==null?void 0:i.length)===2)return i[1]}return"Other"}function hi(n=O()){return/firefox\//i.test(n)}function fi(n=O()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function pi(n=O()){return/crios\//i.test(n)}function mi(n=O()){return/iemobile/i.test(n)}function gi(n=O()){return/android/i.test(n)}function bi(n=O()){return/blackberry/i.test(n)}function yi(n=O()){return/webos/i.test(n)}function jt(n=O()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function mo(n=O()){var e;return jt(n)&&!!((e=window.navigator)!=null&&e.standalone)}function go(){return Ar()&&document.documentMode===10}function _i(n=O()){return jt(n)||gi(n)||yi(n)||bi(n)||/windows phone/i.test(n)||mi(n)}/**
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
 */function vi(n,e=[]){let t;switch(n){case"Browser":t=bn(O());break;case"Worker":t=`${bn(O())}-${n}`;break;default:t=n}const i=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${De}/${i}`}/**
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
 */class bo{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const i=s=>new Promise((o,c)=>{try{const a=e(s);o(a)}catch(a){c(a)}});i.onAbort=t,this.queue.push(i);const r=this.queue.length-1;return()=>{this.queue[r]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const i of this.queue)await i(e),i.onAbort&&t.push(i.onAbort)}catch(i){t.reverse();for(const r of t)try{r()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i==null?void 0:i.message})}}}/**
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
 */async function yo(n,e={}){return we(n,"GET","/v2/passwordPolicy",qt(n,e))}/**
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
 */const _o=6;class vo{constructor(e){var i;const t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??_o,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=((i=e.allowedNonAlphanumericCharacters)==null?void 0:i.join(""))??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){const i=this.customStrengthOptions.minPasswordLength,r=this.customStrengthOptions.maxPasswordLength;i&&(t.meetsMinPasswordLength=e.length>=i),r&&(t.meetsMaxPasswordLength=e.length<=r)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let i;for(let r=0;r<e.length;r++)i=e.charAt(r),this.updatePasswordCharacterOptionsStatuses(t,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,t,i,r,s){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=r)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=s))}}/**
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
 */class Io{constructor(e,t,i,r){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=i,this.config=r,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new yn(this),this.idTokenSubscription=new yn(this),this.beforeStateQueue=new bo(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=oi,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=r.sdkClientVersion,this._persistenceManagerAvailable=new Promise(s=>this._resolvePersistenceManagerAvailable=s)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=z(t)),this._initializationPromise=this.queue(async()=>{var i,r,s;if(!this._deleted&&(this.persistenceManager=await me.create(this,e),(i=this._resolvePersistenceManagerAvailable)==null||i.call(this),!this._deleted)){if((r=this._popupRedirectResolver)!=null&&r._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(t),this.lastNotifiedUid=((s=this.currentUser)==null?void 0:s.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await Ke(this,{idToken:e}),i=await D._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(i)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var s;if(B(this.app)){const o=this.app.settings.authIdToken;return o?new Promise(c=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(c,c))}):this.directlySetCurrentUser(null)}const t=await this.assertedPersistence.getCurrentUser();let i=t,r=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const o=(s=this.redirectUser)==null?void 0:s._redirectEventId,c=i==null?void 0:i._redirectEventId,a=await this.tryRedirectSignIn(e);(!o||o===c)&&(a!=null&&a.user)&&(i=a.user,r=!0)}if(!i)return this.directlySetCurrentUser(null);if(!i._redirectEventId){if(r)try{await this.beforeStateQueue.runMiddleware(i)}catch(o){i=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return i?this.reloadAndSetCurrentUserOrClear(i):this.directlySetCurrentUser(null)}return g(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===i._redirectEventId?this.directlySetCurrentUser(i):this.reloadAndSetCurrentUserOrClear(i)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await Je(e)}catch(t){if((t==null?void 0:t.code)!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=eo()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(B(this.app))return Promise.reject(ae(this));const t=e?re(e):null;return t&&g(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&g(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return B(this.app)?Promise.reject(ae(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return B(this.app)?Promise.reject(ae(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(z(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await yo(this),t=new vo(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Oe("auth","Firebase",e())}onAuthStateChanged(e,t,i){return this.registerStateListener(this.authStateSubscription,e,t,i)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,i){return this.registerStateListener(this.idTokenSubscription,e,t,i)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const i=this.onAuthStateChanged(()=>{i(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(i.tenantId=this.tenantId),await po(this,i)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)==null?void 0:e.toJSON()}}async _setRedirectUser(e,t){const i=await this.getOrInitRedirectPersistenceManager(t);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&z(e)||this._popupRedirectResolver;g(t,this,"argument-error"),this.redirectPersistenceManager=await me.create(this,[z(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,i;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)==null?void 0:t._redirectEventId)===e?this._currentUser:((i=this.redirectUser)==null?void 0:i._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=((t=this.currentUser)==null?void 0:t.uid)??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,i,r){if(this._deleted)return()=>{};const s=typeof t=="function"?t:t.next.bind(t);let o=!1;const c=this._isInitialized?Promise.resolve():this._initializationPromise;if(g(c,this,"internal-error"),c.then(()=>{o||s(this.currentUser)}),typeof t=="function"){const a=e.addObserver(t,i,r);return()=>{o=!0,a()}}else{const a=e.addObserver(t);return()=>{o=!0,a()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return g(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=vi(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var r;const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const t=await((r=this.heartbeatServiceProvider.getImmediate({optional:!0}))==null?void 0:r.getHeartbeatsHeader());t&&(e["X-Firebase-Client"]=t);const i=await this._getAppCheckToken();return i&&(e["X-Firebase-AppCheck"]=i),e}async _getAppCheckToken(){var t;if(B(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await((t=this.appCheckServiceProvider.getImmediate({optional:!0}))==null?void 0:t.getToken());return e!=null&&e.error&&Ys(`Error while retrieving App Check token: ${e.error}`),e==null?void 0:e.token}}function it(n){return re(n)}class yn{constructor(e){this.auth=e,this.observer=null,this.addObserver=Dr(t=>this.observer=t)}get next(){return g(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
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
 */let Wt={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function wo(n){Wt=n}function Eo(n){return Wt.loadJS(n)}function ko(){return Wt.gapiScript}function So(n){return`__${n}${Math.floor(Math.random()*1e6)}`}/**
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
 */function To(n,e){const t=ti(n,"auth");if(t.isInitialized()){const r=t.getImmediate(),s=t.getOptions();if(ye(s,e??{}))return r;H(r,"already-initialized")}return t.initialize({options:e})}function Ao(n,e){const t=(e==null?void 0:e.persistence)||[],i=(Array.isArray(t)?t:[t]).map(z);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(i,e==null?void 0:e.popupRedirectResolver)}function Co(n,e,t){const i=it(n);g(/^https?:\/\//.test(e),i,"invalid-emulator-scheme");const r=!1,s=Ii(e),{host:o,port:c}=Po(e),a=c===null?"":`:${c}`,u={url:`${s}//${o}${a}/`},m=Object.freeze({host:o,port:c,protocol:s.replace(":",""),options:Object.freeze({disableWarnings:r})});if(!i._canInitEmulator){g(i.config.emulator&&i.emulatorConfig,i,"emulator-config-failed"),g(ye(u,i.config.emulator)&&ye(m,i.emulatorConfig),i,"emulator-config-failed");return}i.config.emulator=u,i.emulatorConfig=m,i.settings.appVerificationDisabledForTesting=!0,$t(o)?$r(`${s}//${o}${a}`):Ro()}function Ii(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function Po(n){const e=Ii(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const i=t[2].split("@").pop()||"",r=/^(\[[^\]]+\])(:|$)/.exec(i);if(r){const s=r[1];return{host:s,port:_n(i.substr(s.length+1))}}else{const[s,o]=i.split(":");return{host:s,port:_n(o)}}}function _n(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function Ro(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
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
 */class wi{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return W("not implemented")}_getIdTokenResponse(e){return W("not implemented")}_linkToIdToken(e,t){return W("not implemented")}_getReauthenticationResolver(e){return W("not implemented")}}/**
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
 */async function ge(n,e){return ro(n,"POST","/v1/accounts:signInWithIdp",qt(n,e))}/**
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
 */const Lo="http://localhost";class le extends wi{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new le(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):H("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:i,signInMethod:r,...s}=t;if(!i||!r)return null;const o=new le(i,r);return o.idToken=s.idToken||void 0,o.accessToken=s.accessToken||void 0,o.secret=s.secret,o.nonce=s.nonce,o.pendingToken=s.pendingToken||null,o}_getIdTokenResponse(e){const t=this.buildRequest();return ge(e,t)}_linkToIdToken(e,t){const i=this.buildRequest();return i.idToken=t,ge(e,i)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,ge(e,t)}buildRequest(){const e={requestUri:Lo,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=Ne(t)}return e}}/**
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
 */class zt{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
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
 */class xe extends zt{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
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
 */class q extends xe{constructor(){super("facebook.com")}static credential(e){return le._fromParams({providerId:q.PROVIDER_ID,signInMethod:q.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return q.credentialFromTaggedObject(e)}static credentialFromError(e){return q.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return q.credential(e.oauthAccessToken)}catch{return null}}}q.FACEBOOK_SIGN_IN_METHOD="facebook.com";q.PROVIDER_ID="facebook.com";/**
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
 */class V extends xe{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return le._fromParams({providerId:V.PROVIDER_ID,signInMethod:V.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return V.credentialFromTaggedObject(e)}static credentialFromError(e){return V.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:i}=e;if(!t&&!i)return null;try{return V.credential(t,i)}catch{return null}}}V.GOOGLE_SIGN_IN_METHOD="google.com";V.PROVIDER_ID="google.com";/**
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
 */class X extends xe{constructor(){super("github.com")}static credential(e){return le._fromParams({providerId:X.PROVIDER_ID,signInMethod:X.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return X.credentialFromTaggedObject(e)}static credentialFromError(e){return X.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return X.credential(e.oauthAccessToken)}catch{return null}}}X.GITHUB_SIGN_IN_METHOD="github.com";X.PROVIDER_ID="github.com";/**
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
 */class Q extends xe{constructor(){super("twitter.com")}static credential(e,t){return le._fromParams({providerId:Q.PROVIDER_ID,signInMethod:Q.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return Q.credentialFromTaggedObject(e)}static credentialFromError(e){return Q.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:i}=e;if(!t||!i)return null;try{return Q.credential(t,i)}catch{return null}}}Q.TWITTER_SIGN_IN_METHOD="twitter.com";Q.PROVIDER_ID="twitter.com";/**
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
 */class ve{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,i,r=!1){const s=await D._fromIdTokenResponse(e,i,r),o=vn(i);return new ve({user:s,providerId:o,_tokenResponse:i,operationType:t})}static async _forOperation(e,t,i){await e._updateTokensIfNecessary(i,!0);const r=vn(i);return new ve({user:e,providerId:r,_tokenResponse:i,operationType:t})}}function vn(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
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
 */class Ye extends ie{constructor(e,t,i,r){super(t.code,t.message),this.operationType=i,this.user=r,Object.setPrototypeOf(this,Ye.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:i}}static _fromErrorAndOperation(e,t,i,r){return new Ye(e,t,i,r)}}function Ei(n,e,t,i){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(s=>{throw s.code==="auth/multi-factor-auth-required"?Ye._fromErrorAndOperation(n,s,e,i):s})}async function Oo(n,e,t=!1){const i=await Re(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return ve._forOperation(n,"link",i)}/**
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
 */async function No(n,e,t=!1){const{auth:i}=n;if(B(i.app))return Promise.reject(ae(i));const r="reauthenticate";try{const s=await Re(n,Ei(i,r,e,n),t);g(s.idToken,i,"internal-error");const o=Vt(s.idToken);g(o,i,"internal-error");const{sub:c}=o;return g(n.uid===c,i,"user-mismatch"),ve._forOperation(n,r,s)}catch(s){throw(s==null?void 0:s.code)==="auth/user-not-found"&&H(i,"user-mismatch"),s}}/**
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
 */async function Do(n,e,t=!1){if(B(n.app))return Promise.reject(ae(n));const i="signIn",r=await Ei(n,i,e),s=await ve._fromIdTokenResponse(n,i,r);return t||await n._updateCurrentUser(s.user),s}function Mo(n,e,t,i){return re(n).onIdTokenChanged(e,t,i)}function xo(n,e,t){return re(n).beforeAuthStateChanged(e,t)}function $o(n,e,t,i){return re(n).onAuthStateChanged(e,t,i)}function Uo(n){return re(n).signOut()}const Xe="__sak";/**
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
 */class ki{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(Xe,"1"),this.storage.removeItem(Xe),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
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
 */const Bo=1e3,Fo=10;class Si extends ki{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=_i(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const i=this.storage.getItem(t),r=this.localCache[t];i!==r&&e(t,r,i)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((o,c,a)=>{this.notifyListeners(o,a)});return}const i=e.key;t?this.detachListener():this.stopPolling();const r=()=>{const o=this.storage.getItem(i);!t&&this.localCache[i]===o||this.notifyListeners(i,o)},s=this.storage.getItem(i);go()&&s!==e.newValue&&e.newValue!==e.oldValue?setTimeout(r,Fo):r()}notifyListeners(e,t){this.localCache[e]=t;const i=this.listeners[e];if(i)for(const r of Array.from(i))r(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,i)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:i}),!0)})},Bo)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}Si.type="LOCAL";const Ho=Si;/**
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
 */class Ti extends ki{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}Ti.type="SESSION";const Ai=Ti;/**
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
 */function qo(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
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
 */class rt{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(r=>r.isListeningto(e));if(t)return t;const i=new rt(e);return this.receivers.push(i),i}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:i,eventType:r,data:s}=t.data,o=this.handlersMap[r];if(!(o!=null&&o.size))return;t.ports[0].postMessage({status:"ack",eventId:i,eventType:r});const c=Array.from(o).map(async u=>u(t.origin,s)),a=await qo(c);t.ports[0].postMessage({status:"done",eventId:i,eventType:r,response:a})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}rt.receivers=[];/**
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
 */function Gt(n="",e=10){let t="";for(let i=0;i<e;i++)t+=Math.floor(Math.random()*10);return n+t}/**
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
 */class Vo{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,i=50){const r=typeof MessageChannel<"u"?new MessageChannel:null;if(!r)throw new Error("connection_unavailable");let s,o;return new Promise((c,a)=>{const u=Gt("",20);r.port1.start();const m=setTimeout(()=>{a(new Error("unsupported_event"))},i);o={messageChannel:r,onMessage(b){const w=b;if(w.data.eventId===u)switch(w.data.status){case"ack":clearTimeout(m),s=setTimeout(()=>{a(new Error("timeout"))},3e3);break;case"done":clearTimeout(s),c(w.data.response);break;default:clearTimeout(m),clearTimeout(s),a(new Error("invalid_response"));break}}},this.handlers.add(o),r.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:u,data:t},[r.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}}/**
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
 */function F(){return window}function jo(n){F().location.href=n}/**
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
 */function Ci(){return typeof F().WorkerGlobalScope<"u"&&typeof F().importScripts=="function"}async function Wo(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function zo(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)==null?void 0:n.controller)||null}function Go(){return Ci()?self:null}/**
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
 */const Pi="firebaseLocalStorageDb",Ko=1,Qe="firebaseLocalStorage",Ri="fbase_key";class $e{constructor(e){this.request=e}toPromise(){return new Promise((e,t)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{t(this.request.error)})})}}function st(n,e){return n.transaction([Qe],e?"readwrite":"readonly").objectStore(Qe)}function Jo(){const n=indexedDB.deleteDatabase(Pi);return new $e(n).toPromise()}function Li(){const n=indexedDB.open(Pi,Ko);return new Promise((e,t)=>{n.addEventListener("error",()=>{t(n.error)}),n.addEventListener("upgradeneeded",()=>{const i=n.result;try{i.createObjectStore(Qe,{keyPath:Ri})}catch(r){t(r)}}),n.addEventListener("success",async()=>{const i=n.result;i.objectStoreNames.contains(Qe)?e(i):(i.close(),await Jo(),e(await Li()))})})}async function In(n,e,t){const i=st(n,!0).put({[Ri]:e,value:t});return new $e(i).toPromise()}async function Yo(n,e){const t=st(n,!1).get(e),i=await new $e(t).toPromise();return i===void 0?null:i.value}function wn(n,e){const t=st(n,!0).delete(e);return new $e(t).toPromise()}const Xo=800,Qo=3;class Oi{constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.dbPromise?this.dbPromise:(this.dbPromise=Li(),this.dbPromise.catch(()=>{this.dbPromise=null}),this.dbPromise)}async _withRetries(e){let t=0;for(;;)try{const i=await this._openDb();return await e(i)}catch(i){if(t++>Qo)throw i;this.dbPromise&&((await this.dbPromise).close(),this.dbPromise=null)}}async initializeServiceWorkerMessaging(){return Ci()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=rt._getInstance(Go()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var t,i;if(this.activeServiceWorker=await Wo(),!this.activeServiceWorker)return;this.sender=new Vo(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&(t=e[0])!=null&&t.fulfilled&&(i=e[0])!=null&&i.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||zo()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{return indexedDB?(await this._withRetries(async e=>{await In(e,Xe,"1"),await wn(e,Xe)}),!0):!1}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(i=>In(i,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){const t=await this._withRetries(i=>Yo(i,e));return this.localCache[e]=t,t}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>wn(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){const e=await this._withRetries(r=>{const s=st(r,!1).getAll();return new $e(s).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],i=new Set;if(e.length!==0)for(const{fbase_key:r,value:s}of e)i.add(r),JSON.stringify(this.localCache[r])!==JSON.stringify(s)&&(this.notifyListeners(r,s),t.push(r));for(const r of Object.keys(this.localCache))this.localCache[r]&&!i.has(r)&&(this.notifyListeners(r,null),t.push(r));return t}notifyListeners(e,t){this.localCache[e]=t;const i=this.listeners[e];if(i)for(const r of Array.from(i))r(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Xo)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}}Oi.type="LOCAL";const Zo=Oi;new Me(3e4,6e4);/**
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
 */function Ni(n,e){return e?z(e):(g(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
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
 */class Kt extends wi{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return ge(e,this._buildIdpRequest())}_linkToIdToken(e,t){return ge(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return ge(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function ea(n){return Do(n.auth,new Kt(n),n.bypassAuthState)}function ta(n){const{auth:e,user:t}=n;return g(t,e,"internal-error"),No(t,new Kt(n),n.bypassAuthState)}async function na(n){const{auth:e,user:t}=n;return g(t,e,"internal-error"),Oo(t,new Kt(n),n.bypassAuthState)}/**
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
 */class Di{constructor(e,t,i,r,s=!1){this.auth=e,this.resolver=i,this.user=r,this.bypassAuthState=s,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(i){this.reject(i)}})}async onAuthEvent(e){const{urlResponse:t,sessionId:i,postBody:r,tenantId:s,error:o,type:c}=e;if(o){this.reject(o);return}const a={auth:this.auth,requestUri:t,sessionId:i,tenantId:s||void 0,postBody:r||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(c)(a))}catch(u){this.reject(u)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return ea;case"linkViaPopup":case"linkViaRedirect":return na;case"reauthViaPopup":case"reauthViaRedirect":return ta;default:H(this.auth,"internal-error")}}resolve(e){K(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){K(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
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
 */const ia=new Me(2e3,1e4);async function Mi(n,e,t){if(B(n.app))return Promise.reject(x(n,"operation-not-supported-in-this-environment"));const i=it(n);Xs(n,e,zt);const r=Ni(i,t);return new oe(i,"signInViaPopup",e,r).executeNotNull()}class oe extends Di{constructor(e,t,i,r,s){super(e,t,r,s),this.provider=i,this.authWindow=null,this.pollId=null,oe.currentPopupAction&&oe.currentPopupAction.cancel(),oe.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return g(e,this.auth,"internal-error"),e}async onExecution(){K(this.filter.length===1,"Popup operations only handle one event");const e=Gt();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(x(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)==null?void 0:e.associatedEvent)||null}cancel(){this.reject(x(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,oe.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,i;if((i=(t=this.authWindow)==null?void 0:t.window)!=null&&i.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(x(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,ia.get())};e()}}oe.currentPopupAction=null;/**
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
 */const ra="pendingRedirect",Ve=new Map;class sa extends Di{constructor(e,t,i=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,i),this.eventId=null}async execute(){let e=Ve.get(this.auth._key());if(!e){try{const i=await oa(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(i)}catch(t){e=()=>Promise.reject(t)}Ve.set(this.auth._key(),e)}return this.bypassAuthState||Ve.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function oa(n,e){const t=la(e),i=ca(n);if(!await i._isAvailable())return!1;const r=await i._get(t)==="true";return await i._remove(t),r}function aa(n,e){Ve.set(n._key(),e)}function ca(n){return z(n._redirectPersistence)}function la(n){return qe(ra,n.config.apiKey,n.name)}async function ua(n,e,t=!1){if(B(n.app))return Promise.reject(ae(n));const i=it(n),r=Ni(i,e),o=await new sa(i,r,t).execute();return o&&!t&&(delete o.user._redirectEventId,await i._persistUserIfCurrent(o.user),await i._setRedirectUser(null,e)),o}/**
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
 */const da=600*1e3;class ha{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(i=>{this.isEventForConsumer(e,i)&&(t=!0,this.sendToConsumer(e,i),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!fa(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var i;if(e.error&&!xi(e)){const r=((i=e.error.code)==null?void 0:i.split("auth/")[1])||"internal-error";t.onError(x(this.auth,r))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const i=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&i}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=da&&this.cachedEventUids.clear(),this.cachedEventUids.has(En(e))}saveEventToCache(e){this.cachedEventUids.add(En(e)),this.lastProcessedEventTime=Date.now()}}function En(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function xi({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function fa(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return xi(n);default:return!1}}/**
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
 */async function pa(n,e={}){return we(n,"GET","/v1/projects",e)}/**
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
 */const ma=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,ga=/^https?/;async function ba(n){if(n.config.emulator)return;const{authorizedDomains:e}=await pa(n);for(const t of e)try{if(ya(t))return}catch{}H(n,"unauthorized-domain")}function ya(n){const e=At(),{protocol:t,hostname:i}=new URL(e);if(n.startsWith("chrome-extension://")){const o=new URL(n);return o.hostname===""&&i===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&o.hostname===i}if(!ga.test(t))return!1;if(ma.test(n))return i===n;const r=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+r+"|"+r+")$","i").test(i)}/**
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
 */const _a=new Me(3e4,6e4);function kn(){const n=F().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function va(n){return new Promise((e,t)=>{var r,s,o;function i(){kn(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{kn(),t(x(n,"network-request-failed"))},timeout:_a.get()})}if((s=(r=F().gapi)==null?void 0:r.iframes)!=null&&s.Iframe)e(gapi.iframes.getContext());else if((o=F().gapi)!=null&&o.load)i();else{const c=So("iframefcb");return F()[c]=()=>{gapi.load?i():t(x(n,"network-request-failed"))},Eo(`${ko()}?onload=${c}`).catch(a=>t(a))}}).catch(e=>{throw je=null,e})}let je=null;function Ia(n){return je=je||va(n),je}/**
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
 */const wa=new Me(5e3,15e3),Ea="__/auth/iframe",ka="emulator/auth/iframe",Sa={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},Ta=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function Aa(n){const e=n.config;g(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?Ht(e,ka):`https://${n.config.authDomain}/${Ea}`,i={apiKey:e.apiKey,appName:n.name,v:De},r=Ta.get(n.config.apiHost);r&&(i.eid=r);const s=n._getFrameworks();return s.length&&(i.fw=s.join(",")),`${t}?${Ne(i).slice(1)}`}async function Ca(n){const e=await Ia(n),t=F().gapi;return g(t,n,"internal-error"),e.open({where:document.body,url:Aa(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:Sa,dontclear:!0},i=>new Promise(async(r,s)=>{await i.restyle({setHideOnLeave:!1});const o=x(n,"network-request-failed"),c=F().setTimeout(()=>{s(o)},wa.get());function a(){F().clearTimeout(c),r(i)}i.ping(a).then(a,()=>{s(o)})}))}/**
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
 */const Pa={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Ra=500,La=600,Oa="_blank",Na="http://localhost";class Sn{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function Da(n,e,t,i=Ra,r=La){const s=Math.max((window.screen.availHeight-r)/2,0).toString(),o=Math.max((window.screen.availWidth-i)/2,0).toString();let c="";const a={...Pa,width:i.toString(),height:r.toString(),top:s,left:o},u=O().toLowerCase();t&&(c=pi(u)?Oa:t),hi(u)&&(e=e||Na,a.scrollbars="yes");const m=Object.entries(a).reduce((w,[E,d])=>`${w}${E}=${d},`,"");if(mo(u)&&c!=="_self")return Ma(e||"",c),new Sn(null);const b=window.open(e||"",c,m);g(b,n,"popup-blocked");try{b.focus()}catch{}return new Sn(b)}function Ma(n,e){const t=document.createElement("a");t.href=n,t.target=e;const i=document.createEvent("MouseEvent");i.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(i)}/**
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
 */const xa="__/auth/handler",$a="emulator/auth/handler",Ua=encodeURIComponent("fac");async function Tn(n,e,t,i,r,s){g(n.config.authDomain,n,"auth-domain-config-required"),g(n.config.apiKey,n,"invalid-api-key");const o={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:i,v:De,eventId:r};if(e instanceof zt){e.setDefaultLanguage(n.languageCode),o.providerId=e.providerId||"",Nr(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(const[m,b]of Object.entries({}))o[m]=b}if(e instanceof xe){const m=e.getScopes().filter(b=>b!=="");m.length>0&&(o.scopes=m.join(","))}n.tenantId&&(o.tid=n.tenantId);const c=o;for(const m of Object.keys(c))c[m]===void 0&&delete c[m];const a=await n._getAppCheckToken(),u=a?`#${Ua}=${encodeURIComponent(a)}`:"";return`${Ba(n)}?${Ne(c).slice(1)}${u}`}function Ba({config:n}){return n.emulator?Ht(n,$a):`https://${n.authDomain}/${xa}`}/**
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
 */const mt="webStorageSupport";class Fa{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=Ai,this._completeRedirectFn=ua,this._overrideRedirectResult=aa}async _openPopup(e,t,i,r){var o;K((o=this.eventManagers[e._key()])==null?void 0:o.manager,"_initialize() not called before _openPopup()");const s=await Tn(e,t,i,At(),r);return Da(e,s,Gt())}async _openRedirect(e,t,i,r){await this._originValidation(e);const s=await Tn(e,t,i,At(),r);return jo(s),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:r,promise:s}=this.eventManagers[t];return r?Promise.resolve(r):(K(s,"If manager is not set, promise should be"),s)}const i=this.initAndGetManager(e);return this.eventManagers[t]={promise:i},i.catch(()=>{delete this.eventManagers[t]}),i}async initAndGetManager(e){const t=await Ca(e),i=new ha(e);return t.register("authEvent",r=>(g(r==null?void 0:r.authEvent,e,"invalid-auth-event"),{status:i.onEvent(r.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:i},this.iframes[e._key()]=t,i}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(mt,{type:mt},r=>{var o;const s=(o=r==null?void 0:r[0])==null?void 0:o[mt];s!==void 0&&t(!!s),H(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=ba(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return _i()||fi()||jt()}}const Ha=Fa;var An="@firebase/auth",Cn="1.13.3";/**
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
 */class qa{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)==null?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(i=>{e((i==null?void 0:i.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){g(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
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
 */function Va(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function ja(n){Ce(new _e("auth",(e,{options:t})=>{const i=e.getProvider("app").getImmediate(),r=e.getProvider("heartbeat"),s=e.getProvider("app-check-internal"),{apiKey:o,authDomain:c}=i.options;g(o&&!o.includes(":"),"invalid-api-key",{appName:i.name});const a={apiKey:o,authDomain:c,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:vi(n)},u=new Io(i,r,s,a);return Ao(u,t),u},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,i)=>{e.getProvider("auth-internal").initialize()})),Ce(new _e("auth-internal",e=>{const t=it(e.getProvider("auth").getImmediate());return(i=>new qa(i))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),fe(An,Cn,Va(n)),fe(An,Cn,"esm2020")}/**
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
 */const Wa=300,za=Xn("authIdTokenMaxAge")||Wa;let Pn=null;const Ga=n=>async e=>{const t=e&&await e.getIdTokenResult(),i=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(i&&i>za)return;const r=t==null?void 0:t.token;Pn!==r&&(Pn=r,await fetch(n,{method:r?"POST":"DELETE",headers:r?{Authorization:`Bearer ${r}`}:{}}))};function Ka(n=xs()){const e=ti(n,"auth");if(e.isInitialized())return e.getImmediate();const t=To(n,{popupRedirectResolver:Ha,persistence:[Zo,Ho,Ai]}),i=Xn("authTokenSyncURL");if(i&&typeof isSecureContext=="boolean"&&isSecureContext){const s=new URL(i,location.origin);if(location.origin===s.origin){const o=Ga(s.toString());xo(t,o,()=>o(t.currentUser)),Mo(t,c=>o(c))}}const r=Ir("auth");return r&&Co(t,`http://${r}`),t}function Ja(){var n;return((n=document.getElementsByTagName("head"))==null?void 0:n[0])??document}wo({loadJS(n){return new Promise((e,t)=>{const i=document.createElement("script");i.setAttribute("src",n),i.onload=e,i.onerror=r=>{const s=x("internal-error");s.customData=r,t(s)},i.type="text/javascript",i.charset="UTF-8",Ja().appendChild(i)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});ja("Browser");let ne=null,$i=null,Ui=null;try{const n=ni(window.FIREBASE_CONFIG);ne=Ka(n),$i=new V,Ui=new q}catch(n){console.warn("[auth] Firebase unavailable, running signed-out:",(n==null?void 0:n.message)||n)}let ce=null,Ie=null;const Pt=new Set,te={get user(){return ce},get profile(){return Ie},get loggedIn(){return!!ce},onChange(n){return Pt.add(n),n(ce,Ie),()=>Pt.delete(n)}};function Bi(){Pt.forEach(n=>n(ce,Ie))}async function Fi(){return ce?ce.getIdToken():null}async function Hi(n,e={}){const t=await Fi();return fetch(n,{...e,headers:{"Content-Type":"application/json",...e.headers||{},...t?{Authorization:`Bearer ${t}`}:{}}})}async function Ya(n){if(!n)return null;try{const e=await n.getIdToken(),t=await fetch(`${window.BOOK_CONFIG.baseUrl}/api/auth/sync`,{method:"POST",headers:{Authorization:`Bearer ${e}`}});if(t.ok)return await t.json()}catch(e){console.warn("Auth sync failed",e)}return{uid:n.uid,display_name:n.displayName||"",email:n.email||"",photo_url:n.photoURL||""}}ne&&$o(ne,async n=>{ce=n,Ie=n?await Ya(n):null,Bi()});function qi(){if(!ne)throw new Error("Sign-in is not configured on this server.")}async function Xa(){return qi(),(await Mi(ne,$i)).user}async function Qa(){return qi(),(await Mi(ne,Ui)).user}async function Rn(){ne&&await Uo(ne)}async function Za({display_name:n,photo_url:e}){const t={};n!==void 0&&(t.display_name=n),e!==void 0&&(t.photo_url=e);const i=await Hi(`${window.BOOK_CONFIG.baseUrl}/api/auth/profile`,{method:"PATCH",body:JSON.stringify(t)});if(!i.ok)throw new Error(await i.text());return Ie=await i.json(),Bi(),Ie}const{baseUrl:Vi}=window.BOOK_CONFIG;function ec(){document.getElementById("lib-dialog")||document.body.insertAdjacentHTML("beforeend",`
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
</div>`)}function tc(){const n=document.getElementById("lib-dialog");n&&(n.classList.add("is-visible"),requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.add("open"))),nc())}function Ln(){const n=document.getElementById("lib-dialog");if(!n)return;n.classList.remove("open");const e=()=>n.classList.remove("is-visible");n.addEventListener("transitionend",e,{once:!0}),setTimeout(e,300)}async function nc(){const n=document.getElementById("lib-loading");n.style.display="block",document.querySelectorAll(".lib-pane").forEach(t=>t.style.display="none");try{const t=await Hi(`${Vi}/api/user/library`);if(!t.ok)throw new Error("Not authenticated");const i=await t.json();Be("history",ic(i.history)),Be("bookmarks",rc(i.bookmarks)),Be("notes",sc(i.notes)),Be("comments",oc(i.comments))}catch{document.getElementById("lib-pane-history").innerHTML='<p class="lib-empty">Could not load library. Please sign in.</p>'}n.style.display="none";const e=document.querySelector(".lib-tab.is-active");ji((e==null?void 0:e.dataset.tab)||"history")}function Be(n,e){document.getElementById(`lib-pane-${n}`).innerHTML=e}function ji(n){document.querySelectorAll(".lib-pane").forEach(t=>t.style.display="none");const e=document.getElementById(`lib-pane-${n}`);e&&(e.style.display="block")}function ot(n){return n?new Date(n*1e3).toLocaleDateString(void 0,{year:"numeric",month:"short",day:"numeric"}):""}function at(n,e){return`${Vi}/book/${n}?para=${e}`}function ic(n){return n!=null&&n.length?n.map(e=>`
    <a class="lib-card lib-card-link" href="${at(e.book_id,e.para_id)}">
      <div class="lib-card-title">${ue(e.book_title)}</div>
      <div class="lib-card-sub">
        ${e.section_title?`<span class="lib-section">${ue(e.section_title)}</span>`:""}
        <span class="lib-para">¶${e.para_id}</span>
      </div>
      <div class="lib-card-date">${ot(e.updated_at)}</div>
    </a>`).join(""):'<p class="lib-empty">No reading history yet.</p>'}function rc(n){return n!=null&&n.length?n.map(e=>`
    <a class="lib-card lib-card-link" href="${at(e.book_id,e.para_id)}">
      <div class="lib-card-title">${ue(e.book_title)}</div>
      <div class="lib-card-sub">
        <span class="lib-para">¶${e.para_id} · line ${e.line_id}</span>
      </div>
      <div class="lib-card-date">${ot(e.created_at)}</div>
    </a>`).join(""):'<p class="lib-empty">No bookmarks yet.</p>'}function sc(n){return n!=null&&n.length?n.map(e=>`
    <a class="lib-card lib-card-link" href="${at(e.book_id,e.para_id)}">
      <div class="lib-card-title">${ue(e.book_title)}
        <span class="lib-para"> · ¶${e.para_id}</span>
      </div>
      <div class="lib-card-note">${ue(e.text)}</div>
      <div class="lib-card-date">${ot(e.updated_at)}</div>
    </a>`).join(""):'<p class="lib-empty">No personal notes yet.</p>'}function oc(n){return n!=null&&n.length?n.map(e=>`
    <a class="lib-card lib-card-link" href="${at(e.book_id,e.para_id)}">
      <div class="lib-card-title">${ue(e.book_title)}
        <span class="lib-para"> · ¶${e.para_id}</span>
      </div>
      <div class="lib-card-note">${ue(e.text)}</div>
      <div class="lib-card-date">${ot(e.created_at)}</div>
    </a>`).join(""):'<p class="lib-empty">No comments yet.</p>'}function ue(n=""){return String(n).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function ac(){ec(),document.addEventListener("click",n=>{const e=n.target.closest(".lib-tab");if(e){document.querySelectorAll(".lib-tab").forEach(t=>t.classList.remove("is-active")),e.classList.add("is-active"),ji(e.dataset.tab);return}if(n.target.closest("[data-close-lib]")){Ln();return}if(n.target.id==="lib-dialog"){Ln();return}})}function cc(){var n;if(!document.getElementById("auth-avatar-btn")){const e=document.createElement("button");e.id="auth-avatar-btn",e.className="topbar-btn auth-avatar-btn",e.setAttribute("aria-label","Account"),e.innerHTML=`
      <span class="auth-avatar-inner">
        <img id="auth-avatar-img" src="" alt="" hidden>
        <span id="auth-avatar-initials" aria-hidden="true">${j("user")}</span>
      </span>`,(n=document.querySelector(".topbar-right"))==null||n.prepend(e)}document.getElementById("auth-login-dialog")||document.body.insertAdjacentHTML("beforeend",`
<div id="auth-login-dialog" class="auth-backdrop" aria-modal="true" role="dialog" aria-labelledby="auth-login-title">
  <div class="auth-dialog auth-login-box">
    <button class="auth-dialog-close" data-close="auth-login-dialog" aria-label="Close">✕</button>
    <div class="auth-brand">${j("book",34)}</div>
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
</div>`)}function Wi(n){const e=document.getElementById(n);e&&(e.classList.add("is-visible"),requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add("open"))))}function Ze(n){const e=document.getElementById(n);if(!e)return;e.classList.remove("open");const t=()=>{e.classList.remove("is-visible")};e.addEventListener("transitionend",t,{once:!0}),setTimeout(t,300)}function zi(){he(),Wi("auth-login-dialog")}function On(){Ze("auth-login-dialog")}function Gi(){he(),Ji(),Wi("auth-profile-dialog")}function lc(){Ze("auth-profile-dialog")}function uc(){const n=document.getElementById("auth-user-menu"),e=document.getElementById("auth-avatar-btn");if(!n||!e)return;const t=e.getBoundingClientRect();n.style.top=`${t.bottom+6}px`,n.style.right=`${window.innerWidth-t.right}px`,n.classList.add("is-visible"),requestAnimationFrame(()=>requestAnimationFrame(()=>n.classList.add("open")))}function he(){const n=document.getElementById("auth-user-menu");if(!n)return;n.classList.remove("open");const e=()=>{n.classList.remove("is-visible")};n.addEventListener("transitionend",e,{once:!0}),setTimeout(e,200)}function dc(n){return(n||"?").trim().split(/\s+/).map(e=>{var t;return((t=e[0])==null?void 0:t.toUpperCase())||""}).join("").slice(0,2)||"?"}function Ki(n,e,t){t!=null&&t.photo_url?(n.src=t.photo_url,n.hidden=!1,e.hidden=!0):(n.hidden=!0,e.hidden=!1,e.textContent=dc(t==null?void 0:t.display_name))}function Ji(){const n=te.profile;n&&(document.getElementById("profile-hero-name").textContent=n.display_name||"",document.getElementById("profile-hero-email").textContent=n.email||"",document.getElementById("profile-input-name").value=n.display_name||"",document.getElementById("profile-input-photo").value=n.photo_url||"",Ki(document.getElementById("profile-avatar-img"),document.getElementById("profile-avatar-initials"),n))}function hc(n,e){const t=document.getElementById("auth-avatar-btn"),i=document.getElementById("auth-avatar-img"),r=document.getElementById("auth-avatar-initials");if(t)if(n&&e){t.classList.add("is-signed-in"),Ki(i,r,e);const s=document.getElementById("auth-menu-name"),o=document.getElementById("auth-menu-email");s&&(s.textContent=e.display_name||"User"),o&&(o.textContent=e.email||"")}else t.classList.remove("is-signed-in"),i&&(i.hidden=!0),r&&(r.hidden=!1,r.innerHTML=j("user"))}function fc(){document.addEventListener("click",async n=>{var i;const e=n.target;if(e.closest("#auth-avatar-btn")){if(n.stopPropagation(),te.loggedIn){const r=document.getElementById("auth-user-menu");r!=null&&r.classList.contains("is-visible")?he():uc()}else zi();return}const t=(i=e.closest("[data-close]"))==null?void 0:i.dataset.close;if(t){Ze(t);return}if(e.classList.contains("auth-backdrop")&&e.id){Ze(e.id);return}if(!e.closest("#auth-user-menu")&&!e.closest("#auth-avatar-btn")&&he(),e.closest("#btn-google")){Fe(!0);try{await Xa(),On()}catch(r){console.error("Google sign-in error:",r),Nn(r.code==="auth/popup-closed-by-user"||r.code==="auth/cancelled-popup-request"?"Sign-in cancelled.":`Sign-in failed: ${r.message||r.code||"unknown error"}`)}finally{Fe(!1)}return}if(e.closest("#btn-facebook")){Fe(!0);try{await Qa(),On()}catch(r){console.error("Facebook sign-in error:",r),Nn(r.code==="auth/popup-closed-by-user"||r.code==="auth/cancelled-popup-request"?"Sign-in cancelled.":`Sign-in failed: ${r.message||r.code||"unknown error"}`)}finally{Fe(!1)}return}if(e.closest("#btn-signout")){await Rn(),lc();return}if(e.closest("#auth-menu-library-btn")){he(),tc();return}if(e.closest("#auth-menu-profile-btn")){Gi();return}if(e.closest("#auth-menu-signout-btn")){he(),await Rn();return}}),document.addEventListener("submit",async n=>{if(!n.target.closest("#auth-profile-form"))return;n.preventDefault();const e=document.getElementById("profile-input-name").value.trim(),t=document.getElementById("profile-input-photo").value.trim(),i=document.getElementById("profile-status");i.textContent="Saving…",i.className="auth-status-msg";try{await Za({display_name:e,photo_url:t||void 0}),i.textContent="✓ Saved",i.classList.add("success"),Ji()}catch(r){console.error("Profile update error:",r),i.textContent="Failed to save.",i.classList.add("error")}})}function Fe(n){["btn-google","btn-facebook"].forEach(e=>{const t=document.getElementById(e);t&&(t.disabled=n,t.classList.toggle("is-loading",n))})}function Nn(n){const e=document.getElementById("auth-login-error");e&&(e.textContent=n,e.style.display="block")}function pc(){cc(),fc(),te.onChange(hc)}const Dn="https://apps.apple.com/app/epitaka-tipitaka-ai-trans/id6830715108",gt={android:{name:"Google Play",device:"phone",detect:()=>/Android/i.test(navigator.userAgent),url:"https://play.google.com/store/apps/details?id=com.dn.epitaka"},ios:{name:"App Store",device:"iPhone or iPad",detect:()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1,url:Dn},macos:{name:"App Store",device:"Mac",detect:()=>/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints<=1,url:Dn},windows:{name:"Microsoft Store",device:"PC",detect:()=>/Windows NT/i.test(navigator.userAgent),url:"https://apps.microsoft.com/detail/9nr3sjfr6cf9?hl=en-us&gl=US"}},Mn="epitaka_app_banner_shown",Yi="epitaka_app_banner_dismissed",mc=720*60*60*1e3,gc=9e3,bc=400;function yc(){for(const n of Object.keys(gt))try{if(gt[n].detect())return gt[n]}catch{}return null}function _c(){try{const n=parseInt(localStorage.getItem(Yi)||"0",10);return n>0&&Date.now()-n<mc}catch{return!1}}function xn(n){n.classList.remove("show"),n.classList.add("hide"),setTimeout(()=>n.remove(),bc)}function vc(){const n=yc();if(!n)return;let e=!1;try{e=sessionStorage.getItem(Mn)==="1"}catch{}if(e||_c())return;try{sessionStorage.setItem(Mn,"1")}catch{}const t=document.createElement("div");t.className="app-banner",t.setAttribute("role","status"),t.setAttribute("aria-label","E-Piṭaka app"),t.innerHTML=`
    <div class="app-banner-icon" aria-hidden="true"><img src="/static/icon.png" width="38" height="38" alt=""></div>
    <div class="app-banner-body">
      <div class="app-banner-title">Read with the E-Piṭaka app</div>
      <div class="app-banner-text">Faster reading &amp; offline access on your ${n.device}.</div>
    </div>
    <a class="app-banner-btn" href="${n.url}"
       target="_blank" rel="noopener noreferrer">
      Get it on ${n.name}
    </a>
    <button class="app-banner-close" type="button" aria-label="Dismiss">✕</button>
  `,t.querySelector(".app-banner-close").addEventListener("click",()=>{try{localStorage.setItem(Yi,String(Date.now()))}catch{}clearTimeout(i),xn(t)}),document.body.appendChild(t),requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add("show")));const i=setTimeout(()=>xn(t),gc)}const{bookId:Ic,baseUrl:Xi,lang:wc,paraId:$n}=window.BOOK_CONFIG;let bt=null;function Rt(){return $n?(bt||(bt=fetch(`${Xi}/api/book/${encodeURIComponent(Ic)}/context?para_id=${$n}`).then(n=>n.ok?n.json():Promise.reject(new Error(`HTTP ${n.status}`))).catch(n=>{throw bt=null,n})),bt):Promise.resolve(null)}const ke=(n,e)=>n.items.findLast(t=>t.para<=e)||n.items[0]||null,Ee=(n,e,t)=>`${Xi}/${wc}/book/${encodeURIComponent(n)}${e?`/${encodeURIComponent(e)}`:""}${t?`#${t}`:""}`,Un=150,Jt=()=>[...document.querySelectorAll(".section-content.open .para-group")];function et(n){var e;(e=document.querySelector(".para-current"))==null||e.classList.remove("para-current"),n==null||n.classList.add("para-current"),window.dispatchEvent(new Event("epitaka:paragraph"))}function Te(){const n=document.querySelector(".para-group.para-current");if(n){const{top:r,bottom:s}=n.getBoundingClientRect();if(s>Un-80&&r<window.innerHeight-40)return n}const e=Jt();let t=0,i=e.length-1;for(;t<i;){const r=t+i>>1;e[r].getBoundingClientRect().bottom>Un?i=r:t=r+1}return e[t]||null}function Ec(n){let e=null,t=!1;const i=()=>{var o;t=!1;const s=Number((o=Te())==null?void 0:o.dataset.paraId)||null;s&&s!==e&&(e=s,n(s))},r=()=>{t||(t=!0,requestAnimationFrame(i))};window.addEventListener("scroll",r,{passive:!0}),window.addEventListener("epitaka:paragraph",r),r()}function kc({bookId:n,lang:e,sidebar:t,toggleSettings:i}){var f,_;const r=(f=document.querySelector(".section-content.open"))==null?void 0:f.closest(".section-block"),s=[...document.querySelectorAll(".section-block")].filter(y=>y.querySelector("a.section-heading-link")),o=s.indexOf(r),c=o>0?s[o-1]:null,a=r?s[o+1]:s[0],u=y=>y==null?void 0:y.querySelector("a.section-heading-link").href,m=y=>{var I;return((I=y.querySelector(".section-heading-text"))==null?void 0:I.textContent.trim())||""};if(r){const y=(C,P,R)=>C?`
      <a class="secnav-link secnav-${P}" href="${U(u(C))}">
        ${j(P,20)}<span><small>${R}</small><span class="pali-text">${U(m(C))}</span></span>
      </a>`:"<span></span>",I=document.createElement("nav");I.className="secnav",I.setAttribute("aria-label","Sections"),I.innerHTML=y(c,"left","Previous")+y(a,"right","Next"),r.after(I)}const b=((_=document.querySelector(".book-title"))==null?void 0:_.textContent.trim())||n;ur({bookId:n,book:b,section:r?m(r):"",url:window.location.pathname+window.location.hash,at:Date.now()});const w=document.getElementById("topbar");function E(y){const I=[...document.querySelectorAll(".section-content.open .para-group")];if(!I.length)return;const C=w.offsetHeight+24,P=I.map(l=>l.getBoundingClientRect().top-C),R=I.findIndex(l=>l.classList.contains("para-current")),J=R!==-1&&Math.abs(P[R])<80?R+y:y>0?P.findIndex(l=>l>4):P.findLastIndex(l=>l<-4),$=I[J];$&&(window.scrollBy({top:P[J],behavior:"instant"}),et($))}function d(y){const I=Le(e);I.fontSize=y?Math.min(32,Math.max(10,(parseInt(I.fontSize,10)||22)+y)):22,Vn(I),Mt(I)}const p=y=>{y&&(window.location.href=u(y))};We("Reading",[{keys:["j"],label:"Next paragraph",run:()=>E(1)},{keys:["k"],label:"Previous paragraph",run:()=>E(-1)},{keys:["]","ArrowRight"],label:"Next section",run:()=>p(a)},{keys:["[","ArrowLeft"],label:"Previous section",run:()=>p(c)},{keys:["+","="],show:["+"],label:"Larger text",run:()=>d(1)},{keys:["-"],label:"Smaller text",run:()=>d(-1)},{keys:["0"],label:"Default text size",run:()=>d(0)}]),We("Panels",[{keys:["c"],label:"Table of contents",run:()=>t.toggle("toc")},{keys:["o"],label:"Outline with study guides",run:()=>t.toggle("outline")},{keys:["s"],label:"Settings",run:i}])}const{baseUrl:Sc,lang:Bn,paraId:yt}=window.BOOK_CONFIG,_t={mula:{letter:"M",name:"Mūla",hint:"root text"},attha:{letter:"A",name:"Aṭṭhakathā",hint:"commentary"},tika:{letter:"Ṭ",name:"Ṭīkā",hint:"sub-commentary"}},Qi="epitaka_parallel",Fn=()=>{try{return JSON.parse(sessionStorage.getItem(Qi))||{}}catch{return{}}},vt=n=>{try{sessionStorage.setItem(Qi,JSON.stringify(n))}catch{}};function Tc(){const n=Object.keys(_t).flatMap(l=>[...document.querySelectorAll(`.ref-btn--${l}, .topbar-more__ref-btn--${l}`)].map(h=>[l,h]));if(!n.length)return;let e=null,t=null,i=null,r=Fn().books||{},s=null,o=null;const c=()=>i!==null,a=()=>{var l;return Number((l=Te())==null?void 0:l.dataset.paraId)||yt},u=()=>e.books.filter(l=>l.layer===i);function m(){var T;const l=((T=ke(e,a()))==null?void 0:T.targets)||{},h=u(),v=h.find(A=>A.book_id===r[i])||h.find(A=>{var S;return(S=l[A.book_id])==null?void 0:S.exact})||h.find(A=>l[A.book_id])||h[0];return{book:v,target:l[v.book_id]}}function b(){t=document.createElement("aside"),t.className="par",t.id="parallel-panel",t.tabIndex=-1,t.innerHTML=`
      <div class="par-head">
        <div class="par-layers">${Object.entries(_t).filter(([l])=>n.some(([h])=>h===l)).map(([l,h])=>`<button type="button" class="layer-${l}" data-layer="${l}" title="${h.name}, ${h.hint}">${h.name}</button>`).join("")}</div>
        <button type="button" class="par-close" aria-label="Close" title="Close (Esc)">${j("close",18)}</button>
      </div>
      <div class="par-where"></div>
      <div class="par-body" tabindex="0"></div>`,document.body.appendChild(t),t.addEventListener("click",l=>{const h=l.target.closest("[data-layer]"),v=l.target.closest("[data-go]");h?I(h.dataset.layer):v?y(v.dataset.go):l.target.closest(".par-close")?C():l.target.closest(".par-retry")&&_(!0)}),t.addEventListener("change",l=>{l.target.matches(".par-book")&&(r={...r,[i]:l.target.value},vt({layer:i,books:r}),_(!0))})}function w(){for(const[l,h]of n)h.classList.toggle("is-open",l===i);t==null||t.querySelectorAll("[data-layer]").forEach(l=>l.setAttribute("aria-pressed",String(l.dataset.layer===i)))}function E(l,h){const v=u(),T=ke(e,a()),A=L=>U(L.name),S=h?Ee(l.book_id,h.slug,h.para):Ee(l.book_id);t.setAttribute("aria-label",`${_t[i].name} beside the text`),t.querySelector(".par-where").innerHTML=`
      <div class="par-row">
        ${v.length>1?`<select class="par-book" aria-label="Book">${v.map(L=>`<option value="${U(L.book_id)}" ${L===l?"selected":""}>${A(L)}</option>`).join("")}</select>`:`<span class="par-name pali-text">${A(l)}</span>`}
        ${h?`<span class="par-num">§ ${U(h.number)}</span>`:""}
        <button type="button" class="par-btn" data-go="prev" aria-label="Previous passage" title="Previous passage (,)">${j("left",18)}</button>
        <button type="button" class="par-btn" data-go="next" aria-label="Next passage" title="Next passage (.)">${j("right",18)}</button>
        <a class="par-btn" href="${U(S)}" aria-label="Open this book" title="Open this book here">${j("external",17)}</a>
      </div>
      ${h&&!h.exact?`<p class="par-note">No separate passage for § ${U(T.number)}. Showing the nearest one before it, § ${U(h.number)}.</p>`:""}`}const d=()=>t.querySelector(".par-body");function p(l){const h=Le(Bn),v=S=>S?"":' style="display:none"';d().innerHTML=l.lines.map((S,L)=>{const de=L===0||l.lines[L-1].para!==S.para;return`<div class="par-line${S.title?" par-title":""}${de?" par-first":""}">
        ${S.pali?`<div class="pali-text" lang="pi"${v(h.pali||S.title||!S.translation)}>${S.pali}</div>`:""}
        ${S.translation?`<div class="translation-text"${v(h.translation||S.title)}>${S.translation}</div>`:""}
      </div>`}).join("")+(l.next?'<button type="button" class="par-more" data-go="next">Continue</button>':""),d().scrollTop=0,Ae(d());const T=t.querySelector(".par-num");T&&l.number&&(T.textContent=`§ ${l.number}`),t.querySelector('[data-go="prev"]').disabled=!l.prev,t.querySelector('[data-go="next"]').disabled=!l.next;const A=t.querySelector("a.par-btn");A.href=Ee(l.book_id,l.slug,l.start)}async function f(l,h){o==null||o.abort(),o=new AbortController;const{signal:v}=o;s=null,d().setAttribute("aria-busy","true");try{const T=await fetch(`${Sc}/api/book/${encodeURIComponent(l)}/passage/${h}?lang=${encodeURIComponent(Bn)}`,{signal:v});if(!T.ok)throw new Error(`HTTP ${T.status}`);const A=await T.json();if(v.aborted)return;s=A,p(A)}catch{if(v.aborted)return;d().innerHTML='<p class="par-empty">The passage could not be loaded. <button type="button" class="par-retry">Try again</button></p>'}d().removeAttribute("aria-busy")}function _(l=!1){var L;if(!c()||!e)return;const{book:h,target:v}=m(),T=v?`${h.book_id}:${v.para}`:`${h.book_id}:none`,A=`${T}:${v!=null&&v.exact?"":(L=ke(e,a()))==null?void 0:L.number}`;if(!l&&A===t.dataset.reading)return;const S=!l&&v&&t.dataset.key===T;if(t.dataset.reading=A,t.dataset.key=T,E(h,v),S){s&&p(s);return}if(v){f(h.book_id,v.para);return}o==null||o.abort(),s=null,d().removeAttribute("aria-busy"),d().innerHTML=`<p class="par-empty">No matching passage was found in this book.
      <a href="${U(Ee(h.book_id))}">Open the book</a></p>`,t.querySelectorAll("[data-go]").forEach(de=>{de.disabled=!0})}function y(l){s!=null&&s[l]&&(delete t.dataset.key,f(s.book_id,s[l]))}async function I(l){i=l,vt({layer:i,books:r}),t||b();const h=Te(),v=h==null?void 0:h.getBoundingClientRect().top;if(document.body.classList.add("par-open"),h&&window.scrollBy({top:h.getBoundingClientRect().top-v,behavior:"instant"}),w(),!e){d().setAttribute("aria-busy","true");try{e=await Rt()}catch{d().removeAttribute("aria-busy"),d().innerHTML='<p class="par-empty">The passage could not be loaded. Close this panel and open it again.</p>';return}}c()&&_(!0)}function C(){i=null,vt({books:r}),o==null||o.abort();const l=Te(),h=l==null?void 0:l.getBoundingClientRect().top;document.body.classList.remove("par-open"),l&&window.scrollBy({top:l.getBoundingClientRect().top-h,behavior:"instant"}),w()}const P=l=>i===l?C():I(l);function R(l){var T,A,S;const h=((T=ke(e,l))==null?void 0:T.targets)||{},v={};for(const L of e.books){const de=v[L.layer]=(v[L.layer]||0)+1,ct=h[L.book_id];if(!ct)continue;const Zt=Ee(L.book_id,ct.slug,ct.para);(A=document.getElementById(`ref-${L.layer}-${de}`))==null||A.setAttribute("href",Zt),de===1&&((S=document.getElementById(`ref-${L.layer}-mobile`))==null||S.setAttribute("href",Zt))}}if(yt&&document.querySelector(".section-content.open .para-group")){document.addEventListener("click",h=>{var T;if(h.button||h.metaKey||h.ctrlKey||h.shiftKey||h.altKey)return;const v=n.find(([,A])=>A.contains(h.target));v&&(h.preventDefault(),h.stopPropagation(),(T=document.getElementById("topbar-more-menu"))==null||T.classList.remove("open"),P(v[0]))},!0),document.getElementById("main-content").addEventListener("click",h=>{const v=h.target.closest(".section-content.open .para-group");v&&c()&&et(v)}),Rt().then(h=>{e||(e=h),Ec(v=>{R(v),_()})}).catch(()=>{});const l=Fn().layer;l&&n.some(([h])=>h===l)&&I(l)}document.addEventListener("keydown",l=>{l.key!=="Escape"||!c()||l.defaultPrevented||document.querySelector(".pal-overlay.show, .kb-overlay.show, .qs.open, .modal.show, #settings-modal.show, #credits-modal.show, #sb-drawer.open, .cite.open, .book-link-popup.show, .topbar-more__menu.open, .lang-dropdown__menu.open")||C()},!0);function J(l){if(yt){P(l);return}n.find(([h])=>h===l)[1].click()}const $=l=>()=>n.some(([h])=>h===l);We("Compare",[{keys:["m"],label:"Mūla (root text) beside the text",when:$("mula"),run:()=>J("mula")},{keys:["a"],label:"Aṭṭhakathā (commentary) beside the text",when:$("attha"),run:()=>J("attha")},{keys:["t"],label:"Ṭīkā (sub-commentary) beside the text",when:$("tika"),run:()=>J("tika")},{keys:["."],label:"Next passage in the panel",when:c,run:()=>y("next")},{keys:[","],label:"Previous passage in the panel",when:c,run:()=>y("prev")},{keys:["g"],label:"Open the panel’s book",when:c,run:()=>{var l;return(l=t.querySelector("a.par-btn"))==null?void 0:l.click()}}])}async function Ac(n,e={}){const{successMessage:t="Copied ✓",errorMessage:i="Copy failed – please select & copy manually",toast:r=null}=e;if(navigator.clipboard&&window.isSecureContext)try{return await navigator.clipboard.writeText(n),r?r(t):console.log(t),!0}catch(c){console.warn("Clipboard API failed:",c)}const s=document.createElement("textarea");Object.assign(s.style,{position:"fixed",top:"0",left:"0",width:"1px",height:"1px",fontSize:"16px",border:"none",outline:"none",background:"transparent",color:"transparent",caretColor:"transparent"}),s.setAttribute("readonly",""),s.value=n,document.body.appendChild(s),s.focus(),s.setSelectionRange(0,n.length);let o=!1;try{o=document.execCommand("copy")}catch(c){console.warn("execCommand('copy') failed:",c)}return document.body.removeChild(s),o?(r?r(t):console.log(t),!0):(Cc(n),!1)}function Cc(n){var r;(r=document.getElementById("_cb-modal"))==null||r.remove();const e=document.createElement("div");e.id="_cb-modal",Object.assign(e.style,{position:"fixed",inset:"0",zIndex:"999999",background:"rgba(0,0,0,0.55)",display:"flex",alignItems:"center",justifyContent:"center",padding:"16px",boxSizing:"border-box"}),e.innerHTML=`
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
      ">${n.replace(/</g,"&lt;")}</textarea>
      <button id="_cb-close" style="
        margin-top:12px; width:100%; padding:10px;
        background:#4a90e2; color:#fff; border:none;
        border-radius:8px; font-size:15px; cursor:pointer;
      ">Close</button>
    </div>`,document.body.appendChild(e);const t=e.querySelector("textarea");setTimeout(()=>{t.focus(),t.select()},50);const i=()=>e.remove();e.querySelector("#_cb-close").addEventListener("click",i),e.addEventListener("click",s=>{s.target===e&&i()})}const Zi={pts:"PTS",vri:"VRI",myanmar:"Myanmar",thai:"Thai"},Pc=["","i","ii","iii","iv","v","vi","vii","viii","ix","x"],{baseUrl:Rc,bookId:Lc,lang:er,paraId:Oc}=window.BOOK_CONFIG;let N=null,M=null;const tt=n=>n.replace(/\s+/g," ").trim(),It=n=>tt(n||"").replace(/^\d+\.\s*/,"");function Nc(n,e){var m;let t=(m=N==null?void 0:N.pages)==null?void 0:m[e],i=t;for(const b of Jt()){const w=[...b.querySelectorAll(`.page-num-badge[data-page-system="${e}"]`)].map(E=>E.textContent.trim().split(/\s+/).pop());if(b===n){const E=b.querySelector(".sentence-row");w.length&&(!t||E!=null&&E.querySelector(`.page-num-badge[data-page-system="${e}"]`))&&(t=w[0]),i=w.at(-1)||t;break}w.length&&(t=w.at(-1))}if(!t)return"";const[r,s]=t.split("."),[o,c]=i.split("."),a=b=>String(b).replace(/^0+/,""),u=r===o&&c!==s?`–${a(c)}`:"";return[Zi[e],N.abbr,Pc[r]??r,a(s)+u].filter(Boolean).join(" ")}function tr(n){var t;return`${new URL(((t=document.querySelector('link[rel="canonical"]'))==null?void 0:t.href)||window.location.href).origin}${Rc}/${er}/book/${encodeURIComponent(Lc)}/${Oc}#${n.dataset.paraId}`}function Lt(n){var d,p,f;const e=Number(n.dataset.paraId),t=(p=(d=document.querySelector(".section-content.open"))==null?void 0:d.closest(".section-block"))==null?void 0:p.querySelector(".section-heading-text"),i=(f=document.querySelector(".book-title"))==null?void 0:f.textContent,r=N==null?void 0:N.sutta,s=It(t==null?void 0:t.textContent),o=N&&ke(N,e),c=Le(er).pageSystem,a=[...new Set(["pts",Zi[c]?c:"vri"])],u=o&&o.para<=e?o.number:"",m=/^(.*?)(\d+)-(\d+)$/.exec((r==null?void 0:r.ref)||""),b=m&&+u>=+m[2]&&+u<=+m[3],w=[b?m[1]+u:r==null?void 0:r.ref,r!=null&&r.ref&&!s.includes(It(r.title))?It(r.title):"",s,r!=null&&r.ref?"":tt(i||""),u&&!b?`§ ${u}`:""].filter((_,y,I)=>_&&I.indexOf(_)===y).join(", "),E=N?a.map(_=>Nc(n,_)).filter(Boolean).join("; "):"";return`${w}. ${E?`${E}. `:""}E-Piṭaka, ${tr(n)}`}function Dc(n){const e=window.getSelection();if(e&&!e.isCollapsed&&n.contains(e.anchorNode)){const r=tt(e.toString());if(r)return`“${r}”`}const t=r=>{const s=r.cloneNode(!0);return s.querySelectorAll("sup").forEach(o=>o.remove()),s.textContent},i=r=>tt([...n.querySelectorAll(r)].filter(s=>s.style.display!=="none").map(t).join(" "));return[i(".pali-text"),i(".translation-text")].filter(Boolean).join(`

`)}let Hn;function Mc(n){let e=document.querySelector(".toast");e||(e=document.createElement("div"),e.className="toast",e.setAttribute("role","status"),document.body.appendChild(e)),e.textContent=n,e.classList.add("show"),clearTimeout(Hn),Hn=setTimeout(()=>e.classList.remove("show"),2400)}const qn={passage:{text:n=>`${Dc(n)}

${Lt(n)}`,done:"Text and citation copied"},cite:{text:Lt,done:"Citation copied"},link:{text:tr,done:"Link copied"}};function Ot(n,e){e&&Ac(qn[n].text(e),{successMessage:qn[n].done,errorMessage:"Copying was blocked by the browser",toast:Mc})}function nt(n=!1){if(!M)return;const{button:e}=M;M.el.remove(),M=null,e.setAttribute("aria-expanded","false"),n&&e.focus()}function xc(n){const e=n.closest(".para-group"),t=(M==null?void 0:M.button)===n;if(nt(),t)return;const i=document.createElement("div");i.className="cite open",i.setAttribute("role","dialog"),i.setAttribute("aria-label","Cite this passage"),i.innerHTML=`
    <p class="cite-text">${U(Lt(e))}</p>
    <div class="cite-actions">
      <button type="button" data-copy="passage">Copy text and citation <kbd>y</kbd></button>
      <button type="button" data-copy="cite">Citation only <kbd>⇧ Y</kbd></button>
      <button type="button" data-copy="link">Link only</button>
    </div>`,i.addEventListener("click",r=>{var o;const s=(o=r.target.closest("[data-copy]"))==null?void 0:o.dataset.copy;s&&(Ot(s,e),nt(!0))}),n.after(i),n.setAttribute("aria-expanded","true"),M={el:i,button:n}}function $c(){const n=Jt();if(!n.length)return;Rt().then(t=>{N=t}).catch(()=>{});for(const t of n){const i=document.createElement("button");i.type="button",i.className="cite-btn",i.title="Cite this passage (y)",i.setAttribute("aria-label","Cite this passage"),i.setAttribute("aria-expanded","false"),i.innerHTML=j("quote",17),i.addEventListener("mousedown",r=>r.preventDefault()),t.prepend(i)}document.addEventListener("click",t=>{const i=t.target.closest(".cite-btn");i?xc(i):M&&!M.el.contains(t.target)&&nt()}),document.addEventListener("keydown",t=>{t.key==="Escape"&&M&&(t.stopPropagation(),nt(!0))},!0);const e=()=>{var i,r,s;const t=((i=window.getSelection())==null?void 0:i.isCollapsed)===!1?window.getSelection().anchorNode:null;return((s=(r=(t==null?void 0:t.nodeType)===3?t.parentElement:t)==null?void 0:r.closest)==null?void 0:s.call(r,".para-group"))||Te()};We("Reading",[{keys:["y"],label:"Copy the paragraph with its citation",run:()=>Ot("passage",e())},{keys:["Y"],label:"Copy the citation only",run:()=>Ot("cite",e())}])}const{bookId:Yt,baseUrl:Uc,lang:Nt}=window.BOOK_CONFIG,Dt=document.getElementById("settings-btn"),be=document.getElementById("settings-modal"),Bc=document.getElementById("settings-form"),Fc=document.getElementById("settings-cancel");nr();const Hc=ar({bookId:Yt});function Xt(){const n=document.body.getAttribute("data-flow")==="true";document.querySelectorAll(".para-group").forEach(e=>{let t=e.querySelector(".book-links-end");if(n){const i=e.querySelectorAll(".sentence-row .book-link-badge, .sentence-row .book-link-more");if(!i.length)return;t||(t=document.createElement("div"),t.className="book-links-end",e.appendChild(t)),t.innerHTML="",i.forEach(r=>t.appendChild(r.cloneNode(!0)))}else t&&t.remove()})}function qc(){const n=Le();or(n),Wn(document.getElementById("pali-script-select"),n.paliScript),be.classList.add("show")}const Qt=cr({openFull:qc,onApply:()=>{Ae(document.getElementById("main-content")),Xt()}});Dt.addEventListener("click",n=>{if(n.stopPropagation(),window.innerWidth<768){const t=document.getElementById("topbar-more-menu"),i=t==null?void 0:t.classList.contains("open");t==null||t.classList.toggle("open"),Dt.setAttribute("aria-expanded",!i)}else Qt.toggle()});Fc.addEventListener("click",()=>be.classList.remove("show"));be.addEventListener("click",n=>{n.target===be&&be.classList.remove("show")});Bc.addEventListener("submit",n=>{n.preventDefault();const e=ir();e.scriptManuallySet=!0,Vn(e),rr(e.theme),Mt(e),jn(e.paliScript),Ae(document.getElementById("main-content")),Xt(),lr(),be.classList.remove("show")});function Vc(){var o,c;const n=document.getElementById("topbar-more-menu");if(!n)return;function e(){n.classList.remove("open"),Dt.setAttribute("aria-expanded","false")}(o=n.querySelector(".topbar-more__settings"))==null||o.addEventListener("click",a=>{a.stopPropagation(),e(),Qt.open()}),(c=n.querySelector(".topbar-more__auth"))==null||c.addEventListener("click",a=>{a.stopPropagation(),e(),te.loggedIn?Gi():zi()}),document.addEventListener("click",a=>{a.target.closest("#topbar-more")||e()}),document.addEventListener("keydown",a=>{a.key==="Escape"&&n.classList.contains("open")&&e()}),n.querySelectorAll(".topbar-more__link").forEach(a=>{a.addEventListener("click",e)});const t=document.getElementById("topbar-more-tika-group"),i=t==null?void 0:t.querySelector(".topbar-more__tika-menu"),r=t==null?void 0:t.querySelector(".topbar-more__ref-btn");r&&i&&(r.addEventListener("click",a=>{a.stopPropagation();const u=i.classList.contains("open");i.classList.toggle("open"),r.setAttribute("aria-expanded",!u)}),document.addEventListener("click",a=>{a.target.closest("#topbar-more-tika-group")||(i.classList.remove("open"),r==null||r.setAttribute("aria-expanded","false"))}));function s(a){const u=n.querySelector(".topbar-more__auth");u&&(te.loggedIn&&a?u.textContent=a.display_name||"Profile":u.textContent="Sign in")}te.onChange(s)}function jc(){if(!window.BOOK_CONFIG)return;const{baseUrl:n,bookId:e}=window.BOOK_CONFIG;let t=null,i=null,r=null;function s(c){i=c,te.loggedIn&&c!==t&&(t=c,clearTimeout(r),r=setTimeout(async()=>{var E,d;const a=document.querySelector(`.section-block[data-para-id="${c}"]`),u=a==null?void 0:a.querySelector(".section-heading-text"),m=((E=u==null?void 0:u.textContent)==null?void 0:E.trim())||"",b=document.querySelector(".book-title"),w=((d=b==null?void 0:b.textContent)==null?void 0:d.trim())||"";try{const p=await Fi();if(!p)return;fetch(`${n}/api/book/${e}/history`,{method:"PUT",headers:{"Content-Type":"application/json",Authorization:`Bearer ${p}`},body:JSON.stringify({para_id:c,section_title:m,book_title:w})})}catch{}},5e3))}const o=new IntersectionObserver(c=>{for(const a of c){if(!a.isIntersecting)continue;const u=parseInt(a.target.dataset.paraId);isNaN(u)||s(u)}},{rootMargin:"-10% 0px -50% 0px"});document.querySelectorAll(".section-block").forEach(c=>o.observe(c)),te.onChange(c=>{c&&i!==null&&s(i)})}async function Wc(){try{const n=await fetch(`${Uc}/api/book/${Yt}/heading_translations?lang=${encodeURIComponent(Nt)}`);if(!n.ok)return;const e=await n.json();for(const[t,i]of Object.entries(e)){const r=document.querySelector(`.section-block[data-para-id="${t}"]`);if(!r)continue;let s=r.querySelector(".section-heading-translation");if(!s){const o=r.querySelector(".section-heading-link, .section-heading-empty");if(!o)continue;s=document.createElement("span"),s.className="section-heading-translation",o.appendChild(s)}s.innerHTML=i}}catch(n){console.debug("[book] failed to fetch heading translations",n)}}document.addEventListener("DOMContentLoaded",async()=>{Ae(document.getElementById("main-content"));const n=Le(Nt);Mt(n),jn(n.paliScript),Wn(document.getElementById("pali-script-select"),n.paliScript),Ae(document.getElementById("main-content")),Xt(),document.querySelectorAll(".lang-dropdown__menu a").forEach(d=>{d.addEventListener("click",p=>{var _;const f=(_=d.getAttribute("href"))==null?void 0:_.match(/\/([a-z]{2})\b/);f&&sr(f[1])})});{const d=document.querySelector(".lang-dropdown__menu"),p=d==null?void 0:d.querySelector(".lang-dropdown__filter");if(d&&p){const f=[...d.querySelectorAll(".lang-dropdown__list > li")],_=d.querySelector(".lang-dropdown__empty");p.addEventListener("input",()=>{const y=p.value.trim().toLowerCase();let I=0;for(const C of f){const P=!y||(C.dataset.search||C.textContent).toLowerCase().includes(y);C.hidden=!P,P&&I++}_&&(_.hidden=I!==0)})}}pc(),ac(),vc(),Vc(),kc({bookId:Yt,lang:Nt,sidebar:Hc,toggleSettings:Qt.toggle}),Tc(),$c(),hr(),jc(),Wc();function e(d){const p=document.querySelectorAll(".section-block");let f=null;for(const _ of p){const y=parseInt(_.dataset.paraId);!isNaN(y)&&y<=d&&(f=_)}return f}function t(d){return[...document.querySelectorAll(".sentence-row")].find(f=>{const _=f.id.match(/^p-(\d+)-l-(\d+)$/);return _&&parseInt(_[1],10)===d})||null}function i(d,p){const f=document.getElementById(`p-${d}-l-${p}`);return(f==null?void 0:f.id)===`p-${d}-l-${p}`?f:null}function r(d){if(!d)return;const p=d.querySelector(".section-content");p&&!p.classList.contains("open")&&(p.classList.add("open"),p.setAttribute("aria-hidden","false"))}function s(){document.querySelectorAll(".jump-target-highlight").forEach(d=>{d.classList.remove("jump-target-highlight")})}function o(d,p){var C;const f=dr(p||"").map(en).filter(Boolean);if(!d||!f.length)return;const _=document.createTreeWalker(d,NodeFilter.SHOW_TEXT),y=[];let I;for(;I=_.nextNode();)(C=I.parentElement)!=null&&C.closest("script, style, mark")||y.push(I);y.forEach(P=>{const R=P.nodeValue,J=en(R),$=document.createDocumentFragment();let l=0;for(;;){let h=-1,v=0;for(const A of f){const S=J.indexOf(A,l);S!==-1&&(h===-1||S<h||S===h&&A.length>v)&&(h=S,v=A.length)}if(h===-1)break;const T=document.createElement("mark");T.className="jump-search-term",T.textContent=R.slice(h,h+v),$.append(R.slice(l,h),T),l=h+v}l&&($.append(R.slice(l)),P.replaceWith($))})}function c(d,p=""){requestAnimationFrame(()=>{s();const f=d.closest(".para-group")||d;f.classList.remove("jump-target-highlight"),f.offsetWidth,f.classList.add("jump-target-highlight"),f.matches(".para-group")&&et(f),o(f,p),d.scrollIntoView({behavior:"smooth",block:"center"}),setTimeout(()=>f.classList.remove("jump-target-highlight"),5e3)})}function a(d,p,f){s();const _=d.closest(".para-group")||d;_.offsetWidth,_.classList.add("jump-target-highlight"),_.matches(".para-group")&&et(_),o(_,p),d.scrollIntoView({behavior:f,block:"center"}),setTimeout(()=>_.classList.remove("jump-target-highlight"),5e3)}function u(d){document.fonts&&document.fonts.ready&&document.fonts.ready.then(d).catch(()=>{}),document.readyState==="complete"?requestAnimationFrame(d):window.addEventListener("load",d,{once:!0}),setTimeout(d,800)}function m(d,p,f){let _=0;const y=()=>{const I=e(d);r(I);const C=isNaN(p)?t(d):i(d,p);if(!C){if(!isNaN(p)&&_++<20){requestAnimationFrame(y);return}b(d);return}a(C,f,"auto"),u(()=>{const P=isNaN(p)?t(d):i(d,p);if(P)a(P,f,"auto");else{const R=e(d);R&&R.scrollIntoView({behavior:"auto",block:"start"})}})};requestAnimationFrame(y)}function b(d){let p=0;const f=()=>{if(!e(d)){p++<20&&requestAnimationFrame(f);return}const y=()=>{const I=e(d);I&&I.scrollIntoView({behavior:"auto",block:"start"})};y(),u(y)};requestAnimationFrame(f)}document.addEventListener("click",d=>{const p=d.target.closest("a[href]");if(!p||p.target==="_blank")return;let f;try{f=new URL(p.href,window.location.href)}catch{return}if(f.origin!==window.location.origin||f.pathname!==window.location.pathname)return;const _=f.hash.replace(/^#/,"");if(!_)return;const y=_.split("-"),I=parseInt(y[0],10);if(isNaN(I))return;const C=parseInt(y[1],10);let P=isNaN(C)?t(I):i(I,C);if(!P){const R=e(I);r(R),P=isNaN(C)?t(I)||R:i(I,C)}P&&(d.preventDefault(),history.pushState(null,"",f.hash),window.dispatchEvent(new Event("epitaka:jump")),c(P,f.searchParams.get("q")||tn()))});const w=window.location.hash.replace(/^#/,""),E=new URLSearchParams(window.location.search).get("q")||tn();if(w){const d=w.split("-"),p=parseInt(d[0]),f=d.length>=2?parseInt(d[1],10):NaN;isNaN(p)||m(p,f,E)}else window.BOOK_CONFIG.paraId&&b(window.BOOK_CONFIG.paraId)});
