// Altstadt-Overlay-Frames (1440x2560 PNG, transparent).
//   node kare.js <veri.json> <ordner> <t1> [t2 ...]
//   node kare.js <veri.json> <ordner> all <fps> <dauer> [start_index end_index]
//   node kare.js <veri.json> kapak <hintergrund.jpg> <ausgabe.png>
// STIL=A|B|C überschreibt "stil" aus veri.json.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const [veri,out,...ts]=process.argv.slice(2);
 const V=JSON.parse(fs.readFileSync(veri,'utf8'));if(process.env.STIL)V.stil=process.env.STIL;
 const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1440,height:2560},deviceScaleFactor:1});
 p.on('pageerror',e=>{console.error('FEHLER',e.message);process.exitCode=1});
 await p.addInitScript(v=>{window.VERI=v},V);
 await p.goto('file://'+path.join(__dirname,'katman.html'));
 await p.evaluate(()=>Promise.all(["400 40px 'Instrument Serif'","italic 400 40px 'Instrument Serif'",'500 40px Inter','700 40px Inter',"700 40px 'Plus Jakarta Sans'","600 40px 'Barlow Condensed'","600 40px 'Playfair Display'",'300 40px Manrope','600 40px Manrope','900 40px Archivo',"italic 500 40px 'Cormorant Garamond'"].map(f=>document.fonts.load(f,'ÄÖÜäöüß„“–·→⌖'))));
 await p.evaluate(()=>window.hazir);const el=await p.$('#c');
 if(out==='kapak'){await p.evaluate(s=>window.ladeBild(s),'file://'+path.resolve(ts[0]));await p.evaluate(()=>kapak());await el.screenshot({path:ts[1]});await b.close();return}
 fs.mkdirSync(out,{recursive:true});
 let list=ts.map(t=>[t,t]);if(ts[0]==='all'){const f=+ts[1],d=+ts[2],s=+(ts[3]||0),e=+(ts[4]||Math.round(f*d));list=[];for(let i=s;i<e;i++)list.push([String(i/f),String(i).padStart(5,'0')]);}
 for(const [t,n] of list){await p.evaluate(t=>draw(+t),t);await el.screenshot({path:path.join(out,n+'.png'),omitBackground:true});}
 await b.close();})();
