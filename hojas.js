'use strict';
(()=>{
 const home=document.getElementById('hoja-inicio');
 const demo=document.getElementById('hoja-cliente');
 const first=document.getElementById('abrir-inicio');
 const second=document.getElementById('abrir-cliente');
 const title=document.title;
 const tag='#demo-cliente';
 let last=location.hash===tag?'':location.hash;
 second.href=tag;
 function display(){
   const active=location.hash===tag;
   if(!active)last=location.hash;
   document.documentElement.classList.toggle('vista-cliente',active);
   home.inert=active;
   demo.hidden=!active;
   if(active&&!demo.hasAttribute('src'))demo.src='veterinaria.html';
   (active?first:second).removeAttribute('aria-current');
   (active?second:first).setAttribute('aria-current','page');
   document.title=active?'Demo de cliente · Veterinaria | Viedma Tech':title;
 }
 function change(on){
   if(on===(location.hash===tag))return;
   history.pushState(null,'',location.pathname+location.search+(on?tag:last));
   display();
 }
 for(const link of [first,second]){
   link.addEventListener('click',event=>{
     if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
     event.preventDefault();
     change(link===second);
   });
 }
 window.addEventListener('message',e=>{
   if(e.origin===location.origin&&e.source===demo.contentWindow&&e.data==='vt-inicio'){
     change(false);
     first.focus({preventScroll:true});
   }
 });
 window.addEventListener('hashchange',display);
 window.addEventListener('popstate',display);
 display();
})();
