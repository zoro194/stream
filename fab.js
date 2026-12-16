/* Floating action button: "+" pops out contact links; at the very bottom it becomes a go-to-top arrow */
(function(){
 var items=[
  ['Call','tel:+919846955747','<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'],
  ['Email','mailto:lgstreamwed@gmail.com','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'],
  ['WhatsApp','https://wa.me/919846955747','<path d="M3 21l1.65-4.9A9 9 0 1 1 8 19.4L3 21z"/><path d="M9.2 8.6c-.3.5-.3 1.3.2 2.3.9 1.8 2.3 3.1 4 3.9 1 .4 1.7.3 2.1-.3l.3-.6-1.8-1-.8.7c-1-.4-2-1.3-2.5-2.3l.7-.8-.9-1.8-.7.1c-.3 0-.5.1-.6.3z"/>'],
  ['Instagram','https://www.instagram.com/stream__ads?avpt=MTJlcXY1aGJzc3IxbQ==','<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.6 6.4h.01"/>'],
  ['Facebook','https://www.facebook.com/share/1J9rueHNo1/','<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>']
 ];
 var fab=document.createElement('div');fab.id='fab';
 var html='<div class="fab-items" id="fabItems">';
 items.forEach(function(it){
  var ext=/^https?:/.test(it[1]);
  html+='<a class="fab-item" href="'+it[1]+'"'+(ext?' target="_blank" rel="noopener noreferrer"':'')+' aria-label="'+it[0]+'" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true">'+it[2]+'</svg><span class="fab-label">'+it[0]+'</span></a>';
 });
 html+='</div><button type="button" class="fab-main" id="fabBtn" aria-expanded="false" aria-controls="fabItems" aria-label="Contact options">'
  +'<svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27"/></svg>'
  +'<svg class="ic ic-plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
  +'<svg class="ic ic-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>';
 fab.innerHTML=html;document.body.appendChild(fab);
 var btn=document.getElementById('fabBtn'),links=fab.querySelectorAll('.fab-item'),atBottom=false;
 function setOpen(o){
  fab.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);
  links.forEach(function(a){a.tabIndex=o?0:-1});
 }
 var ring=fab.querySelector('.ring circle'),max=0,lastOff=-1;
 function measure(){max=Math.max(0,document.documentElement.scrollHeight-innerHeight)}
 function check(){
  var y=scrollY,pr=max>0?Math.min(1,Math.max(0,y/max)):0,off=Math.round(169.65*(1-pr)*2)/2;
  if(off!==lastOff){lastOff=off;ring.style.strokeDashoffset=off}
  var b=max>0&&y>=max-6&&y>50;
  if(b===atBottom)return;
  atBottom=b;fab.classList.toggle('at-bottom',b);
  if(b)setOpen(false);
  btn.setAttribute('aria-label',b?'Back to top':'Contact options');
  if(b)btn.removeAttribute('aria-expanded');else btn.setAttribute('aria-expanded','false');
 }
 btn.addEventListener('click',function(e){
  e.stopPropagation();
  if(atBottom){
   /* the home page has its own scroller: let it glide; other pages use native smooth scroll */
   var ev=new CustomEvent('fab-top',{cancelable:true});
   if(dispatchEvent(ev)){
    var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    scrollTo({top:0,behavior:rm?'auto':'smooth'});
   }
   return;
  }
  setOpen(!fab.classList.contains('open'));
 });
 document.addEventListener('click',function(e){if(!fab.contains(e.target))setOpen(false)});
 addEventListener('keydown',function(e){if(e.key==='Escape'&&fab.classList.contains('open')){setOpen(false);btn.focus()}});
 links.forEach(function(a){a.addEventListener('click',function(){setOpen(false)})});
 var ticking=false;
 function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;check()})}
 addEventListener('scroll',onScroll,{passive:true});
 addEventListener('resize',function(){measure();onScroll()});addEventListener('load',function(){measure();check()});
 if(window.ResizeObserver)new ResizeObserver(function(){measure();onScroll()}).observe(document.documentElement);
 /* hide while the main menu is open (the menu panel sits above it anyway) */
 measure();check();
})();