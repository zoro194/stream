/* Stream — scroll-driven split logo, menu and layout */
(function(){
 var $=function(s){return document.querySelector(s)};
 var top=$('#top'),bot=$('#bot'),win=$('#win'),flow=$('#flow'),sp=$('#spacer'),foot=$('#foot'),hint=$('#hint'),pwin=$('#pwin'),pimg=$('#portrait'),pph=$('#portraitPh'),phL=0,phT=0,phW=0;
 var BLUR=2,FADE=.8,SMALL=.6,vw,vh,bx,k,hv,fv,ty1,ty2,headH,footH,cH,flowH,R,startC,openLen,closeLen;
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
  sp.style.height=(R+vh)+'px';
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
 var cur=scrollY,tgt=scrollY,raf=0,last=0,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function frame(t){
  var dt=Math.min(64,t-(last||t));last=t;
  cur+=(tgt-cur)*(1-Math.exp(-dt/110));
  if(Math.abs(tgt-cur)<.15){cur=tgt;raf=0;last=0}else raf=requestAnimationFrame(frame);
  render(cur);
 }
 function onScroll(){
  tgt=scrollY;
  if(still){cur=tgt;render(cur);return}
  if(!raf)raf=requestAnimationFrame(frame);
 }
 var menu=$('#menu'),mb=$('#menuBtn');
 function setMenu(o){
  menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);
  mb.setAttribute('aria-label',o?'Close menu':'Open menu');
  menu.inert=!o;
  if(o){var f=menu.querySelector('button');f&&f.focus()}
 }
 setMenu(false);
 mb.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
 menu.addEventListener('click',function(e){if(e.target===menu)setMenu(false)});
 addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);mb.focus()}});
 function goTo(id,smooth){
  var el=document.getElementById(id);if(!el)return;
  var s=startC+.9*cH+el.offsetTop;
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  scrollTo({top:Math.min(s,R),behavior:smooth&&!rm?'smooth':'auto'});
 }
 menu.querySelectorAll('button').forEach(function(b){
  b.addEventListener('click',function(){
   setMenu(false);
   if(b.dataset.href){location.href=b.dataset.href;return}
   goTo(b.dataset.t,true);
  });
 });
 addEventListener('scroll',onScroll,{passive:true});
 addEventListener('resize',layout);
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