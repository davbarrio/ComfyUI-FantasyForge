import {library} from './library.mjs'
const $=id=>document.getElementById(id)
const metric=name=>window.dispatchEvent(new CustomEvent('forge-action',{detail:name}))
export async function start({C,t,generate,restore,options,random,creative,scene}){
 const sets=await (await fetch('/collections.json')).json()
 const lang=document.documentElement.lang
 const say=s=>$('feedback').textContent=s
 const idea=$('idea'),out=$('draft'),neg=$('negative')
 const examples=[['A train of crystal in a firefly forest',''],['A glasshouse drifting under the sea','A diver plants red kelp in a submerged greenhouse. Shafts of sunlight mark the curve of its roof, with distant rays passing over the glass.'],['A clockmaker on a tiny island','A clockmaker winds a lighthouse mechanism on a basalt island. Brass gears fill the foreground, a single white sail crosses the horizon.']]
 const controls={theme:[t('Temática','Theme'),sets.map(x=>x[lang])],palette:[t('Paleta','Palette'),C.color],light:[t('Iluminación','Lighting'),C.light],lens:[t('Perspectiva','Perspective'),C.lens],mood:[t('Ambiente','Mood'),C.mood],realism:[t('Realismo','Realism'),[0,25,50,75,100]],fantasy:[t('Fantasía','Fantasy'),[0,25,50,75,100]],detail:[t('Complejidad','Complexity'),['minimal','balanced','intricate']],frame:[t('Composición','Composition'),C.frame],format:[t('Formato','Format'),['landscape','portrait','square']],length:[t('Longitud','Length'),['short','medium','long']],language:[t('Idioma','Language'),['English','Español']],exclude:[t('Exclusiones','Exclusions')]}
 for(const style of new Set(C.style))if(style!=='cinematic')$('art').add(new Option(style,style))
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
 if(creative){
  const mapping={style:'art',light:'opt-light',color:'opt-palette',mood:'opt-mood',frame:'opt-frame'}
  for(const [key,value] of Object.entries(creative.locks)){
   const select=$(mapping[key]);if(!select)continue
   if(!Array.from(select.options).some(o=>o.value===value))select.add(new Option(value,value))
   select.value=value
  }
  idea.value=C.world[creative.world]?.en||''
  for(const [key,value] of Object.entries({fantasy:creative.fantasy,realism:creative.real,format:creative.format})){
   if(value==null)continue
   const el=$('opt-'+key);el.add(new Option(value,value));el.value=value
  }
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
 let index=0,previous='',busy=false,config={},widget,token
 const reveal=()=>{if(matchMedia('(max-width:800px)').matches)$('output').scrollIntoView()}
 function display(row,label){
  previous=out.value;out.value=row.positive;neg.value=row.negative||'';$('minus').hidden=!neg.value;say(label)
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
 const quota=t('Has utilizado tus 5 intentos gratuitos de hoy. Podrás volver a utilizar la IA gratis cuando se renueve tu cuota. Mientras tanto, sigue creando sin límites con el generador clásico','You used all five free attempts today. Use the unlimited classic generator until your quota resets.')
 const globalQuota=t('Se han agotado los créditos gratuitos de IA de hoy. El generador clásico continúa disponible sin límites','Today’s free AI credits have run out. The classic generator remains unlimited.')
 let timer
 function state(data){
  clearInterval(timer)
  const exhausted=['daily','global'].includes(data.error)
  const enabled=!!data.enabled&&!exhausted
  $('create').disabled=!enabled
  $('maker').querySelectorAll('[data-op],#actions button').forEach((b,i)=>{if(i===0||i>3)b.disabled=!enabled})
  const label=enabled?t('Crear con IA','Create with AI'):exhausted?t('IA · Sin saldo','AI · Daily limit'):t('IA · En pausa','AI · Paused')
  $('aiNav').lastChild.textContent=label
  $('balance').textContent=enabled?t(data.left+' de '+data.limit+' consultas gratis disponibles',data.left+' of '+data.limit+' free requests available'):label
  const msg=data.error==='daily'?quota:data.error==='global'?globalQuota:enabled?$('balance').textContent:paused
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
  if(!token){say(t('Completa la verificación','Complete verification'));$('challenge').scrollIntoView();return}
  const text=['create','three','surprise'].includes(action)?idea.value:out.value
  if(!text.trim()&&action!=='surprise'){say(t('Escribe una idea','Enter an idea'));return}
  if(!confirm(t('¿Enviar este texto y los ajustes a Cloudflare Workers AI?','Send this text and settings to Cloudflare Workers AI?')))return
  busy=true;$('create').disabled=true;say(t('Redactando…','Writing…'))
  try{
   const r=await fetch('/api/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:crypto.randomUUID(),token,action,text,model:$('target').value,style:$('art').value,settings:params()}),signal:AbortSignal.timeout(35000)})
   const data=await r.json()
   if(r.status===429){if(['daily','global'].includes(data.error)){state({...config,...data});metric('quota')}else say(t('Espera unos segundos antes de continuar.','Please wait before continuing.'));return}
   if(!r.ok)throw Error()
   state({...config,...data})
   $('versions').replaceChildren();display(data.rows[0],'Workers AI · '+$('target').value)
   if(data.rows.length>1)data.rows.forEach((v,i)=>btn('versions',String(i+1),()=>display(v,'Workers AI')))
   remember();metric(action==='vary'?'variation':'ai');reveal()
  }catch{say(t('No se pudo completar la petición. No se repite automáticamente.','Request failed. No automatic retry.'))}
  finally{busy=false;token=null;window.turnstile?.reset(widget);await refresh()}
 }
 $('create').onclick=()=>run('create');document.querySelector('[data-op]').onclick=()=>run('vary')
 for(const [k,es,en] of [['improve','Mejorar','Improve'],['surprise','Sorpréndeme','Surprise me'],['fantasy','Más fantasía','More fantasy'],['real','Más realismo','More realism'],['cinema','Cine','Cinematic'],['three','Tres propuestas','Three proposals']])btn('actions',t(es,en),()=>run(k))
 for(const [id,name] of Object.entries({go:'classic',vary:'variation',surprise:'classic',fav:'favorite',txt:'download',json:'download',csv:'download',copy:'copy',copyNeg:'copy'}))$(id).addEventListener('click',()=>metric(name))
 document.addEventListener('click',e=>{if(e.target.closest('a[href^="https://noctilva.com/"]'))metric('noctilva')})
 async function refresh(){
  try{
   const r=await fetch('/api/config',{cache:'no-store',signal:AbortSignal.timeout(6000)})
   config=r.ok?await r.json():{}
  }catch{config={}}
  state(config)
  if(!$('maker').hidden&&config.enabled&&!window.turnstile&&!document.querySelector('#turnstile')){
   const script=document.createElement('script')
   script.id='turnstile';script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
   script.onload=()=>{widget=turnstile.render('#challenge',{sitekey:config.sitekey,size:'flexible',action:'prompt',callback:x=>token=x,'expired-callback':()=>token=null})}
   script.onerror=()=>{config={};state(config)}
   document.head.append(script)
  }
 }
 state({})
 if(location.protocol==='https:')refresh()
 else $('balance').textContent=t('IA en pausa','AI paused')
 await library({t,mode,metric,generate,options,random})
}
