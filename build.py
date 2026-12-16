"""Pack the two demos for offline use with a browser import map."""
from pathlib import Path
import base64, json, re, os
os.chdir(Path(__file__).resolve().parent)
for page, output, other in [('lab','Character','Stage'),('environment-lab','Stage','Character')]:
    modules = {}
    def add(path):
        key = 'stick/' + path.as_posix()
        if key not in modules:
            modules[key] = ''
            code = re.sub(r"""(from\s*['"])(\.[^'"]+)""",lambda m:m[1]+add(Path(os.path.normpath(path.parent/m[2]))),path.read_text(encoding='utf8'))
            modules[key] = 'data:text/javascript;base64,'+base64.b64encode(code.encode()).decode()
        return key
    entry = add(Path('src',page+'.js'))
    html = Path(page+'.html').read_text(encoding='utf8')
    scripts = '<script type="importmap">'+json.dumps(dict(imports=modules))+'</script><script type="module">import "'+entry+'"</script>'
    html = re.sub('<script type="module".*?</script>',lambda _:scripts,html)
    html = html.replace('<section>',f'<section><a style="color:#92d3df" href="{other}.html">OpenStickman / Switch to {other} →</a>')
    Path(output+'.html').write_text(html,encoding='utf8')
    print(output,len(modules))
