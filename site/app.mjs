import {labels} from './lexicon.mjs'
import {translate,vocabulary} from './translate.mjs'
import {start} from './create.mjs'
import {snapshot,recover} from './batches.mjs'

import {readLink} from './noctilva.mjs'
import {forge} from './engine.mjs'
const C=await (await fetch('/catalog.json')).json()
const lang=document.documentElement.lang,t=(es,en)=>lang==='en'?en:es,$=id=>document.getElementById(id)
vocabulary(C.world.map(w=>[w.es,w.en.toLowerCase()]))
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const sliders={fantasy:t('Fantasía','Fantasy'),magic:t('Magia','Magic'),real:t('Realismo','Realism'),surreal:t('Surrealismo','Surrealism'),detail:t('Complejidad','Complexity'),dark:t('Oscuridad','Darkness')}
const select=(id,label,arr)=>'<label>'+label+'<select id="'+id+'">'+arr.map(x=>'<option>'+x+'</option>').join('')+'</select></label>'
const worlds=['Auto',...C.world.map(w=>w[lang])]
const keys=['subject','scene','style','light','color','lens','mood','air','near','event','frame']
$('app').innerHTML=`
<div class="grid"><section><h2><i>01</i>${t('Tu idea','Your idea')}</h2><label>${t('Idea opcional','Optional idea')}<textarea id="base" maxlength="1600" rows="2" placeholder="${t('Un tren de cristal atraviesa un bosque de luciérnagas','A crystal train crosses a firefly forest')}"></textarea></label>
<div class="row"><button id="go" class="primary">✦ ${t('Generar prompt','Generate prompt')}</button><button id="surprise">⚄ ${t('Sorpréndeme','Surprise me')}</button></div>
<div class="aiBridge">
 <button id="enhance" aria-describedby="aiCost">${t('Traducir y mejorar con IA ✨','Translate and improve with AI ✨')}</button>
 <small id="bridgeQuota"></small>
 <small id="aiCost">${t('Mejora tu descripción con IA y genera un prompt profesional en inglés. Consume 1 consulta gratuita si recibes el resultado.','Improve your description and generate a professional English prompt. Uses 1 free request when you receive the result.')}</small>
</div>
<p class="hint">${t('Puedes escribir en español. Traducimos automáticamente las expresiones reconocidas al inglés','Write in English or Spanish. Recognised Spanish expressions are translated locally.')}</p><p id="unknown" role="status"></p>
<button hidden id="nativePreview">${t('Consultar traducción del dispositivo','Preview device translation')}</button>
<p id="deviceText" role="status"></p>
<div class="tiles">${[0,4,12,30,17,32].map((x,i)=>'<button data-w="'+x+'"><span aria-hidden="true">'+['♧','✧','♜','◈','❄','☽'][i]+'</span>'+worlds[x+1]+'</button>').join('')}</div>
${select('world',t('Los 40 universos','All 40 worlds'),worlds)}
<div class="fields" id="direction">${['style','color','mood','frame'].map((k,i)=>select('pick'+k,[t('Estilo','Style'),t('Paleta','Palette'),t('Emoción','Mood'),t('Composición','Composition')][i],['Auto',...new Set([...(C.extraLocks[k]||[]),...C[k]])])).join('')}</div>

<div class="fields">${select('profile',t('Modelo','Model'),['SDXL','FLUX','SD1.5','Generic'])}${select('count',t('Cantidad','Batch'),[1,5,10,25,50,100])}</div>
<details><summary>${t('Ajustes avanzados','Advanced settings')}</summary><div class="fields"><label>${t('Semilla','Seed')}<input type="number" id="seed" min="0" max="4294967295" value="42"></label>${select('format',t('Encuadre','Format'),['landscape','portrait','square'])}${Object.entries(sliders).map(([k,l])=>'<label>'+l+' <output>50</output><input type=range id="'+k+'"></label>').join('')}
${['human','animal'].map((k,i)=>select(k,i?t('Animales','Animals'):t('Personas','People'),['auto','off','only'])).join('')}</div>
${select('mix',t('Mezcla compatible','Compatible blend'),['Auto'])}
<label>${t('Exclusiones · sin negativo en FLUX','Exclusions · no negative for FLUX')}<input id="exclude" maxlength="500"></label>
<button id="goAdvanced">${t("Generar con estos ajustes","Generate with these settings")}</button><div id="locks" class="fields"></div><div class="row"><button id="preset">${t('Guardar preset','Save preset')}</button><button id="restore">${t('Restaurar','Restore')}</button><button id="config">↓ JSON</button><input id="file" type=file accept=".json"></div></details></section>
<section id="result"><h2><i>02</i>${t('Tu prompt','Your prompt')}</h2><small id="meta"></small><label>${t('Positivo','Positive')}<textarea id="pos" rows="7"></textarea></label>
<label>${t('Negativo','Negative')}<textarea id="neg" rows="2"></textarea></label>
<div class="row"><button id="copy" class="primary">${t('Copiar positivo','Copy positive')}</button><button id="copyNeg">${t('Copiar negativo','Copy negative')}</button><button id="vary">${t('Variar','Vary')}</button><button id="fav" aria-label="Favorito / Favorite">♡</button><button id="compare">${t('Comparar','Compare')}</button></div><p id="status" role="status"></p><div id="batch" class="row"></div>
<div class="row"><small>${t('Descargar','Download')}</small><button id="txt">TXT</button><button id="csv">CSV</button><button id="json">JSON</button></div>
</section></div>
<details><summary>${t('Historial y preferencias','History and preferences')}</summary><div class="row"><button aria-label="Favoritos / Favorites" id="stars">♡</button><button id="stats"></button><button id="backup">↓ JSON</button><button id="clear">${t('Borrar datos','Clear data')}</button><button id="undo">${t('Deshacer','Undo')}</button></div><label>${t('Valorar escena actual','Rate current scene')}<input id="rating" type=range min=1 max=5></label><label>${t('Motivo de rechazo','Rejection reason')}<input id="reason"></label><button id="reject">${t('Rechazar','Reject')}</button><label>${t('Buscar en el historial','Search history')}<input type=search id=search></label><div id="history"></div></details><dialog id="modal"><p id="message"></p><button id="close">OK</button></dialog>`
function review(){
 const missing=[...new Set(['base','exclude'].flatMap(id=>translate($(id).value).fragments))]
 $('unknown').textContent=missing.length?t('Revisa los términos conservados o usa la IA: ','Review these unchanged terms or use AI: ')+missing.slice(0,12).join(', ')+(missing.length>12?'…':''):''
 $('enhance').classList.toggle('needsReview',!!missing.length)
 $('deviceText').textContent=''
}
for(const id of ['base','exclude'])$(id).addEventListener('input',review)
const pair={sourceLanguage:'es',targetLanguage:'en'}
if(globalThis.Translator?.availability){
 Translator.availability(pair).then(status=>{
  if(status!=='available')return
  const b=$('nativePreview')
  b.hidden=false
  b.onclick=async()=>{
   const value=$('base').value
   if(!value.trim()||/[<>()\[\]:]/.test(value)){$('deviceText').textContent=t('Usa texto libre sin sintaxis técnica.','Use plain text without prompt syntax.');return}
   b.disabled=true
   let engine
   try{
    if(await Translator.availability(pair)!=='available')throw Error()
    engine=await Translator.create(pair)
    const result=await engine.translate(value)
    if($('base').value===value)$('deviceText').textContent=result
   }catch{$('deviceText').textContent=t('Traducción del dispositivo no disponible.','Device translation unavailable.')}
   finally{engine?.destroy?.();b.disabled=false}
  }
 }).catch(()=>{})
}
const fields=['profile','base','exclude','format','human','animal','count','seed',...Object.keys(sliders)]
function saved(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
const session=recover({...saved('ffBatch',{}),history:saved('ff1',[])})
let historyData=session.history,batch=[],current,stars=false,undo,reference
function blend(){
 const w=C.world[$('world').selectedIndex-1]
 $('mix').replaceChildren(new Option('Auto','-1'))
 C.world.forEach((v,i)=>{if(w&&v!==w&&v.tag===w.tag)$('mix').add(new Option(v[lang],i))})
}
$('world').onchange=blend
blend()
function options(){
 const o=Object.fromEntries(fields.map(k=>[k,$(k).value]))
 o.original=o.base;o.base=translate(o.original).text;o.focused=!!o.base.trim()
 o.seed=+$('seed').value>>>0;o.world=$('world').selectedIndex-1;o.mix=+$('mix').value;o.locks=JSON.parse($('app').dataset.cue||'{}')
 for(const k of keys)if($('l'+k)?.checked&&!$('pick'+k))o.locks[k]=current.parts[k]
 for(const k of ['style','color','mood','frame']){
  const choice=$('pick'+k)
  if(choice.selectedIndex>0)o.locks[k]=choice.value
 }
 if(keys.some(k=>$('l'+k)?.checked&&!$('pick'+k))&&o.world<0)o.world=current.parts.world
 return o
}
function restore(o){
 if(!C.profiles[o.profile]||!Number.isInteger(o.world)||o.world< -1||o.world>=40)throw Error()
 for(const k of fields)if(o[k]!=null)$(k).value=o[k]
 $('app').dataset.cue=JSON.stringify(Object.fromEntries(['light','lens'].filter(k=>o.locks?.[k]&&!o.automatic?.includes(k)).map(k=>[k,o.locks[k]])))
 $('base').value=o.original??o.base??''
 if(o.originalExclude!==undefined)$('exclude').value=o.originalExclude
 review()
 $('world').selectedIndex=o.world+1;blend();$('mix').value=o.mix??-1
 for(const k of ['style','color','mood','frame']){
  const choice=$('pick'+k)
  if(k==='style'&&o.locks?.style&&!Array.from(choice.options).some(a=>a.value===o.locks.style))choice.add(new Option(o.locks.style,o.locks.style))
  choice.value=o.automatic?.includes(k)?'Auto':o.locks?.[k]||'Auto'
  if(choice.selectedIndex<0)choice.selectedIndex=0
 }
 for(const k in sliders)$(k).oninput()
}
function save(){
 renderHistory()
 persist()
}
function persist(){
 try{
  const {history,...selection}=snapshot(historyData,batch,current)
  localStorage.removeItem('ffBatch')
  localStorage.setItem('ff1',JSON.stringify(history))
  if(history.length)localStorage.setItem('ffBatch',JSON.stringify(selection))
 }catch{$('status').textContent=t('Almacenamiento lleno','Storage full')}
}
$('search').oninput=renderHistory
function renderHistory(){
 $('stars').textContent=t('♥ Favoritos','♥ Favorites')
 $('stars').setAttribute('aria-pressed',String(stars))
 $('stats').textContent=historyData.length+' · ★ '+historyData.filter(x=>x.rating>=4).length+' · × '+historyData.filter(x=>x.rejected).length
 $('history').replaceChildren()
 for(const x of historyData.filter(x=>(!stars||x.fav)&&x.positive.toLowerCase().includes($('search').value.toLowerCase()))){
 const b=document.createElement('button');b.textContent=(x.fav?'♥ ':'')+(x.rating||'–')+' ★ '+x.positive.slice(0,100)
 b.onclick=()=>{batch=[x];show(x);$('result').scrollIntoView()};$('history').append(b)}
}
function ready(on){
 for(const e of $('result').querySelectorAll('button,textarea,select'))e.disabled=!on
 for(const k of ['rating','reason','reject'])$(k).disabled=!on
}
function show(x){
 ready(true);
 current=x;if(historyData.includes(x)){historyData=[x,...historyData.filter(y=>y!==x)];save()}restore(x.options)
 $('pos').value=x.positive;$('neg').value=x.negative;$('meta').textContent=x.profile+' / '+x.seed+(x.options.focused&&x.options.world<0?'':' · '+worlds[x.parts.world+1])
 favoriteLabel();$('rating').value=x.rating||3;$('reason').value=x.reason||''
 $('locks').replaceChildren()
 for(const k of keys){
 if($('pick'+k))continue
 const l=document.createElement('label'),a=document.createElement('input')
 a.type='checkbox';a.id='l'+k;a.checked=!!x.options.locks?.[k]&&!x.options.automatic?.includes(k);l.append(a,' 🔒 '+x.parts[k]);$('locks').append(l)}
 $('batch').replaceChildren()
 if(batch.length>1){
 const indicator=document.createElement('span')
 indicator.textContent=(batch.indexOf(x)+1)+' / '+batch.length
 $('batch').append(indicator)
 }
 if(batch.length>1)batch.forEach((r,i)=>{let b=document.createElement('button');b.textContent=i+1;b.setAttribute('aria-pressed',String(r===x));b.onclick=()=>show(r);$('batch').append(b)})
}
function generate(o,fixed=false){
 if(o.exclude){o.originalExclude=o.originalExclude??o.exclude;o.exclude=translate(o.originalExclude).text}
 if(o.original!==undefined){o.base=translate(o.original).text;o.focused=!!o.base.trim()}
 batch=[]
 let skipped=0
 for(let i=0;i<Number(o.count||1);i++){
 let x
 for(let tries=0;tries<15;tries++){
 const seed=(o.seed+i+skipped)>>>0
 const photo=o.focused&&/\b(?:photo(?:graph(?:y|ic)?)?|(?:hyper|photo|ultra)?realistic|portrait|headshot|macro)\b/i.test(o.base)
 const locks={...o.locks},automatic=[...(o.automatic||[])]
 if(photo){
  const frames=['eye level','three quarter view','central symmetry','rule of thirds','off-axis framing','frame within frame','deep perspective','leading lines','negative space above','subject on left','subject on right','balanced asymmetry','medium distance','axial alignment','lower third anchor','upper third focus','diagonal flow','open framing']
  const auto={style:'photorealism',frame:frames[Math.floor(seed/6)%frames.length],lens:['clean digital capture','fine film grain','selective focus','crisp microcontrast','subtle bokeh','deep focus'][seed%6]}
  for(const [k,v] of Object.entries(auto))if(!locks[k]){locks[k]=v;automatic.push(k)}
 }
 x=forge(C,{...o,seed,locks,automatic})
 const recent=batch.slice(-12)
 const similar=recent.some(y=>y.parts.subject===x.parts.subject&&y.parts.scene===x.parts.scene)
 const duplicate=historyData.some(y=>y.positive===x.positive)
 if(fixed||(!duplicate&&!similar)||tries===14)break
 skipped++
 }
 const known=historyData.find(y=>y.positive===x.positive&&y.options.original===x.options.original&&y.negative===x.negative)
 batch.push(known||x);if(!known)historyData.unshift(x)
 }
 historyData=historyData.filter((x,i)=>i<300||x.fav||x.rating).slice(0,800)
 historyData=[...new Set([...batch,...historyData])].slice(0,800);show(batch[0]);$('status').textContent=batch.length+' · '+t('Similares omitidos','Similar skipped')+' '+skipped
}
for(const k in sliders)$(k).oninput=()=>$(k).previousElementSibling.value=$(k).value
let explicit=false
$('seed').oninput=()=>explicit=true
$('go').onclick=()=>{const o=options();if(!explicit)o.seed=random();generate(o,explicit);explicit=false}
$('goAdvanced').onclick=()=>$('go').click()
$('vary').onclick=()=>{const o=options();o.world=current.parts.world;o.locks.subject=current.parts.subject;o.seed=random();generate(o)}
$('surprise').onclick=()=>{
 const weights=C.world.map((_,i)=>Math.max(1,5+historyData.filter(x=>x.parts.world===i).reduce((a,x)=>a+(x.rejected?-3:(x.rating||3)-3)+(x.fav?1:0),0)))
 let r=Math.random()*weights.reduce((a,b)=>a+b)
 generate({...options(),world:weights.findIndex(x=>(r-=x)<0),mix:-1,seed:random(),locks:{},base:'',original:''})
}
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{$('world').selectedIndex=+b.dataset.w+1;blend();generate({...options(),world:+b.dataset.w,seed:random()})})
function modal(s){$('message').textContent=s;$('modal').showModal()}
$('close').onclick=()=>$('modal').close()

$('compare').onclick=()=>{if(reference){modal(reference+' ↔ '+current.positive);reference=null}else{reference=current.positive;$('status').textContent=t('Elige otra escena y pulsa Comparar','Choose another scene and compare again')}}
$('pos').oninput=$('neg').oninput=()=>{current.positive=$('pos').value;current.negative=$('neg').value;persist()}
$('pos').onchange=$('neg').onchange=renderHistory
async function copy(id){
 const input=$(id)
 if(!input.value){$('status').textContent=t('Campo vacío','Empty field');return}
 try{
  await navigator.clipboard.writeText(input.value)
  $('status').textContent=t('✓ Texto copiado','✓ Text copied')
 }catch{
  input.focus();input.select()
  $('status').textContent=t('Texto seleccionado. Usa Copiar.','Text selected. Use Copy.')
 }
}
$('copy').onclick=()=>copy('pos')
$('copyNeg').onclick=()=>copy('neg')
function favoriteLabel(){
 $('fav').setAttribute('aria-pressed',String(!!current.fav))
 $('fav').textContent=current.fav?t('♥ Guardado','♥ Saved'):t('♡ Favorito','♡ Favorite')
}
$('fav').onclick=()=>{current.fav=!current.fav;favoriteLabel();save()}
$('stars').onclick=()=>{stars=!stars;renderHistory()}
$('rating').onchange=()=>{current.rating=+$('rating').value;current.rejected=false;save()}
$('reject').onclick=()=>{current.rejected=true;current.reason=$('reason').value;save()}
$('stats').onclick=()=>modal(t('Sorpréndeme pondera cada universo según estrellas, favoritos y rechazos. Sin entrenamiento.','Surprise weights worlds by ratings, favorites and rejections. No training.'))
$('clear').onclick=()=>{for(const key of ['ffHistory13','ffText12'])localStorage.removeItem(key);$('recent').replaceChildren();$('saved').replaceChildren();undo=historyData;historyData=[];localStorage.removeItem('preset');save()}
$('undo').onclick=()=>{if(undo){historyData=undo;save()}}
function download(name,data){
 const a=document.createElement('a');a.download='fantasyforge.'+name;a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('json').onclick=()=>download('json',JSON.stringify(batch))
$('backup').onclick=()=>download('history.json',JSON.stringify(historyData))
$('txt').onclick=()=>download('txt',batch.map(x=>x.positive+'\n'+x.negative).join('\n\n'))
const quote=s=>'"'+String(s).replace(/^[\s=+@-]/,"'$&").replaceAll('"','""')+'"'
$('csv').onclick=()=>download('csv','seed,positive,negative\r\n'+batch.map(x=>[x.seed,x.positive,x.negative].map(quote).join(',')).join('\r\n'))
$('preset').onclick=()=>localStorage.setItem('preset',JSON.stringify(options()))
$('restore').onclick=()=>{const o=JSON.parse(localStorage.getItem('preset'));if(o)generate(o,true)}
$('config').onclick=()=>download('config.json',JSON.stringify(options()))
$('file').onchange=async e=>{
 try{const file=e.target.files[0];if(file.size>5000000)throw Error()
 const a=JSON.parse(await file.text())
 const valid=o=>Object.hasOwn(C.profiles,o.profile)&&[1,5,10,25,50,100].includes(+o.count)&&Number.isInteger(o.world)&&o.world>=-1&&o.world<40&&typeof o.base==='string'&&typeof o.exclude==='string'
 if(Array.isArray(a)&&a.length<=800&&a.every(x=>valid(x.options)&&x.parts&&typeof x.positive==='string'&&typeof x.negative==='string')){undo=historyData;historyData=a;save();if(a.length){batch=[a[0]];show(a[0])}}
 else if(valid(a))generate(a,true);else throw Error()
 }catch{modal('JSON inválido / Invalid JSON')}
}
let inspiration
if(location.search){
 try{
  const vocabulary=await (await fetch('/noctilva-v1.json',{referrerPolicy:'no-referrer'})).json()
  inspiration=readLink(location.search,vocabulary,C)
 }catch{ /* The regular generator remains available offline. */ }
}
const reload=performance.getEntriesByType('navigation')[0]?.type==='reload'
const samePage=history.state?.forgeSession===true
history.replaceState({forgeSession:true},'')
function resume(){batch=session.batch;show(batch[session.active])}
if(inspiration){
 const {options:creative,href}=inspiration
 const panel=document.createElement('aside')
 panel.className='inspiration row'
 const badge=document.createElement('strong')
 badge.textContent=t('Inspirado en NOCTILVA','Inspired by NOCTILVA')
 const vary=document.createElement('button')
 vary.textContent=t('Crear otra variación','Create another variation')
 const defaults=options()
 const reset=document.createElement('button')
 reset.textContent=t('Restablecer inspiración','Restore inspiration')
 reset.onclick=()=>{
  const text=$('base').value,exclude=$('exclude').value
  restore({...defaults,...creative,base:text,original:text,exclude})
  window.dispatchEvent(new Event('restore-inspiration'))
 }
 panel.append(reset)
 const create=()=>generate({...defaults,...creative,base:'',exclude:'',count:'1',profile:'SDXL',mix:-1,seed:random()})
 vary.onclick=()=>{window.dispatchEvent(new Event('classic-mode'));$('app').hidden=false;$('maker').hidden=true;create();$('result').scrollIntoView({block:'start'})}
 panel.append(badge,vary)
 if(href){
  const back=document.createElement('a')
  back.href=href
  back.rel='noreferrer'
  back.textContent=t('Volver a la obra original','Back to the original artwork')
  panel.append(back)
 }
 document.querySelector('.hero').after(panel)
 if(reload&&samePage&&session.batch.length)resume();else restore({...defaults,...creative,base:'',exclude:'',count:'1',profile:'SDXL',mix:-1,seed:random()})
}else if(reload&&samePage&&session.batch.length){resume()}else if(/^#scene-[0-5]$/.test(location.hash)){
 recipe(document.querySelector('[href="'+location.hash+'"][data-recipe]'),true)
}else if(historyData.length){resume()}
const manual=new Set()
function trackChoice(e){if(e.target.id)manual.add(e.target.id)}
$('app').addEventListener('change',trackChoice)
$('maker').addEventListener('change',trackChoice)
for(const b of document.querySelectorAll('[data-w]'))b.addEventListener('click',()=>manual.add('world'))
function detach(){
 if(!$('base').value.trim())return
 if(!manual.has('world')){$('world').selectedIndex=0;blend()}
 for(const id of ['pickstyle','pickcolor','pickmood','pickframe','art','opt-theme','opt-light','opt-palette','opt-mood','opt-frame','opt-realism','opt-fantasy','opt-format','opt-lens']){
  if($(id)&&!manual.has(id))$(id).selectedIndex=0
 }
 if(inspiration)for(const id of ['fantasy','real','format']){
  if(!manual.has(id)&&inspiration.options[id]!=null){$(id).value=id==='format'?'landscape':50;$(id).oninput?.()}
 }
 for(const input of $('locks').querySelectorAll('input'))if(!manual.has(input.id))input.checked=false
 $('app').dataset.cue='{}'
}
$('base').addEventListener('input',e=>{if(e.isTrusted)detach()})
$('idea').addEventListener('input',e=>{$('base').value=$('idea').value;if(e.isTrusted)detach();review()})
addEventListener('restore-inspiration',()=>manual.clear())
if(!current){ready(false);renderHistory()}
if(location.protocol==='https:' && 'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js')

function recipe(link,preload=false){
 $('app').hidden=false;document.getElementById('maker').hidden=true;window.dispatchEvent(new Event('classic-mode'))
 const [world,style,color,mood,frame]=JSON.parse(link.dataset.recipe)
 ;(preload?restore:generate)({...options(),world,mix:-1,base:'',original:'',count:1,seed:random(),locks:{style,color,mood,frame}})
 document.querySelector('#app').scrollIntoView()
}
document.querySelectorAll('[data-recipe]').forEach(link=>link.onclick=e=>{
 e.preventDefault()
 recipe(link)
})
for(const b of document.querySelectorAll('#go,#surprise,[data-w]')){
 b.addEventListener('click',()=>{if(matchMedia('(max-width:780px)').matches)$('result').scrollIntoView()})
}
for(const link of document.querySelectorAll('[data-jump]')){
 link.onclick=event=>{
  event.preventDefault()
  const target=document.getElementById(link.hash.slice(1))
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView()
 }
}



await start({C,t,generate,restore,options,random,manual,initial:!!inspiration||new URLSearchParams(location.search).has('source')||location.hash.startsWith('#scene-')||location.hash==='#app'||(reload&&session.batch.length>1),creative:inspiration?.options,scene:()=>current})

if(lang==='es'){
 function localize(option){
  const value=option.value
  if(Object.hasOwn(labels,value)){option.value=value;option.textContent=labels[value]}
 }
 document.querySelectorAll('main option').forEach(localize)
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes)if(node.tagName==='OPTION')localize(node)
 }).observe(document.querySelector('main'),{childList:true,subtree:true})
}
review()
