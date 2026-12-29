import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {api,prepare,reserve} from '../ops/ai.mjs'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('ops/quota.sql','utf8'))
const stmt=db.prepare(reserve)
function book(id,user,start,cost=20,limit=150,budget=2000){
 return stmt.run(id,user,0,start,cost,5,limit,budget).changes
}
assert.equal(book('one','a',100),1)
assert.equal(book('one','b',101),0)
assert.equal(book('two','a',101),0)
assert.equal(book('two','b',101),1)
assert.equal(book('three','c',101),0)
assert.equal(book('three','c',130000,20,2),0)
assert.equal(book('three','c',130000,20,150,59),0)
for(let i=1;i<=5;i++)assert.equal(book(String(i),'a',i*150000),i<5?1:0)
let calls=0
const env={AI_ENABLED:'1',DAILY_SECRET:'test',SITE_KEY:'test',TURNSTILE_SECRET:'test',MODEL:'@cf/ibm-granite/granite-4.0-h-micro',AI:{run:async()=>{calls++;throw Error()}},SHARED_BUDGET:{fetch:async()=>Response.json({reserved:true})},DB:{prepare:q=>({bind:(...args)=>({run:async()=>({meta:db.prepare(q).run(...args)}),first:k=>k?db.prepare(q).get(...args)[k]:db.prepare(q).get(...args)})})}}
const origin='https://fantasyforge.teklabtools.com'
const x={action:'three',text:'forest',model:'FLUX',style:'ink',settings:{},id:crypto.randomUUID(),token:'test'}
const req=()=>new Request(origin+'/api/prompt',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(JSON.stringify(x).length),'CF-Connecting-IP':'test'},body:JSON.stringify(x)})
assert.equal((await api(req(),{})).status,503)
globalThis.fetch=async()=>Response.json({success:false})
assert.equal((await api(req(),env)).status,403)
globalThis.fetch=async()=>Response.json({success:true,action:'prompt',hostname:new URL(origin).hostname})
const responses=await Promise.all(Array.from({length:15},()=>api(req(),env)))
assert.equal(responses.filter(r=>r.status===502).length,1)
assert.equal(responses.filter(r=>r.status===429).length,14)
assert.equal(calls,1)
assert.throws(()=>prepare({...x,text:'x'.repeat(1601)},env.MODEL))
console.log('Atomic SQLite reservations, duplicate, Turnstile mock, provider error OK')