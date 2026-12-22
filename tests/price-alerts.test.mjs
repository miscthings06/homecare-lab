import test from 'node:test';
import assert from 'node:assert/strict';
import {review,notify} from '../scripts/prices/notify.mjs';

const date='2026-12-22';
const ok={id:'a',fields:{buy:{before:10,observed:10}}};
const missing={id:'b',fields:{buy:{error:'policy',observed:null}}};
const high={id:'c',fields:{buy:{before:100,observed:120,error:'threshold'},monthly:{error:'timeout'}}};
const report=review([ok,missing,high],date);

test('no alert when healthy, fail on total outage or notification error',async()=>{
 assert.throws(()=>review([missing],date),/전체 실패/);
 const fail=async()=>{throw Error('unavailable')};
 await notify(review([ok],date),'1',fail);
 await assert.rejects(notify(report,'1',fail),/unavailable/);
});

test('one review thread, distinct model counts, no duplicate same-day posts',async()=>{
 const issues=[],comments=[],bot={login:'github-actions[bot]'};
 const api=async(path,payload)=>{
   if(!payload)return path.includes('/comments')?[...comments]:issues;
   const row={...payload,user:bot,number:1,comments:0,html_url:'https://github.com/example'};
   if(path==='/issues')issues.push(row);
   else {assert.equal(path,'/issues/1/comments');comments.push(row);issues[0].comments++}
   return row;
 };
 assert.equal(report.large,1);
 assert.equal(report.count,2);
 await notify(report,'123',api);
 await notify(report,'124',api);
 assert.equal(issues.length,1);
 assert.equal(comments.length,0);
 assert.match(issues[0].body,/@miscthings06/);
 assert.match(issues[0].body,/runs\/123/);
 await notify(review([ok,missing],date),'125',api);
 await notify(review([ok,missing],date),'126',api);
 await notify(review([ok,missing],'2026-12-23'),'127',api);
 assert.equal(comments.length,2);
});
