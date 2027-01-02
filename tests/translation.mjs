import fs from 'node:fs'
import assert from 'node:assert/strict'
const {translate,vocabulary}=await import(process.argv[2]||'../site/translate.mjs')
vocabulary?.(JSON.parse(fs.readFileSync(new URL('../site/catalog.json',import.meta.url))).world.map(w=>[w.es,w.en.toLowerCase()]))
const rows=fs.readFileSync(new URL('./translation.tsv',import.meta.url),'utf8').trim().split(/\r?\n/).map(x=>x.split('\t'))
assert(new Set(rows.map(r=>r[0])).size>=150)
let exact=0,flags=0
for(const [input,expected,fragment] of rows){
 const r=translate(input)
 if(r.text===expected)exact++
 if(fragment?r.fragments?.includes(fragment):!r.unknown)flags++
 if(!process.argv[2]&&(r.text!==expected||!!fragment!==r.unknown))console.log(input,'=>',r.text,r.fragments)
}
console.log({total:rows.length,exact,flags})
if(!process.argv[2]){assert.equal(exact,rows.length);assert.equal(flags,rows.length)}
