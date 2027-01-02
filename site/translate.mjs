import {dict,norm,mods,baseNouns,labels} from './lexicon.mjs'
const extra='un sol:a sun|el sol:the sun|el mar:the sea|un mar:a sea|rey mago:wizard king|un rey:a king|una flor:a flower|gente:people|coches:cars|texto:text|marca de agua:watermark|marcas de agua:watermarks|letras:lettering|rostro:face|bosques de luciérnagas:firefly forests|ojos:eyes|pelo:hair|ojos marrones:brown eyes|fondo desenfocado:blurred background|bosque mágico:magical forest|unicornio blanco:white unicorn|via lactea:Milky Way|vía láctea:Milky Way|día:day|de día:by day|dos:two|tres:three|plano medio:medium shot|vista aérea:aerial view|a vista de pájaro:bird’s-eye view|plano detalle:detail shot|gran angular:wide angle|profundidad de campo:depth of field|poca profundidad de campo:shallow depth of field|larga exposición:long exposure|luz lateral:side light|luz natural:natural light|hora dorada:golden hour|hora azul:blue hour|en primer plano:in the foreground|en el fondo:in the background|al fondo:in the distance|bosque encantado:enchanted forest|tren de cristal:crystal train|a través de:through|detrás de:behind|junto al:beside the|frente a:in front of|debajo de:under|encima de:above|al lado de:next to|al:to the|una mujer:a woman|mujeres:women|hombres:men|niño:boy|niña:girl|persona:person|personas:people|viajero:traveller|viajera:traveller|fotografía callejera:street photography|calle mojada:wet street|zorro rojo:red fox|mariposa:butterfly|pájaro:bird|noche:night|amanecer:dawn|atardecer:sunset|arena:sand|roca:rock|piedra:stone|campo:field|paisaje:landscape|luz:light|bosque de pinos:pine forest|pino:pine|ciudad futurista:futuristic city|ojos azules:blue eyes|ojos verdes:green eyes|sombras:shadows|corre:runs|cruza:crosses|mira:looks|sostiene:holds|vuelan:fly|caminan:walk|atraviesan:cross|caminando:walking|volando:flying|hacia:towards|por:through|muy:very|dentro de:inside|está:is|o:or|sin gente:no people|agua:water|niebla espesa:thick fog|primerísimo primer plano:extreme close-up|iluminación de estudio:studio lighting|retrato de:portrait of|fotografía de:photograph of'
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
// Word classes are separate from the phrase table. Inflect a head once,
// then order its modifiers without translating the generated English again.
const heads=new Map(),adjectives=new Map()
function pairs(raw,fn){
 for(const pair of raw.split('|')){
  const [key,value]=pair.split(':')
  fn(norm(key),value)
 }
}
function noun(es,en){
 heads.set(es,en);dict.set(es,en)
 if(es.includes(' '))return
 const many=({joven:'jovenes',caracter:'caracteres',luz:'luces',imagen:'imagenes'})[es]||plural(es)
 const value=({lynx:'lynxes',leaf:'leaves',fish:'fish',sheep:'sheep',mouse:'mice',child:'children',shelf:'shelves',knife:'knives',fruit:'fruit',bus:'buses'})[en]||english(en)
 heads.set(many,value);dict.set(many,value)
}
for(const key of baseNouns)noun(key,dict.get(key))
pairs('foto:photo|fotografia:photograph|imagen:image|retrato:portrait|escena:scene|paisaje:landscape|persona:person|mujer:woman|hombre:man|niño:boy|niña:girl|bebe:baby|joven:young person|anciano:elderly man|anciana:elderly woman|marinero:sailor|marinera:sailor|pescador:fisherman|pescadora:fisherwoman|capitan:captain|capitana:captain|pirata:pirate|bailarina:dancer|bailarin:dancer|piloto:pilot|violinista:violinist|astronauta:astronaut|artista:artist|chef:chef|modelo:model|estudiante:student|hospital:hospital|rostro:face|cara:face|sonrisa:smile|mirada:gaze|barba:beard|ojo:eye|mano:hand|dedo:finger|nariz:nose|labio:lip|pelo:hair|cabello:hair|sombrero:hat|casco:helmet|gafa:glass|chaqueta:jacket|camisa:shirt|abrigo:coat|vestido:dress|bota:boot|bufanda:scarf|delantal:apron|lince:lynx|mariposa:butterfly|libelula:dragonfly|abeja:bee|insecto:insect|araña:spider|aguila:eagle|pajaro:bird|ave:bird|rama:branch|hoja:leaf|gota:drop|pino:pine|roca:rock|elefante:elephant|delfin:dolphin|ballena:whale|oso:bear|conejo:rabbit|jirafa:giraffe|leopardo:leopard|pantera:panther|pez:fish|oveja:sheep|orquidea:orchid|tulipan:tulip|nube:cloud|tormenta:storm|ola:wave|moto:motorcycle|motocicleta:motorcycle|automovil:automobile|vehiculo:vehicle|bicicleta:bicycle|camion:truck|velero:sailboat|autobus:bus|rueda:wheel|canal:canal|rascacielos:skyscraper|techo:ceiling|cocina:kitchen|salon:living room|dormitorio:bedroom|habitacion:room|interior:interior|mesa:table|silla:chair|sofa:sofa|cama:bed|botella:bottle|telefono:phone|anillo:ring|producto:product|taza:cup|plato:plate|fruta:fruit|manzana:apple|naranja:orange|tarta:cake|pastel:cake|pizza:pizza|camara:camera|objetivo:lens|lente:lens|sombra:shadow|luz:light|dibujo:drawing|pintura:painting|acuarela:watercolor|fotograma:frame|horizonte:horizon|puerto:harbor|estilo:style|logotipo:logo|marca:mark|error:error|objeto:object|héroe:hero|hada:fairy|elfo:elf|hechicera:sorceress|alienigena:alien|androide:android|satelite:satellite|viajero:traveller|viajera:traveller',noun)
pairs('medic:doctor|arquitect:architect|cociner:chef|bomber:firefighter|fotograf:photographer|ingenier:engineer|enfermer:nurse|maestr:teacher|soldad:soldier|music:musician|campesin:farmer|panader:baker|cientific:scientist|miner:miner|mecanic:mechanic|explorador:explorer|pintor:painter|escritor:writer|cazador:hunter|trabajador:worker',(stem,en)=>{
 noun(stem.endsWith('or')?stem:stem+'o',en);noun(stem+'a',en)
})
function modifier(es,en){
 for(const form of es.endsWith('o')?[es,es.slice(0,-1)+'a']:[es]){
  for(const key of [form,plural(form)]){
   adjectives.set(key,en)
   if(!heads.has(key)&&key!=='bajo')dict.set(key,en)
  }
 }
}
for(const [k,v] of mods)if(!k.startsWith('de '))modifier(norm(k),v)
pairs('realista:realistic|hiperrealista:hyperrealistic|fotorrealista:photorealistic|documental:documentary|cinematografico:cinematic|barbudo:bearded|canoso:gray-haired|sonriente:smiling|pensativo:thoughtful|pelirrojo:red-haired|rubio:blonde|moreno:dark-haired|calvo:bald|timido:shy|alegre:cheerful|serio:serious|triste:sad|joven:young|anciano:elderly|viejo:old|pequeño:small|grande:large|alto:tall|delgado:slim|sentado:seated|tumbado:lying down|dormido:sleeping|rizado:curly|largo:long|corto:short|iberico:Iberian|africano:African|salvaje:wild|amarillo:yellow|gris:gray|marron:brown|violeta:violet|volcanico:volcanic|estrellado:starry|electrico:electric|deportivo:sports|clasico:classic|moderno:modern|futurista:futuristic|vacio:empty|minimalista:minimalist|gotico:Gothic|abierto:open|cerrado:closed|medieval:medieval|lejano:distant|suave:soft|calido:warm|frio:cool|analogico:analog|fresco:fresh|deforme:deformed|extra:extra|borroso:blurry|profesional:professional|detallado:detailed|fantastico:fantastic|epico:epic|natural:natural|dramatico:dramatic|urbano:urban|rural:rural|oxidado:oxidized|mojado:wet|vintage:vintage|nocturno:nighttime|diminuto:tiny|gigantesco:enormous|elegante:elegant|metalico:metallic|agrietado:cracked|abandonado:abandoned|desenfocado:blurred',modifier)
pairs('coche deportivo:sports car|coches deportivos:sports cars|moto deportiva:sports motorcycle|motos deportivas:sports motorcycles|barco pesquero:fishing boat|barcos pesqueros:fishing boats|estacion de tren:train station|locomotora de vapor:steam locomotive|reloj de bolsillo:pocket watch|carretera de montaña:mountain road|camino de tierra:dirt road|coche de carreras:racing car|nave espacial:spacecraft|galaxia espiral:spiral galaxy|campo de lavanda:lavender field|jardin de rosas:rose garden|botella de perfume:perfume bottle|tarta de chocolate:chocolate cake|chaqueta de cuero:leather jacket|vestido de seda:silk dress|silla de metal:metal chair|botas de cuero:leather boots|luz de neon:neon light|luces de neon:neon lights|fotografia macro:macro photograph|foto macro:macro photo|fotografia en blanco y negro:black and white photograph|foto en blanco y negro:black and white photo|retrato en blanco y negro:black and white portrait|primer plano:close-up|de pie:standing|tren de cristal:crystal train|pintura al oleo:oil painting|dibujo a lapiz:pencil drawing|tormenta electrica:thunderstorm',noun)
pairs('con pecas:with freckles|pecas:freckles|de perfil:in profile|con gafas de sol:wearing sunglasses|de pelo largo:with long hair|de pelo corto:with short hair|pantalones:trousers|pantalones negros:black trousers|de espaldas:seen from behind|mirando a camara:looking at the camera|mirando a la camara:looking at the camera|mirando:looking|de frente:facing forward|corriendo:running|galopando:galloping|saltando:jumping|nadando:swimming|sonriendo:smiling|durmiendo:sleeping|bebe durmiendo:sleeping baby|caminando entre:walking through|circulando por:riding along|en mitad de:in the middle of|en medio de:in the middle of|bajo la lluvia:in the rain|frente al:facing the|sobre una hoja:on a leaf|sobre una flor:on a flower|sobre una rosa:on a rose|sobre una mesa:on a table|en una rama:on a branch|sobre la mesa:on the table|junto a la:beside the|a lo lejos:in the distance|alrededor de:around|a la izquierda:on the left|a la derecha:on the right|desde:from|hasta:until|para:for|cuatro:four|cinco:five|seis:six|siete:seven|ocho:eight|nueve:nine|diez:ten|llamado:named|llamada:named|rocio:dew|viento:wind|venecia:Venice|paris:Paris|londres:London|nueva york:New York|españa:Spain|italia:Italy|cafe:coffee|pasta:pasta|pan:bread|pan recien horneado:freshly baked bread|frutas frescas:fresh fruit|queso:cheese|chocolate:chocolate|tinta:ink|papel:paper|tinta sobre papel:ink on paper|iluminacion:lighting|iluminacion calida:warm lighting|iluminacion suave:soft lighting|blanco y negro:black and white|regla de los tercios:rule of thirds|simetria central:central symmetry|ciencia ficcion:science fiction|fantasia:fantasy|baja calidad:low quality|baja resolucion:low resolution|ruido:noise|desenfoque:blur|firma:signature|anatomia incorrecta:bad anatomy|extremidades adicionales:extra limbs|sin texto:no text|sin personas:no people|pelicula:film|fondo:background|extremadamente:extremely|textura:texture|piel:skin|noche:night|interior de:interior of|al aire libre:outdoors|paisaje urbano:cityscape|profundidad:depth|belleza:beauty|fauna:wildlife|flora:flora|al anochecer:at dusk|iluminada desde dentro:lit from within|iluminado desde dentro:lit from within|quiero:i want|de noche:at night|retrato de:portrait of|macro:macro|al fondo:in the distance', (key,value)=>dict.set(key,value))
const countable=new Set()
for(const k of ['sombrero','casco','delantal','bufanda','camisa','vestido','abrigo','chaqueta','espada','espada de fuego']){
 countable.add(k)
}
const known=new Set('a an the in on to of and with by at from for under over through is i it its into out this that or as not no without shallow field shot bokeh film grain macro neon iso raw blur sharp studio high quality depth aperture cinematic lighting details detailed photo portrait realistic soft focus beautiful dramatic style award winning mm lens'.split(' '))
for(const v of dict.values())for(const w of v.toLowerCase().split(' '))known.add(w)
export function vocabulary(entries){
 for(const [es,en] of entries)if(es&&en&&!dict.has(norm(es))){
  dict.set(norm(es),en)
  for(const w of en.toLowerCase().split(' '))known.add(w)
 }
}
vocabulary(Object.entries(labels).filter(([en])=>!['portrait','landscape','off','only','auto','Auto','Generic','English'].includes(en)).map(([en,es])=>[es,en]))
pairs('unos:some|unas:some|sin fondo:without a background|a contraluz:backlit|en la costa:on the coast|a la orilla de:on the shore of|al borde de:at the edge of|mirando hacia:looking toward|con el pelo:with hair|cabello largo:long hair|de pelo corto:with short hair|primer plano extremo:extreme close-up|de cuerpo entero:full body|luz de estudio:studio lighting|al mediodia:at noon|cielo nublado:cloudy sky|tormenta de nieve:snowstorm|bajo el agua:underwater|bajo el sol:in the sun|a caballo:on horseback|vista desde arriba:top view|horizontal:landscape|vertical:portrait|en movimiento:in motion|de frente:facing forward|realismo:realism|sin maquillaje:without makeup|con gafas:wearing glasses|al oleo:in oils|luz tenue:dim light|noche estrellada:starry night|amaneciendo:at daybreak|delante de:in front of|perdido:lost|a toda velocidad:at full speed|por la carretera:along the road|conduciendo:driving|sujetando:holding|andando:walking|retoque:retouching|poca luz:low light|reflejos:reflections|alta resolucion:high resolution|nítido:sharp|letras deformes:distorted lettering|dedos adicionales:extra fingers|personas:people|sin marcas de agua:no watermarks', (k,v)=>dict.set(k,v))
const syntax=/<[^>\n]+>|\((?:[^()]|\([^()]*\))*:[+-]?\d*\.?\d+\)|\[[^\]\n]+\]|(?:embedding|lora|lyco|hypernet):[^\s,;]+|https?:\/\/\S+|\b(?:FLUX|SDXL|SD|f)[./]?\d+(?:\.\d+)?\b|\d+(?:[.:/]\d+)*(?:mm|px|k)?|[\p{L}\p{M}][\p{L}\p{M}\d_'-]*|[^\s]/giu
export function translate(input){
 const tokens=Array.from(input.matchAll(syntax),m=>({raw:m[0],key:norm(m[0]),at:m.index,end:m.index+m[0].length}))
 const fragments=[],parts=[]
 if(tokens.some(t=>t.key==='los')&&/\bLos Angeles\b/i.test(input)&&!tokens.some(t=>dict.has(t.key)&&!['los','la','en'].includes(t.key)&&!known.has(t.key)))return {text:input,unknown:false,fragments}
 const spanish=tokens.some(({key})=>['un','una','los','las','el','la'].includes(key))&&!tokens.some(({key})=>['in','of','the'].includes(key))||tokens.some(({key,raw})=>dict.has(key)&&dict.get(key)!==key&&(!known.has(key)||/[áéíóúñ]/i.test(raw))&&!['los','la','el','de','o','a'].includes(key))
 if(!spanish&&tokens.some(({key})=>['the','of','with','in','on','an','from'].includes(key)))return {text:input,unknown:false,fragments}
 const key=i=>tokens[i]?.key
 for(let i=0;i<tokens.length;){
  const first=tokens[i],k=first.key
  let value=first.raw,n=1,editable=false
  const proper=/^\p{Lu}\p{Ll}/u.test(value)&&(['llamada','llamado'].includes(key(i-1))||['los','las','el','la'].includes(k)&&/^\p{Lu}/u.test(tokens[i+1]?.raw||'')&& !dict.has(key(i+1))||(['luna','rosa','leon','sol','mar','valle'].includes(k)&&(/^(de|en)$/.test(key(i-1))||key(i+1)==='y'&&/^\p{Lu}/u.test(tokens[i+2]?.raw||''))))
  if(!proper&&/^[\p{L}\p{M}'-]+$/u.test(value)){
   let head=false
   if(['un','una','el','la','las','los'].includes(k)&&spanish){
    value=dict.get(k);editable=true
   }else if(['objetivo','lente'].includes(k)&&key(i+1)?.match(/^\d+$/)&&key(i+2)==='mm'){
    n=3;value=key(i+1)+' mm lens'
   }else if(['objetivo','lente'].includes(k)&&key(i+1)==='de'&&/^\d+$/.test(key(i+2))&&key(i+3)==='mm'){
    n=4;value=key(i+2)+' mm lens'
   }else if(['anciano','anciana','joven','pequeño','pequeña','antigua','antiguo','viejo','vieja'].includes(k)&&heads.has(key(i+1))){
    value=adjectives.get(k)+' '+heads.get(key(i+1));n=2;head=true
   }else{
    for(let len=Math.min(11,tokens.length-i);len;len--){
     const phrase=tokens.slice(i,i+len).map(v=>v.key).join(' ')
     if(!dict.has(phrase)||(!spanish&&len===1&&known.has(k)))continue
     value=dict.get(phrase);n=len;head=heads.has(phrase)
     if(!head&&len===2&&heads.has(k)&&adjectives.has(key(i+1))&&value.endsWith(' '+heads.get(k)))head=true
     editable=true;break
    }
   }
   if(head){
    if(key(i+n)==='de'&&key(i+n+1)==='pie'){value='standing '+value;n+=2}
    if(key(i+n)==='de'&&/^\d+$/.test(key(i+n+1))&&key(i+n+2)==='anos'){value=key(i+n+1)+'-year-old '+value;n+=3}
    while(adjectives.has(key(i+n))&&(!heads.has(key(i+n))||['joven','jovenes','anciano','anciana','ancianos','ancianas'].includes(key(i+n)))){
     value=adjectives.get(key(i+n))+' '+value;n++
    }
   }
   if(value===first.raw&&!dict.has(k)&&!known.has(k)&&!(/^[A-Z]{2,}$/.test(value)||/^\p{Lu}\p{Ll}/u.test(value)&&i>0||/^['-]+$/.test(value)))fragments.push(value)
  }
  if(key(i-1)==='con'&&countable.has(k))value=(/^[aeiou]/i.test(value)?'an ':'a ')+value
  parts.push({value,editable,space:input.slice(tokens[i-1]?.end||0,first.at)})
  i+=n
 }
 for(let i=0;i<parts.length-1;i++)if(parts[i].editable&&parts[i].value==='a'&&/^[aeiou]/i.test(parts[i+1].value)&&!/^uni/i.test(parts[i+1].value))parts[i].value='an'
 return {text:parts.map(p=>p.space+p.value).join('')+input.slice(tokens.at(-1)?.end||0),fragments:[...new Set(fragments)],unknown:fragments.length>0}
}
