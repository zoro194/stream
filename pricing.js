/* Packages & rates page: menu + navigation */
(function(){
 var menu=document.getElementById('menu'),mb=document.getElementById('menuBtn');
 function setMenu(o){
  menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);
  mb.setAttribute('aria-label',o?'Close menu':'Open menu');
  menu.inert=!o;
  if(o){var f=menu.querySelector('button');f&&f.focus()}
 }
 function goTo(id,smooth){
  var el=document.getElementById(id);if(!el)return;
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var bar=document.querySelector('.bar'),y=el.getBoundingClientRect().top+scrollY-(bar?bar.offsetHeight:64)-16;
  scrollTo({top:Math.max(0,y),behavior:smooth&&!rm?'smooth':'auto'});
 }
 setMenu(false);
 mb.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
 menu.addEventListener('click',function(e){if(e.target===menu)setMenu(false)});
 addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);mb.focus()}});
 menu.querySelectorAll('button').forEach(function(b){
  b.addEventListener('click',function(){
   setMenu(false);
   if(b.dataset.href){location.href=b.dataset.href;return}
   history.replaceState(null,'','#'+b.dataset.t);
   goTo(b.dataset.t,true);
  });
 });
 function initial(){var id=location.hash.slice(1);if(id)goTo(id,false)}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(initial);
 addEventListener('load',initial);

 /* gentle reveal as sections scroll into view */
 (function(){
  var els=document.querySelectorAll('.hero>*,.page section>h2,.page section>p,.eyebrow,.pkg,.icard,.rcard,.fine,.ask');
  if(!('IntersectionObserver' in window)||!els.length)return;
  document.documentElement.classList.add('js');
  var io=new IntersectionObserver(function(en){
   en.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add('in');io.unobserve(t);setTimeout(function(){t.style.transitionDelay=''},1400)}});
  },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el,i){
   el.classList.add('reveal');
   var sib=Array.prototype.indexOf.call(el.parentNode.children,el);
   el.style.transitionDelay=Math.min(sib%3,2)*90+'ms';
   io.observe(el);
  });
 })();

 /* phone dropdown in the footer */
 (function(){
  var box=document.querySelector('#foot .phone'),btn=document.getElementById('phoneBtn');
  if(!box||!btn)return;
  function set(o){box.classList.toggle('open',o);btn.setAttribute('aria-expanded',o)}
  btn.addEventListener('click',function(e){e.stopPropagation();set(!box.classList.contains('open'))});
  document.addEventListener('click',function(e){if(!box.contains(e.target))set(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&box.classList.contains('open')){set(false);btn.focus()}});
  box.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
  
 })();
})();