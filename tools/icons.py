#!/usr/bin/env python3
"""VT Statyba demo: ikonu rinkinys (Phosphor, MIT, https://phosphoricons.com).

    python3 tools/icons.py vardas1 vardas2 ...   # prideda trukstamas ikonas i src/partials/icons.svg is @phosphor-icons/core (unpkg)

Pradinis rinkinys perimtas is kelukis demo; i puslapius build.py ideda tik panaudotas ikonas.
"""
import pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
F = ROOT / 'src/partials/icons.svg'
URL = 'https://unpkg.com/@phosphor-icons/core@2.1.1/assets/{w}/{n}{s}.svg'

src = F.read_text('utf-8')
have = set(re.findall(r'<symbol id="i-([\w-]+)"', src))
add = []
for arg in sys.argv[1:]:
    name, _, weight = arg.partition(':')               # vardas arba vardas:fill / vardas:bold
    sym = name if not weight else f'{name}-{weight}'
    if sym in have:
        continue
    url = URL.format(w=weight or 'regular', n=name, s=f'-{weight}' if weight else '')
    r = subprocess.run(['curl', '-sL', '--fail', '--max-time', '30', url], capture_output=True, text=True)
    if r.returncode or '<svg' not in r.stdout:
        print('NERA', arg); continue
    body = re.sub(r'^.*?<svg[^>]*>|</svg>\s*$', '', r.stdout, flags=re.S).strip()
    add.append(f'<symbol id="i-{sym}" viewBox="0 0 256 256">{body}</symbol>')
    print('+', sym)
if add:
    F.write_text(src.replace('</svg>', '\n'.join(add) + '\n</svg>', 1) if src.rstrip().endswith('</svg>') and src.count('</svg>') == 1
                 else src.rstrip()[:-6] + '\n'.join(add) + '\n</svg>\n', 'utf-8')
