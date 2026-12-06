/* yz-promo-footer v11 */
(function(){"use strict";
if(window.__yzPromoInit)return;window.__yzPromoInit=1;

try{if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return}catch(e){}
var LINES=["想請亞澤喝杯咖啡嗎？","謝謝你來玩墨文。"];
var CSS="@keyframes yzIdle{0%,55%,100%{transform:translateY(0)}62%{transform:translateY(-4px)}70%{transform:translateY(0)}78%{transform:translateY(-2px)}84%{transform:translateY(0)}}"+
".yz-idle{animation:yzIdle 2.6s ease-in-out infinite}"+
"@keyframes yzHop{0%,100%{transform:translateY(0)}20%{transform:translateY(-6px) scale(1.04)}40%{transform:translateY(0) scale(1)}55%{transform:translateY(-3px)}70%{transform:translateY(0)}}"+
".yz-hop{animation:yzHop .9s cubic-bezier(.36,.07,.19,.97)}"+
".yz-bubble{position:fixed;z-index:2147483000;max-width:200px;padding:6px 11px;border-radius:14px;background:var(--paper-light);color:var(--ink-2);border:1px solid rgba(0,0,0,.1);box-shadow:0 4px 14px rgba(0,0,0,.18);font:13px/1.5 var(--mincho);pointer-events:none;opacity:0;transform:translateY(5px);transition:opacity .25s ease,transform .25s ease}"+
".yz-bubble.yz-on{opacity:1;transform:translateY(0)}"+
".yz-bubble::after{content:'';position:absolute;left:var(--yz-tail,50%);margin-left:-6px;border:6px solid transparent}"+
".yz-bubble.yz-above::after{bottom:-6px;border-bottom:0;border-top:6px solid var(--paper-light)}"+
".yz-bubble.yz-below::after{top:-6px;border-top:0;border-bottom:6px solid var(--paper-light)}";
var bubble,anchor;
function addCss(){if(document.getElementById("yz-promo-css"))return;var s=document.createElement("style");s.id="yz-promo-css";s.textContent=CSS;document.head.appendChild(s)}
function inFooter(el){try{return !!(el.closest&&el.closest('footer,nav,[class*="footer"],[id*="footer"]'))}catch(e){return false}}
function findAnchor(){var as=document.querySelectorAll('a[href*="buymeacoffee.com/yazelin"]');if(!as.length)return null;
var vis=[],i,r;for(i=0;i<as.length;i++){r=as[i].getBoundingClientRect();if(r.width||r.height)vis.push(as[i])}
var pool=vis.length?vis:[].slice.call(as);
for(i=0;i<pool.length;i++)if(inFooter(pool[i]))return pool[i];
return pool[pool.length-1]}
function hop(){anchor.classList.remove("yz-hop");void anchor.offsetWidth;anchor.classList.add("yz-hop")}
var shown=0,MAX_SHOWS=3;
function say(){if(document.hidden||!anchor||shown>=MAX_SHOWS)return;var r=anchor.getBoundingClientRect();if(!r.width&&!r.height)return;if(r.bottom<0||r.top>innerHeight)return;shown++;
bubble.textContent=LINES[Math.floor(Math.random()*LINES.length)];
bubble.classList.remove("yz-on","yz-above","yz-below");
bubble.style.left="0px";bubble.style.top="0px";
var bw=bubble.offsetWidth,bh=bubble.offsetHeight,cx=r.left+r.width/2;
var left=Math.max(8,Math.min(cx-bw/2,innerWidth-bw-8));
var above=r.top-bh-12>=8;
bubble.style.left=left+"px";
bubble.style.top=(above?r.top-bh-12:r.bottom+12)+"px";
bubble.classList.add(above?"yz-above":"yz-below");
bubble.style.setProperty("--yz-tail",Math.max(12,Math.min(cx-left,bw-12))+"px");
hop();
requestAnimationFrame(function(){bubble.classList.add("yz-on")});
setTimeout(function(){bubble.classList.remove("yz-on")},4200)}
function bindAnchor(){anchor=findAnchor();if(!anchor)return false;
try{if(getComputedStyle(anchor).display==="inline")anchor.style.display="inline-block"}catch(e){}
anchor.classList.add("yz-idle");
anchor.addEventListener("animationend",function(e){if(e.animationName==="yzHop")anchor.classList.remove("yz-hop")});
return true}
function start(){addCss();if(!bindAnchor())return false;
var app=document.getElementById("app");
if(app)new MutationObserver(function(){if(!anchor||!anchor.isConnected)bindAnchor()}).observe(app,{childList:true});
bubble=document.createElement("div");bubble.className="yz-bubble";bubble.setAttribute("aria-hidden","true");document.body.appendChild(bubble);
window.__yzPromo=say;
(function loop(first){if(shown>=MAX_SHOWS)return;setTimeout(function(){say();loop(false)},first?18e3+Math.random()*12e3:9e4+Math.random()*9e4)})(true);
return true}
function boot(){var tries=0;(function t(){if(start())return;if(++tries<20)setTimeout(t,1500)})()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
