import {norm} from './lexicon.mjs'
const $=id=>document.getElementById(id)
function el(tag,text){const node=document.createElement(tag);if(text)node.textContent=text;return node}
function button(parent,label,fn){
 const b=el('button',label);b.onclick=fn;parent.append(b);return b
}
export async function library({t,mode,metric,generate,options,random}){
 const get=async name=>(await fetch('/'+name+'.json')).json()
 const [all,scenes,art,atlas,notes]=await Promise.all([get('lessons'),get('scenes'),get('art').catch(()=>[]),get('atlas').catch(()=>({})),get('atlas-notes').catch(()=>({}))])
 const name=x=>t(x.titulo,x.en),desc=x=>t(x.explicacion,x.definition),tip=x=>t(x.tip,x.hint)
 const additions=Object.values(notes).flatMap(n=>n.lesson?[n.lesson]:[])
 all.push(...additions)
 const extra=[...additions.slice(0,5),all[86],...additions.slice(5)]
 for(const x of [...all.slice(0,61),...extra]){
  for(const id of ['art','pickstyle']){
   const select=$(id)
   const option=Array.from(select.options).find(o=>o.value===x.style)
   if(option){option.value=x.style;option.textContent=name(x)}
   else select.add(new Option(name(x),x.style))
  }
 }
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
  if(id==='art'||id==='pickstyle')c.dispatchEvent(new Event('change',{bubbles:true}))
 }
 function apply(x,withText,preload=false){
  dialog.close()
  const classic=!$('app').hidden,i=all.indexOf(x),field=classic?'base':'idea'
  if(x.style){
   set(classic?'pickstyle':'art',x.style)

  }
  const n=!x.image&&notes[x.style]
  if(withText&&n){
   const before=$(field).value
   let undo=$('undoAtlas')
   if(!undo){undo=el('button',t('Recuperar texto anterior','Restore previous text'));undo.id='undoAtlas'}
   undo.onclick=()=>{set(field,before);undo.remove();$(field).focus()}
   if(before)($(field).closest('label')||$(field)).after(undo)
   else undo.remove()
   set(field,n.en)
  }else if(withText&&i!==79&&i!==80&&i!==81)set(field,x.idea||(x.style&&x.ejemplo.startsWith(x.style+', ')?x.ejemplo.slice(x.style.length+2):x.ejemplo))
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
  const q=el('blockquote',notes[x.style]&&!x.image?notes[x.style].en+', '+x.style:x.prompt||x.ejemplo);body.append(q)
  const row=el('div');row.className='row';body.append(row)
  const b=button(row,t('Copiar','Copy'),async()=>{try{await navigator.clipboard.writeText(q.textContent);b.textContent='✓ OK';metric('copy')}catch{getSelection().selectAllChildren(q)}})
  if(x.style)button(row,t('Usar este estilo','Use this style'),()=>apply(x,false))
  button(row,t('Probar este ejemplo','Try this example'),()=>apply(x,true)).className='mint'
 }
 function figure(x,large=false){
  const i=all.indexOf(x),img=el('img'),n=notes[x.style]
  const fallback='/figures/'+(i>=97?i+1:i)+'.svg'
  img.decoding='async'
  if(n&&atlas[x.style]){
   const file=atlas[x.style]
   ;[img.width,img.height]=n[large?'web':'mini']
   img.alt=t(n.es,n.en)
   img.onerror=()=>{
    if(large){large=false;img.src=file.replace('/web/','/mini/');return}
    img.onerror=null;img.alt=name(x);img.src=fallback
   }
   if(!large)img.loading='lazy'
   img.src=large?file:file.replace('/web/','/mini/')
  }else{img.src=fallback;img.alt=name(x)}
  return img
 }
 function illustrate(x){
  const n=notes[x.style]
  const zoom=button(body,'',()=>dialog.classList.toggle('zoom'))
  zoom.setAttribute('aria-label',t('Ampliar o reducir','Toggle zoom'))
  zoom.append(figure(x,true))
  if(n){
   body.append(el('p',x.titulo+' · '+x.en),el('p',n.es))
   const a=el('a',t('Imágenes creadas por NOCTILVA','Images created by NOCTILVA'))
   a.href='https://noctilva.com/';a.rel='noreferrer'
   body.append(a,el('small',t(' · Recreación con IA',' · AI recreation')))
  }
  body.append(el('p',desc(x)),el('p',tip(x)))
 }
 function detail(x){
  show(name(x));illustrate(x)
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
 for(const id of ['art','pickstyle'])$(id).addEventListener('change',()=>{
  const k=$(id).value
  if(!k)return
  recent=[k,...recent.filter(id=>id!==k)].slice(0,12)
  save('ffArtRecent',recent)
 })
 let target='art'
 function selectArt(x){
  set(target,x.style)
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
   tile.setAttribute('aria-current',String($(target).value===x.style))
   const image=figure(x);image.loading='lazy';tile.prepend(image)
   card.append(el('p',notes[x.style]?.[document.documentElement.lang]||desc(x)))
   const tools=el('div');card.append(tools)
   button(tools,t('Ampliar','Preview'),()=>{
    show(name(x));illustrate(x)
    button(body,t('Usar este estilo','Use this style'),()=>{dialog.close();selectArt(x)}).className='mint'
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
 document.body.append(browser)
 const classicPicker=el('button',t('Explorar estilos por categoría','Explore styles by category'))
 classicPicker.id='classicArt'
 $('direction').before(classicPicker)
 for(const [b,id] of [[classicPicker,'pickstyle'],[$('chooseArt'),'art']]){
  b.setAttribute('aria-haspopup','dialog')
  b.onclick=()=>{target=id;paint();browser.showModal();browser.scrollTop=0;$('artQuery').focus()}
 }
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
   $('total').textContent+=t(' · Ejercicios de fotografía',' · Photography exercises')
   for(const x of all.slice(84).filter(x=>n===1||x.slug.includes("hiperrealista")))button($('photos'),name(x),()=>detail(x))
  }
  filtered.forEach((x,i)=>{
   const b=button($('photos'),x.name,()=>zoom(i)),img=el('img');img.src=x.image;img.alt=x.alt;img.loading='lazy';b.prepend(img)
  })
 }
 filters.forEach((f,i)=>button($('filters'),f,()=>filter(i)));filter(0)
 const match=location.hash.match(/^#(apply|style)-(\d{1,3})$/)
 if(match&&all[match[2]])apply(all[match[2]],match[1]==='apply',true)
}