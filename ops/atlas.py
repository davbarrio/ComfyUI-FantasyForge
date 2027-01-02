"""Generate linked technique entries and visual notes at build time."""
from pathlib import Path
import json,html,re,math
origin='https://fantasyforge.teklabtools.com'
def diagram(i,name):
    gold='#ffcf73';aqua='#74ebd3';white='#eaf3f2';ink='#092438'
    def line(d,c=white,w=2):return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}"/>'
    def dot(x,y,r,c=gold):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
    def area(d,c=aqua):return f'<path d="{d}" fill="{c}"/>'
    def rect(x,y,w,h,c):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>'
    def label(x,y,t):return f'<text x="{x}" y="{y}" font-family="sans-serif" fill="{white}" font-size="15">{t}</text>'
    def tree(x,y,h):return area(f'M{x} {y-h}l{-h/3} {h}h{h*2/3}Z','#30827b')+rect(x-2,y,4,10,gold)
    def face(x,y):return dot(x,y,21,white)+area(f'M{x-38} {y+65}q38 -78 76 0Z',aqua)
    hills=area('M0 92L68 18L150 104L226 48L300 115V160H0Z','#295576')+area('M0 119L100 68L225 128L300 95V160H0Z','#277c84')
    sun=dot(215,39,23)
    if i in (0,9,20,29,44,67,71,73,83,90,91,92,93):
        s=sun+hills+tree(49,135,80)+tree(81,145,60)+line('M113 160Q225 134 165 114',gold,5)
        if i==0:s+=rect(0,0,300,21,ink)+rect(0,139,300,21,ink)+rect(147,92,73,23,ink)+''.join(rect(151+k*14,97,9,9,gold) for k in range(5))
        elif i in (9,44,91):s+=area('M105 103V54H119V29L127 16L135 29V63H152V103Z',white)+line('M0 104H300',gold)
        elif i in (73,83,92):s+=line('M124 113V49Q148 11 172 49V113',gold,7)+dot(150,76,15)
        elif i in (29,67,71):s+=tree(238,127,61)+tree(270,140,96)+rect(124,99,44,30,ink)+rect(132,106,12,10,gold)
        elif i==93:s+=dot(201,42,18,ink)+line('M38 61Q135 -8 265 42',white)
    elif i in (68,61,62,63,64,65,66):
        if i==68:s=''.join(rect(18+54*k,25,54,110,c) for k,c in enumerate(['#163b54','#247779',aqua,gold,'#e27942']))
        else:
            s=sun+hills+rect(121,72,48,34,ink)+area('M112 73L145 48L179 73Z',gold)+rect(138,84,12,22,white)
            s+=rect(0,123,300,37,ink)+label(12,147,name+'   →')+''.join(rect(151+k*19,136,14,(k+i)%9+5,aqua) for k in range(6))
    elif i in (69,70,72,84,85,86,87,88,89):
        if i==69:s=area('M36 21L173 32L131 115Z','#876744')+dot(36,21,14)+face(159,72)+line('M161 137L269 146',gold,6)+line('M54 29L132 63',white)
        elif i in (70,87):s=face(71,73)+face(222,73)+line('M149 14V147')+label(15,26,'24 mm')+label(180,26,'85 mm')+line('M15 44L45 68L15 96M133 44L104 68L133 96',gold)+dot(268,68,17,'#528198')
        elif i in (72,84,85,86):s=face(76,68)+dot(210,73,54,'#2d776c')+line('M92 48L181 21M92 79L173 119',gold)+''.join(line(f'M169 {48+k*7}q40 {i%9+7} 81 0',white,1+k%2) for k in range(8))
        else:s=area('M38 135Q92 -48 259 54Q232 164 38 135')+line('M35 138L230 68',ink,4)+dot(166,71,26,white)+dot(171,74,20,'#348799')+dot(178,67,6)
    elif i in (74,75,76,77,78,79,80,81,82):
        if i==75:s=sun+hills+tree(99,123,69)+line('M100 0V160M200 0V160M0 53H300M0 106H300',white,1)+dot(100,53,6)
        elif i==76:s=line('M10 55H125V120H10ZM136 41H214V119H136ZM226 15H286V120H226Z',aqua,3)+label(45,145,'16:9')+label(165,145,'1:1')+label(243,145,'9:16')
        elif i in (77,78):s=label(30,34,'ES' if i==78 else 'A')+label(171,34,'EN' if i==78 else 'B')+''.join(rect(x,48+13*k,84-(k*13)%53,5,aqua if x==30 else gold) for x in (30,171) for k in range(3 if x==30 else 7))
        else:
            s=''.join(tree(55+141*k,106,55+(i%5)*7*k) for k in range(2))+line('M145 15V145')+dot(104,43,14)+dot(259,43,14)
            if i==79:s+=line('M225 22L280 103M280 22L225 103','#ff9379',6)
            elif i==80:s+=label(59,139,'42')+label(209,139,'43')
            else:s+=tree(245,124,44)+tree(171,119,38)+label(50,146,'A')+label(207,146,'B')
    elif i in (2,7,13,14,22,26,37,38,48,59):
        s=''.join(line(f'M{40+k*6} 133 Q{130+(i%6)*12} {k*3} {114+k*5} 20',white if k%4 else aqua,1+(i%4)*.5) for k in range(24))
        if i in (2,13,38):s+=tree(65,125,94)+tree(216,139,65)
        if i in (14,22,59):s+=''.join(line(f'M47 {27+k*7}l180 30',gold,1) for k in range(14))
    elif i in (16,17,21,24,30,31,46,53):
        s=''
        for x in range(17):
            for y in range(8):
                size=2+4*(1+math.sin(x*.45+y*.52))/2
                c=gold if (x+y)%3 and i!=31 else aqua
                X,Y=20+16*x,20+17*y
                s+=rect(X,Y,14 if i==24 else size*2,12,c) if i in (16,24,53) else dot(X+(y%2)*4,Y,2 if i==31 and x<6 else size,c)
    elif i in (8,10,12,23,28,40,41,45,47,55,58):
        s=area('M36 127L78 25L147 61L217 17L271 115L155 145Z')+area('M78 25L155 145L147 61Z',white)+area('M147 61L217 17L155 145Z',gold)
        if i in (8,41,55):s+=line('M36 127L147 61L271 115M78 25L155 145L217 17',ink,i%5+1)
        elif i in (10,28,58):s+=rect(106,63,95,64,ink)+line('M106 96H200M155 63V127',white,4)
        else:s+=dot(138,67,19,ink)+line('M55 114L89 57L140 106L225 52',ink,i%6+1)
    elif i in (34,35,50,54,56):
        s=''.join(line(f'M20 {22+k*8}Q125 {k*10+i%18} 280 {23+k*8}',aqua,4) for k in range(15))+''.join(line(f'M{27+k*13} 12l{i-35} 133',gold,3) for k in range(18))
    elif i in (11,33,42,49,51,52,57):
        s=''.join(dot(153-k*.6,85-k*.6,65-k,f'hsl({(i*35)%360},45%,{22+k}%)') for k in range(0,60,2))+line('M109 68Q134 28 174 38',white,i%7+2)+line('M143 151H254',gold)
    else:
        s=''.join(f'<path d="M25 {92+k*3} Q{80+i*2} {20+(k*17)%90} 269 {33+k*4}" stroke="{[aqua,gold,white][k%3]}" opacity="{.18+(k%4)*.12}" stroke-width="{3+i%13}" fill="none"/>' for k in range(19))
    if i>=84:
        j=[2,4,5,3,6,7,6,3,0,1,2,3,4,5,6,7,8,9][i-84]
        if j==4:
            s=area('M38 135Q92 -48 259 54Q232 164 38 135')+line('M35 138L230 68',ink,4)+dot(166,71,26,white)+dot(171,74,20,'#348799')+dot(178,67,6)
        elif j==5:s=hills+dot(119,88,31,white)+area('M119 66L83 38L93 84M114 66L149 37L145 88',white)+dot(109,81,4,ink)+dot(129,81,4,ink)+line('M155 88H258L243 78',gold)
        elif j==6:s=sun+hills+tree(49,135,80)+tree(81,145,60)+line('M113 160Q225 134 165 114',gold,5)
        elif j in (0,1,2,3):
            s=face(151,65)+dot(144,62,3,ink)+dot(159,62,3,ink)+line('M95 13V144H205V13Z',gold)+dot(68+j*60,21,12)+line(f'M{68+j*60} 21L143 68',gold)
            if i==87:s+=rect(197,102,57,38,'#bf8142')+line('M210 100V87H239V100',white)
            if i==91:s=hills+face(195,68)+line('M0 125H300M70 0V160M95 0V160',gold,4)
        elif j==7:s=rect(111,47,83,87,'#337487')+rect(118,34,69,13,white)+line('M123 52V120',gold,6)+line('M34 134H275')
        if i==88:s=line('M5 0L91 44H203L297 0M5 160L91 105H203L297 160M91 44V105M203 44V105',white)+rect(115,58,50,33,gold)+area('M115 105L165 105L110 160H40Z','#cd8e42')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160" role="img"><title>{html.escape(name)}</title><rect width="300" height="160" fill="{ink}"/>{s}</svg>'
def build(out):
    lessons=json.loads((out/'lessons.json').read_bytes())
    atlas=json.loads((out/'atlas.json').read_bytes())
    if len(atlas)!=71 or any(x['style'] not in atlas for x in lessons[:61]):
        raise ValueError('Incomplete style atlas')
    from import_atlas import size
    notes=json.loads((out/'atlas-notes.json').read_bytes())
    lessons.extend(n['lesson'] for n in notes.values() if 'lesson' in n)
    if len(lessons)!=101 or set(notes)!=set(atlas):raise ValueError('Missing notes')
    media={}
    for key,src in atlas.items():
        if src!='/atlas/web/'+key.lower().replace(' ','-')+'.webp' or not re.fullmatch('/atlas/web/[a-z0-9-]+[.]webp',src):raise ValueError(key)
        for folder in ('mini','web'):
            if list(size((out/src[1:].replace('/web/','/'+folder+'/')).read_bytes()))!=notes[key][folder]:raise ValueError(key)
    figures=out/'figures';figures.mkdir(exist_ok=True)
    for i,name in enumerate([r['en'] for r in lessons[:92]]+['Realism','Hyperrealism','Portrait','Photo','Macro','Wildlife','Landscape','Epic','Dark','Sci-fi']):
        (figures/f'{i}.svg').write_text(diagram(i,name),'utf8')
    routes=[]
    for en in (0,1):
        def t(a,b):return b if en else a
        lang=t('es','en');home=t('/','/en');index=t('/estilos','/styles')
        def route(x):return index+'/'+x[t('slug','key')]
        def title(x):return x[t('titulo','en')]
        def note(i,x):
            image=atlas.get(x.get('style'),f'/figures/{i}.svg')
            return f"""<section id="s{i}"><h2>{title(x)}</h2><img src="{image}" width="300" height="160" loading="lazy" alt="{title(x)}"><p>{x[t('explicacion','definition')]}</p><blockquote>{html.escape(x['ejemplo'])}</blockquote><button data-copy>{t('Copiar','Copy')}</button><p>{x[t('tip','hint')]}</p><a href="{home}#apply-{i}">{t('Aplicar al generador','Apply to generator')} →</a></section>"""
        def picture(row,thumb=False):
            style=row['style']
            n=notes[style]
            url=atlas[style]
            src=url.replace('/web/','/mini/') if thumb else url
            w,h=n['mini' if thumb else 'web']
            alt=html.escape(n[lang])
            tag=f'<img src="{src}" width="{w}" height="{h}" decoding="async" alt="{alt}"'
            if thumb:return tag+' loading="lazy">'
            return f'<figure class="study"><a href="{url}" aria-label="{t("Ampliar","Enlarge")} · {alt}">{tag}></a><figcaption>{alt} · {credit}</figcaption></figure>'
        credit=t('Recreación con IA','AI recreation')+' · <a href="https://noctilva.com/" rel="noreferrer">'+t('Imágenes creadas por NOCTILVA','Images created by NOCTILVA')+'</a>'
        def study(i,x):
            n=notes.get(x['style'])
            if not n:return note(i,x)
            prompt=n['en']+', '+x['style']
            return f"""<section id="s{i}"><h2>{x['titulo']} · {x['en']}</h2>
{picture(x)}<p>{x[t('explicacion','definition')]}</p>
<h3>{t('Descripción en español','Spanish description')}</h3><p lang="es">{n['es']}</p>
<h3>{t('Prompt en inglés','English prompt')}</h3><blockquote lang="en">{prompt}</blockquote><button data-copy>{t('Copiar','Copy')}</button>
<p>{x[t('tip','hint')]}</p>
<div class="row"><a href="{home}#style-{i}">{t('Usar este estilo','Use this style')}</a>
<a href="{home}#apply-{i}">{t('Probar este ejemplo','Try this example')} →</a></div>
<p><a href="{t('/iluminacion','/cinematic-light')}">{t('Cómo dirigir la luz','Lighting guide')}</a> · <a href="{t('/ajustes','/settings-guide')}#s75">{t('Composición','Composition')}</a></p></section>"""
        def directory():
            cards=[]
            for j in [0,*range(92,97),86,*range(97,101),44,*range(1,44),*range(45,61)]:
                r=lessons[j]
                cards.append(f'<a href="{route(r)}">{picture(r,True)}<strong>{title(r)}</strong></a>')
            guides=''.join(f'<li><a href="{route(r)}">{title(r)}</a></li>' for r in lessons[84:92] if r['style'] not in notes)
            return f'<p>{credit}</p><div class="styleIndex">{"".join(cards)}</div><h2>{t("Ejercicios fotográficos","Photography exercises")}</h2><ul>{guides}</ul>'
        groups=[[0,9,44,98,99,100,43,20],[1,4,48,54,6,37,32,14,26],[2,13,38,53,60,22,59,7,31],[3,5,15,19,25,39,49,36],[8,24,33,51,52,57,50],[10,28,58,55,11,41,42],[12,45,46,16,40,47,17,30,21],[18,23,29,34,35,56,27],[92,93,94,84,87,95,91],[96,85,86,97,90],[88,89,42,92]]
        for i in [*range(-2,61),*range(84,len(lessons))]:
            x=lessons[i]
            path=route(x) if i>=0 else index if i==-1 else t('/ajustes','/settings-guide')
            other=('/estilos/'+x['slug'] if en else '/styles/'+x['key']) if i>=0 else t('/styles','/estilos') if i==-1 else t('/settings-guide','/ajustes')
            es,eng=(other,path) if en else (path,other)
            name=(t('Prompts de ','Image prompts for ')+title(x)) if i>=0 else t('Diccionario de estilos','Art style dictionary') if i==-1 else t('Modelos y ajustes','Models and settings')
            description=x[t('explicacion','definition')] if i>=0 else name+t(' con ejemplos prácticos de FantasyForge.',' with practical FantasyForge examples.')
            crumb=t('Estilos','Styles')
            body=f'<nav><a href="{home}">FantasyForge</a> / <a href="{index}">{crumb}</a> / <a href="{other}">{t("EN","ES")}</a></nav><h1>{name}</h1>'
            if i==-2:body+=''.join(note(n,lessons[n]) for n in range(61,84))
            elif i==-1:body+=directory()
            else:
                body+=study(i,x)
                group=next(g for g in groups if i in g)
                related=[lessons[j] for j in sorted(group,key=lambda j:abs(i-j)) if j!=i][:3]
                body+='<h2>'+t('Prueba de contraste','Comparison exercise')+'</h2>'
                for r in related:
                    body+=f'<p><a href="{route(r)}">{title(r)}</a> · {r[t("explicacion","definition")]}</p>'
                body+=t('Conserva el sujeto y la semilla. Sustituye solo «','Keep the subject and seed fixed. Replace only “')+x['style']+t('» por «','” with “')+related[0]['style']+t('». Compara la silueta y los bordes antes de añadir más detalle.','”. Compare the silhouette and edges before adding detail.')
            trail=[(home,'FantasyForge'),(index,crumb)]
            if i>=0:trail.append((path,name))
            if i==-2:trail=[(home,'FantasyForge'),(path,name)]
            schema=json.dumps({'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':k+1,'name':v,'item':origin+u} for k,(u,v) in enumerate(trail)]})
            doc=f"""<!doctype html><html lang="{lang}"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>{name} | FantasyForge</title><meta name=description content="{html.escape(description)}"><link rel=canonical href="{origin+path}"><link rel="alternate" hreflang="es" href="{origin+es}"><link rel="alternate" hreflang="en" href="{origin+eng}"><link rel="alternate" hreflang="x-default" href="{origin+es}"><meta property="og:url" content="{origin+path}"><meta property="og:title" content="{name}"><meta property="og:description" content="{html.escape(description)}"><meta property="og:image" content="{origin}/og-{lang}.jpg"><meta name="twitter:card" content="summary_large_image"><link rel=stylesheet href="/theme.css"><script type="application/ld+json">{schema}</script><article>{body}</article><script type="module" src="/examples.mjs"></script><script type="module" src="/consent.mjs"></script><footer><button hidden data-core-privacy>{t('Preferencias de privacidad','Privacy choices')}</button><a href="/privacidad">Privacidad</a><a href="/cookies">Cookies</a><a href="/legal">Legal</a><a href="https://teklabtools.com/contacto/">TEKLAB</a></footer></html>"""
            if i>=0 and x['style'] in notes:
                n=notes[x['style']]
                url=origin+atlas[x['style']]
                media[origin+path]=(url,*n['web'])
                obj={'@context':'https://schema.org','@type':'ImageObject','contentUrl':url,'caption':n[lang],'width':n['web'][0],'height':n['web'][1],'creditText':'NOCTILVA','creator':{'@type':'Organization','name':'NOCTILVA','url':'https://noctilva.com/'},'digitalSourceType':'http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia'}
                doc=doc.replace('<article>',f'<meta property="og:image:alt" content="{html.escape(n[lang])}"><script type="application/ld+json">{json.dumps(obj)}</script><article>')
            file=out/(path[1:]+'.html');file.parent.mkdir(exist_ok=True);file.write_text(doc,'utf8');routes.append(path)
    for f in out.rglob('*.html'):
        if 'analytics' in f.parts:continue
        s=f.read_text('utf8')
        lang='en' if 'lang="en"' in s else 'es'
        s=s.replace('<link rel=icon href="/icon.png">','').replace('<meta charset=utf-8>','<meta charset=utf-8><link rel="icon" href="/favicon.ico"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png">')
        key=origin+'/'+f.relative_to(out).with_suffix('').as_posix()
        url,w,h=media.get(key,(origin+'/og-'+lang+'.jpg',1200,630))
        s=re.sub('(<meta property="og:image" content=")[^"]+"',r'\g<1>'+url+'"',s)
        if f.name in ['index.html','en.html']:
            s=s.replace('<header>', '<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@type':'WebSite','url':origin,'name':'FantasyForge'})+'</script><header>')
        if 'property="og:image"' in s:
            s=s.replace('<meta property="og:image"', f'<meta name="twitter:image" content="{url}"><meta property="og:image:width" content="{w}"><meta property="og:image:height" content="{h}"><meta property="og:image"')
        f.write_text(s,'utf8')
    urls=sorted(origin+('/' if f.stem=='index' else '/'+f.relative_to(out).with_suffix('').as_posix()) for f in out.rglob('*.html') if f.name!='404.html' and 'analytics' not in f.parts)
    def entry(u):
        image='<image:image><image:loc>'+media[u][0]+'</image:loc></image:image>' if u in media else ''
        return '<url><loc>'+u+'</loc>'+image+'</url>'
    if len(media)!=142 or len(set(urls))!=185:raise ValueError('Unexpected Atlas routes')
    (out/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+''.join(map(entry,urls))+'</urlset>','utf8')
    return routes
