// Bindirme motoru: kanvas temel parçaları (Steak Döner / Brudis / Karma katman.html'lerinden birebir alındı).
// Renkler window.PRESET.renk'ten gelir; varsayılanlar eski klasörlerdeki değerler.
// Kullanım: lounge.html içinde <script src="motor.js">; ardından sahneler draw(t) ile çizilir.
const PRESET=window.PRESET||{},VERI=window.VERI||{};
const RENK=Object.assign({vurgu:'#D9BF8A',kart:'18,15,13',koyu:'#2E0E16',golge:'0,0,0'},PRESET.renk||{},VERI.renk||{});
const W=(PRESET.boyut||[1440,2560])[0],H=(PRESET.boyut||[1440,2560])[1];
const c=document.getElementById('c');c.width=W;c.height=H;const x=c.getContext('2d');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',');
const GOLD=RENK.vurgu,GOLDA=a=>`rgba(${hex(RENK.vurgu)},${a})`,WINE=a=>`rgba(${RENK.kart},${a})`;
const cl=v=>Math.max(0,Math.min(1,v)),eo=t=>1-Math.pow(1-cl(t),3),eio=t=>{t=cl(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const win=(t,a,di,b,dout)=>Math.min(eo((t-a)/di),1-eio((t-(b-dout))/dout));
let T=0;
function shadow(on,b=22,a=.38){x.shadowColor=on?`rgba(${RENK.golge},${a})`:'transparent';x.shadowBlur=on?b:0;x.shadowOffsetY=on?2:0}
function rr(X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function track(s,cx,y,font,sp,al){x.font=font;const ch=[...s],ws=ch.map(k=>x.measureText(k).width),w=ws.reduce((a,b)=>a+b,0)+sp*(ch.length-1);
  let p=al==='l'?cx:al==='r'?cx-w:cx-w/2;const out=[];ch.forEach((k,i)=>{out.push([k,p]);p+=ws[i]+sp});return {out,w,y}}
function drawTrack(tr,af,dy=0){tr.out.forEach(([k,p],i)=>{const a=af(i,tr.out.length);if(a<=0)return;x.globalAlpha=a;x.fillText(k,p,tr.y+(1-a)*dy)});x.globalAlpha=1}
// buzlu koyu kart + ince vurgu kenarı
function card(X,Y,w,h,a,r=30,op=0.55){if(a<=0)return;x.save();x.globalAlpha=a;shadow(true,44,.3);rr(X,Y+(1-a)*14,w,h,r);x.fillStyle=WINE(op);x.fill();shadow(false);
  x.lineWidth=1.5;x.strokeStyle=GOLDA(.55);x.stroke();x.restore()}
function label(s,cx,y,a,al='c',px=27,col=GOLD){if(a<=0)return;x.save();x.fillStyle=col;shadow(true,16,.6);const tr=track(s,cx,y,`500 ${px}px Int`,px*0.34,al);drawTrack(tr,()=>a);x.restore();return tr}
function serif(s,cx,y,px,t0,a,al='c',col='#fff',wt=500){x.save();x.fillStyle=col;shadow(true,26,.45);const tr=track(s,cx,y,`italic ${wt} ${px}px Corm`,1,al);
  drawTrack(tr,(i)=>Math.min(a,eo((T-t0-i*0.03)/0.6)),16);x.restore();return tr}
function hl(cx,y,len,p,lw=2,col=GOLD){if(p<=0)return;x.save();x.strokeStyle=col;x.lineWidth=lw;x.lineCap='round';x.beginPath();x.moveTo(cx-len/2*p,y);x.lineTo(cx+len/2*p,y);x.stroke();x.restore()}
function diamond(X,Y,s,a){if(a<=0)return;x.save();x.globalAlpha=a;x.fillStyle=GOLD;x.beginPath();x.moveTo(X,Y-s);x.lineTo(X+s,Y);x.lineTo(X,Y+s);x.lineTo(X-s,Y);x.fill();x.restore()}
function glint(X,Y,s,a){if(a<=0)return;x.save();x.globalAlpha=a;x.fillStyle='#fff';x.shadowColor='rgba(255,240,210,0.9)';x.shadowBlur=10;
  x.beginPath();x.moveTo(X,Y-s);x.quadraticCurveTo(X,Y,X+s,Y);x.quadraticCurveTo(X,Y,X,Y+s);x.quadraticCurveTo(X,Y,X-s,Y);x.quadraticCurveTo(X,Y,X,Y-s);x.fill();x.restore()}
function sweepText(tr,yTop,h,t0,dur){const q=eio((T-t0)/dur);if(q>0&&q<1){const X=tr.out[0][1];glint(X+tr.w*q,yTop,18,Math.sin(Math.PI*q))}}
function tick(X,Y,s,p,a){if(a<=0)return;x.save();x.globalAlpha=a;x.strokeStyle=GOLDA(.9);x.lineWidth=2;x.beginPath();x.arc(X,Y,s,0,Math.PI*2);x.stroke();
  x.strokeStyle='#fff';x.lineWidth=3;x.lineCap='round';x.lineJoin='round';const P=[[X-s*0.42,Y+s*0.02],[X-s*0.12,Y+s*0.32],[X+s*0.45,Y-s*0.3]];x.beginPath();x.moveTo(...P[0]);
  const q=cl(p*2);x.lineTo(P[0][0]+(P[1][0]-P[0][0])*q,P[0][1]+(P[1][1]-P[0][1])*q);if(p>.5){const r=cl(p*2-1);x.lineTo(P[1][0]+(P[2][0]-P[1][0])*r,P[1][1]+(P[2][1]-P[1][1])*r)}x.stroke();x.restore()}
function pin(X,Y,a,p){if(a<=0)return;x.save();x.globalAlpha=a;x.strokeStyle=GOLDA(.6*(1-cl(p)));x.lineWidth=2;x.beginPath();x.arc(X,Y,7+26*cl(p),0,7);x.stroke();
  x.beginPath();x.arc(X,Y,8,0,7);x.fillStyle=GOLD;x.fill();x.lineWidth=2;x.strokeStyle='#fff';x.stroke();x.restore()}
function pinIcon(X,Y,s,a){if(a<=0)return;x.save();x.globalAlpha=a;x.fillStyle=GOLD;x.beginPath();x.arc(X,Y-s*0.35,s*0.55,Math.PI,0);x.lineTo(X,Y+s*0.75);x.closePath();x.fill();x.fillStyle=RENK.koyu;x.beginPath();x.arc(X,Y-s*0.35,s*0.2,0,7);x.fill();x.restore()}
function play(s,cx,y,px,t0,a,col='#fff',wt=600,maxW=1080){x.save();x.font=`${wt} ${px}px Play`;while(x.measureText(s).width>maxW&&px>40){px-=2;x.font=`${wt} ${px}px Play`}
  x.fillStyle=col;shadow(true,26,.45);const tr=track(s,cx,y,`${wt} ${px}px Play`,0.5,'c');drawTrack(tr,(i)=>Math.min(a,eo((T-t0-i*0.025)/0.6)),14);x.restore();return tr}
function gold(s,cx,y,px,t0,a){return serif(s,cx,y,px,t0,a,'c',GOLD,500)}
// yumuşak, yaylı koyulaştırma (kutu yok, bantlanma yok: 21 durak)
function feather(cy,hh,a,k=0.42){if(a<=0)return;x.save();x.globalAlpha=a;const g=x.createLinearGradient(0,cy-hh,0,cy+hh);
  for(let i=0;i<=20;i++){const u=i/20,v=Math.sin(Math.PI*u);g.addColorStop(u,`rgba(0,0,0,${(k*v*v*(3-2*v)).toFixed(4)})`)}x.fillStyle=g;x.fillRect(0,cy-hh,W,hh*2);x.restore()}
// beyaz Playfair kursiv, harf harf
function ital(s,cx,y,px,t0,a,maxW=1240,wt=500){x.save();x.font=`italic ${wt} ${px}px Play`;while(x.measureText(s).width>maxW&&px>40){px-=2;x.font=`italic ${wt} ${px}px Play`}
  x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,0.55)';x.shadowBlur=24;x.shadowOffsetY=2;const tr=track(s,cx,y,x.font,s[0]=='@'?0:0.3,'c');
  drawTrack(tr,(i)=>Math.min(a,eo((T-t0-i*0.022)/0.55)),14);x.restore();return tr}
function pill(s,X,Y,a,on){if(a<=0)return;x.save();x.globalAlpha=a;const w=230,h=78;rr(X-w/2,Y-h/2+(1-a)*10,w,h,39);if(on){x.fillStyle=GOLD;x.fill()}else{x.strokeStyle=GOLD;x.lineWidth=2.5;x.stroke()}
  x.fillStyle=on?RENK.koyu:'#fff';x.font='600 30px Int';x.textAlign='center';x.fillText(s,X,Y+11+(1-a)*10);x.restore()}

// ---------- altyazı ----------
// "kelime": [{s,e,w:[[kelime,t],...]}] kelime kelime beliren (Steak Döner).  "blok": [[s,e,"metin"],...] (Brudis/Karma).
const AY=Object.assign({mod:'kelime',px:56,lh:72,y:1935,maxw:1080},PRESET.altyazi||{},VERI.altyaziStil||{});
function subsKelime(SUB,t){const k=SUB.findIndex(q=>t>=q.s&&t<q.e);if(k<0)return;const s=SUB[k];const fo=cl((s.e-t)/0.12);
  x.save();x.font=`500 ${AY.px}px Int`;x.textBaseline='alphabetic';const sp=x.measureText(' ').width,ws=s.w.map(w=>x.measureText(w[0]).width);
  const lines=[];let cur=[],cw=0;s.w.forEach((w,i)=>{const nw=cw?cw+sp+ws[i]:ws[i];if(nw>AY.maxw&&cur.length){lines.push([cur,cw]);cur=[i];cw=ws[i]}else{cur.push(i);cw=nw}});lines.push([cur,cw]);
  const lh=AY.lh,base=AY.y-(lines.length-1)*lh;x.shadowColor='rgba(0,0,0,0.85)';x.shadowBlur=16;x.shadowOffsetY=2;
  lines.forEach(([idx,lw],li)=>{let px=W/2-lw/2;idx.forEach(i=>{const a=cl((t-s.w[i][1]+0.02)/0.09)*fo;if(a>0){x.globalAlpha=a;x.fillStyle='#fff';
    const y=base+li*lh+(1-eo(cl((t-s.w[i][1])/0.18)))*10;x.fillText(s.w[i][0],px,y);x.fillText(s.w[i][0],px,y)}px+=ws[i]+sp})});x.restore()}
function subsBlok(SUB,t){const k=SUB.findIndex(q=>t>=q[0]&&t<q[1]);if(k<0)return;const s=SUB[k];const a=Math.min(cl((t-s[0])/0.1),cl((s[1]-t)/0.1),1);
  x.save();x.font=`500 ${AY.px}px Int`;x.textAlign='center';const words=s[2].split(' '),lines=[];let cur='';
  words.forEach(w=>{const tt=cur?cur+' '+w:w;if(x.measureText(tt).width>AY.maxw&&cur){lines.push(cur);cur=w}else cur=tt});lines.push(cur);
  const lh=AY.lh,base=AY.y-(lines.length-1)*lh;x.globalAlpha=a;x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,0.9)';x.shadowBlur=14;x.shadowOffsetY=2;
  lines.forEach((l,i)=>{x.fillText(l,W/2,base+i*lh);x.fillText(l,W/2,base+i*lh)});x.restore()}
function subs(SUB,t){if(!SUB||!SUB.length)return;(Array.isArray(SUB[0])?subsBlok:subsKelime)(SUB,t)}
