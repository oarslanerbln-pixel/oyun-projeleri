// Bindirme kare çizici: tek araç, bütün sayfalar için (yeni şablon ve eski müşteri klasörlerindeki katman.html'ler).
//   node kare.js <sayfa.html> <ayar.json> <cikti_klasoru> <t1> [t2 ...]
//   node kare.js <sayfa.html> <ayar.json> <cikti_klasoru> all <fps> <sure> [bas_index son_index]
// ayar.json: {"veri":{...}, "preset":{...}, "sorgu":"?h=B", "maske":false}  (bindirme.py yazar; "-" = boş)
// Sayfa iki API'den birini sunar: window.draw(t) (kanvas #c) ya da window.render(t) (DOM, tam sayfa).
// DOM sayfasında aynı HTML'li ardışık kareler kopyalanır (hız). Çıktı şeffaf PNG, adlar 00000.png...
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const [sayfa,ayarY,out,...ts]=process.argv.slice(2);
 const A=ayarY&&ayarY!=='-'?JSON.parse(fs.readFileSync(ayarY,'utf8')):{};const P=A.preset||{},V=A.veri||{};
 const [w,h]=P.boyut||[1440,2560];
 const b=await chromium.launch({args:['--allow-file-access-from-files']});
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
 p.on('pageerror',e=>{console.error('HATA',e.message);process.exitCode=1});
 await p.addInitScript(([v,pr])=>{window.VERI=v;window.PRESET=pr},[V,P]);
 await p.goto('file://'+path.resolve(sayfa)+(A.sorgu||'')+(A.maske?((A.sorgu||'').includes('?')?'&':'?')+'mask=1':''));
 const yaz=P.fontlar||A.fontlar||['300 40px Int','400 40px Int','500 40px Int','italic 500 40px Corm','italic 600 40px Corm','600 40px Play','italic 400 40px Play','italic 500 40px Play','italic 600 40px Play'];
 await p.evaluate(async f=>{await Promise.all(f.map(s=>document.fonts.load(s,'ÄÖÜäöüßğşıİçÇ„“–'))); await document.fonts.ready},yaz);
 if(A.setData)await p.evaluate(d=>window.setData(d),A.setData);
 const kanvas=await p.evaluate(()=>typeof window.draw==='function');
 if(!kanvas){ // DOM sayfası: ilk çizimde görselleri ve yazı tiplerini ısıt
   await p.evaluate(()=>{for(const t of [0.5,5,10,20,30])window.render(t)});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300)}
 fs.mkdirSync(out,{recursive:true});
 let list=ts.map(t=>[t,t]);
 if(ts[0]==='all'){const f=+ts[1],d=+ts[2],s=+(ts[3]||0),e=+(ts[4]||Math.round(f*d));list=[];for(let i=s;i<e;i++)list.push([String(i/f),String(i).padStart(5,'0')])}
 const el=kanvas?await p.$('#c'):null;let son=null,sonF='';
 for(const [t,n] of list){const fn=path.join(out,n+'.png');
   if(kanvas){await p.evaluate(t=>window.draw(+t),t);await el.screenshot({path:fn,omitBackground:true});continue}
   const html=await p.evaluate(t=>{window.render(+t);return document.body.innerHTML},t);
   if(html===son){fs.copyFileSync(sonF,fn);continue}
   await p.screenshot({path:fn,omitBackground:true});son=html;sonF=fn}
 await b.close();})();
