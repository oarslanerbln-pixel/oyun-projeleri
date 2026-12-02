// Lounge thumbnail (1080x1920), Atilla's cover style: Playfair white + gold italic.
// RULE (Atilla, repeated 2026-11-30 and 2026-12-02): text ALWAYS in the LOWER area, just above the free bottom 22 %
// (eyebrow ~57 %, gold line ends ~76 %). Never at the top or on the ceiling, never over his face:
// reframe with --oy so the person sits in the upper ~55 %. There is deliberately no "top" mode.
// node kapak.js <image> <out.jpg> --eyebrow "REISETIPP" --l1 "2 Fehler am" --l2 "Flughafen BER" --gold "die dich ..."
//        [--oy 0] (shift the image up in px at 1080 width) [--zoom 1] [--k 0.8] (darkening) [--y 1094] (eyebrow y, max 1100)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const A=process.argv.slice(2),[img,out]=A,o={};for(let i=2;i<A.length;i+=2)o[A[i].replace(/^--/,'')]=A[i+1];
const yE=Math.min(+(o.y||1094),1100),kk=+(o.k||0.8),oy=+(o.oy||0),zoom=+(o.zoom||1);
const F=process.env.KAPAK_FONT||'/mnt/project-files/mamas-kantine/arac/font',M=process.env.KAPAK_FONT2||'/mnt/project-files/malaysia2/arac';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const H=`<html><head><style>
@font-face{font-family:Play;font-weight:400 900;src:url("file://${F}/PlayfairDisplay[wght].ttf")}
@font-face{font-family:Corm;font-style:italic;font-weight:500;src:url(file://${M}/cormorant-garamond-latin-500-italic.woff2)}
@font-face{font-family:Corm;font-style:italic;font-weight:500;src:url(file://${M}/cormorant-garamond-latin-ext-500-italic.woff2);unicode-range:U+0100-024F}
@font-face{font-family:Int;font-weight:500;src:url(file://${M}/Inter-Medium.otf)}
body{margin:0}canvas{display:block}</style></head><body><canvas id=c width=1080 height=1920></canvas></body></html>`;
const hp=path.join(require('os').tmpdir(),'_kapak.html');fs.writeFileSync(hp,H);await p.goto('file://'+hp);
const data='data:image/'+(img.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(img).toString('base64');
await p.evaluate(async([data,yE,kk,oy,zoom,o])=>{await Promise.all(['600 40px Play','italic 500 40px Corm','500 40px Int'].map(f=>document.fonts.load(f,'Türkisch ş')));
 const im=new Image();im.src=data;await im.decode();const c=document.getElementById('c'),x=c.getContext('2d');
 let w=1080*zoom,h=im.height*w/im.width;if(h<1920+oy){h=1920+oy;w=im.width*h/im.height}x.fillStyle='#0e080a';x.fillRect(0,0,1080,1920);x.drawImage(im,(1080-w)/2,-oy,w,h);
 const g=x.getImageData(0,0,1080,1920),d=g.data,g0=yE-470;for(let y=0;y<1920;y++){const u=Math.min(1,Math.max(0,(y-g0)/620));if(u<=0)continue;const k=kk*u*u*(3-2*u);
  for(let X=0;X<1080;X++){const i=(y*1080+X)*4,n=(Math.random()-0.5)*3;d[i]=d[i]*(1-k)+14*k+n;d[i+1]=d[i+1]*(1-k)+8*k+n;d[i+2]=d[i+2]*(1-k)+10*k+n}}x.putImageData(g,0,0);
 const tr=(s,cx,y,font,sp,col)=>{if(!s)return;x.font=font;const ch=[...s],ws=ch.map(k=>x.measureText(k).width),w=ws.reduce((a,b)=>a+b,0)+sp*(ch.length-1);let p=cx-w/2;x.fillStyle=col;ch.forEach((k,i)=>{x.fillText(k,p,y);p+=ws[i]+sp})};
 x.shadowColor='rgba(0,0,0,0.5)';x.shadowBlur=18;
 tr(o.eyebrow,540,yE,'500 30px Int',10,'#D9BF8A');
 if(o.eyebrow){x.strokeStyle='#D9BF8A';x.lineWidth=2;x.beginPath();x.moveTo(460,yE+28);x.lineTo(620,yE+28);x.stroke()}
 tr(o.l1,540,yE+130,'600 104px Play',1,'#fff');tr(o.l2,540,yE+238,'600 104px Play',1,'#fff');
 tr(o.gold,540,yE+322,'italic 500 66px Corm',0.5,'#D9BF8A');
},[data,yE,kk,oy,zoom,o]);
await (await p.$('#c')).screenshot({path:out,type:'jpeg',quality:92});await b.close()})();
