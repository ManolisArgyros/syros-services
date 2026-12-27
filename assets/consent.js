/* Basic consent mode: do not download Google Analytics before explicit opt-in. */
(() => {
  'use strict';
  const ID = 'G-620BYJ4RRH';
  const KEY = 'syros-analytics-consent-v1';
  const MAX_AGE = 180 * 24 * 60 * 60; // seconds
  const texts = {
    el: {title:'Επιλογές cookies', body:'Χρησιμοποιούμε προαιρετικά Google Analytics για να κατανοούμε τη χρήση του οδηγού. Χωρίς αποδοχή δεν φορτώνεται ο κώδικας Analytics. Μπορείτε να αλλάξετε την επιλογή σας οποτεδήποτε.', policy:'Πληροφορίες cookies', reject:'Μόνο απαραίτητα', accept:'Αποδοχή Analytics', close:'Κλείσιμο', url:'/cookies.html'},
    en: {title:'Cookie choices',body:'We optionally use Google Analytics to understand how visitors use the guide. Analytics is not loaded unless you accept. You can change your choice at any time.',policy:'Cookie information',reject:'Essential only',accept:'Accept analytics',close:'Close',url:'/en/cookies.html'},
    fr: {title:'Choix des cookies',body:'Nous utilisons Google Analytics de façon facultative pour comprendre l’utilisation du guide. Analytics n’est pas chargé sans votre accord. Vous pouvez modifier votre choix à tout moment.',policy:'Informations sur les cookies',reject:'Cookies nécessaires uniquement',accept:'Accepter Analytics',close:'Fermer',url:'/fr/cookies.html'}
  };
  const t = texts[document.documentElement.lang] || texts.el;
  let active = false;
  function read() {
    try {
      const current = JSON.parse(localStorage.getItem(KEY));
      if (current && ['accepted','rejected'].includes(current.value) && Number.isFinite(current.at) &&
          current.at <= Date.now() && Date.now() - current.at < MAX_AGE * 1000) return current.value;
    } catch (_) {}
    return null;
  }
  function store(value) {
    try { localStorage.setItem(KEY, JSON.stringify({value,at:Date.now()})); } catch (_) {}
  }
  function deleteAnalyticsCookies() {
    const names = document.cookie.split(';').map(s=>s.trim().split('=')[0]).filter(n=>/^_ga(?:_|$)/.test(n)||n==='_gid'||/^_gat(?:_|$)/.test(n));
    const host=location.hostname;
    const domains=['',host,'.'+host,'syrosrent.gr','.syrosrent.gr'];
    for (const n of names) for (const domain of domains) {
      document.cookie=n+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'')+'; Secure';
    }
  }
  function start() {
    if (active) return;
    active = true;
    window['ga-disable-'+ID] = false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:MAX_AGE,cookie_update:false});
    const script=document.createElement('script');
    script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.appendChild(script);
  }
  const panel=document.createElement('section');
  panel.className='syra-cookie-panel';
  panel.setAttribute('role','region');
  panel.setAttribute('aria-labelledby','syra-cookie-heading');
  panel.hidden=true;
  const heading=document.createElement('h2'); heading.id='syra-cookie-heading'; heading.textContent=t.title;
  const body=document.createElement('p'); body.textContent=t.body;
  const info=document.createElement('a'); info.href=t.url; info.textContent=t.policy;
  const actions=document.createElement('div'); actions.className='syra-cookie-actions';
  const reject=document.createElement('button'); reject.type='button';reject.textContent=t.reject;
  const accept=document.createElement('button'); accept.type='button';accept.textContent=t.accept;
  actions.append(reject,accept);panel.append(heading,body,info,actions);document.body.appendChild(panel);
  const links=document.querySelectorAll('[data-cookie-settings]');
  function hide(){panel.hidden=true;}
  function show(){panel.hidden=false;}
  for (const link of links) link.addEventListener('click',show);
  accept.addEventListener('click',()=>{store('accepted');hide();start();});
  reject.addEventListener('click',()=>{
    const wasActive=active;
    store('rejected');
    window['ga-disable-'+ID]=true;
    deleteAnalyticsCookies();
    hide();
    // Discard the already-loaded script instead of sending a consent update.
    if(wasActive) location.reload();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)hide();});
  const saved=read();
  if(saved==='accepted') start();
  else {
    window['ga-disable-'+ID]=true;
    deleteAnalyticsCookies();
    if(saved===null) show();
  }
  // With consent, measure only which partner was selected, not user-entered values.
  document.addEventListener('click',e=>{
    if(!active||read()!=='accepted')return;
    const a=e.target.closest?.('a[href]'); if(!a)return;
    let u;try{u=new URL(a.href,location.href);}catch(_){return;}
    const partner={'syrarent.gr':'syra_rent','smilingcars.gr':'smiling_cars','syrosmanagement.gr':'syros_management'}[u.hostname.replace(/^www\./,'')];
    if(partner) window.gtag('event','partner_click',{partner_name:partner});
  });
})();
