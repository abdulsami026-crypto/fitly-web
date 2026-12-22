(() => {
  const { esc, fmt, dropzone, download, zipDownload, baseName } = window.Fitly;
  const $ = id => document.getElementById(id);
  const list = $('list'), goBtn = $('go'), dlBtn = $('dlall'), clearBtn = $('clear'), status = $('status');
  let items = [];
  let busy = false;

  dropzone($('drop'), $('file'), files => {
    files.forEach(f => items.push({ file: f, out: null, status: 'Ready' }));
    render();
  }, f => /\.hei[cf]$/i.test(f.name) || f.type.startsWith('image/'));

  const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png' };
  const outName = it => `${baseName(it.file.name)}.${EXT[it.out.type]}`;

  function render() {
    list.hidden = !items.length;
    goBtn.disabled = clearBtn.disabled = busy || !items.length;
    dlBtn.disabled = !items.some(i => i.out);
    list.className = 'files'; list.innerHTML = '';
    items.forEach((it, idx) => {
      const o = it.out;
      const row = document.createElement('div'); row.className = 'file';
      const img = document.createElement('img'); img.alt = '';
      img.src = o ? o.url : 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="8" fill="#eef1f7"/><text x="32" y="38" font-size="13" text-anchor="middle" fill="#5b6577">HEIC</text></svg>');
      const mid = document.createElement('div');
      mid.innerHTML = `<div class="nm">${esc(it.file.name)}</div><div class="mt">${esc(fmt(it.file.size))}` +
        (o ? ` → <b>${esc(fmt(o.blob.size))}</b> ${EXT[o.type].toUpperCase()} · ${o.w}×${o.h}px` : ` · ${esc(it.status)}`) + '</div>';
      const acts = document.createElement('div'); acts.className = 'acts';
      const b = document.createElement('button'); b.className = 'btn ghost'; b.textContent = 'Download'; b.disabled = !o;
      b.onclick = () => download(o.blob, outName(it));
      const r = document.createElement('button'); r.className = 'btn ghost'; r.textContent = 'Remove';
      r.disabled = busy;
      r.onclick = () => { o && URL.revokeObjectURL(o.url); items.splice(idx, 1); render(); };
      acts.append(b, r); row.append(img, mid, acts); list.append(row);
    });
  }

  async function convert(it) {
    const type = $('fmt').value, q = +$('q').value / 100;
    const inputURL = URL.createObjectURL(it.file);
    const image = new Image();
    let canvas;
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error('Unsupported image format'));
        image.src = inputURL;
      });
      canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(image, 0, 0);
      const blob = await new Promise((resolve, reject) => canvas.toBlob(b => b && b.type === type ? resolve(b) : reject(new Error('Export failed')), type, q));
      return { blob, url: URL.createObjectURL(blob), w: canvas.width, h: canvas.height, type };
    } finally { URL.revokeObjectURL(inputURL); if (canvas) { canvas.width = 0; canvas.height = 0; } }
  }

  const syncQ = () => { $('qrow').hidden = $('fmt').value === 'image/png'; $('qv').textContent = $('q').value + '%'; };
  $('fmt').onchange = syncQ; $('q').oninput = syncQ; syncQ();

  goBtn.onclick = async () => {
    busy = true; render();
    status.textContent = 'Converting with your browser…';
    for (const it of items) {
      it.status = 'Working…'; render();
      try { it.out && URL.revokeObjectURL(it.out.url); it.out = await convert(it); }
      catch (e) { it.out = null; it.status = 'Could not convert — HEIC may not be supported by this browser'; }
      render();
    }
    const count = items.filter(i => i.out).length;
    status.textContent = count ? count + ' converted. Download successful files.' : 'No files converted. Your browser may not support HEIC decoding.';
    busy = false; render();
  };

  dlBtn.onclick = async () => {
    const done = items.filter(i => i.out);
    if (done.length === 1) return download(done[0].out.blob, outName(done[0]));
    dlBtn.disabled = true;
    try { await zipDownload(done.map(i => ({ name: outName(i), blob: i.out.blob })), 'fitly-heic-converted.zip'); }
    finally { dlBtn.disabled = false; }
  };
  clearBtn.onclick = () => { items.forEach(i => { i.out && URL.revokeObjectURL(i.out.url); }); items = []; render(); };
})();
