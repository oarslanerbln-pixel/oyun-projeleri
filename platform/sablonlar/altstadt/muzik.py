"""Deutsche Altstädte: Serienmusik, komplett im Code erzeugt (keine Bibliothek, keine Lizenzfrage).

    python3 muzik.py ornek <klavier|streicher> <sekunden> <aus.wav>
    python3 muzik.py miks <stimme.wav> <klavier|streicher> <aus.wav> [--unter 16] [--pause 5]

Zwei Themen auf derselben Harmonie (F-Dur, F – Am – Dm – B, 72 bpm), damit jede Folge gleich klingt:
  klavier    ruhiges Klavier: Bass auf Takt 1, gebrochene Akkorde, sparsame Melodie
  streicher  weiche Streicherfläche + leise Celesta-Töne
  mysterium  dramatisch-geheimnisvoll für Krimi-Geschichten (d-Moll, Dm – B – Gm – A, 80 bpm): tiefe Streicher,
             pochendes Klavier-Ostinato, sparsame hohe Glocke; `--akzente 0,14.2` setzt tiefe Schläge
             (mit kurzem Anstieg davor) auf Wendepunkte der Geschichte
  mehter     osmanischer Marsch für osmanische Altstädte (D-Hicaz, 92 bpm, eigene Komposition): Davul düm-tek,
             Kös-Schläge, Zil-Becken, nasale Zurna-Melodie, Boru-Bordun; Auftakt mit großem Schlag und Zurna-Ruf,
             `--akzente` setzt Kös-Schläge auf Wendepunkte

`miks` legt die Musik unter die Originalstimme: Die Stimme bleibt Sample für Sample unverändert (kein EQ,
kein Kompressor, keine Lautstärkeänderung). Die Musik sitzt beim Sprechen `--unter` dB (Standard 16) unter
dem Sprechpegel, in Sprechpausen hebt sie sich um `--pause` dB, mit Vorlauf, damit sie vor dem ersten Wort
schon unten ist. Würde die Summe übersteuern, wird nur die Musik leiser.
Benötigt: numpy, soundfile.
"""

from __future__ import annotations

import argparse
import sys

import numpy as np
import soundfile as sf

SR = 48000
BPM = 72
TAKT = 4 * 60 / BPM
# F-Dur: F – Am – Dm – B (MIDI-Noten: Bass, Akkordtöne)
AKKORDE = [(41, [65, 69, 72]), (45, [64, 69, 72]), (38, [62, 65, 69]), (46, [62, 65, 70])]
MELODIE = [(0, 77, 2), (2, 76, 2), (4, 74, 3), (8, 72, 2), (10, 74, 1), (11, 72, 1), (12, 70, 4)]  # (Viertel, Note, Dauer)


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def klavierton(m: int, dauer: float, vel: float) -> np.ndarray:
    n = int(SR * (dauer + 1.8))
    t = np.arange(n) / SR
    f = hz(m)
    y = np.zeros(n)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 9000:
            break
        y += (1 / k ** 1.4) * np.exp(-t * (0.7 + 0.45 * k + f / 900)) * np.sin(2 * np.pi * fk * t + k)
    y *= np.minimum(1, t / 0.006)
    ende = int(SR * dauer)
    y[ende:] *= np.exp(-np.arange(n - ende) / SR / 0.35)
    return y * vel


def streicherton(m: int, dauer: float, vel: float, rng: np.random.Generator) -> np.ndarray:
    n = int(SR * (dauer + 1.6))
    t = np.arange(n) / SR
    y = np.zeros(n)
    for v in range(4):
        f = hz(m) * (1 + (v - 1.5) * 0.0025)
        vib = 0.0025 * np.sin(2 * np.pi * (4.6 + v * 0.3) * t + rng.uniform(0, 6))
        ph = 2 * np.pi * np.cumsum(f * (1 + vib)) / SR
        for k in range(1, 10):
            if f * k > 7000:
                break
            y += (1 / k ** 1.8) * np.sin(k * ph + rng.uniform(0, 6))
    hull = np.minimum(1, t / 1.1) * np.where(t < dauer, 1, np.exp(-(t - dauer) / 0.6))
    return y * hull * vel / 4


def _hall(x: np.ndarray, laenge: float = 2.4, nass: float = 0.22, tohum: int = 3) -> np.ndarray:
    rng = np.random.default_rng(tohum)
    n = int(SR * laenge)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (laenge / 6.5))
    ir = np.convolve(ir, np.ones(24) / 24, "same")  # dunkler Hall, kein Zischen
    ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n
    nfft = 1 << (L - 1).bit_length()
    nass_sig = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(x)]
    return (1 - nass) * x + nass * nass_sig


def _lege(ziel: np.ndarray, sig: np.ndarray, t: float, pan: float = 0.0) -> None:
    i = int(t * SR)
    if i >= len(ziel):
        return
    s = sig[: len(ziel) - i]
    ziel[i:i + len(s), 0] += s * (1 - pan) ** 0.5
    ziel[i:i + len(s), 1] += s * (1 + pan) ** 0.5


M_BPM = 80
M_AKKORDE = [(38, [50, 53, 57]), (34, [50, 53, 58]), (31, [50, 55, 58]), (33, [49, 52, 57])]  # Dm – B – Gm – A
M_MOTIV = [(0, 74, 1.5), (1.5, 77, .5), (2, 76, 2), (8, 74, 1.5), (9.5, 70, .5), (10, 69, 3)]


def schlag(dauer: float = 2.2) -> np.ndarray:
    """Tiefer Kino-Schlag: Sinus 62→33 Hz + dumpfes Rauschen, ohne Klick."""
    n = int(SR * dauer)
    t = np.arange(n) / SR
    f = 33 + 29 * np.exp(-t * 9)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    rng = np.random.default_rng(5)
    r = np.convolve(rng.standard_normal(n), np.ones(60) / 60, "same") * np.exp(-t * 7) * 0.6
    y = (y + r) * np.minimum(1, t / 0.004)
    return y / np.max(np.abs(y))


def anstieg(dauer: float = 1.0) -> np.ndarray:
    """Weiches Rausch-Crescendo vor einem Schlag."""
    n = int(SR * dauer)
    rng = np.random.default_rng(9)
    r = np.convolve(rng.standard_normal(n), np.ones(30) / 30, "same")
    return r / np.max(np.abs(r)) * np.linspace(0, 1, n) ** 3


def thema_mysterium(sekunden: float, akzente: list[float] | None = None, tohum: int = 11) -> np.ndarray:
    rng = np.random.default_rng(tohum)
    n = int(SR * (sekunden + 2.5))
    m = np.zeros((n, 2))
    v = 60 / M_BPM
    takt = 4 * v
    for b in range(int(np.ceil(sekunden / takt)) + 1):
        t0 = b * takt
        bass, akk = M_AKKORDE[b % 4]
        _lege(m, streicherton(bass, takt, .6, rng), t0, -.2)
        _lege(m, streicherton(bass - 12, takt, .35, rng), t0, 0)
        for j, note in enumerate(akk):
            _lege(m, streicherton(note, takt, .22, rng), t0 + .03 * j, (j - 1) * .5)
        for i in range(8):  # pochendes Achtel-Ostinato, leise, Betonung auf 1 und 3
            _lege(m, klavierton(bass + 12, v * .45, .16 if i % 4 == 0 else .08), t0 + i * v / 2, -.1)
        if b % 4 in (1, 3):
            for q, note, d in M_MOTIV:
                if q // 4 == b % 2:
                    _lege(m, klavierton(note, d * v, .13), t0 + (q % 4) * v, .35)
    for a in akzente or []:
        _lege(m, schlag() * .9, a, 0)
        if a > 1.2:
            _lege(m, anstieg(1.0) * .25, a - 1.0, .2)
            _lege(m, anstieg(1.0) * .25, a - 1.0, -.2)
    for k in range(2):
        m[:, k] = _hall(m[:, k], laenge=3.2, nass=.32, tohum=3 + k)
    m = m[: int(SR * sekunden)]
    ein, aus = int(SR * .4), int(SR * 2.0)
    m[:ein] *= np.linspace(0, 1, ein)[:, None]
    m[-aus:] *= np.linspace(1, 0, aus)[:, None] ** 1.5
    return m / (np.max(np.abs(m)) + 1e-9) * 0.5


H_BPM = 92
# D-Hicaz: D Es Fis G A B C D (MIDI 62 ...). Eigene Melodie, (Viertel, Note, Dauer)
H_RUF = [(0, 69, 2.5), (2.5, 70, .5), (3, 69, .5), (3.5, 66, .5), (4, 69, 4)]
H_A = [(0, 69, 1), (1, 69, .5), (1.5, 70, .5), (2, 69, 1), (3, 67, 1), (4, 66, .5), (4.5, 67, .5), (5, 69, 1), (6, 69, 2)]
H_B = [(0, 74, 1), (1, 72, .5), (1.5, 74, .5), (2, 70, 1), (3, 69, 1), (4, 70, .5), (4.5, 69, .5), (5, 66, .5), (5.5, 63, .5), (6, 62, 2)]


def zurna(m: int, dauer: float, vel: float) -> np.ndarray:
    """Nasales Doppelrohrblatt: additive Obertöne mit Formant um 1,4 kHz, Vibrato, kurzer Anblas-Gleiter."""
    n = int(SR * dauer)
    t = np.arange(n) / SR
    f0 = hz(m) * (1 + .012 * np.exp(-t * 25)) * (1 + .006 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t / .25))
    ph = 2 * np.pi * np.cumsum(f0) / SR
    y = np.zeros(n)
    for k in range(1, 16):
        fk = hz(m) * k
        if fk > 9000:
            break
        y += np.sin(k * ph) * (1 / k ** .6) * (1 + 2.2 * np.exp(-((fk - 1400) / 700) ** 2))
    env = np.minimum(1, t / .03) * np.minimum(1, (dauer - t) / .06).clip(0, 1)
    return y / 8 * env * vel


def boru(m: int, dauer: float, vel: float) -> np.ndarray:
    """Weiche Blechbläser-Fläche (Bordun), schwillt an."""
    n = int(SR * dauer)
    t = np.arange(n) / SR
    ph = 2 * np.pi * hz(m) * t
    y = sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 9))
    env = np.minimum(1, t / .5) * np.minimum(1, (dauer - t) / .4).clip(0, 1)
    return y / 3 * env * vel


def davul(stark: bool) -> np.ndarray:
    """Düm (tief, 0,5 s) oder Tek (kurzer Rand-Schlag, gefiltertes Rauschen)."""
    n = int(SR * (.6 if stark else .15))
    t = np.arange(n) / SR
    rng = np.random.default_rng(13 if stark else 17)
    if stark:
        f = 48 + 40 * np.exp(-t * 30)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)
        y += np.convolve(rng.standard_normal(n), np.ones(40) / 40, "same") * np.exp(-t * 40) * .5
    else:
        r = rng.standard_normal(n)
        r = np.convolve(r, np.ones(6) / 6, "same") - np.convolve(r, np.ones(60) / 60, "same")
        y = (r * 2 + np.sin(2 * np.pi * 210 * t)) * np.exp(-t * 35)
    y *= np.minimum(1, t / .002)
    return y / np.max(np.abs(y))


def zil(dauer: float = 2.0) -> np.ndarray:
    """Becken aus unharmonischen Teiltönen (kein rohes Rauschen), langer Ausklang."""
    n = int(SR * dauer)
    t = np.arange(n) / SR
    rng = np.random.default_rng(21)
    y = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6.3)) * np.exp(-t * rng.uniform(1.5, 4)) for f in rng.uniform(3200, 9500, 40))
    y *= np.minimum(1, t / .003)
    return y / np.max(np.abs(y))


def thema_mehter(sekunden: float, akzente: list[float] | None = None, tohum: int = 5) -> np.ndarray:
    rng = np.random.default_rng(tohum)
    n = int(SR * (sekunden + 2.5))
    m = np.zeros((n, 2))
    v = 60 / H_BPM
    takt = 4 * v
    # Auftakt: großer Kös-Schlag + Becken, Bordun D/A, Zurna-Ruf (2 Takte), dann Marsch
    _lege(m, schlag(3.0) * 1.0, 0.0, 0)
    _lege(m, zil(2.5) * .25, 0.0, .3)
    for note in (38, 45, 50, 57):
        _lege(m, boru(note, 2 * takt + .3, .28), 0.0, (note % 3 - 1) * .3)
        _lege(m, streicherton(note, 2 * takt + .3, .3, rng), 0.0, 0)
    for q, note, d in H_RUF:
        _lege(m, zurna(note, d * v * .97, .5), .25 + q * v, .15)
    start = 2 * takt
    for b in range(int(np.ceil((sekunden - start) / takt)) + 1):
        t0 = start + b * takt
        for q, stark in ((0, True), (1.5, False), (2, True), (3, False), (3.5, False)):  # düm . tek düm tek tek
            _lege(m, davul(stark) * (.9 if stark else .35), t0 + q * v, -.05 if stark else .25)
        if b % 2 == 0:
            _lege(m, zil(1.6) * .12, t0, .35)
        for note in (38, 45):
            _lege(m, boru(note, takt + .05, .14), t0, -.3)
            _lege(m, streicherton(note + 12, takt, .14, rng), t0, .3)
        phrase = H_A if (b // 2) % 2 == 0 else H_B
        for q, note, d in phrase:
            if q // 4 == b % 2:
                _lege(m, zurna(note, d * v * .95, .32), t0 + (q % 4) * v, .15)
                _lege(m, zurna(note - 12, d * v * .95, .12), t0 + (q % 4) * v, -.15)
    for a in akzente or []:
        if a > .5:
            _lege(m, schlag(2.4) * .8, a, 0)
            _lege(m, zil(1.8) * .15, a, -.3)
    for k in range(2):
        m[:, k] = _hall(m[:, k], laenge=2.6, nass=.24, tohum=3 + k)
    m = m[: int(SR * sekunden)]
    ein, aus = int(SR * .02), int(SR * 2.0)
    m[:ein] *= np.linspace(0, 1, ein)[:, None]
    m[-aus:] *= np.linspace(1, 0, aus)[:, None] ** 1.5
    return m / (np.max(np.abs(m)) + 1e-9) * 0.5


def thema(name: str, sekunden: float, tohum: int = 7, akzente: list[float] | None = None) -> np.ndarray:
    if name == "mysterium":
        return thema_mysterium(sekunden, akzente)
    if name == "mehter":
        return thema_mehter(sekunden, akzente)
    rng = np.random.default_rng(tohum)
    n = int(SR * (sekunden + 2.5))
    m = np.zeros((n, 2))
    viertel = 60 / BPM
    takte = int(np.ceil(sekunden / TAKT)) + 1
    for b in range(takte):
        t0 = b * TAKT
        bass, akk = AKKORDE[b % 4]
        if name == "klavier":
            _lege(m, klavierton(bass, TAKT * .9, .55), t0, -.2)
            _lege(m, klavierton(bass + 12, TAKT * .9, .25), t0 + viertel * 2, -.15)
            folge = [akk[0], akk[1], akk[2], akk[1]]
            for i, note in enumerate(folge):
                _lege(m, klavierton(note, viertel * 1.6, .22 + .04 * rng.random()), t0 + i * viertel + rng.uniform(0, .015), .2)
        else:
            _lege(m, streicherton(bass, TAKT, .55, rng), t0, -.25)
            for j, note in enumerate(akk):
                _lege(m, streicherton(note, TAKT, .30, rng), t0 + .02 * j, (j - 1) * .45)
            if b % 2 == 1:
                _lege(m, klavierton(akk[2] + 12, viertel * 2, .12), t0 + viertel * 1.5, .35)
        if b >= 4 and (b // 4) % 2 == 1:  # Melodie jede zweite Phrase, damit es nicht ermüdet
            for q, note, d in MELODIE:
                if q // 4 == b % 4:
                    if name == "klavier":
                        _lege(m, klavierton(note, d * viertel, .30), t0 + (q % 4) * viertel, .1)
                    else:
                        _lege(m, streicherton(note, d * viertel, .16, rng), t0 + (q % 4) * viertel, .1)
    for k in range(2):
        m[:, k] = _hall(m[:, k], nass=.26 if name == "klavier" else .3, tohum=3 + k)
    m = m[: int(SR * sekunden)]
    ein, aus = int(SR * 1.2), int(SR * 2.0)
    m[:ein] *= np.linspace(0, 1, ein)[:, None]
    m[-aus:] *= np.linspace(1, 0, aus)[:, None] ** 1.5
    return m / (np.max(np.abs(m)) + 1e-9) * 0.5


def _db(x: float) -> float:
    return 20 * np.log10(x + 1e-12)


def sprech_huelle(st: np.ndarray, sr: int, esik_db: float = -40.0) -> np.ndarray:
    """0..1 pro Sample: 1 = es wird gesprochen (mit Vorlauf 0,12 s, Halten 0,35 s, weichen Flanken)."""
    mono = st.mean(axis=1) if st.ndim > 1 else st
    h = int(sr * 0.02)
    rms = np.sqrt(np.convolve(mono ** 2, np.ones(h) / h, "same"))
    an = (20 * np.log10(rms + 1e-9) > esik_db).astype(float)
    halt, vor = int(sr * .35), int(sr * .12)
    k = np.convolve(an, np.ones(halt + vor), "full")[vor: vor + len(an)] > 0
    g = k.astype(float)
    w = int(sr * .18)
    return np.clip(np.convolve(g, np.ones(w) / w, "same"), 0, 1)


def miks(stimme_wav: str, name: str, aus: str, unter: float = 16.0, pause: float = 5.0, akzente: list[float] | None = None,
         stille: list[tuple[float, float]] | None = None) -> dict:
    st, sr = sf.read(stimme_wav, dtype="float64", always_2d=True)
    if st.shape[1] == 1:
        st = np.repeat(st, 2, axis=1)
    global SR
    SR = sr
    mu = thema(name, len(st) / sr + 0.01, akzente=akzente)[: len(st)]
    huelle = sprech_huelle(st, sr)
    sprech = huelle > .5
    v_rms = np.sqrt(np.mean(st[sprech] ** 2))
    m_rms = np.sqrt(np.mean(mu ** 2))
    ziel = v_rms * 10 ** (-unter / 20)
    gain = ziel / m_rms * (huelle + (1 - huelle) * 10 ** (pause / 20))
    for a0, a1 in stille or []:  # Musik weg, wo im Rohvideo selbst gesungen/Musik eingespielt wird
        tt = np.arange(len(gain)) / sr
        gain *= np.clip(np.maximum(a0 - tt, tt - a1) / 0.4, 0, 1)
    mu = mu * gain[:, None]
    summe = st + mu
    spitze = np.max(np.abs(summe))
    if spitze > 0.95:  # nur die Musik zurücknehmen, nie die Stimme
        f = max(0.0, (0.95 - np.max(np.abs(st))) / (np.max(np.abs(mu)) + 1e-9))
        mu *= min(1.0, f)
        summe = st + mu
    sf.write(aus, summe, sr, subtype="PCM_24")
    return {"stimme_rms_db": round(_db(v_rms), 1), "musik_unter_stimme_db": round(_db(v_rms) - _db(np.sqrt(np.mean(mu[sprech] ** 2))), 1),
            "spitze_db": round(_db(np.max(np.abs(summe))), 2), "stimme_unveraendert": bool(np.allclose(summe - mu, st))}


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    alt = ap.add_subparsers(dest="cmd", required=True)
    a = alt.add_parser("ornek"); a.add_argument("thema"); a.add_argument("sekunden", type=float); a.add_argument("aus")
    a = alt.add_parser("miks"); a.add_argument("stimme"); a.add_argument("thema"); a.add_argument("aus")
    a.add_argument("--unter", type=float, default=16.0); a.add_argument("--pause", type=float, default=5.0)
    a.add_argument("--akzente", default="", help="Zeitpunkte für tiefe Schläge, z. B. 0,14.2 (mysterium, mehter)")
    a.add_argument("--stille", default="", help="Bereiche ohne Musik, z. B. 17.6-19.9,30-31 (weiche Blenden 0,4 s)")
    g = ap.parse_args(argv)
    if g.cmd == "ornek":
        sf.write(g.aus, thema(g.thema, g.sekunden), SR, subtype="PCM_24")
    else:
        print(miks(g.stimme, g.thema, g.aus, g.unter, g.pause, [float(v) for v in g.akzente.split(',') if v],
                   [tuple(map(float, b.split('-'))) for b in g.stille.split(',') if b]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
