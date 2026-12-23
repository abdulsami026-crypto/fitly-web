/* Versioned offline cache. Refresh small documents and code online, keep heavy local engines cached. */
const CACHE='fitly-pages-v5-19';
const BASE=self.registration.scope;
const FILES=["","image-resizer/","resize-image-to-20kb/","resize-image-to-50kb/","resize-image-to-100kb/","resize-image-to-200kb/","resize-image-to-500kb/","passport-photo-maker/","image-converter/","pdf-merge-split/","image-to-pdf/","qr-code-generator/","word-counter/","about/","privacy/","contact/","css/style.css","js/app.js","js/vendor/qrcode.js","js/vendor/pdf-lib.min.js","fonts/bricolage.woff2","fonts/public-sans.woff2","icon.svg","manifest.webmanifest","js/tools/converter.js","js/tools/counter.js","js/tools/pdf.js","js/tools/qr.js","js/tools/resizer.js","js/tools/passport.js","js/tools/mergesplit.js","heic-to-jpg/","crop-rotate/","image-to-text/","resize-image-to-30kb/","resize-image-to-70kb/","resize-image-to-150kb/","resize-image-to-1mb/","js/tools/heic.js","js/tools/croprotate.js","js/tools/ocr.js","background-remover/","pdf-to-jpg/","pdf-pages/","barcode-generator/","signature-maker/","image-redactor/","image-metadata-remover/","js/tools/metadata-remover.js","pdf-compressor/","js/tools/pdf-compress.js","js/tools/bgremove.js","js/tools/pdftojpg.js","js/tools/pdfpages.js","js/tools/barcode.js","js/tools/signature.js","js/vendor/jsbarcode.min.js"];
const CORE=['','css/style.css?v=17','js/app.js?v=16','js/analytics.js?v=1'];
const LAZY='fitly-mediapipe';
const url=f=>new URL(f,BASE).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE.map(f=>new Request(url(f),{cache:'reload'})));
  const optional=FILES.filter(f=>!CORE.includes(f)&&!['css/style.css','js/app.js'].includes(f));
  for(let i=0;i<optional.length;i+=5) await Promise.allSettled(optional.slice(i,i+5).map(f=>cache.add(new Request(url(f),{cache:'reload'}))));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(n=>n.startsWith('fitly-pages-')&&n!==CACHE).map(n=>caches.delete(n)));
  const lazy=await caches.open(LAZY); await lazy.delete(url('js/vendor/heic2any.min.js'),{ignoreSearch:true});
  await self.clients.claim();
})()));
async function onlineFirst(request){
  const cache=await caches.open(CACHE);
  try{const response=await fetch(request,{cache:'no-cache'});if(response.ok)try{await cache.put(request,response.clone());}catch{}return response;}
  catch(e){const saved=await cache.match(request,{ignoreSearch:true});if(saved)return saved;if(request.mode==='navigate')return new Response('This Fitly page is not cached yet. Connect to the internet and reopen it.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});return Response.error();}
}
async function cachedFirst(request,name){
  const cache=await caches.open(name),saved=await cache.match(request);
  if(saved)return saved;
  const response=await fetch(request);if(response.ok)try{await cache.put(request,response.clone());}catch{}return response;
}
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==new URL(BASE).origin||!u.href.startsWith(BASE))return;
  if(['/js/vendor/mediapipe/','/js/vendor/tesseract/','/js/vendor/pdfjs/'].some(x=>u.pathname.includes(x))){event.respondWith(cachedFirst(r,LAZY));return;}
  if(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('.css')||(u.pathname.endsWith('/js/app.js')||u.pathname.endsWith('/js/analytics.js'))||u.pathname.includes('/js/tools/')){event.respondWith(onlineFirst(r));return;}
  event.respondWith(cachedFirst(r,CACHE));
});
