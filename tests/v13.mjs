import assert from 'node:assert/strict'
import fs from 'node:fs'
import {translate} from '../site/translate.mjs'
import {readLink} from '../site/noctilva.mjs'
import {forge} from '../site/engine.mjs'
import {prepare,api} from '../ops/ai.mjs'
const read=n=>JSON.parse(fs.readFileSync('site/'+n+'.json'))
const C=read('catalog'),v=read('noctilva-v1')
assert(v.ref.length>=310)
const lessons=read('lessons')
assert.equal(lessons.length,92)
assert.equal(new Set(lessons.map(l=>l.slug)).size,92)
for(const x of read('scenes'))assert(fs.existsSync('site'+x.image))
for(const [a,b] of [['Un tren de cristal atraviesa un bosque de luciérnagas','a crystal train crosses a firefly forest'],['dos dragones rojos','two red dragons'],['montanas nevadas','snow-covered mountains'],['un castillo mágico','a magical castle'],['a red dragon in the sky','a red dragon in the sky'],['SDXL, luz suave, bokeh','SDXL, soft light, bokeh']])assert.equal(translate(a).text,b)
for(const ref of v.ref){
 const x=readLink('?source=noctilva&v=1&theme=enchanted-forest&style=cinematic&light=moonlight&mood=mysterious&palette=blue-violet&composition=wide&fantasy=85&realism=30&aspect=9%3A16&ref='+ref,v,C)
 assert.equal(x.href,'https://noctilva.com/obra/'+ref+'/')
 assert.equal(x.options.format,'portrait')
}
for(let seed=0;seed<100;seed++){
 const x=forge(C,{seed,base:'a stone lighthouse',focused:true})
 assert(x.positive.startsWith('a stone lighthouse'))
 assert(!x.positive.includes(x.parts.subject))
}
const model='@cf/ibm-granite/granite-4.0-h-micro'
for(const action of ['three','create'])assert.equal(prepare({action,text:'prueba',model:'SDXL',style:'cinematic',settings:{}},model).cost,18)
assert.equal((await (await api(new Request('https://fantasyforge.teklabtools.com/api/config'),{})).json()).enabled,false)
console.log('1.3 OK',v.ref.length,'returns')