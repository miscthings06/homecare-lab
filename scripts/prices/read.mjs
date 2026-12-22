import robots from 'robots-parser';
import {setTimeout as wait} from 'node:timers/promises';
import {parse,lgPlan,minixList,minixPrice} from './rules.mjs';
import {alternate,dealer} from './cuckoo.mjs';
import {cowaySource,cowayPrice} from './coway.mjs';
import {backupSource,backupPrice} from './extra.mjs';
import {retailSource,retailPrice} from './retail.mjs';
const agent='HomecareLabPriceCheck';
const policy=new Map(),pages=new Map(),queues=new Map(),failures=new Map();
let browser;
class BrowserSetupError extends Error {}
const pause=ms=>wait(ms);
export async function close(){if(browser)await browser.then(b=>b.close(),()=>{})}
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
 let page;
 try{
   if(!browser){
     const {chromium}=await import('playwright-core');
     browser??=chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true,timeout:60000});
   }
   page=await (await browser).newPage({locale:'ko-KR',serviceWorkers:'block',acceptDownloads:false});
 }catch(cause){throw new BrowserSetupError('가격 수집용 브라우저 초기화 실패',{cause})}
 try{
   await page.route('**/*',route=>{
     const r=route.request();
     if(!r.url().startsWith('https://')||['image','media','font'].includes(r.resourceType()))return route.abort();
     if(r.isNavigationRequest()&&new URL(r.url()).origin!==new URL(url).origin)return route.abort();
     return route.continue();
   });
   const r=await page.goto(url,{waitUntil:'domcontentloaded',timeout:15000});
   if(!r.ok())return {error:'http-'+r.status()};
   await pause(2800);
   const options=[];
   for(const item of ['4년','5년','6년','7년','6개월마다','자가관리']){
     if(await page.getByRole('radio',{name:item,checked:true}).count())options.push(item);
   }
   return await page.evaluate(options=>({
     text:document.body.innerText.slice(0,160000),
     ...(location.hostname==='www.samsung.com'?{samsung:[...document.querySelectorAll('.pf-product-card__item')].map(el=>({
       id:el.querySelector('.pf-product-card__prd-code')?.textContent.trim(),
       text:el.textContent.replace(/\s+/g,' ').slice(0,4500)
     }))}:{}),
     options:options.join(' '),
     ...(/searchWord/.test(location.pathname)?{cards:[...document.querySelectorAll('li')].filter(x=>x.innerText.length<450).map(x=>x.innerText)}:{})
   }),options);
 }finally{await page.close()}
}
async function request(url,dynamic,redirects=0){
 const u=new URL(url);
 if(u.protocol!=='https:'||!await permitted(u))return {error:'policy'};
 if(dynamic&&process.env.PRICE_BROWSER==='1')return render(url);
 const r=await fetch(u,{signal:AbortSignal.timeout(18000),headers:{'User-Agent':agent+'/1.0 (+https://www.homecare-lab.co.kr/)'},redirect:'manual'});
 if([301,302,307,308].includes(r.status)&&redirects<2&&r.headers.has('location')){
   const target=new URL(r.headers.get('location'),u);
   if(target.origin===u.origin)return request(target.href,dynamic,redirects+1);
 }
 if(!r.ok)return {error:'http-'+r.status};
 if(!r.headers.get('content-type')?.includes('text/html'))return {error:'content'};
 const html=await r.text();
 if(url===minixList)return {html};
 const text=html.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
   .replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').slice(0,160000);
 if(['xn--220bu3cu10a.store','cuckoo.tncrental.co.kr','onnurishop.co.kr','m.wstore.co.kr','rensense.co.kr'].includes(u.hostname))return {html,text};
 if(u.hostname==='kr.roborock.com')return {html,text};
 return u.hostname==='www.lge.co.kr'&&u.pathname.includes('/care-solutions/')?{text,plan:lgPlan(html)}:{text};
}
async function load(m,url){
 if(!pages.has(url)){
   const key=new URL(url).origin;
   const dynamic=key==='https://www.cuckoo.co.kr'||key==='https://www.samsung.com'||m.brand==='노비타'||(m.id==='WD520AWB'&&url===m.monthlyURL);
   const work=(queues.get(key)??Promise.resolve()).then(async()=>{
     const origin=new URL(url).origin;
     const consecutive=failures.get(origin)??0;
     if(consecutive>=3)return {error:'paused'};
     const attempt=()=>request(url,dynamic).catch(e=>{
       if(e instanceof BrowserSetupError)throw e;
       return {error:e.message==='policy'?'policy':e.name==='TimeoutError'?'timeout':'network'};
     });
     let result=await attempt();
     if(origin==='https://www.bodyfriend.co.kr'&&['network','timeout'].includes(result.error)){
       await pause(2000);
       result=await attempt();
     }
     const unavailable=['network','timeout','http-403','http-503'].includes(result.error);
     failures.set(origin,result.error==='http-429'?3:unavailable?consecutive+1:0);
     return result;
   });
   queues.set(key,work.then(()=>pause(1500),()=>{}));
   pages.set(url,work);
 }
 return pages.get(url);
}
async function primaryReading(m,field){
 const data=await load(m,m[field+'URL']);
 const primary=data.error?data:parse(m,field,data);
 const coway=cowaySource(m,field);
 const source=coway??alternate(m,field);
 if(source&&['http-403','http-404','http-503','paused','policy','timeout','network','label'].includes(primary.error)){
   const page=await load(m,source);
   const result=page.error?page:coway?cowayPrice(m,field,page):dealer(m,field,page);
   return {...result,source,primaryError:primary.error};
 }
 if(m.brand!=='미닉스'||field!=='buy'||!['http-301','http-302','http-404','label','timeout','network'].includes(primary.error))return primary;
 const list=await load(m,minixList);
 if(!list.html)return primary;
 return {...minixPrice(m.id,list.html),primaryError:primary.error};
}
export const canTryRetail=error=>['http-403','http-404','http-500','http-502','http-503','http-504','policy','network','timeout','paused','label','dealer-only'].includes(error);
export async function read(m,field){
 const first=await primaryReading(m,field);
 const retailer=retailSource(m,field);
 if(retailer&&canTryRetail(first.error)){
   const page=await load(m,retailer);
   const result=page.error?page:retailPrice(m,field,page,first);
   if(!result.error)return {...result,primaryError:first.error};
   if(!backupSource(m,field))return {...result,source:retailer,primaryError:first.error};
 }
 const source=backupSource(m,field);
 if(!source||!['policy','http-301','http-302','http-403','http-404','http-503','paused','network','timeout','label','dealer-only'].includes(first.error))return first;
 const page=await load(m,source);
 const result=page.error?page:backupPrice(m,field,page);
 if(result.error&&first.offers)return first;
 return {...result,source,primaryError:first.error};
}
