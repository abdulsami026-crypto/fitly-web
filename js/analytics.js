/* Fitly optional analytics. No Google script or request before explicit consent. */
(() => {
  'use strict';
  const ID = location.hostname === 'fitly.pixelforgestudio.space' ? 'G-DPWJJVHP1S' : location.hostname === 'abdulsami026-crypto.github.io' ? 'G-EHP805BEMS' : null;
  if(!ID || location.protocol!=='https:') return;
  const BASE = 'https://fitly.pixelforgestudio.space/';
  const OLD_BASE = 'https://abdulsami026-crypto.github.io/fitly-web/';
  const COOKIE_PATH = location.hostname === 'abdulsami026-crypto.github.io' ? '/fitly-web/' : '/';
  const KEY = 'fitly-analytics-consent-v1';
  const allowed = new Set(["https://fitly.pixelforgestudio.space/remove-gps-location-from-photos/","https://fitly.pixelforgestudio.space/about/","https://fitly.pixelforgestudio.space/background-remover/","https://fitly.pixelforgestudio.space/barcode-generator/","https://fitly.pixelforgestudio.space/contact/","https://fitly.pixelforgestudio.space/crop-rotate/","https://fitly.pixelforgestudio.space/heic-to-jpg/","https://fitly.pixelforgestudio.space/image-converter/","https://fitly.pixelforgestudio.space/image-metadata-remover/","https://fitly.pixelforgestudio.space/image-redactor/","https://fitly.pixelforgestudio.space/image-resizer/","https://fitly.pixelforgestudio.space/image-to-pdf/","https://fitly.pixelforgestudio.space/image-to-text/","https://fitly.pixelforgestudio.space/","https://fitly.pixelforgestudio.space/passport-photo-maker/","https://fitly.pixelforgestudio.space/pdf-compressor/","https://fitly.pixelforgestudio.space/pdf-merge-split/","https://fitly.pixelforgestudio.space/pdf-pages/","https://fitly.pixelforgestudio.space/pdf-to-jpg/","https://fitly.pixelforgestudio.space/privacy/","https://fitly.pixelforgestudio.space/qr-code-generator/","https://fitly.pixelforgestudio.space/resize-image-to-100kb/","https://fitly.pixelforgestudio.space/resize-image-to-150kb/","https://fitly.pixelforgestudio.space/resize-image-to-1mb/","https://fitly.pixelforgestudio.space/resize-image-to-200kb/","https://fitly.pixelforgestudio.space/resize-image-to-20kb/","https://fitly.pixelforgestudio.space/resize-image-to-30kb/","https://fitly.pixelforgestudio.space/resize-image-to-500kb/","https://fitly.pixelforgestudio.space/resize-image-to-50kb/","https://fitly.pixelforgestudio.space/resize-image-to-70kb/","https://fitly.pixelforgestudio.space/signature-maker/","https://fitly.pixelforgestudio.space/word-counter/"]);
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  const current = new URL(location.href);
  const currentPage = current.origin + current.pathname.replace(/index\.html$/, '');
  const expected = currentPage.startsWith(OLD_BASE) ? BASE + currentPage.slice(OLD_BASE.length) : currentPage;
  if (!allowed.has(canonical) || expected !== canonical) return;
  const disable = 'ga-disable-' + ID;
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = value => { try { localStorage.setItem(KEY, value); } catch {} };
  let choice = read(), started = false;
  window[disable] = choice !== 'granted';
  const gate = document.createElement('section');
  gate.className = 'fitly-analytics';
  gate.setAttribute('aria-labelledby', 'fitly-analytics-heading');
  gate.hidden = true;
  gate.innerHTML = '<div class="fitly-analytics-inner"><div><h2 id="fitly-analytics-heading" tabindex="-1">Optional website analytics</h2><p>Allow Google Analytics to measure page visits and traffic sources. Your files, filenames and tool inputs are not sent. <a href="' + BASE + 'privacy/">Privacy details</a>.</p></div><div class="fitly-analytics-actions"><button type="button" class="fitly-analytics-accept">Allow analytics</button><button type="button" class="fitly-analytics-decline">Decline analytics</button></div></div>';
  const style = document.createElement('style');
  style.textContent = '.fitly-analytics[hidden]{display:none!important}.fitly-analytics{background:#fff;color:#0e1a2b;border-bottom:1px solid #dde2ec;padding:12px 16px;box-sizing:border-box;line-height:1.45;font:inherit}.fitly-analytics-inner{max-width:1080px;margin:auto;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}.fitly-analytics-inner>div:first-child{flex:1 1 270px;min-width:0}.fitly-analytics h2{color:#0e1a2b;font-size:16px;margin:0 0 3px;letter-spacing:normal;line-height:1.35}.fitly-analytics p{font-size:14px;color:#374151;margin:0}.fitly-analytics a{color:#3025b4;text-decoration:underline}.fitly-analytics-actions{display:flex;flex-wrap:wrap;gap:8px}.fitly-analytics button,.fitly-analytics-settings{font:inherit;font-size:14px;font-weight:650;min-height:44px;padding:8px 12px;border:1px solid #3b3bf2;border-radius:8px;background:#fff;color:#3025b4;cursor:pointer;text-align:center}.fitly-analytics button:focus-visible,.fitly-analytics-settings:focus-visible{outline:3px solid #0e1a2b;outline-offset:3px}.fitly-analytics-settings{margin:8px 0;display:inline-block}@media(max-width:480px){.fitly-analytics-actions{width:100%}.fitly-analytics-actions button{flex:1 1 130px}}';
  document.head.append(style);
  const main = document.querySelector('main');
  if (main) main.before(gate); else document.body.prepend(gate);
  const settings = document.createElement('button');
  settings.type = 'button'; settings.className = 'fitly-analytics-settings'; settings.textContent = 'Analytics settings';
  const footer = document.querySelector('footer');
  if (footer) (footer.querySelector('.wrap')?.lastElementChild || footer).append(settings);
  else document.body.append(settings);
  function cleanReferrer() {
    try { const u = new URL(document.referrer); return /^https?:$/.test(u.protocol) ? (allowed.has(u.origin+u.pathname) ? u.origin+u.pathname : u.origin+'/') : ''; } catch { return ''; }
  }
  function start() {
    if (started || choice !== 'granted' || navigator.onLine === false) return;
    started = true; window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    const tag = window.gtag;
    tag('consent', 'default', {analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js', new Date());
    tag('config', ID, {allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:false,page_location:currentPage,page_referrer:cleanReferrer(),page_title:document.title,cookie_path:COOKIE_PATH,cookie_domain:location.hostname});
    tag('event','page_view',{page_location:currentPage,page_referrer:cleanReferrer(),page_title:document.title});
    const js = document.createElement('script');
    js.async = true; js.referrerPolicy = 'no-referrer';
    js.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(js);
  }
  function revoke() {
    window[disable] = true;
    if (started && window.gtag) window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    // Clear first-party GA cookies on the Fitly path when possible.
    for (const name of document.cookie.split(';').map(s=>s.trim().split('=')[0])) {
      if (/^_ga(?:_|$)/.test(name)) {
        document.cookie = name+'=; Max-Age=0; Path='+COOKIE_PATH+'; Secure; SameSite=Lax';
        document.cookie = name+'=; Max-Age=0; Path='+COOKIE_PATH+'; Domain='+location.hostname+'; Secure; SameSite=Lax';
      }
    }
  }
  function choose(value) {
    choice = value; save(value); gate.hidden = true;
    if (value === 'granted') { if (started) location.reload(); else start(); }
    else revoke();
    if (main) { if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex','-1'); main.focus({preventScroll:true}); }
  }
  gate.querySelector('.fitly-analytics-accept').onclick = () => choose('granted');
  gate.querySelector('.fitly-analytics-decline').onclick = () => choose('denied');
  settings.onclick = () => { gate.hidden=false; gate.querySelector('h2').focus(); gate.scrollIntoView({block:'start'}); };
  window.addEventListener('online', start);
  window.addEventListener('storage', e => { if (e.key===KEY && e.newValue!==choice) { choice=e.newValue; if(choice!=='granted') revoke(); else { if(started) location.reload(); else start(); } gate.hidden=choice==='granted'||choice==='denied'; } });
  if (choice==='granted') start();
  else if (choice!=='denied') gate.hidden=false;
})();
