#!/usr/bin/env python3
"""Jedno źródło log: przenosi znaki z księgi do wszystkich miejsc, w których się pojawiają.

Źródło: ksiega/zrodla/znaki (rysunek i kolory), ksiega/zrodla/tokens.json (kolory projektów).
Poprawka logo = zmiana w źródle i jedno uruchomienie:

    python3 narzedzia/loga.py            odświeża wszystkie miejsca
    python3 narzedzia/loga.py --sprawdz  niczego nie zmienia, kończy się błędem, gdy coś odstaje

Co odświeża:
  1. znaki wpisane w index.html i ksiega/index.html (elementy z atrybutem data-znak),
  2. kopie w <projekt>/assets/znaki i znak w store/assets/wzory.js oraz
     skrypt mrugania assets/oko.js w <projekt>/assets i ksiega/assets,
     skrypt przewijanych haseł assets/slowa.js tam, gdzie strona go używa,
  3. obrazki podglądu linku assets/og i ich kopie w projektach,
  4. adresy obrazków i znaków (?v=...), żeby telefony i komunikatory nie pokazywały starych wersji,
  5. znaki, wzory i tokens.json w ZIP-ie ze źródłami księgi.
Pozostałe strony księgi i 404 wczytują pliki źródłowe bezpośrednio, więc nie wymagają odświeżania.

Świadomie poza zakresem: pieczęcie z laku (osobny rysunek), diagram konstrukcji
i makiety tłoczeń w księdze (buduje je generator księgi), mikrowzory oraz pliki PDF.

Rysowanie obrazków podglądu wymaga Chromium lub Chrome (albo zmiennej CHROME) i pakietu Pillow.
Samo sprawdzanie działa na czystym Pythonie 3.9+.
"""
import base64, glob, hashlib, html, json, os, re, shutil, subprocess, sys, tempfile, zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
ZR = REPO / 'ksiega/zrodla'
KATALOGI = {'STU': 'studio', 'STO': 'store', 'ACA': 'academy', 'FIL': 'films', 'COD': 'code', 'WEB': 'webs'}
MARKI = ['KMD', *KATALOGI]
SPRAWDZ = '--sprawdz' in sys.argv[1:]
odstaje = []


def zapisz(plik, dane):
    """Zapisuje plik tylko wtedy, gdy treść się zmieniła; w trybie --sprawdz tylko to odnotowuje."""
    plik = Path(plik)
    if isinstance(dane, str):
        dane = dane.encode('utf-8')
    if plik.exists() and plik.read_bytes() == dane:
        return
    odstaje.append(str(plik.relative_to(REPO)))
    if not SPRAWDZ:
        plik.write_bytes(dane)


def plik_znaku(id_):
    return ZR / 'znaki' / id_[:3] / f'{id_}.svg'


def srodek(id_):
    return re.search(r'<svg[^>]*>(.*)</svg>', plik_znaku(id_).read_text('utf-8'), re.S).group(1)


# ───────── 1. znaki wpisane w HTML ─────────
FALA = r'<path [^>]*stroke=[^>]*/>'


def hero(s):
    """Znak grupy z animacją na górze strony: numerowane fale, źrenica i blik przycięty jej kształtem."""
    n = iter(range(1, 100))
    s = re.sub(FALA, lambda m: m[0].replace('<path ', f'<path pathLength="1" class="fala f{next(n)}" ', 1), s)
    s = s.replace('<circle ', '<circle class="oko" ', 1)
    s = s.replace('<g transform="rotate(', '<g class="zr" transform="rotate(', 1)
    obrot, d = re.search(r'<g class="zr" transform="([^"]+)"><path d="([^"]+)"', s).groups()
    glowa, blik, reszta = s.rpartition('<circle ')
    s = glowa + blik + re.sub(r'( r="[^"]*")', r'\1 clip-path="url(#zr-clip)"', reszta, count=1)
    return f'<defs><clipPath id="zr-clip" transform="{obrot}"><path class="zrc" d="{d}"/></clipPath></defs>', s


def tresc(opis):
    """Treść elementu dla data-znak="ID" albo "ID:część"."""
    id_, _, czesc = opis.partition(':')
    s = srodek(id_)
    fale = re.findall(FALA, s)
    return {'': lambda: s,
            'oko': lambda: re.sub(FALA, '', s),
            'fale-wewnetrzne': lambda: ''.join(fale[:2]),
            'fale-zewnetrzne': lambda: ''.join(fale[2:]),
            'hero': lambda: hero(s)[1],
            'hero-maska': lambda: hero(s)[0]}[czesc]()


def koniec(s, tag, i):
    """Pozycja znacznika zamykającego element, którego treść zaczyna się w i."""
    glebokosc = 1
    for m in re.finditer(rf'<(/?){tag}\b[^>]*?(/?)>', s[i:]):
        if m[2]:
            continue
        glebokosc += -1 if m[1] else 1
        if not glebokosc:
            return i + m.start()
    raise ValueError(f'niezamknięty <{tag}>')


def odswiez_html(plik):
    s = (REPO / plik).read_text('utf-8')
    wynik, poz, ile = [], 0, 0
    for m in re.finditer(r'<(svg|g)\b[^>]*\bdata-znak="([^"]+)"[^>]*>', s):
        wynik += [s[poz:m.end()], tresc(m[2])]
        poz = koniec(s, m[1], m.end())
        ile += 1
    zapisz(REPO / plik, ''.join(wynik) + s[poz:])
    return ile


def bez_oznaczenia(plik):
    """Znaki wpisane w stronę bez data-znak: nie odświeżyłyby się przy następnej poprawce."""
    s = (REPO / plik).read_text('utf-8')
    zakresy = [(m.end(), koniec(s, m[1], m.end())) for m in re.finditer(r'<(svg|g)\b[^>]*\bdata-znak="[^"]+"[^>]*>', s)]
    zle = set()
    for f in glob.glob(str(ZR / 'znaki/*/*-sygnet-*.svg')):
        t = srodek(Path(f).stem)
        for m in re.finditer(re.escape(t), s):
            if not any(a <= m.start() < b for a, b in zakresy):
                zle.add(f'{plik}, wiersz {s.count(chr(10), 0, m.start()) + 1}: znak {Path(f).stem[:3]} bez data-znak')
    return sorted(zle)


# ───────── 2. kopie w katalogach projektów ─────────
def kopie():
    nazwy = {'poziome': '{}-L-poziome-podstawowy', 'ikona': '{}-S-sygnet-podstawowy', 'sygnet': '{}-L-sygnet-podstawowy',
             'grupa': 'KMD-L-sygnet-podstawowy', 'grupa-pion': 'KMD-L-pionowe-podstawowy'}
    for b, kat in KATALOGI.items():
        for f in sorted((REPO / kat / 'assets/znaki').glob('*.svg')):
            if f.stem not in nazwy:
                sys.exit(f'{f.relative_to(REPO)}: nieznana kopia znaku, dopisz ją w narzedzia/loga.py')
            zapisz(f, plik_znaku(nazwy[f.stem].format(b)).read_bytes())
    f = REPO / 'store/assets/wzory.js'
    z = base64.b64encode(plik_znaku('STO-L-sygnet-podstawowy').read_bytes()).decode()
    s, n = re.subn(r'(const ZNAK=")[^"]*', lambda m: m[1] + z, f.read_text('utf-8'))
    if n != 1:
        sys.exit('store/assets/wzory.js: brak stałej ZNAK')
    zapisz(f, s)
    for kat in (*KATALOGI.values(), 'ksiega'):
        zapisz(REPO / kat / 'assets/oko.js', (REPO / 'assets/oko.js').read_bytes())
        if (REPO / kat / 'assets/slowa.js').exists():
            zapisz(REPO / kat / 'assets/slowa.js', (REPO / 'assets/slowa.js').read_bytes())


# ───────── 3. obrazki podglądu linku (układ i kolory zatwierdzone 21–25.12.2026) ─────────
ZLOTO = '#E8B84A'


def og_html(b, tok, tresci):
    k = tok['marki'][b]['kolory']
    adres = 'komodrop.pl' if b == 'KMD' else f'{KATALOGI[b]}.komodrop.pl'
    twarde = lambda t: re.sub(r'(?<=[\s|])([aiouwzAIOUWZ])\s', r'\1&nbsp;', html.escape(t)).replace('|', '<br>')
    podglad = tresci['galezie'][b].get('podglad')
    haslo = twarde(podglad['haslo'] if podglad else tresci['marka']['haslo'])
    if b == 'KMD':   # pytanie i odpowiedź w osobnych wierszach, „oko” w złocie oka warana
        haslo = haslo.replace('? ', '?<br>', 1).replace('oko', f'<span style="color:{k["akcent"]}">oko</span>')
        haslo = f'<div style="font:700 52px/1.05 B;letter-spacing:-.01em">{haslo}</div>'
    kafel = k[{'STU': 'tlo', 'FIL': 'tlo', 'STO': 'akcent', 'ACA': 'akcent'}.get(b, 'powierzchnia')]
    kreska = k[{'STU': 'tekst', 'FIL': 'drugiAkcent'}.get(b, 'akcent')]
    znak_poziomy, akcent = f'{b}-L-poziome-podstawowy', kreska
    if podglad:   # opis, kreska i hasło; *słowo* w kolorze projektu, _słowo_ w złocie oka; „|” = nowy wiersz
        akcent = kreska = {'STU': ZLOTO, 'FIL': '#D3202F'}.get(b, k['akcent'])
        for znacznik, kolor in (('*', akcent), ('_', ZLOTO)):
            z = re.escape(znacznik)
            haslo = re.sub(f'{z}(.+?){z}', rf'<span style="color:{kolor}">\1</span>', haslo)
        haslo = f'''<div><div style="font:700 37px/1.18 I">{twarde(podglad['opis'])}</div><div style="height:3px;border-radius:2px;margin:16px 0 14px;background:{akcent}"></div><div style="font:700 {podglad['rozmiar']}px/1.08 B;letter-spacing:-.015em;white-space:nowrap">{haslo}</div></div>'''
        nazwa_projektu, reszta = adres.split('.', 1)
        adres = f'<span><span style="color:{akcent}">{nazwa_projektu}</span>.{reszta}</span>'
    if b == 'STU':   # ciemna zieleń z palety Studia zamiast szałwii
        k = {**k, 'tlo': '#263612', 'tekst': '#E9F0D7'}
        znak_poziomy = 'STU-L-poziome-ciemne-tlo'
    margines = {'ACA': 12, 'STU': 20}.get(b, 44)
    # kafel Store i Academy ma jaśniejszy kolor projektu, więc leży na nim znak w wersji na to tło
    wersja = 'jasniejsze-tlo' if b in ('STO', 'ACA') else 'podstawowy'
    sygnet = plik_znaku(f'{b}-L-sygnet-{wersja}').read_text('utf-8')
    kod = tresci['wzory']['wybor'][b][0]
    wzor = (ZR / 'wzory' / b / f'{kod}-A.svg').read_text('utf-8')
    polozenie = f"0 0/{tok['marki'][b]['kafelki'][kod]['bokPx'] * .9}px"
    if b == 'FIL':   # 4 pełne kolumny klatek i 5 pełnych rzędów
        sx, sy = 560 / 250, 630 / 303
        wzor = wzor.replace('<svg ', '<svg preserveAspectRatio="none" ', 1)
        polozenie = f'{5 * sx:.2f}px {1.5 * sy:.2f}px/{120 * sx:.2f}px {120 * sy:.2f}px'
    wzor = 'data:image/svg+xml;base64,' + base64.b64encode(wzor.encode()).decode()
    fonty = ''
    for rodzina, nazwa in (('B', 'BricolageGrotesque'), ('I', 'InstrumentSans'), ('M', 'DMMono')):
        for zakres, zn in (('latin-ext', ''), ('latin', ';unicode-range:U+0000-00FF')):
            p = [f for f in sorted((REPO / 'assets/fonts').glob(f'{nazwa}-{zakres}-*.woff2')) if zakres == 'latin-ext' or '-ext-' not in f.name][0]
            fonty += f'@font-face{{font-family:{rodzina};src:url(@REPO@/assets/fonts/{p.name}){zn}}}'
    return f'''<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><style>{fonty}*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;background:{k['tlo']};color:{k['tekst']};font-family:I}}</style></head><body>
<div style="position:absolute;left:0;top:0;width:560px;height:630px;background:url({wzor}) {polozenie}"></div>
<div style="position:absolute;left:100px;top:135px;width:360px;height:360px;border-radius:54px;background:{kafel};padding:{margines}px">{sygnet}</div>
<div style="position:absolute;left:615px;top:62px;width:545px;height:506px;display:flex;flex-direction:column;justify-content:space-between">
<div style="width:470px">{plik_znaku(znak_poziomy).read_text('utf-8')}</div>
{haslo}
<div style="display:flex;align-items:center;gap:16px;font:400 {35 if podglad else 32}px/1 M;letter-spacing:{'0' if podglad else '.01em'}"><span style="width:34px;height:5px;border-radius:3px;background:{kreska}"></span>{adres}</div></div></body></html>'''


def rysuj(strona, cel):
    from PIL import Image
    chrome = os.environ.get('CHROME') or next(filter(None, map(shutil.which, ('chromium', 'google-chrome', 'chrome'))), None) or '/opt/pw-browsers/chromium'
    with tempfile.TemporaryDirectory() as t:
        Path(t, 'og.html').write_text(strona.replace('@REPO@', REPO.as_uri()), 'utf-8')
        subprocess.run([chrome, '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                        '--force-device-scale-factor=1', '--window-size=1200,800', '--virtual-time-budget=4000',
                        f'--screenshot={t}/og.png', Path(t, 'og.html').as_uri()], check=True, capture_output=True, timeout=90)
        o = Image.open(f'{t}/og.png').convert('RGB').crop((0, 0, 1200, 630))
        o.quantize(256, dither=Image.Dither.NONE).save(cel, optimize=True)


def obrazki():
    """Odcisk treści każdego obrazka jest w assets/og/odciski.json: zmiana znaku, koloru, wzoru lub hasła = nowy obrazek."""
    tok = json.loads((ZR / 'tokens.json').read_text('utf-8'))
    tresci = json.loads((ZR / 'tresci.json').read_text('utf-8'))
    spis = REPO / 'assets/og/odciski.json'
    stare = json.loads(spis.read_text('utf-8')) if spis.exists() else {}
    nowe = {}
    for b in MARKI:
        strona, png = og_html(b, tok, tresci), REPO / f'assets/og/og-{b}.png'
        nowe[b] = hashlib.sha256(strona.encode()).hexdigest()[:12]
        if stare.get(b) != nowe[b] or not png.exists():
            odstaje.append(f'assets/og/og-{b}.png')
            if not SPRAWDZ:
                rysuj(strona, png)
        if b in KATALOGI:
            zapisz(REPO / KATALOGI[b] / f'assets/og-{b}.png', png.read_bytes() if png.exists() else b'')
    zapisz(spis, json.dumps(nowe, indent=1) + '\n')


# ───────── 4. adresy z odciskiem treści ─────────
def adresy():
    strony = [REPO / 'index.html', *(REPO / 'ksiega').glob('*.html'), *(p for k in KATALOGI.values() for p in (REPO / k).glob('*.html'))]
    for p in strony:
        def wersja(m):
            f = REPO / 'assets/og' / m[2] if m[2].startswith('og-') else p.parent / 'assets' / m[2]
            return f'{m[1]}{m[2]}?v={hashlib.sha256(f.read_bytes()).hexdigest()[:8]}'
        s = p.read_text('utf-8')
        zapisz(p, re.sub(r'(assets/(?:og/)?)(og-[A-Z]{3}\.png|znaki/[\w-]+\.svg)(?:\?v=\w+)?', wersja, s))


# ───────── 5. pakiet źródeł do pobrania ─────────
def pakiet():
    for z in (REPO / 'ksiega/pobierz').glob('KOMODROP_Zrodla_*.zip'):
        with zipfile.ZipFile(z) as a:
            wpisy = [(i, a.read(i)) for i in a.infolist()]
        nowe, zmiana = [], False
        for i, dane in wpisy:
            f = ZR / i.filename.split('/', 1)[-1]
            if not i.is_dir() and re.search(r'/(znaki|wzory)/|/tokens\.json$', i.filename) and f.is_file() and f.read_bytes() != dane:
                dane, zmiana = f.read_bytes(), True
            nowe.append((i, dane))
        if zmiana:
            odstaje.append(str(z.relative_to(REPO)))
            if not SPRAWDZ:
                with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as a:
                    for i, dane in nowe:
                        a.writestr(i, dane, zipfile.ZIP_DEFLATED)


def main():
    ile = sum(odswiez_html(p) for p in ('index.html', 'ksiega/index.html'))
    bledy = [b for p in ('index.html', 'ksiega/index.html') for b in bez_oznaczenia(p)]
    kopie(); obrazki(); adresy(); pakiet()
    lista = ''.join(f'\n  {p}' for p in dict.fromkeys(odstaje))
    if bledy:
        sys.exit('Znaki, których narzędzie nie odświeży:\n  ' + '\n  '.join(bledy))
    if SPRAWDZ and odstaje:
        sys.exit(f'Loga odstają od księgi. Uruchom: python3 narzedzia/loga.py{lista}')
    print(f'Znaki wpisane w strony: {ile}. ' + (f'Odświeżone pliki:{lista}' if odstaje else 'Wszystkie loga zgodne z księgą.'))


if __name__ == '__main__':
    main()
