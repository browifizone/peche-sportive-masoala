/* Suivi des clics importants (Google Analytics 4) */
(function(){
  function send(name, params){
    try{ if(typeof window.gtag==='function') window.gtag('event', name, params||{}); }catch(e){}
  }
  var SITES=['mangabeach-madagascar.mg','lodge-paradisevalley.com','mangabeachfishing-masoala.com','masoala-experiences.com'];
  document.addEventListener('click', function(ev){
    var t=ev.target; if(!t||!t.closest) return;
    var a=t.closest('a[href]');
    if(a){
      var href=a.getAttribute('href')||'';
      var label=(a.textContent||'').replace(/\s+/g,' ').trim().slice(0,60);
      var p={link_url:href.slice(0,150), link_text:label};
      if(/^tel:/i.test(href)) return send('contact_phone',p);
      if(/^mailto:/i.test(href)) return send('contact_email',p);
      if(/wa\.me|api\.whatsapp\.com|whatsapp\.com/i.test(href)) return send('contact_whatsapp',p);
      if(/tripadvisor\./i.test(href)) return send('click_tripadvisor',p);
      if(/reservation(\.html)?(\?|#|$)/i.test(href)) return send('click_reservation',p);
      if(/^https?:/i.test(href)){
        for(var i=0;i<SITES.length;i++){
          if(href.indexOf(SITES[i])>-1 && location.hostname.replace(/^www\./,'')!==SITES[i]){ p.destination=SITES[i]; return send('click_autre_site',p); }
        }
      }
      return;
    }
    var v=t.closest('[data-video]');
    if(v && v.closest('#vlog')) send('video_vlog',{video:v.getAttribute('data-video')});
  }, true);

  /* Envoi réussi d'un formulaire de réservation (Formspree) = demande reçue */
  if(window.fetch){
    var of=window.fetch;
    window.fetch=function(){
      var p=of.apply(this, arguments);
      try{
        var u=String((arguments[0]&&arguments[0].url)||arguments[0]||'');
        if(u.indexOf('formspree.io')>-1){
          p.then(function(r){ if(r && r.ok) send('generate_lead',{form:'reservation',page:location.pathname}); }).catch(function(){});
        }
      }catch(e){}
      return p;
    };
  }
})();
