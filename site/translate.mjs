import {dict,norm} from './lexicon.mjs'
const extra='un sol:a sun|el sol:the sun|el mar:the sea|un mar:a sea|rey mago:wizard king|un rey:a king|una flor:a flower|gente:people|coches:cars|texto:text|marca de agua:watermark|marcas de agua:watermarks|letras:lettering|rostro:face|bosques de luciérnagas:firefly forests|ojos:eyes|pelo:hair|ojos marrones:brown eyes|fondo desenfocado:blurred background|bosque mágico:magical forest|unicornio blanco:white unicorn|via lactea:Milky Way|vía láctea:Milky Way|día:day|de día:by day|dos:two|tres:three|plano medio:medium shot|vista aérea:aerial view|a vista de pájaro:bird’s-eye view|plano detalle:detail shot|gran angular:wide angle|profundidad de campo:depth of field|poca profundidad de campo:shallow depth of field|larga exposición:long exposure|luz lateral:side light|luz natural:natural light|hora dorada:golden hour|hora azul:blue hour|en primer plano:in the foreground|en el fondo:in the background|al fondo:in the distance|bosque encantado:enchanted forest|tren de cristal:crystal train|un tren de cristal atraviesa un bosque de luciérnagas:a crystal train crosses a firefly forest|a través de:through|detrás de:behind|junto al:beside the|frente a:in front of|debajo de:under|encima de:above|al lado de:next to|al:to the|una mujer:a woman|mujeres:women|hombres:men|niño:boy|niña:girl|persona:person|personas:people|viajero:traveller|viajera:traveller|fotografía callejera:street photography|calle mojada:wet street|zorro rojo:red fox|mariposa:butterfly|pájaro:bird|noche:night|amanecer:dawn|atardecer:sunset|arena:sand|roca:rock|piedra:stone|campo:field|paisaje:landscape|luz:light|bosque de pinos:pine forest|pino:pine|ciudad futurista:futuristic city|ojos azules:blue eyes|ojos verdes:green eyes|sombras:shadows|corre:runs|cruza:crosses|mira:looks|sostiene:holds|vuelan:fly|caminan:walk|atraviesan:cross|caminando:walking|volando:flying|hacia:towards|por:through|muy:very|dentro de:inside|está:is|o:or|sin gente:no people|agua:water|niebla espesa:thick fog|primerísimo primer plano:extreme close-up|iluminación de estudio:studio lighting|retrato de:portrait of|fotografía de:photograph of'
for(const item of extra.split('|')){const [key,value]=item.split(':');dict.set(norm(key),value)}
const plural=w=>w==='imagen'?'imagenes':/[aeiou]$/.test(w)?w+'s':w.endsWith('z')?w.slice(0,-1)+'ces':w+'es'
const english=w=>({fisherman:'fishermen','elderly man':'elderly men',wolf:'wolves',deer:'deer',woman:'women',man:'men',witch:'witches',person:'people',elf:'elves'})[w]||(/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':w+(/(ch|sh|[sx])$/.test(w)?'es':'s'))
// Compose photographic descriptions before deriving plural forms.
for(const [noun,en] of Object.entries({foto:'photo',fotografía:'photograph',retrato:'portrait',imagen:'image',escena:'scene',paisaje:'landscape'})){
 dict.set(norm(noun),en)
 for(const [adj,tr] of Object.entries({realista:'realistic',hiperrealista:'hyperrealistic',fotorrealista:'photorealistic',documental:'documentary',cinematográfico:'cinematic',cinematográfica:'cinematic'}))
  dict.set(norm(noun+' '+adj),tr+' '+en)
}
for(const [noun,en] of Object.entries({marinero:'sailor',pescador:'fisherman',capitán:'captain',hombre:'man',anciano:'elderly man',pirata:'pirate',guerrero:'warrior'})){
 dict.set(norm(noun),en)
 for(const [adj,tr] of Object.entries({barbudo:'bearded',canoso:'gray-haired',sonriente:'smiling',pensativo:'thoughtful',pelirrojo:'red-haired'}))
  dict.set(norm(noun+' '+adj),tr+' '+en)
}
for(const [es,en] of Object.entries({'con barba':'with a beard','con barba blanca':'with a white beard','con barba canosa':'with a gray beard','en el puerto':'in the harbor','en cubierta':'on deck','a bordo de':'aboard','mirando al horizonte':'looking toward the horizon','en blanco y negro':'in black and white','luz natural':'natural light','de cerca':'up close','imágenes':'images'}))dict.set(norm(es),en)
for(const [phrase,value] of [...dict]){
 const [noun,adj,...rest]=phrase.split(' ')
 if(!adj||rest.length||!dict.has(noun)||!value.endsWith(' '+dict.get(noun)))continue
 const many=english(dict.get(noun))
 dict.set(plural(noun),many)
 dict.set(plural(noun)+' '+plural(adj),value.slice(0,-dict.get(noun).length)+many)
}
dict.delete('a')
const pass=/^(?:the|in|a|an|on|to|of|and|with|by|at|from|night|forest|cinematic|light|portrait|shot|macro|bokeh|lens|soft|film|dark|blue|red|sky|mountains?|clouds?|sunset|background|city|glow|neon|realistic)$/i
export function translate(input){
 const tokens=input.match(/[\p{L}\d'-]+|[^\p{L}\d\s'-]+/gu)||[]
 let result='',last=0,unknown=false,changed=false
 const spanish=tokens.some(v=>dict.has(norm(v))&&norm(v).length>3&&dict.get(norm(v))!==norm(v))
 for(let i=0;i<tokens.length;){
  const first=tokens[i],start=input.indexOf(first,last)
  result+=input.slice(last,start)
  let end=start+first.length,word=first,n=1
  if(!/^[A-Z]{2,}\d*$/.test(first))for(let len=Math.min(11,tokens.length-i);len;len--){
   const piece=tokens.slice(i,i+len).join(' '),key=norm(piece)
   if(!dict.has(key)||(!spanish&&len===1&&['la','el','a','en','de','o','y','las','los','un','una','con','sin','del','por'].includes(key)))continue
   if(len===1&&dict.get(key)===key)break
   if(/^(Luna|Rosa|León|Sol|Mar|Valle)$/.test(first)&&i&&/^(de|en|llamada|llamado)$/i.test(tokens[i-1]))break
   word=dict.get(key);n=len;changed=true
   for(let j=1;j<len;j++)end=input.indexOf(tokens[i+j],end)+tokens[i+j].length
   break
  }
  if(word===first&&/^[a-záéíóúñ]+$/u.test(first)&&!pass.test(first)&&!dict.has(norm(first)))unknown=true
  result+=word;last=end;i+=n
 }
 if(!changed)return {text:input,unknown:/[áéíóúñ]/i.test(input)}
 return {text:(result+input.slice(last)).replace(/\ba (?=[aeiou])/gi,'an '),unknown}
}