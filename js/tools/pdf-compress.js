(function () {
  'use strict';
  const PRESETS = { balanced:{scale:1.6,quality:0.78}, small:{scale:1.15,quality:0.6} };
  const MAX_FILE = 50 * 1024 * 1024, MAX_PAGES = 100, MAX_PIXELS = 6000000, MAX_SIDE = 4096;

  function rasterScale(width,height,requested) {
    if (![width,height,requested].every(Number.isFinite) || width <= 0 || height <= 0 || requested <= 0) throw new Error('Invalid page dimensions.');
    return Math.min(requested, MAX_SIDE/width, MAX_SIDE/height, Math.sqrt(MAX_PIXELS/(width*height)));
  }
  async function optimize(PDFDocument, bytes) {
    const doc = await PDFDocument.load(bytes,{updateMetadata:false});
    if (!doc.getPageCount()) throw new Error('No pages in this PDF.');
    if(doc.getPageCount()>MAX_PAGES) throw new Error('Please choose a PDF with 100 pages or fewer.');
    return {bytes:await doc.save({useObjectStreams:true,addDefaultPage:false,updateFieldAppearances:false}),pages:doc.getPageCount()};
  }
  async function rasterize(PDFDocument,pdfjs,bytes,preset,makeCanvas,toJpeg,progress,check) {
    const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,disableFontFace:false,enableXfa:false});
    try {
      const pdf=await task.promise;
      check();
      if (!pdf.numPages || pdf.numPages>MAX_PAGES) throw new Error('Please choose a PDF with 1–100 pages.');
      const out=await PDFDocument.create();
      for(let n=1;n<=pdf.numPages;n++){
        check();progress(n,pdf.numPages);
        const page=await pdf.getPage(n);
        const original=page.getViewport({scale:1});
        const vp=page.getViewport({scale:rasterScale(original.width,original.height,preset.scale)});
        const c=makeCanvas(Math.max(1,Math.floor(vp.width)),Math.max(1,Math.floor(vp.height)));
        const ctx=c.getContext('2d',{alpha:false});ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
        try {
          await page.render({canvasContext:ctx,viewport:vp,background:'#fff'}).promise;
          check();
          const jpg=await toJpeg(c,preset.quality);check();
          const im=await out.embedJpg(jpg);const p=out.addPage([original.width,original.height]);
          p.drawImage(im,{x:0,y:0,width:original.width,height:original.height});
        } finally {c.width=1;c.height=1;page.cleanup();}
      }
      check();
      return {bytes:await out.save({useObjectStreams:true}),pages:pdf.numPages};
    } finally {await task.destroy();}
  }
  function savings(original,output) {
    if (!(original>0)||!(output>0)) throw new Error('Invalid file size.');
    return Math.max(0,100*(original-output)/original);
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={rasterScale,optimize,rasterize,savings,PRESETS};
  if(typeof document==='undefined')return;
  const $=id=>document.getElementById(id), F=window.Fitly, VENDOR=new URL('../vendor/pdfjs/',document.currentScript.src).href, LIB_URL=new URL('../vendor/pdf-lib.min.js',document.currentScript.src).href;
  const input=$('pc-file'),mode=$('pc-mode'),go=$('pc-go'),clear=$('pc-clear'),download=$('pc-download'),cancel=$('pc-cancel'),status=$('pc-status'),result=$('pc-result'),ack=$('pc-ack'),ackrow=$('pc-ackrow'),progressBar=$('pc-progress');
  let file=null,output=null,busy=false,cancelRequested=false,pdfjsPromise=null, pdfLibPromise=null;
  const say=(txt)=>{status.textContent=txt;};
  const opts=()=>{ackrow.hidden=mode.value==='optimize';go.disabled=!file||busy||(!ackrow.hidden&&!ack.checked);input.disabled=busy;mode.disabled=busy;ack.disabled=busy;clear.disabled=!file||busy;cancel.hidden=!busy;cancel.disabled=cancelRequested;download.disabled=!output||busy;};
  function resetResult(){output=null;result.hidden=true;progressBar.hidden=true;opts();}
  function choose(f){
    if(busy)return;file=null;resetResult();ack.checked=false;
    if(!f){say('Choose a PDF to get started.');opts();return;}
    if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){say('Choose a PDF file.');opts();return;}
    if(f.size===0||f.size>MAX_FILE){say('Choose a non-empty PDF up to 50 MB.');opts();return;}
    file=f;say(f.name+' · '+F.fmt(f.size)+' · Ready');opts();
  }
  input.onchange=()=>{choose(input.files[0]);input.value='';};
  mode.onchange=()=>{ack.checked=false;resetResult();if(file)say(file.name+' · '+F.fmt(file.size)+' · Ready');opts();};
  ack.onchange=opts;
  clear.onclick=()=>{file=null;ack.checked=false;resetResult();say('Choose a PDF to get started.');opts();};
  cancel.onclick=()=>{cancelRequested=true;say('Cancelling after the current operation…');opts();};
  const check=()=>{if(cancelRequested)throw new Error('Cancelled');};
  async function getPdfLib(){
    if(window.PDFLib?.PDFDocument) return window.PDFLib;
    if(!pdfLibPromise) pdfLibPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src=LIB_URL;
      script.onload=()=>window.PDFLib?.PDFDocument?resolve(window.PDFLib):reject(new Error('PDF processor unavailable'));
      script.onerror=()=>{script.remove();reject(new Error('PDF processor unavailable'));};
      document.head.append(script);
    }).catch(e=>{pdfLibPromise=null;throw e;});
    return pdfLibPromise;
  }
  async function getPdfjs(){
    if(!pdfjsPromise)pdfjsPromise=import(VENDOR+'pdf.min.mjs').then(mod=>{mod.GlobalWorkerOptions.workerSrc=VENDOR+'pdf.worker.min.mjs';return mod;}).catch(e=>{pdfjsPromise=null;throw e;});
    return pdfjsPromise;
  }
  function createCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function jpeg(c,quality){return new Promise((resolve,reject)=>c.toBlob(async b=>{try{if(!b)throw new Error('Page could not be encoded.');resolve(new Uint8Array(await b.arrayBuffer()));}catch(e){reject(e);}},'image/jpeg',quality));}
  go.onclick=async()=>{
    if(go.disabled||!file)return;
    resetResult();busy=true;cancelRequested=false;opts();progressBar.hidden=false;progressBar.removeAttribute('value');
    try {
      say('Loading the on-device PDF processor…');const lib=await getPdfLib();check();
      say('Reading your PDF locally…');const data=new Uint8Array(await file.arrayBuffer());check();
      const selected=mode.value;
      let r;
      if(selected==='optimize'){say('Optimizing the PDF structure…');r=await optimize(lib.PDFDocument,data);}
      else{
        say('Loading the on-device PDF reader…');const mod=await getPdfjs();check();
        r=await rasterize(lib.PDFDocument,mod,data,PRESETS[selected],createCanvas,jpeg,(n,total)=>{progressBar.max=total;progressBar.value=n-1;say('Compressing page '+n+' of '+total+'…');},check);
      }
      check();
      if(r.bytes.length>=file.size){say('This mode did not produce a smaller file. Your original is unchanged. Try a different mode if appropriate.');return;}
      output=new Blob([r.bytes],{type:'application/pdf'});$('pc-original').textContent=F.fmt(file.size);$('pc-output').textContent=F.fmt(output.size);$('pc-saving').textContent=savings(file.size,output.size).toFixed(1)+'% smaller';$('pc-pages').textContent=r.pages+' page'+(r.pages===1?'':'s');result.hidden=false;
      say('Complete. Review the downloaded PDF before replacing or sharing the original.');
    } catch(e){output=null;result.hidden=true;const m=String(e&&e.message||e);say(cancelRequested?'Cancelled. Your original is unchanged.':/encrypt|password/i.test(m)?'This PDF is password-protected. Unlock a copy first.':/invalid|parse|header/i.test(m)?'This file could not be read as a PDF.':m.includes('100 pages')?m:'Could not compress this PDF. Try a smaller or different file, or refresh the page.');}
    finally{busy=false;progressBar.hidden=true;cancelRequested=false;opts();}
  };
  download.onclick=()=>{if(output&&file)F.download(output,F.baseName(file.name)+'-compressed.pdf');};
  opts();
})();
