from __init__ import *
import subprocess,collections
opts=[dict(seed=i,profile=list(C['profiles'])[i%4],dark=i%101,animal='off',base='luz') for i in range(10000)]
js=subprocess.check_output(['node','tests/check.mjs'],input=json.dumps(opts).encode()).decode().splitlines()
seen=set()
counts=collections.Counter()
for i,o in enumerate(opts):
    r=forge(**o)
    assert r==forge(**o) and list(r[:2])==json.loads(js[i]),i
    v=json.loads(r[-1])['parts']
    w=C['world'][v['world']]
    counts[v['world']]+=1
    assert v['subject'] in w['subject'][:-1] and v['scene'] in w['scene']
    assert r[0] not in seen
    seen.add(r[0])
    assert json.loads(Variations().run(i+1,r[-1])[-1])['parts']['subject']==v['subject']
print(len(seen),len(counts),min(counts.values()),max(counts.values()))
for k in ['scene','subject','near','event']:
    print(k,len(set(x for w in C['world'] for x in w[k])))
assert len(Batch().run(0,100)[0])==100
for path in Path('workflows').glob('*.json'):
    graph=json.loads(path.read_text())
    for key,node in graph.items():
        for v in node['inputs'].values():
            if isinstance(v,list):assert v[0] in graph and int(v[0])<int(key)
    assert Generator().run(**graph['2']['inputs'])[0]
for k in 'light style mood frame color lens scene subject event near air'.split():
    v=json.loads(forge(42,world=8)[-1])['parts']
    assert json.loads(forge(100,world=8,locks={k:v[k]})[-1])['parts'][k]==v[k],k
linked=dict(seed=42,world=0,locks=dict(style='cinematic',color='blue and violet',light='moonlight',mood='mystery'))
assert list(forge(**linked)[:2])==json.loads(subprocess.check_output(['node','tests/check.mjs'],input=json.dumps([linked]).encode()))

groups={k:[x for w in C['world'] for x in w[k]] for k in ('scene','subject','near','event')}
groups.update({k:C[k] for k in 'style light air frame color lens mood'.split()})
groups['world']=[w['en'] for w in C['world']]
groups['backdrop']=[x for xs in C['backdrop'].values() for x in xs]
assert sum(map(len,groups.values()))==1240
for k,values in groups.items():
    assert len(set(x.casefold().strip() for x in values))==len(values),k
    assert all(x and x==x.strip() and '  ' not in x for x in values)
assert len({w['es'] for w in C['world']})==40
assert set(C['backdrop'])=={w['tag'] for w in C['world']}
assert set(C['interior'])<=set(groups['scene'])
layouts=set()
subjects=set()
pairs=set()
for seed in range(500):
    prompt,_,_,meta=forge(seed)
    v=json.loads(meta)['parts']
    w=C['world'][v['world']]
    assert v['subject'] in prompt and v['near'] in prompt and v['far'] in prompt
    assert v['far'] in C['backdrop'][w['tag']]
    assert 'fades into the distance' not in prompt and 'carrying the' not in v['subject']
    r=C['exclusions']
    assert not (v['light'] in r['sun'] and v['air'] in r['wet'])
    assert v['style'] not in r['flat'] or v['lens'] in r['illustrationLens']
    if v['scene'] in C['interior']: assert v['light'] in C['light'][:5]
    layouts.add((v['layout'],v['depthIndex']))
    subjects.add(v['subject'])
    pairs.add((v['subject'],v['scene']))
assert len(layouts)>=15 and len(subjects)>=220 and len(pairs)>=440
print('500 SDXL',len(layouts),len(subjects),len(pairs))
