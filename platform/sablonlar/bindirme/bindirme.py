#!/usr/bin/env python3
"""Bindirme: çekilmiş videonun üstüne yazı/kart/altyazı katmanı. Tek ortak şablon + müşteri preset'leri.

    python3 bindirme.py liste
    python3 bindirme.py kare   <veri.json> --t 1 6 12 [--video ham.mp4] [--cikti klasor] [--preset ad]
    python3 bindirme.py uret   <veri.json> --video ham.mp4 --cikti teslim/ad.mp4 [--is 6] [--preset ad] [--muzik klavier|streicher|yok]
    python3 bindirme.py kaydet <yeni-ad> --veri veri.json [--temel preset] --aciklama "..." --musteri "..."
    python3 bindirme.py karsilastir <eski_kareler> <yeni_kareler> [--cikti fark.jpg]

veri.json = siparişin içeriği (sahneler, altyazı, "preset": ad). Görünüm presetler/<ad>.json'dan gelir;
veri.json'daki "renk", "altyaziStil", "yazitipi" preset'i o video için ezer.
Motorlar: lounge (kanvas kart/kursiv aile), cam (Ebru buzlu cam, gerçek bulanıklık), altstadt (Altstadt/Hoteltipps şablonu).
Ses: videonun sesi dokunulmadan kopyalanır; preset "ses.muzik" varsa altstadt/muzik.py ile müzik altına girer (ses örnek örnek aynı kalır).
Benötigt: node + playwright, ffmpeg; kontakt/karşılaştırma için pillow + numpy.
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import datetime as dt
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

KOK = Path(__file__).resolve().parent
PRESETLER = KOK / "presetler"
ALTSTADT = KOK.parent / "altstadt"
MOTOR = {
    "lounge": {"sayfa": KOK / "lounge.html"},
    "cam": {"sayfa": KOK / "cam.html", "fontlar": ["300 40px Fraunces", "italic 300 40px Fraunces", "300 40px Manrope",
                                                    "400 40px Manrope", "500 40px Manrope", "400 40px 'Plus Jakarta Sans'", "400 40px Marcellus"]},
    "altstadt": {"sayfa": ALTSTADT / "katman.html", "fontlar": [
        "400 40px 'Instrument Serif'", "italic 400 40px 'Instrument Serif'", "500 40px Inter", "700 40px Inter",
        "700 40px 'Plus Jakarta Sans'", "600 40px 'Barlow Condensed'", "600 40px 'Playfair Display'", "300 40px Manrope",
        "600 40px Manrope", "900 40px Archivo", "italic 500 40px 'Cormorant Garamond'"]},
}
STIL_ALANLARI = ("motor", "yazi", "renk", "altyazi", "yazitipi", "cam", "cikti", "ses", "anzeige", "fontlar", "boyut", "fps", "veri_varsayilan")


def preset_yukle(ad: str) -> dict:
    yol = PRESETLER / f"{ad}.json"
    if not yol.exists():
        raise SystemExit(f"preset yok: {ad} (var olanlar: {', '.join(p.stem for p in sorted(PRESETLER.glob('*.json')))})")
    return json.loads(yol.read_text(encoding="utf-8"))


def hazirla(veri_yolu: Path, preset_ad: str | None = None) -> tuple[dict, dict, Path]:
    """veri + preset -> (veri, preset, sayfa). Altstadt motorunda preset varsayılanları veriye karışır."""
    veri = json.loads(Path(veri_yolu).read_text(encoding="utf-8"))
    p = preset_yukle(preset_ad or veri.get("preset") or "")
    m = MOTOR[p["motor"]]
    p.setdefault("fontlar", m.get("fontlar", []))
    veri = {**p.get("veri_varsayilan", {}), **veri}
    if p.get("anzeige") and not any(s.get("tip") == "anzeige" for s in veri.get("sahneler", [])):
        veri.setdefault("sahneler", []).append({"tip": "anzeige", "t0": 0.15})
    return veri, p, Path(veri.get("sayfa") or m["sayfa"])


def _kare_js(sayfa: Path, ayar: dict, out: Path, args: list[str]) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as f:
        json.dump(ayar, f, ensure_ascii=False)
    try:
        r = subprocess.run(["node", str(KOK / "kare.js"), str(sayfa), f.name, str(out), *args], capture_output=True, text=True)
        if r.returncode:
            raise SystemExit(f"kare.js hata:\n{r.stderr[-2000:]}")
    finally:
        Path(f.name).unlink(missing_ok=True)


def ayar_yap(veri: dict, preset: dict, maske: bool = False) -> dict:
    return {"veri": veri, "preset": preset, "maske": maske, "sorgu": veri.get("sorgu", "")}


def _ffmpeg(*a: str) -> None:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *a], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"ffmpeg hata:\n{r.stderr[-2000:]}")


def sure_ol(video: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)], capture_output=True, text=True)
    return float(r.stdout.strip())


# ---------------- komutlar ----------------
def cmd_liste(_: argparse.Namespace) -> int:
    for p in sorted(PRESETLER.glob("*.json")):
        d = json.loads(p.read_text(encoding="utf-8"))
        print(f"{p.stem:20} {d['motor']:9} {d.get('musteri', '')}" + ("  [yaklaşık]" if d.get("yaklasik") else ""))
    return 0


def cmd_kare(g: argparse.Namespace) -> int:
    veri, p, sayfa = hazirla(g.veri, g.preset)
    out = Path(g.cikti or Path(g.veri).with_name("kareler"))
    _kare_js(sayfa, ayar_yap(veri, p), out, g.t)
    if not g.video:
        print(f"{len(g.t)} kare -> {out}")
        return 0
    from PIL import Image
    w, h = p.get("boyut", [1440, 2560])
    resimler = []
    for t in g.t:
        arka = out / f"_arka_{t}.png"
        _ffmpeg("-ss", t, "-i", str(g.video), "-frames:v", "1", "-vf", f"scale={w}:{h}", str(arka))
        im = Image.open(arka).convert("RGBA")
        if p["motor"] == "cam":  # buzlu cam önizlemesi: maske alanını bulanıklaştır
            from PIL import ImageFilter
            _kare_js(sayfa, ayar_yap(veri, p, maske=True), out / "_maske", [t])
            m = Image.open(out / "_maske" / f"{t}.png").getchannel("A")
            im = Image.composite(im.filter(ImageFilter.GaussianBlur(p.get("cam", {}).get("bulaniklik", 28))), im, m)
        im.alpha_composite(Image.open(out / f"{t}.png").convert("RGBA"))
        im.convert("RGB").save(out / f"onizleme_{t}.jpg", quality=90)
        resimler.append(im.convert("RGB"))
        arka.unlink()
    k = 360 / w
    sayfa_im = Image.new("RGB", (int(w * k) * len(resimler) + 10 * (len(resimler) + 1), int(h * k) + 20), "white")
    for i, im in enumerate(resimler):
        sayfa_im.paste(im.resize((int(w * k), int(h * k))), (10 + i * (int(w * k) + 10), 10))
    sayfa_im.save(out / "kontakt.jpg", quality=88)
    print(f"kontakt -> {out / 'kontakt.jpg'}")
    return 0


def _paralel(sayfa: Path, ayar: dict, out: Path, fps: int, sure: float, is_: int) -> None:
    n = round(fps * sure)
    parca = -(-n // is_)
    with cf.ThreadPoolExecutor(is_) as ex:
        list(ex.map(lambda i: _kare_js(sayfa, ayar, out, ["all", str(fps), str(sure), str(i * parca), str(min(n, (i + 1) * parca))]),
                    range(is_)))


def cmd_uret(g: argparse.Namespace) -> int:
    veri, p, sayfa = hazirla(g.veri, g.preset)
    video = Path(g.video)
    sure = float(veri.get("sure") or sure_ol(video))
    fps = int(p.get("fps", 30))
    cikti = Path(g.cikti)
    cikti.parent.mkdir(parents=True, exist_ok=True)
    tmp = Path(g.gecici or tempfile.mkdtemp(prefix="bindirme_"))
    ov, mk = tmp / "ov", tmp / "maske"
    _paralel(sayfa, ayar_yap(veri, p), ov, fps, sure, g.is_)
    girdiler = ["-i", str(video), "-framerate", str(fps), "-i", str(ov / "%05d.png")]
    if p["motor"] == "cam":
        _paralel(sayfa, ayar_yap(veri, p, maske=True), mk, fps, sure, g.is_)
        girdiler += ["-framerate", str(fps), "-i", str(mk / "%05d.png")]
        s = p.get("cam", {}).get("bulaniklik", 28)
        fc = (f"[0:v]fps={fps},format=rgba,split[a][b];[b]gblur=sigma={s}[bl];[2:v]format=rgba,alphaextract[m];"
              f"[bl][m]alphamerge[g];[a][g]overlay=format=auto[v1];[v1][1:v]overlay=format=auto")
    else:
        fc = f"[0:v]fps={fps}[a];[a][1:v]overlay=format=auto"
    boyut = (p.get("cikti") or {}).get("boyut")
    fc += f",scale={boyut.replace('x', ':')}:flags=lanczos" if boyut else ""
    fc += ",format=yuv420p[v]"
    muzik = g.muzik or (p.get("ses") or {}).get("muzik")
    ses = ["-map", "0:a?", "-c:a", "copy"]
    if muzik and muzik != "yok":
        stimme, mix = tmp / "ses.wav", tmp / "mix.wav"
        _ffmpeg("-i", str(video), "-vn", "-c:a", "pcm_s16le", str(stimme))
        r = subprocess.run([sys.executable, str(ALTSTADT / "muzik.py"), "miks", str(stimme), muzik, str(mix),
                            "--unter", str((p.get("ses") or {}).get("unter_db", 16))], capture_output=True, text=True)
        if r.returncode:
            raise SystemExit(r.stderr[-1500:])
        girdiler += ["-i", str(mix)]
        ses = ["-map", f"{girdiler.count('-i') - 1}:a", "-c:a", "aac", "-b:a", "256k"]
    _ffmpeg(*girdiler, "-filter_complex", fc, "-map", "[v]", *ses, "-t", f"{sure}", "-c:v", "libx264", "-crf", str(g.crf),
            "-preset", "medium", "-movflags", "+faststart", str(cikti))
    if not g.gecici:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f"tamam -> {cikti} ({sure:.2f} s, preset {p['ad']})")
    return 0


def cmd_kaydet(g: argparse.Namespace) -> int:
    """Stil turu bitince seçilen görünümü preset yapar: temel preset + veri.json'daki "stil" bloğu."""
    veri = json.loads(Path(g.veri).read_text(encoding="utf-8")) if g.veri else {}
    temel = preset_yukle(g.temel or veri.get("preset") or "")
    stil = veri.get("stil") if isinstance(veri.get("stil"), dict) else {}
    yeni = {k: v for k, v in temel.items() if k in STIL_ALANLARI}
    for k in ("renk", "altyazi", "yazitipi", "yazi", "cam", "cikti", "ses"):
        if k in veri and k != "stil":
            stil.setdefault(k, veri[k])
    for k, v in stil.items():
        yeni[k] = {**yeni.get(k, {}), **v} if isinstance(v, dict) and isinstance(yeni.get(k), dict) else v
    yeni = {"ad": g.ad, "aciklama": g.aciklama, "musteri": g.musteri, "kaynak": str(Path(g.veri).resolve().parent) if g.veri else "",
            "temel": temel["ad"], "tarih": dt.date.today().isoformat(), **yeni, "model": "sonnet", "notlar": g.not_ or []}
    yol = PRESETLER / f"{g.ad}.json"
    if yol.exists() and not g.ustune:
        raise SystemExit(f"{yol.name} zaten var (--ustune ile değiştir)")
    yol.write_text(json.dumps(yeni, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"preset yazıldı: {yol} (PR ile repoya girer)")
    return 0


def cmd_karsilastir(g: argparse.Namespace) -> int:
    import numpy as np
    from PIL import Image
    eski, yeni = Path(g.eski), Path(g.yeni)
    satir, kotu = [], 0
    for e in sorted(eski.glob("*.png")):
        y = yeni / e.name
        if not y.exists():
            continue
        a = np.asarray(Image.open(e).convert("RGBA"), dtype=np.int16)
        b = np.asarray(Image.open(y).convert("RGBA"), dtype=np.int16)
        d = np.abs(a - b)
        ort, oran = float(d.mean()), float((d.max(axis=2) > 24).mean() * 100)
        kotu += oran > 0.5
        satir.append((e.name, ort, oran))
        print(f"{e.name:14} ortalama fark {ort:6.3f}  belirgin fark %{oran:5.2f}")
    if not satir:
        raise SystemExit("karşılaştırılacak ortak kare yok")
    print("SONUÇ:", "aynı görünüyor" if not kotu else f"{kotu} karede belirgin fark")
    return 1 if kotu else 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    alt = ap.add_subparsers(dest="komut", required=True)
    alt.add_parser("liste").set_defaults(f=cmd_liste)
    k = alt.add_parser("kare")
    k.add_argument("veri"); k.add_argument("--t", nargs="+", required=True); k.add_argument("--video"); k.add_argument("--cikti"); k.add_argument("--preset")
    k.set_defaults(f=cmd_kare)
    u = alt.add_parser("uret")
    u.add_argument("veri"); u.add_argument("--video", required=True); u.add_argument("--cikti", required=True); u.add_argument("--preset")
    u.add_argument("--is", dest="is_", type=int, default=6); u.add_argument("--muzik"); u.add_argument("--crf", type=int, default=18)
    u.add_argument("--gecici", help="kareleri bu klasörde tut (silinmez)")
    u.set_defaults(f=cmd_uret)
    s = alt.add_parser("kaydet")
    s.add_argument("ad"); s.add_argument("--veri"); s.add_argument("--temel"); s.add_argument("--aciklama", required=True)
    s.add_argument("--musteri", default=""); s.add_argument("--not", dest="not_", action="append"); s.add_argument("--ustune", action="store_true")
    s.set_defaults(f=cmd_kaydet)
    c = alt.add_parser("karsilastir")
    c.add_argument("eski"); c.add_argument("yeni")
    c.set_defaults(f=cmd_karsilastir)
    g = ap.parse_args(argv)
    return g.f(g)


if __name__ == "__main__":
    sys.exit(main())
