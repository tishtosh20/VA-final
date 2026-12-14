(() => {
  'use strict';
  const localPreview=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const editorAvailable=localPreview&&new URLSearchParams(location.search).get('edit')==='1';
  const page=document.body.classList.contains('music')?'music':'culture';
  const defaultPositions=page==="culture"?{"site-sticker-0":{"x":0.15981308411214953,"y":236.93333435058594,"width":0.06635514018691589,"angle":-18.999983715774096,"free":true},"site-sticker-1":{"x":0.8208099080023364,"y":217.60000610351562,"width":0.041121495327102804,"angle":14.000002009899058,"free":true},"record-10-0":{"x":0.005434782608695652,"y":-22},"record-10-5":{"x":0.14403426981417933,"y":3733.4332885742188,"width":0.10747663551401869,"angle":-12.000012571476546,"free":true},"record-9-5":{"x":0.7141589013215537,"y":3245.11669921875,"width":0.15046728971962617,"angle":9.999987517730313,"free":true},"copy-1797235646221-0xel":{"x":0.4798131069290304,"y":3077.11669921875,"width":0.09158878504672897,"angle":9.999987517730313,"free":true,"cloneOf":"record-9-5"},"record-7-5":{"x":-0.02864485410886391,"y":2470.6500396728516,"width":0.11962616822429907,"angle":-12.000012571476546,"free":true},"record-5-5":{"x":0.7911214953271029,"y":2176.000030517578,"width":0.13177570093457944,"angle":9.999987517730313,"free":true},"record-3-5":{"x":0.13928348149094627,"y":1574.7666931152344,"width":0.09626168224299066,"angle":-12.000012571476546,"free":true},"record-1-5":{"x":0.9302024770005841,"y":1151.2333679199219,"width":0.1252336448598131,"angle":9.999987517730313,"free":true},"edge-pink-gem-star":{"x":0.10369158593293665,"y":1203.2833251953125,"width":0.08411214953271028,"angle":-17.0000120908694,"free":true},"edge-blue-gem-star":{"x":0.13420558465975485,"y":2142.300018310547,"width":0.06822429906542056,"angle":15.999975600940243,"free":true},"edge-pink-nooo":{"x":0.7877725476416473,"y":1783.8499450683594,"width":0.13177570093457944,"angle":11.000002265588616,"free":true},"edge-kitty-reaction":{"x":-0.07940809303354994,"y":1761.8332824707031,"width":0.14205607476635515,"angle":-12.000012571476546,"free":true},"edge-pink-thinking":{"x":-0.048644862665194216,"y":2798.7832641601562,"width":0.12710280373831775,"angle":-15.999975600940243,"free":true},"edge-regina-reaction":{"x":0.9442990882374416,"y":3597.9999389648438,"width":0.1542056074766355,"angle":9.999987517730313,"free":true}}:{};
  const storageKey='as-seen-before-layout-v2-'+page+(page==='culture'?'-cfb2ca868a':'');
  const site=document.querySelector('.site');
  const pieces=new Map(), origins=new Map();
  const narrow=matchMedia('(max-width: 700px)');
  let positions={},saved={},editing=false,active=null,selected=null;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const isSticker=el=>el.matches('.meme-sticker,.credits-graphic');
  function register(el,key,duplicate=false){
    el.dataset.layoutKey=key;pieces.set(key,el);
    if(isSticker(el)){
      const marker=document.createComment('Sticker original position');
      if(!duplicate)el.before(marker);
      const matrix=getComputedStyle(el).transform;
      let angle=0;
      if(matrix.startsWith('matrix(')){const m=matrix.slice(7,-1).split(',').map(Number);angle=Math.atan2(m[1],m[0])*180/Math.PI;}
      origins.set(key,{marker,duplicate,css:el.getAttribute('style')||'',angle});
    }
  }
  document.querySelectorAll('#records article').forEach(article=>{
    const targets=[...article.querySelectorAll('.article-image, h2, .gossip-subtitle, .article-commentary, .artist, .comparison, :scope > p:not(.article-commentary):not(.artist), :scope > .source'),...article.querySelectorAll('.meme-sticker')];
    targets.forEach((el,i)=>register(el,article.id+'-'+i));
  });
  document.querySelectorAll('.meme-sticker,.credits-graphic').forEach((el,i)=>{
    if(!el.dataset.layoutKey)register(el,el.dataset.stickerId||'site-sticker-'+i);
  });
  const baseKeys=new Set(pieces.keys());
  function valid(obj){
    return obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length<500&&Object.entries(obj).every(([k,v])=>
      (baseKeys.has(k)||(k.startsWith('copy-')&&baseKeys.has(v?.cloneOf)&&isSticker(pieces.get(v.cloneOf))))&&v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Math.abs(v.x)<5&&Math.abs(v.y)<50000&&
      (v.width===undefined||(Number.isFinite(v.width)&&v.width>0&&v.width<=1))&&(v.angle===undefined||(Number.isFinite(v.angle)&&Math.abs(v.angle)<=360))&&
      (v.free===undefined||typeof v.free==='boolean')&&(v.hidden===undefined||typeof v.hidden==='boolean'));
  }
  const panel=document.createElement('section');panel.className='layout-editor';panel.setAttribute('aria-label','Layout editor');
  panel.innerHTML=`<button type="button" data-action="toggle" aria-pressed="false">✥ Edit layout</button>
  <div class="layout-editor-tools" hidden><span>Drag text and images. Stickers can move anywhere on the page.</span>
  <div class="sticker-controls" hidden><strong>Selected sticker</strong><div class="layout-editor-actions"><button type="button" data-action="smaller">− Smaller</button><button type="button" data-action="bigger">+ Bigger</button><button type="button" data-action="duplicate">Duplicate</button><button type="button" data-action="delete">Delete</button></div><label>Size <input type="range" min="30" max="350" step="1" aria-label="Sticker size"><output></output></label></div>
  <div class="layout-editor-actions"><button type="button" data-action="save">Save layout</button><button type="button" data-action="export">Export layout</button><button type="button" data-action="import">Import layout</button><button type="button" data-action="reset">Reset layout</button><button type="button" data-action="cancel">Cancel changes</button></div>
  <small>Saved in this browser. Export a backup to use elsewhere. Small screens use the regular layout.</small></div><p role="status" aria-live="polite"></p><input class="layout-import" type="file" accept="application/json,.json" hidden>`;
  panel.hidden=!editorAvailable;
  document.body.append(panel);
  const status=text=>{panel.querySelector('[role="status"]').textContent=text;};
  function select(key){
    selected=key&&pieces.has(key)&&isSticker(pieces.get(key))?key:null;
    pieces.forEach((el,k)=>el.classList.toggle('selected-sticker',editing&&selected===k));
    const controls=panel.querySelector('.sticker-controls');controls.hidden=!selected||!editing;
    if(selected){const w=Math.round(pieces.get(selected).offsetWidth);controls.querySelector('input').value=w;controls.querySelector('output').value=w+' px';}
  }
  function resetOriginal(el,key){
    const origin=origins.get(key);if(!origin)return;
    el.classList.remove('free-sticker');
    if(origin.duplicate){el.style.display='none';return;}
    if(origin.marker.parentNode)origin.marker.after(el);
    el.setAttribute('style',origin.css);
  }
  function render(){
    pieces.forEach((el,key)=>{
      const p=positions[key];
      if(isSticker(el)){
        if(p?.free&&!narrow.matches){
          if(el.parentElement!==site)site.append(el);
          el.classList.add('free-sticker');
          el.style.width=(p.width||.08)*site.clientWidth+'px';el.style.left=p.x*site.clientWidth+'px';el.style.top=p.y+'px';
          el.style.transform=`rotate(${p.angle??origins.get(key).angle}deg)`;el.style.translate='';
        }else{
          resetOriginal(el,key);
          // Continue to honor older relative sticker positions.
          if(p&&!narrow.matches&&!origins.get(key).duplicate)el.style.translate=`${p.x*(el.closest('article')?.clientWidth||site.clientWidth)}px ${p.y}px`;
        }
        if(p?.hidden)el.style.display='none';else if(el.classList.contains('free-sticker'))el.style.display='block';
      }else{el.style.translate=!narrow.matches&&p?`${p.x*(el.closest('article')?.clientWidth||site.clientWidth)}px ${p.y}px`:'';}
    });
    document.querySelectorAll('#records article').forEach(article=>{
      const offsets=[...pieces].filter(([,el])=>!isSticker(el)&&el.closest('article')===article).map(([key])=>positions[key]?.y||0);
      article.style.paddingBottom=!narrow.matches&&offsets.length&&Math.max(...offsets)>0?18+Math.max(...offsets)+'px':'';
    });
    select(selected);
  }
  function freePosition(key){
    if(positions[key]?.free)return {...positions[key]};
    const el=pieces.get(key),r=el.getBoundingClientRect(),s=site.getBoundingClientRect();
    return {x:(r.left-s.left-site.clientLeft)/site.clientWidth,y:r.top-s.top-site.clientTop,width:el.offsetWidth/site.clientWidth,angle:origins.get(key).angle,free:true};
  }
  function move(p,dx,dy,width,free){
    if(free){
      const left=site.getBoundingClientRect().left+site.clientLeft;
      const minX=Math.max(-.2,-left/width);
      const maxX=Math.min(1.2,Math.max(minX,(innerWidth-left)/width-(p.width||.08)));
      return {...p,x:Math.max(minX,Math.min(maxX,p.x+dx/width)),y:Math.max(-35,Math.min(Math.max(site.scrollHeight,site.clientHeight),p.y+dy))};
    }
    return {x:Math.max(-.8,Math.min(.8,p.x+dx/width)),y:Math.max(-500,Math.min(1500,p.y+dy))};
  }
  function attach(el,key){
    el.addEventListener('click',e=>{if(editing){e.preventDefault();e.stopPropagation();select(isSticker(el)?key:null);}});
    el.addEventListener('pointerdown',e=>{
      if(!editing||e.button!==0)return;e.preventDefault();
      const free=isSticker(el);select(free?key:null);
      if(free){positions[key]=freePosition(key);render();}
      active={key,el,free,startX:e.clientX,startY:e.clientY,scrollY:window.scrollY,initial:{...(positions[key]||{x:0,y:0})},width:free?site.clientWidth:el.closest('article').clientWidth};
      el.setPointerCapture(e.pointerId);el.focus({preventScroll:true});el.classList.add('layout-dragging');
    });
    el.addEventListener('pointermove',e=>{
      if(active?.el!==el)return;
      positions[key]=move(active.initial,e.clientX-active.startX,e.clientY-active.startY+window.scrollY-active.scrollY,active.width,active.free);render();
      if(e.clientY>innerHeight-40)window.scrollBy(0,14);else if(e.clientY<40)window.scrollBy(0,-14);
    });
    const finish=()=>{if(active?.el===el){el.classList.remove('layout-dragging');active=null;status('Changed. Choose Save layout to keep it.');}};
    el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish);
    el.addEventListener('keydown',e=>{
      if(!editing||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
      const free=isSticker(el),step=e.shiftKey?10:2,p=free?freePosition(key):(positions[key]||{x:0,y:0});
      positions[key]=move(p,e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0,e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0,free?site.clientWidth:el.closest('article').clientWidth,free);render();select(free?key:null);
    });
  }
  pieces.forEach(attach);
  function addCopy(key,p){
    const el=pieces.get(p.cloneOf).cloneNode(true);el.removeAttribute('id');el.removeAttribute('style');el.classList.remove('free-sticker','layout-dragging','selected-sticker');
    site.append(el);register(el,key,true);attach(el,key);el.setAttribute('tabindex',editing?'0':'-1');
  }
  function restore(data){
    for(const [key,origin] of origins){if(origin.duplicate){pieces.get(key).remove();pieces.delete(key);origins.delete(key);}}
    positions=clone(data);
    Object.entries(positions).forEach(([key,p])=>{if(key.startsWith('copy-'))addCopy(key,p);});selected=null;render();
  }
  if(valid(defaultPositions)){saved=clone(defaultPositions);restore(defaultPositions);}
  try{const data=JSON.parse(localStorage.getItem(storageKey));if(valid(data)){saved=clone(data);restore(data);}}catch(_){}
  function setEditing(value){
    editing=editorAvailable&&value&&!narrow.matches;document.body.classList.toggle('layout-editing',editing);
    panel.querySelector('.layout-editor-tools').hidden=!editing;
    const toggle=panel.querySelector('[data-action="toggle"]');toggle.setAttribute('aria-pressed',String(editing));toggle.textContent=editing?'✓ Finish editing':'✥ Edit layout';
    pieces.forEach(el=>{if(editing)el.setAttribute('tabindex','0');else if(el.tagName!=='A')el.removeAttribute('tabindex');});select(selected);
    if(value&&narrow.matches)status('Use a wider window to edit the desktop layout.');
  }
  function resize(width){
    if(!selected)return;const p=freePosition(selected);positions[selected]={...p,width:Math.max(30,Math.min(350,width))/site.clientWidth};render();status('Sticker resized. Choose Save layout to keep it.');
  }
  panel.addEventListener('click',e=>{
    const action=e.target.closest('[data-action]')?.dataset.action;
    if(action==='toggle')setEditing(!editing);
    if(action==='save'){try{localStorage.setItem(storageKey,JSON.stringify(positions));saved=clone(positions);status('Saved in this browser.');}catch(_){status('Storage unavailable. Export a backup instead.');}}
    if(action==='export'){
      const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,page,positions},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`as-seen-before-${page}-layout.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Backup downloaded.');
    }
    if(action==='import')panel.querySelector('.layout-import').click();
    if(action==='reset'){restore(defaultPositions);status('Default layout restored. Save to keep the reset.');}
    if(action==='cancel'){restore(saved);setEditing(false);status('Returned to your last saved layout.');}
    if((action==='smaller'||action==='bigger')&&selected)resize(pieces.get(selected).offsetWidth+(action==='bigger'?15:-15));
    if(action==='delete'&&selected){positions[selected]={...freePosition(selected),hidden:true};select(null);render();status('Sticker removed. Save to keep it; Reset restores original stickers.');}
    if(action==='duplicate'&&selected){
      const original=selected,p=freePosition(original),key='copy-'+Date.now()+'-'+Math.random().toString(36).slice(2,6);
      positions[key]={...p,cloneOf:positions[original]?.cloneOf||original,x:Math.min(1-p.width,p.x+.025),y:p.y+25};
      addCopy(key,positions[key]);render();select(key);status('Sticker duplicated. Drag the copy anywhere and save.');
    }
  });
  panel.querySelector('.sticker-controls input').addEventListener('input',e=>resize(Number(e.target.value)));
  panel.querySelector('.layout-import').addEventListener('change',async e=>{
    try{const file=e.target.files[0];if(!file)return;if(file.size>100000)throw Error();const data=JSON.parse(await file.text());if(data.version!==1||data.page!==page||!valid(data.positions))throw Error();restore(data.positions);status('Imported. Choose Save layout to keep it.');}catch(_){status('Choose a valid layout backup from this page.');}e.target.value='';
  });
  narrow.addEventListener('change',()=>{if(narrow.matches)setEditing(false);render();});window.addEventListener('resize',render);render();
})();
