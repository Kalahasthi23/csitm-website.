(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---------- motion: shared parts ----------
   Styles are in the MOTION block of site.css. mo() is false when the device asks for less motion; then everything changes at once. */
var R=document.documentElement,OUT="cubic-bezier(.16,1,.3,1)",IO="cubic-bezier(.45,0,.1,1)";
function mo(){return R.classList.contains("mo")&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)&&!!Element.prototype.animate}
/* open or close a block by height; "done" runs when it has finished, also if it is interrupted */
function slide(el,open,done){if(el._s){el._s.onfinish=null;el._s.cancel()}
 var c=getComputedStyle(el),full={height:el.offsetHeight+"px",paddingTop:c.paddingTop,paddingBottom:c.paddingBottom,opacity:1},none={height:"0px",paddingTop:"0px",paddingBottom:"0px",opacity:0};
 el.style.overflow="clip";el._s=el.animate(open?[none,full]:[full,none],{duration:open?520:340,easing:open?OUT:IO});
 el._s.onfinish=function(){el._s=null;el.style.overflow="";if(done)done()}}
/* keep the pressed row exactly where the finger is while panels above it open or close; then, if the new panel is mostly off screen, bring it up */
function hold(b,panel){var top=b.getBoundingClientRect().top,t0=performance.now(),was=R.style.overflowAnchor;R.style.overflowAnchor="none";
 (function f(now){var d=b.getBoundingClientRect().top-top;if(Math.abs(d)>.5)scrollBy({top:d,behavior:"instant"});
  if(now-t0<560){requestAnimationFrame(f);return}R.style.overflowAnchor=was;
  var r=panel.getBoundingClientRect(),h=$("header"),lim=(h&&getComputedStyle(h).position==="sticky"?h.offsetHeight:0)+10,y=b.getBoundingClientRect().top;
  if(y<lim||(r.bottom>innerHeight&&y>innerHeight*.45))scrollTo({top:scrollY+y-lim,behavior:"smooth"})})(t0)}
/* split a heading or statement into words for its entrance, then put the original text back. Once the heading font has loaded, the line
   breaks are measured first and held, so no word changes place; before that, words wrap freely and follow the font when it arrives.
   Very large text, and words too long for their line, rise as one piece instead. */
var FONT='600 1em "Source Serif 4"';function fontReady(){try{return !document.fonts||document.fonts.check(FONT)}catch(e){return true}}
function words(el,t0,each){if(el._w)return;t0=t0||0;var html=el.innerHTML,n=0,walk=document.createTreeWalker(el,4),list=[],x,last=null,r=document.createRange(),whole=R.classList.contains("big-t"),lock=fontReady();
 while((x=walk.nextNode()))if(x.data.trim()&&!x.parentElement.closest(".vh"))list.push(x);
 var parts=list.map(function(t){var at=0,out=[];t.data.split(/([ \n\t]+)/).forEach(function(s){if(!s)return;if(/^[ \n\t]+$/.test(s)){at+=s.length;out.push(" ");return}
  (s.match(/[^-–—]*[-–—]+|[^-–—]+$/g)||[s]).forEach(function(p){r.setStart(t,at);r.setEnd(t,at+p.length);var q=r.getClientRects(),a=q[0],z=q[q.length-1];at+=p.length;if(!a)return;if(z.top>a.top+a.height*.6)whole=true;
   out.push({p:p,br:lock&&last!==null&&a.top>last+a.height*.5});last=a.top})});return out});
 if(whole||!parts.length){el.animate([{opacity:0,transform:"translateY(1.2rem)"},{opacity:1,transform:"none"}],{duration:900,easing:OUT,delay:t0,fill:"backwards"});return}
 list.forEach(function(t,k){var f=document.createDocumentFragment();parts[k].forEach(function(s){if(s===" "){f.append(" ");return}if(s.br)f.append(document.createElement("br"));
  var w=document.createElement("span"),i=document.createElement("span");w.className="w";i.style.setProperty("--i",n++);i.textContent=s.p;w.append(i);f.append(w)});t.replaceWith(f)});
 if(lock)el.style.whiteSpace="nowrap";el.style.setProperty("--t0",t0+"ms");el._w=true;
 setTimeout(function(){el.innerHTML=html;el.style.whiteSpace="";el.style.removeProperty("--t0");el._w=false},t0+n*(each||48)+1050)}

/* Display settings */
var dbtn=$("#dbtn"),panel=$("#dpanel"),form=$("form",panel),prefs=window.csitmPrefs||{};
function save(){try{localStorage.setItem("csitm-display",JSON.stringify(prefs))}catch(e){}}
function show(o){dbtn.setAttribute("aria-expanded",o);if(!mo()){panel.hidden=!o;return}if(o){panel.hidden=false;slide(panel,true)}else if(!panel.hidden)slide(panel,false,function(){panel.hidden=true})}
Object.keys(prefs).forEach(function(k){var r=$('input[name="'+k+'"][value="'+prefs[k]+'"]',form);if(r)r.checked=true});
dbtn.addEventListener("click",function(){show(dbtn.getAttribute("aria-expanded")!=="true")});
$("#dclose").addEventListener("click",function(){show(false);dbtn.focus()});
panel.addEventListener("keydown",function(e){if(e.key==="Escape"){show(false);dbtn.focus()}});
form.addEventListener("change",function(e){prefs[e.target.name]=e.target.value;csitmApply(prefs);save()});
form.addEventListener("reset",function(){prefs={size:"100",colour:"light",space:"normal",motion:prefs.motion};csitmApply(prefs);save()});
form.addEventListener("submit",function(e){e.preventDefault()});

/* When an open panel above closes, the one just chosen can jump off the top of the screen. Bring it back. */
function keepInView(b){var h=$("header"),y=0,n=b;while(n){y+=n.offsetTop;n=n.offsetParent}var top=y-scrollY,lim=(h&&getComputedStyle(h).position==="sticky"?h.offsetHeight:0)+8;
 if(top<lim||top>innerHeight-80)scrollTo({top:scrollY+top-lim,behavior:mo()?"smooth":"auto"})}

/* Menu on small screens */
var mbtn=$("#mbtn"),menu=$("#menu");
$$("li",menu).forEach(function(l,i){l.style.setProperty("--i",i)});
function setMenu(o){var was=mbtn.getAttribute("aria-expanded")==="true";mbtn.setAttribute("aria-expanded",o);if(!mo()||o===was){menu.classList.toggle("open",o);return}if(o){menu.classList.add("open");slide(menu,true)}else slide(menu,false,function(){menu.classList.remove("open")})}
mbtn.addEventListener("click",function(){setMenu(mbtn.getAttribute("aria-expanded")!=="true")});
menu.addEventListener("keydown",function(e){if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);mbtn.focus()}});
document.addEventListener("click",function(e){if(menu.classList.contains("open")&&!e.target.closest("header"))setMenu(false)});

/* Featured speakers: a carousel that moves on its own every few seconds, with a Pause button. It stays still on devices set to reduce motion. */
$$("[data-car]").forEach(function(c){var t=$(".car-t",c),p=$("[data-cp]",c),n=$("[data-cn]",c),a=$("[data-cauto]",c),timer=null,held=false,seen=!("IntersectionObserver" in window),
 w=function(){var li=$("li",t);return li?li.getBoundingClientRect().width+16:300},
 go=function(d){var max=t.scrollWidth-t.clientWidth-2;if(d>0&&t.scrollLeft>=max)t.scrollTo({left:0,behavior:"smooth"});else t.scrollBy({left:d*w(),behavior:"smooth"})},
 calm=document.documentElement.classList.contains("still")||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),
 run=function(){clearInterval(timer);if(!held&&!calm&&seen)timer=setInterval(function(){if(!$("dialog[open]"))go(1)},4200)},stop=function(){clearInterval(timer)};
 p.addEventListener("click",function(){go(-1)});n.addEventListener("click",function(){go(1)});
 t.addEventListener("keydown",function(e){if(e.target!==t)return;if(e.key==="ArrowRight"){e.preventDefault();go(1)}if(e.key==="ArrowLeft"){e.preventDefault();go(-1)}});
 if(!calm){a.hidden=false;a.addEventListener("click",function(){held=!held;a.setAttribute("aria-pressed",held);a.textContent=held?"Play":"Pause";held?stop():run()});
  c.addEventListener("mouseenter",stop);c.addEventListener("mouseleave",run);c.addEventListener("focusin",stop);c.addEventListener("focusout",function(e){if(!c.contains(e.relatedTarget))run()});if(!seen)new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;run()},{threshold:.35}).observe(c);run()}});

/* page opening */
if(mo()){var h1=$(".hero h1,.phead h1");if(h1){var wait=$(".hero")?420:140,begun=performance.now(),up=false,start=function(){if(up)return;up=true;h1.style.opacity="";words(h1,Math.max(0,wait-(performance.now()-begun)))};
  if(fontReady())start();else{h1.style.opacity=0;document.fonts.load(FONT).then(start,start);setTimeout(start,450)}}
 var circ=$(".circ");if(circ){var sig=circ.cloneNode(true);sig.classList.add("sig");$(".circ-n",sig).remove();var g=$("g",sig);$$("path",g).forEach(function(p,i){if(i%2)p.remove()});circ.after(sig)}}

/* scroll: each thing arrives once. Things that reach the screen together follow one another. */
if("IntersectionObserver" in window&&mo()){
 var KIND={"r-card":".card,.proj,.ecard,.testi>li,.frames>li,.car-t>li,.ways>li,.pics>figure,.pics>li,.chair","r-left":".pubs>li,.steps>li,.minis>li,.whos>li,.news li,.fa h3,.accs>details,.smap>li,.tickets>li","r-pic":".wall>li,.film","r-none":".voice",
  "":"main h2,.band .lead,.state,.quote,.nums>li,.vals>div,.pil,.cf,.ra,.strip-k,.strip .more,.filters,.evb .ev-h,.prose>p,.prose>.more,.side,.ph-note,.car-c,.fa>li:first-child .fa-p,.voice-b>.ph-note,.voice-b>.voice-n,.voice-b>.btns,.cols>li,.band .wrap>.more,.band .wrap>.btns,.next,.cmsg-p,.cmsg-t>p,.two>div:not(.prose),.f-grid>*"};
 var reveal=function(x,d){if(!x.classList.contains("rv")||x.classList.contains("in"))return;x.style.setProperty("--d",d+"ms");x.classList.add("in");
   if(x.matches("h2.big"))words(x,d);else if(x.matches(".state,.quote")&&!$(".w",x)){x.classList.add("read");words($("blockquote p",x)||x,d,20)}
   setTimeout(function(){x.classList.remove("rv","in","r-card","r-left","r-pic","r-none");x.style.removeProperty("--d")},d+1900)},
 vio=new IntersectionObserver(function(es){var on=es.filter(function(e){return e.isIntersecting}).sort(function(a,b){var p=a.boundingClientRect,q=b.boundingClientRect;return Math.abs(p.top-q.top)>24?p.top-q.top:p.left-q.left});
  on.forEach(function(e,i){vio.unobserve(e.target);reveal(e.target,Math.min(i*70,630))});
  on.forEach(function(e){if(e.target.matches(".car-t>li"))$$("li",e.target.parentElement).forEach(function(l,i){reveal(l,Math.min(i*70,420))})})},{rootMargin:"0px 0px -8% 0px"});
 Object.keys(KIND).forEach(function(k){$$(KIND[k]).forEach(function(x){
  if(x.classList.contains("rv")||x.closest(".phead,.hero,dialog,details:not([open])")||x.parentElement.closest(".fa-p,.pl-b")||(k===""&&x.parentElement.closest(".rv:not(.r-none)")))return;
  x.classList.add("rv");if(k)x.classList.add(k);vio.observe(x)})});
 /* nothing stays hidden from someone moving by keyboard or jumping to a link */
 document.addEventListener("focusin",function(e){for(var n=e.target;n&&n.classList;n=n.parentElement)if(n.classList.contains("rv"))reveal(n,0)})}
R.classList.add("mo-go");

/* numbers count up as they arrive */
if("IntersectionObserver" in window&&mo()){var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);var el=e.target,txt=el.textContent,m=txt.match(/^(\d+)(\+?)$/),to=+m[1],from=to>=1900?to-30:0,t0=null;
  el.setAttribute("aria-label",txt);var step=function(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/1500);el.textContent=Math.round(from+(to-from)*(1-Math.pow(1-k,4)))+m[2];if(k<1)requestAnimationFrame(step)};el.textContent=from+m[2];requestAnimationFrame(step)})},{threshold:.6});
 $$(".nums strong").forEach(function(n){if(/^\d+\+?$/.test(n.textContent))cio.observe(n)})}

/* reading progress, the compact header, and the drift of the top photo */
var bar=document.createElement("div");bar.className="prog";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
var hp=$(".hero-p img,.phead .cut>img"),tick=false;
function onScroll(){tick=false;var max=R.scrollHeight-R.clientHeight,y=R.scrollTop,b=document.body.classList;bar.style.transform="scaleX("+(max>0?y/max:0)+")";
 if(y>180)b.add("scrolled");else if(y<60)b.remove("scrolled");if(hp&&y<900&&mo())hp.style.setProperty("--py",(y*.18).toFixed(1)+"px")}
addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();

/* "Read more" and other folding sections */
$$("details").forEach(function(d){var s=$("summary",d);if(!s)return;s.addEventListener("click",function(e){if(!mo())return;e.preventDefault();
 var from=d.offsetHeight,opening=!d.open||d.classList.contains("shut"),to,a;if(d._s){d._s.onfinish=null;d._s.cancel()}
 d.classList.remove("shut");if(opening){d.open=true;to=d.offsetHeight}else{d.open=false;to=d.offsetHeight;d.open=true;d.classList.add("shut")}
 d.style.overflow="clip";a=d._s=d.animate([{height:from+"px"},{height:to+"px"}],{duration:opening?560:380,easing:opening?OUT:IO});
 $$(":scope>:not(summary)",d).forEach(function(c){if(opening)c.animate([{opacity:0,transform:"translateY(-.6rem)"},{opacity:1,transform:"none"}],{duration:480,easing:OUT,delay:60,fill:"backwards"});else c.animate([{opacity:1},{opacity:0}],{duration:240,fill:"forwards"}).id="fade"});
 a.onfinish=function(){d._s=null;d.style.overflow="";if(!opening){d.open=false;d.classList.remove("shut")}$$(":scope>*",d).forEach(function(c){c.getAnimations().forEach(function(n){if(n.id==="fade")n.cancel()})})}})});

/* Five pillars. Side by side, the columns widen and narrow; stacked, they fold. */
$$(".pil").forEach(function(p){var its=$$(".pil>li",p),run=[];
 p.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var to=b.closest(".pil>li"),from=its.filter(function(l){return l.classList.contains("open")})[0];if(to===from)return;
  var set=function(){its.forEach(function(l){var on=l===to;l.classList.remove("shut");l.classList.toggle("open",on);$("button",l).setAttribute("aria-expanded",on)})},pb=$(".pl-b",to),old=$(".pl-b",from);
  if(!mo()){set();keepInView(b);return}
  p.classList.add("now");
  if(getComputedStyle(p).flexDirection!=="row"){hold(b,pb);set();slide(pb,true);from.classList.add("shut");slide(old,false,function(){from.classList.remove("shut")});return}
  var g0=its.map(function(l){return getComputedStyle(l).flexGrow}),h0=p.offsetHeight,t0=$(".pl-h",to).getBoundingClientRect();
  run.forEach(function(a){a.onfinish=null;a.cancel()});run=[];its.forEach(function(l){$(".pl-b",l).style.width=$("h3",l).style.width="";l.style.overflow=""});set();
  var w=to.clientWidth,h1=p.offsetHeight,lh=to.getBoundingClientRect(),t1=$(".pl-h",to).getBoundingClientRect(),o={duration:780,easing:OUT};
  pb.style.width=$("h3",to).style.width=w+"px";its.forEach(function(l,i){l.style.overflow="clip";run.push(l.animate([{flexGrow:g0[i]},{flexGrow:getComputedStyle(l).flexGrow}],o))});
  run.push(p.animate([{height:h0+"px"},{height:h1+"px"}],o));
  run.push($(".pl-h",to).animate([{transform:"translateY("+(t0.top-t1.top)+"px)"},{transform:"none"}],o));
  run.push($(".pl-h",from).animate([{opacity:0},{opacity:0,offset:.3},{opacity:1}],o));
  run[0].onfinish=function(){its.forEach(function(l){l.style.overflow=$(".pl-b",l).style.width=$("h3",l).style.width=""})}})});

/* Team slider. The middle card faces you and can be opened; the others turn away to each side. On a touch screen the cards
   follow the finger. It moves on every 4.6 seconds unless motion is reduced or it is off screen; Pause stops it, and pointing at it
   or focusing inside it holds it. Large text sizes keep the plain grid. */
$$("[data-cf]").forEach(function(c){if(R.classList.contains("big-t"))return;
 var it=$$(".cf-i",c),d=$$("[data-cfi]",c),st=$("[data-cfs]",c),pp=$("[data-cfpp]",c),n=it.length,k=0,first=true,timer=null,held=false,user=false,seen=!("IntersectionObserver" in window);if(n<2)return;
 var calm=!mo();c.classList.add("on");$(".cf-n",c).hidden=false;if(calm)pp.hidden=true;
 /* position, size, strength and turn at 0, 1, 2 and 3 steps from the middle */
 var X=calm?[0,.555,.86,1]:[0,.6,.98,1.15],S=[1,.84,.68,.5],O=[1,.85,.5,0],T=[0,24,34,42],at=function(a,v){v=Math.min(v,3);var i=Math.min(2,Math.floor(v));return a[i]+(a[i+1]-a[i])*(v-i)};
 function size(){var cw=c.clientWidth,w=cw<560?Math.min(176,cw*.5):cw<900?220:250;c.style.setProperty("--cfw",w+"px");c.style.setProperty("--cfh",(w+165)+"px");return w*Math.max(1,Math.min(1.55,cw/(w*3.3)))}
 var W=size();
 function place(f){it.forEach(function(i,x){var o=((x-f)%n+n)%n;if(o>n/2)o-=n;var a=Math.abs(o),s=o<0?-1:1;
   i.style.opacity=at(O,a);i.style.zIndex=10-Math.round(a);i.style.pointerEvents=a<2.5?"auto":"none";
   i.style.transform="translateX("+(s*at(X,a)*W).toFixed(1)+"px)"+(calm?"":" perspective(900px) rotateY("+(-s*at(T,a)).toFixed(1)+"deg)")+" scale("+at(S,a).toFixed(3)+")"})}
 function go(j,say){k=(j+n)%n;place(k);it.forEach(function(i,x){var m=x===k,b=$(".cf-c",i);i.classList.toggle("c0",m);i.setAttribute("aria-hidden",!m);b.tabIndex=m?0:-1;
   if(m){if(b.dataset.dlg)b.setAttribute("data-dialog",b.dataset.dlg)}else{if(b.getAttribute("data-dialog"))b.dataset.dlg=b.getAttribute("data-dialog");b.removeAttribute("data-dialog")}});
  d.forEach(function(b,x){b.setAttribute("aria-current",x===k)});
  if(say&&!first)st.textContent=(k+1)+" of "+n+": "+$(".cf-nm",it[k]).textContent;first=false}
 function stop(){clearInterval(timer);timer=null;c.classList.remove("play")}
 function run(){stop();if(calm||user||held||!seen)return;c.classList.add("play");timer=setInterval(function(){if(!$("dialog[open]"))go(k+1,false)},4600)}
 function step(j){go(j,true);run()}
 $("[data-cfp]",c).addEventListener("click",function(){step(k-1)});$("[data-cfn]",c).addEventListener("click",function(){step(k+1)});
 d.forEach(function(b,x){b.addEventListener("click",function(){step(x)})});
 it.forEach(function(i,x){i.addEventListener("click",function(e){if(x!==k){e.preventDefault();e.stopPropagation();step(x)}},true)});
 pp.addEventListener("click",function(){user=!user;pp.textContent=user?"Play":"Pause";run()});
 c.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"){held=true;stop()}});c.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse"){held=false;run()}});
 c.addEventListener("focusin",function(e){if(e.target.matches(":focus-visible")){held=true;stop()}});c.addEventListener("focusout",function(e){if(!c.contains(e.relatedTarget)){held=false;run()}});
 var s=$(".cf-s",c),sx=null,sy=0,dx=0;
 s.addEventListener("touchstart",function(e){sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;stop()},{passive:true});
 s.addEventListener("touchmove",function(e){if(sx===null)return;dx=e.touches[0].clientX-sx;if(calm||Math.abs(dx)<6||Math.abs(e.touches[0].clientY-sy)>Math.abs(dx)*1.6)return;c.classList.add("drag");place(k-dx/(W*.75))},{passive:true});
 var drop=function(){if(sx===null)return;sx=null;c.classList.remove("drag");var m=Math.abs(dx)>36?Math.max(1,Math.round(Math.abs(dx)/(W*.75))):0;go(k-(dx<0?-m:m),m>0);run()};
 s.addEventListener("touchend",drop);s.addEventListener("touchcancel",drop);
 if(!seen)new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;run()},{threshold:.35}).observe(c);
 addEventListener("resize",function(){W=size();place(k)});
 go(0,false);run()});

/* Focus areas: the list on one side; choosing an area changes the photos. One area is open at a time. */
$$(".fa").forEach(function(f){var its=$$(".fa>li",f),side=function(){return getComputedStyle(f).display==="grid"},
 cur=function(){return its.filter(function(l){return l.classList.contains("open")})[0]},
 mark=function(){var on=side()&&mo();f.classList.toggle("mark",on);if(!on)return;var r=$(".fa-b",cur()).getBoundingClientRect(),t=f.getBoundingClientRect();f.style.setProperty("--my",(r.top-t.top)+"px");f.style.setProperty("--mh",r.height+"px")},
 open=function(to){its.forEach(function(l){var on=l===to;l.classList.remove("shut");l.classList.toggle("open",on);$(".fa-b",l).setAttribute("aria-expanded",on)})};
 its.forEach(function(l,i){l.classList.toggle("open",i===0)});mark();addEventListener("resize",mark);if(document.fonts)document.fonts.ready.then(mark);
 f.addEventListener("click",function(e){var b=e.target.closest(".fa-b");if(!b)return;var to=b.closest(".fa>li"),from=cur();if(to===from)return;
  if(!mo()){open(to);keepInView(b);return}
  f.classList.add("now");
  if(side()){var g=document.createElement("div");g.className="fa-g";$$(".fa-ph>span",from).forEach(function(x){g.append(x.cloneNode(true))});open(to);mark();var ph=$(".fa-ph",to);$$(".fa-g",f).forEach(function(x){x.remove()});ph.append(g);setTimeout(function(){g.remove()},420);return}
  var np=$(".fa-p",to),op=$(".fa-p",from);hold(b,np);open(to);slide(np,true);from.classList.add("shut");slide(op,false,function(){from.classList.remove("shut")})});
 var ready=function(){$$("img[loading=lazy]",f).forEach(function(i){i.loading="eager"})};["pointerover","focusin","touchstart"].forEach(function(t){f.addEventListener(t,ready,{once:true,passive:true})})});

/* Windows: people and photos. <dialog> keeps focus inside and returns it on close. */
$$("dialog").forEach(function(d){d.addEventListener("click",function(e){if(e.target===d||e.target.closest("[data-close]")||e.target.closest("a[href]"))d.close()})});
function from(d,b){var p=b.getBoundingClientRect(),q=d.getBoundingClientRect(),w=d.offsetWidth,h=d.offsetHeight,x=q.left+q.width/2-w/2,y=q.top+q.height/2-h/2;d.style.setProperty("--ox",Math.max(-w*.3,Math.min(w*1.3,p.left+p.width/2-x))+"px");d.style.setProperty("--oy",Math.max(-h*.3,Math.min(h*1.3,p.top+p.height/2-y))+"px")}
document.addEventListener("click",function(e){var b=e.target.closest("[data-dialog]");if(b){var d=document.getElementById(b.dataset.dialog);d.showModal();if(mo())from(d,b);d.scrollTop=0;$("h2",d).focus()}});
var shot=$("#shot"),shots=$$("[data-shot]"),si=0;
if(shot){var put=function(i,dir){si=(i+shots.length)%shots.length;var b=shots[si].dataset,m=$("img",shot);m.src=b.shot;if(dir&&mo()){var go=function(){m.animate([{opacity:0,transform:"translateX("+dir*4+"rem)"},{opacity:1,transform:"none"}],{duration:520,easing:OUT})};m.decode?m.decode().then(go,go):go()}m.alt=b.alt;$("#shotcap").textContent=b.cap+" (photo "+(si+1)+" of "+shots.length+")";$("a",shot).setAttribute("href",b.ev)};$("#shotcap").setAttribute("aria-live","polite");
 shots.forEach(function(b,i){b.addEventListener("click",function(){put(i);shot.showModal();if(mo())from(shot,b)})});
 $("[data-sp]",shot).addEventListener("click",function(){put(si-1,-1)});$("[data-sn]",shot).addEventListener("click",function(){put(si+1,1)});
 shot.addEventListener("close",function(){shots[si].focus()});
 shot.addEventListener("keydown",function(e){if(e.key==="ArrowRight")put(si+1,1);if(e.key==="ArrowLeft")put(si-1,-1)})}

/* Filters on Projects and Events */
$$(".filters").forEach(function(f){f.hidden=false;var box=f.closest(".wrap"),st=$(".status",box),noun=f.dataset.noun;
 f.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var v=b.dataset.f,n=0,seen={},rows=$$(".evb",box),all=$$("[data-cat]",box),items=rows.length?rows:all,at=new Map();
  if(mo()){$$(".rv",box).forEach(function(x){x.classList.remove("rv","in","r-card","r-left")});items.forEach(function(x){x.getAnimations().forEach(function(a){if(a.id==="flip")a.finish()});if(!x.hidden)at.set(x,x.getBoundingClientRect())});all.forEach(function(x){x._was=!x.hidden});var list=items[0].parentElement,h0=list.offsetHeight;document.body.style.minHeight=R.scrollHeight+"px"}
  $$("button",f).forEach(function(x){x.setAttribute("aria-pressed",x===b)});
  $$("[data-cat]",box).forEach(function(a){a.hidden=v!=="all"&&a.dataset.cat!==v;if(a.hidden)return;var d=$("[data-dialog]",a),k=d?d.dataset.dialog:"";if(!k||!seen[k])n++;if(k)seen[k]=1});
  $$(".yr-g,.evb",box).forEach(function(g){g.hidden=!$$("li[data-cat]",g).some(function(l){return !l.hidden})});st.textContent="Showing "+n+" "+noun+(n===1?"":"s")+(v==="all"?"":" in "+b.textContent);
  if(mo()){var i=0,h1=list.offsetHeight;if(list._h)list._h.cancel();h1=list.offsetHeight;
   /* the page shortens or lengthens smoothly with the list, so nothing jumps */
   if(h1!==h0){list.style.alignContent="start";list._h=list.animate([{height:h0+"px"},{height:h1+"px"}],{duration:620,easing:OUT});list._h.onfinish=function(){list._h=null;list.style.alignContent=""}}
   document.body.style.minHeight="";
   items.forEach(function(x){if(x.hidden)return;var q=x.getBoundingClientRect(),p=at.get(x),o={duration:620,easing:OUT};if(q.top>innerHeight*1.4||q.bottom<-innerHeight*.4)return;
   if(p){var dx=p.left-q.left,dy=Math.max(-innerHeight,Math.min(innerHeight,p.top-q.top));if(dx||dy)x.animate([{transform:"translate("+dx+"px,"+dy+"px)"},{transform:"none"}],o).id="flip"}
   else x.animate([{opacity:0,transform:"translateY(1.6rem) scale(.95)"},{opacity:1,transform:"none"}],{duration:620,easing:OUT,delay:Math.min(i++*45,360),fill:"backwards"}).id="flip"});
   if(rows.length)all.forEach(function(x){if(!x.hidden&&!x._was&&at.has(x.closest(".evb")))x.animate([{opacity:0,transform:"translateX(-1rem)"},{opacity:1,transform:"none"}],{duration:480,easing:OUT})})}})});

/* Links to a closed section open it */
function openAt(t){if(t&&t.tagName==="DETAILS"){t.open=true;$("summary",t).focus({preventScroll:true});t.scrollIntoView();return true}}
if(!$(".page")){var oh=function(){openAt(document.getElementById(location.hash.slice(1)))};addEventListener("hashchange",oh);oh();
 document.addEventListener("click",function(e){var a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)oh()})}

/* Search */
var sf=$("#sform");
if(sf)sf.addEventListener("submit",function(e){e.preventDefault();
 var q=$("#q").value.trim(),list=$("#results"),st=$("#sstatus");list.textContent="";
 if(!q){st.textContent="Type a word to search for, such as cybercrime or internship.";$("#q").focus();return}
 var fold=function(s){return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/tokeniz/g,"tokenis")};
 var w=fold(q).split(/\s+/);
 var hits=(window.CSITM_INDEX||[]).map(function(d){var t=fold(d.t),x=fold(d.x),s=0;
  for(var i=0;i<w.length;i++){var a=t.indexOf(w[i])>-1,b=x.indexOf(w[i])>-1;if(!a&&!b)return null;s+=(a?5:0)+(b?1:0)}return{d:d,s:s}})
  .filter(Boolean).sort(function(a,b){return b.s-a.s});
 st.textContent=hits.length?hits.length+(hits.length===1?" result":" results")+" for “"+q+"”":"No results for “"+q+"”. Try fewer words or a different spelling.";
 hits.forEach(function(h){var li=document.createElement("li"),a=document.createElement("a"),p=document.createElement("p"),s=h.d.x;
  a.href=h.d.u;a.textContent=h.d.t;p.textContent=h.d.p+": "+(s.length>170?s.slice(0,170).replace(/\s\S*$/,"")+"…":s);li.append(a,p);li.style.setProperty("--i",Math.min(list.children.length,9));list.append(li)})});

/* Listen to this page (browser speech, for readers without a screen reader) */
var synth=window.speechSynthesis,q=[],at=0,run=0,stopAll=function(){};
if(synth&&window.SpeechSynthesisUtterance){
 $$(".listen-slot").forEach(function(slot){
  slot.className="listen";
  var go=document.createElement("button"),end=document.createElement("button"),state="idle";go.type=end.type="button";
  go.textContent="Listen to this page";end.textContent="Stop reading";end.hidden=true;slot.append(go,end);
  var mark=function(el){$$(".reading").forEach(function(x){x.classList.remove("reading")});if(el){el.classList.add("reading");el.scrollIntoView({block:"nearest"})}};
  var reset=function(){run++;synth.cancel();state="idle";go.textContent="Listen to this page";end.hidden=true;mark(null)};
  var next=function(id){if(id!==run)return;if(at>=q.length){reset();return}
   var el=q[at++],u=new SpeechSynthesisUtterance(el.innerText);u.lang="en-IN";u.onend=function(){next(id)};mark(el);synth.speak(u)};
  go.addEventListener("click",function(){
   if(state==="play"){synth.pause();state="pause";go.textContent="Resume reading";return}
   if(state==="pause"){synth.resume();state="play";go.textContent="Pause reading";return}
   stopAll();stopAll=reset;synth.cancel();run++;at=0;state="play";go.textContent="Pause reading";end.hidden=false;
   var root=slot.closest(".page")||$("#main");
   q=$$("h1,h2,h3,p,li,dt,dd,address,blockquote",root).filter(function(e){return e.offsetParent&&e.innerText.trim()&&!e.closest("nav,.btns,.next,.act,.filters,form,.tl-c,[aria-hidden],dialog")&&!$("p,li,h3",e)});
   next(run)});
  end.addEventListener("click",function(){reset();go.focus()});
 });
 addEventListener("pagehide",function(){synth.cancel()});
}

/* ---------- "Chat with us" button ----------
   A small form that opens the visitor's email app with the message filled in. It is not a live chat.
   To use a live chat service later, delete this whole block and paste the provider's script into the pages. */
(function(){
 var EV="csitm.events@iimb.ac.in",GEN="csitm@iimb.ac.in",topics=[["Events and registration",EV],["Internships",GEN],["Research collaboration",GEN],["Report an online fraud (CyberLens)",GEN],["Something else",GEN]];
 var box=document.createElement("div");box.className="chat"+($(".hero")?" late":"");
 box.innerHTML='<section class="chat-p" id="chatp" role="dialog" aria-labelledby="chath" hidden><div class="chat-h"><h2 id="chath" tabindex="-1">Chat with us</h2><button type="button" class="chat-x">Close</button></div><p>Write to the CSITM team. Your email app opens with the message ready to send, and we reply by email.</p><form><label for="chatt">What is it about?</label><select id="chatt">'+topics.map(function(t,i){return '<option value="'+i+'">'+t[0]+'</option>'}).join("")+'</select><label for="chatm">Your message</label><textarea id="chatm" rows="4"></textarea><button type="submit" class="btn">Continue in email</button></form><p class="chat-c">Or call <a href="tel:+918026993353">+91-80-2699 3353</a></p></section><button type="button" class="chat-b" aria-expanded="false" aria-controls="chatp"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 4h16v12H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/></svg><span>Chat with us</span></button>';
 try{if(!sessionStorage.getItem("csitm-hello")){sessionStorage.setItem("csitm-hello","1");box.classList.add("hello")}}catch(e){}
 document.body.appendChild(box);
 var p=$(".chat-p",box),b=$(".chat-b",box);
 function set(o){p.hidden=!o;b.setAttribute("aria-expanded",o);if(o)$("#chath").focus();else b.focus()}
 b.addEventListener("click",function(){set(p.hidden)});$(".chat-x",box).addEventListener("click",function(){set(false)});
 box.addEventListener("keydown",function(e){if(e.key==="Escape"&&!p.hidden)set(false)});
 $("form",box).addEventListener("submit",function(e){e.preventDefault();var t=topics[$("#chatt").value];location.href="mailto:"+t[1]+"?subject="+encodeURIComponent("Website: "+t[0])+"&body="+encodeURIComponent($("#chatm").value)});
})();

/* Single-file preview only: show one page at a time by hash */
var pages=$$(".page");
if(pages.length){
 var first=true,route=function(){
  var id=location.hash.slice(1)||"page-index",t=document.getElementById(id);
  if(id==="main"){var c=pages.filter(function(p){return !p.hidden})[0];if(c)$("h1",c).focus();return}
  if(!t){t=pages[0]}
  var pg=t.closest(".page")||pages[0],changed=pg.hidden;stopAll();
  pages.forEach(function(p){p.hidden=p!==pg});document.title=pg.dataset.title;
  $$("nav.main a").forEach(function(a){if(a.getAttribute("href")==="#page-"+pg.dataset.nav)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
  setMenu(false);$$("dialog[open]").forEach(function(d){d.close()});
  if(t===pg){if(!first||changed){scrollTo(0,0);$("h1",pg).focus({preventScroll:true})}}else if(!openAt(t)){t.scrollIntoView();t.focus({preventScroll:true})}
  first=false};
 addEventListener("hashchange",route);route();
}
})();
