"""Import only the two approved derivatives per existing style. Run at repo root."""
import hashlib,json,re,sys,tempfile,zipfile
from pathlib import Path
from struct import unpack_from

def check(ok):
    if not ok: raise ValueError('Unexpected Atlas package or image')

def size(b):
    check(b[:4]==b'RIFF' and unpack_from('<I',b,4)[0]==len(b)-8 and b[8:16]==b'WEBPVP8 ')
    n=unpack_from('<I',b,16)[0]
    check(20+n+n%2==len(b) and b[23:26]==b'\x9d\x01\x2a')
    w,h=unpack_from('<HH',b,26)
    check(100<=min(w,h)<=max(w,h)<=4096)
    return w,h

def main(package):
    check(hashlib.sha256(package.read_bytes()).hexdigest()=='2679b799c55cddb41729b96b6e1028b66c591ee64de889ba5abe37e983ce5055')
    atlas=json.loads(Path('site/atlas.json').read_bytes())
    hashes={}
    with tempfile.TemporaryDirectory(dir='.private') as temp,zipfile.ZipFile(package) as z:
        check(len(z.infolist())==144 and z.testzip() is None)
        items=json.loads(z.read('seleccion-privada.json'))['items']
        check(len(items)==len(atlas)==71 and {x['style_id'] for x in items}==set(atlas))
        for x in items:
            key=x['style_id']
            slug=key.lower().replace(' ','-')
            check(re.fullmatch('[a-z0-9-]+',slug))
            for folder in ('mini','web'):
                name=f'{folder}/{slug}.webp'
                check(name==x[folder].lower())
                data=z.read(x[folder])
                w,h=size(data)
                if folder=='mini': ratio=w/h
                else: check(abs(w/h-ratio)<0.02)
                hashes[name]=hashlib.sha256(data).hexdigest()
                target=Path(temp)/name
                target.parent.mkdir(exist_ok=True)
                target.write_bytes(data)
            atlas[key]='/atlas/'+name
        check(len(set(hashes.values()))==142)
        for name in hashes:
            path=Path('site/atlas')/name
            path.parent.mkdir(parents=True,exist_ok=True)
            data=(Path(temp)/name).read_bytes()
            if not path.exists() or path.read_bytes()!=data:path.write_bytes(data)
        Path('site/atlas.json').write_text(json.dumps(atlas,indent=2,ensure_ascii=False)+'\n','utf8')
        Path('.private/derivatives150.json').write_text(json.dumps(hashes,indent=2),'utf8')
if __name__=='__main__':main(Path(sys.argv[1]))
