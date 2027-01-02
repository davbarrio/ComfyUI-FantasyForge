"""Verify the generated bilingual library. Run after ops/publish.py build."""
import hashlib, json, re, sys
from pathlib import Path
from xml.etree import ElementTree as ET

root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(Path('.private/latest.txt').read_text().strip())
urls=ET.parse(root/'sitemap.xml').getroot()
pages={row[0].text:row for row in urls}
assert len(pages)==len(urls)==185
notes=json.loads((root/'atlas-notes.json').read_bytes())
atlas=json.loads((root/'atlas.json').read_bytes())
lessons=json.loads((root/'lessons.json').read_bytes())+[n['lesson'] for n in notes.values() if 'lesson' in n]
assert len(notes)==len(atlas)==71 and set(notes)==set(atlas)
assert len({hashlib.sha256(f.read_bytes()).digest() for f in (root/'atlas').rglob('*.webp')})==142
origin='https://fantasyforge.teklabtools.com'
for lang,prefix,key in [('es','estilos','slug'),('en','styles','key')]:
    directory=(root/(prefix+'.html')).read_text('utf8')
    for style,src in atlas.items():
        i,= [j for j,x in enumerate(lessons) if x.get('style')==style]
        path='/'+prefix+'/'+lessons[i][key]
        doc=(root/(path[1:]+'.html')).read_text('utf8')
        assert src.replace('/web/','/mini/') in directory and path in directory
        assert pages[origin+path][1][0].text==origin+src
        assert f'rel=canonical href="{origin+path}"' in doc
        assert all(f'hreflang="{k}"' in doc for k in ('es','en','x-default'))
        assert f'#apply-{i}"' in doc and f'#style-{i}"' in doc
        assert f'alt="{notes[style][lang]}"' in doc
        assert f'property="og:image" content="{origin+src}"' in doc
        assert f'name="twitter:image" content="{origin+src}"' in doc
        objects=[json.loads(s) for s in re.findall(r'<script type="application/ld\+json">(.*?)</script>',doc)]
        assert {o['@type'] for o in objects}=={'BreadcrumbList','ImageObject'}
        assert any(o.get('contentUrl')==origin+src for o in objects)
print('71 bilingual image pairs, style actions, sitemap and social metadata OK')
