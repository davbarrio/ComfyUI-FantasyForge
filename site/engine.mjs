export function forge(C,options={}){
 const o=options,seed=o.seed>>>0,profile=o.profile||'SDXL',locks={...o.locks}
 if(typeof locks.frame==='string')locks.frame=locks.frame.replace(/^(landscape|portrait|square) /,'')
 function roll(k,size=100){
  let x=seed
  for(const char of k)x=(Math.imul(x,1664525)+1013904223+char.charCodeAt(0))>>>0
  x=Math.imul(x^(x>>>16),2246822507)>>>0
  return ((x^(x>>>13))>>>0)%size
 }
 const n=k=>Number(o[k]??50),pick=(k,a)=>a.includes(locks[k])?locks[k]:a[roll(k,a.length)]
 const world=o.world>=0?+o.world:roll('world',C.world.length),w=C.world[world],b=C.world[o.mix]?.tag===w.tag?C.world[o.mix]:w
 const scene=pick('scene',b.scene)
 const tag=C.interior.includes(scene)?'inside':w.tag
 const [light,air]=C.rules[tag]||C.rules.default,dark=roll('dark')<n('dark')
 let subjects=w.subject.slice(0,5)
 for(const [k,i] of [['human',5],['animal',6]]){
  if(o[k]==='only'){subjects=[w.subject[i]];break}
  if(o[k]!=='off')subjects.push(w.subject[i])
 }
 const v={world,subject:pick('subject',subjects),scene,near:pick('near',w.near),event:pick('event',b.event),
 style:pick('style',roll('real')<n('real')?['photorealism']:C.style),
 mood:pick('mood',dark?C.mood.slice(10,20):C.mood.filter((_,i)=>i<10||i>=20)),
 light:pick('light',C.light.slice(light[0],dark?Math.min(light[1],20):light[1])),air:pick('air',C.air.slice(...air))}
 for(const k of ['frame','color','lens'])v[k]=pick(k,C[k])
 for(const [key,extra] of Object.entries(C.extraLocks))if([...C[key],...extra].includes(locks[key]))v[key]=locks[key]
 if(C.light.slice(...light).includes(locks.light))v.light=locks.light
 if(C.mood.includes(locks.mood))v.mood=locks.mood
 v.base=o.base?.trim()?o.base.trim()+', ':''
 const rules=C.exclusions
 if(rules.sun.includes(v.light)&&rules.wet.includes(v.air))
  v.air=pick('dry',C.air.slice(...air).filter(x=>!rules.wet.includes(x)))
 if(rules.flat.includes(v.style)&&!rules.illustrationLens.includes(v.lens))
  v.lens=pick('finish',rules.illustrationLens)
 v.far=pick('far',C.backdrop[w.tag])
 v.depthIndex=roll('depth',C.depthPatterns.length)
 const fill=template=>template.replace(/\{(\w+)\}/g,(_,k)=>v[k])
 v.depth=n('detail')>=30?fill(C.depthPatterns[v.depthIndex])+' ':''
 const magic=roll('eventChance',300)<n('magic')+n('fantasy')+n('surreal')&&n('fantasy')
 v.magic=profile==='SD1.5'?(magic?', '+v.event:''):(magic?'. '+v.event[0].toUpperCase()+v.event.slice(1)+'.':'.')
 v.frame=(o.format||'landscape')+' '+v.frame
 v.layout=roll('layout',C.profiles[profile].length)
 if(o.focused&&locks.style)v.style=locks.style
 if(o.focused&&locks.lens)v.lens=locks.lens
 const positive=o.focused&&o.base?.trim()?[o.base.trim(),v.frame,v.style,v.lens,...['light','color','mood'].map(k=>locks[k])].filter(Boolean).join(', '):fill(C.profiles[profile][v.layout])
 return {positive,negative:profile==='FLUX'?'':[profile.startsWith('SD')?'watermark, text, distorted anatomy':'',o.exclude?.trim()].filter(Boolean).join(', '),seed,profile,options:o,parts:v}
}
