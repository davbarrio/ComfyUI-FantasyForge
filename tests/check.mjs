import {forge} from '../site/engine.mjs'
import fs from 'node:fs'
const c=JSON.parse(fs.readFileSync('site/catalog.json'))
for(const o of JSON.parse(fs.readFileSync(0,'utf8'))){
 const {positive,negative}=forge(c,o)
 console.log(JSON.stringify([positive,negative]))
}
