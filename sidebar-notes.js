(() => {
 function align(){
 document.querySelectorAll('aside').forEach(side=>{
 const trail=side.querySelector('.sidebar-doodle-trail');if(!trail)return;
 const origin=side.getBoundingClientRect().top;
 const bottom=Math.max(0,...[...side.children].filter(e=>e!==trail).map(e=>e.getBoundingClientRect().bottom-origin))+35;
 let last=bottom-120;
 trail.querySelectorAll('[data-near-entry]').forEach(note=>{
 const entry=document.getElementById(note.dataset.nearEntry);if(!entry)return;
 const r=entry.getBoundingClientRect(),top=r.top-origin+Math.min(70,r.height*.3);
 const visible=top>=bottom&&top>=last+120;
 note.style.display=visible?'block':'none';note.style.top=top+'px';if(visible)last=top;
 });
 });
 }
 window.addEventListener('load',align);window.addEventListener('resize',align);
 document.querySelectorAll('main img').forEach(img=>img.addEventListener('load',align));
 if(window.ResizeObserver){const obs=new ResizeObserver(align);const main=document.querySelector('main');if(main)obs.observe(main);}
 align();
})();