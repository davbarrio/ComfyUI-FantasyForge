import {norm} from './lexicon.mjs'
const $=id=>document.getElementById(id)
function el(tag,text){const node=document.createElement(tag);if(text)node.textContent=text;return node}
function button(parent,label,fn){
 const b=el('button',label);b.onclick=fn;parent.append(b);return b
}
export async function library({t,mode,metric,generate,options,random}){
 const get=async name=>(await fetch('/'+name+'.json')).json()
 const [all,scenes,art,atlas]=await Promise.all([get('lessons'),get('scenes'),get('art').catch(()=>[]),get('atlas').catch(()=>({}))])
 const name=x=>t(x.titulo,x.en),desc=x=>t(x.explicacion,x.definition),tip=x=>t(x.tip,x.hint)
 const summaries=[
  ['Luz natural y materiales creíbles, sin exagerar el detalle.','Natural lighting and convincing everyday textures.'],
  ['Texturas minuciosas y reflejos precisos a corta distancia.','Fine surface textures and precise reflections up close.'],
  ['La mirada, el gesto y el encuadre cuentan la historia.','Expression, gesture and framing tell the story.'],
  ['Instantes espontáneos con luz y color naturales.','Candid moments in available light and natural colors.'],
  ['Detalles diminutos a gran escala con foco selectivo.','Tiny details at large scale with selective focus.'],
  ['Conducta animal y entorno en una misma toma.','Animal behavior and habitat in one frame.'],
  ['Capas de terreno y profundidad atmosférica.','Layered terrain and atmospheric depth.'],
  ['Arquitectura monumental y figuras a escala humana.','Monumental architecture against human scale.'],
  ['Siluetas y sombras que sugieren lo desconocido.','Silhouettes and shadows hint at the unknown.'],
  ['Tecnología y espacios imaginarios con una lógica visual.','Plausible technology in imagined environments.']
 ]
 const extra=[
 ['Realismo','Realism','photorealism','Light falling across worn leather'],['Hiperrealismo','Hyperrealism','hyperrealism','A linen sleeve with individual fibres in side light'],['Retrato','Portrait','editorial portrait','A violinist adjusting a string beside a window'],['Fotografía','Photography','documentary photography','A street vendor setting out fruit before sunrise'],['Macro','Macro','macro photography','A bead of dew magnifying a fern vein'],['Fauna','Wildlife','wildlife photography','An otter breaking the surface of a river'],['Paisaje','Landscape','landscape photography','A line of pines along a glacial lake'],['Fantasía épica','Epic fantasy','epic fantasy','A mountain fortress under a winged shadow'],['Fantasía oscura','Dark fantasy','dark fantasy','A knight beneath a ruined bell tower'],['Ciencia ficción','Science fiction','science fiction','An orbital dock lit by a blue planet']
 ].map(([titulo,en,style,idea],i)=>({titulo,en,style,idea,ejemplo:idea+', '+style,explicacion:summaries[i][0],definition:summaries[i][1]}))
 const categories=[t('Todas','All'),t('Cine y fotografía','Film and photography'),t('Fantasía y ficción','Fantasy and fiction'),t('Dibujo y pintura','Drawing and painting'),t('Grabado e impresión','Printmaking'),t('Materiales y 3D','Materials and 3D')]
 const styles=all.slice(0,61)
 const group=x=>{
  const i=styles.indexOf(x)
  if(i<0)return extra.indexOf(x)<7?1:2
  if([0,9,42].includes(i))return 1
  if([44,29].includes(i))return 2
  if([2,13,17,22,26,27,30,31,38,46,53,59,60].includes(i))return 4
  if([8,10,11,24,33,34,35,41,50,51,52,55,56,57,58].includes(i))return 5
  return 3
 }
 const list=[styles[0],...extra,styles[44],...styles.filter((_,i)=>i!==0&&i!==44)]
 const dialog=$('atlasDialog'),body=$('detailBody')
 $('dismiss').onclick=()=>dialog.close()
 function show(title){
  body.replaceChildren(el('h2',title))
  if(!dialog.open)dialog.showModal()
  dialog.setAttribute('aria-label',title);dialog.scrollTop=0
 }
 function set(id,value){
  const c=$(id);if(!c||value==null)return
  if(c.tagName==='SELECT'&&!Array.from(c.options).some(o=>o.value===value))c.add(new Option(value,value))
  c.value=value;c.dispatchEvent(new Event('input'))
  if(id==='art')c.dispatchEvent(new Event('change'))
 }
 function apply(x,withText,preload=false){
  dialog.close()
  const classic=!$('app').hidden,i=all.indexOf(x),field=classic?'base':'idea'
  if(x.style){
   set(classic?'pickstyle':'art',x.style)
   if(classic&&!withText&&!$('base').value&&i<0)set('base',x.idea||x.ejemplo)
  }
  if(withText&&i!==79&&i!==80&&i!==81)set(field,x.idea||(x.style&&x.ejemplo.startsWith(x.style+', ')?x.ejemplo.slice(x.style.length+2):x.ejemplo))
  if(i>=61&&i<84){
   const model=['SDXL','SDXL','SD 1.5','FLUX','Midjourney','Generic'][i-61]
   if(model){
    if(classic&&model==='Midjourney')set('profile','Generic')
    else set(classic?'profile':'target',classic?model.replace(' ',''):model)
   }
   if(classic){
    if(i===67){$('world').selectedIndex=6;$('world').onchange()}
    if(i===68)set('pickcolor','teal and brass')
    if(i===69||i===70){const k=i===69?'light':'lens';const o=options();o.locks[k]=i===69?'backlighting':'85mm portrait lens';$('app').dataset.cue=JSON.stringify({[k]:o.locks[k]})}
    if(i===71)$('pickmood').selectedIndex=3
    if(i===72)set('real',95)
    if(i===73){set('fantasy',95);set('magic',90)}
    if(i===74)set('detail',10)
    if(i===75)$('pickframe').selectedIndex=3
    if(i===76)set('format','portrait')
    if(i===77)set('detail',90)
    if(i===79){set('base','empty courtyard');set('exclude','people, cars')}
    if(i===80)set('seed',42)
    if(i===81){set('count','5');set('pickstyle','cinematic')}
    if(i===82){set('human','only');$('world').selectedIndex=1;$('world').onchange();$('mix').selectedIndex=1}
    if(i===83){set('dark',90);set('surreal',95)}
    if(i>=72)$('seed').closest('details').open=true
   }else{
    const controls={67:['theme',1],68:['palette',2],69:['light',2],70:['lens',3],71:['mood',2],72:['realism',5],73:['fantasy',5],74:['detail',1],75:['frame',3],76:['format',2],77:['length',3],78:['language',0]}
    if(controls[i]){const [key,index]=controls[i];$('opt-'+key).selectedIndex=index}
    if(i===79){set('idea','empty courtyard');set('opt-exclude','people, cars')}
    if(i>=80){mode(true);return apply(x,withText,preload)}
    if(i>=67)$('settings').closest('details').open=true
   }
  }
  if(!preload)metric('style')
  $(field).focus();$(classic?'app':'maker').scrollIntoView()
 }
 function actions(x){
  const q=el('blockquote',x.prompt||x.ejemplo);body.append(q)
  const row=el('div');row.className='row';body.append(row)
  const b=button(row,t('Copiar','Copy'),async()=>{try{await navigator.clipboard.writeText(q.textContent);b.textContent='✓ OK';metric('copy')}catch{getSelection().selectAllChildren(q)}})
  if(x.style)button(row,t('Usar estilo','Use style'),()=>apply(x,false))
  button(row,t('Probar ejemplo','Try example'),()=>apply(x,true)).className='mint'
 }
 function figure(x){
  const i=all.indexOf(x),img=el('img')
  const src=scenes.find(s=>s.style===x.style)||scenes[({7:1,8:10,9:4})[extra.indexOf(x)]]|| (i===44?scenes[11]:null)
  img.src=atlas[x.style]||src?.image||'/figures/'+(i<0?92+extra.indexOf(x):i)+'.svg'
  img.alt=src?.alt||t('Esquema de ','Diagram of ')+name(x)
  return img
 }
 function detail(x){
  show(name(x));body.append(figure(x),el('p',desc(x)),el('p',tip(x)))
  actions(x)
  if(all.includes(x)){
   const a=el('a',t('Leer la guía','Read guide'));a.className='read'
   a.href=(all.indexOf(x)<61||all.indexOf(x)>=84)?t('/estilos/'+x.slug,'/styles/'+x.key):t('/ajustes','/settings-guide')+'#s'+all.indexOf(x)
   body.append(a)
  }
 }
 categories.forEach((v,i)=>$('category').add(new Option(v,i)))
 const browser=$('artBrowser'),picker=$('artGroup'),tiles=$('artList')
 categories.forEach((v,i)=>picker.add(new Option(v,i)))
 const savedStyles=key=>{
  try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))return a.filter(k=>list.some(x=>x.style===k))}catch{}
  return []
 }
 let favorites=savedStyles('ffArtFavorites'),recent=savedStyles('ffArtRecent'),styleFilter=''
 const save=(key,a)=>{try{localStorage.setItem(key,JSON.stringify(a))}catch{}}
 $('art').addEventListener('change',()=>{
  const k=$('art').value
  if(!k)return
  recent=[k,...recent.filter(id=>id!==k)].slice(0,12)
  save('ffArtRecent',recent)
 })
 function selectArt(x){
  set('art',x.style)
  browser.close()
 }
 function paint(){
  const q=norm($('artQuery').value.trim())
  const groupId=+picker.value
  const visible=list.filter(x=>(!groupId||group(x)===groupId)&&norm([x.titulo,x.en,x.style].join(' ')).includes(q)&&
   (!styleFilter||(styleFilter==='artFav'?favorites:recent).includes(x.style)))
  if(styleFilter==='artRecent')visible.sort((a,b)=>recent.indexOf(a.style)-recent.indexOf(b.style))
  tiles.replaceChildren()
  for(const x of visible){
   const card=el('article');tiles.append(card);card.dataset.style=x.style
   const tile=button(card,name(x),()=>selectArt(x))
   tile.className='styleTile'
   const image=figure(x);image.loading='lazy';tile.prepend(image)
   card.append(el('p',desc(x)))
   const tools=el('div');card.append(tools)
   button(tools,t('Ampliar','Preview'),()=>{
    show(name(x));body.append(figure(x),el('p',desc(x)))
    button(body,t('Usar estilo','Use style'),()=>{dialog.close();selectArt(x)}).className='mint'
   })
   const star=button(tools,'♡',()=>{
    favorites=favorites.includes(x.style)?favorites.filter(k=>k!==x.style):[x.style,...favorites]
    save('ffArtFavorites',favorites)
    if(styleFilter==='artFav')paint()
    else mark()
   })
   function mark(){
    const active=favorites.includes(x.style)
    star.textContent=active?'♥':'♡'
    star.setAttribute('aria-pressed',String(active))
    star.setAttribute('aria-label',t('Favorito ','Favorite ')+name(x))
   }
   mark()
  }
  if(!visible.length)tiles.textContent=t('No hay estilos en esta selección.','No styles in this selection.')
 }
 for(const id of ['artFav','artRecent'])$(id).onclick=()=>{
  styleFilter=styleFilter===id?'':id
  for(const k of ['artFav','artRecent'])$(k).setAttribute('aria-pressed',String(styleFilter===k))
  paint()
 }
 picker.onchange=$('artQuery').oninput=paint
 $('chooseArt').onclick=()=>{paint();browser.showModal();browser.scrollTop=0}
 let expanded=false
 function render(){
  const q=norm($('findStyle').value.trim()),cat=+$('category').value
  const arr=list.filter(x=>(!cat||group(x)===cat)&&norm([x.titulo,x.en,x.style].join(' ')).includes(q))
  $('looks').replaceChildren()
  for(const x of arr.slice(0,expanded?Infinity:12)){
   const b=button($('looks'),name(x),()=>detail(x));b.prepend(figure(x))
  }
  if(!arr.length)$('looks').textContent=t('Sin coincidencias','No matches')
  $('moreStyles').hidden=arr.length<=12
  $('moreStyles').textContent=expanded?t('Ver menos','Show less'):t('Ver más técnicas','More techniques')
 }
 $('findStyle').oninput=$('category').onchange=render
 $('moreStyles').onclick=()=>{expanded=!expanded;render();if(!expanded)$('atlas').scrollIntoView()}
 render()
 all.slice(61,84).forEach(x=>button($('manual'),name(x),()=>detail(x)))
 const gallery=[...art,...scenes]
 const filters=[t('Todas','All'),t('Realismo','Realism'),t('Hiperrealismo','Hyperrealism'),t('Fantasía','Fantasy'),t('Cine','Cinema'),t('Otros','Other')]
 let filtered=[]
 function zoom(i){
  const x=filtered[i]
  show(x.name);metric('gallery')
  const img=el('img');img.src=x.image;img.alt=x.alt
  const enlarge=button(body,'',()=>dialog.classList.toggle('zoom'));enlarge.setAttribute('aria-label','Zoom');enlarge.append(img)
  body.append(el('p',x.description),el('p',x.params||t('Ilustración IA · prompt orientativo','AI illustration · illustrative prompt')+' · '+x.style+' · '+x.width+' × '+x.height))
  actions(x)
  if(x.ref){const a=el('a',t('Ver obra original en NOCTILVA','View original on NOCTILVA'));a.href='https://noctilva.com/obra/'+x.ref+'/';a.rel='noreferrer';body.append(a)}
  if(x.workflow){const a=el('a','Workflow JSON');a.href=x.workflow;a.download='workflow.json';body.append(a)}
  if(filtered.length>1){
   const nav=el('div');nav.className='row';body.append(nav)
   button(nav,'← '+t('Anterior','Previous'),()=>zoom((i+filtered.length-1)%filtered.length))
   button(nav,t('Siguiente','Next')+' →',()=>zoom((i+1)%filtered.length))
  }
 }
 dialog.onclose=()=>dialog.classList.remove('zoom')
 function filter(n){
  filtered=gallery.filter(x=>{
   const cat=x.ref?(x.slug.includes('hiperrealista')?2:1):x.category==='Fantasía'?3:x.slug==='cinematografico'?4:5
   return !n||n===cat||n===1&&cat===2
  })
  Array.from($('filters').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
  $('photos').replaceChildren()
  $('total').textContent=filtered.length+' '+t('escenas disponibles','available scenes')
  if(!filtered.length){
   $('total').textContent+=t(' · Ejercicios de fotografía, sin imagen',' · Photography exercises without images')
   for(const x of all.slice(84).filter(x=>n===1||x.slug.includes("hiperrealista")))button($('photos'),name(x),()=>detail(x))
  }
  filtered.forEach((x,i)=>{
   const b=button($('photos'),x.name,()=>zoom(i)),img=el('img');img.src=x.image;img.alt=x.alt;img.loading='lazy';b.prepend(img)
  })
 }
 filters.forEach((f,i)=>button($('filters'),f,()=>filter(i)));filter(0)
 const index=Number(location.hash.match(/^#apply-(\d{1,2})$/)?.[1])
 if(all[index])apply(all[index],true,true)
}