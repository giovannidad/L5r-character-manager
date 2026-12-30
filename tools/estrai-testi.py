#!/usr/bin/env python3
"""Estrae dal PDF del manuale (in assets/) le descrizioni di tecniche, vantaggi, svantaggi e capacità di scuola.

Produce testi-manuale.json nella cartella del progetto, FUORI da app/: è testo protetto del manuale,
per uso personale, e va importato nell'app dal dispositivo. Richiede macOS con swiftc (npm run testi).
"""
import json, pathlib, re, subprocess, sys, tempfile, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
SYMBOLS = dict(zip(map(chr, range(0xf3b0, 0xf3bd)), [
    '[Successo]', '[Turbamento]', '[Successo esplosivo]', '[Opportunità]', '[Dado Abilità]', '[Dado Anello]',
    '[Mahō]', '[Rituali]', '[Ninjutsu]', '[Kata]', '[Shūji]', '[Kihō]', '[Invocazioni]']))
SYMBOLS.update(zip(map(chr, range(0xf2a7, 0xf2ae)), ['[Aria]', '[Terra]', '[Fuoco]', '[Acqua]', '[Vuoto]', '[Combattimento]', '[Intrigo]']))

def norm(s):
    s = unicodedata.normalize('NFKD', s).lower()
    return ''.join(c for c in s if c.isalnum())

def clean(s):
    s = ''.join(SYMBOLS.get(c, c) for c in s)
    s = re.sub(r'(\w)-\n(?=[a-zàèéìòù])', r'\1', s)
    return re.sub(r'\s+', ' ', s).strip()

def kind_of(font, size, text):
    """Ruolo di un tratto di testo in base a carattere e corpo."""
    font = font.split('+')[-1]
    if font.startswith('Bodoni'):
        return 'bullet' if '$' in text else 'body'
    if font.startswith('Helvetica'):
        if size in (8, 14) or size <= 7:          # filigrana, numero di pagina, riquadri laterali
            return 'small' if size == 5.4 else None
        if size == 9:
            return None if 'APITOLO' in text else 'sub'
        if size >= 10:
            return 'title'
        return 'body'
    if font in ('Avenir-Black',):
        return None
    if size < 7.5 or size > 7.9:                  # tabelle
        return None
    return 'heavy' if 'Heavy' in font and 'Oblique' not in font else 'body'

def technique_key(name):
    """Senza l'indicazione del clan in coda, es. "(Fenice)"."""
    return norm(re.sub(r'\s*\([^)]*\)\s*$', '', name))

def trait_key(name, ring):
    """Confronta i nomi ignorando i segnaposto tra parentesi."""
    return norm(re.sub(r'\[[^\]]*\]|\((Aria|Terra|Fuoco|Acqua|Vuoto)\)', '', name, flags=re.I)), norm(ring)

def entries(pages, first, last):
    """Divide le pagine in voci: (titolo, pagina, paragrafi)."""
    out, cur, title_open = [], None, False
    for page in pages[first - 1:last]:
        for font, size, text in page['runs']:
            size = round(size, 1)
            k = kind_of(font, size, text)
            if k is None:
                continue
            if k == 'title':
                if title_open and cur and cur['size'] == size:  # titolo su più tratti (maiuscoletto)
                    cur['title'] += text
                else:
                    cur = {'title': text, 'page': page['page'], 'size': size, 'paras': [''], 'started': False}
                    out.append(cur)
                    title_open = True
                continue
            title_open = False
            if not cur:
                continue
            if not cur['started']:                # salta i nomi alternativi sotto il titolo
                if font.split('+')[-1].startswith('Helvetica'):
                    continue
                cur['started'] = True
            buf = cur['paras'][-1]
            line_start = buf.endswith('\n')
            if k == 'sub':
                cur['paras'] += ['## ' + text, '']
            elif k == 'bullet':
                cur['paras'].append('• ')
            elif k == 'heavy' and line_start and re.match(r'\s*(Tipologie|Attivazione|Effetti|Potenziamento|Aria|Terra|Fuoco|Acqua|Vuoto)\b', text):
                cur['paras'].append(text)
            elif line_start and buf.rstrip().endswith((':', '.')) and re.match(r'[\uf3b3\uf2a7-\uf2ab]', text):
                cur['paras'].append(text)          # opzioni che iniziano con il simbolo
            elif text.startswith(('Tipologie:', 'Attivazione:')) and buf.strip():
                cur['paras'].append(text)
            else:
                cur['paras'][-1] += text
    return out

def paragraphs(e):
    return [p for p in (clean(x) for x in e['paras']) if p and p != '•']

def extract(pdf):
    with tempfile.TemporaryDirectory() as tmp:
        tool = f'{tmp}/runs'
        subprocess.run(['swiftc', '-O', str(ROOT / 'tools/pdf-runs.swift'), '-o', tool], check=True)
        raw = subprocess.run([tool, str(pdf), '1', '230'], check=True, capture_output=True).stdout
    return json.loads(raw)

def main():
    pdfs = sorted((ROOT / 'assets').glob('*.pdf'))
    if not pdfs:
        sys.exit('Manca il PDF del manuale in assets/')
    pages = extract(pdfs[0])
    lists = (ROOT / 'app/js/data-lists.js').read_text()
    traits = re.findall(r'\["(?:distinzione|passione|avversita|ansieta)", "([^"]+)", "([^"]*)", "[^"]*", (\d+)\]', lists)
    tech_block = lists[lists.index('export const TECHNIQUES'):]
    techs = re.findall(r'\["([^"]+)", "[^"]+", (\d+|null), (\d+)\]', tech_block)
    texts, missing = {}, []

    found = {}
    for e in entries(pages, 100, 137):
        m = re.match(r'\s*(.+?)\s*\((ARIA|TERRA|FUOCO|ACQUA|VUOTO)\)', clean(e['title']), re.I)
        if m:
            found.setdefault(trait_key(m[1], m[2]), []).append(e)
    for name, ring, page in traits:
        hits = [e for e in found.get(trait_key(name, ring), []) if abs(e['page'] - int(page)) <= 1]
        if hits:
            texts[f't:{norm(name)}:{page}'] = paragraphs(hits[0])
        else:
            missing.append(f'{name} (p. {page})')

    found = {}
    for e in entries(pages, 172, 227):
        m = re.match(r'\s*(.+?)\s+Grado\s*\d', clean(e['title']))
        if m:
            found.setdefault(technique_key(m[1]), e)
    for name, _, page in techs:
        if norm(name) in found:
            texts[f'k:{norm(name)}'] = paragraphs(found[norm(name)])
        else:
            missing.append(f'{name} (p. {page})')

    data = (ROOT / 'app/js/data.js').read_text()
    for page, ability in re.findall(r"page: (\d+),.*?ability: \['([^']+)'", data, re.S):
        body = ''.join(t for f, s, t in pages[int(page) - 1]['runs'] if kind_of(f, round(s, 1), t) in ('body', 'heavy', 'bullet'))
        body = clean(body)
        m = re.search(r'\(Capacità (?:della |di )?Scuola\)\s*:\s*(.+?)\s*Dotazione [Dd]i [Pp]artenza', body)
        if m:
            texts[f's:{norm(ability)}'] = [m[1].replace('$ ', '• ')]
        else:
            missing.append(f'{ability} (scuola, p. {page})')

    out = ROOT / 'testi-manuale.json'
    out.write_text(json.dumps({'type': 'l5r-testi', 'texts': texts}, ensure_ascii=False, indent=1))
    print(f'{len(texts)} descrizioni in {out.name} ({out.stat().st_size // 1024} KB)')
    if missing:
        print(f'Non trovate ({len(missing)}):', '; '.join(missing))

main()
