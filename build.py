"""Build the browser game for Pages."""
import base64
import json
from pathlib import Path

base = Path(__file__).resolve().parent
root = base/'src'
here = root/'classroom'
public = base/'docs'
html = (root / 'play.html').read_text()
html = html.replace('<title>摸鱼医院 · 鱼丸镇</title>', """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; connect-src blob: data:; style-src 'unsafe-inline'; img-src data:; media-src data:; base-uri 'none'; form-action 'none'">
  <title>摸鱼医院 · Python 会诊版</title>""")
css = '\n'.join((p/'style.css').read_text() for p in (root, here))
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n'+css+'\n</style>')
runtime = (here/'micropython.mjs').read_text()+'\n'+(here/'worker.js').read_text()
# Classic blob workers also work in Chromium when launched from a file URL.
runtime = runtime.replace('export default _createMicroPythonModule;', '').replace('export async function', 'async function').replace('import.meta.url','self.location.href')
runtime = '(async()=>{\n'+runtime+'\n})()'
wasm = 'data:application/wasm;base64,'+base64.b64encode((here/'micropython.wasm').read_bytes()).decode()
def script(code):
    return '<script>\n'+code.replace('</script', r'<\/script')+'\n</script>\n'
modules = ''
for name in ('more', 'cases', 'hints', 'engine', 'animation', 'runner', 'ui'):
    code = (here/(name+'.js')).read_text()
    if name == 'runner':
        code = code.replace('__RUNTIME__',json.dumps(runtime)).replace('__WASM__',json.dumps(wasm))
    modules += script(code)
html = html.replace('</head>', script((public/'boot.js').read_text())+'</head>')
html = html.replace('<script src="game.js">',modules+'<script src="game.js">')
for name in ('i18n','sim','art','world','radio','radio-en','game'):
    html = html.replace(f'<script src="{name}.js"></script>',script((root/(name+'.js')).read_text()))
license_text = (here/'MICROPYTHON-LICENSE.txt').read_text()
html = html.replace('</body>', '<!-- MicroPython WebAssembly\n'+license_text+'\n-->\n</body>')

(public/'play.html').write_text(html)
