import assert from 'node:assert/strict'
import {snapshot,recover} from '../site/batches.mjs'
for(const n of [1,5,10,25,50,100]){
 const batch=Array.from({length:n},(_,seed)=>({seed,positive:'A '+seed}))
 const history=[...batch].reverse()
 batch[n-1].positive='edited'
 const saved=snapshot(history,batch,batch[n-1])
 const restored=recover(JSON.parse(JSON.stringify(saved)))
 assert.deepEqual(restored.batch,batch)
 assert.equal(restored.active,n-1)
 assert.equal(restored.batch[n-1],restored.history[0])
 assert.deepEqual(recover({...saved,positions:[-1]}).batch,history.slice(0,1))
 assert.deepEqual(recover(history).batch,history.slice(0,1))
}
assert.deepEqual(recover(null).batch,[])
console.log('Batch recovery OK')
