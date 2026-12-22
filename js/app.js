/* Fitly shared helpers. Everything runs in the browser; nothing is uploaded. */
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = b => b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : b >= 1024 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB' : b + ' B';
  const toBlob = (canvas, type, q) => new Promise(res => canvas.toBlob(res, type, q));

  function dropzone(zone, input, onFiles, accept) {
    const ok = f => !accept || accept(f);
    zone.addEventListener('click', e => { if (e.target !== input) input.click(); });
    zone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    input.addEventListener('change', () => { onFiles([...input.files].filter(ok)); input.value = ''; });
    ['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove('over'); }));
    zone.addEventListener('drop', e => onFiles([...e.dataTransfer.files].filter(ok)));
  }

  function download(blobOrUrl, name) {
    const url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(url), 8000);
  }

  // ---- minimal ZIP writer (store method; images are already compressed) ----
  const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

  function makeZip(files) { // [{name, data:Uint8Array}]
    const enc = new TextEncoder(), parts = [], central = [];
    let offset = 0;
    const d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const f of files) {
      const nameB = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, size, true); lh.setUint32(22, size, true); lh.setUint16(26, nameB.length, true); lh.setUint16(28, 0, true);
      parts.push(lh.buffer, nameB, f.data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, size, true); ch.setUint32(24, size, true); ch.setUint16(28, nameB.length, true);
      ch.setUint32(42, offset, true);
      central.push(ch.buffer, nameB);
      offset += 30 + nameB.length + size;
    }
    let cen = 0; central.forEach(p => cen += p.byteLength);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cen, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
  }

  async function zipDownload(entries, zipName) { // [{name, blob}]
    const used = new Set(), files = [];
    for (const e of entries) {
      const dot = e.name.lastIndexOf('.');
      const base = dot > 0 ? e.name.slice(0, dot) : e.name, ext = dot > 0 ? e.name.slice(dot) : '';
      let name = e.name, n = 1;
      while (used.has(name.toLowerCase())) name = `${base}-${++n}${ext}`;
      used.add(name.toLowerCase());
      files.push({ name, data: new Uint8Array(await e.blob.arrayBuffer()) });
    }
    download(makeZip(files), zipName);
  }

  // size gauge: grey = original, blue = result, tick = limit
  function gauge(orig, result, limit) {
    const max = Math.max(orig, result, limit || 0) * 1.05;
    const p = v => (v / max * 100).toFixed(2) + '%';
    return `<div class="gauge" aria-hidden="true"><i class="g-old" style="width:${p(orig)}"></i><i class="g-new" style="width:${p(result)}"></i>` +
      (limit ? `<span class="g-lim" style="left:${p(limit)}" data-l="limit ${esc(fmt(limit))}"></span>` : '') + '</div>';
  }

  const baseName = n => n.replace(/\.[^.]+$/, '');

  window.Fitly = { esc, fmt, toBlob, dropzone, download, zipDownload, makeZip, gauge, baseName };

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const SW_URL = new URL('../sw.js', document.currentScript.src).href;
    window.addEventListener('load', () => navigator.serviceWorker.register(SW_URL).catch(() => {}));
  }
})();

/* Mobile menu and keyboard navigation */
document.addEventListener('DOMContentLoaded',()=>{
  const main=document.querySelector('main');
  if(main){main.id=main.id||'main';main.tabIndex=-1;const a=document.createElement('a');a.className='fitly-skip';a.href='#'+main.id;a.textContent='Skip to main content';document.body.prepend(a);}
  const nav=document.querySelector('.top .nav');if(!nav)return;
  const cats=[...nav.querySelectorAll('.navcat')];if(!cats.length)return;
  const script=[...document.scripts].find(s=>s.src&&new URL(s.src).pathname.endsWith('/js/app.js'));
  if(script){const root=new URL('../',script.src);[[0,'image-redactor/','Image redactor','Cover sensitive details'],[0,'image-metadata-remover/','Metadata remover','Remove embedded source data'],[1,'pdf-compressor/','PDF compressor','Reduce PDF size']].forEach(([i,path,label,desc])=>{
    const menu=cats[i]?.querySelector('.navmenu'),url=new URL(path,root);if(!menu||[...menu.querySelectorAll('a')].some(a=>new URL(a.href).pathname===url.pathname))return;
    const a=document.createElement('a'),span=document.createElement('span');a.href=url.href;a.textContent=label;span.textContent=desc;a.append(span);menu.append(a);
  });}
  const current=location.pathname.replace(/index\.html$/,'');
  nav.querySelectorAll('a').forEach(a=>{if(new URL(a.href).pathname.replace(/index\.html$/,'')===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  nav.id=nav.id||'fitly-tools-navigation';
  const toggle=document.createElement('button');toggle.type='button';toggle.className='fitly-nav-toggle';toggle.textContent='Tools menu';toggle.setAttribute('aria-controls',nav.id);toggle.setAttribute('aria-expanded','false');nav.before(toggle);
  const mobile=matchMedia('(max-width:820px)');
  const closeCats=()=>cats.forEach(c=>{c.classList.remove('open');c.querySelector('.navcat-btn').setAttribute('aria-expanded','false');});
  function setMenu(open){nav.classList.toggle('mobile-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close menu':'Tools menu';if(!open)closeCats();}
  toggle.onclick=()=>setMenu(!nav.classList.contains('mobile-open'));
  cats.forEach((cat,i)=>{const btn=cat.querySelector('.navcat-btn'),menu=cat.querySelector('.navmenu');menu.id=menu.id||'fitly-group-'+i;btn.setAttribute('aria-controls',menu.id);btn.removeAttribute('aria-haspopup');btn.addEventListener('click',()=>{const open=!cat.classList.contains('open');closeCats();if(open){cat.classList.add('open');btn.setAttribute('aria-expanded','true');}});});
  document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const opened=cats.find(c=>c.classList.contains('open'));if(opened){closeCats();opened.querySelector('.navcat-btn').focus();}else if(mobile.matches&&nav.classList.contains('mobile-open')){setMenu(false);toggle.focus();}});
  document.addEventListener('focusin',e=>{if(!mobile.matches&&!nav.contains(e.target))closeCats();});
  const reset=()=>setMenu(false);if(mobile.addEventListener)mobile.addEventListener('change',reset);else mobile.addListener(reset);
  document.documentElement.classList.add('fitly-navigation-ready');
});
/* Local searchable tool directory */
document.addEventListener('DOMContentLoaded',()=>{
  const finder=document.querySelector('[data-tool-finder]');if(!finder)return;
  const search=finder.querySelector('input'),links=[...finder.querySelectorAll('.finder-link')],more=finder.querySelector('.finder-more'),status=finder.querySelector('.finder-status');
  let expanded=false;function update(){const words=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let count=0;
    links.forEach((a,i)=>{const hay=(a.textContent+' '+(a.dataset.keywords||'')).toLowerCase();const match=words.every(w=>hay.includes(w));if(match)count++;a.hidden=words.length?!match:(!expanded&&i>=6);});
    status.textContent=words.length?(count?count+' matching tool'+(count===1?'':'s'):'No matching tools. Try “PDF”, “photo” or “QR”.'):'';
    more.hidden=!!words.length;more.textContent=expanded?'Show fewer tools':'Show all '+links.length+' tools';more.setAttribute('aria-expanded',String(expanded));
  }search.addEventListener('input',update);more.addEventListener('click',()=>{expanded=!expanded;update();});finder.classList.add('finder-ready');update();
});
