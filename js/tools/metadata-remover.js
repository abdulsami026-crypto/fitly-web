(function(){
'use strict';
const MAX_BYTES=20*1024*1024,MAX_PIXELS=24000000,MAX_SIDE=8192;
function inspect(bytes){
  const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
  const str=(p,n)=>String.fromCharCode(...b.subarray(p,p+n));
  const flags=new Set();let animated=false,multi=false,type='';
  const fail=()=>{throw new Error('Unsupported or malformed image. Choose a valid JPG, PNG or WebP.');};
  if(b.length>=8&&b[0]===137&&str(1,3)==='PNG'&&b[4]===13&&b[5]===10&&b[6]===26&&b[7]===10){
    type='image/png';let p=8,ended=false;
    while(p+12<=b.length){const len=dv.getUint32(p),name=str(p+4,4);if(len>b.length-p-12)fail();
      if(name==='eXIf')flags.add('EXIF');
      if(['tEXt','zTXt','iTXt'].includes(name))flags.add('PNG text / possible XMP');
      if(name==='tIME')flags.add('Modification time');
      if(name==='iCCP')flags.add('Color profile');
      if(name==='acTL')animated=true;
      p+=len+12;if(name==='IEND'){ended=true;break;}
    }if(!ended)fail();if(p<b.length)flags.add('Trailing data');
  }else if(b.length>=4&&b[0]===0xff&&b[1]===0xd8){
    type='image/jpeg';let p=2,ended=false,inScan=false;
    while(p<b.length){
      if(inScan){while(p<b.length&&b[p]!==0xff)p++;if(p>=b.length)break;}
      if(b[p++]!==0xff)fail();while(p<b.length&&b[p]===0xff)p++;
      if(p>=b.length)break;const marker=b[p++];
      if(inScan&&(marker===0||marker>=0xd0&&marker<=0xd7))continue;
      inScan=false;
      if(marker===0xd9){ended=true;break;}
      if(marker===0xd8||marker===1||marker>=0xd0&&marker<=0xd7)continue;
      if(p+2>b.length)fail();const len=dv.getUint16(p);if(len<2||len>b.length-p)fail();
      const start=p+2,end=p+len;const tag=str(start,Math.min(35,end-start));
      if(marker===0xe1){if(tag.startsWith('Exif\0\0'))flags.add('EXIF');else flags.add('APP1 / possible XMP');}
      if(marker===0xe2){if(tag.startsWith('ICC_PROFILE'))flags.add('Color profile');else if(tag.startsWith('MPF\0')){flags.add('Multi-picture data');multi=true;}else flags.add('APP2 data');}
      if(marker===0xed)flags.add('IPTC / Photoshop data');
      if(marker===0xfe)flags.add('JPEG comment');
      if(marker>=0xe3&&marker<=0xef&&marker!==0xed&&marker!==0xee)flags.add('Other JPEG application data');
      if(marker===0xe0&&!tag.startsWith('JFIF\0'))flags.add('JPEG application data');
      if(marker===0xe0&&tag.startsWith('JFIF\0')&&end-start>=14&&b[start+12]*b[start+13]>0)flags.add('Embedded thumbnail');
      p=end;if(marker===0xda)inScan=true;
    }if(!ended)fail();if(p<b.length)flags.add('Trailing data');
  }else if(b.length>=12&&str(0,4)==='RIFF'&&str(8,4)==='WEBP'){
    type='image/webp';let p=12;const end=dv.getUint32(4,true)+8;if(end>b.length||end<12)fail();
    while(p+8<=end){const name=str(p,4),len=dv.getUint32(p+4,true);if(len>end-p-8)fail();
      if(name==='EXIF')flags.add('EXIF');if(name==='XMP ')flags.add('XMP');if(name==='ICCP')flags.add('Color profile');if(name==='ANIM'||name==='ANMF')animated=true;
      p+=8+len+(len%2);if(p>end)fail();
    }if(p!==end)fail();if(end<b.length)flags.add('Trailing data');
  }else fail();
  return{type,flags:[...flags],animated,multi};
}
function validateDimensions(w,h){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>MAX_SIDE||h>MAX_SIDE||w*h>MAX_PIXELS)throw new Error('Choose an image up to 24 megapixels and 8,192 pixels on either side.');}
function verifyOutput(bytes,type){const m=inspect(bytes);if(m.type!==type||m.animated||m.multi||m.flags.some(x=>x!=='Color profile'))throw new Error('Output verification failed. Try another format.');return m;}
if(typeof module!=='undefined'&&module.exports)module.exports={inspect,validateDimensions,verifyOutput};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),F=window.Fitly,input=$('mr-file'),format=$('mr-format'),quality=$('mr-quality'),go=$('mr-go'),clear=$('mr-clear'),dl=$('mr-download'),status=$('mr-status'),result=$('mr-result'),preview=$('mr-preview');
let source=null, output=null, busy=false, seq=0, previewURL=null;
function say(t){status.textContent=t}
function revoke(){if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}preview.removeAttribute('src');preview.hidden=true;}
function resetResult(){output=null;result.hidden=true;revoke();}
function controls(){go.disabled=!source||busy;clear.disabled=(!source&&!busy);dl.disabled=!output||busy;input.disabled=busy;format.disabled=busy;quality.disabled=busy;$('mr-qualityrow').hidden=format.value!=='image/jpeg';$('mr-jpegwarn').hidden=format.value!=='image/jpeg';}
function sourceSummary(m){return m.flags.length?m.flags.join(' · '):'No common metadata blocks detected (not an exhaustive inspection).'}
async function choose(file){
 const current=++seq;source=null;resetResult();$('mr-source').hidden=true;busy=false;controls();
 if(!file){say('Choose a JPG, PNG or WebP image.');return;}
 if(file.size===0||file.size>MAX_BYTES){say('Choose a non-empty image up to 20 MB.');return;}
 busy=true;controls();say('Inspecting image metadata locally…');
 let url;
 try{
   const bytes=new Uint8Array(await file.arrayBuffer());const m=inspect(bytes);
   if(m.animated||m.multi)throw new Error('Animated and multi-picture images are not supported. Choose a still image.');
   url=URL.createObjectURL(new Blob([bytes],{type:m.type}));
   const img=new Image();img.src=url;await img.decode();if(current!==seq)return;
   validateDimensions(img.naturalWidth,img.naturalHeight);
   source={img,size:file.size};$('mr-found').textContent=sourceSummary(m);$('mr-source-size').textContent=F.fmt(file.size)+' · '+img.naturalWidth+' × '+img.naturalHeight+' pixels';$('mr-source').hidden=false;
   say('Image ready. Choose an output format, then remove metadata.');
 }catch(e){if(current===seq)say(e.message||'Could not open this image.');}
 finally{if(url)URL.revokeObjectURL(url);if(current===seq){busy=false;controls();}}
}
input.onchange=()=>{const f=input.files[0];input.value='';choose(f);};
format.onchange=()=>{resetResult();controls();if(source)say('Choose Remove metadata to create the new image.');};
quality.oninput=()=>{$('mr-qualityvalue').textContent=quality.value+'%';resetResult();controls();if(source)say('Choose Remove metadata to create the new image.');};
clear.onclick=()=>{++seq;source=null;busy=false;resetResult();$('mr-source').hidden=true;say('Choose a JPG, PNG or WebP image.');controls();};
go.onclick=async()=>{
 if(go.disabled||!source)return;const current=++seq;busy=true;resetResult();controls();say('Creating a fresh image without source metadata…');
 const c=document.createElement('canvas');
 try{
  c.width=source.img.naturalWidth;c.height=source.img.naturalHeight;
  const type=format.value,ctx=c.getContext('2d',{alpha:type==='image/png'});
  if(type==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);}
  ctx.drawImage(source.img,0,0);
  const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('Could not create the image.')),type,+quality.value/100));
  const check=verifyOutput(new Uint8Array(await blob.arrayBuffer()),type);if(current!==seq)return;
  output=blob;$('mr-result-size').textContent=F.fmt(blob.size)+' · '+c.width+' × '+c.height+' pixels';
  $('mr-verification').textContent='No EXIF, XMP, IPTC or other checked descriptive metadata blocks found in the export.'+(check.flags.includes('Color profile')?' A browser-generated color profile is present.':'');
  previewURL=URL.createObjectURL(blob);preview.src=previewURL;preview.hidden=false;result.hidden=false;say('Complete. Review and download the new image.');
 }catch(e){if(current===seq)say(e.message||'Could not process this image.');}
 finally{c.width=1;c.height=1;if(current===seq){busy=false;controls();}}
};
dl.onclick=()=>{if(output)F.download(output,'fitly-clean-image.'+(output.type==='image/jpeg'?'jpg':'png'));};
controls();
})();
