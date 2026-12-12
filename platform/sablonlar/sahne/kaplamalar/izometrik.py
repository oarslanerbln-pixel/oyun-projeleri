"""izometrik: yüzen pastel ada, üç tonlu bloklar ve uzun gölgeler. Kartlar kalınlığı olan blok tabelalardır; liste
imleri küp, adadaki sütunlar her sahnede bir basamak yükselir (video ilerledikçe büyüme).

Marka karakteri (`_izo_karakter.py`): her videoda aynı maskot adada durur ve sahne tipine tepki verir (başlıkta el
sallar, listede maddeleri gösterip zıplar, sayıda sevinir, alıntıda düşünür, çağrıda konfeti). Senaryoda
`"karakter": {"tip": "kup|usta|damla", "ad": "...", "renk": "#..."}` (ya da marka.json), kapatmak için `false`.
Canlılık: kayan soluk ızgara, iki katman bulut, pırıltılar, yüzen mini adalar, kuşlar, sallanan ağaç."""

import math

import skia

from kaplama import Kaplama, clamp, in_out, karis, out_back, prog

from kaplamalar import _izo_karakter as izo_karakter

INK = 0xFF3B3760


class Izometrik(Kaplama):
    ad = "izometrik"
    aciklama = "Yüzen pastel ada, üç tonlu bloklar, uzun gölgeler"
    GECIS = 0.5
    PALET = {"zemin": "#DDEBF3", "yuzey": "#FFF8EC", "murekkep": "#3B3760", "soluk": "#6A6496", "vurgu": "#F27A66",
             "ikinci": "#FFD98F", "ucuncu": "#9FE0CF", "vurgu_yazi": "#3B3760"}
    MUZIK = {**Kaplama.MUZIK, "bpm": 100, "kok": 62, "enstruman": "can"}
    SFX = "tok"
    RENKLER = [0xFFFFAE9E, 0xFFFFD98F, 0xFF9FE0CF, 0xFFA5CFF2, 0xFFC9B5F2, 0xFFFFB7D0]

    def tonlar(self, c):
        return karis(c, 0xFFFFFFFF, 0.35), c, karis(c, INK, 0.28)

    def kup(self, cv, cx, cy, s, h, c):
        """Taban merkezi (cx, cy), yarı genişlik s, yükseklik h; üst, sol, sağ yüz."""
        ust, sol, sag = self.tonlar(c)
        dy = s * 0.5
        yuz = lambda pts, renk_: cv.drawPath(skia.Path.Polygon([skia.Point(*q) for q in pts], True),  # noqa: E731
                                             skia.Paint(AntiAlias=True, Color=renk_))
        yuz([(cx - s, cy - h), (cx, cy - h + dy), (cx, cy + dy), (cx - s, cy)], sol)
        yuz([(cx, cy - h + dy), (cx + s, cy - h), (cx + s, cy), (cx, cy + dy)], sag)
        yuz([(cx - s, cy - h), (cx, cy - h - dy), (cx + s, cy - h), (cx, cy - h + dy)], ust)

    # ---------- marka karakteri + canlı ada ----------
    DUZEN = {"9x16": dict(boy=340, s=66), "16x9": dict(boy=430, s=60, yan=520), "1x1": dict(boy=270, s=54),
             "4x5": dict(boy=290, s=58)}

    def __init__(self, s):
        super().__init__(s)
        self.kar_ayar = izo_karakter.ayar(s, self.p, self.marka)
        self.kar = izo_karakter.Karakter(self.kar_ayar) if self.kar_ayar else None

    def _duzen(self, VW, VH, fmt):
        """(ada merkezi x, ayak çizgisi y, karakter boyu, ada birimi, yan düzen mi)"""
        d = self.DUZEN.get(fmt, self.DUZEN["1x1"])
        A = super().alan(VW, VH, fmt)
        if "yan" in d:
            return A.right() - d["yan"] / 2, A.bottom() - VH * 0.2, d["boy"], d["s"], True
        return VW * 0.5, A.bottom() - 12, d["boy"], d["s"], False

    def alan(self, VW, VH, fmt):
        A = super().alan(VW, VH, fmt)
        if not self.kar:
            return A
        ox, ay, boy, s, yan = self._duzen(VW, VH, fmt)
        if yan:
            return skia.Rect.MakeLTRB(A.left(), A.top(), A.right() - self.DUZEN[fmt]["yan"], A.bottom())
        return skia.Rect.MakeLTRB(A.left(), A.top(), A.right(), ay - boy * 0.98)

    def _bulut(self, cv, x, y, w, a):
        p = skia.Paint(AntiAlias=True, Color=(a << 24) | 0xFFFFFF)
        yol = skia.Path()
        yol.addRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, w * 0.3), w * 0.15, w * 0.15))
        yol.addCircle(x + w * 0.32, y + w * 0.04, w * 0.2)
        yol.addCircle(x + w * 0.62, y - w * 0.01, w * 0.26)
        yol.setFillType(skia.PathFillType.kWinding)
        cv.drawPath(yol, p)

    def _agac(self, cv, x, y, s, t, faz=0.0):
        sal = math.sin(t * 1.7 + faz) * 4 * s / 40
        cv.drawLine(x, y, x + sal * 0.3, y - s * 0.9, skia.Paint(AntiAlias=True, Color=0xFF9C6B4E, StrokeWidth=s * 0.16,
                                                                    StrokeCap=skia.Paint.kRound_Cap))
        for k, (dx, dy, r) in enumerate(((0, -1.25, 0.55), (-0.32, -0.95, 0.4), (0.33, -0.98, 0.42))):
            c = karis(0xFF7CC99A, 0xFF5FAF84, k * 0.35)
            cv.drawCircle(x + dx * s + sal * (1 + k * 0.2), y + dy * s, r * s, skia.Paint(AntiAlias=True, Color=c))
        cv.drawCircle(x - s * 0.15 + sal, y - s * 1.45, s * 0.16, skia.Paint(AntiAlias=True, Color=0x55FFFFFF))

    def _mini_ada(self, cv, x, y, s, t, faz):
        bob = math.sin(t * 1.1 + faz) * s * 0.18
        cv.drawOval(skia.Rect.MakeXYWH(x - s * 1.1, y + s * 1.3, s * 2.2, s * 0.4),
                    skia.Paint(AntiAlias=True, Color=0x183B3760, MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 8)))
        self.kup(cv, x, y + bob + s * 0.55, s, s * 0.55, 0xFFF0C29E)
        self.kup(cv, x, y + bob, s, s * 0.16, 0xFFA8DDB5)
        self._agac(cv, x + s * 0.15, y + bob - s * 0.2, s * 0.55, t, faz)

    def _kus(self, cv, x, y, s, t):
        k = math.sin(t * 9) * 0.5 + 0.5
        yol = skia.Path(); yol.moveTo(x - s, y - s * (0.2 + 0.6 * k)); yol.quadTo(x - s * 0.4, y - s * 0.1, x, y)
        yol.quadTo(x + s * 0.4, y - s * 0.1, x + s, y - s * (0.2 + 0.6 * k))
        cv.drawPath(yol, skia.Paint(AntiAlias=True, Color=0xCC3B3760, Style=skia.Paint.kStroke_Style, StrokeWidth=s * 0.22,
                                    StrokeCap=skia.Paint.kRound_Cap))

    def _yildiz(self, cv, x, y, r, c):
        yol = skia.Path(); yol.moveTo(x, y - r)
        for a, b in ((x + r * 0.22, y - r * 0.22), (x + r, y), (x + r * 0.22, y + r * 0.22), (x, y + r),
                     (x - r * 0.22, y + r * 0.22), (x - r, y), (x - r * 0.22, y - r * 0.22)):
            yol.lineTo(a, b)
        yol.close()
        cv.drawPath(yol, skia.Paint(AntiAlias=True, Color=c))

    def _konfeti(self, cv, x0, x1, y0, y1, u, n, tohum):
        renkler = [self.p["vurgu"], self.p["ikinci"], self.p["ucuncu"], *self.RENKLER[3:]]
        for k in range(n):
            h = ((k + 1) * 2654435761 + tohum * 97) % 10007 / 10007
            h2 = ((k + 7) * 40503 + tohum * 13) % 9973 / 9973
            gec = h2 * 0.5
            v = u - gec
            if v <= 0:
                continue
            x = x0 + (x1 - x0) * h + math.sin(v * 3 + k) * 18
            y = y0 + v * (260 + 160 * h2)
            if y > y1:
                continue
            cv.save(); cv.translate(x, y); cv.rotate(v * 220 * (1 if k % 2 else -1) + k * 40)
            w = 9 + 6 * h
            cv.drawRect(skia.Rect.MakeXYWH(-w / 2, -w * 0.3, w, w * 0.6 * abs(math.cos(v * 5 + k)) + 2),
                        skia.Paint(AntiAlias=True, Color=renkler[k % len(renkler)]))
            cv.restore()

    def fon(self, cv, VW, VH, t, i):
        cv.drawColor(self.p["zemin"])
        fmt = getattr(self, "_fmt", "9x16")
        # izometrik ızgara: çok soluk, yavaş kayar (zemin düz kalır, bantlanma yok)
        adim = 120
        kay = (t * 10) % adim
        izgara = skia.Paint(AntiAlias=True, Color=0x0F3B3760, StrokeWidth=2)
        for k in range(-int(VH / adim) - 2, int(VW / adim) + int(VH / adim) + 3):
            x = k * adim + kay
            cv.drawLine(x, 0, x + VH * 2, VH, izgara)
            cv.drawLine(x, 0, x - VH * 2, VH, izgara)
        # iki katman bulut (parallax)
        for k, (x, y, w, hiz, a) in enumerate(((0.1, 0.05, 230, 9, 0x99), (0.62, 0.15, 180, 7, 0x88), (0.35, 0.32, 140, 6, 0x66),
                                               (0.8, 0.45, 260, 15, 0xCC), (0.2, 0.6, 200, 13, 0xAA))):
            xx = (VW * x + t * hiz * 2.2) % (VW + 2 * w) - w
            self._bulut(cv, xx, VH * y, w, a)
        # pırıltılar
        for k in range(9):
            h = (k * 0.618034) % 1
            x, y = VW * (0.05 + 0.9 * h), VH * (0.04 + 0.6 * ((k * 0.381966) % 1))
            z = max(0.0, math.sin(t * 2.2 + k * 1.7))
            if z > 0.05:
                self._yildiz(cv, x, y, 10 * z, 0xCCFFFFFF)
        # yüzen mini adalar
        dik = VH > VW
        for k, (x, y, s) in enumerate(((0.1, 0.075, 34), (0.9, 0.11, 28)) if dik else ((0.05, 0.12, 34), (0.6, 0.07, 26))):
            self._mini_ada(cv, VW * x, VH * y, s, t, k * 2.1)
        # kuşlar
        for k in range(2):
            v = (t * 0.11 + k * 0.45) % 1.3
            if v < 1:
                self._kus(cv, -60 + (VW + 120) * v, VH * (0.17 + 0.07 * k) + math.sin(t * 1.5 + k) * 14, 14 - k * 3, t + k)
        self._ada(cv, VW, VH, t, i, fmt)

    def _ada(self, cv, VW, VH, t, i, fmt):
        if not self.kar:  # karaktersiz eski küçük ada
            ox, oy, s = ((VW * 0.5, VH * 0.905, 64) if VH > VW else (VW * 0.9, VH * 0.86, 44))
            ust = oy - s * 0.9 - s * 0.22
        else:
            ox, ay, boy, s, yan = self._duzen(VW, VH, fmt)
            ust = ay
        bob = math.sin(t * 1.3) * 4
        # ada: üst yüzey merkezi (ox, ust)
        g = s * 0.22
        cv.drawOval(skia.Rect.MakeXYWH(ox - s * 3.6, ust + s * 2.4 + bob, s * 7.2, s * 1.2),
                    skia.Paint(AntiAlias=True, Color=0x223B3760, MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 14)))
        self.kup(cv, ox, ust + g + s * 0.9 + bob, s * 3.2, s * 0.9, 0xFFF0C29E)
        self.kup(cv, ox, ust + g + bob, s * 3.2, g, 0xFFA8DDB5)
        # çiçekler
        for k, (dx, dy) in enumerate(((-1.6, 0.25), (1.9, 0.1), (-0.4, 0.95), (1.1, -0.75))):
            c = [self.p["vurgu"], self.p["ikinci"], 0xFFFFFFFF, 0xFFC9B5F2][k]
            cv.drawCircle(ox + dx * s, ust + bob + dy * s * 0.5 - 4 + math.sin(t * 2 + k) * 1.5, s * 0.09,
                          skia.Paint(AntiAlias=True, Color=c))
        self._agac(cv, ox - s * 2.15, ust + bob - s * 0.05, s * 0.8, t)
        # sütunlar: sahne sırasıyla büyür, adanın sağ arka kenarı boyunca
        n = len(self.s["sahneler"])
        bas = self.s["sahneler"][i]["bas"]
        for k in range(6):
            hedef = [1, 2, 3, 5, 8, 13][k] * s * 0.15 * clamp((i + 1) * 6 / n - k, 0, 1)
            h = hedef * (0.4 + 0.6 * out_back(prog(t, bas + k * 0.05, 0.6))) if hedef else 0
            if h > 1:
                x = ox + s * (0.25 + k * 0.45)
                y = ust + bob - s * 0.95 + k * s * 0.225
                self.kup(cv, x, y, s * 0.2, h, self.RENKLER[k])
        if not self.kar:
            return
        sh = self.s["sahneler"][i]
        u = t - sh["bas"]
        olay = ()
        if sh["tip"] == "liste":
            m = len(sh.get("maddeler") or [])
            d = sh["son"] - sh["bas"]
            aralik = min(0.55, max(0.25, (d - 1.0) / (m + 1)))
            olay = tuple(self.an(sh, f"madde{j}", 0.35 + j * aralik) for j in range(m))
        poz, ifa = izo_karakter.poz_hesapla(self.s["sahneler"], i, t, olay)
        poz["_t"] = t
        kx = ox - s * 1.25
        ky = ust + bob + s * 0.35
        # sahne girişinde karakterin çevresinde küçük küp pıtırcığı
        if 0 <= u < 0.7:
            for k in range(6):
                a = k / 6 * math.tau + 0.4
                rr = boy * (0.25 + 0.35 * out_back(u / 0.7))
                cx_, cy_ = kx + math.cos(a) * rr, ky - boy * 0.45 + math.sin(a) * rr * 0.6
                cv.saveLayerAlpha(None, int(255 * (1 - u / 0.7)))
                self.kup(cv, cx_, cy_, s * 0.12, s * 0.14, self.RENKLER[k])
                cv.restore()
        self.kar.ciz(cv, kx, ky, boy, poz, ifa)
        if sh["tip"] == "sayi":
            self._konfeti(cv, kx - boy * 0.6, kx + boy * 0.6, ky - boy * 1.3, ky, u, 24, i)
        if sh["tip"] == "cta":
            self._konfeti(cv, 0, VW, -40, VH, u, 70, i)

    def blok(self, cv, r, c, derin):
        ust, on, sag = self.tonlar(c)
        dx, dy = derin * 0.9, derin * 0.5
        golge = skia.Path.Polygon([skia.Point(*q) for q in ((r.left(), r.bottom()), (r.right(), r.bottom()),
                                  (r.right() + derin * 2.2, r.bottom() + derin * 1.6), (r.left() + derin * 2.2, r.bottom() + derin * 1.6))], True)
        cv.drawPath(golge, skia.Paint(AntiAlias=True, Color=0x263B3760, MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 10)))
        cv.drawPath(skia.Path.Polygon([skia.Point(*q) for q in ((r.left(), r.top()), (r.right(), r.top()), (r.right() + dx, r.top() - dy),
                    (r.left() + dx, r.top() - dy))], True), skia.Paint(AntiAlias=True, Color=ust))
        cv.drawPath(skia.Path.Polygon([skia.Point(*q) for q in ((r.right(), r.top()), (r.right() + dx, r.top() - dy),
                    (r.right() + dx, r.bottom() - dy), (r.right(), r.bottom()))], True), skia.Paint(AntiAlias=True, Color=sag))
        cv.drawRect(r, skia.Paint(AntiAlias=True, Color=on))

    def panel(self, cv, r, renk_, p=1.0, kimlik=0, t=0.0):
        if p <= 0:
            return
        derin = min(34.0, r.height() * 0.22)
        dus = (1 - out_back(p, 1.2)) * -80 + math.sin(t * 1.6 + kimlik) * 4
        cv.save(); cv.translate(0, dus)
        cv.saveLayerAlpha(None, int(255 * clamp(p * 2)))
        self.blok(cv, r, renk_, derin)
        cv.restore(); cv.restore()

    def isaret(self, cv, x, y, r, renk_, p=1.0, kimlik=0, t=0.0, n=1):
        if p <= 0:
            return
        s = r * 0.85 * out_back(p)
        self.kup(cv, x, y + s * 0.6, s, s * 1.1, renk_)
        self.yazi(cv, str(n), x, y - s * 0.05, r * 0.85, INK, p=min(1, p * 2))

    def nesne(self, cv, r, sh, p, t):
        s = min(r.width(), r.height()) * 0.3 * out_back(p)
        self.kup(cv, r.centerX(), r.centerY() + s * 0.8, s, s * 1.2, self.p["vurgu"])
        self.kup(cv, r.centerX(), r.centerY() - s * 0.4, s * 0.5, s * 0.12, self.p["ikinci"])

    def gecis_ciz(self, cv, VW, VH, p, eski, yeni):
        """Kamera kayar: eski sahne sola, yeni sağdan."""
        e = in_out(p)
        cv.save(); cv.translate(-VW * 0.35 * e, VH * 0.08 * e); cv.saveLayerAlpha(None, int(255 * (1 - e))); eski(); cv.restore(); cv.restore()
        cv.save(); cv.translate(VW * 0.35 * (1 - e), -VH * 0.08 * (1 - e)); cv.saveLayerAlpha(None, int(255 * e)); yeni()
        cv.restore(); cv.restore()


KAPLAMA = Izometrik
