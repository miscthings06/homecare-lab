import robots from 'robots-parser';
import {setTimeout as wait} from 'node:timers/promises';
import {parse} from './rules.mjs';
const agent='HomecareLabPriceCheck';
const policy=new Map(),pages=new Map(),queues=new Map();
let browser;
const pause=ms=>wait(ms);
export async function close(){await browser?.close()}
async function permitted(u){
 const path=u.origin+'/robots.txt';
 if(!policy.has(path))policy.set(path,(async()=>{
   const r=await fetch(path,{signal:AbortSignal.timeout(10000),redirect:'error'});
   if(r.status===404)return robots(path,'');
   if(!r.ok)throw Error('policy');
   return robots(path,await r.text());
 })());
 const rules=await policy.get(path);
 return rules.isAllowed(u.href,agent)===true;
}
async function render(url){
 if(!browser){
   const {chromium}=await import('playwright-core');
   browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
 }
 const page=await browser.newPage({locale:'ko-KR',serviceWorkers:'block',acceptDownloads:false});
 try{
   await page.route('**/*',route=>{
     const r=route.request();
     if(!r.url().startsWith('https://')||['image','media','font'].includes(r.resourceType()))return route.abort();
     if(r.isNavigationRequest()&&new URL(r.url()).origin!==new URL(url).origin)return route.abort();
     return route.continue();
   });
   const r=await page.goto(url,{waitUntil:'domcontentloaded',timeout:23000});
   if(!r.ok())return {error:'http-'+r.status()};
   await pause(2800);
   return await page.evaluate(()=>({
     text:document.body.innerText.slice(0,160000),
     options:[...document.querySelectorAll('input[type=radio]:checked')].map(x=>x.labels[0]?.innerText??'').join(' '),
     ...(/searchWord/.test(location.pathname)?{cards:[...document.querySelectorAll('li')].filter(x=>x.innerText.length<450).map(x=>x.innerText)}:{})
   }));
 }finally{await page.close()}
}
async function request(url,dynamic){
 const u=new URL(url);
 if(u.protocol!=='https:'||!await permitted(u))return {error:'policy'};
 if(dynamic&&process.env.PRICE_BROWSER==='1')return render(url);
 const r=await fetch(u,{signal:AbortSignal.timeout(18000),headers:{'User-Agent':agent+'/1.0 (+https://www.homecare-lab.co.kr/)'},redirect:'manual'});
 if(!r.ok)return {error:'http-'+r.status};
 if(!r.headers.get('content-type')?.includes('text/html'))return {error:'content'};
 const html=await r.text();
 const text=html.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
   .replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').slice(0,160000);
 return {text};
}
export async function read(m,field){
 const url=m[field+'URL'];
 if(!pages.has(url)){
   const dynamic=m.brand==='쿠쿠'||m.brand==='삼성전자'||m.brand==='노비타'||(m.brand==='LG전자'&&field==='monthly');
   const key=m.brand;
   const work=(queues.get(key)??Promise.resolve()).then(()=>request(url,dynamic))
     .catch(e=>({error:e.message==='policy'?'policy':e.name==='TimeoutError'?'timeout':'network'}));
   queues.set(key,work.then(()=>pause(1500)));
   pages.set(url,work);
 }
 const data=await pages.get(url);
 return data.error?data:parse(m,field,data);
}
