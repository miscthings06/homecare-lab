import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {baseCategories} from '../../src/data/appliances.mjs';
import {comparisonProducts} from '../../src/data/water-range.mjs';
import {current,quoteKey} from '../../src/data/live-prices.mjs';
import {assess} from './rules.mjs';
import {read,close} from './read.mjs';
import {review} from './notify.mjs';
const models=[...baseCategories.flatMap(c=>c.models),...comparisonProducts];
if(models.length!==84||new Set(models.map(m=>m.model??m.id)).size!==84)throw Error('Catalog size or identifiers changed');
const now=new Date(),date=new Date(now.getTime()+9*3600000).toISOString().slice(0,10);
const path='src/data/daily-prices.json';
const next=JSON.parse(readFileSync(path,'utf8'));
const rows=[];
// Interleave brands so workers do not all wait on the same store's queue.
const groups=Object.values(Object.groupBy(models,m=>m.brand));
const pending=[];
while(groups.some(g=>g.length))for(const g of groups)if(g.length)pending.push(g.shift());
async function worker(){
 while(pending.length){
   const raw=pending.shift(), water=!!raw.model,old=current(raw);
   const s=raw.sources;
   const m={id:raw.model??raw.id,brand:raw.brand,term:raw.term,water,
     buy:old?.buy?.price??(water?raw.purchase:raw.buy),
     monthly:old?.monthly?.price??(water?raw.rental:raw.monthly),
     promo:old?.promo??raw.promo,promoMonths:raw.promoMonths,
     buyURL:water?s[raw.brand==='쿠쿠'&&s.length>1?1:0].url:raw.purchase,
     monthlyURL:water?s[raw.brand==='LG전자'?s.length-1:0].url:raw.photo};
   const readings={};
   for(const f of ['buy','monthly'])if(m[f]!=null)readings[f]=await read(m,f);
   const fields=assess(m,readings);
   for(const [field,reading] of Object.entries(readings)){
     for(const key of ['primaryError','source','label','offers']){
       if(reading[key]!=null)fields[field][key]=reading[key];
     }
   }
   const record={...old,key:quoteKey(raw)};
   for(const [field,v] of Object.entries(fields)){
     if(!v.accepted)continue;
     if(field==='promo')record.promo=v.observed;
     else record[field]={price:v.observed,date,...(v.source?{source:v.source}:{}),...(v.label?{label:v.label}:{})};
   }
   if(record.buy||record.monthly)next[m.id]=record;
   rows.push({id:m.id,brand:m.brand,term:m.term,buyURL:m.buy==null?null:m.buyURL,monthlyURL:m.monthly==null?null:m.monthlyURL,fields});
   if(rows.length%10===0)console.log('Checked '+rows.length+'/'+models.length);
 }
}
try{await Promise.all(Array.from({length:8},worker))}finally{await close()}
rows.sort((a,b)=>a.id.localeCompare(b.id,'en'));
const alerts=review(rows,date)?.count??0;
const changes=rows.filter(row=>Object.values(row.fields).some(f=>f.accepted&&f.observed!==f.before));
const messages={paused:'판매처 응답 제한으로 보류',policy:'자동 수집 제한',network:'연결 실패',timeout:'시간 초과',model:'모델 불일치',label:'가격 항목 미확인',availability:'판매 상태 확인',contract:'계약 확인 필요',invalid:'금액 오류',threshold:'20% 이상 변동'};
const summary=['# 홈케어랩 가격 점검 · '+date,'대상 '+rows.length+'개 / 전체 확인 '+(rows.length-alerts)+'개 / 확인 필요 '+alerts+'개 / 변경 후보 '+changes.length+'개','',
 '|브랜드 · 모델|항목|기존 → 수집 (원)|결과|','|---|---|---|---|'];
for(const row of rows)for(const [f,v] of Object.entries(row.fields)){
 const url=v.source??(f==='buy'?row.buyURL:row.fields.monthly?.source??row.monthlyURL);
 const label={buy:'구매',monthly:'월 요금',promo:'초기 할인료'}[f];
 const status=v.offers?'판매처 요금만 확인 · 기준가 보류':v.error?(messages[v.error]??v.error):!v.accepted?'관련 금액 보류':v.before===v.observed?'유지':'변경 후보';
 if(v.source||v.error||v.before!==v.observed)summary.push('|['+row.brand+' '+row.id+']('+url+')|'+label+'|'+v.before+' → '+(v.observed??'—')+'|'+status+(v.label?' · '+v.label:'')+'|');
}
console.log(summary.join('\n'));
if(process.env.GITHUB_STEP_SUMMARY)writeFileSync(process.env.GITHUB_STEP_SUMMARY,summary.join('\n')+'\n',{flag:'a'});
if(process.env.GITHUB_OUTPUT)writeFileSync(process.env.GITHUB_OUTPUT,'date='+date+'\nalerts='+alerts+'\nchanges='+changes.length+'\n',{flag:'a'});
if(process.argv.includes('--apply')){
 mkdirSync('price-history',{recursive:true});
 writeFileSync('price-history/'+date+'.json',JSON.stringify({at:now.toISOString(),rows},null,2)+'\n');
 writeFileSync(path,JSON.stringify(next,null,2)+'\n');
}
