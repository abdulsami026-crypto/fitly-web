const fs=require('node:fs');
const {chromium}=require('playwright-core');
const axePath=require.resolve('axe-core/axe.min.js');
const PUBLIC_BASE='https://abdulsami026-crypto.github.io/fitly-web/';
const BASE=process.env.BASE_URL || PUBLIC_BASE;
const urls=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]).filter(x=>x.startsWith(PUBLIC_BASE)).map(x=>BASE+x.slice(PUBLIC_BASE.length));
const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'];
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 const results=[];
 try{
   for (const width of [360,1280]) {
     const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
     const page=await context.newPage();
     for(const url of urls){
       try {
         const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
         if(!response || !response.ok()) throw Error('HTTP '+response?.status());
         await page.evaluate(()=>document.fonts.ready);
         await page.addScriptTag({path:axePath});
         const a=await page.evaluate(tags=>axe.run({runOnly:{type:'tag',values:tags}}),tags);
         const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth}));
         const entry={url,width,layout,violations:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:a.incomplete.map(v=>v.id)};
         results.push(entry);
         console.log('PAGE',width,url.replace(BASE,'/'), 'overflow='+Math.max(0,layout.scrollWidth-layout.width),'violations='+entry.violations.length);
         for(const v of entry.violations)console.log('AXE',v.id,v.impact,JSON.stringify(v.nodes.slice(0,5)));
       }catch(e){results.push({url,width,error:String(e)});console.log('ERROR',width,url,String(e));}
     }
     await context.close();
   }
 }finally{await browser.close();fs.mkdirSync('audit-results',{recursive:true});fs.writeFileSync('audit-results/axe.json',JSON.stringify(results,null,2));console.log('SUMMARY',JSON.stringify({pages:urls.length,runs:results.length,errors:results.filter(r=>r.error).length,violatingRuns:results.filter(r=>r.violations?.length).length,overflowRuns:results.filter(r=>r.layout&&r.layout.scrollWidth>r.layout.width+1).length}));}
})().catch(e=>{console.error(e);process.exitCode=1;});
