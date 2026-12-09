// Inline script run from <head>, before first paint, to keep the host's corner
// "Edit with …" badge out of the product. It installs a stylesheet for the known
// badge ids and a MutationObserver that hides the badge the instant it is
// inserted (observer callbacks run before the browser paints), plus a fast
// sweep for the first seconds to catch a badge whose shadow root fills in
// late. A hidden element (display:none) cannot be seen or clicked.
export const BADGE_GUARD_SCRIPT = `(function(){
try{
var css='#lovable-badge,#lovable-badge-close,[id^="lovable-badge"],[data-lovable-badge]{display:none!important;visibility:hidden!important;pointer-events:none!important}';
var st=document.createElement('style');st.setAttribute('data-badge-guard','1');st.textContent=css;
(document.head||document.documentElement).appendChild(st);
function bad(el){
  if(!el||el.nodeType!==1||el.id==='root'||el.hasAttribute('data-badge-hidden'))return false;
  var t=((el.textContent||'')+' '+(el.shadowRoot&&el.shadowRoot.textContent||'')+' '+(el.getAttribute('aria-label')||'')+' '+(el.getAttribute('title')||'')).toLowerCase();
  if(t.length>400||!/edit with|lovable/.test(t))return false;
  var cs=getComputedStyle(el);if(cs.position!=='fixed')return false;
  var r=el.getBoundingClientRect();
  return r.right>innerWidth-260&&r.bottom>innerHeight-160&&r.width<320;
}
function hide(el){el.style.setProperty('display','none','important');el.setAttribute('data-badge-hidden','1');}
function sweep(){var c=document.body&&document.body.children;if(!c)return;for(var i=0;i<c.length;i++){try{if(bad(c[i]))hide(c[i]);}catch(e){}}}
new MutationObserver(function(ms){
  for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){try{if(bad(a[j]))hide(a[j]);}catch(e){}}}
  sweep();
}).observe(document.documentElement,{childList:true,subtree:true});
var n=0;(function tick(){sweep();if(++n<900)requestAnimationFrame(tick);})();
setInterval(sweep,2000);
}catch(e){}
})();`;
