import {createHash} from 'node:crypto';
import {readFileSync,appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const repo='miscthings06/homecare-lab';
const title='[가격 확인 필요] 홈케어랩 일일 가격 점검';
const marker='<!-- homecare-price-review:v1 -->';
const bot='github-actions[bot]';

export function review(rows,date){
 if(!rows.length||!rows.some(r=>Object.values(r.fields).some(v=>v.observed>0)))
   throw Error('가격 수집 전체 실패: 실행 환경과 연결 상태를 확인하세요.');
 const flags=rows.flatMap(r=>Object.entries(r.fields).filter(([,v])=>v.error)
   .map(([field,v])=>[r.id,field,v.error,v.before,v.observed]));
 if(!flags.length)return null;
 const count=new Set(flags.map(f=>f[0])).size;
 const large=new Set(flags.filter(f=>f[2]==='threshold').map(f=>f[0])).size;
 const key=createHash('sha256').update(JSON.stringify([date,flags])).digest('hex');
 return {count,large,key,date,total:rows.length};
}

export async function notify(report,runId,api){
 if(!report)return;
 if(!/^\d+$/.test(runId))throw Error('Missing run ID');
 const {date,count,large,key,total}=report;
 const token='<!-- check:'+key+' -->';
 const body=[marker,token,'@miscthings06 **'+date+' · 가격 확인 필요 '+count+'개 / '+total+'개**',
  '', '점검과 검증은 정상 완료됐습니다. 확인되지 않은 금액은 기존 값을 유지했습니다.',
  '', '- 20% 이상 변동한 모델: '+large+'개',
  '- 그 외 수집 실패·조건 불일치 등: '+(count-large)+'개',
  '', '[모델별 금액과 사유 보기](https://github.com/'+repo+'/actions/runs/'+runId+')'].join('\n');
 for(let page=1;;page++){
   const list=await api('/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100&page='+page);
   const thread=list.find(i=>!i.pull_request&&i.user.login===bot&&i.title===title&&i.body?.startsWith(marker));
   if(thread){
     if(thread.body.includes(token))return thread.html_url;
     for(let p=Math.ceil(thread.comments/100);p>0;p--){
       const comments=await api('/issues/'+thread.number+'/comments?per_page=100&page='+p);
       const latest=comments.reverse().find(c=>c.user.login===bot&&c.body?.startsWith(marker));
       if(latest?.body.includes(token))return latest.html_url;
       if(latest)break;
     }
     return (await api('/issues/'+thread.number+'/comments',{body})).html_url;
   }
   if(list.length<100)return (await api('/issues',{title,body})).html_url;
 }
}

async function github(path,payload){
 const res=await fetch('https://api.github.com/repos/'+repo+path,{
   method:payload?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(20000),
   headers:{Authorization:'Bearer '+process.env.GH_TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json'},
   body:payload?JSON.stringify(payload):undefined
 });
 if(!res.ok)throw Error('GitHub 가격 알림 처리 실패: HTTP '+res.status);
 return res.json();
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {GITHUB_REPOSITORY,GITHUB_RUN_ID,GITHUB_STEP_SUMMARY,CHECK_DATE,GH_TOKEN}=process.env;
 if(GITHUB_REPOSITORY!==repo||!GH_TOKEN||!/^\d{4}-\d{2}-\d{2}$/.test(CHECK_DATE))throw Error('Invalid notification configuration');
 const {rows}=JSON.parse(readFileSync('price-history/'+CHECK_DATE+'.json','utf8'));
 const url=await notify(review(rows,CHECK_DATE),GITHUB_RUN_ID,github);
 if(url){
   console.log('::notice::가격 확인 알림: '+url);
   appendFileSync(GITHUB_STEP_SUMMARY,'[가격 확인 알림]('+url+')\n');
 }
}
