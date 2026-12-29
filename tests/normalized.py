from pathlib import Path
import sys, json,subprocess
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from __init__ import forge
rows=[dict(base='two red dragons above snow-covered mountains',focused=True,seed=i,profile=p,locks={'style':'cinematic','light':'moonlight'}) for i in range(25) for p in ['SDXL','FLUX','SD1.5','Generic']]
js=subprocess.check_output(['node','tests/check.mjs'],input=json.dumps(rows).encode()).splitlines()
assert len(js)==100 and all(json.loads(x)==list(forge(**r)[:2]) for r,x in zip(rows,js))
print('100 normalized Python/JS pairs OK')