from pathlib import Path
import base64,re
root=Path(__file__).resolve().parent
modules=['"use strict";\nconst __modules=Object.create(null);']
for name in ['activity','icons','model','surfaces','dock-flip','live-card','live-hanger','app']:
    js=(root/(name+'.mjs')).read_text()
    js=re.sub(r"^import \{([^}]+)\} from '\./([^'.]+)\.mjs(?:\?[^']+)?';$",r"const {\1}=__modules['\2'];",js,flags=re.M)
    assert not re.search(r'^import ',js,re.M),name
    exports=re.findall(r'^export (?:const|class|function) (\w+)',js,re.M)
    js=re.sub(r'^export ', '',js,flags=re.M)
    modules.append(f"__modules[{name!r}]=(()=>{{\n{js}\nreturn {{{','.join(exports)}}};\n}})();")
for name in ['clip','assistant','snow']:
    js=(root/(name+'.js')).read_text()
    assert not re.search(r'^(import|export) ',js,re.M),name
    modules.append(f'{{\n{js}\n}}')
combined='\n'.join(modules)
assert '</script' not in combined.lower()
html=(root/'index.html').read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">',lambda m:'<style>\n'+(root/m[1]).read_text().replace("url('assets/wallpaper.webp')","url('data:image/webp;base64,"+base64.b64encode((root/'assets/wallpaper.webp').read_bytes()).decode()+"')")+'\n</style>',html)
html=re.sub(r'  <script type="module" src="[^"]+"></script>\n','',html)
html=html.replace('</body>','<script>\n'+combined+'\n</script>\n</body>')
dest=root.parent/'PC-AI-Dock-Demo8-离线体验.html'
dest.write_text(html)
print(dest)
