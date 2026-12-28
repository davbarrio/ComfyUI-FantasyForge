"""Build from the current checkout plus the site's external TEKLAB packager."""
import json, os, shutil, subprocess, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
os.chdir(root)
site = root / 'site'
routes = ['/guia','/comfyui','/sdxl','/flux','/ejemplos']
def run(*args):
    return subprocess.check_output(args, text=True).strip()

def require(test, message):
    if not test:
        raise SystemExit(message)

def prepare():
    require('citadel.webp' in (site/'theme.css').read_text('utf8'), 'Missing current hero')
    require((site/'citadel.webp').read_bytes()[8:12]==b'WEBP', 'Invalid image')
    for lang in ['index','en']:
        require((site/(lang+'.html')).read_text('utf8').count('data-recipe=')==6, 'Missing recipes')
    for test in ['editorial','noctilva']:
        subprocess.run(['node','tests/'+test+'.mjs'],check=True)
    # Reject local files that could leak into Pages via copytree.
    tracked=set(run('git','ls-files','site').splitlines())
    for f in site.rglob('*'):
        require(not f.is_symlink() and f.resolve()==f, 'Unexpected link')
        if f.is_file():
            require(f.relative_to(root).as_posix() in tracked, 'Untracked site asset')
    subprocess.run([sys.executable,'-B','.private/deploy.py'],check=True)
    out=Path(Path('.private/latest.txt').read_text('utf8')).resolve()
    require(out.parent==(root/'.private/builds').resolve() and out.name.isdigit(), 'Unexpected build path')
    for name in ['theme.css','citadel.webp','app.mjs','sw.js','adsense.mjs','ads.txt']:
        require((out/name).read_bytes()==(site/name).read_bytes(), 'Stale '+name)
    # Keep upstream Core Privacy and its measurement contract unchanged.
    boot=out/'consent.mjs'
    code=boot.read_text('utf8')
    require(code.count('install(')==1 and 'analytics' in code, 'Unexpected Core bootstrap')
    code=code.replace('install(', 'const privacy=install(')
    boot.write_text("import {attachAds} from './adsense.mjs'\n"+code+"\nif(privacy)attachAds()\n",'utf8')
    for lang in ['cookies','privacidad']:
        # These already explain the active services. Avoid the legacy duplicate paragraph.
        page=out/(lang+'.html')
        text=page.read_text('utf8')
        original=(site/page.name).read_text('utf8')
        page.write_text(original.split('<footer>')[0]+text[text.index('<script type="module" src="/consent.mjs">'):],'utf8')
    for page in out.glob('*.html'):
        if page.name!='404.html':
            require(page.read_text('utf8').count('src="/consent.mjs"')==1,'Missing or duplicate CMP')
    shutil.copyfile(root/'ops/editorial-worker.mjs',out/'_worker.js')
    (out/'_routes.json').write_text(json.dumps(dict(version=1,include=routes,exclude=[])),'utf8')
    with (out/'_headers').open('a',encoding='utf8') as headers:
        headers.write('/sw.js\n  Cache-Control: no-cache\n/404\n  X-Robots-Tag: noindex\n')
    print(out,flush=True)
    return out

if __name__=='__main__':
    mode=sys.argv[1:] or ['build']
    require(mode in (['build'],['preview'],['production']), 'Use build, preview or production')
    if mode==['production']:
        require(not run('git','status','--porcelain','--','site','ops'), 'Commit the web changes first')
        require(run('git','branch','--show-current')=='main','Expected main')
        latest=run('git','ls-remote','origin','refs/heads/main').split()[0]
        subprocess.run(['git','merge-base','--is-ancestor',latest,'HEAD'],check=True)
        subprocess.run(['git','merge-base','--is-ancestor','b678127','HEAD'],check=True)
    output=prepare()
    if mode!=['build']:
        subprocess.run(['wrangler.cmd' if os.name=='nt' else 'wrangler','pages','deploy',str(output),
                        '--project-name','fantasyforge','--branch','main' if mode==['production'] else 'integration',
                        '--commit-dirty=true' if mode==['preview'] else '--commit-dirty=false'],check=True)
