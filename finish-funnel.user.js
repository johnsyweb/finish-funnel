// ==UserScript==
// @name         parkrun Finish Funnel (beta)
// @description  Beta. Size a parkrun finish funnel for orderly finish token handover on results pages.
// @author       Pete Johns (@johnsyweb)
// @downloadURL  https://raw.githubusercontent.com/johnsyweb/finish-funnel/refs/heads/main/finish-funnel.user.js
// @grant        none
// @homepage     https://www.johnsy.com/finish-funnel/
// @icon         https://www.google.com/s2/favicons?sz=64&domain=parkrun.com.au
// @license      MIT
// @match        *://www.parkrun.ca/*/results/*
// @match        *://www.parkrun.co.at/*/results/*
// @match        *://www.parkrun.co.nl/*/results/*
// @match        *://www.parkrun.co.nz/*/results/*
// @match        *://www.parkrun.co.za/*/results/*
// @match        *://www.parkrun.com.au/*/results/*
// @match        *://www.parkrun.com.de/*/results/*
// @match        *://www.parkrun.dk/*/results/*
// @match        *://www.parkrun.fi/*/results/*
// @match        *://www.parkrun.fr/*/results/*
// @match        *://www.parkrun.ie/*/results/*
// @match        *://www.parkrun.it/*/results/*
// @match        *://www.parkrun.jp/*/results/*
// @match        *://www.parkrun.lt/*/results/*
// @match        *://www.parkrun.my/*/results/*
// @match        *://www.parkrun.no/*/results/*
// @match        *://www.parkrun.org.uk/*/results/*
// @match        *://www.parkrun.pl/*/results/*
// @match        *://www.parkrun.se/*/results/*
// @match        *://www.parkrun.sg/*/results/*
// @match        *://www.parkrun.us/*/results/*
// @namespace    https://www.johnsy.com/finish-funnel/
// @run-at       document-end
// @tag          parkrun
// @supportURL   https://github.com/johnsyweb/finish-funnel/issues
// @screenshot-url       https://www.parkrun.com.au/albertmelbourne/results/669/
// @screenshot-selector  #finish-funnel-panel
// @screenshot-timeout   12000
// @screenshot-viewport  1200x800
// @updateURL    https://raw.githubusercontent.com/johnsyweb/finish-funnel/refs/heads/main/finish-funnel.user.js
// @version      0.0.0
// ==/UserScript==

(function(){function e(e){try{let t=new URL(e).pathname.match(/^\/([^/]+)\/results\//);return t?`/${t[1]}/`:void 0}catch{return}}function t(e){return`finish-funnel:settings:${e}`}var n={tokensPerMinutePerVolunteer:15,volunteerCount:1,tokenSupplyBatchSize:100,tokenSupplyFetchDelaySeconds:30},r=.75,i={maximumLaneLengthMetres:30,maximumLaneCount:1,decelerationZoneMetres:5,finisherSpacingMetres:r,cordonStakeSpacingMetres:5,tokensPerMinutePerVolunteer:n.tokensPerMinutePerVolunteer,tokenSupplyBatchSize:n.tokenSupplyBatchSize,tokenSupplyFetchDelaySeconds:n.tokenSupplyFetchDelaySeconds};function a(e,t){let n=e.getItem(t);if(!n)return{...i};try{let e=JSON.parse(n);return{...i,...e}}catch{return{...i}}}function o(e,t,n){e.setItem(t,JSON.stringify(n))}function s({proposedMetres:e,decelerationZoneMetres:t,finisherSpacingMetres:n}){let r=Math.max(0,e-t);return n<=0?0:Math.floor(r/n)}function c({laneLengthMetres:e,decelerationZoneMetres:t,finisherSpacingMetres:n}){return s({proposedMetres:e,decelerationZoneMetres:t,finisherSpacingMetres:n})}function l({laneCount:e,laneLengthMetres:t,decelerationZoneMetres:n,finisherSpacingMetres:r}){return c({laneLengthMetres:t,decelerationZoneMetres:n,finisherSpacingMetres:r})*e}function u({peakQueueDepth:e,laneLengthMetres:t,decelerationZoneMetres:n,finisherSpacingMetres:r}){let i=c({laneLengthMetres:t,decelerationZoneMetres:n,finisherSpacingMetres:r});return i===0?e>0?1/0:0:Math.ceil(e/i)}function d({laneCount:e,laneLengthMetres:t,peakQueueDepth:n,decelerationZoneMetres:r,finisherSpacingMetres:i}){let a=l({laneCount:e,laneLengthMetres:t,decelerationZoneMetres:r,finisherSpacingMetres:i}),o=a>=n,s=a-n;return{sufficient:o,combinedLaneCapacity:a,headroomFinishers:o?s:0,shortfallFinishers:o?0:-s}}function f({laneCount:e,laneLengthMetres:t,peakQueueDepth:n,decelerationZoneMetres:r,finisherSpacingMetres:i}){return{...d({laneCount:e,laneLengthMetres:t,peakQueueDepth:n,decelerationZoneMetres:r,finisherSpacingMetres:i}),minimumLanesRequired:u({peakQueueDepth:n,laneLengthMetres:t,decelerationZoneMetres:r,finisherSpacingMetres:i})}}function p(e){let t=``,n=e;for(;n>=0;)t=String.fromCodePoint(`A`.codePointAt(0)+n%26)+t,n=Math.floor(n/26)-1;return t}function m(e){if(e===`unnamed`)return-1;let t=0;for(let n of e)t=t*26+(n.codePointAt(0)-`A`.codePointAt(0)+1);return t-1}function h({arrivals:e,finisherSchedules:t,laneCount:n,laneLengthMetres:r,decelerationZoneMetres:i,finisherSpacingMetres:a}){let o=c({laneLengthMetres:r,decelerationZoneMetres:i,finisherSpacingMetres:a}),s=Array.from({length:n},()=>0),l=new Map,u=`unnamed`,d=0,f=!1,m,h=[...t.map(e=>({kind:`handover`,timeSeconds:e.tokenHandoverTimeSeconds,position:e.position??-1})),...e.map(e=>({kind:`arrival`,timeSeconds:e.timeSeconds,arrival:e}))].sort(g);for(let e of h){if(e.kind===`handover`){let t=l.get(e.position);t&&t.lane!==`overflow`&&--s[t.lane-1];continue}let{arrival:t}=e,r=t.position??-1,i=m,a=_({currentLane:m,occupancy:s,perLaneCapacity:o});if(a===void 0){l.set(r,{position:t.position,arrivalTimeSeconds:t.timeSeconds,lane:`overflow`,estimated:t.estimated});continue}let c={position:t.position,arrivalTimeSeconds:t.timeSeconds,lane:a,estimated:t.estimated};n>1&&(i!==void 0&&a!==i&&(u=p(d),d+=1,f=!0),c.physicalBatch=u,f&&=(c.isBatchMarkerHolder=!0,c.batchMarker=u,!1)),l.set(r,c),s[a-1]+=1,m=a}return[...l.values()].sort((e,t)=>e.arrivalTimeSeconds===t.arrivalTimeSeconds?(e.position??0)-(t.position??0):e.arrivalTimeSeconds-t.arrivalTimeSeconds)}function g(e,t){return e.timeSeconds===t.timeSeconds?e.kind===t.kind?(e.kind===`handover`?e.position:e.arrival.position??0)-(t.kind===`handover`?t.position:t.arrival.position??0):e.kind===`handover`?-1:1:e.timeSeconds-t.timeSeconds}function _({currentLane:e,occupancy:t,perLaneCapacity:n}){return e!==void 0&&t[e-1]<n?e:v(t,n)}function v(e,t){for(let n=1;n<=e.length;n+=1)if(e[n-1]<t)return n}function y(e,t){for(let n=t-1;n>=0;--n){let t=e[n].timeSeconds;if(t!==null)return t}return null}function b(e,t){for(let n=t+1;n<e.length;n+=1){let t=e[n].timeSeconds;if(t!==null)return t}return null}function x(e){return e.map((t,n)=>{if(t.timeSeconds!==null)return{position:t.position,timeSeconds:t.timeSeconds,estimated:!1};let r=y(e,n),i=b(e,n),a=r??i??0;return{position:t.position,timeSeconds:a,estimated:a>0}})}var S={top:16,right:16,bottom:36,left:48};function C(e){if(e.length===0)throw Error(`Chart points are required`);return{minTimeSeconds:e[0].timeSeconds,maxTimeSeconds:e[e.length-1].timeSeconds}}function w(e,t){return Math.min(t.maxTimeSeconds,Math.max(t.minTimeSeconds,e))}function T(e,t,n,r=S){let i=t-r.left-r.right,a=e-r.left,o=Math.min(1,Math.max(0,a/i)),s=n.maxTimeSeconds-n.minTimeSeconds||1;return w(n.minTimeSeconds+o*s,n)}function E(e,t,n){return w(e+t,n)}function D(e,t,n,r=S){let i=t-r.left-r.right,a=n.maxTimeSeconds-n.minTimeSeconds||1,o=(e-n.minTimeSeconds)/a;return r.left+o*i}function O(e,t,n){let r=t.getBoundingClientRect(),i=t.clientWidth/r.width||1;return T((e-r.left)*i,t.clientWidth,n)}var k=8;function ee(e){return e.filter(e=>e.batchMarker!==void 0).map(e=>({letter:e.batchMarker,momentSeconds:e.arrivalTimeSeconds})).sort((e,t)=>e.momentSeconds-t.momentSeconds)}function te(e,t,n){let r=[...t].sort((e,t)=>e.momentSeconds-t.momentSeconds);return n===`next`?r.find(t=>t.momentSeconds>e)?.momentSeconds:[...r].reverse().find(t=>t.momentSeconds<e)?.momentSeconds}function ne(e,t,n,r,i=k){for(let a of r){let r=D(a.momentSeconds,t,n);if(Math.abs(e-r)<=i)return a.momentSeconds}}function re(e,t,n,r){let i=t.getBoundingClientRect(),a=t.clientWidth/i.width||1;return ne((e-i.left)*a,t.clientWidth,n,r)}var A=.25;function j({laneLengthMetres:e,decelerationZoneMetres:t}){return Math.max(0,e-t)}function ie(e){return j(e)}function ae({finisherSpacingMetres:e,laneLengthMetres:t,decelerationZoneMetres:n,minimumFinisherSpacingMetres:r=A}){let i=ie({laneLengthMetres:t,decelerationZoneMetres:n});return i<r?r:Math.min(i,Math.max(r,e))}function M({rawValue:e,fallback:t,laneLengthMetres:n,decelerationZoneMetres:r}){let i=Number(e);return ae({finisherSpacingMetres:Number.isFinite(i)&&i>0?i:t,laneLengthMetres:n,decelerationZoneMetres:r})}function oe({rawValue:e,laneLengthMetres:t,decelerationZoneMetres:n,fallback:i=r}){let a=M({rawValue:e,fallback:i,laneLengthMetres:t,decelerationZoneMetres:n}),o=ie({laneLengthMetres:t,decelerationZoneMetres:n});return{value:String(a),max:String(Math.max(A,o)),metres:a}}function se(e,t){if(e===``||e===`0`)return!0;if(/^0\.$/.test(e))return!1;let n=Number(e);return!Number.isFinite(n)||n<=0||n>Number(t.max)||n>0&&n<.25}function ce(e){return Math.max(0,e.tokenHandoverTimeSeconds-e.arrivalTimeSeconds)}function le(e){if(e.length===0)return 0;let t=[...e].sort((e,t)=>e-t),n=Math.floor(t.length/2);return t.length%2==1?t[n]??0:((t[n-1]??0)+(t[n]??0))/2}function ue(e){let t=e.map(ce);if(t.length===0)return{maxSeconds:0,meanSeconds:0,medianSeconds:0,finisherCount:0};let n=t.reduce((e,t)=>e+t,0);return{maxSeconds:Math.max(...t),meanSeconds:n/t.length,medianSeconds:le(t),finisherCount:t.length}}function de({publishedArrivals:e,effectiveArrivals:t}){let n=new Map(e.map(e=>[e.position??-1,e])),r=[];for(let e of t){let t=n.get(e.position??-1);if(!t)continue;let i=e.timeSeconds-t.timeSeconds;i>0&&r.push(i)}if(r.length===0)return;let i=r.reduce((e,t)=>e+t,0);return{maxDelaySeconds:Math.max(...r),averageDelaySeconds:i/r.length,delayedFinisherCount:r.length}}function fe(e){let t=e.trim();if(!t||t.toLowerCase()===`unknown`)return null;let n=t.match(/^(\d+):(\d+):(\d+)$/);if(n){let e=Number(n[1]),t=Number(n[2]),r=Number(n[3]);return e*3600+t*60+r}let r=t.match(/^(\d+):(\d+)$/);if(!r)return null;let i=Number(r[1]),a=Number(r[2]);return i*60+a}function pe({queueCapacity:e,decelerationZoneMetres:t,finisherSpacingMetres:n}){let r=t+e*n;return Math.ceil(r)}function me({laneCount:e,peakQueueDepth:t,maximumLaneLengthMetres:n,decelerationZoneMetres:r,finisherSpacingMetres:i}){if(e<=0||n<0)return;let a=pe({queueCapacity:Math.ceil(t/e),decelerationZoneMetres:r,finisherSpacingMetres:i});for(;a<=n;){if(l({laneCount:e,laneLengthMetres:a,decelerationZoneMetres:r,finisherSpacingMetres:i})>=t)return a;a+=1}}function he({peakQueueDepth:e,maximumLaneLengthMetres:t,maximumLaneCount:n,decelerationZoneMetres:r,finisherSpacingMetres:i}){let a=Math.max(1,n),o=Math.max(0,t);for(let t=1;t<=a;t+=1){let n=me({laneCount:t,peakQueueDepth:e,maximumLaneLengthMetres:o,decelerationZoneMetres:r,finisherSpacingMetres:i});if(n!==void 0)return{laneCount:t,laneLengthMetres:n,...d({laneCount:t,laneLengthMetres:n,peakQueueDepth:e,decelerationZoneMetres:r,finisherSpacingMetres:i})}}let s=a,c=o;return{laneCount:s,laneLengthMetres:c,...d({laneCount:s,laneLengthMetres:c,peakQueueDepth:e,decelerationZoneMetres:r,finisherSpacingMetres:i})}}function ge(e,t){return{activeIndex:0,volunteers:Array.from({length:e},()=>({tokensRemaining:t,batchReadyAt:0}))}}function N(e,t,n){e.tokensRemaining===0&&e.batchReadyAt<=t&&(e.tokensRemaining=n)}function _e({pool:e,timeSeconds:t,batchSize:n,fetchDelaySeconds:r,secondsPerToken:i}){let a=e.volunteers[e.activeIndex];if(--a.tokensRemaining,a.tokensRemaining>0)return{nextHandoverTimeSeconds:t+i};let o=e.activeIndex;e.volunteers[o].batchReadyAt=t+r,e.volunteers[o].tokensRemaining=0;for(let r=1;r<=e.volunteers.length;r+=1){let a=(o+r)%e.volunteers.length,s=e.volunteers[a];if(N(s,t,n),s.tokensRemaining>0)return e.activeIndex=a,{nextHandoverTimeSeconds:t+i}}let s=Math.min(...e.volunteers.filter(e=>e.batchReadyAt>t).map(e=>e.batchReadyAt));for(let t=1;t<=e.volunteers.length;t+=1){let r=(o+t)%e.volunteers.length,i=e.volunteers[r];if(N(i,s,n),i.tokensRemaining>0){e.activeIndex=r;break}}return{nextHandoverTimeSeconds:s+i,gap:{startSeconds:t,endSeconds:s}}}function ve(e){if(e.length===0)return;let t=e.reduce((e,t)=>e+(t.endSeconds-t.startSeconds),0);return{gapCount:e.length,totalPauseSeconds:t}}function ye(e,t,n={}){let r=[...e].sort((e,t)=>e.timeSeconds-t.timeSeconds),i=60/t.tokensPerMinutePerVolunteer,a=ge(t.volunteerCount,t.tokenSupplyBatchSize),o=[],s=[],c=[],l=0,u=1/0,d=[],f=[],{maxQueueDepth:p}=n,m=e=>{d.push({timeSeconds:e,queueDepth:s.length})},h=e=>{let{nextHandoverTimeSeconds:n,gap:r}=_e({pool:a,timeSeconds:e,batchSize:t.tokenSupplyBatchSize,fetchDelaySeconds:t.tokenSupplyFetchDelaySeconds,secondsPerToken:i});r!==void 0&&o.push(r),u=s.length>0?n:1/0},g=e=>{let t=s.shift();t&&(f.push({position:t.position,arrivalTimeSeconds:t.arrivalTimeSeconds,tokenHandoverTimeSeconds:e,finishTokensVolunteerNumber:a.activeIndex+1,estimated:t.estimated}),m(e),h(e))},_=e=>{for(;u<=e&&s.length>0;)g(u)},v=e=>{if(p===void 0||p<=0)return e;let t=e;for(;s.length>=p;){if(u===1/0)return t;t=Math.max(t,u),_(t)}return t};for(let e of r){let t=v(e.timeSeconds);_(t),s.push({position:e.position,arrivalTimeSeconds:t,estimated:e.estimated}),c.push({position:e.position,timeSeconds:t,estimated:e.estimated}),l=Math.max(l,s.length),m(t),s.length>0&&u===1/0&&(u=t+i)}for(;s.length>0;)g(u);return{peakQueueDepth:l,queueDepthOverTime:d,funnelNotRequired:l<=2,finisherSchedules:f,effectiveArrivals:c,tokenSupplyGaps:ve(o)}}function P(e){let t=e.finishTokensSettings??n,r=e.decelerationZoneMetres??5,i=e.finisherSpacingMetres??.75,a=e.laneCount!==void 0&&e.laneLengthMetres!==void 0,o=a?l({laneCount:e.laneCount,laneLengthMetres:e.laneLengthMetres,decelerationZoneMetres:r,finisherSpacingMetres:i}):void 0,s=o!==void 0&&o>0?o:void 0;return{...ye(e.arrivals,t,s===void 0?{}:{maxQueueDepth:s}),finishLineBackupModelled:a&&o!==void 0&&o>0}}function be(e){let t=new Map;for(let n of e){let e=Math.floor(n.timeSeconds),r=t.get(e)??[];r.push(n),t.set(e,r)}let n=[];for(let[e,r]of t)if(r.length===1)n.push(r[0]);else for(let t=0;t<r.length;t+=1)n.push({...r[t],timeSeconds:e+t/r.length});return n.sort((e,t)=>e.timeSeconds-t.timeSeconds)}function F(e){return be(x([...e].sort((e,t)=>e.position-t.position).map(e=>({position:e.position,timeSeconds:fe(e.time)}))).map(e=>({timeSeconds:e.timeSeconds,estimated:e.estimated,position:e.position})))}function I(e){let t=e.finishTokensSettings??n,r=e.decelerationZoneMetres??5,i=e.laneLengthMetres,a=i===void 0?e.finisherSpacingMetres??.75:ae({finisherSpacingMetres:e.finisherSpacingMetres??.75,laneLengthMetres:i,decelerationZoneMetres:r}),o=F(e.finishers),s=P({arrivals:o,finishTokensSettings:t,decelerationZoneMetres:r,finisherSpacingMetres:a}),c=e.maximumLaneCount===void 0||e.maximumLaneLengthMetres===void 0?void 0:he({peakQueueDepth:s.peakQueueDepth,maximumLaneLengthMetres:e.maximumLaneLengthMetres,maximumLaneCount:e.maximumLaneCount,decelerationZoneMetres:r,finisherSpacingMetres:a}),l=e.laneCount===void 0||e.laneLengthMetres===void 0?s:P({arrivals:o,finishTokensSettings:t,laneCount:e.laneCount,laneLengthMetres:e.laneLengthMetres,decelerationZoneMetres:r,finisherSpacingMetres:a}),u=l.effectiveArrivals,d=l.finishLineBackupModelled?de({publishedArrivals:o,effectiveArrivals:u}):void 0,p=e.laneCount===void 0||e.laneLengthMetres===void 0?void 0:f({laneCount:e.laneCount,laneLengthMetres:e.laneLengthMetres,peakQueueDepth:s.peakQueueDepth,decelerationZoneMetres:r,finisherSpacingMetres:a}),m=e.laneCount===void 0||e.laneLengthMetres===void 0?[]:ee(h({arrivals:u,finisherSchedules:l.finisherSchedules,laneCount:e.laneCount,laneLengthMetres:e.laneLengthMetres,decelerationZoneMetres:r,finisherSpacingMetres:a}));return{peakQueueDepth:s.peakQueueDepth,funnelNotRequired:s.funnelNotRequired,queueDepthOverTime:l.queueDepthOverTime,arrivals:u,recommendedFunnelLayout:c,proposedMultiLaneLayout:p,batchMarkerMoments:m,finishLineBackupModelled:l.finishLineBackupModelled,finishLineBackupDelays:d,tokenSupplyGaps:l.tokenSupplyGaps,eventQueueTimeSummary:ue(l.finisherSchedules)}}function L(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function xe(e){if(e.physicalBatch===void 0)return;let t=L(e.physicalBatch);return e.isBatchMarkerHolder?`${t} <span class="finish-funnel-batch-card" aria-label="${t}, batch marker holder">card</span>`:t}function Se(e){let t=[];e.lane&&t.push(`Lane ${L(e.lane)}`);let n=xe(e);return n&&t.push(`batch ${n}`),e.queuePosition&&t.push(`queue ${L(e.queuePosition)}`),e.timeWaiting&&t.push(`waiting ${L(e.timeWaiting)}`),e.timeUntilToken&&t.push(`token in ${L(e.timeUntilToken)}`),e.totalEstimatedQueueingTime&&t.push(`total ${L(e.totalEstimatedQueueingTime)}`),e.finishTokensVolunteer&&t.push(L(e.finishTokensVolunteer)),e.estimated&&t.push(`estimated arrival`),t.join(` · `)}function Ce(e){return`<div class="compact">${L(e.status)}</div><div class="detailed">${Se(e)}</div>`}function R(){return`<div class="compact"></div><div class="detailed"></div>`}function z(e){return new Map(e.map(e=>[e.position,Ce(e)]))}function B(e){let t=Math.floor(e),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60,a=String(r).padStart(2,`0`),o=String(i).padStart(2,`0`);return n>0?`${n}:${a}:${o}`:`${r}:${o}`}function we(e){return`Finish Tokens ${e}`}function Te({publishedArrivals:e,effectiveArrivals:t,momentSeconds:n}){let r=new Map(t.map(e=>[e.position??-1,e]));return e.filter(e=>{let t=r.get(e.position??-1);return t?e.timeSeconds<=n&&t.timeSeconds>n:!1}).length}function Ee({queuedPositions:e,laneAssignments:t,laneCount:n,laneLengthMetres:r,decelerationZoneMetres:i,finisherSpacingMetres:a,finishLineBlockedCount:o}){let s=new Map(t.map(e=>[e.position,e])),l=c({laneLengthMetres:r,decelerationZoneMetres:i,finisherSpacingMetres:a}),u=j({laneLengthMetres:r,decelerationZoneMetres:i}),d=[];for(let t=1;t<=n;t+=1){let r=e.map(e=>s.get(e)).filter(e=>e!==void 0&&e.lane===t),i=new Map;for(let e of r)e.physicalBatch!==void 0&&i.set(e.physicalBatch,(i.get(e.physicalBatch)??0)+1);let o=[...i.entries()].map(([e,t])=>({label:e,count:t})).sort((e,t)=>m(e.label)-m(t.label));d.push({laneNumber:t,queuedCount:r.length,maxFinishers:l,occupiedMetres:r.length*a,maxMetres:u,batches:n>1?o:[]})}return{queueDepth:e.length,finishLineBlockedCount:o===void 0||o===0?void 0:o,lanes:d}}function V(e){return e.toFixed(1)}function H(e){return B(Math.max(0,e))}function U(e,t){if(e.length===0)return 0;let n=e.find(e=>e.queueDepth===t);if(n)return n.timeSeconds;let r=Math.max(...e.map(e=>e.queueDepth));return e.find(e=>e.queueDepth===r)?.timeSeconds??e[0].timeSeconds}function De(e,t){return e.arrivalTimeSeconds<=t&&e.tokenHandoverTimeSeconds>t}function Oe(e){return e===`overflow`?`Overflow`:String(e)}function ke(e,t){if(!(e===void 0||t<=1))return e===`unnamed`?`unnamed`:e}function Ae({publishedArrivalSeconds:e,effectiveArrivalSeconds:t,tokenHandoverSeconds:n,momentSeconds:r,finishLineBackupModelled:i}){return e>r?`not-yet-finished`:i&&t>r?`finish-line-blocked`:n>r?`queued`:`tokened`}function W(e){return e===`finish-line-blocked`?`At finish line`:e===`queued`?`In queue`:``}function G(e){let t=e.finishTokensSettings??n,r=e.decelerationZoneMetres??5,i=e.finisherSpacingMetres??.75,a=e.laneCount??1,o=e.laneLengthMetres??30,s=F(e.finishers),c=new Map(s.map(e=>[e.position??-1,e])),l=P({arrivals:s,finishTokensSettings:t,laneCount:a,laneLengthMetres:o,decelerationZoneMetres:r,finisherSpacingMetres:i}),u=new Map(l.effectiveArrivals.map(e=>[e.position??-1,e])),d=new Map(l.finisherSchedules.map(e=>[e.position??-1,e])),f=h({arrivals:l.effectiveArrivals,finisherSchedules:l.finisherSchedules,laneCount:a,laneLengthMetres:o,decelerationZoneMetres:r,finisherSpacingMetres:i}),p=new Map(f.map(e=>[e.position,e])),m=l.finisherSchedules.filter(t=>De(t,e.momentSeconds)).sort((e,t)=>e.arrivalTimeSeconds-t.arrivalTimeSeconds),g=new Map(m.map((e,t)=>[e.position??-1,t+1])),_=l.finishLineBackupModelled?Te({publishedArrivals:s,effectiveArrivals:l.effectiveArrivals,momentSeconds:e.momentSeconds}):void 0,v=Ee({queuedPositions:m.map(e=>e.position).filter(e=>e!==void 0),laneAssignments:f,laneCount:a,laneLengthMetres:o,decelerationZoneMetres:r,finisherSpacingMetres:i,finishLineBlockedCount:_}),y=[...e.finishers].sort((e,t)=>e.position-t.position).map(t=>je({finisher:t,momentSeconds:e.momentSeconds,laneCount:a,finishLineBackupModelled:l.finishLineBackupModelled,publishedByPosition:c,effectiveByPosition:u,scheduleByPosition:d,laneByPosition:p,queuePositionByPosition:g})),b=y;if(e.nameFilter){let t=e.nameFilter.toLowerCase();b=b.filter(e=>e.name.toLowerCase().includes(t))}return e.finishPositionFilter!==void 0&&(b=b.filter(t=>t.position===e.finishPositionFilter)),{selectedMomentSeconds:e.momentSeconds,queueDepth:m.length,totalCount:y.length,visibleCount:b.length,queueMomentSummary:v,finishers:b}}function je({finisher:e,momentSeconds:t,laneCount:n,finishLineBackupModelled:r,publishedByPosition:i,effectiveByPosition:a,scheduleByPosition:o,laneByPosition:s,queuePositionByPosition:c}){let l=i.get(e.position),u=a.get(e.position),d=o.get(e.position),f=e.time.trim().toLowerCase()===`unknown`||d?.estimated===!0;if(!l||!u||!d)throw Error(`Simulation schedule not found for position ${e.position}`);let p=Ae({publishedArrivalSeconds:l.timeSeconds,effectiveArrivalSeconds:u.timeSeconds,tokenHandoverSeconds:d.tokenHandoverTimeSeconds,momentSeconds:t,finishLineBackupModelled:r}),m=s.get(e.position);if(p===`not-yet-finished`)return Me(e,f);if(p===`finish-line-blocked`)return{position:e.position,name:e.name,publishedFinishTime:e.time,estimated:f,state:p,status:W(p),lane:``,queuePosition:``,timeWaiting:``,timeUntilToken:``,totalEstimatedQueueingTime:``,finishTokensVolunteer:``};let h=Oe(m?.lane??`overflow`),g=ke(m?.physicalBatch,n),_=H(d.tokenHandoverTimeSeconds-d.arrivalTimeSeconds);return p===`queued`?{position:e.position,name:e.name,publishedFinishTime:e.time,estimated:f,state:p,status:W(p),lane:h,physicalBatch:g,isBatchMarkerHolder:m?.isBatchMarkerHolder,queuePosition:String(c.get(e.position)??``),timeWaiting:H(t-d.arrivalTimeSeconds),timeUntilToken:H(d.tokenHandoverTimeSeconds-t),totalEstimatedQueueingTime:_,finishTokensVolunteer:``}:{position:e.position,name:e.name,publishedFinishTime:e.time,estimated:f,state:p,status:``,lane:h,physicalBatch:g,isBatchMarkerHolder:m?.isBatchMarkerHolder,queuePosition:``,timeWaiting:_,timeUntilToken:``,totalEstimatedQueueingTime:_,finishTokensVolunteer:d.finishTokensVolunteerNumber===void 0?``:we(d.finishTokensVolunteerNumber)}}function Me(e,t){return{position:e.position,name:e.name,publishedFinishTime:e.time,estimated:t,state:`not-yet-finished`,status:``,lane:``,queuePosition:``,timeWaiting:``,timeUntilToken:``,totalEstimatedQueueingTime:``,finishTokensVolunteer:``}}function K(e){return e.replace(/,\s*$/,``).trim()}function Ne(e){return e.filter(e=>K(e.role)===`Finish Tokens`).length}function Pe(e){return e.some(e=>K(e.role)===`Finish Token Support`)}function Fe(e,t=n){let r=Ne(e);return{...t,volunteerCount:r>0?r:t.volunteerCount,tokenSupplyFetchDelaySeconds:Pe(e)?0:t.tokenSupplyFetchDelaySeconds}}function Ie({persisted:e,volunteers:t}){let r=Fe(t,{tokensPerMinutePerVolunteer:e.tokensPerMinutePerVolunteer,volunteerCount:n.volunteerCount,tokenSupplyBatchSize:e.tokenSupplyBatchSize,tokenSupplyFetchDelaySeconds:e.tokenSupplyFetchDelaySeconds});return{tokensPerMinutePerVolunteer:e.tokensPerMinutePerVolunteer,tokenSupplyBatchSize:e.tokenSupplyBatchSize,volunteerCount:r.volunteerCount,tokenSupplyFetchDelaySeconds:r.tokenSupplyFetchDelaySeconds}}function Le(e){let t=(e.querySelector(`.Results-table-td--time .compact`)?.textContent)?.trim()??``;return t.length>0?t:`Unknown`}function Re(e){let t=e.querySelectorAll(`tr.Results-table-row[data-position]`),n=[];for(let e of t){let t=Number(e.getAttribute(`data-position`));Number.isFinite(t)&&n.push({position:t,name:e.getAttribute(`data-name`)??``,time:Le(e)})}return n}function ze(e){let t=e.querySelectorAll(`tr.Volunteers-table-row[data-role]`),n=[];for(let e of t){let t=e.getAttribute(`data-role`);t&&n.push({name:e.getAttribute(`data-name`)??``,role:K(t)})}return n}var Be={laneCount:1,laneLengthMetres:30};function Ve(e,{persisted:t,momentSeconds:n}){let r=e.querySelector(`table.Results-table.js-ResultsTable`);if(!r)return;let i=Re(e);if(i.length===0)return;let a=ze(e),o=Ie({persisted:t,volunteers:a}),s=I({finishers:i,finishTokensSettings:o,decelerationZoneMetres:t.decelerationZoneMetres,finisherSpacingMetres:t.finisherSpacingMetres,maximumLaneCount:t.maximumLaneCount,maximumLaneLengthMetres:t.maximumLaneLengthMetres}).recommendedFunnelLayout??Be,c=I({finishers:i,finishTokensSettings:o,decelerationZoneMetres:t.decelerationZoneMetres,finisherSpacingMetres:t.finisherSpacingMetres,maximumLaneCount:t.maximumLaneCount,maximumLaneLengthMetres:t.maximumLaneLengthMetres,laneCount:s.laneCount,laneLengthMetres:s.laneLengthMetres}),l=n??U(c.queueDepthOverTime,c.peakQueueDepth);return{table:r,finishers:i,volunteers:a,finishTokensSettings:o,layout:s,analysis:c,momentSeconds:l,finishFunnelMarkupByPosition:z(G({finishers:i,finishTokensSettings:o,momentSeconds:l,laneCount:s.laneCount,laneLengthMetres:s.laneLengthMetres,decelerationZoneMetres:t.decelerationZoneMetres,finisherSpacingMetres:t.finisherSpacingMetres}).finishers)}}var He=`Results-table-th--finishFunnel`,q=`Results-table-td--finishFunnel`;function Ue(e){let t=e.querySelector(`thead tr`);if(!t||t.querySelector(`.Results-table-th--finishFunnel`))return;let n=document.createElement(`th`);n.className=`Results-table-th ${He}`,n.textContent=`Finish funnel`,t.append(n)}function We(e,t){let n=e.querySelector(`.${q}`);n||(n=document.createElement(`td`),n.className=`Results-table-td ${q}`,e.append(n)),n.innerHTML=t}function Ge(e,t){Ue(e);for(let n of e.querySelectorAll(`tr.Results-table-row`)){let e=Number(n.getAttribute(`data-position`));We(n,Number.isFinite(e)?t.get(e)??R():R())}}function Ke(e){e.querySelector(`.${He}`)?.remove();for(let t of e.querySelectorAll(`.${q}`))t.remove()}function qe(e,t){let n=e.querySelector(`tbody.js-ResultsTbody`);if(!n)return()=>{};let r=new MutationObserver(()=>{t()});return r.observe(n,{childList:!0,subtree:!1}),()=>{r.disconnect()}}function Je(e,t){if(typeof ResizeObserver>`u`)return()=>{};let n=new ResizeObserver(()=>{t()});return n.observe(e),()=>n.disconnect()}function Ye({canvas:e,getRange:t,getMoment:n,getBatchMarkerMoments:r,onMomentChange:i}){let a=!1,o=n=>{i(re(n,e,t(),r())??O(n,e,t()))},s=e=>{a=!0,o(e.clientX)},c=e=>{a&&o(e.clientX)},l=()=>{a=!1},u=e=>{if(e.key===`PageUp`||e.key===`PageDown`){e.preventDefault();let t=e.key===`PageDown`?`next`:`previous`,a=te(n(),r(),t);a!==void 0&&i(a);return}if(e.key!==`ArrowLeft`&&e.key!==`ArrowRight`)return;e.preventDefault();let a=e.key===`ArrowLeft`?-1:1;i(E(n(),a,t()))};return e.addEventListener(`mousedown`,s),e.addEventListener(`mousemove`,c),window.addEventListener(`mouseup`,l),e.addEventListener(`mouseleave`,l),e.addEventListener(`keydown`,u),()=>{e.removeEventListener(`mousedown`,s),e.removeEventListener(`mousemove`,c),window.removeEventListener(`mouseup`,l),e.removeEventListener(`mouseleave`,l),e.removeEventListener(`keydown`,u)}}function Xe({laneCount:e,laneLengthMetres:t,maximumLaneCount:n,maximumLaneLengthMetres:r}){return{laneCount:Math.min(Math.max(1,e),Math.max(1,n)),laneLengthMetres:Math.min(Math.max(0,t),Math.max(0,r))}}function Ze(e,t){return e.laneCount===t.laneCount&&e.laneLengthMetres===t.laneLengthMetres}function Qe({persisted:e,finisherSpacingRaw:t}){return JSON.stringify({tokensPerMinutePerVolunteer:e.tokensPerMinutePerVolunteer,tokenSupplyBatchSize:e.tokenSupplyBatchSize,tokenSupplyFetchDelaySeconds:e.tokenSupplyFetchDelaySeconds,decelerationZoneMetres:e.decelerationZoneMetres,maximumLaneLengthMetres:e.maximumLaneLengthMetres,maximumLaneCount:e.maximumLaneCount,finisherSpacingRaw:t})}function $e(e){let{finishers:t,persisted:n,finishTokensSettings:i,layoutRaw:a,finisherSpacingRaw:o,previousSettingsStateKey:s}=e,c=Qe({persisted:n,finisherSpacingRaw:o}),l=c!==s,u=a;if(l){let e=I({finishers:t,finishTokensSettings:i,decelerationZoneMetres:n.decelerationZoneMetres,finisherSpacingMetres:M({rawValue:o,fallback:n.finisherSpacingMetres,laneLengthMetres:u.laneLengthMetres,decelerationZoneMetres:n.decelerationZoneMetres}),maximumLaneCount:n.maximumLaneCount,maximumLaneLengthMetres:n.maximumLaneLengthMetres,laneCount:u.laneCount,laneLengthMetres:u.laneLengthMetres});e.recommendedFunnelLayout!==void 0&&(u={laneCount:e.recommendedFunnelLayout.laneCount,laneLengthMetres:e.recommendedFunnelLayout.laneLengthMetres})}let d=Xe({...u,maximumLaneCount:n.maximumLaneCount,maximumLaneLengthMetres:n.maximumLaneLengthMetres}),f=oe({rawValue:o,laneLengthMetres:d.laneLengthMetres,decelerationZoneMetres:n.decelerationZoneMetres,fallback:r}),p=l?f.metres:M({rawValue:o,fallback:n.finisherSpacingMetres,laneLengthMetres:d.laneLengthMetres,decelerationZoneMetres:n.decelerationZoneMetres});return{analysis:I({finishers:t,finishTokensSettings:i,decelerationZoneMetres:n.decelerationZoneMetres,finisherSpacingMetres:p,maximumLaneCount:n.maximumLaneCount,maximumLaneLengthMetres:n.maximumLaneLengthMetres,laneCount:d.laneCount,laneLengthMetres:d.laneLengthMetres}),layout:d,settingsStateKey:c,layoutResynced:l,finisherSpacingMetres:p,syncedFinisherSpacing:{value:f.value,max:f.max}}}var J={tokensPerMinute:`finish-funnel-tokens-per-minute`,volunteerCount:`finish-funnel-volunteer-count`,tokenSupplyBatchSize:`finish-funnel-token-supply-batch-size`,tokenSupplyFetchDelay:`finish-funnel-token-supply-fetch-delay`,maximumLaneLength:`finish-funnel-maximum-lane-length`,maximumLaneCount:`finish-funnel-maximum-lane-count`,decelerationZone:`finish-funnel-deceleration-zone`,finisherSpacing:`finish-funnel-finisher-spacing`,cordonStakeSpacing:`finish-funnel-cordon-stake-spacing`,layoutLaneCount:`finish-funnel-layout-lane-count`,layoutLaneLength:`finish-funnel-layout-lane-length`,resetToModelRecommendation:`finish-funnel-reset-to-model-recommendation`};function et({persisted:e,volunteerCount:t,fetchDelayOverridden:n}){let r=n?`readonly aria-readonly="true"`:``;return`<fieldset class="finish-funnel-fieldset">
      <legend>Finish Tokens</legend>
      <div class="finish-funnel-field">
        <label for="${J.tokensPerMinute}">Tokens per minute (active volunteer)</label>
        <input id="${J.tokensPerMinute}" type="number" min="1" step="1" value="${e.tokensPerMinutePerVolunteer}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${J.volunteerCount}">Finish Tokens volunteers in rotation</label>
        <input id="${J.volunteerCount}" type="number" min="1" step="1" value="${t}" readonly aria-readonly="true" />
      </div>
      <div class="finish-funnel-field">
        <label for="${J.tokenSupplyBatchSize}">Token supply batch size</label>
        <input id="${J.tokenSupplyBatchSize}" type="number" min="1" step="1" value="${e.tokenSupplyBatchSize}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${J.tokenSupplyFetchDelay}">Token supply fetch delay (s)</label>
        <input id="${J.tokenSupplyFetchDelay}" type="number" min="0" step="1" value="${n?0:e.tokenSupplyFetchDelaySeconds}" ${r} />
      </div>
    </fieldset>`}function tt(e){return`<fieldset class="finish-funnel-fieldset">
      <legend>Site constraints</legend>
      <div class="finish-funnel-field">
        <label for="${J.maximumLaneLength}">Maximum lane length (m)</label>
        <input id="${J.maximumLaneLength}" type="number" min="0" step="1" value="${e.maximumLaneLengthMetres}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${J.maximumLaneCount}">Maximum lane count</label>
        <input id="${J.maximumLaneCount}" type="number" min="1" step="1" value="${e.maximumLaneCount}" />
      </div>
    </fieldset>`}function nt(e){return`<fieldset class="finish-funnel-fieldset">
      <legend>Layout assumptions</legend>
      <div class="finish-funnel-field">
        <label for="${J.decelerationZone}">Deceleration zone (m)</label>
        <input id="${J.decelerationZone}" type="number" min="0" step="0.5" value="${e.decelerationZoneMetres}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${J.finisherSpacing}">Finisher spacing (m)</label>
        <input id="${J.finisherSpacing}" type="number" min="0.25" step="0.05" value="${e.finisherSpacingMetres}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${J.cordonStakeSpacing}">Cordon stake spacing (m)</label>
        <input id="${J.cordonStakeSpacing}" type="number" min="1" step="1" value="${e.cordonStakeSpacingMetres}" />
      </div>
    </fieldset>`}function rt(e){return`<fieldset class="finish-funnel-fieldset">
      <legend>Layout</legend>
      <div class="finish-funnel-field">
        <label for="${J.layoutLaneLength}">Lane length (m)</label>
        <input id="${J.layoutLaneLength}" type="number" min="0" step="1" value="${e.laneLengthMetres}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${J.layoutLaneCount}">Lane count</label>
        <input id="${J.layoutLaneCount}" type="number" min="1" step="1" value="${e.laneCount}" />
      </div>
      <div class="finish-funnel-field">
        <button type="button" id="${J.resetToModelRecommendation}" hidden>Reset to model recommendation</button>
      </div>
    </fieldset>`}function it({persisted:e,layout:t,volunteerCount:n,fetchDelayOverridden:r}){return`<section class="finish-funnel-panel-section" id="finish-funnel-settings" aria-labelledby="finish-funnel-settings-heading">
  <h3 id="finish-funnel-settings-heading">Settings</h3>
  <div class="finish-funnel-settings-row">
    ${et({persisted:e,volunteerCount:n,fetchDelayOverridden:r})}
    ${tt(e)}
  </div>
  <div class="finish-funnel-settings-row">
    ${nt(e)}
    ${rt(t)}
  </div>
</section>`}function at({persisted:e,layout:t,volunteerCount:n,fetchDelayOverridden:r}){return`<h2 class="finish-funnel-panel-heading">Finish Funnel</h2>
${it({persisted:e,layout:t,volunteerCount:n,fetchDelayOverridden:r})}
<div id="finish-funnel-callout" role="status" aria-live="polite" hidden></div>
<section class="metrics" id="finish-funnel-metrics" aria-live="polite" aria-atomic="true"></section>
<section class="finish-funnel-panel-section" id="finish-funnel-on-the-day" aria-live="polite">
  <h3>On the day</h3>
  <div id="finish-funnel-layout-setup-mount"></div>
</section>
<section class="finish-funnel-panel-section" id="finish-funnel-chart-section">
  <h3>Queue depth over finish time</h3>
  <p id="finish-funnel-chart-selected-moment" class="chart-selected-moment" aria-live="polite"></p>
  <div class="chart-wrap" id="finish-funnel-chart-wrap">
    <canvas
      id="finish-funnel-queue-chart"
      tabindex="0"
      role="img"
      aria-describedby="finish-funnel-chart-legend"
      aria-label="Queue depth over finish time. Click or drag to choose a moment; use arrow keys when focused; use Page Up and Page Down to jump between batch marker moments."
    ></canvas>
  </div>
  <div id="finish-funnel-chart-legend-mount" class="chart-legend-mount"></div>
</section>
<section class="finish-funnel-panel-section" id="finish-funnel-queue-moment-section" aria-live="polite">
  <h3 id="finish-funnel-queue-moment-heading">Queue at selected moment</h3>
  <div id="finish-funnel-queue-summary-mount"></div>
</section>`}var ot=`finish-funnel-panel-styles`,st=`
#finish-funnel-panel {
  --ff-bg: #ffffff;
  --ff-surface: #f6f4f8;
  --ff-text: #2b223d;
  --ff-muted: #5c5470;
  --ff-accent: #ffa300;
  --ff-ok: #2d8a6e;
  --ff-warn: #c0392b;
  --ff-border: rgba(43, 34, 61, 0.14);
  margin-bottom: 1rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--ff-border);
  border-radius: 8px;
  background: var(--ff-bg);
  color: var(--ff-text);
  line-height: 1.5;
  font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
}

#finish-funnel-panel h2,
#finish-funnel-panel h3 {
  color: var(--ff-accent);
  margin: 0 0 0.75rem;
}

#finish-funnel-panel .finish-funnel-panel-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--ff-border);
}

#finish-funnel-panel .metrics {
  display: grid;
  gap: 0.75rem;
}

#finish-funnel-panel .metric {
  padding: 0.75rem 1rem;
  border-radius: 6px;
  background: var(--ff-surface);
}

#finish-funnel-panel .metric span {
  display: block;
  font-size: 0.9rem;
  color: var(--ff-muted);
}

#finish-funnel-panel .metric strong {
  display: block;
  font-size: 1.25rem;
  color: var(--ff-accent);
}

#finish-funnel-panel .metric.adequacy.ok strong {
  color: var(--ff-ok);
}

#finish-funnel-panel .metric.adequacy.bad strong {
  color: var(--ff-warn);
}

#finish-funnel-panel .metric.model-recommendation strong {
  font-size: 1rem;
  color: var(--ff-text);
}

#finish-funnel-panel .metric.metric-inline {
  font-size: 1rem;
  color: var(--ff-text);
}

#finish-funnel-panel .callout {
  border-left: 4px solid var(--ff-ok);
  padding: 0.75rem 1rem;
  background: rgba(45, 138, 110, 0.1);
  margin: 0 0 1rem;
}

#finish-funnel-panel .callout.warn {
  border-left-color: var(--ff-warn);
  background: rgba(192, 57, 43, 0.08);
}

#finish-funnel-panel .layout-setup-stakes {
  margin: 0 0 0.25rem;
}

#finish-funnel-panel .layout-setup-stakes strong {
  font-size: 1.25rem;
  color: var(--ff-accent);
}

#finish-funnel-panel .layout-setup-context {
  margin: 0 0 0.75rem;
  color: var(--ff-muted);
}

#finish-funnel-panel .layout-setup-batch-cards {
  margin: 0;
}

#finish-funnel-panel .chart-wrap {
  position: relative;
  height: 280px;
}

#finish-funnel-panel #finish-funnel-queue-chart {
  width: 100%;
  height: 100%;
  cursor: crosshair;
}

#finish-funnel-panel .chart-selected-moment {
  margin: 0 0 0.75rem;
  color: var(--ff-muted);
  font-size: 0.95rem;
}

#finish-funnel-panel .chart-legend-mount {
  margin-top: 0.75rem;
}

#finish-funnel-panel .chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--ff-muted);
  font-size: 0.9rem;
}

#finish-funnel-panel .chart-legend li {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

#finish-funnel-panel .chart-legend-swatch {
  display: inline-block;
  flex-shrink: 0;
}

#finish-funnel-panel .chart-legend-swatch--queue-depth {
  width: 1.5rem;
  height: 0;
  border-top: 2px solid var(--ff-accent);
}

#finish-funnel-panel .chart-legend-swatch--peak-capacity {
  width: 1.5rem;
  height: 0;
  border-top: 2px dashed var(--ff-warn);
}

#finish-funnel-panel .chart-legend-swatch--layout-capacity {
  width: 1.5rem;
  height: 0;
  border-top: 2px dashed var(--ff-ok);
}

#finish-funnel-panel .chart-legend-swatch--model-recommendation-capacity {
  width: 1.5rem;
  height: 0;
  border-top: 2px dashed #7c5cbf;
}

#finish-funnel-panel .chart-legend-swatch--batch-marker-moment {
  width: 0;
  height: 1rem;
  border-left: 2px solid var(--ff-accent);
}

#finish-funnel-panel .queue-moment-summary {
  display: grid;
  gap: 0.5rem 1rem;
  margin: 0;
}

@media (min-width: 640px) {
  #finish-funnel-panel .queue-moment-summary {
    grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  }
}

#finish-funnel-panel .queue-moment-summary dt {
  font-weight: 600;
  color: var(--ff-text);
}

#finish-funnel-panel .queue-moment-summary dd {
  margin: 0.15rem 0 0;
  color: var(--ff-muted);
}

#finish-funnel-panel .queue-finish-line-blocked {
  margin: 0.75rem 0 0;
  color: var(--ff-warn);
}

#finish-funnel-panel .finish-funnel-settings-row {
  display: grid;
  gap: 1rem;
}

#finish-funnel-panel .finish-funnel-settings-row + .finish-funnel-settings-row {
  margin-top: 1rem;
}

@media (min-width: 720px) {
  #finish-funnel-panel .finish-funnel-settings-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

#finish-funnel-panel .finish-funnel-fieldset {
  margin: 0;
  padding: 0.75rem 1rem;
  border: 1px solid var(--ff-border);
  border-radius: 6px;
  background: var(--ff-surface);
  min-width: 0;
}

#finish-funnel-panel .finish-funnel-fieldset legend {
  padding: 0 0.35rem;
  color: var(--ff-accent);
  font-weight: 600;
}

#finish-funnel-panel .finish-funnel-field {
  margin: 0.5rem 0 0;
}

#finish-funnel-panel .finish-funnel-field label {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.9rem;
  color: var(--ff-muted);
}

#finish-funnel-panel .finish-funnel-field input[type="number"] {
  width: 100%;
  padding: 0.35rem 0.5rem;
  border: 1px solid var(--ff-border);
  border-radius: 4px;
  background: var(--ff-bg);
  color: var(--ff-text);
  font: inherit;
}

#finish-funnel-panel .finish-funnel-field input[type="number"]:focus-visible,
#finish-funnel-panel .finish-funnel-field button:focus-visible,
#finish-funnel-panel #finish-funnel-queue-chart:focus-visible {
  outline: 2px solid var(--ff-accent);
  outline-offset: 2px;
}

#finish-funnel-panel .finish-funnel-field input[readonly] {
  background: rgba(43, 34, 61, 0.06);
  color: var(--ff-muted);
}

#finish-funnel-panel .finish-funnel-field button {
  margin-top: 0.25rem;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--ff-border);
  border-radius: 4px;
  background: var(--ff-bg);
  color: var(--ff-text);
  font: inherit;
  cursor: pointer;
}

#finish-funnel-panel .finish-funnel-field button:hover {
  border-color: var(--ff-accent);
}
`;function ct(e){if(e.getElementById(`finish-funnel-panel-styles`))return;let t=e.createElement(`style`);t.id=ot,t.textContent=st,e.head.append(t)}function lt(e,t){return Math.ceil(e/t)+1}function ut(e){return e+1}function dt({laneCount:e,laneLengthMetres:t,cordonStakeSpacingMetres:n}){return ut(e)*lt(t,n)}function ft(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function pt(e){return e===1?`Batch marker cards needed: 1`:`Batch marker cards needed: ${e}`}function mt({laneCount:e,laneLengthMetres:t,cordonStakeSpacingMetres:n,batchMarkerCardsNeeded:r}){let i=ut(e),a=dt({laneCount:e,laneLengthMetres:t,cordonStakeSpacingMetres:n}),o=`${e} ${e===1?`lane`:`lanes`} × ${t} m, ${i} ${i===1?`cordon line`:`cordon lines`}, stakes every ${n} m (both ends staked)`,s=r===void 0?``:`<p class="layout-setup-batch-cards"><strong>${ft(pt(r))}</strong></p>`;return`<p class="layout-setup-stakes"><strong>Cordon stakes needed: ${a}</strong></p>
<p class="layout-setup-context">${ft(o)}</p>${s}`}function ht(e){return`Queue time: ${B(e.maxSeconds)} max · ${B(e.meanSeconds)} mean · ${B(e.medianSeconds)} median`}function gt(e){return`Peak queue capacity: ${e} finishers`}function _t(e){return e.sufficient?`Sufficient (${e.headroomFinishers} finisher headroom)`:`Short by ${e.shortfallFinishers} finishers`}function vt(e,t,n){return`${e} lanes × ${t} m · ${_t(n)}`}function yt({peakQueueDepth:e,eventQueueTimeSummary:t,layout:n,modelRecommendation:r,layoutMatchesModelRecommendation:i,finishLineBackupDelays:a,tokenSupplyGaps:o}){let s=a===void 0?``:`
    <div class="metric">
      <span>Finish-line backup delay</span>
      <strong>${B(a.maxDelaySeconds)}</strong>
      max · ${B(a.averageDelaySeconds)} avg
      (${a.delayedFinisherCount} finishers)
    </div>`,c=o===void 0?``:`
    <div class="metric">
      <span>Token supply gaps</span>
      <strong>${B(o.totalPauseSeconds)}</strong>
      total · ${o.gapCount} gaps
    </div>`,l=i?``:`
    <div class="metric model-recommendation">
      <span>Model recommendation</span>
      <strong>${vt(r.laneCount,r.laneLengthMetres,r)}</strong>
    </div>`;return`
    <div class="metric metric-inline">${gt(e)}</div>
    <div class="metric metric-inline">${ht(t)}</div>
    <div class="metric adequacy ${n.sufficient?`ok`:`bad`}">
      <span>Layout</span>
      <strong>${vt(n.laneCount,n.laneLengthMetres,n)}</strong>
    </div>${l}${s}${c}
  `}var bt={"queue-depth":`Solid orange line`,"peak-capacity":`Red dashed horizontal line`,"layout-capacity":`Green dashed horizontal line`,"model-recommendation-capacity":`Purple dashed horizontal line`,"batch-marker-moment":`Orange vertical line`};function xt({layoutQueueCapacity:e,modelRecommendationQueueCapacity:t,batchMarkerMomentCount:n}){let r=[{label:`Queue depth`,swatch:`queue-depth`},{label:`Peak queue capacity`,swatch:`peak-capacity`}];return e!==void 0&&r.push({label:`Layout capacity`,swatch:`layout-capacity`}),t!==void 0&&r.push({label:`Model recommendation capacity`,swatch:`model-recommendation-capacity`}),n>0&&r.push({label:`Batch marker moment`,swatch:`batch-marker-moment`}),r}function St(e,{legendId:t=`queue-chart-legend`}={}){return e.length===0?``:`<ul id="${t}" class="chart-legend" aria-label="Chart legend">${e.map(e=>{let t=bt[e.swatch];return`
    <li>
      <span class="chart-legend-swatch chart-legend-swatch--${e.swatch}" role="img" aria-label="${t}"></span>
      <span>${e.label}</span>
    </li>`}).join(``)}
  </ul>`}function Ct(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function wt(e){return e===`unnamed`?`unnamed`:e}function Tt(e){return e.length===0?``:`<span class="queue-lane-batches">${Ct(e.map(({label:e,count:t})=>`${wt(e)} ${t}`).join(`, `))}</span>`}function Et(e){return`<dl class="queue-moment-summary">${e.lanes.map(e=>{let t=`${e.queuedCount} / ${e.maxFinishers} finishers · ${V(e.occupiedMetres)} / ${V(e.maxMetres)} m`,n=Tt(e.batches);return`<div>
      <dt>Lane ${e.laneNumber}</dt>
      <dd>${Ct(t)}${n?` ${n}`:``}</dd>
    </div>`}).join(``)}</dl>${e.finishLineBlockedCount===void 0?``:`<p class="queue-finish-line-blocked">At finish line (not yet in funnel): ${e.finishLineBlockedCount} finishers</p>`}`}function Dt(e){return`Queue at selected moment (${e})`}function Ot(e,t,n,r,i){e.strokeStyle=i,e.setLineDash([6,6]),e.beginPath(),e.moveTo(n.left,r),e.lineTo(t-n.right,r),e.stroke(),e.setLineDash([])}function kt(e,t,n){let r=e.getContext(`2d`);if(!r||t.length===0)return;let i=e.clientWidth,a=e.clientHeight;e.width=i,e.height=a;let o=S,s=a-o.top-o.bottom,c=C(t),l=c.minTimeSeconds,u=c.maxTimeSeconds,d=Math.max(n.peakQueueDepth,n.layoutQueueCapacity??0,n.modelRecommendationQueueCapacity??0,1),f=e=>D(e,i,c,o),p=e=>o.top+s-e/d*s;r.fillStyle=`#1f182e`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(255, 255, 255, 0.12)`,r.lineWidth=1;for(let e=0;e<=4;e+=1){let t=d*e/4,n=p(t);r.beginPath(),r.moveTo(o.left,n),r.lineTo(i-o.right,n),r.stroke(),r.fillStyle=`#b8b8c8`,r.font=`12px sans-serif`,r.textAlign=`right`,r.fillText(String(Math.round(t)),o.left-8,n+4)}r.strokeStyle=`#ffa300`,r.lineWidth=2,r.beginPath();for(let[e,n]of t.entries()){let t=f(n.timeSeconds),i=p(n.queueDepth);e===0?r.moveTo(t,i):r.lineTo(t,i)}r.stroke(),n.layoutQueueCapacity!==void 0&&Ot(r,i,o,p(n.layoutQueueCapacity),`#53ba9d`),n.modelRecommendationQueueCapacity!==void 0&&Ot(r,i,o,p(n.modelRecommendationQueueCapacity),`#a78bfa`);let m=p(n.peakQueueDepth);if(r.strokeStyle=`#ff6b6b`,r.setLineDash([4,4]),r.beginPath(),r.moveTo(o.left,m),r.lineTo(i-o.right,m),r.stroke(),r.setLineDash([]),n.batchMarkerMoments!==void 0)for(let e of n.batchMarkerMoments){let t=f(e.momentSeconds);r.strokeStyle=`#ffa300`,r.lineWidth=1,r.beginPath(),r.moveTo(t,o.top),r.lineTo(t,a-o.bottom),r.stroke(),r.fillStyle=`#ffa300`,r.font=`12px sans-serif`,r.textAlign=`center`,r.fillText(e.letter,t,o.top-4)}if(n.selectedMomentSeconds!==void 0){let e=f(n.selectedMomentSeconds),t=B(n.selectedMomentSeconds);r.strokeStyle=`#e8e8e8`,r.lineWidth=2,r.setLineDash([]),r.beginPath(),r.moveTo(e,o.top),r.lineTo(e,a-o.bottom),r.stroke(),r.fillStyle=`#e8e8e8`,r.font=`12px sans-serif`,r.textAlign=`center`,r.fillText(t,e,o.top-4)}r.fillStyle=`#b8b8c8`,r.font=`12px sans-serif`,r.textAlign=`center`,r.fillText(B(l),o.left,a-10),r.fillText(B(u),i-o.right,a-10),r.fillText(`Finish time`,i/2,a-10)}function At({funnelNotRequired:e,combinedLaneCapacity:t,peakQueueDepth:n,finishLineBackupModelled:r=!1}){return e?{hidden:!1,className:`callout`,text:`A roped-off funnel may not be needed for this event.`}:!r&&t<n?{hidden:!1,className:`callout warn`,text:`The queue would back over the finish line at peak. Finish-line backup is not yet modelled.`}:{hidden:!0}}function jt(e,t){let{analysis:n,persisted:r,finishTokensSettings:i,layout:a,finishers:o,momentSeconds:s}=t,c=C(n.queueDepthOverTime),l=w(s,c),u=n.recommendedFunnelLayout??{laneCount:a.laneCount,laneLengthMetres:a.laneLengthMetres,sufficient:!0,combinedLaneCapacity:0,headroomFinishers:0,shortfallFinishers:0},d=n.proposedMultiLaneLayout??{sufficient:!0,combinedLaneCapacity:0,headroomFinishers:0,shortfallFinishers:0,minimumLanesRequired:0},f=Ze(a,u),p=At({funnelNotRequired:n.funnelNotRequired,combinedLaneCapacity:d.combinedLaneCapacity,peakQueueDepth:n.peakQueueDepth,finishLineBackupModelled:n.finishLineBackupModelled}),m=e.querySelector(`#finish-funnel-callout`);m&&(p.hidden?m.hidden=!0:(m.hidden=!1,m.className=p.className,m.textContent=p.text));let h=e.querySelector(`#finish-funnel-metrics`);h&&(h.innerHTML=yt({peakQueueDepth:n.peakQueueDepth,eventQueueTimeSummary:n.eventQueueTimeSummary,layout:{laneCount:a.laneCount,laneLengthMetres:a.laneLengthMetres,sufficient:d.sufficient,combinedLaneCapacity:d.combinedLaneCapacity,headroomFinishers:d.headroomFinishers,shortfallFinishers:d.shortfallFinishers},modelRecommendation:u,layoutMatchesModelRecommendation:f,finishLineBackupDelays:n.finishLineBackupDelays,tokenSupplyGaps:n.tokenSupplyGaps}));let g=a.laneCount>1?n.batchMarkerMoments.length:void 0,_=e.querySelector(`#finish-funnel-layout-setup-mount`);_&&(_.innerHTML=mt({laneCount:a.laneCount,laneLengthMetres:a.laneLengthMetres,cordonStakeSpacingMetres:r.cordonStakeSpacingMetres,batchMarkerCardsNeeded:g}));let v=e.querySelector(`#finish-funnel-chart-selected-moment`);v&&(v.textContent=`Selected moment: ${B(l)}`);let y=f?void 0:u.combinedLaneCapacity,b=e.querySelector(`#finish-funnel-queue-chart`);b&&kt(b,n.queueDepthOverTime,{peakQueueDepth:n.peakQueueDepth,layoutQueueCapacity:d.combinedLaneCapacity,modelRecommendationQueueCapacity:y,selectedMomentSeconds:l,batchMarkerMoments:n.batchMarkerMoments});let x=e.querySelector(`#finish-funnel-chart-legend-mount`);x&&(x.innerHTML=St(xt({layoutQueueCapacity:d.combinedLaneCapacity,modelRecommendationQueueCapacity:y,batchMarkerMomentCount:n.batchMarkerMoments.length}),{legendId:`finish-funnel-chart-legend`}));let S=G({finishers:o,finishTokensSettings:i,momentSeconds:l,laneCount:a.laneCount,laneLengthMetres:a.laneLengthMetres,decelerationZoneMetres:r.decelerationZoneMetres,finisherSpacingMetres:r.finisherSpacingMetres}),T=e.querySelector(`#finish-funnel-queue-moment-heading`);T&&(T.textContent=Dt(S.queueDepth));let E=e.querySelector(`#finish-funnel-queue-summary-mount`);return E&&(E.innerHTML=Et(S.queueMomentSummary)),{chartTimeRange:c,momentSeconds:l,finishFunnelMarkupByPosition:z(S.finishers)}}function Y(e,t){let n=Number(e.value);return Number.isFinite(n)?n:t}function X(e,t){let n=e.querySelector(`#${t}`);if(!n)throw Error(`Userscript panel input not found: ${t}`);return n}function Mt(e){return{persisted:{tokensPerMinutePerVolunteer:Y(X(e,J.tokensPerMinute),n.tokensPerMinutePerVolunteer),tokenSupplyBatchSize:Y(X(e,J.tokenSupplyBatchSize),n.tokenSupplyBatchSize),tokenSupplyFetchDelaySeconds:Y(X(e,J.tokenSupplyFetchDelay),n.tokenSupplyFetchDelaySeconds),maximumLaneLengthMetres:Y(X(e,J.maximumLaneLength),30),maximumLaneCount:Y(X(e,J.maximumLaneCount),1),decelerationZoneMetres:Y(X(e,J.decelerationZone),5),finisherSpacingMetres:Y(X(e,J.finisherSpacing),r),cordonStakeSpacingMetres:Math.max(1,Y(X(e,J.cordonStakeSpacing),5))},layoutRaw:{laneCount:Y(X(e,J.layoutLaneCount),1),laneLengthMetres:Y(X(e,J.layoutLaneLength),30)},finisherSpacingRaw:X(e,J.finisherSpacing).value}}function Nt(e,t){X(e,J.layoutLaneCount).value=String(t.laneCount),X(e,J.layoutLaneLength).value=String(t.laneLengthMetres)}function Pt(e,t){let n=X(e,J.finisherSpacing);n.max=t.max,n.value=t.value}function Ft(e,t){let n=e.querySelector(`#${J.resetToModelRecommendation}`);n&&(n.hidden=!t)}function It(e,t){X(e,J.finisherSpacing).max=t}function Lt(e,t){X(e,J.volunteerCount).value=String(t)}function Rt(e,{seconds:t,overridden:n}){let r=X(e,J.tokenSupplyFetchDelay);r.value=String(t),r.readOnly=n,n?r.setAttribute(`aria-readonly`,`true`):r.removeAttribute(`aria-readonly`)}var Z=`finish-funnel-panel`;function Q(e,t){return Ie({persisted:e,volunteers:t})}function zt({analysis:e,persisted:t,finishTokensSettings:n,layout:r,finishers:i,momentSeconds:a}){return{analysis:e,persisted:t,finishTokensSettings:n,layout:r,finishers:i,momentSeconds:a}}function Bt(e){let{document:t,table:n,finishers:r,volunteers:i,storage:a,storageKey:s}=e;ct(t);let c=Pe(i),l=Q(e.persisted,i),u=t.querySelector(`#${Z}`);u||(u=t.createElement(`section`),u.id=Z,u.className=`finish-funnel-panel`,u.innerHTML=at({persisted:e.persisted,layout:e.layout,volunteerCount:l.volunteerCount,fetchDelayOverridden:c}),n.parentElement?.insertAdjacentElement(`beforebegin`,u));let d={minTimeSeconds:0,maxTimeSeconds:0},f=e.momentSeconds??0,p=new Map,m=!1,h=``,g,_=e.layout,v=e.persisted,y=l,b=[],x=()=>{if(!m){m=!0;try{Ge(n,p)}finally{m=!1}}},S=e=>{a&&s&&o(a,s,e)},C=({resetMoment:e=!1,forceSyncFinisherSpacing:t=!1,preserveLayoutAssumptions:n=!1}={})=>{let a=Mt(u);v=a.persisted,y=Q(v,i),Lt(u,y.volunteerCount),Rt(u,{seconds:y.tokenSupplyFetchDelaySeconds,overridden:c});let o=$e({finishers:r,persisted:v,finishTokensSettings:y,layoutRaw:a.layoutRaw,finisherSpacingRaw:a.finisherSpacingRaw,previousSettingsStateKey:h});h=o.settingsStateKey,g=o.analysis,_=o.layout,Nt(u,_);let s=u.querySelector(`#${J.finisherSpacing}`);s&&(It(u,o.syncedFinisherSpacing.max),n||(t||o.layoutResynced||se(s.value,o.syncedFinisherSpacing))&&(Pt(u,o.syncedFinisherSpacing),v={...v,finisherSpacingMetres:o.finisherSpacingMetres}));let l=g.recommendedFunnelLayout??{laneCount:_.laneCount,laneLengthMetres:_.laneLengthMetres,sufficient:!0,combinedLaneCapacity:0,headroomFinishers:0,shortfallFinishers:0};Ft(u,!Ze(_,l)),(e||o.layoutResynced)&&(f=U(g.queueDepthOverTime,g.peakQueueDepth));let m=jt(u,zt({analysis:g,persisted:v,finishTokensSettings:y,layout:_,finishers:r,momentSeconds:f}));d=m.chartTimeRange,f=m.momentSeconds,p=m.finishFunnelMarkupByPosition,S(v),x()};C({resetMoment:e.momentSeconds===void 0});let w=u.querySelector(`#finish-funnel-queue-chart`),T=u.querySelector(`#finish-funnel-chart-wrap`);b.push(w?Ye({canvas:w,getRange:()=>d,getMoment:()=>f,getBatchMarkerMoments:()=>g?.batchMarkerMoments??[],onMomentChange:e=>{f=e,C()}}):()=>{}),b.push(T instanceof HTMLElement?Je(T,()=>{C()}):()=>{}),b.push(qe(n,()=>{x()}));let E=[J.tokensPerMinute,J.tokenSupplyBatchSize,J.tokenSupplyFetchDelay,J.decelerationZone,J.finisherSpacing,J.maximumLaneLength,J.maximumLaneCount];for(let e of E){let t=u.querySelector(`#${e}`);if(!t||t.readOnly)continue;let n=()=>C({resetMoment:!0});t.addEventListener(`input`,n),b.push(()=>t.removeEventListener(`input`,n))}let D=u.querySelector(`#${J.cordonStakeSpacing}`);if(D){let e=()=>C();D.addEventListener(`input`,e),b.push(()=>D.removeEventListener(`input`,e))}let O=u.querySelector(`#${J.finisherSpacing}`);if(O){let e=()=>C({forceSyncFinisherSpacing:!0});O.addEventListener(`blur`,e),b.push(()=>O.removeEventListener(`blur`,e))}for(let e of[J.layoutLaneCount,J.layoutLaneLength]){let t=u.querySelector(`#${e}`);if(!t)continue;let n=()=>C({preserveLayoutAssumptions:!0});t.addEventListener(`input`,n),b.push(()=>t.removeEventListener(`input`,n))}let k=u.querySelector(`#${J.resetToModelRecommendation}`);if(k){let e=()=>{let e=Mt(u),t=Q(e.persisted,i),n=I({finishers:r,finishTokensSettings:t,decelerationZoneMetres:e.persisted.decelerationZoneMetres,finisherSpacingMetres:e.persisted.finisherSpacingMetres,maximumLaneCount:e.persisted.maximumLaneCount,maximumLaneLengthMetres:e.persisted.maximumLaneLengthMetres,laneCount:e.layoutRaw.laneCount,laneLengthMetres:e.layoutRaw.laneLengthMetres});n.recommendedFunnelLayout!==void 0&&Nt(u,{laneCount:n.recommendedFunnelLayout.laneCount,laneLengthMetres:n.recommendedFunnelLayout.laneLengthMetres}),C()};k.addEventListener(`click`,e),b.push(()=>k.removeEventListener(`click`,e))}return{momentSeconds:f,setMomentSeconds:e=>{f=e,C()},disconnect:()=>{for(let e of b)e()}}}function Vt(e){return e.querySelector(`table.Results-table.js-ResultsTable`)!==null}function Ht(e){try{let t=new URL(e);return/parkrun/i.test(t.hostname)&&/\/results\/[^/]+\/?$/i.test(t.pathname)}catch{return!1}}function Ut(e,t){return Ht(e)&&Vt(t)}var Wt=`finish-funnel-analyse-button`,Gt=`Hide Finish Funnel`,$=`Analyse finish funnel`;function Kt(e,{onActivate:t,onDeactivate:n,isActive:r=!1,pageUrl:i=e.location.href}){if(!Ut(i,e))return;let a=e.querySelector(`table.Results-table.js-ResultsTable`);if(!a)return;let o=e.querySelector(`#${Wt}`);return o||(o=e.createElement(`button`),o.id=Wt,o.type=`button`,o.className=`finish-funnel-analyse-button`,a.parentElement?.insertAdjacentElement(`beforebegin`,o)),o.textContent=r?Gt:$,o.onclick=()=>{o?.textContent===`Hide Finish Funnel`?n():t()},o}function qt(e,{persisted:t,momentSeconds:n,storage:r,storageKey:i}){let a=Ve(e,{persisted:t,momentSeconds:n});if(!a)return;let{table:o,finishers:s,volunteers:c,layout:l,analysis:u,momentSeconds:d}=a,f=Bt({document:e,table:o,finishers:s,volunteers:c,persisted:t,layout:l,storage:r,storageKey:i,momentSeconds:d}),p=e.querySelector(`#finish-funnel-analyse-button`);return p&&(p.textContent=Gt),{finishers:s,volunteers:c,analysis:u,momentSeconds:f.momentSeconds,disconnect:()=>{f.disconnect()}}}function Jt(n,{pageUrl:r,storage:o,momentSeconds:s}){let c=e(r),l=c?t(c):void 0;return qt(n,{persisted:l?a(o,l):{...i},momentSeconds:s,storage:o,storageKey:l})}function Yt(e){let t=e.querySelector(`table.Results-table.js-ResultsTable`);t&&Ke(t),e.querySelector(`#${Z}`)?.remove();let n=e.querySelector(`#finish-funnel-analyse-button`);n&&(n.textContent=$)}function Xt(e,{pageUrl:t=e.location.href,storage:n=window.localStorage}={}){let r;Kt(e,{pageUrl:t,isActive:!1,onActivate:()=>{r=Jt(e,{pageUrl:t,storage:n})},onDeactivate:()=>{r?.disconnect(),Yt(e),r=void 0}})}Xt(document)})();