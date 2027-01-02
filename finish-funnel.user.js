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

(function(){function e(e){try{let t=new URL(e).pathname.match(/^\/([^/]+)\/results\//);return t?`/${t[1]}/`:void 0}catch{}}function t(e){return`finish-funnel:settings:${e}`}var n={tokensPerMinutePerVolunteer:15,volunteerCount:1,tokenSupplyBatchSize:100,tokenSupplyFetchDelaySeconds:30},r={maximumLaneLengthMetres:30,maximumLaneCount:1,decelerationZoneMetres:5,finisherSpacingMetres:.75,cordonStakeSpacingMetres:5,tokensPerMinutePerVolunteer:n.tokensPerMinutePerVolunteer,tokenSupplyBatchSize:n.tokenSupplyBatchSize,tokenSupplyFetchDelaySeconds:n.tokenSupplyFetchDelaySeconds};function i(e,t){let n=e.getItem(t);if(!n)return{...r};try{let e=JSON.parse(n);return{...r,...e}}catch{return{...r}}}function a(e,t,n){e.setItem(t,JSON.stringify(n))}function o({proposedMetres:e,decelerationZoneMetres:t,finisherSpacingMetres:n}){let r=Math.max(0,e-t);return n<=0?0:Math.floor(r/n)}function s({laneLengthMetres:e,decelerationZoneMetres:t,finisherSpacingMetres:n}){return o({proposedMetres:e,decelerationZoneMetres:t,finisherSpacingMetres:n})}function c({laneCount:e,laneLengthMetres:t,decelerationZoneMetres:n,finisherSpacingMetres:r}){return s({laneLengthMetres:t,decelerationZoneMetres:n,finisherSpacingMetres:r})*e}function l({peakQueueDepth:e,laneLengthMetres:t,decelerationZoneMetres:n,finisherSpacingMetres:r}){let i=s({laneLengthMetres:t,decelerationZoneMetres:n,finisherSpacingMetres:r});return i===0?e>0?1/0:0:Math.ceil(e/i)}function u({laneCount:e,laneLengthMetres:t,peakQueueDepth:n,decelerationZoneMetres:r,finisherSpacingMetres:i}){let a=c({laneCount:e,laneLengthMetres:t,decelerationZoneMetres:r,finisherSpacingMetres:i}),o=a>=n,s=a-n;return{sufficient:o,combinedLaneCapacity:a,headroomFinishers:o?s:0,shortfallFinishers:o?0:-s}}function d({laneCount:e,laneLengthMetres:t,peakQueueDepth:n,decelerationZoneMetres:r,finisherSpacingMetres:i}){return{...u({laneCount:e,laneLengthMetres:t,peakQueueDepth:n,decelerationZoneMetres:r,finisherSpacingMetres:i}),minimumLanesRequired:l({peakQueueDepth:n,laneLengthMetres:t,decelerationZoneMetres:r,finisherSpacingMetres:i})}}function f(e){let t=``,n=e;for(;n>=0;)t=String.fromCodePoint(65+n%26)+t,n=Math.floor(n/26)-1;return t}function p(e){if(e===`unnamed`)return-1;let t=0;for(let n of e)t=t*26+(n.codePointAt(0)-65+1);return t-1}function m({arrivals:e,finisherSchedules:t,laneCount:n,laneLengthMetres:r,decelerationZoneMetres:i,finisherSpacingMetres:a}){let o=s({laneLengthMetres:r,decelerationZoneMetres:i,finisherSpacingMetres:a}),c=Array.from({length:n},()=>0),l=new Map,u=`unnamed`,d=0,p=!1,m,_=[...t.map(e=>({kind:`handover`,timeSeconds:e.tokenHandoverTimeSeconds,position:e.position??-1})),...e.map(e=>({kind:`arrival`,timeSeconds:e.timeSeconds,arrival:e}))].sort(h);for(let e of _){if(e.kind===`handover`){let t=l.get(e.position);t&&t.lane!==`overflow`&&--c[t.lane-1];continue}let{arrival:t}=e,r=t.position??-1,i=m,a=g({currentLane:m,occupancy:c,perLaneCapacity:o});if(a===void 0){l.set(r,{position:t.position,arrivalTimeSeconds:t.timeSeconds,lane:`overflow`,estimated:t.estimated});continue}let s={position:t.position,arrivalTimeSeconds:t.timeSeconds,lane:a,estimated:t.estimated};n>1&&(i!==void 0&&a!==i&&(u=f(d),d+=1,p=!0),s.physicalBatch=u,p&&=(s.isBatchMarkerHolder=!0,s.batchMarker=u,!1)),l.set(r,s),c[a-1]+=1,m=a}return[...l.values()].sort((e,t)=>e.arrivalTimeSeconds===t.arrivalTimeSeconds?(e.position??0)-(t.position??0):e.arrivalTimeSeconds-t.arrivalTimeSeconds)}function h(e,t){return e.timeSeconds===t.timeSeconds?e.kind===t.kind?(e.kind===`handover`?e.position:e.arrival.position??0)-(t.kind===`handover`?t.position:t.arrival.position??0):e.kind===`handover`?-1:1:e.timeSeconds-t.timeSeconds}function g({currentLane:e,occupancy:t,perLaneCapacity:n}){return e!==void 0&&t[e-1]<n?e:_(t,n)}function _(e,t){for(let n=1;n<=e.length;n+=1)if(e[n-1]<t)return n}function v(e,t){for(let n=t-1;n>=0;--n){let t=e[n].timeSeconds;if(t!==null)return t}return null}function y(e,t){for(let n=t+1;n<e.length;n+=1){let t=e[n].timeSeconds;if(t!==null)return t}return null}function b(e){return e.map((t,n)=>{if(t.timeSeconds!==null)return{position:t.position,timeSeconds:t.timeSeconds,estimated:!1};let r=v(e,n),i=y(e,n),a=r??i??0;return{position:t.position,timeSeconds:a,estimated:a>0}})}var x={top:16,right:16,bottom:36,left:48};function S(e){if(e.length===0)throw Error(`Chart points are required`);return{minTimeSeconds:e[0].timeSeconds,maxTimeSeconds:e[e.length-1].timeSeconds}}function C(e,t){return Math.min(t.maxTimeSeconds,Math.max(t.minTimeSeconds,e))}function w(e,t,n,r=x){let i=t-r.left-r.right,a=e-r.left,o=Math.min(1,Math.max(0,a/i)),s=n.maxTimeSeconds-n.minTimeSeconds||1;return C(n.minTimeSeconds+o*s,n)}function T(e,t,n){return C(e+t,n)}function E(e,t,n,r=x){let i=t-r.left-r.right,a=n.maxTimeSeconds-n.minTimeSeconds||1,o=(e-n.minTimeSeconds)/a;return r.left+o*i}function D(e,t,n){let r=t.getBoundingClientRect(),i=t.clientWidth/r.width||1;return w((e-r.left)*i,t.clientWidth,n)}function O(e){return e.filter(e=>e.batchMarker!==void 0).map(e=>({letter:e.batchMarker,momentSeconds:e.arrivalTimeSeconds})).sort((e,t)=>e.momentSeconds-t.momentSeconds)}function k(e,t,n){let r=[...t].sort((e,t)=>e.momentSeconds-t.momentSeconds);return n===`next`?r.find(t=>t.momentSeconds>e)?.momentSeconds:[...r].reverse().find(t=>t.momentSeconds<e)?.momentSeconds}function ee(e,t,n,r,i=8){for(let a of r){let r=E(a.momentSeconds,t,n);if(Math.abs(e-r)<=i)return a.momentSeconds}}function te(e,t,n,r){let i=t.getBoundingClientRect(),a=t.clientWidth/i.width||1;return ee((e-i.left)*a,t.clientWidth,n,r)}function A({laneLengthMetres:e,decelerationZoneMetres:t}){return Math.max(0,e-t)}function j(e){return A(e)}function M({finisherSpacingMetres:e,laneLengthMetres:t,decelerationZoneMetres:n,minimumFinisherSpacingMetres:r=.25}){let i=j({laneLengthMetres:t,decelerationZoneMetres:n});return i<r?r:Math.min(i,Math.max(r,e))}function N({rawValue:e,fallback:t,laneLengthMetres:n,decelerationZoneMetres:r}){let i=Number(e);return M({finisherSpacingMetres:Number.isFinite(i)&&i>0?i:t,laneLengthMetres:n,decelerationZoneMetres:r})}function ne({rawValue:e,laneLengthMetres:t,decelerationZoneMetres:n,fallback:r=.75}){let i=N({rawValue:e,fallback:r,laneLengthMetres:t,decelerationZoneMetres:n}),a=j({laneLengthMetres:t,decelerationZoneMetres:n});return{value:String(i),max:String(Math.max(.25,a)),metres:i}}function re(e,t){if(e===``||e===`0`)return!0;if(/^0\.$/.test(e))return!1;let n=Number(e);return!Number.isFinite(n)||n<=0||n>Number(t.max)||n>0&&n<.25}function ie(e){return Math.max(0,e.tokenHandoverTimeSeconds-e.arrivalTimeSeconds)}function ae(e){if(e.length===0)return 0;let t=[...e].sort((e,t)=>e-t),n=Math.floor(t.length/2);return t.length%2==1?t[n]??0:((t[n-1]??0)+(t[n]??0))/2}function oe(e){let t=e.map(ie);if(t.length===0)return{maxSeconds:0,meanSeconds:0,medianSeconds:0,finisherCount:0};let n=t.reduce((e,t)=>e+t,0);return{maxSeconds:Math.max(...t),meanSeconds:n/t.length,medianSeconds:ae(t),finisherCount:t.length}}function se({publishedArrivals:e,effectiveArrivals:t}){let n=new Map(e.map(e=>[e.position??-1,e])),r=[];for(let e of t){let t=n.get(e.position??-1);if(!t)continue;let i=e.timeSeconds-t.timeSeconds;i>0&&r.push(i)}if(r.length===0)return;let i=r.reduce((e,t)=>e+t,0);return{maxDelaySeconds:Math.max(...r),averageDelaySeconds:i/r.length,delayedFinisherCount:r.length}}function ce(e){let t=e.trim();if(!t||t.toLowerCase()===`unknown`)return null;let n=t.match(/^(\d+):(\d+):(\d+)$/);if(n){let e=Number(n[1]),t=Number(n[2]),r=Number(n[3]);return e*3600+t*60+r}let r=t.match(/^(\d+):(\d+)$/);if(!r)return null;let i=Number(r[1]),a=Number(r[2]);return i*60+a}function le({queueCapacity:e,decelerationZoneMetres:t,finisherSpacingMetres:n}){let r=t+e*n;return Math.ceil(r)}function ue({laneCount:e,peakQueueDepth:t,maximumLaneLengthMetres:n,decelerationZoneMetres:r,finisherSpacingMetres:i}){if(e<=0||n<0)return;let a=le({queueCapacity:Math.ceil(t/e),decelerationZoneMetres:r,finisherSpacingMetres:i});for(;a<=n;){if(c({laneCount:e,laneLengthMetres:a,decelerationZoneMetres:r,finisherSpacingMetres:i})>=t)return a;a+=1}}function de({peakQueueDepth:e,maximumLaneLengthMetres:t,maximumLaneCount:n,decelerationZoneMetres:r,finisherSpacingMetres:i}){let a=Math.max(1,n),o=Math.max(0,t);for(let t=1;t<=a;t+=1){let n=ue({laneCount:t,peakQueueDepth:e,maximumLaneLengthMetres:o,decelerationZoneMetres:r,finisherSpacingMetres:i});if(n!==void 0)return{laneCount:t,laneLengthMetres:n,...u({laneCount:t,laneLengthMetres:n,peakQueueDepth:e,decelerationZoneMetres:r,finisherSpacingMetres:i})}}let s=a,c=o;return{laneCount:s,laneLengthMetres:c,...u({laneCount:s,laneLengthMetres:c,peakQueueDepth:e,decelerationZoneMetres:r,finisherSpacingMetres:i})}}function et(e,t){return{activeIndex:0,volunteers:Array.from({length:e},()=>({tokensRemaining:t,batchReadyAt:0}))}}function P(e,t,n){e.tokensRemaining===0&&e.batchReadyAt<=t&&(e.tokensRemaining=n)}function tt({pool:e,timeSeconds:t,batchSize:n,fetchDelaySeconds:r,secondsPerToken:i}){let a=e.volunteers[e.activeIndex];if(--a.tokensRemaining,a.tokensRemaining>0)return{nextHandoverTimeSeconds:t+i};let o=e.activeIndex;e.volunteers[o].batchReadyAt=t+r,e.volunteers[o].tokensRemaining=0;for(let r=1;r<=e.volunteers.length;r+=1){let a=(o+r)%e.volunteers.length,s=e.volunteers[a];if(P(s,t,n),s.tokensRemaining>0)return e.activeIndex=a,{nextHandoverTimeSeconds:t+i}}let s=Math.min(...e.volunteers.filter(e=>e.batchReadyAt>t).map(e=>e.batchReadyAt));for(let t=1;t<=e.volunteers.length;t+=1){let r=(o+t)%e.volunteers.length,i=e.volunteers[r];if(P(i,s,n),i.tokensRemaining>0){e.activeIndex=r;break}}return{nextHandoverTimeSeconds:s+i,gap:{startSeconds:t,endSeconds:s}}}function nt(e){if(e.length===0)return;let t=e.reduce((e,t)=>e+(t.endSeconds-t.startSeconds),0);return{gapCount:e.length,totalPauseSeconds:t}}function rt(e,t,n={}){let r=[...e].sort((e,t)=>e.timeSeconds-t.timeSeconds),i=60/t.tokensPerMinutePerVolunteer,a=et(t.volunteerCount,t.tokenSupplyBatchSize),o=[],s=[],c=[],l=0,u=1/0,d=[],f=[],{maxQueueDepth:p}=n,m=e=>{d.push({timeSeconds:e,queueDepth:s.length})},h=e=>{let{nextHandoverTimeSeconds:n,gap:r}=tt({pool:a,timeSeconds:e,batchSize:t.tokenSupplyBatchSize,fetchDelaySeconds:t.tokenSupplyFetchDelaySeconds,secondsPerToken:i});r!==void 0&&o.push(r),u=s.length>0?n:1/0},g=e=>{let t=s.shift();t&&(f.push({position:t.position,arrivalTimeSeconds:t.arrivalTimeSeconds,tokenHandoverTimeSeconds:e,finishTokensVolunteerNumber:a.activeIndex+1,estimated:t.estimated}),m(e),h(e))},_=e=>{for(;u<=e&&s.length>0;)g(u)},v=e=>{if(p===void 0||p<=0)return e;let t=e;for(;s.length>=p;){if(u===1/0)return t;t=Math.max(t,u),_(t)}return t};for(let e of r){let t=v(e.timeSeconds);_(t),s.push({position:e.position,arrivalTimeSeconds:t,estimated:e.estimated}),c.push({position:e.position,timeSeconds:t,estimated:e.estimated}),l=Math.max(l,s.length),m(t),s.length>0&&u===1/0&&(u=t+i)}for(;s.length>0;)g(u);return{peakQueueDepth:l,queueDepthOverTime:d,funnelNotRequired:l<=2,finisherSchedules:f,effectiveArrivals:c,tokenSupplyGaps:nt(o)}}function F(e){let t=e.finishTokensSettings??n,r=e.decelerationZoneMetres??5,i=e.finisherSpacingMetres??.75,a=e.laneCount!==void 0&&e.laneLengthMetres!==void 0,o=a?c({laneCount:e.laneCount,laneLengthMetres:e.laneLengthMetres,decelerationZoneMetres:r,finisherSpacingMetres:i}):void 0,s=o!==void 0&&o>0?o:void 0;return{...rt(e.arrivals,t,s===void 0?{}:{maxQueueDepth:s}),finishLineBackupModelled:a&&o!==void 0&&o>0}}function it(e){let t=new Map;for(let n of e){let e=Math.floor(n.timeSeconds),r=t.get(e)??[];r.push(n),t.set(e,r)}let n=[];for(let[e,r]of t)if(r.length===1)n.push(r[0]);else for(let t=0;t<r.length;t+=1)n.push({...r[t],timeSeconds:e+t/r.length});return n.sort((e,t)=>e.timeSeconds-t.timeSeconds)}function I(e){return it(b([...e].sort((e,t)=>e.position-t.position).map(e=>({position:e.position,timeSeconds:ce(e.time)}))).map(e=>({timeSeconds:e.timeSeconds,estimated:e.estimated,position:e.position})))}function L(e){let t=e.finishTokensSettings??n,r=e.decelerationZoneMetres??5,i=e.laneLengthMetres,a=i===void 0?e.finisherSpacingMetres??.75:M({finisherSpacingMetres:e.finisherSpacingMetres??.75,laneLengthMetres:i,decelerationZoneMetres:r}),o=I(e.finishers),s=F({arrivals:o,finishTokensSettings:t,decelerationZoneMetres:r,finisherSpacingMetres:a}),c=e.maximumLaneCount===void 0||e.maximumLaneLengthMetres===void 0?void 0:de({peakQueueDepth:s.peakQueueDepth,maximumLaneLengthMetres:e.maximumLaneLengthMetres,maximumLaneCount:e.maximumLaneCount,decelerationZoneMetres:r,finisherSpacingMetres:a}),l=e.laneCount===void 0||e.laneLengthMetres===void 0?s:F({arrivals:o,finishTokensSettings:t,laneCount:e.laneCount,laneLengthMetres:e.laneLengthMetres,decelerationZoneMetres:r,finisherSpacingMetres:a}),u=l.effectiveArrivals,f=l.finishLineBackupModelled?se({publishedArrivals:o,effectiveArrivals:u}):void 0,p=e.laneCount===void 0||e.laneLengthMetres===void 0?void 0:d({laneCount:e.laneCount,laneLengthMetres:e.laneLengthMetres,peakQueueDepth:s.peakQueueDepth,decelerationZoneMetres:r,finisherSpacingMetres:a}),h=e.laneCount===void 0||e.laneLengthMetres===void 0?[]:O(m({arrivals:u,finisherSchedules:l.finisherSchedules,laneCount:e.laneCount,laneLengthMetres:e.laneLengthMetres,decelerationZoneMetres:r,finisherSpacingMetres:a}));return{peakQueueDepth:s.peakQueueDepth,funnelNotRequired:s.funnelNotRequired,queueDepthOverTime:l.queueDepthOverTime,arrivals:u,recommendedFunnelLayout:c,proposedMultiLaneLayout:p,batchMarkerMoments:h,finishLineBackupModelled:l.finishLineBackupModelled,finishLineBackupDelays:f,tokenSupplyGaps:l.tokenSupplyGaps,eventQueueTimeSummary:oe(l.finisherSchedules)}}function R(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function at(e){if(e.physicalBatch===void 0)return;let t=R(e.physicalBatch);return e.isBatchMarkerHolder?`${t} <span class="finish-funnel-batch-card" aria-label="${t}, batch marker holder">card</span>`:t}function ot(e){let t=[];e.lane&&t.push(`Lane ${R(e.lane)}`);let n=at(e);return n&&t.push(`batch ${n}`),e.queuePosition&&t.push(`queue ${R(e.queuePosition)}`),e.timeWaiting&&t.push(`waiting ${R(e.timeWaiting)}`),e.timeUntilToken&&t.push(`token in ${R(e.timeUntilToken)}`),e.totalEstimatedQueueingTime&&t.push(`total ${R(e.totalEstimatedQueueingTime)}`),e.finishTokensVolunteer&&t.push(R(e.finishTokensVolunteer)),e.estimated&&t.push(`estimated arrival`),t.join(` · `)}function st(e){return`<div class="compact">${R(e.status)}</div><div class="detailed">${ot(e)}</div>`}function z(){return`<div class="compact"></div><div class="detailed"></div>`}function B(e){return new Map(e.map(e=>[e.position,st(e)]))}function V(e){let t=Math.floor(e),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=t%60,a=String(r).padStart(2,`0`),o=String(i).padStart(2,`0`);return n>0?`${n}:${a}:${o}`:`${r}:${o}`}function ct(e){return`Finish Tokens ${e}`}function lt({publishedArrivals:e,effectiveArrivals:t,momentSeconds:n}){let r=new Map(t.map(e=>[e.position??-1,e]));return e.filter(e=>{let t=r.get(e.position??-1);return t?e.timeSeconds<=n&&t.timeSeconds>n:!1}).length}function ut({queuedPositions:e,laneAssignments:t,laneCount:n,laneLengthMetres:r,decelerationZoneMetres:i,finisherSpacingMetres:a,finishLineBlockedCount:o}){let c=new Map(t.map(e=>[e.position,e])),l=s({laneLengthMetres:r,decelerationZoneMetres:i,finisherSpacingMetres:a}),u=A({laneLengthMetres:r,decelerationZoneMetres:i}),d=[];for(let t=1;t<=n;t+=1){let r=e.map(e=>c.get(e)).filter(e=>e!==void 0&&e.lane===t),i=new Map;for(let e of r)e.physicalBatch!==void 0&&i.set(e.physicalBatch,(i.get(e.physicalBatch)??0)+1);let o=[...i.entries()].map(([e,t])=>({label:e,count:t})).sort((e,t)=>p(e.label)-p(t.label));d.push({laneNumber:t,queuedCount:r.length,maxFinishers:l,occupiedMetres:r.length*a,maxMetres:u,batches:n>1?o:[]})}return{queueDepth:e.length,finishLineBlockedCount:o===void 0||o===0?void 0:o,lanes:d}}function H(e){return e.toFixed(1)}function U(e){return V(Math.max(0,e))}function W(e,t){if(e.length===0)return 0;let n=e.find(e=>e.queueDepth===t);if(n)return n.timeSeconds;let r=Math.max(...e.map(e=>e.queueDepth));return e.find(e=>e.queueDepth===r)?.timeSeconds??e[0].timeSeconds}function dt(e,t){return e.arrivalTimeSeconds<=t&&e.tokenHandoverTimeSeconds>t}function en(e){return e===`overflow`?`Overflow`:String(e)}function tn(e,t){if(!(e===void 0||t<=1))return e===`unnamed`?`unnamed`:e}function nn({publishedArrivalSeconds:e,effectiveArrivalSeconds:t,tokenHandoverSeconds:n,momentSeconds:r,finishLineBackupModelled:i}){return e>r?`not-yet-finished`:i&&t>r?`finish-line-blocked`:n>r?`queued`:`tokened`}function rn(e){return e===`finish-line-blocked`?`At finish line`:e===`queued`?`In queue`:``}function an(e){let t=e.finishTokensSettings??n,r=e.decelerationZoneMetres??5,i=e.finisherSpacingMetres??.75,a=e.laneCount??1,o=e.laneLengthMetres??30,s=I(e.finishers),c=new Map(s.map(e=>[e.position??-1,e])),l=F({arrivals:s,finishTokensSettings:t,laneCount:a,laneLengthMetres:o,decelerationZoneMetres:r,finisherSpacingMetres:i}),u=new Map(l.effectiveArrivals.map(e=>[e.position??-1,e])),d=new Map(l.finisherSchedules.map(e=>[e.position??-1,e])),f=m({arrivals:l.effectiveArrivals,finisherSchedules:l.finisherSchedules,laneCount:a,laneLengthMetres:o,decelerationZoneMetres:r,finisherSpacingMetres:i}),p=new Map(f.map(e=>[e.position,e])),h=l.finisherSchedules.filter(t=>dt(t,e.momentSeconds)).sort((e,t)=>e.arrivalTimeSeconds-t.arrivalTimeSeconds),g=new Map(h.map((e,t)=>[e.position??-1,t+1])),_=l.finishLineBackupModelled?lt({publishedArrivals:s,effectiveArrivals:l.effectiveArrivals,momentSeconds:e.momentSeconds}):void 0,v=ut({queuedPositions:h.map(e=>e.position).filter(e=>e!==void 0),laneAssignments:f,laneCount:a,laneLengthMetres:o,decelerationZoneMetres:r,finisherSpacingMetres:i,finishLineBlockedCount:_}),y=[...e.finishers].sort((e,t)=>e.position-t.position).map(t=>on({finisher:t,momentSeconds:e.momentSeconds,laneCount:a,finishLineBackupModelled:l.finishLineBackupModelled,publishedByPosition:c,effectiveByPosition:u,scheduleByPosition:d,laneByPosition:p,queuePositionByPosition:g})),b=y;if(e.nameFilter){let t=e.nameFilter.toLowerCase();b=b.filter(e=>e.name.toLowerCase().includes(t))}return e.finishPositionFilter!==void 0&&(b=b.filter(t=>t.position===e.finishPositionFilter)),{selectedMomentSeconds:e.momentSeconds,queueDepth:h.length,totalCount:y.length,visibleCount:b.length,queueMomentSummary:v,finishers:b}}function on({finisher:e,momentSeconds:t,laneCount:n,finishLineBackupModelled:r,publishedByPosition:i,effectiveByPosition:a,scheduleByPosition:o,laneByPosition:s,queuePositionByPosition:c}){let l=i.get(e.position),u=a.get(e.position),d=o.get(e.position),f=e.time.trim().toLowerCase()===`unknown`||d?.estimated===!0;if(!l||!u||!d)throw Error(`Simulation schedule not found for position ${e.position}`);let p=nn({publishedArrivalSeconds:l.timeSeconds,effectiveArrivalSeconds:u.timeSeconds,tokenHandoverSeconds:d.tokenHandoverTimeSeconds,momentSeconds:t,finishLineBackupModelled:r}),m=s.get(e.position);if(p===`not-yet-finished`)return sn(e,f);if(p===`finish-line-blocked`)return{position:e.position,name:e.name,publishedFinishTime:e.time,estimated:f,state:p,status:rn(p),lane:``,queuePosition:``,timeWaiting:``,timeUntilToken:``,totalEstimatedQueueingTime:``,finishTokensVolunteer:``};let h=en(m?.lane??`overflow`),g=tn(m?.physicalBatch,n),_=U(d.tokenHandoverTimeSeconds-d.arrivalTimeSeconds);return p===`queued`?{position:e.position,name:e.name,publishedFinishTime:e.time,estimated:f,state:p,status:rn(p),lane:h,physicalBatch:g,isBatchMarkerHolder:m?.isBatchMarkerHolder,queuePosition:String(c.get(e.position)??``),timeWaiting:U(t-d.arrivalTimeSeconds),timeUntilToken:U(d.tokenHandoverTimeSeconds-t),totalEstimatedQueueingTime:_,finishTokensVolunteer:``}:{position:e.position,name:e.name,publishedFinishTime:e.time,estimated:f,state:p,status:``,lane:h,physicalBatch:g,isBatchMarkerHolder:m?.isBatchMarkerHolder,queuePosition:``,timeWaiting:_,timeUntilToken:``,totalEstimatedQueueingTime:_,finishTokensVolunteer:d.finishTokensVolunteerNumber===void 0?``:ct(d.finishTokensVolunteerNumber)}}function sn(e,t){return{position:e.position,name:e.name,publishedFinishTime:e.time,estimated:t,state:`not-yet-finished`,status:``,lane:``,queuePosition:``,timeWaiting:``,timeUntilToken:``,totalEstimatedQueueingTime:``,finishTokensVolunteer:``}}function G(e){return e.replace(/,\s*$/,``).trim()}function cn(e){return e.filter(e=>G(e.role)===`Finish Tokens`).length}function ln(e){return e.some(e=>G(e.role)===`Finish Token Support`)}function un(e,t=n){let r=cn(e);return{...t,volunteerCount:r>0?r:t.volunteerCount,tokenSupplyFetchDelaySeconds:ln(e)?0:t.tokenSupplyFetchDelaySeconds}}function dn({persisted:e,volunteers:t}){let r=un(t,{tokensPerMinutePerVolunteer:e.tokensPerMinutePerVolunteer,volunteerCount:n.volunteerCount,tokenSupplyBatchSize:e.tokenSupplyBatchSize,tokenSupplyFetchDelaySeconds:e.tokenSupplyFetchDelaySeconds});return{tokensPerMinutePerVolunteer:e.tokensPerMinutePerVolunteer,tokenSupplyBatchSize:e.tokenSupplyBatchSize,volunteerCount:r.volunteerCount,tokenSupplyFetchDelaySeconds:r.tokenSupplyFetchDelaySeconds}}function er(e){let t=(e.querySelector(`.Results-table-td--time .compact`)?.textContent)?.trim()??``;return t.length>0?t:`Unknown`}function tr(e){let t=e.querySelectorAll(`tr.Results-table-row[data-position]`),n=[];for(let e of t){let t=Number(e.getAttribute(`data-position`));Number.isFinite(t)&&n.push({position:t,name:e.getAttribute(`data-name`)??``,time:er(e)})}return n}function nr(e){let t=e.querySelectorAll(`tr.Volunteers-table-row[data-role]`),n=[];for(let e of t){let t=e.getAttribute(`data-role`);t&&n.push({name:e.getAttribute(`data-name`)??``,role:G(t)})}return n}var rr={laneCount:1,laneLengthMetres:30};function ir(e,{persisted:t,momentSeconds:n}){let r=e.querySelector(`table.Results-table.js-ResultsTable`);if(!r)return;let i=tr(e);if(i.length===0)return;let a=nr(e),o=dn({persisted:t,volunteers:a}),s=L({finishers:i,finishTokensSettings:o,decelerationZoneMetres:t.decelerationZoneMetres,finisherSpacingMetres:t.finisherSpacingMetres,maximumLaneCount:t.maximumLaneCount,maximumLaneLengthMetres:t.maximumLaneLengthMetres}).recommendedFunnelLayout??rr,c=L({finishers:i,finishTokensSettings:o,decelerationZoneMetres:t.decelerationZoneMetres,finisherSpacingMetres:t.finisherSpacingMetres,maximumLaneCount:t.maximumLaneCount,maximumLaneLengthMetres:t.maximumLaneLengthMetres,laneCount:s.laneCount,laneLengthMetres:s.laneLengthMetres}),l=n??W(c.queueDepthOverTime,c.peakQueueDepth);return{table:r,finishers:i,volunteers:a,finishTokensSettings:o,layout:s,analysis:c,momentSeconds:l,finishFunnelMarkupByPosition:B(an({finishers:i,finishTokensSettings:o,momentSeconds:l,laneCount:s.laneCount,laneLengthMetres:s.laneLengthMetres,decelerationZoneMetres:t.decelerationZoneMetres,finisherSpacingMetres:t.finisherSpacingMetres}).finishers)}}var ar=`Results-table-th--finishFunnel`,K=`Results-table-td--finishFunnel`;function or(e){let t=e.querySelector(`thead tr`);if(!t||t.querySelector(`.Results-table-th--finishFunnel`))return;let n=document.createElement(`th`);n.className=`Results-table-th ${ar}`,n.textContent=`Finish funnel`,t.append(n)}function sr(e,t){let n=e.querySelector(`.${K}`);n||(n=document.createElement(`td`),n.className=`Results-table-td ${K}`,e.append(n)),n.innerHTML=t}function cr(e,t){or(e);for(let n of e.querySelectorAll(`tr.Results-table-row`)){let e=Number(n.getAttribute(`data-position`));sr(n,Number.isFinite(e)?t.get(e)??z():z())}}function lr(e){e.querySelector(`.${ar}`)?.remove();for(let t of e.querySelectorAll(`.${K}`))t.remove()}function ur(e,t){let n=e.querySelector(`tbody.js-ResultsTbody`);if(!n)return()=>{};let r=new MutationObserver(()=>{t()});return r.observe(n,{childList:!0,subtree:!1}),()=>{r.disconnect()}}function dr(e,t){if(typeof ResizeObserver>`u`)return()=>{};let n=new ResizeObserver(()=>{t()});return n.observe(e),()=>n.disconnect()}function ei({canvas:e,getRange:t,getMoment:n,getBatchMarkerMoments:r,onMomentChange:i}){let a=!1,o=n=>{i(te(n,e,t(),r())??D(n,e,t()))},s=e=>{a=!0,o(e.clientX)},c=e=>{a&&o(e.clientX)},l=()=>{a=!1},u=e=>{if(e.key===`PageUp`||e.key===`PageDown`){e.preventDefault();let t=e.key===`PageDown`?`next`:`previous`,a=k(n(),r(),t);a!==void 0&&i(a);return}if(e.key!==`ArrowLeft`&&e.key!==`ArrowRight`)return;e.preventDefault();let a=e.key===`ArrowLeft`?-1:1;i(T(n(),a,t()))};return e.addEventListener(`mousedown`,s),e.addEventListener(`mousemove`,c),window.addEventListener(`mouseup`,l),e.addEventListener(`mouseleave`,l),e.addEventListener(`keydown`,u),()=>{e.removeEventListener(`mousedown`,s),e.removeEventListener(`mousemove`,c),window.removeEventListener(`mouseup`,l),e.removeEventListener(`mouseleave`,l),e.removeEventListener(`keydown`,u)}}function ti({laneCount:e,laneLengthMetres:t,maximumLaneCount:n,maximumLaneLengthMetres:r}){return{laneCount:Math.min(Math.max(1,e),Math.max(1,n)),laneLengthMetres:Math.min(Math.max(0,t),Math.max(0,r))}}function ni(e,t){return e.laneCount===t.laneCount&&e.laneLengthMetres===t.laneLengthMetres}function ri({persisted:e,finisherSpacingRaw:t}){return JSON.stringify({tokensPerMinutePerVolunteer:e.tokensPerMinutePerVolunteer,tokenSupplyBatchSize:e.tokenSupplyBatchSize,tokenSupplyFetchDelaySeconds:e.tokenSupplyFetchDelaySeconds,decelerationZoneMetres:e.decelerationZoneMetres,maximumLaneLengthMetres:e.maximumLaneLengthMetres,maximumLaneCount:e.maximumLaneCount,finisherSpacingRaw:t})}function ii(e){let{finishers:t,persisted:n,finishTokensSettings:r,layoutRaw:i,finisherSpacingRaw:a,previousSettingsStateKey:o}=e,s=ri({persisted:n,finisherSpacingRaw:a}),c=s!==o,l=i;if(c){let e=L({finishers:t,finishTokensSettings:r,decelerationZoneMetres:n.decelerationZoneMetres,finisherSpacingMetres:N({rawValue:a,fallback:n.finisherSpacingMetres,laneLengthMetres:l.laneLengthMetres,decelerationZoneMetres:n.decelerationZoneMetres}),maximumLaneCount:n.maximumLaneCount,maximumLaneLengthMetres:n.maximumLaneLengthMetres,laneCount:l.laneCount,laneLengthMetres:l.laneLengthMetres});e.recommendedFunnelLayout!==void 0&&(l={laneCount:e.recommendedFunnelLayout.laneCount,laneLengthMetres:e.recommendedFunnelLayout.laneLengthMetres})}let u=ti({...l,maximumLaneCount:n.maximumLaneCount,maximumLaneLengthMetres:n.maximumLaneLengthMetres}),d=ne({rawValue:a,laneLengthMetres:u.laneLengthMetres,decelerationZoneMetres:n.decelerationZoneMetres,fallback:.75}),f=c?d.metres:N({rawValue:a,fallback:n.finisherSpacingMetres,laneLengthMetres:u.laneLengthMetres,decelerationZoneMetres:n.decelerationZoneMetres});return{analysis:L({finishers:t,finishTokensSettings:r,decelerationZoneMetres:n.decelerationZoneMetres,finisherSpacingMetres:f,maximumLaneCount:n.maximumLaneCount,maximumLaneLengthMetres:n.maximumLaneLengthMetres,laneCount:u.laneCount,laneLengthMetres:u.laneLengthMetres}),layout:u,settingsStateKey:s,layoutResynced:c,finisherSpacingMetres:f,syncedFinisherSpacing:{value:d.value,max:d.max}}}var q={tokensPerMinute:`finish-funnel-tokens-per-minute`,volunteerCount:`finish-funnel-volunteer-count`,tokenSupplyBatchSize:`finish-funnel-token-supply-batch-size`,tokenSupplyFetchDelay:`finish-funnel-token-supply-fetch-delay`,maximumLaneLength:`finish-funnel-maximum-lane-length`,maximumLaneCount:`finish-funnel-maximum-lane-count`,decelerationZone:`finish-funnel-deceleration-zone`,finisherSpacing:`finish-funnel-finisher-spacing`,cordonStakeSpacing:`finish-funnel-cordon-stake-spacing`,layoutLaneCount:`finish-funnel-layout-lane-count`,layoutLaneLength:`finish-funnel-layout-lane-length`,resetToModelRecommendation:`finish-funnel-reset-to-model-recommendation`};function ai({persisted:e,volunteerCount:t,fetchDelayOverridden:n}){let r=n?`readonly aria-readonly="true"`:``;return`<fieldset class="finish-funnel-fieldset">
      <legend>Finish Tokens</legend>
      <div class="finish-funnel-field">
        <label for="${q.tokensPerMinute}">Tokens per minute (active volunteer)</label>
        <input id="${q.tokensPerMinute}" type="number" min="1" step="1" value="${e.tokensPerMinutePerVolunteer}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${q.volunteerCount}">Finish Tokens volunteers in rotation</label>
        <input id="${q.volunteerCount}" type="number" min="1" step="1" value="${t}" readonly aria-readonly="true" />
      </div>
      <div class="finish-funnel-field">
        <label for="${q.tokenSupplyBatchSize}">Token supply batch size</label>
        <input id="${q.tokenSupplyBatchSize}" type="number" min="1" step="1" value="${e.tokenSupplyBatchSize}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${q.tokenSupplyFetchDelay}">Token supply fetch delay (s)</label>
        <input id="${q.tokenSupplyFetchDelay}" type="number" min="0" step="1" value="${n?0:e.tokenSupplyFetchDelaySeconds}" ${r} />
      </div>
    </fieldset>`}function oi(e){return`<fieldset class="finish-funnel-fieldset">
      <legend>Site constraints</legend>
      <div class="finish-funnel-field">
        <label for="${q.maximumLaneLength}">Maximum lane length (m)</label>
        <input id="${q.maximumLaneLength}" type="number" min="0" step="1" value="${e.maximumLaneLengthMetres}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${q.maximumLaneCount}">Maximum lane count</label>
        <input id="${q.maximumLaneCount}" type="number" min="1" step="1" value="${e.maximumLaneCount}" />
      </div>
    </fieldset>`}function si(e){return`<fieldset class="finish-funnel-fieldset">
      <legend>Layout assumptions</legend>
      <div class="finish-funnel-field">
        <label for="${q.decelerationZone}">Deceleration zone (m)</label>
        <input id="${q.decelerationZone}" type="number" min="0" step="0.5" value="${e.decelerationZoneMetres}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${q.finisherSpacing}">Finisher spacing (m)</label>
        <input id="${q.finisherSpacing}" type="number" min="0.25" step="0.05" value="${e.finisherSpacingMetres}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${q.cordonStakeSpacing}">Cordon stake spacing (m)</label>
        <input id="${q.cordonStakeSpacing}" type="number" min="1" step="1" value="${e.cordonStakeSpacingMetres}" />
      </div>
    </fieldset>`}function ci(e){return`<fieldset class="finish-funnel-fieldset">
      <legend>Layout</legend>
      <div class="finish-funnel-field">
        <label for="${q.layoutLaneLength}">Lane length (m)</label>
        <input id="${q.layoutLaneLength}" type="number" min="0" step="1" value="${e.laneLengthMetres}" />
      </div>
      <div class="finish-funnel-field">
        <label for="${q.layoutLaneCount}">Lane count</label>
        <input id="${q.layoutLaneCount}" type="number" min="1" step="1" value="${e.laneCount}" />
      </div>
      <div class="finish-funnel-field">
        <button type="button" id="${q.resetToModelRecommendation}" hidden>Reset to model recommendation</button>
      </div>
    </fieldset>`}function li({persisted:e,layout:t,volunteerCount:n,fetchDelayOverridden:r}){return`<section class="finish-funnel-panel-section" id="finish-funnel-settings" aria-labelledby="finish-funnel-settings-heading">
  <h3 id="finish-funnel-settings-heading">Settings</h3>
  <div class="finish-funnel-settings-row">
    ${ai({persisted:e,volunteerCount:n,fetchDelayOverridden:r})}
    ${oi(e)}
  </div>
  <div class="finish-funnel-settings-row">
    ${si(e)}
    ${ci(t)}
  </div>
</section>`}function ui({persisted:e,layout:t,volunteerCount:n,fetchDelayOverridden:r}){return`<h2 class="finish-funnel-panel-heading">Finish Funnel</h2>
${li({persisted:e,layout:t,volunteerCount:n,fetchDelayOverridden:r})}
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
</section>`}function di(e){if(e.getElementById(`finish-funnel-panel-styles`))return;let t=e.createElement(`style`);t.id=`finish-funnel-panel-styles`,t.textContent=`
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
`,e.head.append(t)}function ea(e,t){return Math.ceil(e/t)+1}function ta(e){return e+1}function na({laneCount:e,laneLengthMetres:t,cordonStakeSpacingMetres:n}){return ta(e)*ea(t,n)}function ra(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function ia(e){return e===1?`Batch marker cards needed: 1`:`Batch marker cards needed: ${e}`}function aa({laneCount:e,laneLengthMetres:t,cordonStakeSpacingMetres:n,batchMarkerCardsNeeded:r}){let i=ta(e),a=na({laneCount:e,laneLengthMetres:t,cordonStakeSpacingMetres:n}),o=`${e} ${e===1?`lane`:`lanes`} × ${t} m, ${i} ${i===1?`cordon line`:`cordon lines`}, stakes every ${n} m (both ends staked)`,s=r===void 0?``:`<p class="layout-setup-batch-cards"><strong>${ra(ia(r))}</strong></p>`;return`<p class="layout-setup-stakes"><strong>Cordon stakes needed: ${a}</strong></p>
<p class="layout-setup-context">${ra(o)}</p>${s}`}function oa(e){return`Queue time: ${V(e.maxSeconds)} max · ${V(e.meanSeconds)} mean · ${V(e.medianSeconds)} median`}function sa(e){return`Peak queue capacity: ${e} finishers`}function ca(e){return e.sufficient?`Sufficient (${e.headroomFinishers} finisher headroom)`:`Short by ${e.shortfallFinishers} finishers`}function la(e,t,n){return`${e} lanes × ${t} m · ${ca(n)}`}function ua({peakQueueDepth:e,eventQueueTimeSummary:t,layout:n,modelRecommendation:r,layoutMatchesModelRecommendation:i,finishLineBackupDelays:a,tokenSupplyGaps:o}){let s=a===void 0?``:`
    <div class="metric">
      <span>Finish-line backup delay</span>
      <strong>${V(a.maxDelaySeconds)}</strong>
      max · ${V(a.averageDelaySeconds)} avg
      (${a.delayedFinisherCount} finishers)
    </div>`,c=o===void 0?``:`
    <div class="metric">
      <span>Token supply gaps</span>
      <strong>${V(o.totalPauseSeconds)}</strong>
      total · ${o.gapCount} gaps
    </div>`,l=i?``:`
    <div class="metric model-recommendation">
      <span>Model recommendation</span>
      <strong>${la(r.laneCount,r.laneLengthMetres,r)}</strong>
    </div>`;return`
    <div class="metric metric-inline">${sa(e)}</div>
    <div class="metric metric-inline">${oa(t)}</div>
    <div class="metric adequacy ${n.sufficient?`ok`:`bad`}">
      <span>Layout</span>
      <strong>${la(n.laneCount,n.laneLengthMetres,n)}</strong>
    </div>${l}${s}${c}
  `}var da={"queue-depth":`Solid orange line`,"peak-capacity":`Red dashed horizontal line`,"layout-capacity":`Green dashed horizontal line`,"model-recommendation-capacity":`Purple dashed horizontal line`,"batch-marker-moment":`Orange vertical line`};function eo({layoutQueueCapacity:e,modelRecommendationQueueCapacity:t,batchMarkerMomentCount:n}){let r=[{label:`Queue depth`,swatch:`queue-depth`},{label:`Peak queue capacity`,swatch:`peak-capacity`}];return e!==void 0&&r.push({label:`Layout capacity`,swatch:`layout-capacity`}),t!==void 0&&r.push({label:`Model recommendation capacity`,swatch:`model-recommendation-capacity`}),n>0&&r.push({label:`Batch marker moment`,swatch:`batch-marker-moment`}),r}function to(e,{legendId:t=`queue-chart-legend`}={}){return e.length===0?``:`<ul id="${t}" class="chart-legend" aria-label="Chart legend">${e.map(e=>{let t=da[e.swatch];return`
    <li>
      <span class="chart-legend-swatch chart-legend-swatch--${e.swatch}" role="img" aria-label="${t}"></span>
      <span>${e.label}</span>
    </li>`}).join(``)}
  </ul>`}function no(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function ro(e){return e===`unnamed`?`unnamed`:e}function io(e){return e.length===0?``:`<span class="queue-lane-batches">${no(e.map(({label:e,count:t})=>`${ro(e)} ${t}`).join(`, `))}</span>`}function ao(e){return`<dl class="queue-moment-summary">${e.lanes.map(e=>{let t=`${e.queuedCount} / ${e.maxFinishers} finishers · ${H(e.occupiedMetres)} / ${H(e.maxMetres)} m`,n=io(e.batches);return`<div>
      <dt>Lane ${e.laneNumber}</dt>
      <dd>${no(t)}${n?` ${n}`:``}</dd>
    </div>`}).join(``)}</dl>${e.finishLineBlockedCount===void 0?``:`<p class="queue-finish-line-blocked">At finish line (not yet in funnel): ${e.finishLineBlockedCount} finishers</p>`}`}function oo(e){return`Queue at selected moment (${e})`}function so(e,t,n,r,i){e.strokeStyle=i,e.setLineDash([6,6]),e.beginPath(),e.moveTo(n.left,r),e.lineTo(t-n.right,r),e.stroke(),e.setLineDash([])}function co(e,t,n){let r=e.getContext(`2d`);if(!r||t.length===0)return;let i=e.clientWidth,a=e.clientHeight;e.width=i,e.height=a;let o=x,s=a-o.top-o.bottom,c=S(t),l=c.minTimeSeconds,u=c.maxTimeSeconds,d=Math.max(n.peakQueueDepth,n.layoutQueueCapacity??0,n.modelRecommendationQueueCapacity??0,1),f=e=>E(e,i,c,o),p=e=>o.top+s-e/d*s;r.fillStyle=`#1f182e`,r.fillRect(0,0,i,a),r.strokeStyle=`rgba(255, 255, 255, 0.12)`,r.lineWidth=1;for(let e=0;e<=4;e+=1){let t=d*e/4,n=p(t);r.beginPath(),r.moveTo(o.left,n),r.lineTo(i-o.right,n),r.stroke(),r.fillStyle=`#b8b8c8`,r.font=`12px sans-serif`,r.textAlign=`right`,r.fillText(String(Math.round(t)),o.left-8,n+4)}r.strokeStyle=`#ffa300`,r.lineWidth=2,r.beginPath();for(let[e,n]of t.entries()){let t=f(n.timeSeconds),i=p(n.queueDepth);e===0?r.moveTo(t,i):r.lineTo(t,i)}r.stroke(),n.layoutQueueCapacity!==void 0&&so(r,i,o,p(n.layoutQueueCapacity),`#53ba9d`),n.modelRecommendationQueueCapacity!==void 0&&so(r,i,o,p(n.modelRecommendationQueueCapacity),`#a78bfa`);let m=p(n.peakQueueDepth);if(r.strokeStyle=`#ff6b6b`,r.setLineDash([4,4]),r.beginPath(),r.moveTo(o.left,m),r.lineTo(i-o.right,m),r.stroke(),r.setLineDash([]),n.batchMarkerMoments!==void 0)for(let e of n.batchMarkerMoments){let t=f(e.momentSeconds);r.strokeStyle=`#ffa300`,r.lineWidth=1,r.beginPath(),r.moveTo(t,o.top),r.lineTo(t,a-o.bottom),r.stroke(),r.fillStyle=`#ffa300`,r.font=`12px sans-serif`,r.textAlign=`center`,r.fillText(e.letter,t,o.top-4)}if(n.selectedMomentSeconds!==void 0){let e=f(n.selectedMomentSeconds),t=V(n.selectedMomentSeconds);r.strokeStyle=`#e8e8e8`,r.lineWidth=2,r.setLineDash([]),r.beginPath(),r.moveTo(e,o.top),r.lineTo(e,a-o.bottom),r.stroke(),r.fillStyle=`#e8e8e8`,r.font=`12px sans-serif`,r.textAlign=`center`,r.fillText(t,e,o.top-4)}r.fillStyle=`#b8b8c8`,r.font=`12px sans-serif`,r.textAlign=`center`,r.fillText(V(l),o.left,a-10),r.fillText(V(u),i-o.right,a-10),r.fillText(`Finish time`,i/2,a-10)}function lo({funnelNotRequired:e,combinedLaneCapacity:t,peakQueueDepth:n,finishLineBackupModelled:r=!1}){return e?{hidden:!1,className:`callout`,text:`A roped-off funnel may not be needed for this event.`}:!r&&t<n?{hidden:!1,className:`callout warn`,text:`The queue would back over the finish line at peak. Finish-line backup is not yet modelled.`}:{hidden:!0}}function uo(e,t){let{analysis:n,persisted:r,finishTokensSettings:i,layout:a,finishers:o,momentSeconds:s}=t,c=S(n.queueDepthOverTime),l=C(s,c),u=n.recommendedFunnelLayout??{laneCount:a.laneCount,laneLengthMetres:a.laneLengthMetres,sufficient:!0,combinedLaneCapacity:0,headroomFinishers:0,shortfallFinishers:0},d=n.proposedMultiLaneLayout??{sufficient:!0,combinedLaneCapacity:0,headroomFinishers:0,shortfallFinishers:0,minimumLanesRequired:0},f=ni(a,u),p=lo({funnelNotRequired:n.funnelNotRequired,combinedLaneCapacity:d.combinedLaneCapacity,peakQueueDepth:n.peakQueueDepth,finishLineBackupModelled:n.finishLineBackupModelled}),m=e.querySelector(`#finish-funnel-callout`);m&&(p.hidden?m.hidden=!0:(m.hidden=!1,m.className=p.className,m.textContent=p.text));let h=e.querySelector(`#finish-funnel-metrics`);h&&(h.innerHTML=ua({peakQueueDepth:n.peakQueueDepth,eventQueueTimeSummary:n.eventQueueTimeSummary,layout:{laneCount:a.laneCount,laneLengthMetres:a.laneLengthMetres,sufficient:d.sufficient,combinedLaneCapacity:d.combinedLaneCapacity,headroomFinishers:d.headroomFinishers,shortfallFinishers:d.shortfallFinishers},modelRecommendation:u,layoutMatchesModelRecommendation:f,finishLineBackupDelays:n.finishLineBackupDelays,tokenSupplyGaps:n.tokenSupplyGaps}));let g=a.laneCount>1?n.batchMarkerMoments.length:void 0,_=e.querySelector(`#finish-funnel-layout-setup-mount`);_&&(_.innerHTML=aa({laneCount:a.laneCount,laneLengthMetres:a.laneLengthMetres,cordonStakeSpacingMetres:r.cordonStakeSpacingMetres,batchMarkerCardsNeeded:g}));let v=e.querySelector(`#finish-funnel-chart-selected-moment`);v&&(v.textContent=`Selected moment: ${V(l)}`);let y=f?void 0:u.combinedLaneCapacity,b=e.querySelector(`#finish-funnel-queue-chart`);b&&co(b,n.queueDepthOverTime,{peakQueueDepth:n.peakQueueDepth,layoutQueueCapacity:d.combinedLaneCapacity,modelRecommendationQueueCapacity:y,selectedMomentSeconds:l,batchMarkerMoments:n.batchMarkerMoments});let x=e.querySelector(`#finish-funnel-chart-legend-mount`);x&&(x.innerHTML=to(eo({layoutQueueCapacity:d.combinedLaneCapacity,modelRecommendationQueueCapacity:y,batchMarkerMomentCount:n.batchMarkerMoments.length}),{legendId:`finish-funnel-chart-legend`}));let w=an({finishers:o,finishTokensSettings:i,momentSeconds:l,laneCount:a.laneCount,laneLengthMetres:a.laneLengthMetres,decelerationZoneMetres:r.decelerationZoneMetres,finisherSpacingMetres:r.finisherSpacingMetres}),T=e.querySelector(`#finish-funnel-queue-moment-heading`);T&&(T.textContent=oo(w.queueDepth));let E=e.querySelector(`#finish-funnel-queue-summary-mount`);return E&&(E.innerHTML=ao(w.queueMomentSummary)),{chartTimeRange:c,momentSeconds:l,finishFunnelMarkupByPosition:B(w.finishers)}}function J(e,t){let n=Number(e.value);return Number.isFinite(n)?n:t}function Y(e,t){let n=e.querySelector(`#${t}`);if(!n)throw Error(`Userscript panel input not found: ${t}`);return n}function es(e){return{persisted:{tokensPerMinutePerVolunteer:J(Y(e,q.tokensPerMinute),n.tokensPerMinutePerVolunteer),tokenSupplyBatchSize:J(Y(e,q.tokenSupplyBatchSize),n.tokenSupplyBatchSize),tokenSupplyFetchDelaySeconds:J(Y(e,q.tokenSupplyFetchDelay),n.tokenSupplyFetchDelaySeconds),maximumLaneLengthMetres:J(Y(e,q.maximumLaneLength),30),maximumLaneCount:J(Y(e,q.maximumLaneCount),1),decelerationZoneMetres:J(Y(e,q.decelerationZone),5),finisherSpacingMetres:J(Y(e,q.finisherSpacing),.75),cordonStakeSpacingMetres:Math.max(1,J(Y(e,q.cordonStakeSpacing),5))},layoutRaw:{laneCount:J(Y(e,q.layoutLaneCount),1),laneLengthMetres:J(Y(e,q.layoutLaneLength),30)},finisherSpacingRaw:Y(e,q.finisherSpacing).value}}function X(e,t){Y(e,q.layoutLaneCount).value=String(t.laneCount),Y(e,q.layoutLaneLength).value=String(t.laneLengthMetres)}function ts(e,t){let n=Y(e,q.finisherSpacing);n.max=t.max,n.value=t.value}function ns(e,t){let n=e.querySelector(`#${q.resetToModelRecommendation}`);n&&(n.hidden=!t)}function rs(e,t){Y(e,q.finisherSpacing).max=t}function is(e,t){Y(e,q.volunteerCount).value=String(t)}function as(e,{seconds:t,overridden:n}){let r=Y(e,q.tokenSupplyFetchDelay);r.value=String(t),r.readOnly=n,n?r.setAttribute(`aria-readonly`,`true`):r.removeAttribute(`aria-readonly`)}var Z=`finish-funnel-panel`;function Q(e,t){return dn({persisted:e,volunteers:t})}function os({analysis:e,persisted:t,finishTokensSettings:n,layout:r,finishers:i,momentSeconds:a}){return{analysis:e,persisted:t,finishTokensSettings:n,layout:r,finishers:i,momentSeconds:a}}function ss(e){let{document:t,table:n,finishers:r,volunteers:i,storage:o,storageKey:s}=e;di(t);let c=ln(i),l=Q(e.persisted,i),u=t.querySelector(`#${Z}`);u||(u=t.createElement(`section`),u.id=Z,u.className=`finish-funnel-panel`,u.innerHTML=ui({persisted:e.persisted,layout:e.layout,volunteerCount:l.volunteerCount,fetchDelayOverridden:c}),n.parentElement?.insertAdjacentElement(`beforebegin`,u));let d={minTimeSeconds:0,maxTimeSeconds:0},f=e.momentSeconds??0,p=new Map,m=!1,h=``,g,_=e.layout,v=e.persisted,y=l,b=[],x=()=>{if(!m){m=!0;try{cr(n,p)}finally{m=!1}}},S=e=>{o&&s&&a(o,s,e)},C=({resetMoment:e=!1,forceSyncFinisherSpacing:t=!1,preserveLayoutAssumptions:n=!1}={})=>{let a=es(u);v=a.persisted,y=Q(v,i),is(u,y.volunteerCount),as(u,{seconds:y.tokenSupplyFetchDelaySeconds,overridden:c});let o=ii({finishers:r,persisted:v,finishTokensSettings:y,layoutRaw:a.layoutRaw,finisherSpacingRaw:a.finisherSpacingRaw,previousSettingsStateKey:h});h=o.settingsStateKey,g=o.analysis,_=o.layout,X(u,_);let s=u.querySelector(`#${q.finisherSpacing}`);s&&(rs(u,o.syncedFinisherSpacing.max),n||(t||o.layoutResynced||re(s.value,o.syncedFinisherSpacing))&&(ts(u,o.syncedFinisherSpacing),v={...v,finisherSpacingMetres:o.finisherSpacingMetres}));let l=g.recommendedFunnelLayout??{laneCount:_.laneCount,laneLengthMetres:_.laneLengthMetres,sufficient:!0,combinedLaneCapacity:0,headroomFinishers:0,shortfallFinishers:0};ns(u,!ni(_,l)),(e||o.layoutResynced)&&(f=W(g.queueDepthOverTime,g.peakQueueDepth));let m=uo(u,os({analysis:g,persisted:v,finishTokensSettings:y,layout:_,finishers:r,momentSeconds:f}));d=m.chartTimeRange,f=m.momentSeconds,p=m.finishFunnelMarkupByPosition,S(v),x()};C({resetMoment:e.momentSeconds===void 0});let w=u.querySelector(`#finish-funnel-queue-chart`),T=u.querySelector(`#finish-funnel-chart-wrap`);b.push(w?ei({canvas:w,getRange:()=>d,getMoment:()=>f,getBatchMarkerMoments:()=>g?.batchMarkerMoments??[],onMomentChange:e=>{f=e,C()}}):()=>{}),b.push(T instanceof HTMLElement?dr(T,()=>{C()}):()=>{}),b.push(ur(n,()=>{x()}));let E=[q.tokensPerMinute,q.tokenSupplyBatchSize,q.tokenSupplyFetchDelay,q.decelerationZone,q.finisherSpacing,q.maximumLaneLength,q.maximumLaneCount];for(let e of E){let t=u.querySelector(`#${e}`);if(!t||t.readOnly)continue;let n=()=>C({resetMoment:!0});t.addEventListener(`input`,n),b.push(()=>t.removeEventListener(`input`,n))}let D=u.querySelector(`#${q.cordonStakeSpacing}`);if(D){let e=()=>C();D.addEventListener(`input`,e),b.push(()=>D.removeEventListener(`input`,e))}let O=u.querySelector(`#${q.finisherSpacing}`);if(O){let e=()=>C({forceSyncFinisherSpacing:!0});O.addEventListener(`blur`,e),b.push(()=>O.removeEventListener(`blur`,e))}for(let e of[q.layoutLaneCount,q.layoutLaneLength]){let t=u.querySelector(`#${e}`);if(!t)continue;let n=()=>C({preserveLayoutAssumptions:!0});t.addEventListener(`input`,n),b.push(()=>t.removeEventListener(`input`,n))}let k=u.querySelector(`#${q.resetToModelRecommendation}`);if(k){let e=()=>{let e=es(u),t=Q(e.persisted,i),n=L({finishers:r,finishTokensSettings:t,decelerationZoneMetres:e.persisted.decelerationZoneMetres,finisherSpacingMetres:e.persisted.finisherSpacingMetres,maximumLaneCount:e.persisted.maximumLaneCount,maximumLaneLengthMetres:e.persisted.maximumLaneLengthMetres,laneCount:e.layoutRaw.laneCount,laneLengthMetres:e.layoutRaw.laneLengthMetres});n.recommendedFunnelLayout!==void 0&&X(u,{laneCount:n.recommendedFunnelLayout.laneCount,laneLengthMetres:n.recommendedFunnelLayout.laneLengthMetres}),C()};k.addEventListener(`click`,e),b.push(()=>k.removeEventListener(`click`,e))}return{momentSeconds:f,setMomentSeconds:e=>{f=e,C()},disconnect:()=>{for(let e of b)e()}}}function cs(e){return e.querySelector(`table.Results-table.js-ResultsTable`)!==null}function ls(e){try{let t=new URL(e);return/parkrun/i.test(t.hostname)&&/\/results\/[^/]+\/?$/i.test(t.pathname)}catch{return!1}}function us(e,t){return ls(e)&&cs(t)}var ds=`finish-funnel-analyse-button`,ec=`Hide Finish Funnel`,$=`Analyse finish funnel`;function tc(e,{onActivate:t,onDeactivate:n,isActive:r=!1,pageUrl:i=e.location.href}){if(!us(i,e))return;let a=e.querySelector(`table.Results-table.js-ResultsTable`);if(!a)return;let o=e.querySelector(`#${ds}`);return o||(o=e.createElement(`button`),o.id=ds,o.type=`button`,o.className=`finish-funnel-analyse-button`,a.parentElement?.insertAdjacentElement(`beforebegin`,o)),o.textContent=r?ec:$,o.onclick=()=>{o?.textContent===`Hide Finish Funnel`?n():t()},o}function nc(e,{persisted:t,momentSeconds:n,storage:r,storageKey:i}){let a=ir(e,{persisted:t,momentSeconds:n});if(!a)return;let{table:o,finishers:s,volunteers:c,layout:l,analysis:u,momentSeconds:d}=a,f=ss({document:e,table:o,finishers:s,volunteers:c,persisted:t,layout:l,storage:r,storageKey:i,momentSeconds:d}),p=e.querySelector(`#finish-funnel-analyse-button`);return p&&(p.textContent=ec),{finishers:s,volunteers:c,analysis:u,momentSeconds:f.momentSeconds,disconnect:()=>{f.disconnect()}}}function rc(n,{pageUrl:a,storage:o,momentSeconds:s}){let c=e(a),l=c?t(c):void 0;return nc(n,{persisted:l?i(o,l):{...r},momentSeconds:s,storage:o,storageKey:l})}function ic(e){let t=e.querySelector(`table.Results-table.js-ResultsTable`);t&&lr(t),e.querySelector(`#${Z}`)?.remove();let n=e.querySelector(`#finish-funnel-analyse-button`);n&&(n.textContent=$)}(function(e,{pageUrl:t=e.location.href,storage:n=window.localStorage}={}){let r;tc(e,{pageUrl:t,isActive:!1,onActivate:()=>{r=rc(e,{pageUrl:t,storage:n})},onDeactivate:()=>{r?.disconnect(),ic(e),r=void 0}})})(document)})();