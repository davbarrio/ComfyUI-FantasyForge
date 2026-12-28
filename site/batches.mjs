// Store the ordered selection without making a second copy of the user's prompts.
export function snapshot(history,batch,current){
 const positions=batch.map(x=>history.indexOf(x))
 return {version:1,history,positions:positions.every(i=>i>=0)?positions:[],active:batch.indexOf(current)}
}
export function recover(data){
 if(Array.isArray(data))return {history:data,batch:data.slice(0,1),active:0}
 const history=Array.isArray(data?.history)?data.history:[]
 const valid=data?.version===1&&Array.isArray(data.positions)&&data.positions.length<=100&&
  data.positions.every(i=>Number.isInteger(i)&&i>=0&&i<history.length)
 const batch=valid&&data.positions.length?data.positions.map(i=>history[i]):history.slice(0,1)
 const active=Number.isInteger(data?.active)&&batch[data.active]?data.active:0
 return {history,batch,active}
}
