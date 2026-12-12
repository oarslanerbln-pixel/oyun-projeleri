"""İzometrik marka karakteri: ayar, kapatma, düzen ve her sahne tipinde çizim."""

import sys
import unittest
from pathlib import Path

BURADA = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BURADA))

import skia  # noqa: E402

import dil  # noqa: E402
import kaplama  # noqa: E402
from kaplamalar import _izo_karakter as ik  # noqa: E402

SAHNELER = [{"tip": "baslik", "metin": "Merhaba"}, {"tip": "liste", "maddeler": ["bir", "iki"]},
            {"tip": "sayi", "deger": "12", "etiket": "adet"}, {"tip": "alinti", "metin": "Söz"},
            {"tip": "cta", "metin": "Gel"}]


def senaryo(**ek):
    return dil.zamanla({"dil": "sahne", "kimlik": "t", "sahneler": [dict(x) for x in SAHNELER], **ek}, {})


class IzoKarakter(unittest.TestCase):
    def test_varsayilan_kup_ve_vurgu_rengi(self):
        k = kaplama.kaplamalar()["izometrik"](senaryo())
        self.assertEqual(k.kar_ayar["tip"], "kup")
        self.assertEqual(k.kar_ayar["renk"], k.p["vurgu"])

    def test_marka_dosyasindan_ve_kapatma(self):
        k = kaplama.kaplamalar()["izometrik"](senaryo(marka={"ad": "X", "karakter": {"tip": "damla", "renk": "#112233"}}))
        self.assertEqual((k.kar_ayar["tip"], k.kar_ayar["renk"]), ("damla", 0xFF112233))
        self.assertIsNone(kaplama.kaplamalar()["izometrik"](senaryo(karakter=False)).kar)
        with self.assertRaises(ValueError):
            ik.ayar({"karakter": {"tip": "ejder"}}, {"vurgu": 0, "ikinci": 0, "ucuncu": 0}, {})

    def test_karakter_yazi_alanini_daraltir(self):
        acik = kaplama.kaplamalar()["izometrik"](senaryo())
        kapali = kaplama.kaplamalar()["izometrik"](senaryo(karakter=False))
        for fmt, VW, VH in (("9x16", 1080, 1920), ("16x9", 1920, 1080)):
            a, b = acik.alan(VW, VH, fmt), kapali.alan(VW, VH, fmt)
            self.assertLess(a.height() * a.width(), b.height() * b.width())

    def test_her_tipte_her_sahne_cizilir(self):
        for tip in ik.TIPLER:
            z = senaryo(karakter={"tip": tip})
            k = kaplama.kaplamalar()["izometrik"](z)
            surf = skia.Surface(216, 384)
            with surf as cv:
                for sh in z["sahneler"]:
                    for dt in (0.05, 0.5, 1.2):
                        k.kare(cv, sh["bas"] + dt, 216, 384, "9x16")


if __name__ == "__main__":
    unittest.main()
