// Altstadt: Typografie-Richtungen (veri.json "typo": kino | editorial | zarif). Ohne Kästen hinter Text.
// Überschreibt untertitel/jahr/karteTitel aus katman.html; Karte und Szenen-Animationen bleiben.
(function(){
const T=V.typo;if(!T)return;
const MAN=(w,s)=>`${w} ${s}px Manrope`, ARC=(w,s)=>`${w} ${s}px Archivo`, COR=s=>`italic 500 ${s}px 'Cormorant Garamond'`;
// weicher, lesbarer Text ohne Kasten: enger + weiter Schatten
function weich(fn,st=1){x.save();x.shadowColor=`rgba(0,0,0,${.55*st})`;x.shadowBlur=6;x.shadowOffsetY=1;fn();x.shadowColor=`rgba(0,0,0,${.5*st})`;x.shadowBlur=34;x.shadowOffsetY=6;fn();x.restore()}
// geditherter Verlauf (kein Banding): oben/unten abdunkeln
let GR=null;function grade(oben,unten){if(GR)return x.drawImage(GR,0,0);const img=new ImageData(W,H);let s=7;const r=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
 for(let y=0;y<H;y++){const u=y/H;let a=0;if(u<.28)a=oben*Math.pow(1-u/.28,2);if(u>.5){const v=(u-.5)/.5;a=unten*v*v*(3-2*v)}a*=255;
  for(let i=0;i<W;i++)img.data[(y*W+i)*4+3]=Math.max(0,Math.min(255,Math.round(a+r()*2-1)))}
 GR=document.createElement('canvas');GR.width=W;GR.height=H;GR.getContext('2d').putImageData(img,0,0);x.drawImage(GR,0,0)}
const seg=t=>(V.altyazi||[]).find(s=>t>=s[0]-.05&&t<s[1]+.1);
const KEY=w=>VURGU.has(rein(w));
// Linie zeichnet sich aus der Mitte
function haar(cx,y,w,p,f='rgba(255,255,255,.85)',h=2){const l=w*eio(p);x.fillStyle=f;x.fillRect(cx-l/2,y,l,h)}

// weicher dunkler Hof hinter der Karte (geditherte Ellipse, kein Kasten)
let HOF=null;function hof(t){const k=V.karte;if(!k)return;const a=fenster(t,k.t0,k.t1,.45,.45);if(a<=0)return;
 if(!HOF){const rw=760,rh=820,img=new ImageData(rw*2,rh*2);let s=3;const r=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
  for(let y=0;y<rh*2;y++)for(let i=0;i<rw*2;i++){const d=Math.hypot((i-rw)/rw,(y-rh)/rh);const v=cl(1-d);img.data[(y*rw*2+i)*4+3]=Math.max(0,Math.min(255,Math.round(255*.62*v*v*(3-2*v)+r()*2-1)))}
  HOF=document.createElement('canvas');HOF.width=rw*2;HOF.height=rh*2;HOF.getContext('2d').putImageData(img,0,0)}
 x.save();x.globalAlpha=a;x.drawImage(HOF,W/2-HOF.width/2,SAFE_T+120+440-HOF.height/2);x.restore()}
const altZeichne=zeichne;
zeichne=function(t){x.clearRect(0,0,W,H);if(T==='kino')grade(.42,.62);if(T==='zarif')grade(.25,.45);if(T==='editorial')grade(.15,.35);hof(t);
 const c=x.clearRect;x.clearRect=()=>{};altZeichne(t);x.clearRect=c;
 if(T==='kino'&&V.serie!==false)kinoBug(t)};

// ================= 1 KINO-DOKU =================
if(T==='kino'){
 // Serien-"Bug" oben, sehr dezent (wie Senderlogo)
 window.kinoBug=function(t){const a=cl((t-.3)/1)*.8;x.save();x.globalAlpha=a;x.textAlign='center';x.font=MAN(500,26);ls(14);x.fillStyle=WEISS;
  x.fillText(`${REIHE}  ·  ${String(V.teil||1).padStart(2,'0')}`,W/2+7,SAFE_T+40);x.restore();ls(0)};
 untertitel=function(t){const s=seg(t);if(!s)return;const al=cl((t-s[0]+.05)/.25)*cl((s[1]+.1-t)/.2);if(al<=0)return;
  const fs=58,lh=fs*1.32;x.font=MAN(600,fs);ls(.2);const L=zeilen(s[2],W-2*MX-140);const y0=SAFE_B-40-(L.length-1)*lh;
  x.save();x.globalAlpha=al;x.textAlign='center';x.fillStyle='rgba(255,255,255,.96)';weich(()=>L.forEach((z,i)=>x.fillText(z,W/2,y0+i*lh)),.9);x.restore();ls(0)};
 jahr=function(o,t){const a=fenster(t,o.t0,o.t1,.6,.5);if(a<=0)return;const z=t-o.t0,p=eo(z/1.6);const y=SAFE_T+520;
  x.save();x.globalAlpha=a;x.textAlign='center';x.translate(W/2,y);const sc=1.06-.06*eo(z/(o.t1-o.t0));x.scale(sc,sc);
  x.filter=`blur(${(1-p)*22}px)`;x.font=MAN(200,300);ls(60*(1-.25*p)+30);x.fillStyle=WEISS;weich(()=>x.fillText(o.metin,30,0),.7);x.filter='none';x.restore();
  x.save();x.globalAlpha=a;x.textAlign='center';haar(W/2,y+70,560,(z-.6)/1.2,'rgba(255,255,255,.7)',2);
  x.globalAlpha=a*cl((z-1.1)/.8);x.font=MAN(500,34);ls(12);x.fillStyle=WEISS;weich(()=>x.fillText(o.alt.toUpperCase().replace('. ','  ·  '),W/2+6,y+160),.8);x.restore();ls(0)};
 karteTitel=function(a,z,PY,PH){const y=PY+PH+190,p=eo((z-.5)/1.4);x.save();x.globalAlpha=a*cl((z-.5)/.9);x.textAlign='center';
  x.filter=`blur(${(1-p)*18}px)`;x.font=MAN(400,150);ls(54+20*(1-p));x.fillStyle=WEISS;weich(()=>x.fillText((V.stadt||'').toUpperCase(),W/2+27,y),.8);x.filter='none';
  haar(W/2,y+60,380,(z-1)/1);x.globalAlpha=a*cl((z-1.3)/.6);x.font=MAN(500,34);ls(12);weich(()=>x.fillText(V.karte.unter.toUpperCase(),W/2+6,y+140),.8);x.restore();ls(0)};
}

// ================= 2 EDITORIAL-REEL =================
if(T==='editorial'){
 const brocken=(s)=>{const ws=s[2].split(' '),zt=wortZeiten(s[0],s[1],ws);const B=[];let cur=[];ws.forEach((w,i)=>{const len=cur.map(c=>c[0]).join(' ').length;
  if(cur.length&&(cur.length>=3||len+w.length>15||KEY(cur[cur.length-1][0])&&cur.length>1))(B.push(cur),cur=[]);cur.push([w,zt[i]])});if(cur.length)B.push(cur);return B};
 const pop=q=>q<=0?0:q<1?1+.12*Math.sin(Math.PI*eo(q))+(eo(q)-1)*.4:1;
 function wortzeile(ws,t,cy,fs,maxw){x.font=ARC(900,fs);ls(-fs*.02);let tw=ws.reduce((a,[w])=>a+br(w),0)+br(' ')*(ws.length-1);
  if(tw>maxw){fs*=maxw/tw;x.font=ARC(900,fs);ls(-fs*.02);tw=ws.reduce((a,[w])=>a+br(w),0)+br(' ')*(ws.length-1)}
  let X=W/2-tw/2;ws.forEach(([w,t0])=>{const q=cl((t-t0)/.22),s=pop(q),bw=br(w);if(q>0){x.save();x.translate(X+bw/2,cy);x.scale(s,s);x.globalAlpha*=cl(q*3);
   const k=KEY(w);if(k){const u=eio((t-t0-.12)/.3);x.fillStyle=OCKER;weich(()=>x.fillRect(-bw/2,fs*.16,bw*u,fs*.11),.5)}
   x.fillStyle=WEISS;x.textAlign='center';weich(()=>x.fillText(w,0,0),.9);x.restore()}X+=bw+br(' ')})}
 untertitel=function(t){const s=seg(t);if(!s)return;const B=brocken(s);let b=B[0];for(const c of B)if(t>=c[0][1]-.02)b=c;
  const end=B.indexOf(b)===B.length-1?s[1]+.1:B[B.indexOf(b)+1][0][1];const al=cl((end-t)/.06+.0001);
  x.save();x.globalAlpha=Math.min(1,al);wortzeile(b.map(([w,t0])=>[w.toUpperCase(),t0]),t,SAFE_B-150,104,W-2*MX-40);x.restore();ls(0)};
 jahr=function(o,t){const a=fenster(t,o.t0,o.t1,.05,.3);if(a<=0)return;const z=t-o.t0;const y=SAFE_T+560;
  x.save();x.globalAlpha=a;x.textAlign='center';const q=cl(z/.35),s=1.5-.5*eo(q);x.translate(W/2,y);x.scale(s,s);x.globalAlpha*=cl(q*2.5);
  x.font=ARC(900,400);x.fontStretch='expanded';ls(-12);x.fillStyle=WEISS;weich(()=>x.fillText(o.metin,0,0),.9);x.fontStretch='normal';x.restore();
  const [s1,...s2]=o.alt.toUpperCase().split('. ');const h1=(s1+'.').split(' '),h2=s2.join('. ').split(' ');
  x.save();x.globalAlpha=a;x.fillStyle=OCKER;x.fillRect(W/2-230*eio((z-.25)/.35),y+70,460*eio((z-.25)/.35),14);
  wortzeile(h1.map((w,i)=>[w,o.t0+.45+i*.12]),t,y+220,78,W-2*MX);wortzeile(h2.map((w,i)=>[w,o.t0+.85+i*.12]),t,y+315,78,W-2*MX);x.restore();ls(0)};
 karteTitel=function(a,z,PY,PH){const y=PY+PH+225,st=(V.stadt||'').toUpperCase();x.save();x.globalAlpha=a;let fz=230;x.font=ARC(900,fz);x.fontStretch='semi-expanded';ls(-4);x.textAlign='left';
  while(br(st)>W-2*MX-40&&fz>120){fz-=6;x.font=ARC(900,fz)}const tw=br(st);let X=W/2-tw/2;[...st].forEach((ch,i)=>{const q=cl((z-.45-i*.05)/.3),bw=br(ch);if(q>0){x.save();x.beginPath();x.rect(X-10,y-240,bw+20,270);x.clip();
   x.fillStyle=WEISS;weich(()=>x.fillText(ch,X,y+(1-eo(q))*230),.9);x.restore()}X+=bw-4});x.fontStretch='normal';
  const q=eo((z-1.1)/.35);x.globalAlpha=a*cl((z-1.1)/.2);x.font=ARC(800,44);ls(6);const tag=V.karte.unter.toUpperCase();const w2=br(tag);
  x.fillStyle=OCKER;x.fillRect(W/2-w2/2-24,y+58,(w2+48)*q,8);x.fillStyle=WEISS;x.textAlign='center';weich(()=>x.fillText(tag,W/2+3,y+130),.9);x.restore();ls(0)};
}

// ================= 3 ZARIF: Serif-Kursive + Sans, Masken-Reveals =================
if(T==='zarif'){
 // Wort-Mix: Schlüsselwörter in Cormorant-Kursiv (Ocker), Rest Manrope
 const wf=(w,fs)=>KEY(w)?COR(fs*1.32):MAN(600,fs);
 const wbr=(w,fs)=>{x.font=wf(w,fs);return br(w)};
 function zeilenMix(ws,fs,maxw){const L=[];let z=[],zw=0;const sp=fs*.3;ws.forEach(w=>{const b=wbr(w,fs);if(z.length&&zw+sp+b>maxw){L.push(z);z=[];zw=0}zw+=(z.length?sp:0)+b;z.push(w)});if(z.length)L.push(z);return L}
 untertitel=function(t){const on=(V.altyazi||[]).reduce((m,q)=>Math.max(m,cl((t-q[0]+.4)/.4)*cl((q[1]+.5-t)/.4)),0);if(on>0&&!(V.ende&&t>=V.ende.t0+.3))hofText(W/2,SAFE_B-100,820,250,.6*on);
  const s=seg(t);if(!s)return;const out=cl((s[1]+.1-t)/.22);if(out<=0)return;
  const fs=60,lh=fs*1.5,ws=s[2].split(' '),L=zeilenMix(ws,fs,W-2*MX-100);const y0=SAFE_B-50-(L.length-1)*lh;
  x.save();x.globalAlpha=out;x.textAlign='left';let k=0;
  L.forEach((z,i)=>{const p=eo((t-s[0]-i*.22)/.55);const sp=fs*.3;const tw=z.reduce((a,w)=>a+wbr(w,fs),0)+sp*(z.length-1);let X=W/2-tw/2;const y=y0+i*lh;
   x.save();x.beginPath();x.rect(0,y-fs*1.25,W,fs*1.6);x.clip();
   z.forEach(w=>{x.font=wf(w,fs);x.fillStyle=KEY(w)?OCKER:WEISS;const Y=y+(1-p)*fs*1.3;weich(()=>x.fillText(w,X,Y),.85);X+=br(w)+sp;k++});x.restore()});
  x.restore()};
 const zeileMaske=(txt,font,X,Y,h,p,farbe=WEISS,al='center')=>{x.save();x.font=font;x.textAlign=al;x.beginPath();x.rect(0,Y-h,W,h*1.3);x.clip();x.fillStyle=farbe;weich(()=>x.fillText(txt,X,Y+(1-eo(p))*h*1.05),.8);x.restore()};
 jahr=function(o,t){const a=fenster(t,o.t0,o.t1,.2,.45);if(a<=0)return;const z=t-o.t0;const y=SAFE_T+470;
  x.save();x.globalAlpha=a;hofText(W/2,y-40,640,480,.6);ls(14);zeileMaske('ANNO',MAN(500,32),W/2+7,y-300,40,(z-.0)/.6,OCKER);ls(0);
  zeileMaske(o.metin,COR(340),W/2,y,300,(z-.15)/.9);
  haar(W/2,y+50,300,(z-.6)/.8,OCKER,3);
  const [l1,...r]=o.alt.split('. ');zeileMaske(l1+'.',COR(92),W/2,y+175,90,(z-.85)/.7);
  ls(8);zeileMaske(r.join('. ').toUpperCase(),MAN(600,36),W/2+4,y+255,44,(z-1.15)/.7);ls(0);x.restore()};

 // ---------- Zähler: große Zahl zählt hoch (z. B. „800+ Jahre“, „2.000+ Fachwerkhäuser“), optional Giebelreihe ----------
 const deZahl=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
 EXTRA.zahl=function(o,t){const a=fenster(t,o.t0,o.t1,.25,.45);if(a<=0)return;const z=t-o.t0;const y=o.y||SAFE_T+500;
  x.save();x.globalAlpha=a;hofText(W/2,y-60,660,520,.6);
  let yo=y-300;if(o.giebel){const n=o.giebel,g=86,sp=118,x0=W/2-(n-1)*sp/2;for(let i=0;i<n;i++){const s2=g*(i%2?.86:1);giebel(x0+i*sp,yo-34+(g-s2)*.3,s2,i===(n>>1)?OCKER:'rgba(255,255,255,.92)',3,cl((z-i*.12)/.7))}yo+=10}
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,o.giebel?yo+60:yo,40,z/.6,OCKER);ls(0)}
  const v=Math.round((o.von||0)+(o.bis-(o.von||0))*eio((z-.15)/(o.dauer||1.6)));
  zeileMaske((o.jahr?String(v):deZahl(v))+(o.plus&&v===o.bis?'+':''),COR(o.gross||320),W/2,y,290,(z-.1)/.7);
  haar(W/2,y+50,300,(z-.6)/.8,OCKER,3);
  if(o.alt)zeileMaske(o.alt,COR(92),W/2,y+170,90,(z-.85)/.7);
  if(o.unter){ls(8);zeileMaske(o.unter.toUpperCase(),MAN(600,36),W/2+4,y+250,44,(z-1.15)/.7);ls(0)}
  x.restore()};

 // ---------- Machtbefugnisse: Strich-Icons zeichnen sich (Krone, Münze dreht sich, Waage pendelt) ----------
 function strich(p,fn){x.save();x.setLineDash([2400,2400]);x.lineDashOffset=2400*(1-eio(p));fn();x.restore()}
 const ICON={
  krone(r,p,z){strich(p,()=>{x.beginPath();x.moveTo(-r*.78,r*.42);x.lineTo(-r*.78,-r*.22);x.lineTo(-r*.39,r*.08);x.lineTo(0,-r*.5);x.lineTo(r*.39,r*.08);x.lineTo(r*.78,-r*.22);x.lineTo(r*.78,r*.42);x.closePath();x.stroke();
   x.beginPath();x.moveTo(-r*.78,r*.62);x.lineTo(r*.78,r*.62);x.stroke()});const q=cl((p-.6)/.4);[[-r*.78,-r*.22],[0,-r*.5],[r*.78,-r*.22]].forEach(([X,Y])=>{x.beginPath();x.arc(X,Y-9,7*eo(q),0,7);x.fill()})},
  muenze(r,p,z){const sp=Math.cos((1-eo(cl(z/1.4)))*Math.PI*5);x.scale(Math.max(.06,Math.abs(sp)),1);
   strich(p,()=>{x.beginPath();x.arc(0,0,r*.82,-Math.PI/2,Math.PI*1.5);x.stroke();x.lineWidth*=.6;x.beginPath();x.arc(0,0,r*.6,-Math.PI/2,Math.PI*1.5);x.stroke()});
   const q=cl((p-.5)/.5);x.globalAlpha*=q;x.lineWidth=3;x.beginPath();x.moveTo(0,-r*.36);x.lineTo(0,r*.36);x.moveTo(-r*.26,-r*.08);x.lineTo(r*.26,-r*.08);x.stroke()},
  waage(r,p,z){const w=Math.sin(z*2.2)*.07*(1-cl((z-2)/1.5));strich(p,()=>{x.beginPath();x.moveTo(0,-r*.62);x.lineTo(0,r*.6);x.moveTo(-r*.36,r*.6);x.lineTo(r*.36,r*.6);x.stroke()});
   const q=cl((p-.35)/.65);x.save();x.translate(0,-r*.5);x.rotate(w);strich(q,()=>{x.beginPath();x.moveTo(-r*.8,0);x.lineTo(r*.8,0);x.stroke();
    for(const s of[-1,1]){x.save();x.translate(s*r*.8,0);x.rotate(-w);x.beginPath();x.moveTo(0,0);x.lineTo(-r*.25,r*.5);x.moveTo(0,0);x.lineTo(r*.25,r*.5);x.moveTo(-r*.32,r*.5);x.quadraticCurveTo(0,r*.82,r*.32,r*.5);x.closePath();x.stroke();x.restore()}});x.restore()}};
 EXTRA.macht=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.45);if(a<=0)return;const z=t-o.t0;const n=o.punkte.length,row=o.zeile||210,y0=o.y||SAFE_T+300,IX=MX+110,r=56;
  x.save();x.globalAlpha=a;hofText(W/2,y0+(n-1)*row/2-20,780,(n*row)/2+270,.78);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,y0-150,40,z/.6,OCKER);ls(0);haar(W/2,y0-122,220,(z-.2)/.7,OCKER,2)}
  o.punkte.forEach(([tp,ic,txt],i)=>{const p=cl((t-tp)/.9);if(p<=0)return;const Y=y0+i*row;
   x.save();x.translate(IX,Y-22);x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=2;strich(p,()=>{x.beginPath();x.arc(0,0,r*1.32,-Math.PI/2,Math.PI*1.5);x.stroke()});
   x.strokeStyle=OCKER;x.fillStyle=OCKER;x.lineWidth=4;x.lineJoin=x.lineCap='round';x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=12;(ICON[ic]||ICON.krone)(r,cl((t-tp-.1)/1),t-tp);x.restore();
   let fs=76;x.font=COR(fs);while(br(txt)>W-IX-r*1.6-MX&&fs>50){fs-=2;x.font=COR(fs)}
   zeileMaske(txt,COR(fs),IX+r*1.32+44,Y,fs,(t-tp-.25)/.7,WEISS,'left')});
  x.restore()};

 // ---------- Siegel: Ring zeichnet sich, umlaufende Schrift, Jahr in der Mitte ----------
 EXTRA.siegel=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0;const cy=o.y||SAFE_T+560,cx=W/2,R=250;
  x.save();x.globalAlpha=a;hofText(cx,cy,560,560,.62);
  x.strokeStyle=OCKER;x.lineWidth=4;x.beginPath();x.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*eio(z/1.1));x.stroke();
  x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,R-84,Math.PI/2,Math.PI/2+Math.PI*2*eio((z-.2)/1.1));x.stroke();
  const ring=(o.ring||'')+'  ·  ',chars=[...ring],q=cl((z-.35)/1.2);x.font=MAN(600,30);x.fillStyle=WEISS;x.textAlign='center';
  const rot=z*.12;chars.forEach((ch,i)=>{if(i/chars.length>q)return;const ang=-Math.PI/2+rot+i/chars.length*Math.PI*2;x.save();x.translate(cx+Math.cos(ang)*(R-42),cy+Math.sin(ang)*(R-42));x.rotate(ang+Math.PI/2);x.fillText(ch,0,10);x.restore()});
  zeileMaske(o.metin,COR(150),cx,cy+40,140,(z-.5)/.8);
  if(o.alt){ls(8);zeileMaske(o.alt.toUpperCase(),MAN(600,28),cx+4,cy-100,36,(z-.9)/.6,OCKER);ls(0)}
  if(o.unter)zeileMaske(o.unter,COR(84),cx,cy+R+150,84,(z-1.1)/.7);
  x.restore()};

 // ---------- Handel: Europa-Umriss, Exportbögen von der Stadt zu Zielen (o.ziele [t, lon, lat, NAME]) ----------
 EXTRA.handel=function(o,t){const a=fenster(t,o.t0,o.t1,.4,.45);if(a<=0)return;const z=t-o.t0;const E=V.europa||[];
  const [l0,l1,b0,b1]=o.box||[-10,45,35,62],kx=Math.cos(48*Math.PI/180),bw=W-2*MX,k=bw/((l1-l0)*kx),bh=(b1-b0)*k,top=o.y||SAFE_T+300;
  const P=(lo,la)=>[MX+(lo-l0)*kx*k,top+(b1-la)*k];
  x.save();x.globalAlpha=a;hofText(W/2,top+bh/2-40,860,bh/2+360,.9);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,top-150,40,z/.6,OCKER);ls(0)}
  if(o.titel)zeileMaske(o.titel,COR(96),W/2,top-50,92,(z-.2)/.8);
  if(!window.EUC){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
   for(const r of E){g.beginPath();r.forEach(([lo,la],i)=>{const [X,Y]=P(lo,la);i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.fillStyle='rgba(255,255,255,.11)';g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.stroke()}
   const m=document.createElement('canvas');m.width=W;m.height=H;const mg=m.getContext('2d');const img=mg.createImageData(W,H);const ccx=W/2,ccy=top+bh/2,rx=bw/2+10,ry=bh/2+10;
   for(let yy=0;yy<H;yy++)for(let i=0;i<W;i++){const d=Math.max(Math.abs(i-ccx)/rx,Math.abs(yy-ccy)/ry);const v=cl((1-d)/.16);img.data[(yy*W+i)*4+3]=Math.round(255*v*v*(3-2*v))}
   mg.putImageData(img,0,0);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);window.EUC=cv}
  x.save();x.globalAlpha=a*eo(z/1.2);x.drawImage(window.EUC,0,0);x.restore();
  const [mx,my]=P(...o.start);
  (o.ziele||[]).forEach(([tz,lo,la,nm])=>{const p=cl((t-tz)/1.3);if(p<=0)return;const [zx,zy]=P(lo,la);const dx=zx-mx,dy=zy-my,L=Math.hypot(dx,dy);
   const cx=(mx+zx)/2,cy=Math.min(my,zy)-L*.2;const B=u=>[(1-u)*(1-u)*mx+2*u*(1-u)*cx+u*u*zx,(1-u)*(1-u)*my+2*u*(1-u)*cy+u*u*zy];
   const q=eio(p),n=60;x.save();x.strokeStyle=OCKER;x.lineWidth=3.2;x.lineCap='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=10;x.beginPath();
   for(let i=0;i<=n*q;i++){const [X,Y]=B(i/n);i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();
   const [hx,hy]=B(q);x.fillStyle=WEISS;x.beginPath();x.arc(hx,hy,p<1?7:0,0,7);x.fill();
   if(p>=.98){const r2=cl((t-tz-1.3)/.5);x.fillStyle=OCKER;x.beginPath();x.arc(zx,zy,9*eo(r2),0,7);x.fill();x.strokeStyle='rgba('+AKRGB+','+(.6*(1-r2))+')';x.lineWidth=2;x.beginPath();x.arc(zx,zy,9+30*r2,0,7);x.stroke();
    x.globalAlpha*=r2;x.font=MAN(700,34);ls(5);x.fillStyle=WEISS;x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=12;x.textAlign=zx>W-MX-160?'right':zx<MX+160?'left':'center';x.fillText(nm,zx+(x.textAlign==='right'?-14:x.textAlign==='left'?14:0),zy+(o.unten&&o.unten.includes(nm)?60:-28));ls(0)}
   x.restore()});
  const pu=(z*1.2)%1;x.fillStyle=OCKER;x.beginPath();x.arc(mx,my,11,0,7);x.fill();x.strokeStyle='rgba('+AKRGB+','+(.7*(1-pu))+')';x.lineWidth=2.5;x.beginPath();x.arc(mx,my,11+26*pu,0,7);x.stroke();
  x.font=MAN(800,34);ls(6);x.fillStyle=OCKER;x.textAlign='center';x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=12;x.globalAlpha=a*cl((z-.4)/.5);x.fillText((V.stadt||'').toUpperCase(),mx,my-34);ls(0);
  x.restore()};

 // ---------- Stoff: Wasserwellen (Rur), dann webt sich ein Tuch aus farbigen Fäden ----------
 EXTRA.stoff=function(o,t){const a=fenster(t,o.t0,o.t1,.4,.45);if(a<=0)return;const z=t-o.t0,zw=t-(o.weben||o.t0+1.6);const y0=o.y||SAFE_T+260;
  x.save();x.globalAlpha=a;hofText(W/2,y0+420,720,700,.66);
  ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,y0,40,z/.6,OCKER);ls(0);
  const ww=860,wx=W/2-ww/2;for(let j=0;j<3;j++){const p=eio((z-.1-j*.15)/1.1);x.save();x.strokeStyle=j===1?'rgba('+AKRGB+',.9)':'rgba(255,255,255,.55)';x.lineWidth=j===1?3:2;x.lineCap='round';x.beginPath();
   for(let i=0;i<=ww*p;i+=6){const Y=y0+70+j*30+Math.sin(i/58+z*2.4+j*1.3)*9;i?x.lineTo(wx+i,Y):x.moveTo(wx+i,Y)}x.stroke();x.restore()}
  const S=480,cx=W/2-S/2,cy=y0+230,n=22,g=S/n,F=o.farben||['#22375A','#7A2A33','#B8913E','#2F4F3C'];
  if(zw>0){x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=14;
   const kett=i=>eo(cl((zw-i*.03)/.5)),schuss=j=>eio(cl((zw-.35-j*.065)/.45));
   for(let j=0;j<n;j++){const q=schuss(j);if(q<=0)continue;const Y=cy+j*g+g*.12,col=F[Math.floor(j/2)%F.length];x.fillStyle=col;x.fillRect(cx,Y,S*q,g*.76)}
   x.shadowBlur=0;for(let i=0;i<n;i++){const q=kett(i);if(q<=0)continue;const X=cx+i*g+g*.2;x.fillStyle='rgba(233,225,208,.92)';
    for(let j=0;j<n;j++){const Y0=cy+j*g;if(Y0>cy+S*q)break;const ueber=(i+j)%2===0||schuss(j)<=(X-cx)/S;if(ueber)x.fillRect(X,Y0,g*.6,Math.min(g,cy+S*q-Y0))}}
   x.restore();
   zeileMaske(o.titel,COR(100),W/2,cy+S+130,96,(zw-.6)/.8);
   if(o.unter){ls(8);zeileMaske(o.unter.toUpperCase(),MAN(600,34),W/2+4,cy+S+210,44,(zw-.9)/.7);ls(0)}}
  x.restore()};

 // ---------- Uhr: Zeiger drehen rückwärts, Jahreszahl zählt zurück, dann steht die Zeit still ----------
 EXTRA.uhr=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+430,R=210,d=o.dauer||2.2;
  x.save();x.globalAlpha=a;hofText(cx,cy+170,640,560,.68);
  x.strokeStyle=OCKER;x.lineWidth=4;x.beginPath();x.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*eio(z/.9));x.stroke();
  for(let i=0;i<12;i++){const q=cl((z-.2-i*.04)/.3);if(q<=0)continue;const an=i/12*Math.PI*2,r1=R-18,r2=R-(i%3?36:52);x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=i%3?2:4;
   x.beginPath();x.moveTo(cx+Math.sin(an)*r1,cy-Math.cos(an)*r1);x.lineTo(cx+Math.sin(an)*(r1-(r1-r2)*q),cy-Math.cos(an)*(r1-(r1-r2)*q));x.stroke()}
  const p=eo(cl((z-.3)/d)),rot=-p*Math.PI*2*6;const still=cl((z-.3-d)/.4);
  x.lineCap='round';x.strokeStyle=WEISS;x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=10;
  const zeiger=(w,l,an)=>{x.lineWidth=w;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.sin(an)*l,cy-Math.cos(an)*l);x.stroke()};
  zeiger(7,R*.52,rot/12+Math.PI*.33);zeiger(4,R*.78,rot);x.fillStyle=OCKER;x.beginPath();x.arc(cx,cy,10,0,7);x.fill();x.shadowBlur=0;
  if(still>0){x.strokeStyle='rgba('+AKRGB+','+(.7*(1-still))+')';x.lineWidth=3;x.beginPath();x.arc(cx,cy,R+30*still,0,7);x.stroke()}
  const jahr=Math.round(o.von+(o.bis-o.von)*p);zeileMaske(String(jahr),COR(170),cx,cy+R+190,160,(z-.2)/.7);
  haar(cx,cy+R+230,260,(z-.5)/.8,OCKER,3);
  if(o.alt)zeileMaske(o.alt,COR(88),cx,cy+R+340,88,(z-.3-d)/.7);
  x.restore()};
 // ---------- Buchstabe: Alphabet läuft ein, alles außer einem Buchstaben verblasst, der wird groß (Xanten: „X“) ----------
 EXTRA.buchstabe=function(o,t){const a=fenster(t,o.t0,o.t1,.2,.45);if(a<=0)return;const z=t-o.t0;const y=o.y||SAFE_T+520,B=o.b||'X';
  x.save();x.globalAlpha=a;hofText(W/2,y-20,660,520,.62);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,y-330,40,z/.6,OCKER);ls(0)}
  const AB=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],sp=44,x0=W/2-(AB.length-1)*sp/2,ry=y+125;x.font=MAN(500,34);x.textAlign='center';
  const dim=eio((z-.95)/.5);
  AB.forEach((c,i)=>{const q=eo(cl((z-.05-i*.022)/.35));if(q<=0)return;const ist=c===B;x.save();x.globalAlpha*=q*(ist?1:1-.78*dim);x.fillStyle=ist&&dim>0?OCKER:WEISS;
   const lift=ist?-14*dim:0;weich(()=>x.fillText(c,x0+i*sp,ry+(1-q)*24+lift),.6);x.restore()});
  const i=AB.indexOf(B),q=eio((z-1.05)/.45);if(q>0){x.save();x.strokeStyle='rgba('+AKRGB+',.75)';x.lineWidth=2;x.beginPath();x.moveTo(x0+i*sp,ry-46);x.lineTo(x0+i*sp+(W/2-x0-i*sp)*q,ry-46-(ry-46-(y+40))*q);x.stroke();x.restore()}
  zeileMaske(B,COR(o.gross||400),W/2,y,340,(z-1.25)/.8,OCKER);
  if(o.alt)zeileMaske(o.alt,COR(92),W/2,y+270,90,(z-1.6)/.7);
  if(o.unter){ls(8);zeileMaske(o.unter.toUpperCase(),MAN(600,34),W/2+4,y+345,44,(z-1.9)/.7);ls(0)}
  x.restore()};

 // ---------- Stadtplan: römischer Grundriss zeichnet sich (Mauer, Straßenraster, Forum, Tempel, Arena), zerfällt dann zur Ruine ----------
 EXTRA.stadtplan=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+560,S=o.s||300;
  const r=o.ruine?eio((t-o.ruine)/1.2):0;
  x.save();x.globalAlpha=a;hofText(cx,cy+90,760,700,.95);hofText(cx,cy+170,700,560,.9);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-S-110,40,z/.6,OCKER);ls(0)}
  const M=[[-1,-.92],[.62,-.92],[1,-.55],[1,.95],[-.78,.95],[-1,.7]].map(([u,v])=>[cx+u*S*1.25,cy+v*S]);
  const lauf=(p,fn,lw,col)=>{x.save();x.strokeStyle=col;x.lineWidth=lw;x.lineCap=x.lineJoin='round';x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=8;
   const L=2600;if(r>0){const g=6+40*r;x.setLineDash([Math.max(2,30-22*r),g]);x.globalAlpha*=1-.45*r}else{x.setLineDash([L,L]);x.lineDashOffset=L*(1-eio(p))}fn();x.restore()};
  lauf(z/1.3,()=>{x.beginPath();M.forEach(([X,Y],i)=>i?x.lineTo(X,Y):x.moveTo(X,Y));x.closePath();x.stroke()},5,OCKER);
  for(let k=1;k<7;k++){const u=-1+k*2/7;lauf((z-.4-k*.05)/.8,()=>{x.beginPath();x.moveTo(cx+u*S*1.2,cy-S*.88);x.lineTo(cx+u*S*1.2,cy+S*.9);x.stroke()},1.6,'rgba(255,255,255,.45)')}
  for(let k=1;k<6;k++){const v=-.92+k*1.87/6;lauf((z-.55-k*.05)/.8,()=>{x.beginPath();x.moveTo(cx-S*1.22,cy+v*S);x.lineTo(cx+S*1.22,cy+v*S);x.stroke()},1.6,'rgba(255,255,255,.45)')}
  const rect=(u,v,w,h,d,lw=3,col=WEISS)=>lauf((z-d)/.7,()=>{x.strokeRect(cx+u*S,cy+v*S,w*S,h*S)},lw,col);
  rect(-.34,-.31,.68,.62,.9);rect(-.15,-.2,.3,.22,1.1,2.5);rect(.38,.32,.5,.42,1.2,2.5);
  lauf((z-1.15)/.8,()=>{x.beginPath();x.ellipse(cx+.78*S,cy-.6*S,.26*S,.19*S,0,0,7);x.stroke();x.beginPath();x.ellipse(cx+.78*S,cy-.6*S,.15*S,.09*S,0,0,7);x.stroke()},3,WEISS);
  const lbl=(txt,u,v,d)=>{x.save();x.globalAlpha*=cl((z-d)/.5)*(1-.6*r);x.font=MAN(700,22);ls(4);x.fillStyle='rgba(255,255,255,.8)';x.textAlign='center';x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=8;x.fillText(txt,cx+u*S,cy+v*S);ls(0);x.restore()};
  lbl('FORUM',0,.42,1.5);lbl('ARENA',.78,-.32,1.6);lbl('THERMEN',.63,.85,1.7);
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||104),cx,cy+S+175,100,(t-(o.tz||o.t0+1))/.8);
  if(o.unter&&o.ruine){ls(8);zeileMaske(o.unter.toUpperCase(),MAN(600,34),cx+4,cy+S+255,44,(t-o.ruine-.2)/.7);ls(0)}
  x.restore()};

 // ---------- Recycling: Tempel aus Steinblöcken → abgetragen zum Haufen → Blöcke bauen Dom und Altstadt ----------
 let RB=null;function recBloecke(){if(RB)return RB;const cw=34,ch=21;let s=11;const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
  const T=[],D=[];
  // Tempel (Raster 26 x 34): Stufen, 6 Säulen, Gebälk, Giebel
  for(let r=0;r<34;r++)for(let c=0;c<26;c++){let in_=false;
   if(r>=31)in_=c>=(33-r)&&c<=25-(33-r);
   if(r>=13&&r<31){const k=c-2;in_=k>=0&&k<22&&(k%4<2)}
   if(r>=10&&r<13)in_=c>=1&&c<=24;
   if(r>=3&&r<10){const h=(10-r)/7;in_=Math.abs(c-12.5)<=12.5*(1-h)+.3}
   if(in_)T.push([c,r])}
  // Dom (Raster 26 x 34): zwei Türme mit Helmen, Mittelschiff mit Dach, Seitenschiffe, Häuschen
  for(let r=0;r<34;r++)for(let c=0;c<26;c++){let in_=false;
   for(const tc of[5,20]){if(r>=9&&Math.abs(c-tc)<=2)in_=true;if(r<9&&r>=0&&Math.abs(c-tc)<=2*(r/9)+.01)in_=true}
   if(r>=16&&c>=8&&c<=17)in_=true;if(r>=12&&r<16&&Math.abs(c-12.5)<=4.5*((r-11)/4)+.1&&c>=8&&c<=17)in_=true;
   if(r>=24&&(c<=2||c>=23))in_=true;if(r>=21&&r<24&&(c===1||c===24))in_=true;
   if(in_)D.push([c,r])}
  const n=Math.max(T.length,D.length);
  T.sort((p,q)=>q[1]-p[1]||p[0]-q[0]);D.sort((p,q)=>q[1]-p[1]||p[0]-q[0]);
  const B=[];for(let i=0;i<n;i++){const hx=(rnd()-.5)*2,hy=rnd();const ph=Math.sqrt(rnd());
   B.push({t:T[i]||null,d:D[i]||null,h:[hx*(1-.7*ph)*11+12.5,33-ph*(5.5-Math.abs(hx)*3.5)*(1-.5*ph)-.2],dt:rnd(),dd:rnd(),rot:(rnd()-.5)*.6,ton:rnd()})}
  return RB={B,cw,ch}}
 EXTRA.recycling=function(o,t){const a=fenster(t,o.t0,o.t1,.4,.5);if(a<=0)return;const z=t-o.t0;const {B,cw,ch}=recBloecke();
  const y0=o.y||SAFE_T+200,gx=W/2-13*cw,gy=y0+40;
  x.save();x.globalAlpha=a;hofText(W/2,gy+17*ch+40,760,620,.72);
  const ab=o.abbau||o.t0+3.2,auf=o.aufbau||o.t0+6.6;
  const P=([c,r])=>[gx+c*cw+(r%2?cw/2:0)*0,gy+r*ch];
  B.forEach(b=>{let X,Y,al=1,rot=0;
   const qa=eio((t-ab-b.dt*2.2)/.8),qb=eio((t-auf-b.dd*2.6)/.9);
   const pt=b.t?P(b.t):P(b.h),ph=P(b.h),pd=b.d?P(b.d):P(b.h);
   if(qb>0){const u=qb;X=ph[0]+(pd[0]-ph[0])*u;Y=ph[1]+(pd[1]-ph[1])*u-Math.sin(u*Math.PI)*160*(.4+b.dd);rot=b.rot*(1-u);al=b.d?1:1-u}
   else if(qa>0){const u=qa;X=pt[0]+(ph[0]-pt[0])*u;Y=pt[1]+(ph[1]-pt[1])*u-Math.sin(u*Math.PI)*90;rot=b.rot*u;al=b.t?1:u}
   else{X=pt[0];Y=pt[1];al=b.t?cl((z-.1-(33-b.t[1])*.035)/.35):0}
   if(al<=0)return;x.save();x.globalAlpha*=al;x.translate(X+cw/2,Y+ch/2);x.rotate(rot);
   const g=Math.round(214+b.ton*26);x.fillStyle=b.ton>.9?'rgba('+AKRGB+',.95)':`rgba(${g},${g-8},${g-26},.93)`;x.fillRect(-cw/2+1.5,-ch/2+1.5,cw-3,ch-3);x.restore()});
  // Umrisslinien, damit die Blöcke als Architektur lesbar sind
  const G=(c,r)=>[gx+c*cw,gy+r*ch],linie=(pts,p,al)=>{if(p<=0||al<=0)return;x.save();x.globalAlpha*=al;x.strokeStyle='rgba('+AKRGB+',.95)';x.lineWidth=3;x.lineJoin=x.lineCap='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;
   x.setLineDash([3000,3000]);x.lineDashOffset=3000*(1-eio(p));x.beginPath();pts.forEach(([c,r],i)=>{const [X,Y]=G(c,r);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();x.restore()};
  const tA=cl((ab-t)/.4);linie([[0,34],[0,33],[1,33],[1,32],[2,32],[2,31],[1,31],[1,13],[1,10],[0,10],[13,3],[26,10],[25,10],[25,13],[25,31],[24,31],[24,32],[25,32],[25,33],[26,33],[26,34],[0,34]],(z-.6)/1.6,tA);
  const dA=cl((t-auf-2.6)/.6);const dp=(t-auf-2.6)/1.4;
  linie([[0,34],[0,24],[3,24],[3,9],[5.5,0],[8,9],[8,16],[8,12],[13,11.3],[18,12],[18,16],[18,9],[20.5,0],[23,9],[23,24],[26,24],[26,34],[0,34]],dp,dA);
  const tz=(k,ein,aus)=>cl((t-ein)/.5)*(aus?cl((aus-t)/.35):1);
  const titel=(txt,ust,ein,aus,f=COR(92))=>{const q=tz(0,ein,aus);if(q<=0)return;x.save();x.globalAlpha*=q;
   if(ust){ls(14);zeileMaske(ust,MAN(600,32),W/2+7,y0-60,40,(t-ein)/.6,OCKER);ls(0)}
   zeileMaske(txt,f,W/2,gy+34*ch+130,90,(t-ein-.15)/.7);x.restore()};
  (o.titel||[]).forEach(([ein,aus,ust,txt])=>titel(txt,ust,ein,aus));
  x.restore()};

 // ---------- Spruch: kurzer Merksatz, Cormorant groß, Ocker-Haarlinie ----------
 EXTRA.spruch=function(o,t){const a=fenster(t,o.t0,o.t1,.25,.45);if(a<=0)return;const z=t-o.t0,y=o.y||SAFE_T+520;
  x.save();x.globalAlpha=a;hofText(W/2,y-40,620,360,o.hof||.6);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,y-190,40,z/.6,OCKER);ls(0)}
  (o.zeilen||[]).forEach((l,i)=>zeileMaske(l,COR(o.gross||150),W/2,y+i*(o.gross||150)*1.02,140,(z-.12-i*.18)/.8,i===(o.zeilen.length-1)?OCKER:WEISS));
  haar(W/2,y+(o.zeilen.length-1)*(o.gross||150)*1.02+60,260,(z-.6)/.8,OCKER,3);x.restore()};

 // ---------- gemeinsame Strich-Hilfe: Polylinie zeichnet sich ----------
 function zug(pts,p,lw,col,zu){if(p<=0)return;x.save();x.strokeStyle=col;x.lineWidth=lw;x.lineCap=x.lineJoin='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;
  x.setLineDash([3000,3000]);x.lineDashOffset=3000*(1-eio(cl(p)));x.beginPath();pts.forEach(([X,Y],i)=>i?x.lineTo(X,Y):x.moveTo(X,Y));if(zu)x.closePath();x.stroke();x.restore()}
 function etikett(txt,X,Y,q,col='rgba(255,255,255,.85)',fs=24,al='center'){if(q<=0)return;x.save();x.globalAlpha*=cl(q);x.font=MAN(700,fs);ls(5);x.fillStyle=col;x.textAlign=al;x.shadowColor='rgba(0,0,0,.85)';x.shadowBlur=10;x.fillText(txt,X,Y);ls(0);x.restore()}

 // ---------- Kontrast: links Förderturm + Schlote (Ruhrgebiet), rechts Fachwerkgiebel (Altstadt) ----------
 EXTRA.kontrast=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.45);if(a<=0)return;const z=t-o.t0,cy=o.y||SAFE_T+640,u=92,L=W/2-300,R=W/2+300;
  x.save();x.globalAlpha=a;hofText(W/2,cy-120,800,620,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,cy-470,40,z/.6,OCKER);ls(0)}
  const P=(dx,dy)=>[L+dx*u,cy+dy*u],gr='rgba(255,255,255,.78)';
  zug([P(-2.4,0),P(2.4,0)],z/.6,2.5,'rgba(255,255,255,.5)');
  zug([P(-.85,0),P(-.28,-3.1)],(z-.15)/.6,4,gr);zug([P(.85,0),P(.28,-3.1)],(z-.2)/.6,4,gr);
  for(const k of[1,2]){const f=k/3.1,w=.85-(.85-.28)*f;zug([P(-w,-k),P(w,-k)],(z-.45-k*.08)/.4,2.5,gr);zug([P(-w,-k),P(w*(k===1?.66:.5),-k-1)],(z-.5-k*.08)/.4,2,gr)}
  zug([P(.28,-3.0),P(1.55,0)],(z-.4)/.6,3.5,gr);zug([P(-.55,-3.1),P(.55,-3.1)],(z-.6)/.3,4,gr);
  const rad=cl((z-.75)/.5);if(rad>0){x.save();x.strokeStyle=gr;x.lineWidth=3.5;x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;const [WX,WY]=P(0,-3.5),rr=.42*u;x.beginPath();x.arc(WX,WY,rr,-Math.PI/2,-Math.PI/2+Math.PI*2*eio(rad));x.stroke();
   x.translate(WX,WY);x.rotate(z*1.3);x.lineWidth=2;x.globalAlpha*=rad;for(let i=0;i<4;i++){x.rotate(Math.PI/4);x.beginPath();x.moveTo(-rr,0);x.lineTo(rr,0);x.stroke()}x.restore()}
  for(const [cx0,h,d] of[[-1.95,2.6,.3],[-1.45,2.1,.4],[2.05,1.7,.5]]){zug([P(cx0-.16,0),P(cx0-.09,-h),P(cx0+.09,-h),P(cx0+.16,0)],(z-d)/.7,3,gr);
   const q=cl((z-d-.7)/.6);if(q>0)for(let i=0;i<5;i++){const ph=((z*.35+i/5)%1);const [SX,SY]=P(cx0+ph*.9,-h-.2-ph*1.4);x.save();x.globalAlpha*=q*(1-ph)*.45;x.fillStyle='#fff';x.beginPath();x.arc(SX,SY,u*(.14+ph*.3),0,7);x.fill();x.restore()}}
  zug([[R-2.4*u,cy],[R+2.4*u,cy]],z/.6,2.5,'rgba(255,255,255,.5)');
  [[-1.55,.9,WEISS,.35],[0,1.15,OCKER,.5],[1.55,.9,WEISS,.65]].forEach(([dx,s,f,d])=>{const S=s*u*2.6;giebel(R+dx*u,cy-S*.23,S,f,3.5,cl((z-d)/1.1))});
  const m=cl((z-1.3)/.6);if(m>0){x.save();x.fillStyle='rgba('+AKRGB+',.9)';const hh=4.1*u*eio(m);x.fillRect(W/2-1.5,cy-hh+.3*u,3,hh);x.restore()}
  etikett(o.links||'RUHRGEBIET',L,cy+62,(z-1.1)/.5);etikett(o.rechts||'ALTSTADT',R,cy+62,(z-1.25)/.5,OCKER);
  if(o.alt)zeileMaske(o.alt,COR(o.gross||110),W/2,cy+230,100,(z-1.6)/.8);
  x.restore()};

 // ---------- Bügeleisen: spitzer Grundriss des Hauses wird zur Sohle eines alten Kohlebügeleisens ----------
 EXTRA.buegeleisen=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+560,S=o.s||270;
  const m=eio((t-(o.morph||o.t0+1.6))/1.1);
  x.save();x.globalAlpha=a;hofText(cx,cy+40,780,640,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-S-130,40,z/.6,OCKER);ls(0)}
  // Grundriss (Draufsicht): stumpfes Heck links, Spitze rechts
  const G=[[-1.15,-.5],[.55,-.5],[1.25,0],[.55,.5],[-1.15,.5]],B=[[-1.15,.18],[.35,.18],[1.25,.48],[.35,.5],[-1.15,.5]];
  const pts=G.map((g,i)=>[cx+(g[0]+(B[i][0]-g[0])*m)*S,cy+(g[1]+(B[i][1]-g[1])*m)*S]);
  zug(pts,z/1.0,5,OCKER,true);
  // Fachwerk-Raster im Grundriss, blendet beim Morph aus
  const fq=cl((z-.5)/.6)*(1-m);if(fq>0){x.save();x.globalAlpha*=fq;x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;for(let k=1;k<5;k++){const X=cx+(-1.15+k*.34)*S;const hy=X>cx+.55*S?(1.25*S-(X-cx))/(.7*S)*.5*S:.5*S;x.beginPath();x.moveTo(X,cy-hy);x.lineTo(X,cy+hy);x.stroke()}x.restore()}
  // Bügeleisen-Körper + Griff zeichnen sich nach dem Morph
  const kq=(t-(o.morph||o.t0+1.6)-.7)/.9;
  zug([[cx-1.05*S,cy+.18*S],[cx-1.0*S,cy-.2*S],[cx-.2*S,cy-.3*S],[cx+.55*S,cy-.05*S],[cx+1.1*S,cy+.43*S]],kq,4,WEISS);
  zug([[cx-.75*S,cy-.24*S],[cx-.7*S,cy-.78*S],[cx+.3*S,cy-.78*S],[cx+.42*S,cy-.15*S]],kq-.4,4,WEISS);
  etikett(o.l1||'GRUNDRISS',cx,cy+S*.5+70,cl((z-.6)/.4)*(1-m));etikett(o.l2||'BÜGELEISEN',cx,cy+S*.5+70,cl(kq-.2),OCKER);
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||104),cx,cy+S*.5+200,100,(t-(o.tz||o.t0+1))/.8);
  x.restore()};

 // ---------- Ruhrkarte: Nachbarstädte im Krieg zerstört, Hattingens Kern bleibt erhalten ----------
 EXTRA.ruhrkarte=function(o,t){const a=fenster(t,o.t0,o.t1,.4,.45);if(a<=0)return;const z=t-o.t0,cy=o.y||SAFE_T+600,cx=W/2;
  const [lo0,la0]=o.mitte||[7.17,51.40],k=o.mass||900,cs=Math.cos(la0*Math.PI/180);const P=([lo,la])=>[cx+(lo-lo0)*k*cs,cy-(la-la0)*k];
  x.save();x.globalAlpha=a;hofText(cx,cy,860,760,.92);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-400,40,z/.6,OCKER);ls(0)}
  if(o.fluss)zug(o.fluss.map(P),z/1.4,3,'rgba(140,190,230,.75)');
  if(o.flussname)etikett(o.flussname,...P(o.flussname_pos),(z-1)/.5,'rgba(160,205,240,.85)',20);
  const zer=o.zerstoert||o.t0+2.2,erh=o.erhalten||o.t0+3.6;
  (o.staedte||[]).forEach(([n,lo,la],i)=>{const [X,Y]=P([lo,la]);const q=cl((z-.3-i*.08)/.4);if(q<=0)return;const r=cl((t-zer-i*.12)/.5);
   x.save();x.globalAlpha*=q;x.fillStyle=r>0?`rgb(${255-55*r},${255-140*r},${255-160*r})`:'#fff';x.beginPath();x.arc(X,Y,9,0,7);x.fill();
   if(r>0){x.strokeStyle='rgba(200,85,61,.9)';x.lineWidth=3;const s=20*eo(r);x.beginPath();x.moveTo(X-s,Y-s);x.lineTo(X+s,Y+s);x.moveTo(X+s,Y-s);x.lineTo(X-s,Y+s);x.stroke();
    for(let j=0;j<3;j++){const ph=(z*.6+j/3)%1;x.globalAlpha=q*r*(1-ph)*.35;x.fillStyle='rgba(200,85,61,1)';x.beginPath();x.arc(X,Y,14+ph*36,0,7);x.fill()}}
   x.restore();etikett(n.toUpperCase(),X,Y-26,q,'rgba(255,255,255,.8)',20)});
  const [HX,HY]=P(o.ort||[7.17,51.40]);const hq=cl((z-.2)/.5);if(hq>0){x.save();x.globalAlpha*=hq;x.fillStyle=OCKER;x.beginPath();x.arc(HX,HY,12,0,7);x.fill();
   const e=cl((t-erh)/.7);if(e>0){x.strokeStyle=OCKER;x.lineWidth=3;x.beginPath();x.arc(HX,HY,22+26*eo(e),0,7);x.stroke();x.globalAlpha*=.4+.3*Math.sin(z*4);x.beginPath();x.arc(HX,HY,58+10*Math.sin(z*3),0,7);x.stroke()}
   x.restore();etikett((o.ortname||V.stadt).toUpperCase(),HX,HY+50,hq,OCKER,24)}
  etikett(o.l_zer||'ZERSTÖRT',cx-250,cy+330,cl((t-zer-.4)/.5),'rgba(232,120,95,.95)',24);etikett(o.l_erh||'ERHALTEN',cx+250,cy+330,cl((t-erh)/.5),OCKER,24);
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||96),cx,cy+450,96,(t-(o.tz||erh+.2))/.8);
  x.restore()};
 // ---------- Bühne: barocker Bühnenrahmen zeichnet sich, Vorhang schließt sich (Bayreuth) ----------
 EXTRA.buehne=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+600,S=o.s||300;
  const P=(dx,dy)=>[cx+dx*S,cy+dy*S],gr='rgba(255,255,255,.85)';
  const bogen=(rx,ry,y0,n=28)=>{const r=[];for(let i=0;i<=n;i++){const w=Math.PI-i/n*Math.PI;r.push(P(Math.cos(w)*rx,y0-Math.sin(w)*ry))}return r};
  x.save();x.globalAlpha=a;hofText(cx,cy+40,860,720,.88);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-S*1.55,40,z/.6,OCKER);ls(0)}
  zug([P(-1.75,1.1),P(1.75,1.1)],z/.6,2.5,'rgba(255,255,255,.5)');
  zug([P(-1.3,1.1),...bogen(1.3,.55,-.55),P(1.3,1.1)],(z-.1)/1.1,4.5,OCKER);
  zug([P(-1.0,1.1),...bogen(1.0,.4,-.42),P(1.0,1.1)],(z-.3)/1.1,3,gr);
  for(const s of[-1,1]){zug([P(s*1.48,1.1),P(s*1.48,-.62)],(z-.35)/.7,3,gr);zug([P(s*1.4,-.62),P(s*1.56,-.62)],(z-.9)/.3,3,gr);
   for(const [k,yy] of[[0,-.2],[1,.25],[2,.7]]){zug([P(s*1.3,yy),P(s*1.75,yy)],(z-.6-k*.12)/.4,2.5,gr);
    for(let j=0;j<3;j++){const X=1.36+j*.13;zug([P(s*X,yy),P(s*X,yy-.16)],(z-.8-k*.12)/.3,1.8,'rgba(255,255,255,.6)')}}}
  // Volants (Swags) oben in der Öffnung
  const sw=[];for(let i=0;i<=40;i++){const u=i/40,X=-1+2*u;sw.push(P(X,-.3+Math.abs(Math.sin(u*Math.PI*4))*.13+(Math.sqrt(Math.max(0,1-X*X))-1)*-.0))}zug(sw,(z-.7)/.8,3,OCKER);
  // Krone über dem Bogen
  const kq=cl((z-1)/.7);if(kq>0){x.save();const [KX,KY]=P(0,-1.28);x.translate(KX,KY);x.strokeStyle=OCKER;x.fillStyle=OCKER;x.lineWidth=4;x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;ICON.krone(S*.24,kq,z);x.restore()}
  // Vorhang schließt sich
  const vz=cl((t-(o.zu||o.t0+3.2))/1.1);if(vz>0){const e=eio(vz);for(const s of[-1,1]){x.save();x.beginPath();[P(-1.0,1.1),...bogen(1.0,.4,-.42),P(1.0,1.1)].forEach(([X,Y],i)=>i?x.lineTo(X,Y):x.moveTo(X,Y));x.clip();x.beginPath();x.moveTo(...P(s*1.0,1.08));x.lineTo(...P(s*1.0,-.84));x.lineTo(...P(s*(1-e),-.84));x.lineTo(...P(s*(1-e)*.92,1.08));x.closePath();
    x.fillStyle='rgba(96,16,28,.5)';x.fill();x.clip();for(let f=0;f<10;f++){const X0=s*(1-e*f/10),X1=s*(1-e*(f+1)/10);x.beginPath();x.moveTo(...P(X0,-.84));x.lineTo(...P((X0+X1)/2,-.84));x.quadraticCurveTo(...P((X0+X1)/2+s*.02,.4),...P((X0+X1)/2*.96,1.08));x.lineTo(...P(X0*.96,1.08));x.closePath();x.fillStyle='rgba(170,40,52,.32)';x.fill()}
    x.strokeStyle='rgba('+AKRGB+',.9)';x.lineWidth=3;x.beginPath();x.moveTo(...P(s*1.0,1.0));x.lineTo(...P(s*(1-e)*.92,1.0));x.stroke();x.restore()}}
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||112),cx,cy+S*1.1+170,110,(t-(o.tz||o.t0+3.6))/.8);
  x.restore()};

 // ---------- Prunk: verschnörkelter Goldrahmen fällt weg, die Note bleibt (Wagner: Fokus auf Musik) ----------
 EXTRA.prunk=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+580,S=o.s||300;
  const P=(dx,dy)=>[cx+dx*S,cy+dy*S],tw=o.weg||o.t0+2.1,tf=o.fokus||o.t0+2.7,w=cl((t-tw)/.8),f=eio((t-tf)/.8);
  x.save();x.globalAlpha=a;hofText(cx,cy+30,820,680,.88);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-S*1.45,40,z/.6,OCKER);ls(0)}
  x.save();x.globalAlpha*=1-w;x.translate(0,w*40);
  zug([P(-1.1,-.78),P(1.1,-.78),P(1.1,.78),P(-1.1,.78)],z/1.0,4,OCKER,true);
  zug([P(-.98,-.66),P(.98,-.66),P(.98,.66),P(-.98,.66)],(z-.2)/1.0,2,'rgba(255,255,255,.6)',true);
  for(const [sx,sy] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const sp=[];for(let i=0;i<=60;i++){const u=i/60,ang=u*Math.PI*3.2,r=.34*(1-u*.8);sp.push(P(sx*(1.1+.0)-sx*.0+sx*Math.cos(ang)*r*.9-sx*.18,sy*.78+sy*Math.sin(ang)*r*.9-sy*.16))}zug(sp,(z-.4)/1.0,3,OCKER)}
  for(const sy of[-1,1]){const g=[];for(let i=0;i<=30;i++){const u=i/30,X=-.8+1.6*u;g.push(P(X,sy*.78+sy*(-.02)+(-sy)*Math.abs(Math.sin(u*Math.PI*3))*.14*-1))}zug(g,(z-.6)/.9,2.5,'rgba(255,255,255,.75)')}
  const kq=cl((z-.9)/.6);if(kq>0){x.save();const [KX,KY]=P(0,-.98);x.translate(KX,KY);x.strokeStyle=OCKER;x.fillStyle=OCKER;x.lineWidth=4;ICON.krone(S*.2,kq,z);x.restore()}
  x.restore();
  // Achtelnote
  const nq=cl((z-.5)/.8);if(nq>0){const sc=1+.55*f,col=f>0?`rgb(255,${255-(255-181)*f},${255-(255-74)*f})`:WEISS;x.save();x.translate(cx,cy+.05*S);x.scale(sc,sc);x.globalAlpha*=nq;
   x.strokeStyle=col;x.fillStyle=col;x.lineWidth=7;x.lineCap='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=12;
   x.save();x.translate(-.12*S,.3*S);x.rotate(-.42);x.beginPath();x.ellipse(0,0,.15*S,.105*S,0,0,7);x.fill();x.restore();
   x.beginPath();x.moveTo(.015*S,.27*S);x.lineTo(.015*S,-.48*S);x.bezierCurveTo(.06*S,-.3*S,.32*S,-.28*S,.24*S,-.02*S);x.stroke();x.restore()}
  etikett(o.l1||'ZU PRUNKVOLL',cx,cy+S*.78+90,cl((z-1)/.5)*(1-w),'rgba(255,255,255,.85)',26);
  if(w>0){const [X0,Y0]=[cx-170,cy+S*.78+81];x.save();x.globalAlpha*=1-w;x.strokeStyle='rgba(232,120,95,.95)';x.lineWidth=4;x.beginPath();x.moveTo(X0,Y0);x.lineTo(X0+340*eo(w*2),Y0);x.stroke();x.restore()}
  etikett(o.l2||'FOKUS: MUSIK',cx,cy+S*.78+90,cl((t-tf-.2)/.5),OCKER,26);
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||104),cx,cy+S*.78+230,100,(t-(o.tz||tf+.3))/.8);
  x.restore()};

 // ---------- Hügel: Grüner Hügel zeichnet sich, Festspielhaus baut sich, Klangwellen, Warteliste ----------
 EXTRA.huegel=function(o,t){const a=fenster(t,o.t0,o.t1,.4,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+640,S=o.s||300;
  const P=(dx,dy)=>[cx+dx*S,cy+dy*S],gr='rgba(255,255,255,.88)',hy=X=>.9-.72*Math.exp(-Math.pow(X/1.0,2));
  x.save();x.globalAlpha=a;hofText(cx,cy+40,880,740,.9);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-S*1.4,40,z/.6,OCKER);ls(0)}
  const hp=[];for(let i=0;i<=60;i++){const X=-2+4*i/60;hp.push(P(X,hy(X)))}zug(hp,z/1.0,4,'rgba(150,205,125,.92)');
  const gq=cl((z-.8)/.6);if(gq>0){x.save();x.globalAlpha*=gq*.18;x.fillStyle='rgb(120,180,100)';x.beginPath();hp.forEach(([X,Y],i)=>i?x.lineTo(X,Y):x.moveTo(X,Y));x.lineTo(...P(2,.9));x.closePath();x.fill();x.restore()}
  const b=t-(o.bau||o.t0+.9),y0=hy(0)+.02;
  zug([P(-.62,y0),P(-.62,y0-.36),P(.62,y0-.36),P(.62,y0)],b/.8,3.5,gr);
  zug([P(-.34,y0-.36),P(-.34,y0-.78),P(0,y0-.98),P(.34,y0-.78),P(.34,y0-.36)],(b-.4)/.8,3.5,gr);
  zug([P(-.26,y0),P(-.26,y0-.22),P(0,y0-.34),P(.26,y0-.22),P(.26,y0)],(b-.7)/.6,3,OCKER);
  for(let i=0;i<4;i++){const X=-.18+i*.12;zug([P(X,y0),P(X,y0-.2)],(b-1-i*.06)/.3,2.5,OCKER)}
  for(let i=0;i<6;i++){const X=-.54+i*.2+(i>2?.08:0)-(i<3?.0:0);if(Math.abs(X)<.28)continue;zug([P(X,y0-.1),P(X,y0-.24)],(b-1.1)/.3,2,'rgba(255,255,255,.55)')}
  etikett(o.l1||'FESTSPIELHAUS',cx,cy+S*.9+70,(b-1)/.5,WEISS,26);etikett(o.l2||'GRÜNER HÜGEL',cx,cy+S*.9+112,(b-1.3)/.5,'rgba(160,215,135,.95)',22);
  // Klangwellen aus dem Bühnenhaus
  const ak=t-(o.akustik||o.t0+5);if(ak>0){const [QX,QY]=P(0,y0-.6);for(let i=0;i<4;i++){const ph=(ak*.45+i/4)%1;for(const s of[-1,1]){x.save();x.globalAlpha*=cl(ak/.6)*(1-ph)*.85;x.strokeStyle=OCKER;x.lineWidth=3;x.beginPath();
    const R=.45*S+ph*1.25*S;x.arc(QX,QY,R,s>0?-.55:Math.PI-.55+1.1-1.1,s>0?.15:Math.PI+.55);x.stroke();x.restore()}}
   etikett(o.l3||'AKUSTIK',cx+1.55*S,cy-.55*S,cl((ak-.4)/.5),OCKER,22)}
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||104),cx,cy+S*.9+260,100,(t-(o.tz||o.t0+3.7))/.8);
  if(o.titel2)zeileMaske(o.titel2,COR(o.tgross2||84),cx,cy+S*.9+370,84,(t-(o.tz2||o.t0+7))/.8,OCKER);
  x.restore()};
 // ---------- Kogge (Strich): Rumpf, Mast, Segel; X/Y = Wasserlinie Mitte ----------
 function kogge(X,Y,s,p,col='rgba(255,255,255,.9)',wipp=0){x.save();x.translate(X,Y);x.rotate(wipp);const Q=(a,b)=>[a*s,b*s];
  zug([Q(-1.05,-.32),Q(-.8,.05),Q(.8,.05),Q(1.08,-.36),Q(-1.05,-.32)],p/.6,3.5,col);
  zug([Q(0,-.33),Q(0,-1.75)],(p-.3)/.4,3,col);
  zug([Q(.05,-1.62),Q(.62,-1.25),Q(.66,-.78),Q(.62,-.45),Q(.05,-.45)],(p-.45)/.5,3,OCKER);
  zug([Q(0,-1.75),Q(.28,-1.86),Q(0,-1.95)],(p-.8)/.3,2.5,OCKER);x.restore()}
 function wellen(cx,y,w,z,q,n=3){for(let i=0;i<n;i++){const Y=y+i*26,pts=[];for(let k=0;k<=40;k++){const X=cx-w/2+k*w/40;pts.push([X,Y+Math.sin(k*.9+z*2.4+i)*5])}zug(pts,q-i*.12,2,`rgba(150,200,240,${.55-i*.12})`)}}
 function along(pts,f){let L=[],S=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);L.push(d);S+=d}let r=cl(f)*S;
  for(let i=0;i<L.length;i++){if(r<=L[i]){const u=L[i]?r/L[i]:0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*u,pts[i][1]+(pts[i+1][1]-pts[i][1])*u]}r-=L[i]}return pts[pts.length-1]}
 // ---------- Sperre: Kogge fährt an, Schlagbaum senkt sich vor der Stadt (Hann. Münden) ----------
 EXTRA.sperre=function(o,t){const a=fenster(t,o.t0,o.t1,.2,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+600;
  x.save();x.globalAlpha=a;hofText(cx,cy-20,820,600,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-360,40,z/.6,OCKER);ls(0)}
  x.save();x.translate(cx,cy);x.scale(1.5,1.5);x.translate(-cx,-cy);wellen(cx,cy+40,820,z,z/.7);
  for(const [dx,s,d] of[[200,96,.1],[300,80,.2],[390,90,.3]])giebel(cx+dx,cy-60,s,'rgba(255,255,255,.85)',3,cl((z-d)/.7));
  const sp=t-(o.sperre||o.t0+1.3),bx=cx+120;zug([[bx,cy+30],[bx,cy-90]],(z-.2)/.5,4,OCKER);
  const r=cl(sp/.5),ang=-Math.PI/2*(1-eo(r));x.save();x.translate(bx,cy-80);x.rotate(ang+Math.PI);x.globalAlpha*=cl((z-.5)/.3);x.strokeStyle=OCKER;x.lineWidth=6;x.lineCap='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;x.beginPath();x.moveTo(0,0);x.lineTo(170,0);x.stroke();
   for(let i=1;i<3;i++){x.beginPath();x.moveTo(i*60,-7);x.lineTo(i*60+24,7);x.stroke()}x.restore();
  const f=eo(cl(z/1.6)),sx=cx-480+f*(bx-250-(cx-480)),halt=cl(sp/.4);kogge(sx,cy+20,80,z/.4,'rgba(255,255,255,.9)',Math.sin(z*2.2)*.03+(halt>0&&halt<1?-.04*Math.sin(halt*Math.PI):0));x.restore();
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||104),cx,cy+330,100,(t-(o.tz||o.t0+1.8))/.8);
  x.restore()};
 // ---------- Namenszeile: dezente Bauchbinde, Ocker-Linie zeichnet sich (optional Zeiger auf die Person), Name steigt aus der Linie ----------
 EXTRA.namenszeile=function(o,t){const a=fenster(t,o.t0,o.t1,.25,.4);if(a<=0)return;const z=t-o.t0,X=o.x||W/2,Y=o.y||SAFE_T+420,al=o.al||'center',zd=o.zeiger?.45:0;
  x.save();x.globalAlpha=a;let fs=o.gross||118;x.font=COR(fs);while(br(o.ad)>W-2*MX-40&&fs>70){fs-=4;x.font=COR(fs)}
  const w=br(o.ad);x.font=MAN(600,32);ls(10);const wr=o.rolle?br(o.rolle):0;ls(0);const lw=Math.max(w,wr)+40,L0=al==='left'?X-14:X-lw/2,cx=al==='left'?L0+lw/2:X;
  hofText(cx,Y+10,lw/2+200,(o.ust?300:240),.62);
  if(o.zeiger){const [px,py]=o.zeiger,q=eio(cl(z/.55)),ex=L0,ey=Y+28;x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;
   x.globalAlpha*=cl(z/.25);x.strokeStyle=OCKER;x.lineWidth=3;x.beginPath();x.arc(px,py,10+6*eo(cl(z/.4)),0,7);x.stroke();x.fillStyle=OCKER;x.beginPath();x.arc(px,py,4,0,7);x.fill();
   x.strokeStyle='rgba('+AKRGB+',.9)';x.lineWidth=2.5;x.beginPath();x.moveTo(px,py);x.lineTo(px+(ex-px)*q,py+(ey-py)*q);x.stroke();x.restore()}
  const hp=(z-zd-.1)/.8;if(al==='left'){x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=6;x.fillStyle=OCKER;x.fillRect(L0,Y+27,lw*eio(cl(hp)),3);x.restore()}else haar(X,Y+27,lw,hp,OCKER,3);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,30),al==='left'?X+3:X+7,Y-fs-12,40,(z-zd-.1)/.6,'rgba(255,255,255,.82)',al);ls(0)}
  zeileMaske(o.ad,COR(fs),X,Y,fs,(z-zd-.25)/.8,WEISS,al);
  if(o.rolle){ls(10);zeileMaske(o.rolle,MAN(600,32),al==='left'?X+3:X+5,Y+92,42,(z-zd-.55)/.7,OCKER,al);ls(0)}
  x.restore()};
 // ---------- Name: zwei Schreibweisen, Fragezeichen, Kommentar-Blase ----------
 EXTRA.name=function(o,t){const a=fenster(t,o.t0,o.t1,.25,.4);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+470;
  x.save();x.globalAlpha=a;hofText(cx,cy+90,820,560,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-170,40,z/.6,OCKER);ls(0)}
  let fs=128;x.font=COR(fs);while(br(o.n1)>W-2*MX-80&&fs>80){fs-=4;x.font=COR(fs)}
  zeileMaske(o.n1,COR(fs),cx,cy,fs,(z-.1)/.8);
  const od=t-(o.oder||o.t0+1.5);ls(10);zeileMaske('ODER',MAN(600,30),cx+5,cy+100,40,od/.5,OCKER);ls(0);
  haar(cx-170,cy+88,140,od/.6,'rgba('+AKRGB+',.7)',2);haar(cx+170,cy+88,140,od/.6,'rgba('+AKRGB+',.7)',2);
  zeileMaske(o.n2,COR(fs),cx,cy+240,fs,(t-(o.z2||o.t0+1.7))/.8);
  const fr=-1;if(fr>0){x.save();x.globalAlpha*=cl(fr/.5);x.font=COR(150);x.fillStyle=OCKER;x.textAlign='center';const s=1+.06*Math.sin(fr*3);x.translate(cx+W*.36,cy+130);x.scale(s,s);weich(()=>x.fillText('?',0,0),.8);x.restore()}
  const km=t-(o.kommentar||o.t0+3.9);if(km>0){const by=cy+390,q=eo(cl(km/.5));x.save();x.globalAlpha*=q;x.translate(cx,by+(1-q)*20);
   x.strokeStyle=WEISS;x.lineWidth=3;x.lineJoin='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;x.beginPath();rr(-400,-60,800,120,60);x.stroke();
   x.beginPath();x.moveTo(-300,60);x.lineTo(-336,100);x.lineTo(-256,60);x.stroke();
   x.font=MAN(600,38);ls(4);x.fillStyle=WEISS;x.textAlign='center';x.fillText('SCHREIB ES IN DIE KOMMENTARE',0,14);ls(0);x.restore()}
  x.restore()};
 // ---------- Flüsse: Werra + Fulda fließen zusammen, Weser entsteht (Hann. Münden) ----------
 EXTRA.fluesse=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+600;
  const [lo0,la0]=o.mitte,k=o.mass||2500,cs=Math.cos(la0*Math.PI/180),P=([lo,la])=>[cx+(lo-lo0)*k*cs,cy-(la-la0)*k];
  const Wr=o.werra.map(P),Fu=o.fulda.map(P),We=o.weser.map(P),bl='rgba(140,195,240,.9)';
  x.save();x.globalAlpha=a;hofText(cx,cy+20,860,800,.9);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-420,40,z/.6,OCKER);ls(0)}
  zug(Wr,z/1.1,5,bl);zug(Fu,(z-.15)/1.1,5,bl);const ws=z-1.15;zug(We,ws/1,8,'rgba(150,205,245,.95)');
  for(const [pts,ph0,st] of[[Wr,0,.2],[Fu,.3,.35],[We,.6,1.4]])for(let i=0;i<6;i++){const q=cl((z-st-.6)/.5);if(q<=0)continue;const f=(z*.28+i/6+ph0)%1;const [X,Y]=along(pts,f);x.save();x.globalAlpha*=q*Math.sin(f*Math.PI)*.9;x.fillStyle='#fff';x.beginPath();x.arc(X,Y,4,0,7);x.fill();x.restore()}
  const lw=(pts,f)=>along(pts,f);etikett('WERRA',lw(Wr,.25)[0]+80,lw(Wr,.25)[1],(z-.6)/.5,'rgba(170,215,245,.95)',26);
  etikett('FULDA',lw(Fu,.25)[0]-80,lw(Fu,.25)[1],(z-.7)/.5,'rgba(170,215,245,.95)',26);etikett('WESER',lw(We,.6)[0]+95,lw(We,.6)[1],(ws-.4)/.5,'rgba(170,215,245,1)',30);
  const [HX,HY]=P(o.ort),hq=cl((z-1)/.5);if(hq>0){x.save();x.globalAlpha*=hq;x.fillStyle=OCKER;x.beginPath();x.arc(HX,HY,13,0,7);x.fill();x.strokeStyle=OCKER;x.lineWidth=3;
   for(let j=0;j<2;j++){const ph=(z*.5+j/2)%1;x.globalAlpha=a*hq*(1-ph)*.8;x.beginPath();x.arc(HX,HY,18+ph*60,0,7);x.stroke()}x.restore();etikett((o.ortname||V.stadt).toUpperCase(),HX-30,HY+52,hq,OCKER,24,'right')}
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||84),cx,cy+440,84,(t-(o.tz||o.t0+1.6))/.8);
  x.restore()};
 // ---------- Stapelrecht: Kogge legt an, Kisten an Land, 3 Tage Markt, weiterfahren, Stadt wird reich ----------
 EXTRA.stapel=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+560;
  const an=o.anlegen,au=o.ausladen,tg=o.tage,we=o.weiter,re=o.reich;
  x.save();x.globalAlpha=a;hofText(cx,cy+40,880,700,.9);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-390,40,z/.6,OCKER);ls(0)}
  // Stadt + Kai
  x.save();x.translate(cx,cy-40);x.scale(1.45,1.45);x.translate(-cx,-cy+40);
  for(const [dx,s,d] of[[-330,84,.1],[-200,100,.2],[-60,86,.3],[80,104,.4],[220,90,.5],[350,80,.6]])giebel(cx+dx,cy-120,s,'rgba(255,255,255,.85)',3,cl((z-d)/.7));
  zug([[cx-470,cy-40],[cx+470,cy-40]],(z-.2)/.7,3,'rgba(255,255,255,.7)');
  wellen(cx,cy+60,1000,z,(z-.1)/.7);
  // Kogge: kommt von links, liegt am Kai, fährt nach rechts weiter
  const kx=t<we?cx-560+eo(cl(z/(an-o.t0)))*(560-0):cx+eio(cl((t-we)/1.6))*620,ky=cy+50,wa=Math.sin(z*2.2)*.025;
  const kq=t<we+1.2?1:cl(1-(t-we-1.2)/.4);x.save();x.globalAlpha*=kq;kogge(kx,ky,76,z/.4,'rgba(255,255,255,.92)',wa);x.restore();
  // Kisten: vom Schiff an Land (Bögen), dann verkauft (Münzen)
  const boxes=[[-120,-74],[-40,-74],[40,-74]];boxes.forEach(([bx,by],i)=>{const p=cl((t-au-i*.3)/.55);if(p<=0)return;const sold=tg?cl((t-tg[i]-.2)/.4):0;
   const sx=kx-30+i*20,sy=ky-50,ex=cx+bx,ey=cy+by,X=sx+(ex-sx)*eio(p),Y=sy+(ey-sy)*eio(p)-Math.sin(p*Math.PI)*120;
   x.save();x.globalAlpha*=1-sold;x.strokeStyle=OCKER;x.lineWidth=3;x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;x.strokeRect(X-28,Y-56,56,56);x.beginPath();x.moveTo(X-28,Y-56);x.lineTo(X+28,Y);x.moveTo(X+28,Y-56);x.lineTo(X-28,Y);x.stroke();x.restore();
   if(sold>0){x.save();x.globalAlpha*=Math.sin(sold*Math.PI)+(sold>=1?0:0);x.fillStyle=OCKER;x.beginPath();x.arc(ex,ey-28-sold*60,14,0,7);x.fill();x.restore()}});
  x.restore();
  // Tageszähler
  if(tg){const q=cl((t-tg[0]+.5)/.5)*cl((we+.6-t)/.4);if(q>0){x.save();x.globalAlpha*=q;tg.forEach((ti,i)=>{const X=cx+250+i*80,Y=cy-300,d=cl((t-ti)/.5);
    x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=2;x.beginPath();x.arc(X,Y,24,0,7);x.stroke();if(d>0){x.fillStyle=OCKER;x.beginPath();x.moveTo(X,Y);x.arc(X,Y,24,-Math.PI/2,-Math.PI/2+Math.PI*2*d);x.closePath();x.fill()}});
    etikett('3 TAGE MARKT',cx+330,cy-235,1,OCKER,24);x.restore()}}
  // Reichtum: Münzen steigen über der Stadt
  const rq=t-re;if(rq>0)for(let i=0;i<14;i++){const ph=(rq*.35+i/14)%1,X=cx-560+((i*137)%1120),Y=cy-200-ph*240;x.save();x.globalAlpha*=cl(rq/.6)*Math.sin(ph*Math.PI)*.9;x.strokeStyle=OCKER;x.lineWidth=3;
   x.beginPath();x.ellipse(X,Y,18*Math.abs(Math.cos(rq*2+i)),18,0,0,7);x.stroke();x.restore()}
  // Schritt-Zeilen
  const S=[[an,'Anlegen.'],[au,'Alles ausladen.'],[tg[0]-.4,'Drei Tage verkaufen.'],[we,'Erst dann weiter.'],[re,'Die Stadt wurde reich.']];
  S.forEach(([s0,txt],i)=>{const e=i<S.length-1?S[i+1][0]:o.t1+1;if(t<s0-.05||t>e+.2)return;const out=cl((t-e)/.2);x.save();x.globalAlpha*=1-out;
   zeileMaske(txt,COR(i===4?104:96),cx,cy+400,96,(t-s0)/.6,i===4?OCKER:WEISS);x.restore();
   ls(8);etikett(i<4?`SCHRITT ${i+1}`:'ÜBER JAHRHUNDERTE',cx,cy+270,cl((t-s0)/.4)*(1-out),'rgba('+AKRGB+',.9)',26);ls(0)});
  x.restore()};

 // ================= HOTELTIPPS (gleiche Typo, Akzent aus veri.json "akzent") =================
 function frachter(cx,cy,s,p,col){if(p<=0)return;x.save();x.globalAlpha*=cl(p);x.translate(cx,cy);x.strokeStyle=col;x.lineWidth=3;x.lineJoin=x.lineCap='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;
  x.beginPath();x.moveTo(-s*.6,-s*.1);x.lineTo(s*.6,-s*.1);x.lineTo(s*.5,s*.12);x.lineTo(-s*.54,s*.12);x.closePath();x.stroke();
  for(let k=0;k<3;k++)x.strokeRect(-s*.46+k*s*.22,-s*.28,s*.19,s*.17);x.strokeRect(s*.24,-s*.44,s*.18,s*.33);x.restore()}
 function stern(cx,cy,r,q){if(q<=0)return;x.save();x.globalAlpha*=cl(q);x.fillStyle=OCKER;x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=8;x.beginPath();
  for(let i=0;i<10;i++){const r2=i%2?r*.45:r,an=-Math.PI/2+i*Math.PI/5;x.lineTo(cx+Math.cos(an)*r2,cy+Math.sin(an)*r2)}x.closePath();x.fill();x.restore()}
 // Hook: Schiffe stauen sich, zwei Zeilen
 EXTRA.hook=function(o,t){const a=fenster(t,o.t0,o.t1,.2,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+560;
  x.save();x.globalAlpha=a;hofText(cx,cy-20,880,640,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-270,40,z/.6,OCKER);ls(0)}
  const n=o.schiffe||6;for(let i=0;i<n;i++){const q=eo((z-.1-i*.1)/.7);frachter(cx-(n-1)*75+i*150-(1-q)*80+Math.sin(z*1.5+i)*3,cy-150,96,q,i===n-1?OCKER:'rgba(255,255,255,.9)')}
  haar(cx,cy-128,900,(z-.1)/1,'rgba(255,255,255,.35)',2);
  let fs=o.gross||132;x.font=COR(fs);while(br(o.z1)>W-2*MX-40&&fs>80){fs-=4;x.font=COR(fs)}
  zeileMaske(o.z1,COR(fs),cx,cy+40,fs,(z-.3)/.8);
  if(o.z2){let f2=o.gross2||96;x.font=COR(f2);while(br(o.z2)>W-2*MX-40&&f2>60){f2-=4;x.font=COR(f2)}zeileMaske(o.z2,COR(f2),cx,cy+40+fs*.95,f2,(t-(o.tz||o.t0+1.9))/.8,OCKER)}
  x.restore()};
 // Hotelkarte: Name, Ort, Sterne
 EXTRA.hotel=function(o,t){const a=fenster(t,o.t0,o.t1,.25,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+430;
  x.save();x.globalAlpha=a;hofText(cx,cy+40,840,640,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-190,40,z/.6,OCKER);ls(0)}
  let fs=o.gross||180;x.font=COR(fs);while(br(o.name)>W-2*MX-60&&fs>90){fs-=6;x.font=COR(fs)}
  zeileMaske(o.name,COR(fs),cx,cy,fs,(z-.1)/.8);
  if(o.ort)zeileMaske(o.ort,COR(84),cx,cy+105,90,(z-.4)/.8);
  haar(cx,cy+150,300,(z-.6)/.8,OCKER,3);
  const ts=o.ts||o.t0+1.2,n=o.sterne||0,sp=74,x0=cx-(n-1)*sp/2;for(let i=0;i<n;i++)stern(x0+i*sp,cy+228,30*(.6+.4*eo((t-ts-i*.15)/.4)),(t-ts-i*.15)/.4);
  if(o.unter){ls(8);zeileMaske(o.unter.toUpperCase(),MAN(600,34),cx+4,cy+330,44,(t-ts-.5)/.7);ls(0)}
  x.restore()};
 // Ausstattung: Liste mit Haken, Punkt für Punkt im Takt der Stimme
 // ---------- Guide-Werbung: Werbekennzeichnung, Titel, Eckdaten, „Schreib GUIDE“-Pille, Link (Untertitel bleiben sichtbar) ----------
 EXTRA.guide=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.3);if(a<=0)return;const z=t-o.t0,cy=o.y||1420;
  x.save();x.globalAlpha=a;hofText(W/2,cy+40,720,380,.75);
  ls(12);zeileMaske(o.ust||'WERBUNG · EIGENES PRODUKT',MAN(600,30),W/2+6,cy-190,38,z/.6,OCKER);ls(0);
  zeileMaske(o.titel,COR(128),W/2,cy-60,120,(z-.15)/.8);
  haar(W/2,cy-10,260,(z-.5)/.7,OCKER,3);
  ls(3);zeileMaske(o.zeile,MAN(500,40),W/2+2,cy+62,46,(z-.7)/.7,'rgba(255,255,255,.92)');ls(0);
  if(o.pille){const p=cl((t-o.tp)/.45);if(p>0){x.save();x.globalAlpha=a*p;x.font=MAN(700,44);ls(2);const tw=br(o.pille),pw=tw+120,ph=100,py=cy+120+(1-eo(p))*24;
   x.fillStyle=OCKER;rr(W/2-pw/2,py,pw,ph,50);x.fill();x.fillStyle='#14203A';x.textAlign='center';x.fillText(o.pille,W/2+1,py+64);x.restore();ls(0)}}
  if(o.link){ls(2);zeileMaske(o.link,MAN(600,36),W/2+1,cy+300,42,(t-o.tl)/.6,WEISS);ls(0)}
  x.restore()};
 // ---------- Bögen: zwei gestreifte Bögen nebeneinander (z. B. Aachen ↔ Córdoba), dann Frage ----------
 function bogen(cx,cy,R,p,hufe){const n=13,r=R*.66,a0=Math.PI+(hufe?.32:0),a1=-(hufe?.32:0),d=(a0-a1)/n;x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=14;
  for(let i=0;i<n;i++){const q=eo(cl(p*n*1.15-i*.9));if(q<=0)continue;const s=a0-i*d,e=s-d*q;x.beginPath();x.arc(cx,cy,R,-s,-e);x.arc(cx,cy,r,-e,-s,true);x.closePath();
   x.fillStyle=i%2?'rgba(246,238,222,.95)':'rgba(176,62,44,.95)';x.fill()}
  x.restore();const lp=cl(p*1.4-.2),ly=R*.95;zug([[cx-(R+r)/2*(hufe?.94:1),cy+(hufe?R*.2:0)],[cx-(R+r)/2*(hufe?.94:1),cy+ly]],lp,6,'rgba(255,255,255,.85)');zug([[cx+(R+r)/2*(hufe?.94:1),cy+(hufe?R*.2:0)],[cx+(R+r)/2*(hufe?.94:1),cy+ly]],lp,6,'rgba(255,255,255,.85)')}
 EXTRA.boegen=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cy=o.y||SAFE_T+560,dx=270,R=190;
  x.save();x.globalAlpha=a;hofText(W/2,cy+60,900,720,.8);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,cy-300,40,z/.6,OCKER);ls(0)}
  (o.seiten||[]).forEach(([name,jahr,hufe],i)=>{const cx=W/2+(i?dx:-dx),q=(z-.2-i*.55)/1.3;bogen(cx,cy,R,q,hufe);
   zeileMaske(name,COR(84),cx,cy+R*.95+110,80,(z-.6-i*.55)/.7);ls(6);zeileMaske(jahr,MAN(600,34),cx+3,cy+R*.95+175,40,(z-.8-i*.55)/.7,OCKER);ls(0)});
  if(o.mitte){const p=cl((z-1.1)/.6);x.save();x.globalAlpha=a*p;x.font=COR(90);x.fillStyle='rgba(255,255,255,.9)';x.textAlign='center';x.fillText(o.mitte,W/2,cy+20);x.restore()}
  if(o.frage){const q=(t-o.tz)/.7;if(q>0){haar(W/2,cy+R*.95+240,260,q,OCKER,3);zeileMaske(o.frage,COR(150),W/2,cy+R*.95+400,150,q,OCKER)}}
  x.restore()};
 EXTRA.liste=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,y0=o.y||SAFE_T+330,lh=o.lh||120,n=o.punkte.length,fs=o.gross||92;
  x.save();x.globalAlpha=a;hofText(cx,y0+lh*(n-1)/2-30,800,lh*n+300,.8);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,y0-130,40,z/.6,OCKER);ls(0)}
  x.font=COR(fs);const mw=Math.max(...o.punkte.map(p=>br(p[1]))),X=cx-(mw+96)/2;
  o.punkte.forEach(([tt,txt],i)=>{const q=(t-tt)/.6;if(q<=0)return;const y=y0+i*lh;
   zug([[X+4,y-30],[X+22,y-12],[X+54,y-52]],q*1.5,5,OCKER);zeileMaske(txt,COR(fs),X+96,y,fs,q,WEISS,'left')});
  x.restore()};
 // ---------- Schlossberg: Häuser klettern den steilen Hang hinauf, oben zeichnet sich das Schloss (Marburg) ----------
 EXTRA.schlossberg=function(o,t){const a=fenster(t,o.t0,o.t1,.4,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+660,S=o.s||300;
  const P=(dx,dy)=>[cx+dx*S,cy+dy*S],gr='rgba(255,255,255,.88)';
  x.save();x.globalAlpha=a;hofText(cx,cy+40,920,1080,.9);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-S*1.62,40,z/.6,OCKER);ls(0)}
  const H=[[-1.6,.95],[-1.1,.8],[-.6,.5],[-.15,.12],[.2,-.28],[.55,-.45],[.9,-.36],[1.25,.25],[1.6,.95]];
  const gy=X=>{for(let i=1;i<H.length;i++)if(X<=H[i][0]){const u=(X-H[i-1][0])/(H[i][0]-H[i-1][0]);return H[i-1][1]+(H[i][1]-H[i-1][1])*u}return .95};
  zug(H.map(([X,Y])=>P(X,Y)),z/1.0,4,'rgba(150,205,125,.92)');
  for(let i=0;i<6;i++){const X=-1.3+i*.29,y=gy(X)+.02,h=.15,q=(z-.5-i*.13)/.5;
   zug([P(X-.1,y),P(X-.1,y-h),P(X,y-h-.12),P(X+.1,y-h),P(X+.1,y)],q,2.5,gr);zug([P(X,y-.05),P(X,y-.1)],q-.5,2,OCKER)}
  const b=t-(o.schloss||o.t0+1.4),y0=-.42;
  zug([P(.3,y0),P(.3,y0-.34),P(.8,y0-.34),P(.8,y0)],b/.8,3.5,gr);
  zug([P(.3,y0-.34),P(.4,y0-.5),P(.6,y0-.5),P(.68,y0-.42)],(b-.35)/.6,3.5,gr);
  zug([P(.66,y0-.34),P(.66,y0-.66),P(.73,y0-.8),P(.8,y0-.66),P(.8,y0-.34)],(b-.5)/.7,3.5,OCKER);
  for(let i=0;i<3;i++){const X=.38+i*.1;zug([P(X,y0-.12),P(X,y0-.22)],(b-.9-i*.06)/.3,2.5,OCKER)}
  const pf=cl((b-1)/.4);if(pf>0){x.save();x.globalAlpha*=pf;x.fillStyle=OCKER;const [FX,FY]=P(.73,y0-.8);x.fillRect(FX-1.5,FY-48,3,48);x.beginPath();x.moveTo(FX+1.5,FY-48);x.lineTo(FX+34,FY-38+Math.sin(z*4)*3);x.lineTo(FX+1.5,FY-28);x.fill();x.restore()}
  etikett(o.l1||'OBERSTADT',...P(-1.0,1.2),(z-1.2)/.5,WEISS,24);etikett(o.l2||'SCHLOSS',...P(.55,1.2),(b-1)/.5,'rgba(160,215,135,.95)',24);
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||100),cx,cy+S*1.2+150,100,(t-(o.tz||o.t0+2))/.8);
  x.restore()};
 // ---------- Buch: Märchenbuch schlägt sich auf, Seiten blättern, Funken steigen auf ----------
 EXTRA.buch=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+640,S=o.s||270;
  const P=(dx,dy)=>[cx+dx*S,cy+dy*S],gr='rgba(255,255,255,.88)';
  x.save();x.globalAlpha=a;hofText(cx,cy+90,920,940,.88);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-S*1.4,40,z/.6,OCKER);ls(0)}
  const kante=(sg,top,f=1,lift=0)=>{const p=[];for(let i=0;i<=20;i++){const u=i/20;p.push(P(sg*u*1.5*f,(top?-.75:.35)-.12*Math.sin(u*Math.PI)-lift*Math.sin(u*Math.PI/2)))}return p};
  zug([P(0,.35),P(0,-.75)],z/.5,4,gr);
  for(const sg of[-1,1]){const tp=kante(sg,1),bt=kante(sg,0);zug([...tp,bt[20],...bt.slice().reverse()],(z-.15)/1.1,3.5,gr);
   for(let k=0;k<5;k++){const yy=-.52+k*.17;zug([P(sg*.2,yy),P(sg*1.3,yy)],(z-.9-k*.08)/.4,2,'rgba(255,255,255,.45)')}}
  for(const bz of(o.blaetter||[])){const p=(t-bz)/.8;if(p<=0||p>=1)continue;const f=Math.cos(Math.PI*eio(p)),li=.3*Math.sin(Math.PI*p);zug([...kante(1,1,f,li),P(1.5*f,.35-li*.6),P(0,.35)],1,3,OCKER)}
  const fk=t-(o.funke||o.t0+2.5);if(fk>0)for(let i=0;i<9;i++){const ph=(fk*.35+i/9)%1,X=(Math.sin(i*2.3)*.9),Y=-.9-ph*1.0;x.save();x.globalAlpha*=cl(fk/.6)*Math.sin(Math.PI*ph);x.strokeStyle=OCKER;x.lineWidth=2.5;const [SX,SY]=P(X,Y),r=9+4*Math.sin(i);x.beginPath();x.moveTo(SX-r,SY);x.lineTo(SX+r,SY);x.moveTo(SX,SY-r);x.lineTo(SX,SY+r);x.stroke();x.restore()}
  if(o.z1)zeileMaske(o.z1,COR(o.tgross||96),cx,cy+S*.4+180,96,(t-(o.tz1||o.t0+1))/.8);
  if(o.z2)zeileMaske(o.z2,COR(o.tgross2||76),cx,cy+S*.4+290,76,(t-(o.tz2||o.t0+3.5))/.8,OCKER);
  x.restore()};
 // Weg: Hotel → Ziel, Minuten, Verkehrsmittel, Notizen
 EXTRA.weg=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+520;
  x.save();x.globalAlpha=a;hofText(cx,cy+40,900,820,.85);
  const tm=o.tm||o.t0+.2,xa=cx-320,xb=cx+320,yr=cy-250,p=eio((t-tm)/1.3);
  x.save();x.globalAlpha*=cl(z/.5);x.fillStyle=WEISS;x.beginPath();x.arc(xa,yr,10,0,7);x.fill();x.restore();etikett('HOTEL',xa,yr+58,z/.5,'rgba(255,255,255,.85)',24);
  if(p>0){x.save();x.setLineDash([2,18]);x.lineCap='round';x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=6;x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;x.beginPath();x.moveTo(xa+24,yr);x.lineTo(xa+24+(xb-xa-48)*p,yr);x.stroke();x.restore()}
  const an=cl((t-tm-1.2)/.4);if(an>0){const pu=((t-tm)*1.1)%1;x.save();x.globalAlpha*=an;x.fillStyle=OCKER;x.beginPath();x.arc(xb,yr,13,0,7);x.fill();x.strokeStyle='rgba('+AKRGB+','+(.7*(1-pu))+')';x.lineWidth=2.5;x.beginPath();x.arc(xb,yr,13+28*pu,0,7);x.stroke();x.restore();etikett((o.kurz||o.ziel).toUpperCase(),xb,yr+58,an,'rgba(255,255,255,.85)',24)}
  zeileMaske(o.min,COR(o.gross||210),cx,cy-20,200,(t-tm)/.8);
  ls(10);zeileMaske(o.wie.toUpperCase(),MAN(600,34),cx+5,cy+60,44,(t-tm-.3)/.7,OCKER);ls(0);
  haar(cx,cy+100,260,(t-tm-.5)/.8,OCKER,3);
  zeileMaske(o.ziel,COR(o.zgross||112),cx,cy+220,112,(t-(o.tz||o.t0+.6))/.8);
  (o.notiz||[]).forEach((nz,i)=>zeileMaske(nz[1],COR(64),cx,cy+310+i*78,70,(t-nz[0])/.7));
  x.restore()};
 // ---------- Mauer: geschlossener Mauerring mit vier Tortürmen, Giebel innen (Bad Münstereifel) ----------
 EXTRA.mauer=function(o,t){const a=fenster(t,o.t0,o.t1,.2,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+560,rx=o.rx||330,ry=o.ry||210;
  x.save();x.globalAlpha=a;hofText(cx,cy+60,900,700,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-ry-120,40,z/.6,OCKER);ls(0)}
  const ring=[];for(let k=0;k<=72;k++){const w=k/72*Math.PI*2-Math.PI/2,r=1+.05*Math.sin(w*3+.7)+.03*Math.cos(w*5);ring.push([cx+Math.cos(w)*rx*r,cy+Math.sin(w)*ry*r])}
  zug(ring,z/1.3,5,'rgba(255,255,255,.9)');
  const inn=ring.map(([X,Y])=>[cx+(X-cx)*.93,cy+(Y-cy)*.93]);zug(inn,(z-.2)/1.3,2,'rgba(255,255,255,.45)');
  [[-Math.PI/2,0],[0,1],[Math.PI/2,2],[Math.PI,3]].forEach(([w,i])=>{const q=cl((z-.5-i*.18)/.4);if(q<=0)return;const r=1+.05*Math.sin(w*3+.7)+.03*Math.cos(w*5),X=cx+Math.cos(w)*rx*r,Y=cy+Math.sin(w)*ry*r;
   x.save();x.globalAlpha*=q;x.translate(X,Y);x.scale(.6+.4*eo(q),.6+.4*eo(q));x.fillStyle='rgba(10,16,28,.9)';x.strokeStyle=OCKER;x.lineWidth=4;x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;
   x.beginPath();x.rect(-22,-34,44,52);x.fill();x.stroke();x.beginPath();x.moveTo(-26,-34);x.lineTo(0,-62);x.lineTo(26,-34);x.stroke();x.beginPath();x.arc(0,18,11,Math.PI,0);x.stroke();x.restore()});
  for(const [dx,dy,sz,d] of[[-130,20,86,.7],[-30,-10,100,.8],[85,25,80,.9],[170,-5,70,1]])giebel(cx+dx,cy+dy,sz,'rgba(255,255,255,.8)',3,cl((z-d)/.7));
  if(o.z1)zeileMaske(o.z1,COR(o.gross||118),cx,cy+ry+190,110,(t-(o.tz1||o.t0+.6))/.8);
  if(o.z2)zeileMaske(o.z2,COR(o.gross2||96),cx,cy+ry+300,96,(t-(o.tz2||o.t0+2.6))/.8,OCKER);
  x.restore()};
 // ---------- Flut: Datum, Wasser steigt über die Giebel, Brücke reißt (Bad Münstereifel 2021) ----------
 function bruecke(X0,X1,Y,p,col,riss=0){const m=(X0+X1)/2,h=(X1-X0)*.28;
  const halb=(s,e,dir)=>{x.save();const px=dir<0?X0:X1;x.translate(px,Y);x.rotate(dir*riss*.35);x.translate(-px,-Y+riss*60);x.globalAlpha*=1-riss*.6;
   const pts=[];for(let k=0;k<=12;k++){const u=s+(e-s)*k/12,X=X0+(X1-X0)*u;pts.push([X,Y-Math.sin(u*Math.PI)*h])}zug(pts,p,4,col);zug([[X0+(X1-X0)*s,Y-h-14],[X0+(X1-X0)*e,Y-h-14]],p-.2,3,col);x.restore()};
  if(riss<=0){halb(0,1,0)}else{halb(0,.47,-1);halb(.53,1,1)}}
 EXTRA.flut=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+600;
  x.save();x.globalAlpha=a;hofText(cx,cy-40,880,720,.85);
  ls(14);zeileMaske(o.ust||'',MAN(600,32),cx+7,cy-430,40,z/.6,OCKER);ls(0);
  zeileMaske(o.datum,COR(o.dgross||150),cx,cy-270,140,(z-.15)/.8);
  const fz=t-(o.flut||o.t0+2),hb=(o.brueckeT||o.t0+5);
  for(const [dx,sz,d] of[[40,92,0],[150,108,.1],[265,90,.2],[365,80,.3]])giebel(cx+dx,cy-30,sz,'rgba(255,255,255,.85)',3,cl((z-.4-d)/.7));
  bruecke(cx-400,cx-140,cy+40,(z-.5)/.8,'rgba(255,255,255,.85)',eo(cl((t-hb)/.9)));
  const lv=eio(cl(fz/2.2));if(lv>0){const top=cy+90-lv*150;wellen(cx,top,860,fz*1.4,lv*1.4,4);
   const m=cl((fz-1.6)/.6);if(m>0){x.save();x.globalAlpha*=m;x.setLineDash([14,10]);x.strokeStyle=OCKER;x.lineWidth=3;x.beginPath();x.moveTo(cx-430,top-12);x.lineTo(cx+430,top-12);x.stroke();x.restore();etikett(o.marke||'PEGEL',cx+430,top-30,m,OCKER,22,'right')}}
  if(o.fluss)etikett(o.fluss,cx-270,cy+150,(t-(o.flussT||hb-.4))/.5,'rgba(170,210,240,.95)',26);
  if(o.titel)zeileMaske(o.titel,COR(o.tgross||112),cx,cy+300,110,(t-(o.tz||o.t0+3.6))/.8,OCKER);
  x.restore()};
 // ---------- Aufbau: Brücke entsteht neu in Gold, Schutzmauer zieht sich am Ufer entlang ----------
 EXTRA.aufbau=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+560;
  x.save();x.globalAlpha=a;hofText(cx,cy+20,880,640,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-300,40,z/.6,OCKER);ls(0)}
  wellen(cx,cy+70,820,z,z/.8,2);
  bruecke(cx-330,cx+330,cy+40,(t-(o.brT||o.t0+.2))/1.2,OCKER);
  const sw=(t-(o.schutzT||o.t0+2))/.9;zug([[cx-410,cy+40],[cx-410,cy-30]],sw*3,4,'rgba(255,255,255,.85)');zug([[cx+410,cy+40],[cx+410,cy-30]],sw*3-.3,4,'rgba(255,255,255,.85)');
  zug([[cx-410,cy-30],[cx-345,cy-30]],sw*2-.6,4,'rgba(255,255,255,.85)');zug([[cx+345,cy-30],[cx+410,cy-30]],sw*2-.6,4,'rgba(255,255,255,.85)');
  if(o.z1)zeileMaske(o.z1,COR(o.gross||118),cx,cy+240,110,(t-(o.tz1||o.t0+.4))/.8);
  (o.marken||[]).forEach(([tt,txt],i)=>{ls(10);zeileMaske(txt,MAN(600,32),cx+5,cy+330+i*58,40,(t-tt)/.6,i?WEISS:OCKER);ls(0)});
  x.restore()};
 // ---------- Korsar: Festung mit Zinnen, Segelschiff läuft aus, zwei Zeilen (Ulcinj, Hotel Pirate) ----------
 function segler(cx,cy,s,p,col){if(p<=0)return;x.save();x.globalAlpha*=cl(p);x.translate(cx,cy);x.strokeStyle=col;x.lineWidth=3.5;x.lineJoin=x.lineCap='round';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;
  x.beginPath();x.moveTo(-s*.62,-s*.08);x.quadraticCurveTo(-s*.1,s*.2,s*.62,-s*.1);x.lineTo(s*.48,-s*.08);x.lineTo(-s*.5,-s*.08);x.stroke();
  x.beginPath();x.moveTo(-s*.05,-s*.08);x.lineTo(-s*.05,-s*.95);x.stroke();
  x.beginPath();x.moveTo(-s*.5,-s*.22);x.quadraticCurveTo(-s*.05,-s*.5,s*.45,-s*1.02);x.quadraticCurveTo(s*.2,-s*.5,-s*.5,-s*.22);x.stroke();
  x.beginPath();x.moveTo(-s*.05,-s*.95);x.lineTo(s*.2,-s*.88+Math.sin(p*9)*3);x.lineTo(-s*.05,-s*.81);x.stroke();x.restore()}
 EXTRA.korsar=function(o,t){const a=fenster(t,o.t0,o.t1,.2,.45);if(a<=0)return;const z=t-o.t0,cx=W/2,cy=o.y||SAFE_T+520,gy=cy-130,gr='rgba(255,255,255,.88)';
  x.save();x.globalAlpha=a;hofText(cx,cy-20,900,700,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-400,40,z/.6,OCKER);ls(0)}
  const L=cx-430,F=[[L,gy],[L,gy-150]];for(let i=0;i<5;i++){const X=L+i*44;F.push([X,gy-150],[X,gy-176],[X+22,gy-176],[X+22,gy-150])}
  F.push([L+220,gy-150],[L+220,gy-230]);for(let i=0;i<3;i++){const X=L+220+i*36;F.push([X,gy-230],[X,gy-256],[X+18,gy-256],[X+18,gy-230])}F.push([L+328,gy-230],[L+328,gy-60],[L+370,gy]);
  zug(F,z/.9,4,gr);zug([[L+262,gy-150],[L+262,gy-190],[L+286,gy-190],[L+286,gy-150]],(z-.6)/.4,3,OCKER);
  wellen(cx+40,gy+18,800,z,z/.7,2);
  const q=eio(cl((z-.4)/((o.t1-o.t0)-.4)));segler(cx-60+q*360,gy+6+Math.sin(z*2.2)*4,120,(z-.4)/.4,OCKER);
  let fs=o.gross||124;x.font=COR(fs);while(br(o.z1)>W-2*MX-40&&fs>80){fs-=4;x.font=COR(fs)}
  zeileMaske(o.z1,COR(fs),cx,cy+90,fs,(z-.35)/.8);
  if(o.z2){let f2=o.gross2||fs;x.font=COR(f2);while(br(o.z2)>W-2*MX-40&&f2>70){f2-=4;x.font=COR(f2)}zeileMaske(o.z2,COR(f2),cx,cy+90+fs*1.02,f2,(t-(o.tz||o.t0+1.9))/.8,OCKER)}
  haar(cx,cy+90+fs*1.02+(o.z2?60:-fs+60),260,(z-.8)/.8,OCKER,3);x.restore()};
 karteTitel=function(a,z,PY,PH){const y=PY+PH+215;x.save();x.globalAlpha=a*cl((z-.3)/.5);hofText(W/2,y+20,660,300,.55);x.globalAlpha=a;hofText(W/2,SAFE_T+40,520,120,.45);
  ls(12);zeileMaske((V.teil===0?REIHE:`${REIHE}  ·  Nº ${String(V.teil||1).padStart(2,'0')}`),MAN(600,30),W/2+6,SAFE_T+50,40,(z-.3)/.6,OCKER);ls(0);
  let fsT=250;x.font=COR(fsT);while(br(V.stadt||'')>W-2*MX-40&&fsT>120){fsT-=6;x.font=COR(fsT)}zeileMaske(V.stadt||'',COR(fsT),W/2,y,fsT*.92,(z-.5)/.9);
  haar(W/2,y+50,240,(z-1)/.7,OCKER,3);ls(10);zeileMaske(V.karte.unter.toUpperCase(),MAN(600,34),W/2+5,y+130,44,(z-1.2)/.7);ls(0);x.restore()};
 // ---------- Einmauern: Rundbogenfenster wird Reihe für Reihe zugemauert, Jahr 1 → Jahr 2 (Trier, Simeon 1030–1035) ----------
 EXTRA.einmauern=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=o.x||W/2,cy=o.y||SAFE_T+560,bw=o.bw||200,bh=o.bh||300;
  x.save();x.globalAlpha=a;hofText(cx,cy+120,900,980,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-bh-150,40,z/.6,OCKER);ls(0)}
  const top=cy-bh+bw,bog=[];bog.push([cx-bw,cy+bh]);for(let k=0;k<=36;k++){const w=Math.PI+k/36*Math.PI;bog.push([cx+Math.cos(w)*bw,top+Math.sin(w)*bw])}bog.push([cx+bw,cy+bh]);
  // Bogen und Laibung
  zug(bog,z/1.1,6,'rgba(255,255,255,.92)');zug(bog.map(([X,Y])=>[cx+(X-cx)*1.12,Y+(Y-cy)*.06-8]),(z-.25)/1.1,2,'rgba(255,255,255,.4)');
  // Steine: Reihen von unten, bis o.voll alles zu
  const voll=(o.voll||o.t0+4)-o.t0,rh=44,n=Math.ceil((2*bh)/rh),dt=(voll-.6)/n;
  x.save();x.beginPath();x.moveTo(bog[0][0],bog[0][1]);bog.forEach(([X,Y])=>x.lineTo(X,Y));x.closePath();x.clip();
  for(let r=0;r<n;r++){const Y=cy+bh-(r+1)*rh,off=r%2?bw*.0+50:0;for(let X=cx-bw-100+off;X<cx+bw;X+=100){const q=cl((z-.6-r*dt-((X-cx+bw)/(2*bw))*dt*.8)/.35);if(q<=0)continue;
    x.save();x.globalAlpha*=q;const yy=Y-(1-eo(q))*40;x.fillStyle='rgba(18,22,30,.88)';x.fillRect(X+3,yy+3,94,rh-6);x.strokeStyle='rgba(215,180,110,.85)';x.lineWidth=2;x.strokeRect(X+3,yy+3,94,rh-6);x.restore()}}
  x.restore();
  // Jahre
  const jz=o.tj2&&t>=o.tj2?o.j2:o.j1,sw=o.tj2?cl((t-o.tj2)/.5):1;
  if(jz){x.save();x.globalAlpha*=(o.tj2&&t>=o.tj2?sw:cl(z/.6));zeileMaske(jz,COR(150),cx,cy+bh+170,150,1,OCKER);x.restore()}
  if(o.z1&&!(o.tz2&&t>=o.tz2))zeileMaske(o.z1,COR(o.gross||96),cx,cy+bh+300,96,(t-(o.tz1||o.t0+.6))/.8);
  if(o.z2&&o.tz2&&t>=o.tz2)zeileMaske(o.z2,COR(o.gross||96),cx,cy+bh+300,96,(t-o.tz2)/.8);
  x.restore()};
 // Krone: goldene Strichkrone zeichnet sich (z1), optional Schwertschnitt bei o.ts: Krone zerfällt in zwei Hälften (z2). o.voll=true: sofort ganz.
 EXTRA.krone=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.45);if(a<=0)return;const z=t-o.t0,cx=o.x||W/2,cy=o.y||SAFE_T+300,s=o.s||1.6;
  x.save();x.globalAlpha=a;hofText(cx,cy+150,900,760,.8);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),cx+7,cy-150*s,40,z/.6,OCKER);ls(0)}
  const P=(X,Y)=>[cx+X*s,cy+Y*s];
  const zack=[P(-110,60),P(-125,-55),P(-62,-5),P(0,-80),P(62,-5),P(125,-55),P(110,60),P(-110,60)];
  const band=[P(-104,38),P(104,38)],juw=[[-62,-5],[0,-80],[62,-5],[-125,-55],[125,-55]];
  const prog=o.voll?1:z/1.2,ts=o.ts?t-o.ts:-1;
  const male=()=>{zug(zack,prog,6,'rgba(232,196,120,.95)');zug(band,(prog-.5)*2,3,'rgba(255,255,255,.7)');
   juw.forEach(([X,Y],i)=>{const q=cl((prog-.6-i*.06)/.2);if(q<=0)return;const [px,py]=P(X,Y);x.fillStyle='rgba(255,236,190,.95)';x.beginPath();x.arc(px,py,9*q*s/1.6,0,7);x.fill()})};
  if(ts<0)male();else{
   // Schnitt: Linie von oben rechts nach unten links, Hälften fallen auseinander
   const g=eo(cl(ts/.18)),[ax,ay]=P(150,-120),[bx,by]=P(-150,110);
   const f=cl((ts-.2)/1.2),dx=110*eo(f),dy=260*f*f,rot=.35*f;
   [[1,-1],[-1,1]].forEach(([sx,sy])=>{x.save();x.globalAlpha*=1-cl((ts-.9)/.6)*.75;
    x.translate(cx+sx*dx,cy+dy*(sx>0?.6:1));x.rotate(sx*rot);x.translate(-cx,-cy);
    x.beginPath();// Halbebene je Seite der Schnittlinie
    const nx=-(by-ay),ny=bx-ax,L=Math.hypot(nx,ny),ux=nx/L*sx,uy=ny/L*sx;
    x.moveTo(ax-(bx-ax)*3,ay-(by-ay)*3);x.lineTo(bx+(bx-ax)*3,by+(by-ay)*3);x.lineTo(bx+(bx-ax)*3+ux*2000,by+(by-ay)*3+uy*2000);x.lineTo(ax-(bx-ax)*3+ux*2000,ay-(by-ay)*3+uy*2000);x.closePath();x.clip();
    male();x.restore()});
   if(ts<.6){x.save();x.globalAlpha*=1-cl((ts-.25)/.35);x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=5;x.shadowColor='rgba(255,230,180,.9)';x.shadowBlur=18;x.lineCap='round';
    x.beginPath();x.moveTo(ax,ay);x.lineTo(ax+(bx-ax)*g,ay+(by-ay)*g);x.stroke();x.restore()}}
  const ty=cy+130*s+130;
  if(o.z1&&!(o.ts&&t>=o.ts))zeileMaske(o.z1,COR(o.gross||110),cx,ty,110,(t-(o.tz1||o.t0+.5))/.8);
  if(o.z2&&o.ts&&t>=o.ts+.25)zeileMaske(o.z2,COR(o.gross||110),cx,ty,110,(t-o.ts-.25)/.6,OCKER);
  x.restore()};
 // ---------- Jahresplan (Altstadt-Guide 2027): Monatsleiste, Monat + Stadt groß, Bundesland klein ----------
 const MONK=['J','F','M','A','M','J','J','A','S','O','N','D'],MONL=['JAN','FEB','MÄR','APR','MAI','JUN','JUL','AUG','SEP','OKT','NOV','DEZ'];
 function monatsleiste(cy,nr,z,bis){const sp=96,x0=W/2-sp*5.5;
  for(let i=0;i<12;i++){const q=cl((z-i*.035)/.35);if(q<=0)continue;const X=x0+i*sp,akt=i+1===nr,voll=i+1<=bis;
   x.save();x.globalAlpha*=q;x.textAlign='center';x.font=MAN(akt?800:700,akt?46:36);x.fillStyle=akt||voll?OCKER:'rgba(255,255,255,.6)';weich(()=>x.fillText(MONK[i],X,cy),.7);
   x.beginPath();x.arc(X,cy+36,akt?8:6,0,7);if(akt||voll){x.fillStyle=OCKER;x.fill()}else{x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;x.stroke()}
   if(akt){const r=eo(cl((z-.2)/.6));x.strokeStyle=OCKER;x.lineWidth=2.5;x.globalAlpha*=r;x.beginPath();x.arc(X,cy+36,14+10*(1-r),0,7);x.stroke()}
   x.restore()}}
 // {tip:'monat', t0,t1, nr:1..12, monat:'Januar', stadt:'Aachen', land:'Nordrhein-Westfalen', y}
 EXTRA.monat=function(o,t){const a=fenster(t,o.t0,o.t1,.3,.35);if(a<=0)return;const z=t-o.t0,y=o.y||1560;
  x.save();x.globalAlpha=a;hofText(W/2,y-80,720,460,.82);
  monatsleiste(y-340,o.nr,z,o.nr-1);
  zeileMaske(o.monat,COR(o.mgross||112),W/2,y-170,110,(z-.15)/.7,OCKER);
  zeileMaske(o.stadt,COR(o.gross||200),W/2,y+20,190,(z-.3)/.8,WEISS);
  haar(W/2,y+78,260,(z-.6)/.7,OCKER,3);
  if(o.land){ls(10);zeileMaske(o.land.toUpperCase(),MAN(600,34),W/2+5,y+150,44,(z-.8)/.7,'rgba(255,255,255,.92)');ls(0)}
  x.restore()};
 // Jahresraster 3x4: gefüllte Monate mit Stadt, offene mit „?“ ab tz. {tip:'jahresraster', t0,t1, ust, staedte:[[nr,'Aachen'],...], tz, offen:'TEIL 2', y}
 EXTRA.jahresraster=function(o,t){const a=fenster(t,o.t0,o.t1,.35,.3);if(a<=0)return;const z=t-o.t0,cy=o.y||1120,cw=400,rh=200,x0=W/2-cw,y0=cy-rh*1.5;
  x.save();x.globalAlpha=a;hofText(W/2,cy+10,900,640,.85);
  if(o.ust){ls(14);zeileMaske(o.ust,MAN(600,32),W/2+7,y0-150,40,z/.6,OCKER);ls(0);haar(W/2,y0-122,220,(z-.2)/.7,OCKER,2)}
  const S=new Map((o.staedte||[]).map(([n,s])=>[n,s]));
  for(let i=0;i<12;i++){const X=x0+(i%3)*cw,Y=y0+Math.floor(i/3)*rh,st=S.get(i+1),ts=st?o.t0+.25+i*.12:(o.tz||o.t0+2)+(i-6)*.1,q=cl((t-ts)/.45);if(q<=0)continue;
   ls(6);zeileMaske(MONL[i],MAN(700,30),X+3,Y-40,38,q,st?OCKER:'rgba(255,255,255,.7)');ls(0);
   if(st){const fs=st.length>9?62:76;zeileMaske(st,COR(fs),X,Y+40,80,(t-ts-.1)/.55,WEISS)}
   else{x.save();x.globalAlpha*=eo(q);x.setLineDash([8,10]);x.strokeStyle='rgba(255,255,255,.65)';x.lineWidth=2.5;x.beginPath();x.arc(X,Y+18,40,0,7);x.stroke();x.restore();zeileMaske('?',COR(70),X,Y+42,80,(t-ts-.1)/.5,'rgba(255,255,255,.85)')}}
  if(o.offen&&o.tz){const q=cl((t-o.tz-.7)/.5);if(q>0){x.save();x.globalAlpha*=q;x.font=MAN(700,30);ls(8);const tw=br(o.offen)+70,py=y0+rh*3+45;x.fillStyle=OCKER;rr(W/2-tw/2,py,tw,64,32);x.fill();x.fillStyle='#14203A';x.textAlign='center';x.fillText(o.offen,W/2+4,py+43);ls(0);x.restore()}}
  x.restore()};

}
})();
