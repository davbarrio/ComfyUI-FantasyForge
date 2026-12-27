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
