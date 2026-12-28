import {forge} from './engine.mjs'
const $=id=>document.getElementById(id)
const metric=name=>window.dispatchEvent(new CustomEvent('forge-action',{detail:name}))
export async function start({C,t,generate,options,random,initial,scene}){
 const sets=await (await fetch('/collections.json')).json()
 const lang=document.documentElement.lang
 const say=s=>$('feedback').textContent=s
 const idea=$('idea'),out=$('draft'),neg=$('negative')
 const examples=[[idea.value,out.value],['A glasshouse drifting under the sea','A diver plants red kelp in a submerged greenhouse. Shafts of sunlight mark the curve of its roof, with distant rays passing over the glass.'],['A clockmaker on a tiny island','A clockmaker winds a lighthouse mechanism on a basalt island. Brass gears fill the foreground, a single white sail crosses the horizon.']]
 const controls={theme:[t('Temática','Theme'),sets.map(x=>x[lang])],palette:[t('Paleta','Palette'),C.color],light:[t('Iluminación','Lighting'),C.light],lens:[t('Acabado óptico','Lens treatment'),C.lens],mood:[t('Ambiente','Mood'),C.mood],realism:[t('Realismo','Realism'),[0,25,50,75,100]],fantasy:[t('Fantasía','Fantasy'),[0,25,50,75,100]],detail:[t('Complejidad','Complexity'),['minimal','balanced','intricate']],frame:[t('Composición','Composition'),C.frame],format:[t('Formato','Format'),['landscape','portrait','square']],length:[t('Longitud','Length'),['short','medium','long']],language:[t('Idioma','Language'),['English','Español']],exclude:[t('Exclusiones','Exclusions')]}
 for(const style of new Set(C.style))if(style!=='cinematic')$('art').add(new Option(style,style))
 for(const [id,[label,values]] of Object.entries(controls)){
  const l=document.createElement('label'),el=document.createElement(values?'select':'input')
  el.id='opt-'+id;l.textContent=label;l.append(el);$('settings').append(l)
  if(values){if(id!=='language')el.add(new Option('Auto',''));for(const v of values)el.add(new Option(v,v))}
  else el.maxLength=180
 }
 const mode=classic=>{$('app').hidden=!classic;$('maker').hidden=classic}
 mode(initial)
 if(initial&&location.search){$('target').value='SDXL';$('art').add(new Option(scene().parts.style,scene().parts.style));$('art').value=scene().parts.style;idea.value=out.value=scene().positive;neg.value=scene().negative;say(t('Punto de partida clásico','Classic starting point'))}
 document.querySelectorAll('a[href="#app"],a[href="#maker"]').forEach(a=>a.onclick=e=>{
  e.preventDefault();mode(a.hash==='#app');const el=document.querySelector(a.hash);el.tabIndex=-1;el.focus();el.scrollIntoView()
 })
 if(lang==='es' && $('atlas')){
  const entries=[...document.querySelectorAll('[data-key]')]
  const names=new Map(entries.map(el=>[el.dataset.key,el]))
  for(const id of ['art','pickstyle']){
   for(const option of $(id).options){
    option.value=option.value
    const row=names.get(option.value)
    if(row)option.textContent=row.querySelector('summary').firstChild.textContent.trim()
    if(option.value==='photorealism')option.textContent='Fotorrealismo'
   }
  }
  const explain=()=>{
   $('stylename').textContent=$('art').selectedOptions[0].textContent+'.'
   $('definition').textContent=names.get($('art').value)?.querySelector('p').textContent||'Apariencia de fotografía.'
  }
  $('art').addEventListener('change',explain)
  explain()
  const help=[...document.querySelectorAll('#handbook details p')]
  const context=document.createElement('p')
  context.className='hint'
  context.setAttribute('aria-live','polite')
  $('settings').before(context)
  for(const [i,key] of Object.keys(controls).entries()){
   const control=$('opt-'+key)
   const explainOption=()=>{context.textContent=help[6+i].textContent}
   control.addEventListener('focus',explainOption)
   control.addEventListener('change',explainOption)
  }
  context.textContent=help[6].textContent
  const model=document.createElement('div')
  model.className='model-note'
  model.setAttribute('aria-live','polite')
  $('target').closest('.quick').after(model)
  const explainModel=()=>{model.textContent=help[1+$('target').selectedIndex].textContent}
  $('target').addEventListener('change',explainModel)
  explainModel()
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  $('lookup').oninput=()=>{
   const q=normalize($('lookup').value.trim())
   for(const row of entries)row.hidden=!normalize(row.textContent).includes(q)
   $('matches').textContent=entries.filter(row=>!row.hidden).length+' estilos'
  }
  for(const button of document.querySelectorAll('[data-apply]'))button.onclick=()=>{
   const key=entries[+button.dataset.apply].dataset.key
   const dest=$('maker').hidden?'pickstyle':'art'
   $(dest).value=key
   $(dest).dispatchEvent(new Event('change'))
   $(dest).focus()
   $(dest).scrollIntoView({block:'center'})
  }
  document.querySelectorAll('[href="#handbook"]').forEach(a=>a.onclick=()=>{$('handbook').open=true})
 }
 function collection(i){
  const c=sets[i];if(!c)return
  mode(true);generate({...options(),world:c.world,base:c.base,seed:random(),count:1,mix:-1,locks:{}});$('app').scrollIntoView();metric('classic')
 }
 if(/^#collection-\d+$/.test(location.hash))collection(+location.hash.split('-')[1])
 document.querySelectorAll('[data-collection]').forEach(b=>b.onclick=()=>collection(+b.dataset.collection))
 async function copy(value,b){
  try{await navigator.clipboard.writeText(value);metric('copy');if(b)b.textContent=t('Copiado','Copied');else say(t('Prompt copiado','Prompt copied'))}
  catch{if(b)getSelection().selectAllChildren(b.previousElementSibling);else{out.select();say(t('Texto seleccionado. Usa Ctrl+C.','Selected. Use Ctrl+C.'))}}
 }
 document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b.previousElementSibling.textContent,b))
 $('clip').onclick=()=>copy(out.value)
 let index=0,previous='',busy=false,config={},widget,token
 const reveal=()=>{if(matchMedia('(max-width:800px)').matches)$('output').scrollIntoView()}
 function display(row,label){
  previous=out.value;out.value=row.positive;neg.value=row.negative||'';$('minus').hidden=!neg.value;say(label)
 }
 $('target').onchange=()=>{if(['Midjourney','FLUX','Generic'].includes($('target').value)){neg.value='';$('minus').hidden=true}}
 $('sample').onclick=()=>{index=(index+1)%examples.length;idea.value=examples[index][0];display({positive:examples[index][1]},t('Ejemplo editorial','Editorial example'));$('versions').replaceChildren()}
 function btn(id,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;$(id).append(b)}
 const favorites=()=>{try{return JSON.parse(localStorage.getItem('ffText12'))||[]}catch{return []}}
 function draw(){
  $('saved').replaceChildren()
  for(const x of favorites())btn('saved',x.positive.slice(0,75),()=>display(x,t('Favorito','Favorite')))
 }
 draw()
 btn('actions',t('♡ Favorito','♡ Favorite'),()=>{
  const list=favorites(),i=list.findIndex(x=>x.positive===out.value)
  if(i<0)list.unshift({positive:out.value,negative:neg.value});else list.splice(i,1)
  try{localStorage.setItem('ffText12',JSON.stringify(list.slice(0,100)));draw();metric('favorite');say(i<0?t('Guardado','Saved'):t('Eliminado','Removed'))}catch{say(t('Sin espacio','Storage unavailable'))}
 })
 btn('actions',t('Descargar','Download'),()=>{const a=document.createElement('a');a.download='fantasyforge.txt';a.href=URL.createObjectURL(new Blob([out.value,'\n',neg.value]));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);metric('download')})
 btn('actions',t('Comparar','Compare'),()=>{$('previous').textContent=previous||t('Referencia guardada. Edita el texto y compara de nuevo.','Reference saved. Edit and compare again.');if(!previous)previous=out.value})
 const params=()=>Object.fromEntries(Object.keys(controls).map(k=>[k,$('opt-'+k).value]))
 const paused=t('IA en pausa. Generación clásica gratuita disponible.','AI paused. Free classic generation available.')
 const quota=t('Has utilizado tus generaciones con IA de hoy. Puedes seguir creando con el generador clásico.','You have used your AI quota today. Continue with the classic generator.')
 function classic(action){
  const p=params(),i=$('opt-theme').selectedIndex-1
  const o={...options(),base:idea.value.slice(0,800),mix:-1,world:sets[i]?.world??-1,count:1,profile:({Midjourney:'Generic','SD 1.5':'SD1.5'})[$('target').value]||$('target').value,seed:random(),exclude:p.exclude,format:p.format||'landscape',locks:{style:$('art').value}}
  for(const [k,v] of Object.entries({color:p.palette,light:p.light,frame:p.frame,mood:p.mood,lens:p.lens}))if(v)o.locks[k]=v
  for(const [k,v] of Object.entries({real:p.realism,fantasy:p.fantasy,detail:({minimal:15,balanced:50,intricate:85})[p.detail]}))if(v)o[k]=+v
  if(action==='surprise')o.base=''
  if(o.profile==='Generic'&&$('target').value==='Midjourney')o.base=o.base.replace(/--[^ ]+/g,'')
  const row=forge(C,o)
  if(o.base.trim()){
   const v=row.parts
   const words=[o.base.trim(),p.frame||v.frame,p.lens||v.lens,p.light||v.light,p.palette||v.color,p.mood||v.mood,$('art').value]
   if(p.length==='short')words.splice(2,1)
   if(p.length==='long')words.push(v.air)
   if(i>=0)words.splice(1,0,sets[i].en)
   row.positive=[...new Set(words.filter(Boolean))].join(', ')
   if($('target').value==='Midjourney'&&p.format)row.positive+=' --ar '+({landscape:'16:9',square:'1:1',portrait:'9:16'})[p.format]
  }
  display({...row,negative:['FLUX','Generic'].includes(o.profile)?'':row.negative},t('Versión clásica sin IA. La idea se conserva en su idioma.','Classic version without AI. Your idea retains its language.'));metric('classic');reveal()
 }
 async function run(action){
  if(busy)return
  if(!config.enabled){
   if(['create','vary','surprise'].includes(action))return classic(action)
   say(paused);$('availability').scrollIntoView();return
  }
  if(!token){$('availability').textContent=t('Completa la verificación','Complete verification');$('challenge').scrollIntoView();return}
  const text=['create','three','surprise'].includes(action)?idea.value:out.value
  if(!text.trim()&&action!=='surprise'){say(t('Escribe una idea','Enter an idea'));return}
  if(!confirm(t('¿Enviar este texto y los ajustes a Cloudflare Workers AI?','Send this text and settings to Cloudflare Workers AI?')))return
  busy=true;$('create').disabled=true;say(t('Redactando…','Writing…'))
  try{
   const r=await fetch('/api/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:crypto.randomUUID(),token,action,text,model:$('target').value,style:$('art').value,settings:params()}),signal:AbortSignal.timeout(35000)})
   const data=await r.json()
   if(r.status===429){$('availability').textContent=data.error==='daily'?quota:t('Límite temporal o global. Usa el modo clásico.','Temporary or global limit. Use classic mode.');metric('quota');say($('availability').textContent);return}
   if(!r.ok)throw Error()
   $('availability').textContent=t('Te quedan '+data.left+' de '+data.limit+' generaciones gratuitas hoy',data.left+' of '+data.limit+' free generations left today')
   $('versions').replaceChildren();display(data.rows[0],'Workers AI · '+$('target').value)
   if(data.rows.length>1)data.rows.forEach((v,i)=>btn('versions',String(i+1),()=>display(v,'Workers AI')))
   metric(action==='vary'?'variation':'ai');reveal()
  }catch{say(t('No se pudo completar la petición. No se repite automáticamente.','Request failed. No automatic retry.'))}
  finally{busy=false;$('create').disabled=false;token=null;window.turnstile?.reset(widget)}
 }
 $('create').onclick=()=>run('create');document.querySelector('[data-op]').onclick=()=>run('vary')
 for(const [k,es,en] of [['improve','Mejorar','Improve'],['translate','Traducir','Translate'],['surprise','Sorpréndeme','Surprise me'],['fantasy','Más fantasía','More fantasy'],['real','Más realismo','More realism'],['cinema','Cine','Cinematic'],['three','Tres propuestas','Three proposals']])btn('actions',t(es,en),()=>run(k))
 for(const [id,name] of Object.entries({go:'classic',vary:'variation',surprise:'classic',fav:'favorite',txt:'download',json:'download',csv:'download',copy:'copy',copyNeg:'copy'}))$(id).addEventListener('click',()=>metric(name))
 document.addEventListener('click',e=>{if(e.target.closest('a[href^="https://noctilva.com/"]'))metric('noctilva')})
 if(location.protocol==='https:'&&location.hostname==='fantasyforge.teklabtools.com')try{
  const res=await fetch('/api/config',{cache:'no-store'})
  if(res.ok)config=await res.json()
  if(config.enabled){
   const script=document.createElement('script')
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
   script.onload=()=>{widget=turnstile.render('#challenge',{sitekey:config.sitekey,action:'prompt',callback:x=>token=x,'expired-callback':()=>token=null});$('availability').textContent=t('IA disponible. ','AI available. ')+$('policy').textContent}
   script.onerror=()=>{config={};$('availability').textContent=paused}
   document.head.append(script)
  }
 }catch{}
 if(!config.enabled){
  $('availability').textContent=t('IA en pausa. Generar prompt usa el modo clásico, sin traducción.','AI paused. Generate prompt uses classic mode without translation.')
  $('opt-language').disabled=true
  $('create').title=paused
  $('create').setAttribute('aria-describedby','availability')
  $('actions').querySelectorAll('button').forEach((b,i)=>{if(i>=3&&i!==5)b.hidden=true})
 }
}
