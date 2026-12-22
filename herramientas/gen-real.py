# Genera public/vpool-real.js (cartas activas del juego real, mismo formato que vpool.js de la demo)
# a partir de public/datos/cartas-naturaleza.json + créditos de confirmadas.
import json, re, sys
ROOT = '/home/user/repo/public/'
CONF = '/mnt/project-files/juego-cartas/confirmadas/confirmadas-2026-12-17.json'
cards = json.load(open(ROOT + 'datos/cartas-naturaleza.json'))
conf = {x['n']: x for x in json.load(open(CONF))}
# fotos cambiadas después de la instantánea del 17/12 (validadas por Luis): foco y crédito nuevos
for k, o in json.load(open('/home/user/repo/herramientas/fotos-cambiadas.json')).items():
    conf.setdefault(int(k), {}).update({'foco': o['foco'], 'autor': o['autor'], 'licencia': o['licencia'], 'imagen_commons': o['fuente']})
R = ['C', 'R', 'UR', 'M', 'L', 'UL']
UORD = ["Historia","Deportes","Televisión","Internet y cultura pop","Naturaleza","Cine","Música","Genio mexicano","Mitos y leyendas","Oficios","Sabores y hogar","Arte","Patrimonio y cultura"]
# temas de cada universo = los mismos de la demo (lista UNI de mialbum.html), para que las pantallas cuadren
import ast
_m = re.search(r"var UNI=(\[\[.*?\]\]\]\]);", open(ROOT + 'mialbum.html', encoding='utf8').read())
TEMAS = {u: [t[0] for t in th] for u, th in ast.literal_eval(_m.group(1))}
assert set(TEMAS) == set(UORD), TEMAS.keys()
VP, VC, VCRR, VCR = {}, {}, {}, {}
porTema = {}
for c in sorted(cards, key=lambda c: c['num']):
    porTema.setdefault((c['universe'], c['theme']), []).append(c)
for (u, t), L in porTema.items():
    for i, c in enumerate(L):
        n = int(c['num']); x = conf.get(n, {})
        fo = x.get('foco') or [0.5, 0.4]
        VP[c['id']] = {"r": R.index(c['rarity']), "rz": c['rarity'], "l": f"{u} · {t}", "u": u, "s": t, "n": c['num'],
                       "t": c['name'], "bg": f"fi/v/{n}.jpg", "pos": f"{round(fo[0]*100)}% {round(fo[1]*100)}%",
                       "p": [c['story']] if c['story'] else [""], "d": c['fact'] or ""}
        VC[c['id']] = [UORD.index(u), TEMAS[u].index(t), i]
        VCRR[c['id']] = R.index(c['rarity'])
        VCR[c['num']] = [x.get('autor', ''), x.get('licencia', ''), x.get('imagen_commons', '')]
# temas reales: [nombre, total activo, 0]
U = [[u, [[t, len(porTema.get((u, t), [])), 0] for t in TEMAS.get(u, ["Portada"])]] for u in UORD]
NUMS = {f"{UORD.index(u)}.{TEMAS[u].index(t)}": [c['num'] for c in L] for (u, t), L in porTema.items()}
tail = open(ROOT + 'vpool.js', encoding='utf8').read()
i = tail.index('(function(){var B={};'); j = tail.index('/*VCR*/')
funcs = tail[i:j]
# quitar las cartas de temporada / full art de la demo
funcs = funcs.replace(".map(function(id){var v=VP[id];return [id,v.r,v.l,1,id]})", ".map(function(id,i){var v=VP[id],nf=(location.hash.match(/-nf([01]+)/)||[0,''])[1];return [id,v.r,v.l,nf?+nf.charAt(i):1,id]})")
assert 'nf=' in funcs
funcs = re.sub(r"/\*T19\*/.*?VC\['v9002'\]=\[4,3,1\];", "", funcs, flags=re.S)
out = "/* cartas del juego real (generado por herramientas/gen-real.py) */\n"
out += "window.VP=" + json.dumps(VP, ensure_ascii=False) + ";window.VC=" + json.dumps(VC) + ";window.VCRR=" + json.dumps(VCRR) + ";\n"
out += "window.CIFU=" + json.dumps(U, ensure_ascii=False) + ";window.CIFNUM=" + json.dumps(NUMS) + ";\n"
out += "window.VTMP=[];" + funcs + "\n/*VCR*/window.VCR=" + json.dumps(VCR, ensure_ascii=False) + ";\n"
open(ROOT + 'vpool-real.js', 'w', encoding='utf8').write(out)
print(len(VP), 'cartas', len(out), 'bytes')
