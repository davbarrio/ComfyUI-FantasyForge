// TEKLAB AI Budget Core 1.0. Private service binding only.
const policies=new Map([['fantasyforge',{model:'@cf/ibm-granite/granite-4.0-h-micro',daily:100,personal:5,cost:18,budget:1800}]])
export default {
 fetch(request,env){
  const ledger=env.LEDGER
  return ledger.get(ledger.idFromName('teklab-v1')).fetch(request)
 }
}
export class BudgetLedger {
 constructor(ctx,env){
  this.env=env
  this.sql=ctx.storage.sql
  this.sql.exec('CREATE TABLE IF NOT EXISTS jobs(app TEXT,day INTEGER,id TEXT,visitor TEXT,start INTEGER,lease INTEGER,cost INTEGER,PRIMARY KEY(app,day,id))')
  this.sql.exec('CREATE TABLE IF NOT EXISTS totals(app TEXT,day INTEGER,n INTEGER,cost INTEGER,PRIMARY KEY(app,day))')
 }
 async fetch(request){
  if(request.method!=='POST')return new Response(null,{status:405})
  const {app,model,day,visitor,id,neurons}=await request.json()
  const p=policies.get(app),now=Date.now(),route=new URL(request.url).pathname
  if(!p||model!==p.model||day!==Math.floor(now/86400000)||typeof visitor!=='string'||!/^([0-9]{1,3}([.]|$)){32}$/.test(visitor))return new Response(null,{status:400})
  const exec=(...args)=>this.sql.exec(...args)
  // No await from here through the insert. One singleton serializes all writers.
  if(exec('SELECT 1 FROM jobs WHERE day<? LIMIT 1',day).toArray().length){
   exec('INSERT OR REPLACE INTO totals SELECT app,day,count(*),sum(cost) FROM jobs WHERE day<? GROUP BY app,day',day)
   exec('DELETE FROM jobs WHERE day<?',day)
  }
  const pilot=app==='fantasyforge'&&day===Number(this.env.PILOT_DAY)?3:0
  const balance=()=>{
   const q=exec('SELECT count(*) total,coalesce(sum(cost),0) cost,count(CASE WHEN visitor=? THEN 1 END) personal FROM jobs WHERE app=? AND day=?',visitor,app,day).one()
   return {...q,total:q.total+pilot,cost:q.cost+pilot*p.cost}
  }
  if(route==='/balance')return Response.json(balance())
  if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return new Response(null,{status:400})
  if(route==='/finish'){
   exec('UPDATE jobs SET lease=0 WHERE app=? AND day=? AND id=? AND visitor=?',app,day,id,visitor)
   return Response.json({})
  }
  if(route!=='/reserve'||neurons!==p.cost)return new Response(null,{status:400})
  const q=balance()
  const busy=exec('SELECT count(*) active FROM jobs WHERE lease>?',now).one().active>=2||
   exec('SELECT 1 FROM jobs WHERE app=? AND visitor=? AND (lease>? OR start>?) LIMIT 1',app,visitor,now,now-15000).toArray().length
  if(busy||q.personal>=p.personal||q.total>=p.daily||q.cost+p.cost>p.budget||now%86400000>86340000)return Response.json({reserved:false})
  const result=exec('INSERT OR IGNORE INTO jobs VALUES(?,?,?,?,?,?,?)',app,day,id,visitor,now,now+120000,p.cost)
  return Response.json({reserved:result.rowsWritten===1,used:q.personal+1})
 }
}
