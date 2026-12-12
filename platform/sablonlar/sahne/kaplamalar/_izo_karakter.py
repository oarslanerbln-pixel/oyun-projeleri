"""İzometrik stilin marka karakteri: her videoda aynı kalan, sahne tipine göre tepki veren küçük maskot.

Ortak karakter iskeletini (`platform/sablonlar/karakter/iskelet.py`: pozlar, ifadeler, göz kırpma, nefes) kullanır;
burada yalnız izometrik çizim var (üç tonlu yüzler, kalın gölge, düz renk, gradyan yok). Üç tip:

    kup     Küpo: başı izometrik bir küp olan sevimli blok robot
    usta    kasklı inşaat ustası (bloklarla dünya kuran)
    damla   tek parça fasulye gövdeli, atkılı maskot

Senaryoda `"karakter": {"tip": "kup", "ad": "Küpo", "renk": "#F27A66"}` ya da marka.json'da aynı alan; yoksa
varsayılan tip `kup`, renk paletin vurgu rengi. `"karakter": false` karakteri kapatır.
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

import skia

_KARAKTER = Path(__file__).resolve().parents[2] / "karakter"
if str(_KARAKTER) not in sys.path:
    sys.path.append(str(_KARAKTER))  # sona: sahne modüllerini gölgelemesin

import iskelet  # noqa: E402

TIPLER = ("kup", "usta", "damla")
INK = 0xFF3B3760
TEN = 0xFFFFD7B8
KREM = 0xFFFFF4E2

ORAN = iskelet.Oranlar(ust_bacak=0.12, alt_bacak=0.11, kalca_genislik=0.055, govde=0.25, omuz_genislik=0.10,
                       ust_kol=0.13, alt_kol=0.12, boyun=0.015, bas_yaricap=0.135)

# sahne tipi → (poz, ifade, bakış); bakış None: pozunki
TEPKI = {
    "baslik": ("selam", "sevincli", None),
    "liste": ("isaret", "gulumse", (0.8, 0.6)),
    "sayi": ("sevin", "sevincli", None),
    "alinti": ("dusun", "dusunceli", None),
    "karsilastirma": ("omuz", "sasir", None),
    "urun": ("el_kaldir", "sevincli", (0.4, 0.7)),
    "grafik": ("isaret", "kararli", (0.9, 0.5)),
    "harita": ("yuru", "gulumse", (0.6, 0.2)),
    "cta": ("sevin", "sevincli", None),
    "gecis": ("yuru", "gulumse", (0.6, 0.2)),
}


def karis(a, b, p):
    p = min(1.0, max(0.0, p))
    ch = lambda s: [(a >> s) & 255, (b >> s) & 255]  # noqa: E731
    out = 0
    for s in (24, 16, 8, 0):
        x, y = ch(s)
        out |= int(round(x + (y - x) * p)) << s
    return out


def tonlar(c):
    return karis(c, 0xFFFFFFFF, 0.35), c, karis(c, INK, 0.28)


def ayar(s: dict, palet: dict, marka: dict) -> dict | None:
    k = s.get("karakter", marka.get("karakter", {}))
    if k is False or (isinstance(k, dict) and k.get("acik") is False):
        return None
    k = dict(k or {})
    tip = k.get("tip", "kup")
    if tip not in TIPLER:
        raise ValueError(f"izometrik karakter tipi bilinmiyor: {tip} ({', '.join(TIPLER)})")
    renk = k.get("renk")
    renk = (0xFF000000 | int(renk.lstrip("#"), 16)) if isinstance(renk, str) else palet["vurgu"]
    return {"tip": tip, "ad": k.get("ad", ""), "renk": renk, "ikinci": palet["ikinci"], "ucuncu": palet["ucuncu"]}


def _boya(c, **kw):
    return skia.Paint(AntiAlias=True, Color=c, **kw)


def _cizgi(c, w):
    return skia.Paint(AntiAlias=True, Color=c, Style=skia.Paint.kStroke_Style, StrokeWidth=w,
                      StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join)


def poz_hesapla(sahneler: list, i: int, t: float, olay_anlari=()) -> tuple:
    """(poz sözlüğü, ifade sözlüğü): önceki sahnenin tepkisinden 0.45 sn'de yumuşak geçiş + salınım + nefes +
    sahne başında ve verilen anlarda (liste maddeleri) küçük sıçrama."""
    sh = sahneler[i]
    u = t - sh["bas"]
    hedef = TEPKI.get(sh["tip"], TEPKI["baslik"])
    once = TEPKI.get(sahneler[i - 1]["tip"], hedef) if i > 0 else ("ayakta", "notr", None)
    p = iskelet.yumusak(u / 0.45)

    def pz(tk):
        d = iskelet.poz(tk[0])
        if tk[2]:
            d["bakis_x"], d["bakis_y"] = tk[2]
        return d
    a, b = pz(once), pz(hedef)
    alan = [k for k in iskelet.POZ_ALANLARI]
    poz = iskelet.karistir(a, b, p, alan)
    for k, v in iskelet.salinim(b["salinim"], u, p).items():
        poz[k] += v
    if sh["tip"] == "karsilastirma":  # iki karta sırayla bakar
        poz["bakis_x"] = math.sin(u * 1.6) * 1.0
        poz["bas"] += math.sin(u * 1.6) * 6
    for k, v in iskelet.nefes(t).items():
        poz[k] += v
    for an in (0.0, *olay_anlari):  # giriş sıçraması
        d = u - an
        if 0 <= d < 0.42:
            z = math.sin(d / 0.42 * math.pi)
            poz["zipla"] += 0.05 * z
            poz["bacak_sol_b"] -= 10 * z; poz["bacak_sag_b"] -= 10 * z
    ifa = iskelet.karistir(iskelet.ifade(once[1]), iskelet.ifade(hedef[1]), p, iskelet.IFADE_ALANLARI)
    ifa["goz"] *= iskelet.goz_kirp(t, 11)
    return poz, ifa


class Karakter:
    def __init__(self, ayar_: dict):
        self.a = ayar_

    # ---------- parçalar ----------
    def _ekran(self, x, y, boy):
        return lambda q: (x + q[0] * boy, y - q[1] * boy)

    def _kutu(self, cv, cx, cy, yari_w, yari_h, c, derin, r=0.0):
        """Önden görünen, sağ-üst yüzleri olan izometrik kutu (merkez cx,cy)."""
        ust, on, sag = tonlar(c)
        dx, dy = derin * 0.9, derin * 0.5
        L, R, T, B = cx - yari_w, cx + yari_w, cy - yari_h, cy + yari_h
        poly = lambda pts, renk_: cv.drawPath(skia.Path.Polygon([skia.Point(*q) for q in pts], True), _boya(renk_))  # noqa: E731
        poly([(L + r, T), (R, T), (R + dx, T - dy), (L + r + dx, T - dy)], ust)
        poly([(R, T + r * 0.3), (R + dx, T - dy), (R + dx, B - dy), (R, B)], sag)
        cv.drawRoundRect(skia.Rect.MakeLTRB(L, T, R, B), r, r, _boya(on))

    def _uzuv(self, cv, pts, renk_, w):
        yol = skia.Path(); yol.moveTo(*pts[0])
        for q in pts[1:]:
            yol.lineTo(*q)
        cv.drawPath(yol, _cizgi(renk_, w))

    def _yuz(self, cv, cx, cy, r, yuz, bakis, yanak=True):
        bx, by = bakis[0] * r * 0.12, -bakis[1] * r * 0.08
        gx, gy = r * 0.36, -r * 0.05
        acik = max(0.06, yuz["goz"])
        for s in (-1, 1):
            ex, ey = cx + s * gx + bx, cy + gy + by
            if yuz["mutlu_goz"] > 0.6 and acik > 0.5:  # gülen hilal
                yol = skia.Path(); yol.addArc(skia.Rect.MakeXYWH(ex - r * 0.13, ey - r * 0.08, r * 0.26, r * 0.22), 200, 140)
                cv.drawPath(yol, _cizgi(INK, r * 0.075))
            else:
                h = r * 0.2 * acik * (1 - 0.35 * yuz["mutlu_goz"])
                cv.drawOval(skia.Rect.MakeXYWH(ex - r * 0.085, ey - h / 2, r * 0.17, h), _boya(INK))
                if acik > 0.5:
                    cv.drawCircle(ex + r * 0.03, ey - h * 0.22, r * 0.035, _boya(0xFFFFFFFF))
            # kaş
            ky = ey - r * (0.25 + 0.1 * yuz["kas"])
            aci = yuz["kas_aci"] * s * r * 0.05
            cv.drawLine(ex - r * 0.1, ky + aci, ex + r * 0.1, ky - aci, _cizgi(INK, r * 0.055))
        if yanak:
            for s in (-1, 1):
                cv.drawOval(skia.Rect.MakeXYWH(cx + s * r * 0.55 - r * 0.11 + bx * 0.5, cy + r * 0.14, r * 0.22, r * 0.12),
                            _boya(0x66FF8A8A))
        # ağız
        my = cy + r * 0.3 + by * 0.5
        gen = r * 0.22 * yuz["agiz_gen"]
        ac = yuz["agiz_ac"]
        if ac > 0.08:
            h = r * 0.28 * ac
            yol = skia.Path()
            yol.moveTo(cx - gen + bx * 0.5, my); yol.quadTo(cx + bx * 0.5, my + h * 2.0 + r * 0.05 * yuz["egri"], cx + gen + bx * 0.5, my)
            yol.close()
            cv.drawPath(yol, _boya(0xFF8C3048)); cv.drawPath(yol, _cizgi(INK, r * 0.05))
        else:
            yol = skia.Path(); yol.moveTo(cx - gen + bx * 0.5, my)
            yol.quadTo(cx + bx * 0.5, my + r * 0.22 * yuz["egri"], cx + gen + bx * 0.5, my)
            cv.drawPath(yol, _cizgi(INK, r * 0.06))

    # ---------- bütün ----------
    def ciz(self, cv, x, y, boy, poz, yuz):
        """(x, y): ayak tabanı ortası, boy: karakter birimi (tasarım birimi)."""
        g = iskelet.govde_kur(poz, ORAN)
        E = self._ekran(x, y, boy)
        tip, renk_ = self.a["tip"], self.a["renk"]
        _, on, koyu = tonlar(renk_)
        zipla = g.kalca[1] - (ORAN.ust_bacak + ORAN.alt_bacak) * 0.98
        # gölge (zıpladıkça küçülür)
        gs = 1 - min(0.5, max(0.0, zipla) * 5)
        cv.drawOval(skia.Rect.MakeXYWH(x - boy * 0.2 * gs, y - boy * 0.025, boy * 0.4 * gs, boy * 0.06),
                    _boya(0x333B3760, MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, boy * 0.012)))
        lw = boy * 0.055
        pantolon = INK if tip != "damla" else karis(renk_, INK, 0.45)
        for s in ("sol", "sag"):  # bacaklar + ayakkabı
            self._uzuv(cv, [E(g.kalca_eklem[s]), E(g.diz[s]), E(g.ayak[s])], pantolon, lw)
            ax, ay = E(g.ayak[s])
            yon = -1 if s == "sol" else 1
            cv.drawRoundRect(skia.Rect.MakeXYWH(ax - boy * 0.045 + yon * boy * 0.012, ay - boy * 0.03, boy * 0.09, boy * 0.045),
                             boy * 0.02, boy * 0.02, _boya(karis(INK, 0xFF000000, 0.2)))
        kol = renk_ if tip != "usta" else self.a["ikinci"]
        el_renk = TEN if tip == "usta" else (KREM if tip == "kup" else karis(renk_, 0xFFFFFFFF, 0.25))

        def kollar(arka):
            for s in ("sol", "sag"):
                if (s == "sol") != arka:
                    continue
                self._uzuv(cv, [E(g.omuz[s]), E(g.dirsek[s]), E(g.el[s])], karis(kol, INK, 0.12) if arka else kol, lw * 0.95)
                ex, ey = E(g.el[s])
                cv.drawCircle(ex, ey, boy * 0.038, _boya(el_renk))
        kollar(True)
        kx, ky = E(g.kalca)
        bx, by = E(g.boyun)
        cv.save(); cv.rotate(g.govde_aci, (kx + bx) / 2, (ky + by) / 2)
        yw = boy * ORAN.omuz_genislik * 1.25
        if tip == "damla":  # fasulye: gövde ve baş tek parça, burada yalnız alt gövde
            pass
        else:
            self._kutu(cv, (kx + bx) / 2, (ky + by) / 2, yw, (ky - by) / 2 + boy * 0.02, renk_, boy * 0.05, r=boy * 0.035)
            if tip == "usta":  # tulum askısı + cep
                cv.drawRect(skia.Rect.MakeLTRB(kx - yw * 0.7, (ky + by) / 2 - boy * 0.02, kx + yw * 0.7, ky + boy * 0.02),
                            _boya(karis(renk_, INK, 0.15)))
                for s in (-1, 1):
                    cv.drawLine(kx + s * yw * 0.55, (ky + by) / 2, bx + s * yw * 0.6, by, _cizgi(karis(renk_, INK, 0.15), boy * 0.022))
            else:  # göğüste marka rozeti: küçük izometrik küp
                cs = boy * 0.035
                self._mini_kup(cv, (kx + bx) / 2, (ky + by) / 2 + cs * 0.6, cs, self.a["ikinci"])
        cv.restore()
        hx, hy = E(g.bas)
        r = boy * ORAN.bas_yaricap
        cv.save(); cv.rotate(g.bas_aci, hx, hy + r)
        if tip == "kup":
            self._kutu(cv, hx, hy, r * 1.05, r * 0.98, KREM, boy * 0.07, r=r * 0.25)
            # anten
            cv.drawLine(hx + r * 0.3, hy - r * 1.0, hx + r * 0.45, hy - r * 1.55, _cizgi(INK, boy * 0.012))
            cv.drawCircle(hx + r * 0.45, hy - r * 1.6, r * 0.16 * (1 + 0.15 * math.sin(poz.get("_t", 0) * 6)), _boya(renk_))
            self._yuz(cv, hx, hy + r * 0.05, r * 0.95, yuz, g.bakis)
        elif tip == "usta":
            cv.drawCircle(hx, hy, r, _boya(TEN))
            cv.drawCircle(hx + r * 0.15, hy + r * 0.1, r * 0.92, _boya(karis(TEN, 0xFFFFFFFF, 0.12)))
            self._yuz(cv, hx, hy + r * 0.12, r * 0.9, yuz, g.bakis)
            # kask: yarım küre + siper, üç tonlu
            ust, on2, sag = tonlar(self.a["ikinci"])
            kask = skia.Path(); kask.addArc(skia.Rect.MakeXYWH(hx - r * 1.05, hy - r * 1.2, r * 2.1, r * 1.9), 180, 180); kask.close()
            cv.drawPath(kask, _boya(on2))
            cv.drawRoundRect(skia.Rect.MakeXYWH(hx - r * 1.25, hy - r * 0.3, r * 2.5, r * 0.22), r * 0.1, r * 0.1, _boya(sag))
            cv.drawRoundRect(skia.Rect.MakeXYWH(hx - r * 0.12, hy - r * 1.18, r * 0.24, r * 0.9), r * 0.1, r * 0.1, _boya(ust))
        else:  # damla: fasulye gövde baştan kalçaya
            ust_y, alt_y = hy - r * 1.1, ky + boy * 0.02
            w = r * 1.25
            govde_r = skia.Rect.MakeLTRB(hx - w, ust_y, hx + w, alt_y)
            cv.drawRoundRect(skia.Rect.MakeLTRB(hx - w + boy * 0.03, ust_y - boy * 0.012, hx + w + boy * 0.03, alt_y - boy * 0.012),
                             w, w, _boya(koyu))
            cv.drawRoundRect(govde_r, w, w, _boya(on))
            cv.drawOval(skia.Rect.MakeXYWH(hx - w * 0.55, ust_y + r * 0.25, w * 0.5, r * 0.3), _boya(0x55FFFFFF))
            self._yuz(cv, hx, hy, r * 0.95, yuz, g.bakis)
            # atkı
            ay = hy + r * 0.85
            cv.drawRoundRect(skia.Rect.MakeLTRB(hx - w * 1.02, ay, hx + w * 1.02, ay + r * 0.32), r * 0.16, r * 0.16,
                             _boya(self.a["ikinci"]))
            ucx = hx + w * 0.45 + math.sin(poz.get("_t", 0) * 3) * r * 0.08
            cv.drawRoundRect(skia.Rect.MakeXYWH(ucx, ay + r * 0.15, r * 0.28, r * 0.7), r * 0.1, r * 0.1,
                             _boya(karis(self.a["ikinci"], INK, 0.15)))
        cv.restore()
        kollar(False)

    def _mini_kup(self, cv, cx, cy, s, c):
        ust, sol, sag = tonlar(c)
        dy = s * 0.5
        poly = lambda pts, renk_: cv.drawPath(skia.Path.Polygon([skia.Point(*q) for q in pts], True), _boya(renk_))  # noqa: E731
        poly([(cx - s, cy - s), (cx, cy - s + dy), (cx, cy + dy), (cx - s, cy)], sol)
        poly([(cx, cy - s + dy), (cx + s, cy - s), (cx + s, cy), (cx, cy + dy)], sag)
        poly([(cx - s, cy - s), (cx, cy - s - dy), (cx + s, cy - s), (cx, cy - s + dy)], ust)
