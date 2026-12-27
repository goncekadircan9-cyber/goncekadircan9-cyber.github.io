'use strict';
/* Karakterler ve bütün çizimler. Görsel dosyası yok; her şey kodla çizilir. */
const KISI=[
  {ad:'Nermin Teyze',ten:'#f6c9a4',sac:'#b8aecb',stil:'topuz',ust:'#8a4fc9',gozluk:1,kolye:1},
  {ad:'Kaptan Rıfat',ten:'#dc9d70',sac:'#f4f1f7',stil:'kasket',ust:'#2b5fb8',cizgi:1,sakal:1},
  {ad:'Ece',ten:'#fbd3b0',sac:'#7a3b22',stil:'kuyruk',ust:'#ffb01f',kulaklik:1},
  {ad:'Cemal Abi',ten:'#e8ad80',sac:'#2c1b22',stil:'kel',ust:'#e8503f',biyik:1,onluk:1},
  {ad:'Tuna',ten:'#91603f',sac:'#2a1720',stil:'afro',ust:'#ff7a3d',gunes:1},
  {ad:'Zeynep Hanım',ten:'#f2c096',sac:'#ec5f92',stil:'ortu',ust:'#26648f'},
  {ad:'Minik Poyraz',ten:'#ffd9b8',sac:'#d98a2b',stil:'percem',ust:'#3aa0e8',boy:.84,cil:1},
  {ad:'Ressam Lale',ten:'#eab58c',sac:'#1fa6b8',stil:'kut',ust:'#f7f0ff',boya:1,kupe:1},
  {ad:'Melis',ten:'#fbd0ad',sac:'#e8a13a',stil:'uzun',ust:'#2fb5a0',gunes:1,kupe:1},
  {ad:'Kaan',ten:'#e2a578',sac:'#4a2a1c',stil:'bere',sapka:'#2f7fd0',ust:'#6d7587',biyik:1},
  {ad:'Punk Rıza',ten:'#f3c39c',sac:'#46b83c',stil:'mohawk',ust:'#2a2233',kupe:1},
  {ad:'Şükrü Dede',ten:'#efb98f',sac:'#e6e1ec',stil:'sapka',sapka:'#8f5a34',ust:'#5d7f4d',biyik:1,gozluk:1},
  {ad:'Doktor Selma',ten:'#c98a5e',sac:'#3a2028',stil:'topuz',ust:'#e9f5ff',kolye:1},
  {ad:'Usta Bekir',ten:'#d8986a',sac:'#33202a',stil:'baret',sapka:'#ffc72e',ust:'#ff7a2e',cizgi:1,biyik:1},
  {ad:'Sporcu Deniz',ten:'#a66c46',sac:'#22161c',stil:'bant',ust:'#ef4136'},
  {ad:'Ada',ten:'#ffdcc0',sac:'#e0602a',stil:'kuyruk',ust:'#9a6be0',cil:1,boy:.86}
];
const KURYE={ad:'Kurye',ten:'#e3a679',sac:'#3b2020',stil:'kask',ust:'#2f7fd0'};
const ONLINE_AD=['Derya','Burak','Selin','Hakan','İpek','Murat','Aslı','Onur','Gizem','Kerem'];
const MK=Object.keys(MAL);

/* ───────── Yardımcılar ───────── */
const $=i=>document.getElementById(i), PI=Math.PI, KOYU='#3a1a40';
const sinir=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const rast=(a,b)=>a+Math.random()*(b-a), sec=a=>a[Math.random()*a.length|0];
const karis=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const buyut=s=>s.charAt(0).toLocaleUpperCase('tr')+s.slice(1);
const ve=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' ve '+a[a.length-1];
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const kar=(a,b,t)=>{const x=hex(a),y=hex(b);return'rgb('+x.map((v,i)=>Math.round(lerp(v,y[i],t))).join(',')+')'};
const azHareket=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ───────── Çizim araçları ───────── */
function kutu(c,x,y,w,h,r,dolgu,cizgi,lw=5){c.beginPath();c.roundRect(x,y,w,h,r);if(dolgu){c.fillStyle=dolgu;c.fill()}if(cizgi){c.strokeStyle=cizgi;c.lineWidth=lw;c.stroke()}}
function daire(c,x,y,rx,ry,dolgu,cizgi,lw=5){c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);if(dolgu){c.fillStyle=dolgu;c.fill()}if(cizgi){c.strokeStyle=cizgi;c.lineWidth=lw;c.stroke()}}
function yol(c,d,dolgu,cizgi,lw=5){const p=new Path2D(d);if(dolgu){c.fillStyle=dolgu;c.fill(p)}if(cizgi){c.strokeStyle=cizgi;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke(p)}}
const yaziTipi=(b,k=700)=>`${k} ${b}px "Baloo 2","Trebuchet MS",sans-serif`;
function yaz(c,s,x,y,b,renk=KOYU,hiza='center',k=700,kontur,kl=6){c.font=yaziTipi(b,k);c.textAlign=hiza;c.textBaseline='middle';y+=b*.07;
  if(kontur){c.strokeStyle=kontur;c.lineWidth=kl;c.lineJoin='round';c.strokeText(s,x,y)}c.fillStyle=renk;c.fillText(s,x,y)}
function sigdir(c,s,w,b,k,enAz=14){do{c.font=yaziTipi(b,k);if(c.measureText(s).width<=w)break}while(--b>enAz);return b}
function satirla(c,s,w,b,k=600){c.font=yaziTipi(b,k);const o=[];let l='';for(const q of s.split(' ')){const t=l?l+' '+q:q;if(c.measureText(t).width>w&&l){o.push(l);l=q}else l=t}o.push(l);return o}

/* Malzeme görselleri: 100×100 birimlik, bir kez çizilip saklanır */
const CIZ={
  mantar(c){yol(c,'M-34 6C-40-34 40-34 34 6C30 14 16 10 12 8L14 30Q0 40-14 30L-12 8C-16 10-30 14-34 6Z','#fff1dc',KOYU,5);yol(c,'M-30 2C-30-24 30-24 30 2Q14-8 0-6Q-14-8-30 2Z','#c98d5e');yol(c,'M-5 10L-4 26M6 10L6 24',null,'#d9b792',4)},
  zeytin(c){daire(c,0,0,30,28,'#4a2f63',KOYU,5);daire(c,0,0,12,11,'#f6d98a',KOYU,4);yol(c,'M-20-8Q-14-20-2-21',null,'#8f6fb0',5)},
  sucuk(c){daire(c,0,0,36,35,'#d8322c',KOYU,5);[[-14,-12],[12,-16],[4,6],[-17,12],[19,8],[-2,-26],[8,23]].forEach(([x,y],i)=>daire(c,x,y,i%2?4:5.5,i%2?4:5,'#ffb3a1'));yol(c,'M-26-8Q-20-26-4-28',null,'#ff7a66',4)},
  biber(c){yol(c,'M0-34C14-42 34-32 31-14C40 0 32 24 16 26C6 38-10 36-16 27C-34 26-40 2-31-12C-34-32-14-42 0-34ZM0-18C-8-26-20-20-17-8C-24 2-18 14-9 13C-4 22 6 20 10 13C20 12 22-2 16-8C18-20 8-26 0-18Z');c.fillStyle='#3fae3a';c.fill(BIB,'evenodd');c.strokeStyle=KOYU;c.lineWidth=5;c.lineJoin='round';c.stroke(BIB)},
  misir(c){[[-16,-10,-.4],[15,-14,.5],[0,16,.1]].forEach(([x,y,a])=>{c.save();c.translate(x,y);c.rotate(a);yol(c,'M-13-10Q0-20 13-10Q14 8 0 15Q-14 8-13-10Z','#ffd21f',KOYU,5);yol(c,'M-5-7Q0-11 5-8',null,'#fff3a0',4);c.restore()})},
  sogan(c){[[30,'#c767b8'],[18,'#e6a5da']].forEach(([r,k])=>{daire(c,0,0,r,r*.92,null,KOYU,13);daire(c,0,0,r,r*.92,null,k,6)})},
  domates(c){daire(c,0,0,36,35,'#f0432f',KOYU,5);for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2+.4);yol(c,'M6-8Q26-20 25 0Q24 6 8 4Z','#ff9a6b');daire(c,18,-6,3,2,'#ffe28a');c.restore()}},
  ananas(c){yol(c,'M-30-16Q0-38 30-16L13 26Q0 32-13 26Z','#ffd93b',KOYU,5);yol(c,'M-14-16L-5 20M2-22L3 24M17-15L9 18',null,'#eda51d',4)},
  tavuk(c){yol(c,'M-32 4C-36-22-10-34 6-28C30-30 40-6 28 10C24 30-6 32-14 24C-26 24-32 16-32 4Z','#f3c178',KOYU,5);yol(c,'M-18-6L-6-16M-4 8L10-4M8 18L20 8',null,'#c9803a',5)},
  aci(c){yol(c,'M20-30C34-10 26 24-28 30C-8 18-2 0 2-20Z','#e8281e',KOYU,5);yol(c,'M2-20Q8-32 22-30L28-40',null,KOYU,9);yol(c,'M4-21Q10-31 22-30L27-38',null,'#3fae3a',5);yol(c,'M16-14Q18 4 2 18',null,'#ff8a7a',4)},
  pastirma(c){yol(c,'M-34-12C-20-34 24-34 34-12C38 12 22 30 0 28C-24 30-38 12-34-12Z','#a3282c',KOYU,5);yol(c,'M-27-10C-14-26 18-26 27-10',null,'#ffd9c2',6);yol(c,'M-16 6Q0-2 14 8M-8 17Q2 12 10 18',null,'#d9605c',4)},
  karides(c){yol(c,'M26-22C2-38-34-22-32 6C-30 30-2 36 10 26L4 14C-6 18-14 12-13 2C-12-10 6-12 16-4Z','#ff9a7a',KOYU,5);yol(c,'M-20-16L-8-6M-30 4L-14 4M-20 24L-9 13M2-28L4-12',null,'#e0603f',4);yol(c,'M10 26L24 34L22 20L4 14Z','#ff7a5a',KOYU,4);daire(c,17,-15,3,3,KOYU)}
};
const BIB=new Path2D('M0-34C14-42 34-32 31-14C40 0 32 24 16 26C6 38-10 36-16 27C-34 26-40 2-31-12C-34-32-14-42 0-34ZM0-18C-8-26-20-20-17-8C-24 2-18 14-9 13C-4 22 6 20 10 13C20 12 22-2 16-8C18-20 8-26 0-18Z');
const RES={};for(const k of MK){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);x.scale(1.28,1.28);CIZ[k](x);RES[k]=c}
const koy=(c,k,x,y,b,a=0)=>{if(a){c.save();c.translate(x,y);c.rotate(a);c.drawImage(RES[k],-b/2,-b/2,b,b);c.restore()}else c.drawImage(RES[k],x-b/2,y-b/2,b,b)};
function peynirIkon(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);yol(c,'M-34 6L20-24Q36-18 34 6V24H-34Z','#ffd447',KOYU,5);yol(c,'M-34 6H34',null,KOYU,4);daire(c,-12,15,6,5,'#f0a91e');daire(c,14,14,7,5,'#f0a91e');daire(c,14,-7,6,4,'#f0a91e');c.restore()}
function sosIkon(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);yol(c,'M-36-6H36Q34 28 0 28T-36-6Z','#8fd0ff',KOYU,5);daire(c,0,-8,36,14,'#8fd0ff',KOYU,5);daire(c,0,-8,27,9,'#e8392b');c.restore()}
function hamurIkon(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);daire(c,0,2,36,31,'#ffeec9',KOYU,5);daire(c,-11,-9,12,7,'#fff');c.restore()}
function malIkon(c,k,x,y,b){k==='sos'?sosIkon(c,x,y,b/88):k==='peynir'?peynirIkon(c,x,y,b/88):koy(c,k,x,y,b)}
function yildiz(c,x,y,r,dolgu,lw=4){c.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.5:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fillStyle=dolgu;c.fill();c.strokeStyle=KOYU;c.lineWidth=lw;c.lineJoin='round';c.stroke()}
const madeni=(c,x,y,r)=>{daire(c,x,y,r,r,'#ffc72e',KOYU,4);daire(c,x,y,r*.66,r*.66,null,'#d98c12',3);yaz(c,'₺',x,y,r*1.05,'#a35f00','center',800)};

/* Küçük nesneler */
function pizzaKutusu(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);yol(c,'M-58-14L-44-30H44L58-14V14H-58Z','#e9b877',KOYU,5);yol(c,'M-58-14H58',null,KOYU,4);yol(c,'M-10-26L12-24L-2-16Z','#ef4136');c.restore()}
function bilgisayarCiz(c,x,y,n,cal,z){
  c.save();c.translate(x,y);if(cal&&!azHareket)c.rotate(Math.sin(z*34)*.05*(z%1.4<.6?1:0));
  yol(c,'M-16 30H16L22 46H-22Z','#8a93a6',KOYU,5);kutu(c,-50,-38,100,70,11,'#e8edf6',KOYU,5);kutu(c,-41,-30,82,54,6,cal?'#ffc72e':'#2f7fd0',KOYU,4);
  c.save();c.translate(0,-3);const k=cal?KOYU:'#fff';yol(c,'M-24 12A7 7 0 1 0-23.9 12M18 12A7 7 0 1 0 18.1 12M-17 8H2L10-10H18L22 8M-24 0H-6V-12H-24Z',null,k,4);c.restore();
  if(n){daire(c,46,-36,17,17,'#ef4136','#fff',4);yaz(c,n,46,-36,23,'#fff','center',800)}c.restore();
}
const IKON={
  firin(c){yol(c,'M-40 34V-6Q-40-36 0-36T40-6V34Z','#d2593c',KOYU,5);yol(c,'M-26 34V4Q-26-18 0-18T26 4V34Z','#3a1626',KOYU,4);yol(c,'M-16 34Q-14 12 0 2Q14 12 16 34Z','#ffb52e')},
  hamur(c){daire(c,0,14,38,22,'#c97a3c',KOYU,5);daire(c,0,4,30,20,'#ffeec9',KOYU,5);daire(c,-9,-3,9,5,'#fff')},
  makine(c){kutu(c,-38,14,76,20,8,'#8a93a6',KOYU,5);daire(c,0,6,30,11,'#ffeec9',KOYU,4);kutu(c,-30,-36,60,24,10,'#c3cad8',KOYU,5);yol(c,'M0-12V-2',null,KOYU,10);daire(c,18,-24,5,5,'#ef4136')},
  kalite(c){daire(c,0,-6,30,30,'#ffc72e',KOYU,5);yol(c,'M-16 20L-22 40L-6 32L0 40L6 32L22 40L16 20',"#ef4136",KOYU,4);yildiz(c,0,-6,19,'#fff',4)},
  dekor(c){yol(c,'M-18 8H18L13 38H-13Z','#ef4136',KOYU,5);yol(c,'M0 8C-4-14-30-10-32-28C-10-34 0-20 0-8C0-26 10-38 30-34C32-14 8-14 0 8Z','#3fae3a',KOYU,5)},
  video(c){kutu(c,-38,-28,76,56,12,'#3b2a4d',KOYU,5);kutu(c,-31,-21,62,42,7,'#4fb8ff');yol(c,'M-10-14L16 0L-10 14Z','#fff',KOYU,4)},
  tezgah(c){kutu(c,-40,-6,80,40,7,'#e8a75f',KOYU,5);[-26,0,26].forEach((x,i)=>{kutu(c,x-11,-14,22,22,5,['#d8322c','#ffd21f','#3fae3a'][i],KOYU,4)});yol(c,'M-40 18H40',null,KOYU,4)},
  masa(c){daire(c,0,-10,40,14,'#ef4136',KOYU,5);yol(c,'M0 4V32M-18 34H18',null,KOYU,8);yol(c,'M-40 34V6M40 34V6',null,'#8f4c22',7)},
  hiz(c){daire(c,0,0,38,38,'#ffc72e',KOYU,5);yol(c,'M8-28L-18 6H-2L-8 28L18-6H2Z','#ef4136',KOYU,4)}
};
const resim=f=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);x.scale(1.28,1.28);f(x);return c.toDataURL()};
const RESIM={};for(const k of MK)RESIM[k]=resim(CIZ[k]);RESIM.peynir=resim(c=>peynirIkon(c,0,0,1));RESIM.sos=resim(c=>sosIkon(c,0,0,1));RESIM.hamur=resim(c=>hamurIkon(c,0,0,1));for(const k in IKON)RESIM['i_'+k]=resim(IKON[k]);

/* ───────── Pizza ───────── */
const HUCRE=[];for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(Math.hypot(x,y)*.19<=.76)HUCRE.push([x*.19,y*.19]);
const katman=()=>({iz:[],dolu:new Set(),tam:false});
const yeniPizza=()=>({ac:0,sos:katman(),peynir:katman(),ust:[],adet:{},pis:0,yanik:false});
function sur(kat,nx,ny,f=1){ // sos ya da peynir sür; yeterince kapanınca tamamlanır
  if(kat.tam||Math.hypot(nx,ny)>.95)return false;
  const s=kat.iz[kat.iz.length-1];if(s&&Math.hypot(s.x-nx,s.y-ny)<.07)return false;
  kat.iz.push({x:nx,y:ny,a:Math.random()*6,f});
  HUCRE.forEach(([x,y],i)=>{if(Math.hypot(x-nx,y-ny)<.3*f)kat.dolu.add(i)});
  if(kat.dolu.size>=HUCRE.length*.8){kat.tam=true;SES.pit()}
  return true;
}
const TEL=[];for(let i=0;i<90;i++){const a=i*2.39996,r=.8*Math.sqrt((i+.5)/90);TEL.push([Math.cos(a)*r,Math.sin(a)*r,i*1.7])}
function dalga(c,r,n,s){c.beginPath();for(let i=0;i<=60;i++){const a=i/60*PI*2,q=r*(1+s*Math.sin(a*n)+s*.7*Math.sin(a*(n+4)+1));c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath()}
function pizzaCiz(c,p,x,y,r,golge=true){
  const y0=p.yanik?1:0,pi=sinir(p.pis,0,1);
  const q=r*lerp(.46,1,p.ac);
  c.save();c.translate(x,y);
  if(golge)daire(c,0,r*.07,q*1.01,q*1.01,'rgba(58,26,64,.25)');
  const hamur=y0?'#3d2a2a':kar('#ffeac2','#eba64c',pi),ic=y0?'#2c1d20':kar('#fff4da','#f9cd80',pi);
  const lw=Math.max(2.5,r*.034);
  if(p.ac<1){ // hamur topu
    c.beginPath();for(let i=0;i<=40;i++){const a=i/40*PI*2,z=q*(1+.05*(1-p.ac)*Math.sin(a*3+p.ac*9)+.03*Math.sin(a*5));c.lineTo(Math.cos(a)*z,Math.sin(a)*z)}c.closePath();
    c.fillStyle=hamur;c.fill();c.strokeStyle=KOYU;c.lineWidth=lw;c.stroke();
    daire(c,-q*.22,-q*.26,q*.5,q*.42,'#fff6e0');c.restore();return;
  }
  daire(c,0,0,q,q,hamur,KOYU,lw);
  c.beginPath();c.arc(0,0,q*.93,PI*.95,PI*1.6);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=r*.045;c.lineCap='round';c.stroke();
  daire(c,0,0,q*.83,q*.83,ic);
  const s=p.sos;
  if(s.tam){dalga(c,q*.8,9,.012);c.fillStyle=y0?'#3a1512':kar('#e8392b','#c42a1c',pi);c.fill()}
  else if(s.iz.length){c.save();c.beginPath();c.arc(0,0,q*.82,0,PI*2);c.clip();c.fillStyle='#e8392b';c.beginPath();for(const b of s.iz){const z=q*.27*b.f;c.moveTo(b.x*q+z,b.y*q);c.arc(b.x*q,b.y*q,z,0,PI*2)}c.fill();c.restore()}
  const n=p.peynir;
  if(n.tam||n.iz.length){
    if(n.tam&&(pi>.3||y0)){c.globalAlpha=y0?1:sinir((pi-.3)*2,0,1);dalga(c,q*.755,7,.03);c.fillStyle=y0?'#4a3226':'#ffc845';c.fill();c.globalAlpha=1}
    c.lineCap='round';c.lineWidth=r*.036;
    const tel=(tx,ty,a,z)=>{c.moveTo((tx-Math.cos(a)*z)*q,(ty-Math.sin(a)*z)*q);c.lineTo((tx+Math.cos(a)*z)*q,(ty+Math.sin(a)*z)*q)};
    c.beginPath();
    if(n.tam)for(const[a,b,d]of TEL)tel(a*.93,b*.93,d,.06);
    else for(const b of n.iz)for(let i=0;i<4;i++){const a=b.a+i*1.9,tx=b.x+Math.cos(a)*.13*b.f,ty=b.y+Math.sin(a)*.13*b.f;if(Math.hypot(tx,ty)<.78)tel(tx,ty,a*2,.06)}
    c.strokeStyle=y0?'#5a4030':kar('#fff0a0','#ffe08a',pi);c.stroke();
  }
  for(const t of p.ust){const d=t.t<1?1+(1-t.t)*.7:1;koy(c,t.k,t.x*q,t.y*q-(1-t.t)*r*.5,q*.3*d,t.a)}
  if(y0){daire(c,0,0,q*.98,q*.98,'rgba(28,14,18,.66)')}
  else if(pi>=1){c.fillStyle='rgba(176,84,20,.5)';for(let i=0;i<14;i++){const a=i*2.4,z=q*(.9+.04*Math.sin(i*5));c.beginPath();c.arc(Math.cos(a)*z,Math.sin(a)*z,q*.035,0,7);c.fill()}}
  c.restore();
}
function ustEkle(p,k){
  const n=p.adet[k]||0;if(n>=3){bildir('Bu kadar '+MAL[k].ad.toLocaleLowerCase('tr')+' yeter!');return}
  p.adet[k]=n+1;const bas=Math.random()*6,ic=p.ust.length;
  for(let i=0;i<6;i++){const r=.68*Math.sqrt((i+.55)/6)*rast(.9,1.05),a=bas+i*2.39996;p.ust.push({k,x:Math.cos(a)*r,y:Math.sin(a)*r,a:rast(-1,1),t:azHareket?1:-i*.12})}
  SES.pit();
}

/* ───────── Müşteri çizimi ───────── */
/* ruh: 1 mutlu … 0 öfkeli. (x,y) tezgâh hizasında gövdenin altı */
function kisiCiz(c,m,x,y,s,ruh,z,neseli=false,arkadan=false){
  s*=m.boy||1;c.save();c.translate(x,y);c.scale(s,s);
  const zip=azHareket?0:neseli?Math.abs(Math.sin(z*9))*-16:Math.sin(z*2.2+m.ad.length)*2.5;
  const titre=!azHareket&&ruh<.18&&!neseli?Math.sin(z*42)*2:0;c.translate(titre,zip);
  const O=KOYU,lw=6,kiz=sinir((.4-ruh)*1.6,0,.55),ten=kar(m.ten,'#f0402f',kiz),golge=kar(m.ten,'#a83252',.28+kiz*.4);
  // arka saç
  if(m.stil==='afro')yol(c,'M-88-178C-108-214-88-252-60-254C-46-288 46-288 60-254C88-252 108-214 88-178C96-140 60-124 40-124H-40C-60-124-96-140-88-178Z',m.sac,O,lw);
  if(m.stil==='kuyruk')[-1,1].forEach(i=>{c.save();c.scale(i,1);yol(c,'M52-214C96-240 118-196 100-156C96-138 84-128 74-134C84-160 74-186 54-194Z',m.sac,O,lw);c.restore()});
  if(m.stil==='kut')yol(c,'M-72-190C-80-270 80-270 72-190V-122Q56-112 40-122H-40Q-56-112-72-122Z',m.sac,O,lw);
  if(m.stil==='uzun')yol(c,'M-72-190C-82-272 82-272 72-190C80-140 88-100 78-52Q58-42 44-60V-120H-44V-60Q-58-42-78-52C-88-100-80-140-72-190Z',m.sac,O,lw);
  if(m.stil==='topuz')daire(c,0,-268,32,28,m.sac,O,lw);
  if(m.stil==='ortu')yol(c,'M-72-180C-76-268 76-268 72-180C74-130 92-108 74-84H-74C-92-108-74-130-72-180Z',m.sac,O,lw);
  // gövde
  const govde='M-96 40C-98-46-84-82-40-92Q0-76 40-92C84-82 98-46 96 40Z';
  yol(c,govde,m.ust,O,lw);c.save();c.clip(new Path2D(govde));
  if(m.cizgi)for(let i=0;i<4;i++)kutu(c,-110,-62+i*28,220,12,0,'#fff');
  if(m.boya)[['#ef4136',-50,-30,13],['#ffc72e',-26,-4,10],['#2f7fd0',52,-20,15],['#ec5f92',30,14,9]].forEach(([k,a,b,r])=>daire(c,a,b,r,r*.85,k));
  if(m.onluk){kutu(c,-46,-54,92,120,10,'#fff3e0',O,5);yol(c,'M-44-52L-34-96M44-52L34-96',null,O,5)}
  yol(c,'M50-110C78-70 70 0 64 50H110V-110Z','rgba(58,26,64,.16)');c.restore();yol(c,govde,null,O,lw);
  // boyun, kulak, baş
  if(m.stil!=='ortu'){yol(c,'M-20-118V-88Q0-66 20-88V-118Z',golge,O,5);daire(c,-66,-172,13,17,ten,O,5);daire(c,66,-172,13,17,ten,O,5)}
  const bas='M-66-186C-66-250 66-250 66-186C68-132 40-106 0-106C-40-106-68-132-66-186Z';
  yol(c,bas,ten,O,lw);c.save();c.clip(new Path2D(bas));yol(c,'M40-250C62-200 60-140 10-100H90V-250Z',golge.replace('rgb','rgba').replace(')',',.4)'));
  daire(c,-40,-146,13,9,`rgba(240,80,90,${.3+kiz*.4})`);daire(c,40,-146,13,9,`rgba(240,80,90,${.3+kiz*.4})`);
  if(m.cil)[[-44,-152],[-36,-146],[-46,-143],[36,-152],[46,-150],[41,-143]].forEach(([a,b])=>daire(c,a,b,2.4,2.4,'#c97b45'));c.restore();yol(c,bas,null,O,lw);
  if(arkadan){ // kapıya doğru yürürken sırtı dönük
    if(m.stil==='kel')yol(c,'M-66-176C-60-130-40-112 0-112C40-112 60-130 66-176Q0-152-66-176Z',m.sac,O,5);
    else yol(c,bas,m.stil==='mohawk'?ten:m.stil==='kask'?'#ef4136':m.stil==='kasket'?'#f4f1f7':m.sac,O,lw);
    if(m.stil==='kasket')yol(c,'M-76-212C-84-262-40-270 0-270C40-270 84-262 76-212Q0-196-76-212Z','#fff',O,lw);
    if(m.sapka)yol(c,'M-72-196C-76-280 76-280 72-196Q0-178-72-196Z',m.sapka,O,lw);
    if(m.stil==='mohawk')yol(c,'M-14-140L-20-228L-34-296L-12-272L0-312L14-272L34-296L20-228L14-140Z',m.sac,O,lw);
    if(m.stil==='kask')yol(c,'M-14-248V-116H14V-248Q0-254-14-248Z','#fff',O,4);
    c.restore();return}
  if(m.sakal)yol(c,'M-64-168C-66-116-38-88 0-88C38-88 66-116 64-168C52-150 34-146 0-146C-34-146-52-150-64-168Z',m.sac,O,5);
  // ön saç
  if(m.stil==='topuz')yol(c,'M-68-184C-74-256 74-256 68-184C56-222 26-228 0-228C-26-228-56-222-68-184Z',m.sac,O,lw);
  if(m.stil==='kuyruk')yol(c,'M-68-184C-76-262 76-262 68-184C58-210 30-222 4-206C-20-222-56-212-68-184Z',m.sac,O,lw);
  if(m.stil==='uzun')yol(c,'M-68-184C-72-262 72-262 68-184C62-214 40-226 10-226C-20-200-52-196-68-184Z',m.sac,O,lw);
  if(m.stil==='mohawk'){yol(c,'M-20-228L-34-296L-12-272L0-312L14-272L34-296L20-228Q0-236-20-228Z',m.sac,O,lw);yol(c,'M-66-186C-64-206-58-218-48-226M66-186C64-206 58-218 48-226',null,golge,7)}
  if(m.stil==='bant'){yol(c,'M-68-196C-70-262 70-262 68-196Q0-226-68-196Z',m.sac,O,lw);yol(c,'M-68-206Q0-236 68-206L68-190Q0-220-68-190Z','#ffc72e',O,4)}
  if(m.stil==='bere'){yol(c,'M-68-176Q-74-196-64-204M68-176Q74-196 64-204',m.sac,m.sac,8);yol(c,'M-72-204C-76-284 76-284 72-204Q0-232-72-204Z',m.sapka,O,lw);yol(c,'M-74-212Q0-242 74-212L74-192Q0-222-74-192Z','#fff',O,5);daire(c,0,-274,14,13,'#fff',O,5)}
  if(m.stil==='sapka'){yol(c,'M-66-172C-76-190-70-204-60-208M66-172C76-190 70-204 60-208',m.sac,O,5);yol(c,'M-56-214C-60-276-30-272 0-262C30-272 60-276 56-214Z',m.sapka,O,lw);yol(c,'M-56-226Q0-240 56-226V-212Q0-226-56-212Z','#3a1a40');yol(c,'M-94-204Q0-238 94-204Q0-196-94-204Z',m.sapka,O,lw)}
  if(m.stil==='baret'){yol(c,'M-66-176Q-72-194-62-206M66-176Q72-194 62-206',m.sac,O,5);yol(c,'M-70-208C-72-278 72-278 70-208Z',m.sapka,O,lw);yol(c,'M-12-262V-212H12V-262Q0-266-12-262Z','#fff2b0',O,4);yol(c,'M-86-206Q0-232 86-206Q0-190-86-206Z',m.sapka,O,lw)}
  if(m.stil==='kut')yol(c,'M-68-190C-70-258 70-258 68-190Q34-204 0-202Q-34-204-68-190Z',m.sac,O,lw);
  if(m.stil==='afro')yol(c,'M-64-196C-50-244 50-244 64-196Q30-222 0-218Q-30-222-64-196Z',m.sac);
  if(m.stil==='ortu'){yol(c,'M-70-176C-70-256 70-256 70-176C62-220 34-230 0-230C-34-230-62-220-70-176Z',m.sac,O,5);yol(c,'M-64-150C-50-104 50-104 64-150C78-120 70-84 26-78L0-60L-26-78C-70-84-78-120-64-150Z',m.sac,O,5)}
  if(m.stil==='percem')yol(c,'M-68-190C-78-250-30-262-14-244C0-268 72-256 68-190C52-212 40-214 26-222C14-206-8-208-14-220C-30-206-56-206-68-190Z',m.sac,O,lw);
  if(m.stil==='kel')yol(c,'M-67-186C-78-178-76-206-62-216C-66-204-62-196-58-190M67-186C78-178 76-206 62-216C66-204 62-196 58-190',m.sac,O,5);
  if(m.stil==='kasket'){yol(c,'M-76-212C-84-262-40-270 0-270C40-270 84-262 76-212Z','#fff',O,lw);yol(c,'M-70-206Q0-226 70-206L80-190Q0-214-80-190Z','#1d2f66',O,5);yildiz(c,0,-238,15,'#ffc72e',4)}
  if(m.stil==='kask'){yol(c,'M-80-176C-90-280 90-280 80-176L66-170C62-204 40-212 0-212C-40-212-62-204-66-170Z','#ef4136',O,lw);yol(c,'M-14-254V-214H14V-254Q0-258-14-254Z','#fff',O,4);yol(c,'M-70-196Q0-226 70-196L74-206Q0-240-74-206Z','#ffc72e',O,4);yol(c,'M-66-150Q-52-104-14-101M66-150Q52-104 14-101',null,O,5)}
  // yüz
  const kirp=!azHareket&&(z*.31+m.ad.length*.37)%1<.035&&!neseli;
  if(m.gunes&&ruh>.25){yol(c,'M-54-184H54',null,O,7);[-1,1].forEach(i=>{kutu(c,i*29-24,-190,48,32,12,'#2a1b3d',O,5);yol(c,`M${i*29-13}-176L${i*29-5}-184`,null,'#8f7bd0',5)})}
  else[-1,1].forEach(i=>{const ex=i*27,ey=-172;
    if(neseli)yol(c,`M${ex-13} ${ey+3}Q${ex} ${ey-15} ${ex+13} ${ey+3}`,null,O,7);
    else if(kirp)yol(c,`M${ex-12} ${ey}H${ex+12}`,null,O,6);
    else{const a=ruh<.3?.72:1;daire(c,ex,ey,14,17*a,'#fff',O,4.5);daire(c,ex-2,ey+3,7.5,8.5*a,O);daire(c,ex-5,ey-1,2.8,2.8,'#fff')}});
  if(m.gozluk)[-1,1].forEach(i=>{daire(c,i*28,-171,24,23,'rgba(190,230,255,.25)','#d8322c',5);if(i>0)yol(c,'M-5-173Q0-178 5-173',null,'#d8322c',5)});
  if(m.gunes&&ruh<=.25)yol(c,'M-52-222Q0-236 52-222L46-206Q26-200 4-216Q-26-200-46-206Z','#2a1b3d',O,4);
  const ka=lerp(13,-7,sinir(ruh*1.25,0,1)),kr=m.stil==='ortu'?'#5b3220':m.sac==='#f4f1f7'||m.sac==='#b8aecb'?'#8d83a3':m.sac;
  if(!(m.gunes&&ruh<=.25))[-1,1].forEach(i=>{const ky=(m.gunes?-201:-199)-(neseli?6:0);yol(c,`M${i*42} ${ky-ka*.35}Q${i*28} ${ky-7+(ruh<.4?4:0)} ${i*13} ${ky+ka}`,null,kr===m.ten?O:kr,8)});
  yol(c,'M-3-160Q-13-146 2-146',null,golge,5);
  const agy=m.biyik||m.sakal?-126:-130;
  if(m.biyik)yol(c,'M0-141C-10-151-38-146-42-130C-28-128-10-128 0-135C10-128 28-128 42-130C38-146 10-151 0-141Z',m.sac,O,4);
  if(m.sakal)yol(c,'M0-142C-12-152-36-146-40-134C-24-128-8-130 0-136C8-130 24-128 40-134C36-146 12-152 0-142Z','#fff',O,4);
  if(neseli||ruh>.78)yol(c,`M-22 ${agy}Q0 ${agy+6} 22 ${agy}Q18 ${agy+(neseli?26:18)} 0 ${agy+(neseli?26:18)}Q-18 ${agy+(neseli?26:18)} -22 ${agy}Z`,'#8c1f35',O,5);
  else if(ruh<.18)yol(c,`M-22 ${agy+15}Q0 ${agy-10} 22 ${agy+15}Q0 ${agy+9} -22 ${agy+15}Z`,'#fff',O,5);
  else{const e=lerp(-13,14,sinir((ruh-.18)/.6,0,1));yol(c,`M-19 ${agy+6-e*.4}Q0 ${agy+6+e} 19 ${agy+6-e*.4}`,null,O,6)}
  if(m.kulaklik){yol(c,'M-72-178C-78-276 78-276 72-178',null,O,15);yol(c,'M-72-178C-78-276 78-276 72-178',null,'#ec5f92',7);[-1,1].forEach(i=>kutu(c,i*72-12,-196,24,44,11,'#ec5f92',O,5))}
  if(m.kolye)for(let i=-3;i<=3;i++)daire(c,i*11,-76+(9-i*i)*1.6,6.5,6.5,'#ffe9f3',O,3);
  if(m.kupe)[-1,1].forEach(i=>daire(c,i*70,-144,7,7,'#ffc72e',O,4));
  if(ruh<.45&&ruh>=.18&&!neseli)yol(c,'M56-218Q44-198 56-194Q68-198 56-218Z','#8fd6ff',O,4);
  if(ruh<.18&&!neseli)[-1,1].forEach(i=>{const u=azHareket?.5:(z*1.6+(i>0?.4:0))%1;c.globalAlpha=1-u;daire(c,i*(84+u*26),-206-u*30,9+u*9,8+u*8,'#fff',O,4);c.globalAlpha=1});
  c.restore();
}
function ascCiz(c,x,y,s,z){ // ana menüdeki aşçı
  c.save();c.translate(x,y);c.scale(s,s);
  kisiCiz(c,{ad:'Aşçı',ten:'#f0b78a',sac:'#3b2020',stil:'kel',ust:'#fff',biyik:1},0,0,1,1,z);
  c.translate(0,azHareket?0:Math.sin(z*2.2+4)*2.5);
  yol(c,'M-60-216C-112-232-98-300-52-292C-40-332 40-332 52-292C98-300 112-232 60-216V-198Q0-216-60-198Z','#fff',KOYU,6);yol(c,'M-60-220Q0-238 60-220M-24-250V-272M22-252V-276',null,'#d8cbe0',5);
  yol(c,'M-40-88Q0-66 40-88L26-60Q0-48-26-60Z','#ef4136',KOYU,5);yol(c,'M0-60L-18-34L4-40L16-26L12-60Z','#ef4136',KOYU,5);c.restore();
}

/* ───────── Sabit arka plan ───────── */
function sokak(c,x,y,w,h){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  const gk=c.createLinearGradient(0,y,0,y+h);gk.addColorStop(0,'#4fb4f2');gk.addColorStop(1,'#d6f3ff');c.fillStyle=gk;c.fillRect(x,y,w,h);
  daire(c,x+w*.82,y+h*.2,34,34,'#fff2a8');
  const bul=(bx,by,s)=>{c.fillStyle='#fff';c.beginPath();c.ellipse(bx,by,46*s,18*s,0,0,7);c.ellipse(bx-14*s,by-14*s,22*s,18*s,0,0,7);c.ellipse(bx+14*s,by-10*s,18*s,14*s,0,0,7);c.fill()};
  bul(x+w*.24,y+h*.2,1);bul(x+w*.62,y+h*.34,.7);
  for(let i=0;i<9;i++){const bw=w/7,bx=x-20+i*bw*.85,bh=h*(.3+.14*Math.sin(i*2.3));kutu(c,bx,y+h*.8-bh,bw,bh+40,0,'#a9cdf0')}
  const ev=['#ff8f70','#ffd35c','#f7a1c4','#8ecbf5','#ffb25c'];
  for(let i=0;i<6;i++){const bw=w/4.4,bx=x-w*.06+i*bw,bh=h*(.42+.1*((i*7)%3));const by=y+h*.92-bh;kutu(c,bx,by,bw-4,bh+60,4,ev[i%5]);yol(c,`M${bx-6} ${by}L${bx+bw/2-2} ${by-30}L${bx+bw+2} ${by}Z`,'#c8443c');
    for(let a=0;a<2;a++)for(let b=0;b<3;b++){kutu(c,bx+bw*(.17+a*.4),by+18+b*46,bw*.24,28,4,(a+b+i)%3?'#fff3c4':'#5d7fb8')}}
  c.restore();
}
const katmanAc=()=>{const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const c=o.getContext('2d');c.scale(cv.width/W,cv.height/H);return[o,c]};
function arkaCiz(){ // dükkânın içi: duvar, kapı boşluğu, zemin
  const[o,c]=katmanAc(),D=298,k=KAPI,vx=k.x;
  c.fillStyle='#ffc22e';c.fillRect(0,0,W,D);c.fillStyle='#ffb11c';for(let x=vx%64-64;x<W;x+=64)c.fillRect(x,0,32,D);
  kutu(c,-10,214,W+20,D-206,0,'#e8503f',KOYU,5);for(let x=vx%70-70;x<W;x+=70)yol(c,`M${x} 220V${D-6}`,null,'#c93a2d',5);
  // perspektifli zemin karoları
  c.save();c.beginPath();c.rect(0,D,W,H-D);c.clip();c.fillStyle='#fff0d8';c.fillRect(0,D,W,H);
  const uy=-40,sat=[D,D+17,D+40,D+72,D+118,D+190],X=(i,y)=>vx+i*96*(y-uy)/(D-uy);
  for(let r=0;r<5;r++)for(let i=-14;i<20;i++)if((i+r)&1){c.beginPath();c.moveTo(X(i,sat[r]),sat[r]);c.lineTo(X(i+1,sat[r]),sat[r]);c.lineTo(X(i+1,sat[r+1]),sat[r+1]);c.lineTo(X(i,sat[r+1]),sat[r+1]);c.fillStyle='#f2a48c';c.fill()}
  c.restore();yol(c,`M0 ${D}H${W}`,null,KOYU,6);
  // paspas ve kapı boşluğu
  yol(c,`M${vx-82} ${D+18}H${vx+82}L${vx+98} ${D+42}H${vx-98}Z`,'#2f7fd0',KOYU,4);
  const kx=k.x-k.w/2;sokak(c,kx,k.y,k.w,k.h);c.fillStyle='#d9c7b4';c.fillRect(kx,k.y+k.h-24,k.w,24);
  kutu(c,kx-14,k.y-14,k.w+28,14,0,'#184f86');kutu(c,kx-14,k.y-14,14,k.h+14,0,'#184f86');kutu(c,kx+k.w,k.y-14,14,k.h+14,0,'#184f86');yol(c,`M${kx-14} ${k.y+k.h}V${k.y-14}H${kx+k.w+14}V${k.y+k.h}M${kx} ${k.y+k.h}V${k.y}H${kx+k.w}V${k.y+k.h}`,null,KOYU,5);
  // sol duvar: pizza tablosu ve raf
  const px=Math.max(178,(kx+90)/2);if(kx-px>76)kutu(c,px-62,92,124,108,10,'#fff3dc',KOYU,6);if(kx-px>76)kutu(c,px-52,102,104,88,5,'#8fd0ff',KOYU,3);kx-px>76&&pizzaCiz(c,MP,px,146,38,false);
  // tabela: oyuncunun verdiği dükkân adı
  const tx=(YER[1]+YER[2])/2,tw=Math.min(330,YER[2]-YER[1]-20),ad=K.dukkan||'Dilim Dükkânı',dk=K.gel.dekor;
  kutu(c,tx-tw/2,160,tw,78,14,'#3b2a4d',KOYU,6);kutu(c,tx-tw/2+7,167,tw-14,64,9,null,dk>=5?'#ffd76a':'#ef4136',dk>=5?7:5);yaz(c,ad,tx,200,sigdir(c,ad,tw-40,38,800),'#fff3b0','center',800);
  // dekorasyon seviyeleri
  if(dk>=1)for(const q of[k.x-k.w/2-62,k.x+k.w/2+62]){yol(c,`M${q} ${D-22}C${q-6} ${D-64} ${q-44} ${D-58} ${q-42} ${D-92}C${q-10} ${D-96} ${q-2} ${D-72} ${q} ${D-58}C${q-2} ${D-92} ${q+14} ${D-110} ${q+40} ${D-100}C${q+42} ${D-68} ${q+8} ${D-66} ${q} ${D-22}Z`,'#3fae3a',KOYU,4);yol(c,`M${q-20} ${D-24}H${q+20}L${q+14} ${D+14}H${q-14}Z`,'#fff3dc',KOYU,5)}
  if(dk>=2)for(let x=0,n=0;x<W;x+=46,n++){yol(c,`M${x} 80Q${x+23} 98 ${x+46} 80`,null,KOYU,3);daire(c,x+23,95,7,8,['#ffc72e','#ef4136','#4fb8ff','#ec5f92'][n%4],KOYU,3)}
  if(dk>=3)yol(c,`M${vx-150} ${D+16}H${vx+150}L${vx+220} ${D+74}H${vx-220}Z`,'#8a4fc9',KOYU,5),yol(c,`M${vx-128} ${D+24}H${vx+128}L${vx+184} ${D+66}H${vx-184}Z`,null,'#ffd76a',5);
  if(dk>=4){const q=W-46;yol(c,`M${q} 172C${q-46} 140 ${q-26} 104 ${q} 126C${q+26} 104 ${q+46} 140 ${q} 172Z`,null,KOYU,15);yol(c,`M${q} 172C${q-46} 140 ${q-26} 104 ${q} 126C${q+26} 104 ${q+46} 140 ${q} 172Z`,null,'#ff6fa3',8)}
  // tavan lambaları
  for(const x of dk>=2?[]:[px+100,k.x+k.w/2+55,W-34]){yol(c,`M${x} 70V84`,null,KOYU,5);yol(c,`M${x-24} 98Q${x-20} 82 ${x} 82Q${x+20} 82 ${x+24} 98Z`,'#ef4136',KOYU,4)}
  return o;
}
function tezgahCiz(){ // öndeki tezgâh: ahşap üst, sol tarafta fırın, ortada tahta
  const[o,c]=katmanAc(),y=TZ;
  const m=c.createLinearGradient(0,y,0,H);m.addColorStop(0,'#d9894a');m.addColorStop(1,'#f0ae69');c.fillStyle=m;c.fillRect(0,y,W,H-y);
  c.save();c.beginPath();c.rect(0,y,W,H);c.clip();for(let i=-16;i<=16;i++)yol(c,`M${W/2+i*88} ${y}L${W/2+i*138} ${H}`,null,'#c4763a',4);c.restore();
  kutu(c,-10,y-8,W+20,16,6,'#fff3dc',KOYU,5);
  // hamur tahtaları
  for(const t of TAHTA){c.save();c.translate(t.x,t.y);c.scale(1,EGIM);const b=t.r+Math.max(9,t.r*.11);daire(c,0,t.r*.08,b,b,'#7d3f1b',KOYU,6);daire(c,0,0,b,b,'#ffd9a0',KOYU,6);
  c.beginPath();c.arc(0,0,b-4,0,7);c.clip();for(let i=-4;i<5;i++)yol(c,`M${i*42} ${-b}Q${i*42+14} 0 ${i*42-4} ${b}`,null,'#eebc7c',4);c.restore()}
  // tuğla fırın
  const x=SOL.x,w=SOL.w,d=`M${x} 594V448Q${x} 424 ${x+26} 424H${x+w-26}Q${x+w} 424 ${x+w} 448V594Z`;yol(c,`M${x} 602H${x+w}V500H${x}Z`,KOYU,KOYU,5);yol(c,d,'#d2593c',KOYU,6);c.save();c.clip(new Path2D(d));
  const tr=['#e06b48','#c74f35','#da6240'];for(let q=428,i=0;q<596;q+=24,i++)for(let p=x-20+(i%2)*28,j=0;p<x+w;p+=56,j++)kutu(c,p,q,51,19,4,tr[(i*2+j)%3]);c.restore();yol(c,d,null,KOYU,6);
  return o;
}
