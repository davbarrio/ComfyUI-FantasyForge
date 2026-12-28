import assert from 'node:assert/strict'
import {permitted} from '../site/adsense.mjs'
import {readFileSync} from 'node:fs'
import {forge} from '../site/engine.mjs'
const t={cmpId:300,cmpStatus:'loaded',gdprApplies:true,isServiceSpecific:true,tcfPolicyVersion:5,tcString:'test',eventStatus:'tcloaded',vendor:{consents:{755:true}},purpose:{consents:{1:true,2:true,7:true,9:true,10:true}}}
assert.equal(permitted(t,true),true)
for(const field of Object.keys(t))assert(!permitted({...t,[field]:undefined},true))
assert(!permitted(t,false))
const C=JSON.parse(readFileSync('site/catalog.json'))
for(const page of ['en','index']){
 const html=readFileSync('site/'+page+'.html','utf8')
 const cards=[...html.matchAll(/data-recipe="([^"]+)"/g)]
 assert.equal(cards.length,6)
 for(const [,recipe] of cards){
  const [world,style,color,mood,frame]=JSON.parse(recipe.replaceAll('&quot;','"').replaceAll('&#x27;',"'"))
  for(const profile of Object.keys(C.profiles)){
   const x=forge(C,{world,profile,seed:42,locks:{style,color,mood,frame}})
   for(const k of ['style','mood','color'])assert.equal(x.parts[k],x.options.locks[k])
   assert(x.parts.frame.endsWith(frame))
  }
 }
}
