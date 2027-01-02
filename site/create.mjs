import {library} from './library.mjs'
const $=id=>document.getElementById(id)
const metric=name=>window.dispatchEvent(new CustomEvent('forge-action',{detail:name}))
export function resolveStyle(text,manual){
 if(manual)return manual
 const q=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const tags=[]
 if(/foto|photo|realism|realist|hiperreal/.test(q))tags.push('realistic photography')
 if(/cinema|cine\b/.test(q))tags.push('cinematic lighting')
 if(/macro/.test(q))tags.push('macro')
 if(/retrato|portrait/.test(q))tags.push('portrait')
 if(/fauna|wildlife|animales/.test(q))tags.push('wildlife')
 return tags.join(', ')||'Match the medium and style requested in the idea'
}
export async function start({C,t,generate,restore,options,random,creative,scene,manual}){
 const sets=await (await fetch('/collections.json')).json()
 const lang=document.documentElement.lang
 const say=s=>$('feedback').textContent=s
 const idea=$('idea'),out=$('draft'),neg=$('negative')
 const examples=[['A train of crystal in a firefly forest',''],['A glasshouse drifting under the sea','A diver plants red kelp in a submerged greenhouse. Shafts of sunlight mark the curve of its roof, with distant rays passing over the glass.'],['A clockmaker on a tiny island','A clockmaker winds a lighthouse mechanism on a basalt island. Brass gears fill the foreground, a single white sail crosses the horizon.']]
 const controls={theme:[t('Temática','Theme'),sets.map(x=>x[lang])],palette:[t('Paleta','Palette'),C.color],light:[t('Iluminación','Lighting'),C.light],lens:[t('Perspectiva','Perspective'),C.lens],mood:[t('Ambiente','Mood'),C.mood],realism:[t('Realismo','Realism'),[0,25,50,75,100]],fantasy:[t('Fantasía','Fantasy'),[0,25,50,75,100]],detail:[t('Complejidad','Complexity'),['minimal','balanced','intricate']],frame:[t('Composición','Composition'),C.frame],format:[t('Formato','Format'),['landscape','portrait','square']],length:[t('Longitud','Length'),['short','medium','long']],language:[t('Idioma','Language'),['English','Español']],exclude:[t('Exclusiones','Exclusions')]}
 for(const style of new Set(C.style))if(style!=='cinematic')$('art').add(new Option(style,style))
 $('art').add(new Option(t('Automático según mi idea','Automatic from my idea'),''),0)
 $('art').value=''
 for(const [id,[label,values]] of Object.entries(controls)){
  const l=document.createElement('label'),el=document.createElement(values?'select':'input')
  el.id='opt-'+id;l.textContent=label;l.append(el);$('settings').append(l)
  if(values){if(id!=='language')el.add(new Option('Auto',''));for(const v of values)el.add(new Option(v,v))}
  else el.maxLength=180
 }
 const mode=classic=>{
  $('app').hidden=!classic;$('maker').hidden=classic
  document.querySelectorAll('.paths a').forEach(a=>a.setAttribute('aria-current',String((a.hash==='#app')===classic)))
 }
 mode(true)
 addEventListener('classic-mode',()=>mode(true))
 $('base').addEventListener('input',()=>idea.value=$('base').value)
 idea.oninput=()=>$('base').value=idea.value
 function applyInspiration(){
  if(!creative)return
  const mapping={style:'art',light:'opt-light',color:'opt-palette',mood:'opt-mood',frame:'opt-frame'}
  for(const [key,value] of Object.entries(creative.locks)){
   const select=$(mapping[key]);if(!select)continue
   if(!Array.from(select.options).some(o=>o.value===value))select.add(new Option(value,value))
   select.value=value
  }
  idea.value=$('base').value||C.world[creative.world]?.en||''
  for(const [key,value] of Object.entries({fantasy:creative.fantasy,realism:creative.real,format:creative.format})){
   if(value==null)continue
   const el=$('opt-'+key);if(!Array.from(el.options).some(o=>o.value===String(value)))el.add(new Option(value,value));el.value=value
  }
 }
 if(!$('base').value)applyInspiration()
 addEventListener('restore-inspiration',applyInspiration)
 $('enhance').onclick=()=>{
  if(busy)return
  const o=options()
  idea.value=$('base').value
  $('target').value=o.profile==='SD1.5'?'SD 1.5':o.profile
  $('target').onchange()
  const set=(id,value)=>{
   const el=$(id)
   if(el.tagName==='SELECT'&&value&&!Array.from(el.options).some(x=>x.value===String(value)))el.add(new Option(value,value))
   el.value=value??''
  }
  set('art',o.locks.style||'')
  for(const [k,id] of Object.entries({color:'palette',mood:'mood',frame:'frame',lens:'lens',light:'light'}))set('opt-'+id,o.locks[k])
  for(const [k,id] of Object.entries({real:'realism',fantasy:'fantasy',format:'format'}))set('opt-'+id,manual.has(k)?o[k]:'')
  set('opt-theme',o.world>=0?C.world[o.world][lang]:'')
  set('opt-exclude',o.exclude)
  set('opt-language','English')
  if(manual.has('detail'))set('opt-detail',+o.detail<34?'minimal':+o.detail>66?'intricate':'balanced')
  mode(false);metric('mode-ai')
  if(location.protocol==='https:')refresh()
  idea.focus({preventScroll:true});$('maker').scrollIntoView({block:'start'})
 }
 document.querySelectorAll('a[href="#app"],a[href="#maker"]').forEach(a=>a.onclick=e=>{
  e.preventDefault()
  if(a.hash==='#maker'&&$('base').value)idea.value=$('base').value
  mode(a.hash==='#app');if(!$('maker').hidden&&location.protocol==='https:')refresh();metric(a.hash==='#app'?'mode-classic':'mode-ai');const el=document.querySelector(a.hash);el.tabIndex=-1;el.focus();el.scrollIntoView()
 })
 function collection(i,preload=false){
  const c=sets[i];if(!c)return
  mode(true);(preload?restore:generate)({...options(),world:c.world,original:c.base,base:c.base,seed:random(),count:1,mix:-1,locks:{}});$('app').scrollIntoView();if(!preload)metric('classic')
 }
 if(/^#collection-\d+$/.test(location.hash))collection(+location.hash.split('-')[1],true)
 document.querySelectorAll('[data-collection]').forEach(b=>b.onclick=()=>collection(+b.dataset.collection))
 async function copy(value,b){
  try{await navigator.clipboard.writeText(value);metric('copy');if(b)b.textContent=t('Copiado','Copied');else say(t('Prompt copiado','Prompt copied'))}
  catch{if(b)getSelection().selectAllChildren(b.previousElementSibling);else{out.select();say(t('Texto seleccionado. Usa Ctrl+C.','Selected. Use Ctrl+C.'))}}
 }
 document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b.previousElementSibling.textContent,b))
 $('clip').onclick=()=>copy(out.value)
 $('recoverDraft').onclick=()=>{if(previous)display({positive:previous,negative:priorNegative},t('Recuperado','Restored'))}
 let index=0,previous='',priorNegative='',busy=false,config={},widget,token
 const reveal=()=>{mode(false);out.focus({preventScroll:true});$('output').scrollIntoView({block:'center'})}
 function display(row,label){
  priorNegative=neg.value;previous=out.value;$('recoverDraft').hidden=!previous;out.value=row.positive;neg.value=row.negative||'';$('minus').hidden=!neg.value;say(label)
 }
 $('target').onchange=()=>{if(['Midjourney','FLUX','Generic'].includes($('target').value)){neg.value='';$('minus').hidden=true}}
 $('sample').onclick=()=>{index=(index+1)%examples.length;idea.value=examples[index][0];idea.oninput();$('versions').replaceChildren()}
 function btn(id,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;$(id).append(b)}
 const log=()=>{try{return JSON.parse(localStorage.getItem('ffHistory13'))||[]}catch{return []}}
 function remember(){
  if(!out.value.trim())return
  const list=[{positive:out.value,negative:neg.value,idea:idea.value},...log().filter(x=>x.positive!==out.value)].slice(0,80)
  try{localStorage.setItem('ffHistory13',JSON.stringify(list));past()}catch{}
 }
 function past(){
  $('recent').replaceChildren()
  for(const x of log())btn('recent',x.positive.slice(0,76),()=>{display(x,t('Recuperado','Restored'));idea.value=x.idea;idea.oninput()})
 }
 past()
 out.addEventListener('change',remember);neg.addEventListener('change',remember)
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
 const paused=t('La inteligencia artificial no está disponible en este momento. Puedes seguir creando con el generador clásico','AI is currently unavailable. You can continue with the classic generator.')
 const quota=t('Has utilizado tus 5 consultas gratuitos de hoy. Podrás volver a utilizar la IA gratis cuando se renueve tu cuota. Mientras tanto, sigue creando sin límites con el generador clásico','You used all five free requests today. Use the unlimited classic generator until your quota resets.')
 const globalQuota=t('Se han agotado los créditos gratuitos de IA de hoy. El generador clásico continúa disponible sin límites','Today’s free AI credits have run out. The classic generator remains unlimited.')
 let timer,waiting=0,clock,sequence=0
 const notice=$('aiStatus')
 const note=msg=>{notice.textContent=msg}
 function lock(){
  const blocked=busy||waiting>Date.now()||!config.enabled||['daily','global'].includes(config.error)
  $('create').disabled=blocked
  $('maker').querySelectorAll('[data-op],#actions button').forEach((b,i)=>{if(i===0||i>3)b.disabled=blocked})
 }
 function countdown(msg,seconds){
  clearInterval(clock)
  waiting=Date.now()+seconds*1000
  const tick=()=>{
   const left=Math.ceil((waiting-Date.now())/1000)
   if(left>0)note(msg+' · '+left+' s')
   else{clearInterval(clock);waiting=0;note(t('Puedes volver a generar.','Ready to generate.'));refresh()}
   lock()
  }
  clock=setInterval(tick,1000);tick()
 }
 let progress
 const messages={
  daily:quota,global:globalQuota,
  cooldown:t('Pausa entre solicitudes','Time between requests'),
  capacity:t('La IA está ocupada','AI is busy'),
  inflight:t('Hay una solicitud en curso','A request is in progress'),
  duplicate:t('Solicitud ya recibida','Request already received'),
  reset:t('Renovando la cuota','Resetting quota'),
  attempts:t('Límite diario de intentos fallidos','Daily failed attempt limit'),
  expired:t('Verificación caducada. Verifica de nuevo.','Verification expired. Verify again.'),
  verification:t('Completa la verificación de Cloudflare.','Complete Cloudflare verification.'),
  format:t('La IA devolvió un formato inválido. Conservas tu crédito.','Invalid AI output. Your credit is intact.'),
  provider:t('Gemma no respondió correctamente. Conservas tu crédito.','Gemma failed. Your credit is intact.'),
  budget:t('No se pudo consultar la cuota.','Quota service unavailable.'),
  invalid:t('Revisa la longitud de tu idea y ajustes.','Check idea and settings length.'),
  paused
 }

 function state(data){
  clearInterval(timer)
  const exhausted=['daily','global'].includes(data.error)
  const enabled=!!data.enabled&&!exhausted
  lock()
  const label=enabled?t('Crear con IA','Create with AI'):exhausted?t('IA · Sin saldo','AI · Daily limit'):t('IA · En pausa','AI · Paused')
  $('aiNav').lastChild.textContent=label
  $('balance').textContent=enabled?t(data.left+' de '+data.limit+' consultas gratis disponibles',data.left+' of '+data.limit+' free requests available'):label
  const msg=data.error==='daily'?quota:data.error==='global'?globalQuota:enabled?$('balance').textContent:paused
  $('bridgeQuota').textContent=data.enabled?t(data.left+' de '+data.limit+' disponibles',data.left+' of '+data.limit+' available'):label
  $('availability').textContent=msg
  if(!data.reset||!data.now||!data.enabled)return
  const start=performance.now()
  function tick(){
   const remaining=data.reset-data.now-(performance.now()-start)
   if(remaining<=0){clearInterval(timer);refresh();return}
   $('availability').textContent=msg+' · '+t('Renovación','Reset')+' 00:00 UTC ('+new Date(data.reset).toLocaleTimeString()+') · '+new Date(remaining).toISOString().slice(11,19)
  }
  tick();timer=setInterval(tick,1000)
 }
 async function run(action){
  if(busy||$('create').disabled)return
  if(!config.enabled){
   state({})
   say(paused);$('availability').scrollIntoView();return
  }
  if(!$('aiConsent').checked){note(t('Confirma el envío del texto a Cloudflare.','Confirm sending the text to Cloudflare.'));$('aiConsent').focus();return}
  if($('opt-exclude').value.length>180){note(t('Reduce las exclusiones a 180 caracteres.','Shorten exclusions to 180 characters.'));$('opt-exclude').closest('details').open=true;$('opt-exclude').focus();return}
  if(!token){note(messages.verification);$('challenge').scrollIntoView({block:'center'});return}
  const text=['create','three','surprise'].includes(action)?idea.value:out.value
  if(!text.trim()&&action!=='surprise'){note(t('Escribe una idea o genera primero un prompt.','Enter an idea or generate a prompt first.'));return}
  const id=crypto.randomUUID(),start=Date.now(),headers={'Content-Type':'application/json'}
  busy=true;$('create').textContent=t('Generando…','Generating…');lock();notice.setAttribute('aria-busy','true')
  const update=()=>note(t('La IA está desarrollando tu idea…','AI is developing your idea…')+' '+Math.floor((Date.now()-start)/1000)+' s')
  update();progress=setInterval(update,1000)
  try{
   const r=await fetch('/api/prompt',{method:'POST',headers,body:JSON.stringify({id,token,action,text,intensity:$('intensity').value,model:$('target').value,style:resolveStyle(text,$('art').value),settings:params()}),signal:AbortSignal.timeout(75000)})
   const data=await r.json()
   clearInterval(progress)
   if(!r.ok){
    const msg=messages[data.error]||t('No se completó la solicitud.','Request failed.')
    if(data.error==='global')$('availability').textContent=globalQuota
    const seconds=Number(r.headers.get('Retry-After')||data.retryAfter)
    if(seconds>0)countdown(msg,seconds)
    else note(msg)
    return
   }
   if(!Array.isArray(data.rows)||!data.rows[0]?.positive?.trim()){note(messages.format);return}
   $('versions').replaceChildren();display(data.rows[0],'Workers AI · '+$('target').value)
   if(data.rows.length>1)data.rows.forEach((v,i)=>btn('versions',String(i+1),()=>display(v,'Workers AI')))
   reveal();note(t('Prompt listo para copiar.','Prompt ready to copy.'))
   await fetch('/api/ack',{method:'POST',headers,body:JSON.stringify({id}),keepalive:true,signal:AbortSignal.timeout(5000)}).catch(()=>{})
   remember();metric(action==='vary'?'variation':'ai')
  }catch(e){
   note(e.name==='TimeoutError'?t('Tiempo agotado. Conservas tu crédito.','Timed out. Your credit is intact.'):e instanceof SyntaxError?messages.format:t('Error de conexión. No se repite automáticamente.','Connection failed. No automatic retry.'))
  }finally{
   clearInterval(progress);notice.removeAttribute('aria-busy')
   token=null
   try{window.turnstile?.reset(widget)}catch{note(messages.verification)}
   await refresh();busy=false;$('create').textContent=t('Generar mi prompt con IA','Generate my prompt with AI');lock()
  }
 }
 $('create').onclick=()=>run('create');document.querySelector('[data-op]').onclick=()=>run('vary')
 for(const [k,es,en] of [['improve','Mejorar','Improve'],['surprise','Sorpréndeme','Surprise me'],['fantasy','Más fantasía','More fantasy'],['real','Más realismo','More realism'],['cinema','Cine','Cinematic'],['three','Tres propuestas','Three proposals']])btn('actions',t(es,en),()=>run(k))
 for(const [id,name] of Object.entries({go:'classic',vary:'variation',surprise:'classic',fav:'favorite',txt:'download',json:'download',csv:'download',copy:'copy',copyNeg:'copy'}))$(id).addEventListener('click',()=>metric(name))
 document.addEventListener('click',e=>{if(e.target.closest('a[href^="https://noctilva.com/"]'))metric('noctilva')})
 async function refresh(){
  const version=++sequence
  try{
   const r=await fetch('/api/config',{cache:'no-store',signal:AbortSignal.timeout(6000)})
   const next=r.ok?await r.json():{}
   if(sequence!==version)return
   config=next
  }catch{if(sequence!==version)return;config={}}
  state(config)
  if(!$('maker').hidden&&config.enabled&&!window.turnstile&&!document.querySelector('#turnstile')){
   const script=document.createElement('script')
   script.id='turnstile';script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
   script.onload=()=>{widget=turnstile.render('#challenge',{sitekey:config.sitekey,size:'flexible',action:'prompt',callback:x=>{token=x;if([messages.expired,messages.verification].includes(notice.textContent))note('')},'expired-callback':()=>{token=null;if(!busy&&!waiting)note(messages.expired)},'error-callback':()=>{token=null;note(messages.verification);return true}})}
   script.onerror=()=>{config={};state(config)}
   document.head.append(script)
  }
 }
 state({})
 if(location.protocol==='https:')refresh()
 else $('balance').textContent=t('IA en pausa','AI paused')
 await library({t,mode,metric,generate,options,random})
}
