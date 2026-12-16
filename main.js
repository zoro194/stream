/* Stream — scroll-driven split logo, menu and layout */
(function(){
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
 if(nav&&nav.type==='reload'){history.replaceState(null,'',location.pathname+location.search);scrollTo(0,0)}
 var $=function(s){return document.querySelector(s)};
 /* the "screen" (logo, text, portrait, footer) lives in one wrapper so the menu can turn it like the face of a cube */
 var scene=document.createElement('div');scene.id='scene';
 var first=$('#top');first.parentNode.insertBefore(scene,first);
 ['#top','#bot','#win','#pwin','#hint','#foot'].forEach(function(q){var n=$(q);if(n)scene.appendChild(n)});
 document.documentElement.classList.add('flip');
 var top=$('#top'),bot=$('#bot'),win=$('#win'),flow=$('#flow'),sp=$('#spacer'),foot=$('#foot'),hint=$('#hint'),pwin=$('#pwin'),pimg=$('#portrait'),pph=$('#portraitPh'),phL=0,phT=0,phW=0;
 var stops=[0],secStop={},anim=false,animRaf=0,BLUR=2,FADE=.8,SMALL=.6,vw,vh,bx,k,hv,fv,ty1,ty2,headH,footH,cH,flowH,R,startC,openLen,closeLen;
 var cl=function(t){return Math.min(1,Math.max(0,t))};
 var ease=function(t){t=cl(t);return t*t*t*(t*(t*6-15)+10)};
 function place(el,l,t,w,h){el.style.left=l+'px';el.style.top=t+'px';el.style.width=w+'px';el.style.height=h+'px'}
 function layout(){
  vw=innerWidth;vh=innerHeight;
  var mob=vw<720,h=Math.min(vh-150,vh*.52,vw*.94/1.155)*1291/1524,w=h*1760/1291;
  bx={l:(vw-w)/2,t:(vh-h)/2,w:w,h:h};
  place(top,bx.l,bx.t,w,h);place(bot,bx.l,bx.t,w,h);
  var tH=(895/1291)*h,bH=(710/1291)*h,VIS=1;
  ty1=10-bx.t-(1-VIS)*tH;ty2=(vh-10)-(bx.t+h)+(1-VIS)*bH;
  var OV=.85;headH=Math.max(60,18+VIS*tH*(1-OV));footH=Math.max(44,18+VIS*bH*(1-OV));cH=vh-headH-footH;
  win.style.setProperty('--b',(mob?15:Math.max(16,Math.min(20,vw/80)))+'px');
  win.style.setProperty('--wh',cH+'px');
  flow.style.top=headH+'px';
  flowH=flow.offsetHeight;
  phW=pph.offsetWidth;phL=(vw-phW)/2;phT=pph.offsetTop;pimg.style.width=phW+'px';pimg.style.height=pph.offsetHeight+'px';
  openLen=.9*vh;closeLen=.9*vh;startC=.3*vh;
  R=startC+flowH+cH+.3*vh;
  /* snap stops: intro, each section (paged if taller than the window), end */
  stops=[0];secStop={};
  var pad=.08*cH;
  function push(v){if(v>stops[stops.length-1]+4)stops.push(v)}
  flow.querySelectorAll('section').forEach(function(sec){
   var off=sec.offsetTop,h=sec.offsetHeight;
   var st=Math.max(startC+cH-pad+off,openLen),end=startC+off+h+.04*cH;
   secStop[sec.id]=st;push(st);
   var pg=Math.max(.8*cH,120),n=0;                         /* never a zero/negative step (tiny or not-yet-sized viewports) */
   while(st<end-2&&n++<60){st=Math.min(st+pg,end);push(st)}
  });
  R=Math.max(R,stops[stops.length-1]+closeLen);
  stops.push(R);
  sp.style.height=(R+vh+Math.max(300,.3*vh))+'px';   /* spare scroll room: on phones the address bar hides and the viewport grows, which would otherwise stop the page short of the end */
  cur=tgt=scrollY;render(cur);
 }
 function render(s){
  var p=Math.min(ease(s/openLen),ease((R-s)/closeLen));
  var sc=SMALL+(1-SMALL)*p;
  top.style.transform='translate3d(0,'+(ty1*p)+'px,0) scale('+sc.toFixed(4)+')';
  bot.style.transform='translate3d(0,'+(ty2*p)+'px,0) scale('+sc.toFixed(4)+')';
  var bl=p<.01?'none':'blur('+(BLUR*p).toFixed(1)+'px)';top.style.filter=bl;bot.style.filter=bl;var op=(1-FADE*p).toFixed(3);top.style.opacity=op;bot.style.opacity=op;
  flow.style.transform='translate3d(0,'+(cH-(s-startC))+'px,0)';
  var bb=vh-bx.t-bx.h;
  var cp='inset('+(bx.t+(headH-bx.t)*p)+'px '+(bx.l*(1-p))+'px '+(bb+(footH-bb)*p)+'px '+(bx.l*(1-p))+'px)';
  win.style.clipPath=cp;pwin.style.clipPath=cp;
  pimg.style.transform='translate3d('+phL+'px,'+(headH+cH-(s-startC)+phT)+'px,0)';
  var fo=ease((s-(R-.3*vh))/(.2*vh));foot.style.opacity=fo;foot.style.visibility=fo>.02?'visible':'hidden';
  hint.style.opacity=1-ease(s/(.12*vh));
 }
 /* glide toward the real scroll position so motion eases in and out */
 var cur=scrollY,tgt=scrollY,raf=0,last=0,still=matchMedia('(prefers-reduced-motion:reduce)').matches,touchy=matchMedia('(pointer:coarse)').matches;
 function frame(t){
  var dt=Math.min(64,t-(last||t));last=t;
  cur+=(tgt-cur)*(1-Math.exp(-dt/110));
  if(Math.abs(tgt-cur)<.15){cur=tgt;raf=0;last=0}else raf=requestAnimationFrame(frame);
  render(cur);
 }
 function onScroll(){
  tgt=scrollY;
  if(anim){cur=tgt;render(cur);return}
  if(still||touchy){cur=tgt;render(cur);return}
  if(!raf)raf=requestAnimationFrame(frame);
 }
 var menu=$('#menu'),mb=$('#menuBtn');
 function setMenu(o){
  menu.classList.toggle('open',o);document.documentElement.classList.toggle('menu-open',o);if(o)document.documentElement.classList.add('used');mb.setAttribute('aria-expanded',o);
  mb.setAttribute('aria-label',o?'Close menu':'Open menu');
  menu.inert=!o;
  if(o){var f=menu.querySelector('button');f&&f.focus()}
 }
 setMenu(false);
 mb.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
 menu.addEventListener('click',function(e){if(e.target===menu)setMenu(false)});
 addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);mb.focus()}});
 /* Only two transitions snap; everywhere else the page scrolls natively.
    - scroll down while still in the opening (logo) zone  -> land on Home
    - scroll up while in the closing (footer) zone        -> land on the last paragraph */
 var targetY=0,unlockT=0,dogT=0,animEnd=0,root=document.documentElement;
 function lockScroll(on){clearTimeout(unlockT);if(!touchy)return;if(on)root.style.overflow='hidden';else unlockT=setTimeout(function(){root.style.overflow=''},120)}
 function endAnim(){anim=false;animEnd=performance.now();clearTimeout(dogT);lockScroll(false)}
 function animateTo(y){
  cancelAnimationFrame(animRaf);if(raf){cancelAnimationFrame(raf);raf=0;last=0}
  targetY=y;
  var from=scrollY,d=y-from;
  if(Math.abs(d)<1){endAnim();return}
  if(still){scrollTo(0,y);cur=tgt=y;render(y);animEnd=performance.now();return}
  var dur=Math.min(950,Math.max(600,450+Math.abs(d)*.3)),t0=0;anim=true;
  lockScroll(true);                                  /* stops native touch/momentum scrolling from fighting the glide */
  clearTimeout(dogT);dogT=setTimeout(function(){cancelAnimationFrame(animRaf);scrollTo(0,y);cur=tgt=y;render(y);endAnim()},dur+400); /* safety: never stay locked */
  function tick(t){
   if(!t0)t0=t;
   var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3),v=from+d*e;  /* quick start, soft landing */
   scrollTo(0,v);cur=tgt=v;render(v);
   if(k<1)animRaf=requestAnimationFrame(tick);
   else{scrollTo(0,y);cur=tgt=y;render(y);endAnim()}
  }
  animRaf=requestAnimationFrame(tick);
 }
 function snapTarget(dir){
  if(stops.length<3)return null;
  var y=scrollY,home=stops[1],lastP=stops[stops.length-2];
  if(dir>0&&y<home-4)return home;
  if(dir<0&&y>lastP+4)return lastP;
  return null;
 }
 var menuOpen=function(){return menu.classList.contains('open')};
 var lastWheel=0,fired=false,prevAbs=0,peak=0;
 addEventListener('wheel',function(e){
  if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if(menuOpen()){e.preventDefault();return}
  var dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*vh:e.deltaY;
  var now=performance.now(),a=Math.abs(dy),pa=prevAbs,gap=now-lastWheel;
  lastWheel=now;prevAbs=a;
  if(anim){peak=Math.max(peak,a);e.preventDefault();return}        /* the snap is gliding: ignore input */
  if(fired){
   /* just after a snap, swallow only the fading momentum tail of the same flick: clearly weaker than
      the flick's peak and still decaying. A mouse notch, a firm new flick, or anything late is a real new scroll. */
   var since=now-animEnd;
   if(since<250||(since<2500&&gap<80&&a<=.8*peak)||(since<1500&&a<40&&a<=pa+1)){e.preventDefault();return}
   fired=false;
  }
  if(a<3)return;
  var t=snapTarget(dy>0?1:-1);
  if(t===null)return;                                              /* normal scrolling */
  e.preventDefault();fired=true;peak=a;animateTo(t);
 },{passive:false});
 var ty0=null,tLock=false,tY=0;
 addEventListener('touchend',function(){tLock=false;ty0=null},{passive:true});
 addEventListener('touchcancel',function(){tLock=false;ty0=null},{passive:true});
 addEventListener('touchstart',function(e){tLock=false;ty0=e.touches.length===1?e.touches[0].clientY:null;tY=ty0===null?0:ty0},{passive:true});
 addEventListener('touchmove',function(e){
  var cy=e.touches[0].clientY,my=tY;tY=cy;
  if(menuOpen()||anim){if(e.cancelable)e.preventDefault();return}
  if(tLock){                                                     /* finger still down after a snap: keep following it */
   if(e.cancelable)e.preventDefault();
   scrollTo(0,Math.max(0,scrollY+(my-cy)));return
  }
  if(ty0===null)return;
  var d=ty0-e.touches[0].clientY;
  if(d===0)return;
  var t=snapTarget(d>0?1:-1);
  if(t===null)return;                                            /* normal scrolling */
  if(e.cancelable)e.preventDefault();
  if(Math.abs(d)>24){ty0=null;tLock=true;animateTo(t)}
 },{passive:false});
 addEventListener('keydown',function(e){
  if(e.altKey||e.ctrlKey||e.metaKey||menuOpen())return;
  var k=e.key,dir=0;
  if(k==='ArrowDown'||k==='PageDown'||(k===' '&&e.target===document.body))dir=e.shiftKey&&k===' '?-1:1;
  else if(k==='ArrowUp'||k==='PageUp')dir=-1;
  if(!dir)return;
  if(anim){e.preventDefault();return}
  var t=snapTarget(dir);
  if(t!==null){e.preventDefault();animateTo(t)}
 });
 function goTo(id,smooth){
  var s=secStop[id];if(s==null)return;
  if(smooth)animateTo(s);else scrollTo(0,s);
 }
 addEventListener('fab-top',function(e){e.preventDefault();animateTo(0)});
 menu.querySelectorAll('button').forEach(function(b){
  b.addEventListener('click',function(){
   setMenu(false);
   if(b.dataset.href){location.href=b.dataset.href;return}
   goTo(b.dataset.t,true);
  });
 });
 addEventListener('scroll',onScroll,{passive:true});
 /* ignore small height-only resizes (mobile address bar sliding in/out) so the layout doesn't jump mid-scroll */
 var lw=innerWidth;
 addEventListener('resize',function(){
  if(innerWidth===lw&&Math.abs(innerHeight-vh)<.25*vh)return;
  lw=innerWidth;layout();
 });
 layout();
 function initial(){var id=location.hash.slice(1);if(id){goTo(id,false);cur=tgt=scrollY;render(cur)}}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){layout();initial()});
 addEventListener('load',initial);

 /* phone dropdown in the footer */
 (function(){
  var box=document.querySelector('#foot .phone'),btn=document.getElementById('phoneBtn');
  if(!box||!btn)return;
  function set(o){box.classList.toggle('open',o);btn.setAttribute('aria-expanded',o)}
  btn.addEventListener('click',function(e){e.stopPropagation();set(!box.classList.contains('open'))});
  document.addEventListener('click',function(e){if(!box.contains(e.target))set(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&box.classList.contains('open')){set(false);btn.focus()}});
  box.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
  addEventListener('scroll',function(){set(false)},{passive:true});
 })();
})();