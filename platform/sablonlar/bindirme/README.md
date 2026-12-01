# Bindirme: ortak yazı şablonu + müşteri preset'leri

Çekilmiş videonun (Atilla'nın, Ebru'nun, müşterinin) üstüne kanca, başlık, bilgi kartı, alıntı, kapanış ve kelime kelime altyazı.
Eskiden her müşteri klasöründe kendi `arac/katman.html + kare.js` kopyası vardı (16 kopya). Artık **tek araç + müşteri başına bir preset**.
Eski klasörler silinmedi; açık işler onlarla devam edebilir.

```bash
python3 bindirme.py liste                                     # preset'ler
python3 bindirme.py kare   is/veri.json --t 1 6 12 --video ham.mp4   # önizleme kareleri + kontakt.jpg (onaydan önce)
python3 bindirme.py uret   is/veri.json --video ham.mp4 --cikti teslim/ad.mp4 [--is 6]
python3 bindirme.py kaydet <yeni-ad> --veri is/veri.json --aciklama "..." --musteri "..."   # seçilen stil -> preset
python3 bindirme.py karsilastir eski_kareler/ yeni_kareler/   # piksel karşılaştırma
```

## Yeni sipariş (Sonnet yeter)
1. `presetler/` içinden müşterinin/serinin preset'ini seç. Eski müşteri klasörünü **okuma**; preset + brif yeter.
2. İş klasöründe `veri.json` yaz: `"preset"`, `"sahneler"`, `"altyazi"` (transkripsiyon: `platform/ortak/altyazi.py`). Örnekler `ornekler/`.
3. `kare` ile 3–4 önizleme karesi → Atilla onayı → `uret`. Ses dokunulmadan kopyalanır; preset müzik istiyorsa `altstadt/muzik.py` ile 16 dB altına girer.

## Yeni stil (Opus)
Stil turu bittiğinde son adım: seçilen renk/yazı tipi/düzen `veri.json` içinde `"stil": {...}` bloğuna yazılır ve
`bindirme.py kaydet <ad> --veri veri.json --temel <en yakın preset>` ile preset olur, PR ile repoya girer. Bir sonraki video Sonnet ile preset'ten üretilir.
Yeni bir görünüm gerçekten yeni bir sahne çizimi istiyorsa onu `lounge.html`/`cam.html`'e sahne tipi olarak ekle, müşteri klasörüne kopya açma.

## Motorlar
| Motor | Sayfa | Aile |
|---|---|---|
| `lounge` | `lounge.html` + `motor.js` (kanvas, `draw(t)`) | `yazi: "golge"` kutusuz kursiv + yumuşak koyulaştırma (Steak Döner); `yazi: "kart"` buzlu koyu kart + etiket (Brudis, Karma, Güllüoğlu, Mama's) |
| `cam` | `cam.html` (DOM, `render(t)`) | Ebru buzlu cam; `uret` ikinci geçişte maske çizer, ffmpeg cam alanında videoyu gerçekten bulanıklaştırır |
| `altstadt` | `../altstadt/katman.html` + `typo.js` | Deutsche Altstädte (zarif) ve Hoteltipps; veri biçimi `PF/altstadt/<şehir>/veri.json` |

Sahne tipleri: lounge `kanca, satir, alinti, baslik, liste, etiket, anzeige, kapanis`; cam `baslik, kart, vurgu, not, cta` (metinde `<em>` vurgu).
Altyazı: lounge `[{s,e,w:[[kelime,t]]}]` (kelime kelime) ya da `[[s,e,"metin"]]` (blok); cam `[{t0,t1,w:[{w,t0}]}]`.

## Preset'ler
| Preset | Kim | Not |
|---|---|---|
| `buzlu-cam` | Ebru Albarosa | renkleri her videoda o videodan al (`veri.renk`) |
| `steakdoener-serif` | Steak Döner Germering | kutu/altın/büyük harf yok |
| `gastro` | Brudis (gastro şablonu) | |
| `karma-anzeige` | Karma Medical, ücretli reel'ler | `ANZEIGE` hapı + piyano 16 dB kendiliğinden |
| `aurenza` | Aurenza (Ferhat) | **yaklaşık**: tam görünüm için `PF/aurenza/ferhat-33/arac`; önce `farbe.py` beyaz dengesi |
| `zarif` | Deutsche Altstädte | altstadt motoru |
| `hoteltipp` | Hoteltipps | altstadt motoru, `HOTELTIPPS · Nº` |

Henüz preset'e çevrilmeyenler (ilk yeni siparişte `kaydet` ile): Amex/BER ince mavi çip, Malezya/Muslim Friendly Cormorant + harita.

## Doğrulama (2026-12-01)
Eski klasör sayfası ile yeni şablon aynı zamanlarda çizildi, `karsilastir` ile ölçüldü: Steak Döner (10 kare), Karma (5 kare),
Selimiye buzlu cam (8 kare + maske), Hann. Münden (4 kare) **piksel piksel aynı** (fark 0,000). Selimiye tam video
`uret` ile yeniden üretildi: teslim edilen videoyla ortalama fark ~2/255 (yalnız kodlama), ses ham videoyla bit bit aynı.

Yazı tipleri `fontlar/` (OFL, woff2; .otf/.ttf LFS olduğu için woff2'ye çevrildi). Gerekenler: node + playwright, ffmpeg, pillow, numpy, soundfile (müzik).
