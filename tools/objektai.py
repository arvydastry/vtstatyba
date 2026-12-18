#!/usr/bin/env python3
"""VT Statyba demo: tikros objektu nuotraukos is vtstatyba.lt -> assets/img/objektai/*.webp

    python3 tools/objektai.py KATALOGAS     # p_<senas-adresas>_<nr>.jpg originalai (parsisiusti is senos svetaines)

Sarasas PICK: projekto id -> (failo pradzia, nuotrauku numeriai rodymo tvarka; pirma yra virselis).
Nuotraukos tik sumazinamos ir vienodai svelniai pakoreguojamas sviesumas, turinys nekeiciamas.
"""
import pathlib, sys, glob
from PIL import Image, ImageOps, ImageEnhance

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/img/objektai'
PICK = {
    'traku-gimnazija': ('mokslo_paskirties_traku', [3, 0, 2, 5, 1]),
    'sporto-centras-kauno-43': ('mokslo_paskirties_pastato', [1, 0]),
    'kam-totoriu-25': ('lietuvos_respublikos', [8, 2, 7, 0]),
    'stoties-tunelis': ('vilniaus_gelezinkelio_stoties_rusio', [2, 4, 0, 5, 3]),
    'traku-ligonine': ('traku_ligonines', [1, 0, 2, 3]),
    'cerkve-trakai': ('sv_dievo', [0, 3, 2, 4]),
    'poligonas-pabrade': ('lietuvos_kariuomenes', [1, 3, 0]),
    'vagonu-cechas': ('vagonu_gamybos', [6, 8, 2, 0, 3]),
    'silo-gimnazija': ('mokyklos_paskirties', [0]),
    'baltupiu-progimnazija': ('vilniaus_baltupiu', [5, 2, 4, 3]),
    'peledziuko-darzelis': ('vilniaus_rajono_pagiriu', [8, 7, 9, 1, 0]),
    'kaltanenu-centras': ('pastato_mokyklos', [2, 1, 0]),
    'ugniagesiu-korpusas': ('ugniagesiu', [1, 0, 3, 2]),
    'sirvintu-ligonine': ('sirvintu', [0, 1, 2]),
    'ukmerges-pspc': ('kapitalinio', [0, 1]),
    'daugiabutis-utena': ('daugiabucio_gyvenamojo_namo_modernizac', [2, 1, 0]),
    'daugiabutis-stepono': ('mod-stepono', [0, 2, 1]),
    'daugiabutis-naujininku': ('mod-naujininku', [1, 2]),
    'daugiabutis-ukmerge': ('daugiabucio_namo', [2, 1, 0]),
    'daugiabutis-lazdynu': ('we', [1, 0, 2]),
    'palepe-vytauto-5': ('daugiabucio_gyvenamo_namo', [5, 7, 2]),
    'namas-rudamina': ('individualus', [1, 3, 0, 2]),
    'nakvynes-namai': ('nakvynes', [0, 1, 3]),
    'sapiegos-1': ('administracinio', [0, 1, 3]),
    'senuju-traku-seniunija': ('senuju', [2, 0, 1]),
    'stoties-laiptai': ('vilniaus_gelezinkelio_stoties_pastato', [0]),
    'pelesos-tvora': ('pelesos', [4, 3, 1]),
    'naujosios-vilnios-kc': ('vilniaus_naujosios', [0]),
}


def grade(im):
    im = ImageOps.autocontrast(im, cutoff=(0.3, 0.3), preserve_tone=True)
    return ImageEnhance.Color(im).enhance(0.92)


if __name__ == '__main__':
    src = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True); tot = 0
    for pid, (pre, nums) in PICK.items():
        pre, _, grp = pre.partition('|')
        for k, n in enumerate(nums, 1):
            fs = sorted(glob.glob(str(src / f'{"p" if n < 4 else "x"}_{pre if n < 4 else pre[:29]}*_{n}.jpg')))
            if pre.startswith('vilniaus_gelezinkelio_stoties_rusio') and n >= 4: fs = sorted(glob.glob(str(src / f'x_vilniaus_gelezinkelio_stoties_*_{n}.jpg')))
            if not fs: print('NERA', pid, n); continue
            f = fs[int(grp)] if grp else fs[0]
            im = grade(ImageOps.exif_transpose(Image.open(f)).convert('RGB'))
            for suf, mx, q in (('', 1900 if k < 3 else 1500, 74), ('-sm', 860, 74)):
                c = im.copy(); c.thumbnail((mx, mx), Image.LANCZOS); o = OUT / f'{pid}-{k}{suf}.webp'
                c.save(o, 'WEBP', quality=q, method=6); tot += o.stat().st_size
    # „Pries ir po“: tas pats objektas is (beveik) tos pacios vietos, apkarpyta, kad sutaptu. Reiksmes - dalis plocio/aukscio.
    for n, (a, ca, b, cb) in {
        'trakai': ('x_mokslo_paskirties_traku*_5.jpg', (.319, .220, 1, .731), 'p_mokslo_paskirties_traku*_3.jpg', (0, .190, .75, .752)),
        'pagiriai': ('p_vilniaus_rajono*_1.jpg', (0, .199, 1, .948), 'x_vilniaus_rajono*_7.jpg', (.101, .135, .901, .734)),
        'cechas': ('p_vagonu*_0.jpg', (0, .107, .81, .712), 'x_vagonu*_8.jpg', (0, .122, 1, .872))}.items():
        for tag, f, c in (('pries', a, ca), ('po', b, cb)):
            im = grade(ImageOps.exif_transpose(Image.open(sorted(glob.glob(str(src / f)))[0])).convert('RGB')); w, h = im.size
            im = im.crop((int(c[0] * w), int(c[1] * h), int(c[2] * w), int(c[3] * h))).resize((1600, 900), Image.LANCZOS)
            im.save(OUT / f'pp-{n}-{tag}.webp', 'WEBP', quality=76, method=6)
    print(f'{len(list(OUT.glob("*.webp")))} failu, {tot / 1e6:.1f} MB')
