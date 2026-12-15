/* Runs in <head> so saved display settings apply before the page is drawn. */
(function(){var d=document.documentElement,p={},mm=function(q){return window.matchMedia&&matchMedia(q).matches};d.classList.add("has-js");
try{p=JSON.parse(localStorage.getItem("csitm-display"))||{}}catch(e){}
if(!p.colour&&mm("(prefers-contrast: more)"))p.colour="contrast";
if(!p.motion&&mm("(prefers-reduced-motion: reduce)"))p.motion="off";
window.csitmApply=function(p){["size","colour","space"].forEach(function(k){var def={size:"100",colour:"light",space:"normal"}[k];
 if(p[k]&&p[k]!==def)d.setAttribute("data-"+k,p[k]);else d.removeAttribute("data-"+k)});
 d.classList.toggle("still",p.motion==="off");d.classList.toggle("mo",p.motion!=="off");
 d.classList.toggle("big-t",p.size==="150"||p.size==="200"||(p.size==="125"&&innerWidth<1200))};
window.csitmPrefs=p;csitmApply(p)})();
/* Moving between pages, in browsers that support it: the picture on the card you pressed grows into the photo at the top of the
   page it opens, and shrinks back when you return. Other browsers simply open the page. */
(function(){var d=document,last=null,file=function(u){return u?(new URL(u,location.href).pathname.split("/").pop()||"index.html"):""};
d.addEventListener("click",function(e){last=e.target.closest?e.target.closest("a[href]"):null},true);
function pic(u){var f=file(u),a=null;if(last&&file(last.href)===f)a=last;else if(f)[].some.call(d.querySelectorAll('main a[href^="'+f+'"]'),function(x){var r=x.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&x.querySelector(".im,.pim")){a=x;return true}});
 var p=a&&a.querySelector(".im,.pim");return p||(/^(project|event)-/.test(file(location.href))&&/^(projects|events|media|index|)(\.html)?$/.test(f)?d.querySelector(".phead .cut"):null)}
function tag(el,vt){if(!el)return;el.style.viewTransitionName="art";vt.finished.then(function(){el.style.viewTransitionName=""},function(){el.style.viewTransitionName=""})}
addEventListener("pageswap",function(e){if(e.viewTransition&&e.activation&&e.activation.entry)tag(pic(e.activation.entry.url),e.viewTransition)});
addEventListener("pagereveal",function(e){var n=window.navigation&&navigation.activation;if(!e.viewTransition||!n||!n.from)return;last=null;var f=file(n.from.url),el=null;
 if(/^(project|event)-/.test(file(location.href))&&/^(projects|events|media|index)/.test(f)){el=d.querySelector(".phead .cut");if(el)d.documentElement.classList.add("vt-art")}else el=pic(n.from.url);tag(el,e.viewTransition)})})();
