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
  x.fillText(`DEUTSCHE ALTSTÄDTE  ·  ${String(V.teil||1).padStart(2,'0')}`,W/2+7,SAFE_T+40);x.restore();ls(0)};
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
  zeileMaske(deZahl(v)+(o.plus&&v===o.bis?'+':''),COR(o.gross||320),W/2,y,290,(z-.1)/.7);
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
 karteTitel=function(a,z,PY,PH){const y=PY+PH+215;x.save();x.globalAlpha=a*cl((z-.3)/.5);hofText(W/2,y+20,660,300,.55);x.globalAlpha=a;hofText(W/2,SAFE_T+40,520,120,.45);
  ls(12);zeileMaske(`DEUTSCHE ALTSTÄDTE  ·  Nº ${String(V.teil||1).padStart(2,'0')}`,MAN(600,30),W/2+6,SAFE_T+50,40,(z-.3)/.6,OCKER);ls(0);
  zeileMaske(V.stadt||'',COR(250),W/2,y,230,(z-.5)/.9);
  haar(W/2,y+50,240,(z-1)/.7,OCKER,3);ls(10);zeileMaske(V.karte.unter.toUpperCase(),MAN(600,34),W/2+5,y+130,44,(z-1.2)/.7);ls(0);x.restore()};
}
})();
