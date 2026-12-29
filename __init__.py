"""FantasyForge 0.1.0 — local prompt generator."""
from random import Random

WORLDS = {
    "Ferrocarril astral": (
        "a midnight train crossing a glass viaduct above a sea of clouds",
        "a steam locomotive pulling into a station carved into a crescent moon",
        "a silver train winding around the rings of a distant planet"),
    "Bosque encantado": (
        "a white stag carrying a tiny glowing village in its antlers",
        "a mossy staircase spiraling around a tree full of lanterns",
        "a fox following a ribbon of fireflies through giant bluebells"),
    "Mar imposible": (
        "a lighthouse projecting a spiral staircase across the ocean",
        "a fleet of paper boats sailing inside a translucent wave",
        "a whale lifting a ruined cathedral out of a mirrorlike sea"),
    "Ciudades flotantes": (
        "a copper city suspended from a flock of enormous kites",
        "a market on rope bridges between floating islands",
        "a castle drifting above a valley on roots of living stone"),
    "Desierto lunar": (
        "a caravan approaching a colossal hourglass half buried in dunes",
        "an observatory inside the skull of a sand dragon",
        "a nomad unfolding a map that becomes a mountain range"),
    "Invierno mágico": (
        "a solitary skater tracing constellations on a frozen lake",
        "an ice palace growing from a snow globe in a snowy courtyard",
        "a lantern bearer approaching a doorway in a glacier"),
}
STYLES = {
    "Cine": "cinematic fantasy still, subtle film grain",
    "Acuarela": "storybook watercolor, translucent washes on textured paper",
    "Óleo": "romantic oil painting, expressive brushwork",
    "Grabado": "intricate color woodcut, fine carved lines",
    "Miniatura": "handmade miniature diorama, tactile materials",
}
LIGHT = ["violet twilight with amber rim light", "pale gold dawn and long shadows",
         "deep blue moonlight and silver highlights", "emerald aurora overhead",
         "coral sunset with glowing haze"]
FRAME = ["wide establishing shot", "low angle, dramatic scale",
         "high oblique view", "centered symmetrical composition"]
NEG = "watermark, signature, text, jpeg artifacts, blurry subject"
AUTO = "Aleatorio"


class FantasyForge:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {
            "seed": ("INT", {"default": 42, "min": 0, "max": 2**32-1}),
            "mundo": ([AUTO, *WORLDS],),
            "estilo": ([AUTO, *STYLES],),
            "luz": ([AUTO, *LIGHT],),
            "encuadre": ([AUTO, *FRAME],),
            "extra": ("STRING", {"default": "", "multiline": True}),
            "negativo": ("STRING", {"default": NEG, "multiline": True})}}

    CATEGORY = "TEKLAB"
    FUNCTION = "generate"
    RETURN_TYPES = ("STRING", "STRING")
    RETURN_NAMES = ("positive", "negative")

    def generate(self, seed, mundo=AUTO, estilo=AUTO, luz=AUTO,
                 encuadre=AUTO, extra="", negativo=NEG):
        def pick(key, options, selected=AUTO):
            if selected != AUTO:
                return selected
            return Random(f"{seed}/{key}").choice(tuple(options))

        scene = pick("scene", WORLDS[pick("world", WORLDS, mundo)])
        parts = [scene, pick("frame", FRAME, encuadre), pick("light", LIGHT, luz),
                 STYLES[pick("style", STYLES, estilo)], extra.strip()]
        return ", ".join(filter(None, parts)), negativo.strip()


NODE_CLASS_MAPPINGS = {"TeklabFantasyForge": FantasyForge}
NODE_DISPLAY_NAME_MAPPINGS = {"TeklabFantasyForge": "FantasyForge · TEKLAB"}

import json
from pathlib import Path
C = json.loads((Path(__file__).parent/'site/catalog.json').read_text('utf8'))

def forge(seed, profile='SDXL', **o):
    seed = int(seed) % 2**32
    locks = dict(o.get('locks', {}))
    if 'frame' in locks: locks['frame']=locks['frame'].removeprefix(o.get('format','landscape')+' ')
    def n(key):
        return int(o.get(key,50))
    def roll(k,size=100):
        x=seed
        for char in k:
            x=(x*1664525+1013904223+ord(char))%2**32
        x=((x^(x>>16))*2246822507)%2**32
        return (x^(x>>13))%size
    def pick(k,a):
        return locks[k] if locks.get(k) in a else a[roll(k,len(a))]
    i=int(o.get('world',-1))
    if i<0: i=roll('world',len(C['world']))
    w=C['world'][i]
    j=int(o.get('mix',-1))
    b=C['world'][j] if 0<=j<len(C['world']) and C['world'][j]['tag']==w['tag'] else w
    scene=pick('scene',b['scene'])
    tag='inside' if scene in C['interior'] else w['tag']
    light,air=C['rules'].get(tag,C['rules']['default'])
    dark=roll('dark')<n('dark')
    subjects=w['subject'][:5]
    for idx,k in enumerate(['human','animal'],5):
        if o.get(k)=='only':
            subjects=[w['subject'][idx]]
            break
        if o.get(k)!='off': subjects.append(w['subject'][idx])
    v={k:pick(k,C[k]) for k in ['frame','color','lens']}
    v.update(world=i,subject=pick('subject',subjects),scene=scene,
             near=pick('near',w['near']),event=pick('event',b['event']),
             style=pick('style',['photorealism'] if roll('real')<n('real') else C['style']),
             mood=pick('mood',C['mood'][10:20] if dark else C['mood'][:10]+C['mood'][20:]),
             light=pick('light',C['light'][light[0]:min(light[1],20) if dark else light[1]]),
             air=pick('air',C['air'][slice(*air)]))
    for key,extra in C['extraLocks'].items():
        if locks.get(key) in C[key]+extra: v[key]=locks[key]
    if locks.get('light') in C['light'][slice(*light)]: v['light']=locks['light']
    if locks.get('mood') in C['mood']: v['mood']=locks['mood']
    v['base']=o.get('base','').strip()
    if v['base']: v['base']+=', '
    rules=C['exclusions']
    if v['light'] in rules['sun'] and v['air'] in rules['wet']:
        v['air']=pick('dry',[x for x in C['air'][slice(*air)] if x not in rules['wet']])
    if v['style'] in rules['flat'] and v['lens'] not in rules['illustrationLens']:
        v['lens']=pick('finish',rules['illustrationLens'])
    v['far']=pick('far',C['backdrop'][w['tag']])
    v['depthIndex']=roll('depth',len(C['depthPatterns']))
    depth=C['depthPatterns'][v['depthIndex']].format(**v)
    v['depth']=depth+' ' if n('detail')>=30 else ''
    magic=roll('eventChance',300)<sum(map(n,['magic','fantasy','surreal'])) and n('fantasy')
    v['magic']=('. '+v['event'][0].upper()+v['event'][1:]+'.' if magic else '.') if profile!='SD1.5' else (', '+v['event'] if magic else '')
    v['frame']=o.get('format','landscape')+' '+v['frame']
    v['layout']=roll('layout',len(C['profiles'][profile]))
    positive=C['profiles'][profile][v['layout']].format(**v)
    if o.get('focused') and o.get('base','').strip():
        if locks.get('style'):v['style']=locks['style']
        if locks.get('lens'):v['lens']=locks['lens']
        positive=', '.join(filter(None,[o['base'].strip(),v['frame'],v['style'],v['lens'],*(locks.get(k) for k in ('light','color','mood'))]))
    negative='' if profile=='FLUX' else ', '.join(filter(None,['watermark, text, distorted anatomy' if profile.startswith('SD') else '',o.get('exclude','').strip()]))
    return positive,negative,seed,json.dumps(dict(seed=seed,profile=profile,options=o,parts=v),ensure_ascii=False)

class Generator:
    CATEGORY='TEKLAB/FantasyForge'
    FUNCTION='run'
    RETURN_TYPES=('STRING','STRING','INT','STRING')
    RETURN_NAMES=('positive','negative','seed','metadata')
    @classmethod
    def INPUT_TYPES(cls):
        return {'required':dict(seed=('INT',dict(default=42,min=0,max=4294967295)),profile=(list(C['profiles']),dict(default='SDXL')),universe=(['Auto']+[w['en'] for w in C['world']],),base=('STRING',dict(multiline=True,default='')),exclude=('STRING',dict(default='')))}
    def run(self,seed,profile='SDXL',universe='Auto',**o):
        o['world']=self.INPUT_TYPES()['required']['universe'][0].index(universe)-1
        return forge(seed,profile,**o)

class Advanced(Generator):
    @classmethod
    def INPUT_TYPES(cls):
        r=super().INPUT_TYPES()
        r['required'].update({k:('INT',dict(default=50,min=0,max=100)) for k in 'magic fantasy surreal real dark detail'.split()})
        r['required'].update(format=(['landscape','portrait','square'],),human=(['auto','off','only'],),animal=(['auto','off','only'],))
        return r

class Batch(Advanced):
    OUTPUT_IS_LIST=(True,)*4
    @classmethod
    def INPUT_TYPES(cls):
        r=super().INPUT_TYPES()
        r['required']['count']=('INT',dict(default=5,min=1,max=100))
        return r
    def run(self,seed,count=5,**kwargs):
        return tuple(map(list,zip(*(super(Batch,self).run(seed+i,**kwargs) for i in range(count)))))

class Variations(Generator):
    @classmethod
    def INPUT_TYPES(cls):
        return {'required':dict(seed=super().INPUT_TYPES()['required']['seed'],metadata=('STRING',dict(forceInput=True)))}
    def run(self,seed,metadata):
        m=json.loads(metadata)
        o=m['options']
        o.update(world=m['parts']['world'],locks=dict(o.get('locks',{}),subject=m['parts']['subject']))
        return forge(seed,m['profile'],**o)

class Viewer:
    CATEGORY=Generator.CATEGORY
    OUTPUT_NODE=True
    RETURN_TYPES=('STRING',)
    FUNCTION='show'
    @classmethod
    def INPUT_TYPES(cls):
        return {'required':{'prompt':('STRING',{'forceInput':True})}}
    def show(self,prompt):
        print('[FantasyForge]',prompt)
        return {'ui':{'text':[prompt]},'result':(prompt,)}

for node in (Generator,Advanced,Batch,Variations,Viewer):
    key='FantasyForge'+node.__name__
    NODE_CLASS_MAPPINGS[key]=node
    NODE_DISPLAY_NAME_MAPPINGS[key]='FantasyForge '+('Prompt Viewer' if node is Viewer else node.__name__)
