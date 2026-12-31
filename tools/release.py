#!/usr/bin/env python3
"""Aggiorna versione ed elenco dei file offline: da lanciare prima di pubblicare (npm run release)."""
import hashlib, json, pathlib, re

app = pathlib.Path(__file__).resolve().parent.parent / 'app'
GENERATED = {'sw.js', 'js/version.js'}

# Le novità mostrate nell'app vengono dal registro delle modifiche.
changes = []
log = (app.parent / 'CHANGELOG.md').read_text()
if '\\n' in log:
    raise SystemExit('CHANGELOG.md: c’è un "\\n" scritto per esteso al posto di un a capo')
for line in log.splitlines():
    if heading := re.match(r'## (\d+\.\d+\.\d+) — (.+)', line):
        changes.append({'version': heading[1], 'date': heading[2].strip(), 'items': []})
    elif changes and line.startswith('- '):
        changes[-1]['items'].append(line[2:].replace('**', '').replace('`', ''))
(app / 'js/changes.js').write_text('// Generato da tools/release.py a partire da CHANGELOG.md\nexport const CHANGES = '
                                   + json.dumps(changes, ensure_ascii=False, indent=1) + ';\n')
files = sorted(p.relative_to(app).as_posix() for p in app.rglob('*')
               if p.is_file() and not p.name.startswith('.') and p.relative_to(app).as_posix() not in GENERATED)
release = json.loads((app.parent / 'package.json').read_text())['version']
if changes[0]['version'] != release:
    raise SystemExit(f'CHANGELOG.md: manca la voce della versione {release}')
digest = hashlib.sha256(release.encode())
for name in files:
    digest.update(name.encode() + b'\0' + (app / name).read_bytes() + b'\0')
digest.update(re.sub(r"const (VERSION|ASSETS) = .*?;\n", '', (app / 'sw.js').read_text(), flags=re.S).encode())
version = digest.hexdigest()[:8]

(app / 'js/version.js').write_text(f"// Generato da tools/release.py\nexport const VERSION = '{release} ({version})';\n")
assets = ['./', *files, 'js/version.js']
sw = (app / 'sw.js').read_text()
sw = re.sub(r"const VERSION = .*?;\n", f"const VERSION = '{version}';\n", sw, count=1)
sw = re.sub(r"const ASSETS = .*?;\n", 'const ASSETS = [\n' + ''.join(f"  '{a}',\n" for a in assets) + '];\n', sw, count=1, flags=re.S)
(app / 'sw.js').write_text(sw)
print('versione', release, version, '-', len(assets), 'file')
