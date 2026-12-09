(function(){
  var g=document.getElementById('galleryMore'),b=document.getElementById('galleryMoreBtn');
  if(!g||!b) return;
  g.classList.add('collapsed');
  b.addEventListener('click',function(){
    g.classList.remove('collapsed');
    b.setAttribute('aria-expanded','true');
    var first=g.querySelector('.is-extra');
    if(first) first.focus({preventScroll:true});
  });
})();

/* ===== Nouvelle visionneuse photos ===== */
(function(){
  var items=Array.prototype.slice.call(document.querySelectorAll('.gallery a'));
  if(!items.length) return;
  var en=(document.documentElement.lang||'').indexOf('en')===0;
  var L=en?{dlg:'Photo gallery',close:'Close',prev:'Previous photo',next:'Next photo'}:{dlg:'Galerie photos',close:'Fermer',prev:'Photo précédente',next:'Photo suivante'};
  var root=document.createElement('div');root.className='lbx';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',L.dlg);
  root.innerHTML='<div class="lbx-stage"><img class="lbx-img" alt="" draggable="false"></div>'+
   '<button type="button" class="lbx-btn lbx-close" aria-label="'+L.close+'">&times;</button>'+
   '<button type="button" class="lbx-btn lbx-prev" aria-label="'+L.prev+'">&#8249;</button>'+
   '<button type="button" class="lbx-btn lbx-next" aria-label="'+L.next+'">&#8250;</button>'+
   '<div class="lbx-bar"><div class="lbx-cap"></div><div class="lbx-count"></div><div class="lbx-strip"></div></div>';
  document.body.appendChild(root);
  var stage=root.querySelector('.lbx-stage'),img=root.querySelector('.lbx-img'),cap=root.querySelector('.lbx-cap'),count=root.querySelector('.lbx-count'),strip=root.querySelector('.lbx-strip');
  var cur=0,opener=null,thumbs=[],busy=false,reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  function buildStrip(){
    if(thumbs.length) return;
    items.forEach(function(a,i){
      var b=document.createElement('button');b.type='button';b.className='lbx-th';
      var t=document.createElement('img');var src=a.querySelector('img');t.src=src?src.getAttribute('src'):a.getAttribute('href');t.alt='';t.loading='lazy';t.decoding='async';
      b.appendChild(t);b.setAttribute('aria-label',(i+1)+' / '+items.length);
      b.addEventListener('click',function(){go(i,i>cur?1:-1)});
      strip.appendChild(b);thumbs.push(b);
    });
  }
  function paint(i){
    cur=i;var a=items[i],im=a.querySelector('img'),sp=a.querySelector('span');
    img.src=a.getAttribute('href');img.alt=im?im.alt:'';
    cap.textContent=sp?sp.textContent:'';
    count.textContent=(i+1)+' / '+items.length;
    thumbs.forEach(function(t,k){t.classList.toggle('on',k===i)});
    var t=thumbs[i];if(t){var x=t.offsetLeft-(strip.clientWidth-t.offsetWidth)/2;strip.scrollTo?strip.scrollTo({left:x,behavior:reduce?'auto':'smooth'}):strip.scrollLeft=x}
    [i+1,i-1].forEach(function(k){var n=items[(k+items.length)%items.length];if(n){var p=new Image();p.src=n.getAttribute('href')}});
  }
  function pop(){img.classList.remove('pop');void img.offsetWidth;if(!reduce)img.classList.add('pop')}
  function open(i,from){
    opener=from;buildStrip();root.hidden=false;document.body.style.overflow='hidden';
    img.style.transform='';img.style.opacity='';img.style.transition='';root.style.background='';
    paint(i);pop();requestAnimationFrame(function(){root.classList.add('open')});
    root.querySelector('.lbx-close').focus({preventScroll:true});
  }
  function close(){
    root.classList.remove('open');document.body.style.overflow='';
    setTimeout(function(){root.hidden=true;img.removeAttribute('src');if(opener&&opener.focus)opener.focus({preventScroll:true})},reduce?0:230);
  }
  function go(i,dir){
    if(busy) return;i=(i+items.length)%items.length;if(i===cur) return;
    if(reduce){paint(i);return}
    busy=true;
    img.style.transition='transform .2s ease,opacity .2s ease';img.style.transform='translateX('+(-dir*70)+'px)';img.style.opacity='0';
    setTimeout(function(){
      paint(i);img.style.transition='none';img.style.transform='translateX('+(dir*70)+'px)';void img.offsetWidth;
      img.style.transition='transform .28s cubic-bezier(.2,.8,.2,1),opacity .28s ease';img.style.transform='';img.style.opacity='1';
      setTimeout(function(){busy=false;img.style.transition=''},290);
    },200);
  }
  /* glisser : gauche/droite = changer de photo, vers le bas = fermer */
  var sx=0,sy=0,dx=0,dy=0,mode='',down=false;
  stage.addEventListener('pointerdown',function(e){if(e.button>0||busy)return;down=true;mode='';sx=e.clientX;sy=e.clientY;dx=dy=0;stage.setPointerCapture&&stage.setPointerCapture(e.pointerId);img.style.transition='none'});
  stage.addEventListener('pointermove',function(e){
    if(!down) return;dx=e.clientX-sx;dy=e.clientY-sy;
    if(!mode){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;mode=(Math.abs(dy)>Math.abs(dx)&&dy>0)?'v':'h';stage.classList.add('drag')}
    if(mode==='h'){img.style.transform='translateX('+dx+'px)'}
    else if(mode==='v'){var d=Math.max(0,dy);img.style.transform='translateY('+d+'px) scale('+(1-Math.min(d,400)/1600)+')';root.style.background='rgba(4,14,20,'+(.74*(1-Math.min(d,300)/400))+')'}
  });
  function end(){
    if(!down) return;down=false;stage.classList.remove('drag');
    if(mode==='h'&&Math.abs(dx)>60){img.style.transition='none';img.style.transform='translateX('+dx+'px)';var dir=dx<0?1:-1;go(cur+dir,dir)}
    else if(mode==='v'&&dy>90){close()}
    else{img.style.transition='transform .25s cubic-bezier(.2,.8,.2,1)';img.style.transform='';root.style.background='';setTimeout(function(){img.style.transition=''},260)}
    mode='';
  }
  stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
  stage.addEventListener('click',function(e){if(e.target===stage&&Math.abs(dx)<6&&Math.abs(dy)<6)close()});
  root.querySelector('.lbx-close').addEventListener('click',close);
  root.querySelector('.lbx-prev').addEventListener('click',function(){go(cur-1,-1)});
  root.querySelector('.lbx-next').addEventListener('click',function(){go(cur+1,1)});
  document.addEventListener('keydown',function(e){
    if(root.hidden) return;
    if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(cur+1,1);else if(e.key==='ArrowLeft')go(cur-1,-1);
    else if(e.key==='Tab'){var f=root.querySelectorAll('button:not([hidden])'),v=[].filter.call(f,function(b){return b.offsetParent});if(!v.length)return;var a=v[0],z=v[v.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
  });
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('.gallery a');
    if(!a) return;var i=items.indexOf(a);if(i<0) return;
    e.preventDefault();e.stopPropagation();open(i,a);
  },true);
})();
