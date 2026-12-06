"""Bindirme şablonu: preset'ler geçerli, yazı tipleri yerinde, kaydet çalışıyor; node+playwright varsa örnekler hatasız çizilir."""
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

KOK = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KOK))
import bindirme  # noqa: E402


def _pw_var() -> bool:
    if not shutil.which("node"):
        return False
    return subprocess.run(["node", "-e", "require('playwright')"], cwd=KOK, capture_output=True).returncode == 0


class PresetTest(unittest.TestCase):
    def test_presetler_gecerli(self):
        adlar = {p.stem for p in bindirme.PRESETLER.glob("*.json")}
        self.assertTrue({"buzlu-cam", "aurenza", "gastro", "karma-anzeige", "steakdoener-serif", "zarif", "hoteltipp"} <= adlar)
        for ad in adlar:
            p = bindirme.preset_yukle(ad)
            self.assertEqual(p["ad"], ad)
            self.assertIn(p["motor"], bindirme.MOTOR)
            self.assertTrue(bindirme.MOTOR[p["motor"]]["sayfa"].exists(), ad)
            self.assertTrue(p.get("aciklama"), ad)

    def test_yazi_tipleri_yerinde(self):
        css = (KOK / "fontlar" / "fontlar.css").read_text(encoding="utf-8")
        for ad in re.findall(r"url\(([^)]+)\)", css):
            self.assertTrue((KOK / "fontlar" / ad).exists(), ad)

    def test_ornekler_hazirlanir(self):
        for f in (KOK / "ornekler").glob("*.json"):
            veri, p, sayfa = bindirme.hazirla(f)
            self.assertTrue(sayfa.exists())
            self.assertTrue(veri["sahneler"])

    def test_anzeige_kendiliginden(self):
        with tempfile.TemporaryDirectory() as d:
            v = Path(d) / "v.json"
            v.write_text(json.dumps({"preset": "karma-anzeige", "sahneler": []}), encoding="utf-8")
            veri, _, _ = bindirme.hazirla(v)
            self.assertEqual(veri["sahneler"][-1]["tip"], "anzeige")

    def test_kaydet(self):
        with tempfile.TemporaryDirectory() as d:
            eski = bindirme.PRESETLER
            try:
                bindirme.PRESETLER = Path(d)
                shutil.copy(eski / "buzlu-cam.json", d)
                v = Path(d) / "veri.json"
                v.write_text(json.dumps({"preset": "buzlu-cam", "stil": {"renk": {"kum": "#112233"}, "yazitipi": "C"}}), encoding="utf-8")
                bindirme.main(["kaydet", "yeni-stil", "--veri", str(v), "--aciklama", "deneme"])
                y = json.loads((Path(d) / "yeni-stil.json").read_text(encoding="utf-8"))
                self.assertEqual(y["renk"]["kum"], "#112233")
                self.assertEqual(y["renk"]["fil"], "#FBF7F0")
                self.assertEqual(y["yazitipi"], "C")
                self.assertEqual(y["temel"], "buzlu-cam")
            finally:
                bindirme.PRESETLER = eski


@unittest.skipUnless(_pw_var(), "node + playwright yok")
class CizimTest(unittest.TestCase):
    def test_ornekler_cizilir(self):
        from PIL import Image
        for f in sorted((KOK / "ornekler").glob("*.json")):
            with tempfile.TemporaryDirectory() as d:
                bindirme.main(["kare", str(f), "--t", "1.5", "--cikti", d])
                im = Image.open(Path(d) / "1.5.png")
                self.assertEqual(im.size, (1440, 2560))
                self.assertGreater(im.getchannel("A").getextrema()[1], 0, f"{f.name}: boş kare")


if __name__ == "__main__":
    unittest.main()
