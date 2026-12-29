import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {BudgetLedger} from '../ops/budget.mjs'
import {api} from '../ops/ai.mjs'
const db=new DatabaseSync(':memory:')
const sql={exec(q,...args){
 const s=db.prepare(q)
 if(q.startsWith('SELECT')||q.includes(' RETURNING '))return {one:()=>s.get(...args),toArray:()=>s.all(...args)}
 return {rowsWritten:s.run(...args).changes}
}}
const ledger=new BudgetLedger({storage:{sql}},{})
const service={fetch:(u,o)=>ledger.fetch(new Request(u,o))}
const model='@cf/ibm-granite/granite-4.0-h-micro'
const origin='https://fantasyforge.teklabtools.com'
let calls=0
const env={AI_ENABLED:'1',DAILY_SECRET:'test',SITE_KEY:'test',TURNSTILE_SECRET:'test',MODEL:model,BUDGET_STORAGE:'core',SHARED_BUDGET:service,AI:{run:async()=>{calls++;return {choices:[{message:{content:'{"rows":[{"positive":"Glass train"}]}'}}]}}}}
globalThis.fetch=async()=>Response.json({success:true,action:'prompt',hostname:new URL(origin).hostname})
let now=86400000*20000+50000
Date.now=()=>now
const req=async()=>{
 const id=crypto.randomUUID()
 const response=await api(new Request(origin+'/api/prompt',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':'200','CF-Connecting-IP':'test'},body:JSON.stringify({action:'create',text:'tren',model:'SDXL',style:'ink',settings:{},id,token:'test'})}),env)
 if(response.ok){
  const ack=await api(new Request(origin+'/api/ack',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':'45','CF-Connecting-IP':'test'},body:JSON.stringify({id})}),env)
  assert(ack.ok)
 }
 return response
}
const results=await Promise.all(Array.from({length:20},req))
assert.equal(results.filter(r=>r.ok).length,1)
assert.equal(calls,1)
for(let i=1;i<=5;i++){now+=16000;assert.equal((await req()).status,i===5?429:200)}
const book=(i,id=crypto.randomUUID())=>service.fetch('https://budget/reserve',{method:'POST',body:JSON.stringify({app:'fantasyforge',day:Math.floor(now/86400000),model,id,visitor:Array(32).fill(i).join('.'),neurons:18})}).then(r=>r.json()).then(r=>r.reserved)
const id=crypto.randomUUID()
assert(await book(2,id));assert.equal(await book(3,id),false);assert(await book(4));assert.equal(await book(5),false)
for(let i=7;i<=100;i++){now+=121000;assert.equal(await book(i),i<100)}
now+=86400000
assert(await book(7))
assert.equal(db.prepare('select cost from totals').get().cost,1800)
console.log('Core OK, concurrent API, deduplication, 5/100/1800, UTC')

env.AI.run=async()=>({response:'broken'})
for(let i=0;i<3;i++){
 now+=16000
 const failure=await req()
 assert.equal((await failure.json()).error,'format')
 const block=await req()
 assert.equal(block.headers.get('Retry-After'),'15')
}
now+=16000
assert.equal((await (await req()).json()).error,'attempts')
assert.equal(db.prepare('select count(*) n from receipts where delivered=1').get().n,0)
assert.equal(db.prepare('select sum(cost) n from jobs').get().n,72)
