import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gemma,reservation} from '../ops/pricing.mjs'
import {prepare,extract} from '../ops/ai.mjs'
import {resolveStyle} from '../site/create.mjs'
const x={action:'create',text:'Fotografía cinematográfica de fauna',model:'FLUX',style:'wildlife photography',settings:{language:'English'}}
for(const intensity of ['faithful','enhanced','professional','surprise']){
 const job=prepare({...x,intensity},gemma)
 assert.equal(job.input.chat_template_kwargs.enable_thinking,false)
 assert.equal(job.cost,Math.ceil((9091*job.inputTokens+27273*job.outputTokens)/1e6))
 const result=extract({choices:[{message:{content:'{"rows":[{"positive":"a lynx, wide-angle macro perspective","negative":"bad"}]}'}}]},job)
 assert.equal(result[0].negative,'')
 assert(!result[0].positive.includes('macro'))
 assert.throws(()=>extract({response:'{"rows":[]}'},job))
}
assert.equal(prepare(x,gemma).input.messages[0].content,prepare({...x,intensity:'professional'},gemma).input.messages[0].content)
assert(prepare({...x,action:'three'},gemma).cost>prepare(x,gemma).cost)
assert.throws(()=>reservation(gemma,0,320))
assert.throws(()=>reservation(gemma,5513,960))
assert.throws(()=>reservation(gemma,3000,400))
assert.throws(()=>prepare({...x,intensity:'invent'},gemma))
assert.equal(resolveStyle(x.text,'sumi-e'),'sumi-e')
assert.match(resolveStyle(x.text,''),/photography.*cinematic.*wildlife/)
const atlas=JSON.parse(readFileSync('site/atlas.json'))
assert.equal(Object.keys(atlas).length,71)
console.log('Gemma 4, profile, direction, pricing, atlas OK')
