import assert from 'node:assert/strict'
import fs from 'node:fs'
import {readLink} from '../site/noctilva.mjs'
import {forge} from '../site/engine.mjs'
const load = name => JSON.parse(fs.readFileSync('site/'+name+'.json'))
const c = load('catalog'), v = load('noctilva-v1')
const parse = query => readLink(query, v, c)
const q = '?source=noctilva&v=1&theme=enchanted-forest&style=cinematic&light=moonlight&mood=mysterious&palette=blue-violet'
const {options,href} = parse(q)
assert.equal(href,null)
assert.equal(options.world,0)
for (let seed=0;seed<100;seed++) {
  const x = forge(c,{...options,seed})
  for(const s of ['cinematic','moonlight','mystery','blue and violet']) assert(x.positive.includes(s))
}
for(const bad of ['?v=2&source=noctilva','?source=test&theme=enchanted-forest','?source=noctilva&source=noctilva','?theme=__proto__','?style=constructor','?prompt=secret','?ref=javascript:alert(1)']) assert.equal(parse(bad),null)
for(const ref of ['//example.org','https://noctilva.com.evil/obra/arbol-violeta/','../arbol-violeta','arbol-violeta%3Fx=1','arbol-violeta&ref=valle-lavanda','%00','%ZZ']) assert.equal(parse(q+'&ref='+ref).href,null)
for (const id of v.ref) {
  const url = 'https://noctilva.com/obra/'+id+'/'
  for(const ref of [id,'/obra/'+id+'/',url])assert.equal(parse('?ref='+encodeURIComponent(ref)).href,url)
}
assert.deepEqual(parse('?theme=enchanted-forest&fantasy=0&realism=100&aspect=9%3A16&composition=wide').options,{world:0,fantasy:0,real:100,format:'portrait',locks:{frame:'wide establishing shot'}})
assert.equal(parse(q+'&realism=101&fantasy=-1&style=other').options.locks.style,undefined)
assert.equal(parse('?theme=underwater-realm&light=moonlight').options.locks.light,undefined)
assert.deepEqual(Object.values(v.theme),c.world.map(w=>w.en))
for(const [field,k] of Object.entries({style:'style',light:'light',mood:'mood',palette:'color',composition:'frame'})){
 for(const value of Object.values(v[field]))assert([...c[k],...(c.extraLocks[k]||[])].includes(value),value)
}
console.log('NOCTILVA v1 OK')
