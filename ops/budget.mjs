import {gemma,granite,reservation} from './pricing.mjs'
// TEKLAB AI Budget Core 1.0. Private service binding only.
const policies=new Map([['fantasyforge',{models:[granite,gemma],daily:100,personal:5,budget:1800}]])
export default {
 fetch(request,env){
  const ledger=env.LEDGER
  return ledger.get(ledger.idFromName('teklab-v1')).fetch(request)
 }
}
export class BudgetLedger {
 constructor(ctx,env){
  this.env=env
  ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS receipts(app TEXT,day INTEGER,id TEXT,delivered INTEGER,PRIMARY KEY(app,day,id))')
  this.sql=ctx.storage.sql
  this.sql.exec('CREATE TABLE IF NOT EXISTS jobs(app TEXT,day INTEGER,id TEXT,visitor TEXT,start INTEGER,lease INTEGER,cost INTEGER,PRIMARY KEY(app,day,id))')
  this.sql.exec('CREATE TABLE IF NOT EXISTS totals(app TEXT,day INTEGER,n INTEGER,cost INTEGER,PRIMARY KEY(app,day))')
 }
 async fetch(request){
  if(request.method!=='POST')return new Response(null,{status:405})
  const {app,model,day,visitor,id,neurons,valid,inputTokens,outputTokens}=await request.json()
  const p=policies.get(app),now=Date.now(),route=new URL(request.url).pathname
  if(!p||!p.models.includes(model)||day!==Math.floor(now/86400000)||typeof visitor!=='string'||!/^([0-9]{1,3}([.]|$)){32}$/.test(visitor))return new Response(null,{status:400})
  const exec=(...args)=>this.sql.exec(...args)
  // No await from here through the insert. One singleton serializes all writers.
  if(exec('SELECT 1 FROM jobs WHERE day<? LIMIT 1',day).toArray().length){
   exec('INSERT OR REPLACE INTO totals SELECT app,day,count(*),sum(cost) FROM jobs WHERE day<? GROUP BY app,day',day)
   exec('DELETE FROM receipts WHERE day<?',day)
   exec('DELETE FROM jobs WHERE day<?',day)
  }
  const pilot=app==='fantasyforge'&&day===Number(this.env.PILOT_DAY)?3:0
  const test=day===Number(this.env.GEMMA_TEST_DAY)
  const balance=()=>{
   const q=exec('SELECT count(*) total,coalesce(sum(cost),0) cost,count(CASE WHEN visitor=? THEN 1 END) attempts,count(CASE WHEN visitor=? AND delivered=1 THEN 1 END) personal FROM jobs LEFT JOIN receipts USING(app,day,id) WHERE app=? AND day=?',visitor,visitor,app,day).one()
   return {...q,total:q.total+pilot+(test?5:0),cost:q.cost+pilot*reservation(granite)+(test?Number(this.env.GEMMA_TEST_COST):0),failed:q.attempts-q.personal}
  }
  if(route==='/balance')return Response.json(balance())
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return new Response(null,{status:400})
  const key=[app,day,id,visitor]
  if(route==='/finish'){
   if(valid===true)exec('INSERT OR IGNORE INTO receipts SELECT app,day,id,0 FROM jobs WHERE app=? AND day=? AND id=? AND visitor=? AND lease>0',...key)
   exec('UPDATE jobs SET lease=0 WHERE app=? AND day=? AND id=? AND visitor=?',...key)
   return Response.json({})
  }
  if(route==='/ack'){
   exec('UPDATE receipts SET delivered=1 WHERE app=? AND day=? AND id=? AND EXISTS(SELECT 1 FROM jobs WHERE app=? AND day=? AND id=? AND visitor=?)',app,day,id,...key)
   return Response.json(balance())
  }
  let cost
  try{cost=reservation(model,inputTokens,outputTokens)}catch{return new Response(null,{status:400})}
  if(route!=='/reserve'||neurons!==cost)return new Response(null,{status:400})
  const q=balance(),reset=(day+1)*86400000
  const deny=(error,end=reset)=>Response.json({reserved:false,error,retryAfter:Math.max(1,Math.ceil((end-now)/1000))})
  if(q.personal>=p.personal)return deny('daily')
  if(q.total>=p.daily||q.cost+cost>p.budget)return deny('global')
  if(reset-now<90000)return deny('reset')
  const own=exec('SELECT max(lease) lease,max(start) started FROM jobs WHERE app=? AND visitor=? AND day=?',app,visitor,day).one()
  if(own.lease>now)return deny('inflight',Math.min(now+3000,own.lease))
  if(own.started+15000>now)return deny('cooldown',own.started+15000)
  if(q.failed>=3)return deny('attempts')
  if(exec('SELECT count(*) active FROM jobs WHERE lease>?',now).one().active>=2)return deny('capacity',now+3000)
  // rowsWritten includes index updates. RETURNING counts the inserted job only.
  const inserted=exec('INSERT OR IGNORE INTO jobs VALUES(?,?,?,?,?,?,?) RETURNING id',app,day,id,visitor,now,now+120000,cost).toArray()
  return inserted.length?Response.json({reserved:true,used:q.personal+1}):deny('duplicate',now+1000)
 }
}
