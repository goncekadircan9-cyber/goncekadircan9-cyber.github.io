'use strict';
/* ───────── Kayıt: her önemli olaydan sonra telefona yazılır ───────── */
const ANAHTAR='dilim-dukkani-v1';
const bosGun=()=>({dogru:0,yanlis:0,kacan:0,satis:0,bahsis:0,ceza:0,xp:0,online:0,yildiz:[],silinen:0,cop:0,mem0:0});
const stokBas=()=>Object.fromEntries([...Object.keys(TEMEL).map(k=>[k,AYAR.stok.baslangic.temel]),...MK.map(k=>[k,MAL[k].sv>1?0:AYAR.stok.baslangic.malzeme])]);
const yeniKayit=()=>({gun:1,faz:'sabah',saat:0,para:AYAR.baslangic.para,xp:0,sv:1,mem:AYAR.baslangic.mem,
  gel:Object.fromEntries(MAGAZA.map(u=>[u.k,0])),ayar:{ses:true,titresim:true,ipucu:true},g:bosGun(),stok:stokBas(),gider:0,gecmis:[],no:1,basladi:false,dukkan:'',un:null,unluGun:0,zorluk:1,rek:{},anlik:null,eskiAcik:[],surum:4});
let K=yeniKayit();
/* Eski sürüm kayıtlarını bozmadan yenisine çevirir */
function kayitCevir(o){
  const y=yeniKayit(),k={...y,...o,gel:{...y.gel,...o.gel},ayar:{...y.ayar,...o.ayar},g:{...y.g,...o.g},stok:{...y.stok,...o.stok}};
  if(!(o.surum>=4)){const E={misir:2,sogan:3,domates:4,ananas:5}; // eskiden daha erken açılanlar açık kalsın
    k.eskiAcik=MK.filter(q=>E[q]<=o.sv);for(const q of k.eskiAcik)if(!o.stok)k.stok[q]=AYAR.stok.baslangic.malzeme;
    if(o.gel&&o.gel.firin2)k.gel.firinSlot=1;delete k.gel.firin2;k.anlik=null;k.surum=4}
  if(o.zorluk===undefined)k.zorluk=Math.min(k.gun,5);
  for(const u of MAGAZA)k.gel[u.k]=Math.min(k.gel[u.k]||0,u.fiyat.length);
  return k;
}
try{const o=JSON.parse(localStorage.getItem(ANAHTAR));if(o&&o.gun&&o.faz)K=kayitCevir(o)}catch(e){}
let gunIci=false; // gün bu açılışta başlatıldı mı (menüdeyken eski anlık kayıt ezilmesin)
const kaydet=()=>{K.zaman=Date.now();if(K.faz==='gun'&&gunIci)K.anlik=anlikAl();try{localStorage.setItem(ANAHTAR,JSON.stringify(K))}catch(e){}bulutYaz()};

/* Hesap kaydı: oyun claude.ai bağlantısından açıldıysa ilerleme oyuncunun kendi hesabında da saklanır.
   iPhone, tarayıcı kapanınca bağlantı içindeki yerel kaydı silebildiği için gerekli. Yoksa yalnız yerel kayıt kullanılır. */
let bulut=null,bulutK=null,bulutBek=false,bulutKirli=false,bulutOku=false;
function bulutYaz(){
  bulutKirli=true;if(!bulut||bulutK||bulutBek)return;bulutBek=true;
  setTimeout(async()=>{bulutKirli=false;try{await bulut.set({zaman:K.zaman||0,veri:JSON.stringify(K)})}catch(e){}bulutBek=false;if(bulutKirli)bulutYaz()},1500);
}
function kayitAc(o){gunIci=false;K=kayitCevir(o);try{localStorage.setItem(ANAHTAR,JSON.stringify(K))}catch(e){}}
function bulutUygula(){if(!bulutK)return;kayitAc(bulutK);bulutK=null;kasa=K.para;gorMem=K.mem;gorXp=0}
async function bulutBasla(){
  const uyg=window.UYGULAMA;if(!uyg&&!window.claude?.use)return;
  bulutOku=!K.basladi;if(bulutOku){menuAc();setTimeout(()=>{if(bulutOku){bulutOku=false;if(mod==='menu')menuAc()}},7000)}
  try{
    let d=uyg&&uyg.kayit;
    if(!d){const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]),id=db&&user&&await user.id();d=id&&db.doc('data/users/'+id+'/kayit')}
    if(d){const q=await d.get();
      if(q.exists||!q.metadata?.fromCache){ // sunucudan kesin yanıt gelmeden üzerine yazılmaz
        const v=q.exists?q.data():null,o=v&&JSON.parse(v.veri);
        if(o&&o.gun&&o.basladi&&(o.zaman||0)>(acilisZaman||0))bulutK=o;
        bulut=d;if(!bulutK&&K.basladi)bulutYaz();
      }}
  }catch(e){}
  bulutOku=false;if(mod==='menu')menuAc();
}
const acilisZaman=K.basladi?K.zaman||1:0;
const titre=d=>{if(K.ayar.titresim)try{navigator.vibrate?.(d)}catch(e){}};

/* ───────── Ses (hepsi kodla üretilir) ───────── */
let ac=null;
const sesAc=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}};
function nota(f,bas,sure,tip='triangle',g=.14,f2){
  if(!ac||!K.ayar.ses||ac.state!=='running')return;
  const t=ac.currentTime+bas,o=ac.createOscillator(),v=ac.createGain();
  o.type=tip;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+sure);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+sure);
  o.connect(v).connect(ac.destination);o.start(t);o.stop(t+sure+.02);
}
const SES={
  pit:()=>nota(420,0,.09,'triangle',.15,620), sur:()=>nota(rast(170,220),0,.07,'sine',.09),
  dan:()=>{nota(1047,0,.4);nota(1568,.09,.5)}, para:()=>[784,988,1175,1568].forEach((f,i)=>nota(f,i*.07,.2)),
  kotu:()=>{nota(260,0,.2,'sawtooth',.08,190);nota(190,.2,.35,'sawtooth',.08,110)},
  zil:()=>{for(let i=0;i<2;i++)[1319,1047,1319].forEach((f,j)=>nota(f,i*.5+j*.11,.14,'square',.07))},
  kurye:()=>{nota(392,0,.12,'square',.06);nota(392,.17,.2,'square',.06)},
  gel:()=>{nota(660,0,.15);nota(880,.12,.25)}, vur:()=>nota(140,0,.14,'sine',.25,70),
  uyar:()=>nota(880,0,.1,'square',.05), sv:()=>[523,659,784,1047,1319].forEach((f,i)=>nota(f,i*.09,.3))
};

/* ───────── Sahne ölçüsü ───────── */
const H=720;let W=1280,olcek=1,zor=false,dik=false,sahneW=1280,sahneH=720;
const cv=$('tuval'),g=cv.getContext('2d');let arka=null,tezgahK=null;
const SLOT=4;let KUTU=[],GOZ=[],TAHTA=[],TABAK=[],BT={},YER=[],MASA=[],FIS,PC,KAPI,DIS,SOL,SAG,YERX=[];
const EGIM=.78,TZ=412; // pizzanın perspektif basıklığı, tezgâhın arka kenarı
function boyutla(){
  if(mod==='isim'&&document.activeElement===$('dukkanAd'))return; // klavye açıkken sahneyi bozma
  const gs=getComputedStyle($('guvenli')),pay=(a,b)=>2*Math.max(parseFloat(gs[a])||0,parseFloat(gs[b])||0); // çentik: iki yandan eşit pay
  const w=innerWidth-pay('paddingLeft','paddingRight'),h=innerHeight-pay('paddingTop','paddingTop'),dikey=h>w,kaba=matchMedia('(pointer:coarse)').matches||w<560;
  dik=dikey&&kaba&&!zor;
  const cevrik=dikey&&kaba&&zor,vw=cevrik?h:w,vh=cevrik?w:h;
  const oran=sinir(vw/vh,1.6,2.3);
  sahneW=Math.min(vw,vh*oran);sahneH=sahneW/oran;
  W=Math.round(H*oran);olcek=sahneH/H;
  const s=$('sahne').style;s.width=sahneW+'px';s.height=sahneH+'px';s.fontSize=olcek*10+'px';
  s.transform='translate(-50%,-50%)'+(cevrik?' rotate(90deg)':'');
  sahneCevrik=cevrik;$('pcListe').style.touchAction=cevrik?'none':'';
  const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(sahneW*d);cv.height=Math.round(sahneH*d);
  $('cevir').classList.toggle('acik',dik);
  yerles();arka=null;
}
let sahneCevrik=false;
function yerles(){
  /* Oyuncunun gözünden: önde tezgâh (alt yarı), arkasında yan yana müşteriler, en arkada kapı */
  SOL={x:10,w:sinir(W*.26,340,410)};SAG={w:sinir(W*.295,360,480)};SAG.x=W-10-SAG.w;
  const x0=SOL.x+SOL.w+14,cw=SAG.x-14-x0,n=1+K.gel.hamurSlot;
  if(n<4){const r=Math.min(156,cw/n/2-(n>1?8:18));TAHTA=Array.from({length:n},(_,i)=>({x:x0+cw*(i+.5)/n,y:582,r}))}
  else{const r=Math.min(74,cw/4-10),ar=Math.min(cw/2,r*2+60);TAHTA=[0,1,2,3].map(i=>({x:x0+cw/2+(i%2-.5)*ar,y:i<2?509:644,r}))} // dört hamur ikişerli iki sıra
  const b0=126,b1=W-14,t=tezgahYeri();YER=Array.from({length:Math.max(3,t)},(_,i,k=Math.max(3,t))=>b0+(b1-b0)*(i+.5)/k);YERX=YER.map(x=>({x,y:428,b:.68}));
  KAPI={x:(YER[0]+YER[1])/2,y:104,w:200,h:214};DIS={x:KAPI.x,y:306,b:.36};
  const ym=YER.length-1;MASA=[{x:(YER[ym-1]+YER[ym])/2,y:374,b:.4},{x:W-48,y:374,b:.4}];
  const a=6,kh=90,g5=(SAG.w-4*a)/5;
  KUTU=[...Object.keys(TEMEL),...MK].map((k,i)=>({k,ad:mal(k).ad,sv:MAL[k]?MAL[k].sv:0,x:SAG.x+(i%5)*(g5+a),y:428+(i/5|0)*(kh+a),w:g5,h:kh}));
  const fn=Math.max(3,Math.min(SLOT,firinSay()+(firinSay()>2?1:0))),fb=fn>3?7:10,gw=(SOL.w-28-fb*(fn-1))/fn;GOZ=Array.from({length:fn},(_,i)=>({x:SOL.x+14+i*(gw+fb),y:440,w:gw,h:112}));
  const tn=Math.max(3,firinSay()),tw=(SOL.w-(tn>3?56:68))/tn;TABAK=Array.from({length:tn},(_,i)=>i).map(i=>({x:SOL.x+tw*(i+.5),y:661,r:Math.min(54,tw/2-3)}));
  BT={cop:{x:SOL.x+SOL.w-(tn>3?52:62),y:614,w:tn>3?52:62,h:94},mola:{x:W-72,y:9,w:58,h:56}};
  FIS={x:10,y:82,w:102,h:182};PC={x:6,y:300,w:112,h:104};
  for(const m of mus){m.yt=1;Object.assign(m,yeriBul(m))}
}
const yeriBul=m=>{const h=m.durum==='git'?DIS:m.masa>=0?MASA[m.masa]:YERX[m.yer]||DIS;return{x:h.x,y:h.y,b:h.b}};
function yuru(m,h,sure){m.a={x:m.x,y:m.y,b:m.b};m.h={x:h.x,y:h.y,b:h.b};m.yt=0;m.ys=sure}
function adim(m,d){if(m.yt>=1)return;m.yt=Math.min(1,m.yt+d/m.ys);const e=m.yt*m.yt*(3-2*m.yt);for(const k of['x','y','b'])m[k]=lerp(m.a[k],m.h[k],e)}

/* ───────── Oyun durumu ───────── */
let mod='menu',saat=0,arac=null,mus=[],odak=null,gelSure=0,girecek=0,hedefKisi=1,girT=0,sonra=0,yogun=-1,kapali=false,unluSay=0;
let tezgah=[null],at=0,firin=Array(SLOT).fill(null),tabaklar=Array(SLOT).fill(null),secT=-1; // at: üzerinde çalışılan hamur, secT: seçili tabak
let online=[],onSure=0,kuryeler=[],calT=0,kapiA=0;
let suruk=null,parti=[],ucan=[],bild=null,bant=null,kasa=0,gorXp=0,gorMem=50,sonKisi=[],ilkMus=false,sacmaIlk=false;
const mal=k=>TEMEL[k]||MAL[k];
const kucuk=k=>mal(k).ad.toLocaleLowerCase('tr'),buyukAd=k=>buyut(kucuk(k));
const acikMal=()=>MK.filter(k=>MAL[k].sv<=K.sv||K.eskiAcik.includes(k));
const acikMi=k=>TEMEL[k]||MAL[k].sv<=K.sv||K.eskiAcik.includes(k);
const etki=k=>MAGAZA.find(u=>u.k===k).etki(K.gel[k]);
const pismeSn=()=>AYAR.firin.pisme*etki('firinHiz');
const slotSay=()=>1+Math.max(K.gel.hamurSlot,K.gel.firinSlot);
// sıradaki kalabalık hedefi: içeride bu kadar kişi olana dek müşteri gelir
function hedefSec(kat=1){
  if(ilkMus)return 1;const A=AYAR.musteri;let r=Math.random(),n=1;for(const p of A.kalabalik[slotSay()]){if((r-=p)<0)break;n++}n=Math.min(n,A.kalabalik[slotSay()].length);
  return n+(Math.random()<K.gel.masa*A.birFazla.masa+(kat>1?A.birFazla.yogun:0)+reklam().gelis-1?1:0);
}
const icerde=()=>mus.filter(m=>m.durum==='bekle').length;
const tezgahYeri=()=>Math.max(K.gel.hamurSlot,K.gel.firinSlot)>=AYAR.musteri.dorduncu?4:AYAR.musteri.tezgahta(K.gun),kapasite=()=>tezgahYeri()+K.gel.masa,firinSay=()=>1+K.gel.firinSlot;
const reklam=()=>K.un?K.un.iyi?AYAR.unlu.reklamIyi:AYAR.unlu.reklamKotu:{gelis:1,bahsis:1};
const gunSure=()=>AYAR.gun.sure(K.gun);
const saatKac=()=>AYAR.gun.acilis+(AYAR.gun.kapanis-AYAR.gun.acilis)*Math.min(1,K.saat/gunSure());
const aktif=()=>online.find(o=>o.durum==='alindi')||null;
const bekler=m=>m&&m.durum==='bekle'&&m.yer>=0&&m.vardi;
const bildir=(s,r=KOYU,t=2.2)=>{bild={s,r,t}};
const uc=(s,x,y,r)=>{ // yükselen yazı: kişinin yüzünü kapatmasın diye yana, üst üste binmesin diye alta
  const k=YER.findIndex(q=>Math.abs(q-x)<30);if(k>=0)x+=k===YER.length-1?-150:150;
  for(let i=0;i<5&&ucan.some(u=>u.t<.8&&Math.abs(u.x-x)<150&&Math.abs(u.y-y)<38);i++)y+=40;
  ucan.push({s,x,y,r,t:0})};
function konfeti(x,y,n,rk=['#ffc72e','#ef4136','#2f7fd0','#ec5f92','#fff']){if(azHareket)n=n/4|0;for(let i=0;i<n;i++)parti.push({x,y,vx:rast(-260,260),vy:rast(-460,-120),r:rast(5,10),k:sec(rk),t:rast(.7,1.3),a:rast(0,6)})}
const eksi=s=>String(s).replace('-','−');

/* Para ve memnuniyet tek kapıdan geçer: para sıfırın altına inmez, memnuniyet 0-100'de kalır */
function gelir(n,bahsis){K.para+=n;K.g[bahsis?'bahsis':'satis']+=n}
function cezaKes(n){const c=Math.min(K.para,n);K.para-=c;K.g.ceza+=c;return c}
function memDegis(n,x,y){if(!n)return;if(n>0&&K.mem>AYAR.mem.doygun)n=Math.ceil(n/2);K.mem=sinir(K.mem+n,0,100);if(x!==undefined)uc((n>0?'+':'−')+Math.abs(n)+' memnuniyet',x,y,n>0?'#c6f5a8':'#ff8a7a')}
const xpKat=n=>Math.round(n*(K.rek.xp?AYAR.reklam.xp:1));
function xpEkle(n){
  n=xpKat(n);
  K.xp+=n;K.g.xp+=n;while(K.xp>=AYAR.xp.seviye(K.sv)){K.xp-=AYAR.xp.seviye(K.sv);K.sv++;gorXp=0;
    const y=MK.filter(k=>MAL[k].sv===K.sv&&!K.eskiAcik.includes(k));y.forEach(k=>K.stok[k]+=AYAR.stok.hediye);bant={s:'Seviye '+K.sv+'!',a:y.length?'Yeni malzeme: '+ve(y.map(k=>MAL[k].ad))+' ('+AYAR.stok.hediye+' adet hediye)':'Siparişler zorlaşıyor!',t:2.6,k:y[0]};SES.sv()}
}

/* ───────── Sipariş üretme ve karşılaştırma ───────── */
/* Ne istediğini bilmeyen müşteri: söz çelişkilidir, SON söylenen geçerlidir. acik = "Nasıl yani?" cevabı */
function sacmaSiparis(ilk){
  const [x,y,z]=ilk?['mantar','sucuk','biber']:karis(acikMal()),B={sade:false,sacma:true},A=k=>MAL[k].li;
  const o=[
    ()=>({...B,ist:[],yok:[x,'sos'],soz:`Bol ${A(x)} olsun, sos olmasın ve hiç ${kucuk(x)} olmasın!`,acik:`Yani ne sos ne ${kucuk(x)}, sadece peynirli. Çok açık söyledim!`}),
    ()=>({...B,ist:[{k:x,bol:true}],yok:[],soz:`Sakın ${kucuk(x)} koyma! Ama tadı gelsin… Of, bol ${A(x)} yap gitsin!`,acik:`Bol ${A(x)} dedim ya, nesi karışık bunun?`}),
    ()=>({...B,ist:[{k:x,bol:false}],yok:[y],soz:`${buyut(A(x))} olsun. Yok, ${A(y)} olsun. Yok yok, yine ${A(x)} olsun!`,acik:`${buyut(A(x))} işte! ${buyukAd(y)} da nereden çıktı?`}),
    ()=>({...B,ist:[{k:x,bol:false},{k:y,bol:false}],yok:[],soz:`Üstüne hiçbir şey koyma, sade severim. ${buyut(A(x))} ve ${A(y)} olsun!`,acik:`Benim sadem böyle: ${kucuk(x)} ve ${kucuk(y)}!`}),
    ()=>({...B,ist:[],yok:[],sade:true,soz:'Peyniri olmasın ama bol peynir tadı gelsin. Neyse, peynirli sade yap!',acik:'Sos ve peynir, o kadar. Beni yorma usta!'}),
    ()=>({...B,ist:[{k:x,bol:false}],yok:['peynir'],soz:`Peynirsiz, peynirli bir pizza! ${buyut(A(x))} olsun, peynir de hiç olmasın.`,acik:`${buyut(A(x))} ve peynirsiz. Annem bile anlardı!`}),
    ()=>({...B,ist:[{k:y,bol:false}],yok:[x],soz:`Yarısı ${A(x)}, öbür yarısı da ${A(x)} olsun. Vazgeçtim, ${kucuk(x)} olmasın, ${A(y)} yap!`,acik:`${buyut(A(y))} olacak, ${kucuk(x)} yok. Söyledim ya!`})
  ];
  return(ilk?o[0]:sec(o))();
}
const KOMIK=['Pizza yuvarlak olsun ama köşesi de olsun!','Gülümseyerek pişir, tadı değişiyor.','Kedim de beğensin, çok titizdir!','Dilimler birbirine küsmesin!','Biraz da mavi koksun!','Dünkünden daha bugünkü olsun!'];
function siparis(ilk,online_=false){
  const S=AYAR.siparis,A_=AYAR.musteri,gn=K.gun;
  if(ilk&&gn===1)return{ist:[{k:'mantar',bol:false}],yok:[],sade:false,soz:'Merhaba! Mantarlı bir pizza alabilir miyim?'};
  if(ilk&&gn===A_.redGunu)return{ist:[{k:'mantar',bol:true}],yok:['zeytin'],sade:false,soz:'Bol mantarlı olsun ama zeytin koyma!'};
  if(!online_&&gn>=AYAR.sacma.gun&&(sacmaIlk||Math.random()<AYAR.sacma.oran(gn))){const i=sacmaIlk;sacmaIlk=false;return sacmaSiparis(i)}
  if(Math.random()<S.sade(gn))return{ist:[],yok:[],sade:true,soz:sec(['Sade olsun! Sadece sos ve peynir, başka hiçbir şey koyma.','Süssüz seviyorum: yalnızca sos ve peynir!'])};
  const h=karis(acikMal()),mn=Math.min(S.enAz(K.sv),S.enCok(gn,K.sv)),n=mn+(Math.random()*(S.enCok(gn,K.sv)-mn+1)|0);
  const ist=h.splice(0,Math.min(n,h.length-1)).map(k=>({k,bol:Math.random()<S.bol(gn)})).sort((a,b)=>a.bol-b.bol),yok=[];
  if(gn>=A_.redGunu&&Math.random()<S.red){yok.push(h.shift());if(h.length&&Math.random()<S.ikinciRed(gn,K.sv))yok.push(h.shift());if(yok.length<2&&Math.random()<S.peynirsiz(K.sv))yok.push('peynir');if(yok.length<2&&Math.random()<S.sossuz(K.sv))yok.push('sos')}
  const A=ve(ist.map(i=>(i.bol?'bol ':'')+MAL[i.k].li)),B=ve(yok.map(kucuk));
  let soz=yok.length?sec([()=>`${buyut(A)} olsun ama ${B} koyma!`,()=>`Bana ${A} bir pizza lütfen. ${buyut(B)} sakın olmasın!`,()=>`Canım ${A} pizza çekti. ${buyut(B)} istemem!`,()=>`${buyut(A)} bir pizza yap usta, içinde ${B} olmasın.`])()
    :sec([()=>`${buyut(A)} bir pizza alabilir miyim?`,()=>`Şöyle ${A} bir pizza yap usta!`,()=>`Karnım çok aç! ${buyut(A)} bir pizza lütfen.`])();
  if(ist.length<3&&gn>1&&Math.random()<AYAR.sacma.komikSoz)soz+=' '+sec(KOMIK);
  return{ist,yok,sade:false,soz};
}
/* hata: {tur:'vardi'|'yoktu'|'az'|'sade', k} — hem müşteri sözü hem yorum metni bundan yazılır */
function degerlendir(s,p){
  const hata=[];
  for(const k of s.yok)if(TEMEL[k]?p[k].iz.length:p.adet[k])hata.push({tur:'vardi',k});
  if(s.sade&&p.ust.length)hata.push({tur:'sade'});
  for(const i of s.ist){const n=p.adet[i.k]||0;if(!n)hata.push({tur:'yoktu',k:i.k});else if(i.bol&&n<2)hata.push({tur:'az',k:i.k})}
  for(const k of['sos','peynir'])if(!s.yok.includes(k)&&!p[k].tam)hata.push({tur:'yoktu',k});
  const fazla=s.sade?[]:Object.keys(p.adet).filter(k=>!s.ist.some(i=>i.k===k)&&!s.yok.includes(k));
  return{dogru:!hata.length,hata,fazla};
}
const sozHata=h=>({vardi:()=>`Ama ben ${kucuk(h.k)} istememiştim!`,yoktu:()=>`İstediğim ${kucuk(h.k)} yok ki bunda!`,az:()=>`Bol ${kucuk(h.k)} demiştim, bu çok az!`,sade:()=>'Sade demiştim, bunun üstü dolu!'})[h.tur]();
const yorumHata=h=>({vardi:()=>`${buyukAd(h.k)} vardı! Oysa istememiştim.`,yoktu:()=>`${buyukAd(h.k)} istedim, pizzada yoktu!`,az:()=>`Bol ${kucuk(h.k)} istedim, azıcık koymuşlar!`,sade:()=>'Sade istedim, üstü malzeme doluydu!'})[h.tur]();
const fiyatBul=s=>Math.round((AYAR.fiyat.taban+s.ist.reduce((a,i)=>a+(i.bol?AYAR.fiyat.bol:AYAR.fiyat.malzeme),0))*etki('kalite'));

/* ───────── Dükkândaki müşteriler ───────── */
function musteriGel(){
  const dolu=i=>mus.some(m=>m.yer===i),yer=[[0,1],[1,0,2],[1,2,0,3]][tezgahYeri()-2].find(i=>!dolu(i)),masa=yer===undefined?[0,1].find(i=>i<K.gel.masa&&!mus.some(m=>m.masa===i)):-1;
  if(yer===undefined&&masa===undefined)return null;
  const havuz=KISI.filter(k=>!mus.some(m=>m.kisi===k)&&!sonKisi.includes(k)),kisi=sec(havuz);sonKisi=[kisi,...sonKisi].slice(0,7);
  const A=AYAR.musteri,U=AYAR.unlu,ilk=ilkMus;ilkMus=false;
  const top=A.sabir(K.zorluk)*(A.karakter[kisi.ad]||1)*etki('dekor')*(K.rek.sabir?AYAR.reklam.sabir:1)*(ilk&&K.gun===1?A.ilkMusteri:1);
  // gizli ünlü: hiçbir yerde belli edilmez
  let rol=null;if(!ilk&&K.gun>=U.gun&&unluSay<U.gundeEnCok&&(!K.unluGun||Math.random()<U.ihtimal(K.gun))){rol=K.unluGun?sec(Object.keys(U.iyi)):'influencer';K.unluGun=K.gun;unluSay++}
  const m={kisi,rol,s:siparis(ilk),top,kalan:top,durum:'bekle',...DIS,yer:yer??-1,masa,son:null,t:0,bt:0,esik:0,vardi:false};
  yuru(m,yeriBul(m),1.15);mus.push(m);return m;
}
function oneAl(i){ // tezgâhta yer açıldı: masada en çok bekleyen gelir
  const m=mus.filter(m=>m.masa>=0&&m.durum==='bekle').sort((a,b)=>a.kalan-b.kalan)[0];
  if(m){m.masa=-1;m.yer=i;m.vardi=false;yuru(m,yeriBul(m),.8)}
}
const ROL={
  influencer:{iyi:d=>`Sürpriz, ben influencerım! “${d}” için çok güzel reklamınızı yapacağım!`,kotu:d=>`Ben influencerım! “${d}” adını her yerde kötüleyeceğim!`},
  gurme:{iyi:d=>`Ben gurme yazarıyım. Yarınki köşemde “${d}” var, tam puan!`,kotu:d=>`Ben gurme yazarıyım. “${d}” için yazacaklarımı bekleyin!`},
  denetci:{iyi:()=>'Belediye denetçisiyim. Denetimden tam puanla geçtiniz!',kotu:()=>'Belediye denetçisiyim. Bu rezalete ceza yazıyorum!'},
  futbolcu:{iyi:()=>'Beni tanımadın mı? Ünlü futbolcuyum! Üstü kalsın, takımı da getireceğim.',kotu:()=>'Ben ünlü futbolcuyum! Bunu bütün takıma anlatacağım!'}
};
function unluSonuc(m,iyi){ // ünlü kimliğini açıklar, sonucu işler
  const t=iyi?'iyi':'kotu',e=AYAR.unlu[t][m.rol],x=m.x;
  m.son.soz=ROL[m.rol][t](K.dukkan||'Dilim Dükkânı');m.son.unlu=true;memDegis(e.mem,x,250);
  if(e.para){gelir(e.para,true);uc(`+${e.para}₺`,x,200,'#ffc72e')}if(e.xp)xpEkle(e.xp);if(e.ceza){const c=cezaKes(e.ceza);if(c)uc(`−${c}₺ ceza`,x,200,'#ff8a7a')}
  if(e.reklam){K.un={iyi,bitis:K.gun+1};bildir(iyi?'Reklam! Müşteri ve bahşiş artacak':'Kötü reklam! Müşteri ve bahşiş azalacak',iyi?'#1d7429':'#b3261e',4)}
  if(iyi){konfeti(x,300,50);SES.sv()}titre(iyi?60:[100,60,100]);
}
function ayril(m,tur,soz,ruh){m.durum='son';m.son={tur,soz,ruh};m.t=0;K.g[tur]++;if(m.rol)unluSonuc(m,tur==='dogru')}
function servis(m,p){ // p pizzasını m müşterisine ver
  if(!p||!bekler(m))return false;
  const r=degerlendir(m.s,p),f=m.kalan/m.top,x=m.x;
  if(r.dogru){
    const n=fiyatBul(m.s),B=AYAR.bahsis,R=reklam();let b=0;
    if(!r.fazla.length&&Math.random()<B.ihtimal(K.mem)*Math.min(1.4,R.bahsis))b=Math.max(1,Math.round(n*B.oran(K.mem)*(.6+.4*f)*R.bahsis*(K.rek.bahsis?AYAR.reklam.bahsis:1)));
    gelir(n);if(b)gelir(b,true);uc(`+${n}₺`,x,330,'#ffc72e');if(b)uc(`+${b}₺ bahşiş`,x,372,'#fff');
    const hizli=f>AYAR.mem.hizliEsik,coz=m.s.sacma&&!m.soruldu,xp=AYAR.xp.taban+m.s.ist.length*AYAR.xp.malzeme+(hizli?AYAR.xp.hizli:0)+(coz?AYAR.sacma.sormadanXp:0);uc(`+${xpKat(xp)} XP`,x,288,'#8fdcff');
    memDegis(r.fazla.length?AYAR.mem.fazlaMalzeme:AYAR.mem.dogru+(hizli?AYAR.mem.hizli:0));xpEkle(xp);
    ayril(m,'dogru',r.fazla.length?`Güzel olmuş, ama ${ve(r.fazla.map(kucuk))} nereden çıktı?`:m.s.sacma?sec(['Beni bir tek sen anladın usta!','İşte bu! Ne dediğimi ben bile bilmiyordum.']):hizli?sec(['Hem hızlı hem nefis!','Harika! Eline sağlık usta!']):sec(['Mmm, tam istediğim gibi!','Beklediğime değdi!']),1);
    konfeti(x,330,22);SES.para();titre(30);
  }else{
    const c=cezaKes(AYAR.ceza.yanlis(K.gun)),baska=mus.some(q=>q!==m&&bekler(q)&&degerlendir(q.s,p).dogru);
    uc(c?`−${c}₺`:'Yanlış pizza!',x,300,'#ff8a7a');memDegis(AYAR.mem.yanlis,x,345);
    ayril(m,'yanlis',baska?'Bu benim pizzam değil ki! Gidiyorum!':sozHata(r.hata[0]),.08);SES.kotu();titre([60,40,60]);
  }
  kaydet();return true;
}

/* ───────── Online sipariş: bilgisayar, kurye, yorum, itiraz ───────── */
function onlineGel(){
  const ad=sec(ONLINE_AD.filter(a=>!online.some(o=>o.ad===a))),top=AYAR.online.bekleme(K.zorluk);
  online.push({no:K.no++,ad,s:siparis(false,true),top,kalan:top,durum:'yeni',esik:0});calT=0;
  bildir('Yeni online sipariş! Bilgisayara dokun','#1f5fa8',3);titre([80,60,80]);pcYaz();
}
function onlineAl(no){const o=online.find(o=>o.no===no);if(!o||o.durum!=='yeni'||aktif())return;o.durum='alindi';SES.pit();pcYaz()}
const hazirTabak=()=>secT>=0&&tabaklar[secT]?secT:tabaklar.filter(Boolean).length===1?tabaklar.findIndex(Boolean):-1;
function hazir(p){ // online siparişi kuryeye hazırla
  const o=aktif();if(!o||!p)return false;online=online.filter(q=>q!==o);
  const r=degerlendir(o.s,p),f=o.kalan/o.top;
  const kay={no:o.no,ad:o.ad,gun:K.gun,s:o.s,p:{adet:{...p.adet},peynir:p.peynir.tam,sos:p.sos.tam},sure:Math.round(o.top-o.kalan),gec:f<AYAR.online.yildizSinir.uc,r,f,yildiz:0,yorum:'',iftira:false,itiraz:null,kalan:rast(...AYAR.online.yorumSn),yolda:true};
  K.gecmis.unshift(kay);K.gecmis=K.gecmis.filter((q,i)=>i<AYAR.yakinGecmis||!q.yildiz);K.g.online++;
  {const k={...DIS,t:0,faz:'gel',kay};yuru(k,{x:YER[0]+(YER[1]-YER[0])*.42,y:414,b:.62},1.2);kuryeler.push(k)}SES.kurye();bildir('Kurye yola çıktı, pizzayı alacak!','#1f5fa8');kaydet();pcYaz();return true;
}
function yorumGel(y){
  const O=AYAR.online,r=y.r;y.kalan=0;
  let yl,mt;
  if(r.dogru&&!r.fazla.length){
    if(K.gun>=O.iftiraGun&&Math.random()<O.iftira){ // iftira: sipariş doğru ama yorum yalan
      const ad=[...y.s.yok.map(k=>({tur:'vardi',k})),...y.s.ist.map(i=>({tur:i.bol&&Math.random()<.5?'az':'yoktu',k:i.k}))];
      if(!ad.length)ad.push({tur:'vardi',k:sec(acikMal())});
      y.iftira=true;yl=1+(Math.random()<.4);mt=yorumHata(sec(ad));
    }else if(y.gec){yl=3;mt='Pizza güzeldi ama çok geç geldi.'}
    else if(y.f<O.yildizSinir.bes){yl=4;mt=sec(['Lezzetliydi, biraz daha hızlı olabilirdi.','Güzel pizza, az bekledim ama değdi.'])}
    else{yl=5;mt=sec(['Sıcacık geldi, bayıldım!','Siparişim birebir doğruydu, teşekkürler!','Mahallenin en iyi pizzası!','Notumu tek tek okumuşlar, süper!'])}
  }else if(r.dogru){yl=3;mt=`${buyukAd(r.fazla[0])} istememiştim ama idare ettik.`}
  else{yl=r.hata.length>1?1:2;mt=yorumHata(r.hata[0])}
  y.yildiz=yl;y.yorum=mt;y.yeni=true;y.etki=O.yildizMem[yl];memDegis(y.etki);K.g.yildiz.push(yl);
  if(r.dogru){K.g.dogru++;xpEkle(AYAR.xp.taban+y.s.ist.length*AYAR.xp.malzeme)}else{K.g.yanlis++;const c=cezaKes(AYAR.ceza.yanlis(K.gun));if(c)uc(`−${c}₺ iade`,PC.x+60,300,'#ff8a7a')}
  bildir(`${y.ad}: ${yl} yıldız verdi`,yl>3?'#23822e':yl===3?'#8a5a00':'#c42a1c',2.6);yl>3?SES.dan():SES.kotu();delete y.r;delete y.f;kaydet();pcYaz();
}
function itirazEt(no){
  const y=K.gecmis.find(q=>q.no===no);if(!y||!y.yildiz||y.itiraz||y.yildiz>3)return;
  if(y.iftira){y.itiraz='hakli';memDegis(-y.etki);if(y.gun===K.gun){const i=K.g.yildiz.indexOf(y.yildiz);if(i>=0)K.g.yildiz.splice(i,1);K.g.silinen++}SES.para()}
  else{y.itiraz='haksiz';memDegis(AYAR.online.haksizItiraz);SES.kotu()}
  kaydet();pcYaz();
}

/* ───────── Stok ───────── */
let aceleK=null;
const tumMal=()=>[...Object.keys(TEMEL),...acikMal()];
function stokAl(k,n,kat=1){const f=Math.round(mal(k).fiyat*n*kat);if(K.para<f)return false;K.para-=f;K.gider+=f;K.stok[k]+=n;return true}
const aceleFiyat=k=>Math.round(mal(k).fiyat*AYAR.stok.acelePaket*AYAR.stok.aceleKat);
function aceleAc(k){ // gün içinde bitti: zaman durur, toptancıdan getirtilir
  aceleK=k;mod='acele';parmak=null;suruk=null;const f=aceleFiyat(k),var_=K.para>=f;
  $('acBaslik').textContent=mal(k).ad+' bitti!';$('acResim').src=RESIM[k];
  $('acYazi').textContent=var_?`Toptancı hemen ${AYAR.stok.acelePaket} adet getirir ama acele olduğu için pahalı. Kasada ${K.para}₺ var.`:`Kasada yeterli para yok (${f}₺ gerekiyor). Komşu bakkal ${AYAR.stok.veresiye} adet ödünç verebilir.`;
  etiket('acAl',var_?f+'₺ ile getirt':'Komşudan iste');const R=AYAR.reklam,h=R.malzemeHak-(K.rek.malzeme||0);$('acRek').hidden=!R.acik||h<1;etiket('acRek',`Reklam izle, ${R.malzeme} adet bedava`);SES.uyar();perde('acele');
}
function aceleReklam(){
  const k=aceleK;reklamIzle('Biten malzeme',`${AYAR.reklam.malzeme} adet ${kucuk(k)}`,ok=>{
    if(!ok){mod='acele';perde('acele');return}
    K.stok[k]+=AYAR.reklam.malzeme;K.rek.malzeme=(K.rek.malzeme||0)+1;SES.para();mod='oyun';perde(null);bildir(mal(k).ad+' geldi!','#1d7429');kaydet()});
}
function aceleAl(){
  const k=aceleK;if(!stokAl(k,AYAR.stok.acelePaket,AYAR.stok.aceleKat))K.stok[k]+=AYAR.stok.veresiye;
  SES.para();mod='oyun';perde(null);bildir(mal(k).ad+' geldi!','#23822e');kaydet();
}
function malKoy(p,k){ // p pizzasına bir porsiyon koy
  if(K.stok[k]<1)return aceleAc(k);const n=p.adet[k]||0;ustEkle(p,k);if((p.adet[k]||0)>n)K.stok[k]--;
}
/* Sabah önerisi: beklenen pizza sayısına göre her malzemeden kaç tane olsun */
const beklenen=()=>Math.round(gunSure()/AYAR.musteri.aralik(K.zorluk)*AYAR.musteri.tahmin[slotSay()]*reklam().gelis+(K.gun>=AYAR.online.gun?gunSure()/AYAR.online.aralik(K.zorluk):0));
const oneri=k=>TEMEL[k]?beklenen()+1:Math.ceil(beklenen()*(1.9+K.sv*.09)*1.35/acikMal().length);
const eksik=()=>tumMal().map(k=>[k,Math.max(0,oneri(k)-K.stok[k])]).filter(e=>e[1]);
function doldur(){ // para yettiği kadar, sırayla birer birer
  const e=eksik();let al=true;while(al){al=false;for(const q of e)if(q[1]>0&&stokAl(q[0],1)){q[1]--;al=true}}
}

/* ───────── Mutfak ───────── */
function copeAt(){K.g.cop++;SES.vur();const c=cezaKes(AYAR.ceza.cop);if(c)uc(`−${c}₺`,BT.cop.x+20,BT.cop.y-20,'#ff8a7a');kaydet()}
const sossuzVar=()=>[...mus.filter(m=>m.durum==='bekle'),...online].some(o=>o.s.yok.includes('sos')); // sossuz isteyen varsa sossuz pişirilebilir
const pisebilir=p=>p&&p.ac>=1&&(p.sos.tam||!p.sos.iz.length&&sossuzVar())&&(p.peynir.tam||!p.peynir.iz.length);
function firinaVer(i){
  let j=at;if(!pisebilir(tezgah[j])){const y=tezgah.findIndex(p=>pisebilir(p)&&(p.peynir.tam||p.ust.length));if(y>=0)j=y}
  const p=tezgah[j];
  if(!p)return bildir('Önce bir hamur al!');if(p.ac<1)return bildir('Önce hamuru aç!');
  if(!p.sos.tam&&(p.sos.iz.length||!sossuzVar()))return bildir(p.sos.iz.length?'Sos her yere sürülmedi!':'Sosu unuttun!');
  if(p.peynir.iz.length&&!p.peynir.tam)return bildir('Peynir her yere dağılmadı!');
  for(const u of p.ust)u.t=1;firin[i]={p,t:0,dan:false};tezgah[j]=null;SES.vur();
  const y=tezgah.findIndex(Boolean);if(y>=0)at=y;else arac=null;
}
function firindanAl(i){ // pişen pizza boş tabağa geçer
  const f=firin[i];if(!f)return;
  if(f.p.yanik){firin[i]=null;copeAt();bildir('Yandı! Pizza çöpe gitti.','#c42a1c');return}
  if(f.p.pis<1)return bildir('Daha pişmedi, biraz bekle!');
  const j=tabaklar.findIndex((t,i)=>!t&&i<TABAK.length);if(j<0)return bildir('Tabaklar dolu, önce birini ver!');
  tabaklar[j]=f.p;firin[i]=null;SES.pit();
}
/* Gün ortası kaydı: içerideki müşteriler, siparişler ve pizzalar da saklanır */
const pzSakla=p=>p&&{...p,ust:p.ust.map(u=>({...u,t:1})),...Object.fromEntries(['sos','peynir'].map(k=>[k,{iz:p[k].tam?p[k].iz.slice(0,1):p[k].iz,dolu:[...p[k].dolu],tam:p[k].tam}]))};
const pzAc=p=>p&&{...p,sos:{...p.sos,dolu:new Set(p.sos.dolu)},peynir:{...p.peynir,dolu:new Set(p.peynir.dolu)}};
const anlikAl=()=>({mus:mus.filter(m=>m.durum==='bekle').map(m=>({ki:KISI.indexOf(m.kisi),rol:m.rol,s:m.s,top:m.top,kalan:m.kalan,yer:m.yer,masa:m.masa,esik:m.esik,soruldu:m.soruldu})),
  online,tezgah:tezgah.map(pzSakla),firin:firin.map(f=>f&&{...f,p:pzSakla(f.p)}),tabaklar:tabaklar.map(pzSakla),unluSay,onSure});
function anlikAc(a){
  mus=a.mus.map(m=>{const q={...m,kisi:KISI[m.ki]||KISI[0],durum:'bekle',son:null,t:0,bt:0,vardi:true,yt:1};return Object.assign(q,yeriBul(q))});
  online=a.online;tezgah=tezgah.map((_,i)=>pzAc(a.tezgah[i])||null);firin=firin.map((_,i)=>{const f=a.firin[i];return f?{...f,p:pzAc(f.p)}:null});tabaklar=tabaklar.map((_,i)=>pzAc(a.tabaklar[i])||null);unluSay=a.unluSay;onSure=a.onSure;
  at=Math.max(0,tezgah.findIndex(Boolean));
  for(const q of K.gecmis)if(q.yolda){q.yolda=false;gelir(fiyatBul(q.s)+AYAR.fiyat.paket)}
}

/* ───────── Gün akışı: sabah (mağaza) → gün → gün sonu ───────── */
function gunAc(surdur){
  if(!surdur){K.saat=0;K.g=bosGun();K.g.mem0=Math.round(K.mem);K.anlik=null}
  K.faz='gun';K.basladi=true;mus=[];online=[];kuryeler=[];odak=suruk=arac=null;tezgah=Array(1+K.gel.hamurSlot).fill(null);at=0;secT=-1;firin=Array(SLOT).fill(null);tabaklar=Array(SLOT).fill(null);ucan=[];parti=[];bild=null;
  gelSure=.6;girecek=0;onSure=AYAR.online.ilk;unluSay=0;sonra=0;yogun=-1;kapali=false;ilkMus=!surdur;hedefKisi=hedefSec();sacmaIlk=!surdur&&K.gun===AYAR.sacma.gun;
  yerles();arka=null;if(surdur&&K.anlik){try{anlikAc(K.anlik)}catch(e){mus=[];online=[]}}
  gunIci=true;  mod='oyun';bant={s:'Gün '+K.gun,a:surdur?'Kaldığın yerden devam!':K.gun===1?'İpuçlarını takip et, ilk müşterin geliyor':'“'+(K.dukkan||'Dilim Dükkânı')+'” açıldı, kolay gelsin!',t:2};kaydet();perde(null);
}
function yeniZorluk(iyi,kotu){
  const Z=AYAR.zorluk,z=K.zorluk,o=iyi+kotu?iyi/(iyi+kotu):.7;if(K.gun<=Z.alistirma)return K.gun; // K.gun artık yarını gösterir
  return Math.max(Z.enAz,o>=Z.cokIyi?z+Z.artis[0]:o>=Z.iyi?z+Z.artis[1]:o<Z.berbat?z-Z.berbatAzalis:o<Z.kotu?z-Z.azalis:z);
}
function gunBitti(){
  for(const y of K.gecmis)if(!y.yildiz)yorumGel(y); // yoldaki yorumlar gün kapanmadan gelir
  mod='ozet';parmak=null;suruk=null;const d=K.g,net=d.satis+d.bahsis-d.ceza-K.gider,ort=d.yildiz.length?d.yildiz.reduce((a,b)=>a+b)/d.yildiz.length:0,iyi=d.dogru,kotu=d.yanlis+d.kacan;
  $('ozBaslik').textContent=(K.dukkan||'Dilim Dükkânı')+': gün '+K.gun+' bitti';
  $('ozYazi').textContent=!kotu&&iyi?'Kusursuz bir gün! Herkes mutlu ayrıldı.':iyi>=kotu?'Güzel iş çıkardın. Yarın daha da iyisi olur!':'Zor bir gündü ama dükkân ayakta. Yarın yeni bir gün!';
  const fark=Math.round(K.mem)-d.mem0;
  $('ozSayi').innerHTML=[[eksi(net)+'₺','net kazanç'],[d.satis+'₺','satış'],[d.bahsis+'₺','bahşiş'],[(K.gider?'−':'')+K.gider+'₺','malzeme'],[(d.ceza?'−':'')+d.ceza+'₺','ceza'],['+'+d.xp,'XP, seviye '+K.sv],[iyi+' / '+kotu,'mutlu / üzgün'],['%'+Math.round(K.mem),'memnuniyet ('+(fark<0?'−':'+')+Math.abs(fark)+')'],[d.cop||0,'çöpe giden pizza'],[d.yildiz.length?ort.toLocaleString('tr',{maximumFractionDigits:1})+' / 5':'—',d.yildiz.length?d.yildiz.length+' yorum'+(d.silinen?', '+d.silinen+' silindi':''):'yorum yok']].map(([a,b])=>`<div><b>${a}</b><i>${b}</i></div>`).join('');
  if(K.un&&K.un.bitis<=K.gun)K.un=null;K.gun++;K.zorluk=yeniZorluk(iyi,kotu);if(K.mem<50)K.mem+=(50-K.mem)*AYAR.mem.gece;K.faz='sabah';K.saat=0;K.gider=0;K.anlik=null;K.rek={};gunIci=false;kaydet();gsKazanc=Math.round((d.satis+d.bahsis)*AYAR.reklam.gunSonu);izlendi=false;ozetReklam();$('ozHedef').textContent=siradakiHedef();perde('ozet');SES.sv();
}
/* ───────── Reklamlar ───────── */
let gsKazanc=0,izlendi=false,rekSon=null,rekSaat=0,rekKalan=0,adsHazir=false;
function ozetReklam(){const b=$('ozRek');b.hidden=!AYAR.reklam.acik||gsKazanc<1;etiket('ozRek',`Reklam izle, +${gsKazanc}₺ kazan`)}
function siradakiHedef(){ // oyuncuya sıradaki büyük yükseltmeyi hatırlat
  const u=MAGAZA.filter(u=>K.gel[u.k]<u.fiyat.length&&!(u.gerek&&!K.gel[u.gerek])).map(u=>({u,s:K.gel[u.k]})).sort((a,b)=>/Slot/.test(b.u.k)-/Slot/.test(a.u.k)||a.u.fiyat[a.s]-b.u.fiyat[b.s])[0];
  return u?`Sıradaki hedef: ${/Slot/.test(u.u.k)?u.s+2+'. ':''}${u.u.ad.toLocaleLowerCase('tr')} (${u.u.fiyat[u.s].toLocaleString('tr')}₺${K.sv<u.u.sv[u.s]?', seviye '+u.u.sv[u.s]:''})`:'Bütün ekipman tamam, efsane bir dükkânın var!';
}
function adsYukle(){ // Google H5 Games Ads (yalnızca kendi sitende)
  const R=AYAR.reklam;if(!R.acik||R.saglayici!=='adsense'||!R.adsense||adsHazir)return;adsHazir=true;
  window.adsbygoogle=window.adsbygoogle||[];window.adBreak=window.adConfig=o=>{adsbygoogle.push(o)};
  const e=document.createElement('script');e.async=true;e.crossOrigin='anonymous';e.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+encodeURIComponent(R.adsense);if(R.adsTest)e.dataset.adbreakTest='on';if(R.cocuk)e.dataset.tagForChildDirectedTreatment='1';document.head.append(e);
  adConfig({preloadAdBreaks:'on',sound:K.ayar.ses?'on':'off'});
}
/* bitti(true) yalnızca reklam sonuna kadar izlenince çağrılır */
function reklamIzle(ad,odul,bitti){
  if(mod==='reklam')return;mod='reklam';parmak=null;suruk=null;let son=false;const R=AYAR.reklam;
  const f=ok=>{if(son)return;son=true;if(ok)izlendi=true;bitti(ok);agBak()};
  if(R.saglayici==='adsense'){let iz=false;perde(null);
    if(!window.adBreak){f(false);return uyar('Şu an reklam yok, birazdan dene')}
    return adBreak({type:'reward',name:ad,beforeAd:()=>{},afterAd:()=>{},beforeReward:g=>g(),adDismissed:()=>{},adViewed:()=>{iz=true},
      adBreakDone:b=>{f(iz);if(!iz)uyar(b&&b.breakStatus==='dismissed'?'Reklam yarıda kaldı, ödül verilmedi':'Şu an reklam yok, birazdan dene')}})}
  if(R.saglayici==='admob'){perde('bekle');return UYGULAMA.odullu(K.ayar.ses).catch(()=>null).then(v=>{perde(null);f(v===true);if(v!==true)uyar(v===false?'Reklam yarıda kaldı, ödül verilmedi':'Şu an reklam yok, birazdan dene')})}
  denemeReklam('Ödülün: '+odul,R.denemeSn,true,f);
}
function gecisReklam(bitti){ // ödülsüz kısa reklam: günler arasında, az önce ödüllü izlendiyse çıkmaz
  const R=AYAR.reklam,G=R.gecis,biten=K.gun-1;if(!R.acik||izlendi||biten<G.gun||(biten-G.gun)%G.her)return bitti();
  mod='reklam';let son=false;const f=()=>{if(son)return;son=true;bitti();agBak()};
  if(R.saglayici==='adsense'){if(!window.adBreak)return f();return adBreak({type:'next',name:'gun-arasi',beforeAd:()=>{},afterAd:()=>{},adBreakDone:f})}
  if(R.saglayici==='admob'){perde('bekle');return UYGULAMA.gecis(K.ayar.ses).catch(()=>null).then(()=>{perde(null);f()})}
  denemeReklam('Günler arasındaki kısa reklam',G.sn,false,f);
}
function denemeReklam(yazi,sn,odullu,f){
  rekSon=f;rekKalan=sn;$('rkYazi').textContent=yazi;const b=()=>{const v=rekKalan<=0;$('rkSay').textContent=v?'Bitti':rekKalan;$('rkTamam').hidden=!v;etiket('rkTamam',odullu?'Ödülü al':'Devam et');$('rkKapat').hidden=v||!odullu};
  b();perde('reklam');clearInterval(rekSaat);rekSaat=setInterval(()=>{if(document.hidden)return;rekKalan--;b();if(rekKalan<=0)clearInterval(rekSaat)},1000);
}
function rekBitir(ok){clearInterval(rekSaat);const f=rekSon;rekSon=null;if(f)f(ok)}
const uyar=s=>{if(mod==='magaza')$('mgNot').textContent=s;else if(mod==='ozet')$('ozYazi').textContent=s;else if(mod==='acele')$('acYazi').textContent=s;else bildir(s)};
/* Sabahki reklam ödülleri: ne kazanılacağı baştan yazar, her biri günde bir kez */
const ODUL=()=>{const R=AYAR.reklam,y=x=>'%'+Math.round((x-1)*100);return[
  {k:'koli',ikon:'tezgah',ad:'Malzeme kolisi',yazi:`Her malzemeden ${R.koli} adet.`},
  {k:'bahsis',ikon:'kalite',ad:'Bol bahşiş',yazi:`Bugün bahşişler ${R.bahsis} katı.`},
  {k:'sabir',ikon:'masa',ad:'Sabırlı müşteri',yazi:`Bugün ${y(R.sabir)} daha uzun beklerler.`},
  {k:'xp',ikon:'hiz',ad:'Çabuk seviye',yazi:`Bugün ${y(R.xp)} fazla XP.`},
  ...(K.un&&!K.un.iyi?[{k:'temiz',ikon:'dekor',ad:'İtibarı düzelt',yazi:'Influencerın kötü reklamı silinir.'}]:[])]};
function odulAl(k){
  const o=ODUL().find(o=>o.k===k);if(!o||K.rek[k])return;
  reklamIzle('Sabah: '+o.ad,o.ad+'. '+o.yazi,ok=>{
    if(ok){K.rek[k]=1;if(k==='koli')for(const q of tumMal())K.stok[q]+=AYAR.reklam.koli;if(k==='temiz')K.un=null;SES.para();kaydet()}
    mod='magaza';magazaYaz();perde('magaza')});
}
/* ───────── İnternet: bağlantı kopunca oyun durur, gelince kaldığı yerden sürer ───────── */
let agOnce=null;
function agBak(){
  const yok=AYAR.internet.gerekli&&navigator.onLine===false;
  if(yok&&mod!=='baglanti'&&mod!=='reklam'){if(mod==='pc'&&pcDonus==='oyun')pcKapat();const oy=mod==='oyun';agOnce=oy?['mola','mola']:[mod,acikPerde];if(oy){parmak=null;suruk=null}mod='baglanti';perde('baglanti')}
  else if(!yok&&mod==='baglanti'){mod=agOnce[0];perde(agOnce[1]);adsYukle()}
}
addEventListener('online',agBak);addEventListener('offline',agBak);setInterval(agBak,3000);
function magazaAc(){mod='magaza';mgSekme='malzeme';K.faz='sabah';magazaYaz();perde('magaza')}
let mgSekme='malzeme';
function magazaYaz(){
  $('mgBaslik').textContent=K.gun+'. gün sabahı';$('mgPara').textContent=K.para+'₺';
  $('mgNot').textContent=mgSekme==='odul'?'İstersen reklam izle, ödülü al. Her ödül günde bir kez alınır, izlemek zorunda değilsin.':(K.un?K.un.iyi?'Influencer reklamınızı yaptı: bugün daha çok müşteri ve bahşiş var!':'Influencer sizi kötüledi: bugün müşteri ve bahşiş az.':GUN_NOTU[K.gun])||(mgSekme==='malzeme'?`Bugün yaklaşık ${beklenen()} pizza bekleniyor. Biten malzemeyi gün içinde getirtmek daha pahalı.`:'Ekipman hep seninle kalır. En iyi yükseltmeler yüksek dükkân seviyesi ister, şu an seviye '+K.sv+'.');
  $('mgPc').hidden=K.gun<AYAR.online.gun;const mz=mgSekme==='malzeme',od=mgSekme==='odul';$('mgS3').parentNode.hidden=!AYAR.reklam.acik;$('mgS3').parentNode.setAttribute('aria-selected',od);
  $('mgS1').parentNode.setAttribute('aria-selected',mz);$('mgS2').parentNode.setAttribute('aria-selected',mgSekme==='ekipman');
  const e=eksik(),tut=e.reduce((t,[k,n])=>t+mal(k).fiyat*n,0);$('mgDoldur').hidden=!mz;$('mgDoldur').disabled=!e.length||!e.some(([k])=>K.para>=mal(k).fiyat);
  etiket('mgDoldur',!e.length?'Stok tamam':K.para>=tut?`Eksikleri tamamla, ${tut}₺`:'Paran yettiğince doldur');
  const l=$('mgListe');l.classList.toggle('mz',mz);l.classList.toggle('cok',mz&&tumMal().length>12);const P=AYAR.stok.paket;
  l.innerHTML=od?ODUL().map(o=>`<button data-odul="${o.k}" id="od-${o.k}" ${K.rek[o.k]?'disabled':''}><img src="${RESIM['i_'+o.ikon]}" alt=""><b>${o.ad}</b><span>${o.yazi}</span><em>${K.rek[o.k]?'Alındı':'Reklam izle'}</em></button>`).join(''):mz?tumMal().map(k=>{const f=mal(k).fiyat*P,n=K.stok[k];return`<button data-stok="${k}" id="st-${k}" class="${n<oneri(k)*.5?'azz':''}" ${K.para<f?'disabled':''}><img src="${RESIM[k]}" alt=""><b>${mal(k).ad}</b><span>Elinde ${n}</span><em>+${P} için ${f}₺</em></button>`}).join('')
  :MAGAZA.map(u=>{const n=u.fiyat.length,s=K.gel[u.k],dolu=s>=n,gr=u.gerek&&!K.gel[u.gerek],sv=!dolu&&K.sv<u.sv[s],f=u.fiyat[s],az=!dolu&&K.para<f;
    return`<button id="al-${u.k}" data-k="${u.k}" ${dolu||gr||sv||az?'disabled':''}><img src="${RESIM['i_'+u.ikon]}" alt=""><b>${u.ad}</b><span>${u.yazi}</span>${n>1?`<i class="kd">${s}/${n}</i>`:''}<em>${dolu?'Tamamlandı':gr?'Önce makine'.replace('makine',u.gerek==='tezgah'?'tezgâh':'makine'):sv?'Seviye '+u.sv[s]+' gerek':f.toLocaleString('tr')+'₺'}</em></button>`}).join('');
}

/* ───────── Güncelleme ───────── */
function guncelle(d){
  saat+=d;
  for(const p of parti){p.t-=d;p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=900*d;p.a+=d*6}parti=parti.filter(p=>p.t>0);
  for(const u of ucan)u.t+=d;ucan=ucan.filter(u=>u.t<1.9);
  if(bild&&(bild.t-=d)<=0)bild=null;if(bant&&(bant.t-=d)<=0)bant=null;
  const y=1-Math.exp(-d*8);kasa=Math.abs(K.para-kasa)<.6?K.para:lerp(kasa,K.para,y);gorXp=lerp(gorXp,K.xp/AYAR.xp.seviye(K.sv),y);gorMem=lerp(gorMem,K.mem,y);
  if(mod==='pc'&&pcDonus==='oyun')d*=AYAR.online.zaman;else if(mod!=='oyun')return;
  K.saat+=d;
  // gün saati ve yoğunluk
  const sk=saatKac(),yi=AYAR.gun.yogun.findIndex(q=>sk>=q.bas&&sk<q.son);
  if(yi!==yogun){yogun=yi;if(yi>=0&&!kapali){bant={s:AYAR.gun.yogun[yi].ad,a:'Müşteriler sıklaşıyor, elini çabuk tut!',t:2};SES.uyar()}}
  if(!kapali&&K.saat>=gunSure()){kapali=true;bant={s:'Kapanış saati',a:mus.length||online.length?'Yeni müşteri yok, içeridekileri tamamla':'Bugünlük bu kadar!',t:2.2};SES.dan()}
  const kat=yi>=0?AYAR.gun.yogun[yi].kat:1;
  // tezgâhtaki hamurlar: makine hepsini aynı anda açar
  tezgah.forEach((p,i)=>{if(!p)return;for(const u of p.ust)if(u.t<1)u.t=Math.min(1,u.t+d*6);
    if(p.ac<1&&K.gel.hamurMak)hamurAc(i,d/(AYAR.hamurMakinesi*etki('hamurHiz')))});
  // fırın
  firin.forEach(f=>{if(!f)return;f.t+=d;const s=pismeSn();f.p.pis=f.t/s;
    if(f.t>=s&&!f.dan){f.dan=true;SES.dan()}
    const kalan=s+AYAR.firin.tam-f.t;
    if(kalan<2.4&&kalan>0&&kalan%.6<d)SES.uyar();
    if(kalan<=0&&!f.p.yanik){f.p.yanik=true;SES.kotu();titre(120);bildir('Eyvah, pizza yandı!','#c42a1c')}});
  // yeni müşteriler: bazen iki üç kişi birden girer
  if(!kapali&&K.saat<gunSure()-6){
    if(!mus.length&&!girecek)gelSure=Math.min(gelSure,AYAR.musteri.bosBekleme);
    if(icerde()<hedefKisi&&mus.length<kapasite())gelSure-=d*kat*AYAR.musteri.gelisHizi[slotSay()]*reklam().gelis*AYAR.musteri.memnunGelis(K.mem);
    if(gelSure<=0){girecek=Math.max(0,Math.min(kapasite()-mus.length,hedefKisi-icerde()));girT=0;hedefKisi=hedefSec(kat);gelSure=AYAR.musteri.aralik(K.zorluk)*rast(.75,1.25);if(girecek>0)SES.gel()}
    if(girecek>0&&(girT-=d)<=0){girT=.32;girecek--;musteriGel()}
  }
  // müşteriler
  let kapiAc=false;
  for(let i=0;i<tezgahYeri();i++)if(!mus.some(m=>m.yer===i))oneAl(i);
  for(const m of mus){adim(m,d);if(m.yt>=1&&!m.vardi){m.vardi=true;m.bt=0}m.bt+=d;if(m.b<.5&&m.yt<1&&(m.masa<0||m.yt<.45))kapiAc=true;
    if(m.durum==='bekle'&&m.vardi){
      m.kalan-=d*(m.yer>=0?1:AYAR.musteri.masadaHiz);const e=AYAR.mem.sabirEsik[m.esik];
      if(e&&m.kalan/m.top<e[0]){m.esik++;memDegis(e[1],m.x,300);SES.uyar()}
      if(m.kalan<=0){m.kalan=0;memDegis(AYAR.mem.giden,m.x,320);if(m.masa>=0)bildir(m.kisi.ad+' beklemekten sıkılıp gitti!','#c42a1c');ayril(m,'kacan',sec(['Yeter, çok bekledim! Gidiyorum!','Ağaç oldum burada! Hoşça kal!']),0);SES.kotu();titre(150);kaydet()}
    }else if(m.durum==='son'){m.t+=d;if(m.t>(m.son.unlu?4.6:m.yer>=0?1.9:1)){m.durum='git';m.masa=m.yer=-1;yuru(m,DIS,1.2)}}
    else if(m.durum==='git'&&m.yt>=1)m.bitti=true;
  }
  mus=mus.filter(m=>!m.bitti);
  if(!bekler(odak))odak=mus.filter(bekler).sort((a,b)=>a.kalan-b.kalan)[0]||null;
  // online siparişler
  if(K.gun>=AYAR.online.gun){
    if(!kapali&&online.length<AYAR.online.enCok(slotSay())&&K.saat<gunSure()-25){onSure-=d*(kat>1?1.3:1);if(onSure<=0){onlineGel();onSure=AYAR.online.aralik(K.zorluk)*rast(.8,1.2)}}
    if(online.some(o=>o.durum==='yeni')){if((calT-=d)<=0){calT=6;SES.zil()}}
    for(const o of online){o.kalan-=d;if(o.kalan<=0){o.bitti=true;K.g.kacan++;memDegis(AYAR.online.iptal,PC.x+70,300);bildir(`${o.ad} online siparişini iptal etti!`,'#c42a1c');SES.kotu();kaydet()}}
    if(online.some(o=>o.bitti)){online=online.filter(o=>!o.bitti);pcYaz()}
    for(const k of kuryeler){k.t+=d;adim(k,d);if(k.b<.55&&k.yt<1)kapiAc=true;
      if(k.faz==='gel'){if(k.t>2.2){k.faz='git';yuru(k,DIS,1.4);const n=fiyatBul(k.kay.s)+AYAR.fiyat.paket;k.kay.yolda=false;gelir(n);uc(`+${n}₺ online`,k.x,310,'#ffc72e');SES.para();kaydet()}}
      else if(k.yt>=1)k.bitti=true}
    kuryeler=kuryeler.filter(k=>!k.bitti);
    for(const q of K.gecmis)if(!q.yildiz&&!kuryeler.some(k=>k.kay===q&&k.faz==='gel')){q.kalan-=d;if(q.kalan<=0){yorumGel(q);break}}
  }
  kapiA=lerp(kapiA,kapiAc?1:0,1-Math.exp(-d*9));
  if(kapali)girecek=0; // kapanırken kapıda kalan olursa gün takılmasın
  if(kapali&&!mus.length&&!online.length&&!kuryeler.length){sonra+=d;if(sonra>1.2)gunBitti()}
}

/* ───────── Ekran çizimi ───────── */
function siradaki(){ // ipucu yazısı ve parlayacak yer
  if(secT>=0&&tabaklar[secT])return['Kime verelim?','kisi'];
  const hz=firin.findIndex(f=>f&&f.p.pis>=1),dolu=tabaklar.findIndex(Boolean);
  if(hz>=0&&(dolu<0||firin[hz].p.yanik||tabaklar.some((t,i)=>!t&&i<TABAK.length)))return[firin[hz].p.yanik?'Yanık pizzayı fırından al':'Pizza pişti, fırından al!','goz'+hz];
  if(dolu>=0)return['Tabaktaki pizzaya dokun','tabak'+dolu];
  const p=tezgah[at],s=odak&&odak.s,is=mus.filter(bekler).length+online.length;
  if(!is)return[kapali?'':mus.length?'Müşteri geliyor…':'Müşteri bekleniyor…',null];
  if(!s&&!aktif()&&online.length)return['Bilgisayarda sipariş var, dokun!','pc'];
  if(!p){const b=firin.some(Boolean);return tezgah.some(q=>q)?['Hazırladığın pizzaya dokun',null]:b&&is<=firin.filter(Boolean).length?['Pizza pişiyor, gözün fırında olsun',null]:['Hamur kutusuna dokun','hamur']}
  if(p.ac<1)return K.gel.hamurMak?['Hamur makinesi çalışıyor',null]:['Hamuru parmağınla ovalayarak aç','pizza'];
  if(s&&s.sacma&&!odak.soruldu&&!p.sos.iz.length&&!p.ust.length)return['Kafan mı karıştı? "Nasıl yani?" diye sor',null];
  if(!p.sos.tam&&!(s&&s.yok.includes('sos')&&!p.sos.iz.length))return arac==='sos'?['Sosu hamurun her yerine sür','pizza']:['Sos kepçesini al','sos'];
  if(!p.peynir.tam&&!(s&&s.yok.includes('peynir')&&!p.peynir.iz.length))return arac==='peynir'?['Peyniri her yere serp','pizza']:['Şimdi peyniri al','peynir'];
  if(s&&K.gun===1){const e=s.ist.find(i=>(p.adet[i.k]||0)<(i.bol?2:1));
    if(e)return K.gel.tezgah||arac!==e.k?[MAL[e.k].ad+' kutusuna dokun',e.k]:[e.bol?'Pizzaya dokun: "bol" için 2 kez':'Pizzaya dokun','pizza']}
  else if(!p.ust.length)return['Malzemeleri siparişe göre ekle',null];
  const i=firin.findIndex((f,i)=>!f&&i<firinSay());return i<0?['Fırın dolu, biraz bekle',null]:['Hazırsa boş fırına dokun!','goz'+i];
}
const nabiz=()=>azHareket?1:.5+.5*Math.sin(saat*6);
function parla(x,y,w,h,r){g.save();g.globalAlpha=.55+.45*nabiz();const q=4+3*nabiz();kutu(g,x-q,y-q,w+2*q,h+2*q,r+q,null,'#fff',7);kutu(g,x-q-4,y-q-4,w+2*q+8,h+2*q+8,r+q+4,null,'#ef4136',5);g.restore()}
function dugme(b,s,renk,yr='#fff',aktif=true){
  kutu(g,b.x,b.y+6,b.w,b.h,18,KOYU);const a=b.bas>0?4:0;kutu(g,b.x,b.y+a,b.w,b.h-2,18,aktif?renk:'#d9cbdb',KOYU,5);
  if(s)yaz(g,s,b.x+b.w/2,b.y+a+b.h/2,sigdir(g,s,b.w-22,30,800),aktif?yr:'#7a6580','center',800);
}
function hud(){
  const son=W-84,a=14,ora=[.18,.26,.25,.31],top=son-14-a*3;let x=14;const kut=ora.map(o=>{const r={x,w:top*o};x+=r.w+a;return r});
  kut.forEach(k=>kutu(g,k.x,9,k.w,54,17,'#5a2f63'));
  let k=kut[0];madeni(g,k.x+30,36,20);{const s=Math.round(kasa)+'₺';yaz(g,s,k.x+60,36,sigdir(g,s,k.w-70,33,800),'#fff','left',800)}
  k=kut[1];yildiz(g,k.x+32,36,25,'#ffc72e');yaz(g,K.sv,k.x+32,37,22,KOYU,'center',800);
  const cub=(bx,by,bw,bh,o,r)=>{kutu(g,bx,by,bw,bh,bh/2,'#2a0f30');if(o>.02){g.save();g.beginPath();g.roundRect(bx,by,bw,bh,bh/2);g.clip();kutu(g,bx,by,bw*o,bh,0,r);kutu(g,bx+6,by+3,Math.max(0,bw*o-12),bh*.22,2,'rgba(255,255,255,.4)');g.restore()}};
  cub(k.x+66,36,k.w-82,17,sinir(gorXp,0,1),'#4fb8ff');yaz(g,'XP',k.x+68,23,21,'#fff','left',700);yaz(g,K.xp+'/'+AYAR.xp.seviye(K.sv),k.x+k.w-18,23,21,'#e8cdf0','right',600);
  // gün ve saat: turuncu bölgeler yoğun saatler
  k=kut[2];yaz(g,'Gün '+K.gun,k.x+16,24,26,'#fff','left',800);
  const sk=saatKac(),dk=Math.floor((sk%1)*6)*10,ss=kapali?'Kapalı':Math.floor(sk)+':'+String(dk).padStart(2,'0');yaz(g,ss,k.x+k.w-16,24,26,kapali?'#ff9a8c':yogun>=0?'#ffb04d':'#ffd76a','right',800);
  {const bx=k.x+16,bw=k.w-32,A=AYAR.gun,o=q=>(q-A.acilis)/(A.kapanis-A.acilis);kutu(g,bx,43,bw,11,5,'#2a0f30');for(const q of A.yogun)kutu(g,bx+bw*o(q.bas),43,bw*(o(q.son)-o(q.bas)),11,0,'#ff8a2e');kutu(g,bx,43,Math.max(8,bw*o(sk)),11,5,'rgba(255,255,255,.55)');daire(g,bx+bw*o(sk),48.5,8,8,'#fff',KOYU,3)}
  k=kut[3];const u=gorMem/100,yr=u>.6?'#ffc72e':u>.3?'#ff9a3d':'#ff5a4a';daire(g,k.x+32,36,21,21,yr,KOYU,4);daire(g,k.x+25,31,3,4,KOYU);daire(g,k.x+39,31,3,4,KOYU);const e=lerp(-8,9,u);yol(g,`M${k.x+22} ${43-e*.3}Q${k.x+32} ${43+e} ${k.x+42} ${43-e*.3}`,null,KOYU,4);
  cub(k.x+62,36,k.w-78,17,u,yr);yaz(g,K.un?K.un.iyi?'Reklam var!':'Kötü reklam!':'Memnuniyet',k.x+64,23,21,K.un?K.un.iyi?'#a9f08a':'#ff9a8c':'#fff','left',700);yaz(g,'%'+Math.round(gorMem),k.x+k.w-18,23,21,'#e8cdf0','right',600);
  const b=BT.mola;kutu(g,b.x,b.y,b.w,b.h-2,17,'#ffc72e');kutu(g,b.x+18,b.y+15,8,25,3,KOYU);kutu(g,b.x+32,b.y+15,8,25,3,KOYU);
}
function sabirCub(x,y,w,h,f){
  const r=f>.55?'#4fc14a':f>.28?'#ffb01f':'#ef4136';kutu(g,x,y,w,h,h/2,'#fff',KOYU,5);
  if(f>.01){g.save();g.beginPath();g.roundRect(x+4,y+4,w-8,h-8,(h-8)/2);g.clip();kutu(g,x+4,y+4,(w-8)*f,h-8,0,r);g.restore()}
}
/* Tezgâhtaki herkesin balonu yan yana: dokunduğun müşterinin sözü tam yazılır, ötekilerde yalnız simgeler */
function balonlar(){
  const l=mus.filter(m=>m.yer>=0&&m.vardi&&m.yt>=1&&m.durum!=='git').sort((a,b)=>a.x-b.x),x0=122,x1=W-8,pay=(x1-x0)/YER.length;
  const k=l.map(m=>{const o=m===odak,s=m.durum==='son',w=o||m.son?.unlu?Math.min(pay*1.28,470):s?pay*.86-6:Math.min(pay*.86-6,m.s.sacma&&!m.soruldu?230:Math.max(110,(n=>n>4&&(pay*.86-6)/n<46?Math.ceil(n/2):n)(sipSimge(m.s).length)*62+26));return{m,o,w,x:m.x-w/2}});
  const tp=k.reduce((t,q)=>t+q.w+6,0),sg=x1-x0;if(tp>sg)for(const q of k){q.w*=sg/tp;q.x=q.m.x-q.w/2}
  let e=x0;for(const q of k){q.x=Math.max(q.x,e);e=q.x+q.w+6}
  e=x1;for(const q of[...k].reverse()){q.x=Math.min(q.x,e-q.w);e=q.x-6}
  for(const q of k)balon(q.m,q.x,q.w,q.o);
}
function simgeler(ik,ox,iy,w,rm){
  const n=ik.length,a=Math.min(rm*2+12,w/n);
  ik.forEach((i,j)=>{const ix=ox+(j-(n-1)/2)*a,r=Math.min(rm,a/2-1.5),q=r*.4+1;daire(g,ix,iy,r,r,i.v?'#dff5d0':'#ffd5cf');malIkon(g,i.k,ix,iy,r*1.6);
    const bx=ix+r*.7,by=iy+r*.72;daire(g,bx,by,q,q,i.v?'#2f9e3a':'#d8281e','#fff',2.5);
    yol(g,i.v?`M${bx-q*.45} ${by}L${bx-q*.1} ${by+q*.35}L${bx+q*.45} ${by-q*.35}`:`M${bx-q*.38} ${by-q*.38}L${bx+q*.38} ${by+q*.38}M${bx+q*.38} ${by-q*.38}L${bx-q*.38} ${by+q*.38}`,null,'#fff',3);
    if(i.bol){kutu(g,ix-r-3,iy-r-4,34,20,8,'#ef4136','#fff',2.5);yaz(g,'bol',ix-r+14,iy-r+6,18,'#fff','center',800)}});
}
const sipSimge=s=>[...s.ist.map(i=>({k:i.k,bol:i.bol,v:1})),...(s.sade?[{k:'peynir',v:1}]:[]),...s.yok.map(k=>({k,v:0}))];
function balon(m,x,w,odakta){
  const son=m.durum==='son',sor=!son&&m.s.sacma&&!m.soruldu,ox=x+w/2,y=80;m.sor=null;
  let st=[],b=24;const s=son?m.son.soz:odakta?m.soruldu?m.s.acik:m.s.soz:'';
  if(s)while((st=satirla(g,s,w-26,b)).length>(son?4:3)&&b>17)b--;
  const ik=son||sor?[]:sipSimge(m.s),sh=b*1.08,iki=!odakta&&ik.length>4&&w/ik.length<46,alt=sor?58:ik.length?iki?104:odakta?56:52:0,h=st.length*sh+alt+(st.length?20:12);
  g.save();if(!azHareket){const q=Math.min(1,.7+m.bt*2);g.translate(m.x,y+h);g.scale(q,q);g.translate(-m.x,-(y+h))}
  const kx=sinir(m.x,x+34,x+w-34);
  yol(g,`M${x+18} ${y}H${x+w-18}Q${x+w} ${y} ${x+w} ${y+18}V${y+h-18}Q${x+w} ${y+h} ${x+w-18} ${y+h}H${kx+14}L${m.x} ${y+h+17}L${kx-14} ${y+h}H${x+18}Q${x} ${y+h} ${x} ${y+h-18}V${y+18}Q${x} ${y} ${x+18} ${y}Z`,son?m.son.tur==='dogru'?'#fff2b8':'#ffd9d2':'#fff',odakta&&!son?'#1f6fd0':KOYU,6);
  st.forEach((l,i)=>yaz(g,l,ox,y+10+sh*(i+.5),b,KOYU,'center',600));
  const iy=y+(st.length?14:6)+st.length*sh+26;
  if(sor){m.sor={x:ox-92,y:iy-24,w:184,h:52};dugme(m.sor,'Nasıl yani?','#1f6fd0')}else if(iki){const y2=Math.ceil(ik.length/2);simgeler(ik.slice(0,y2),ox,iy,w-14,23);simgeler(ik.slice(y2),ox,iy+51,w-14,23)}else if(ik.length)simgeler(ik,ox,iy,w-14,24);
  g.restore();
}
function masaCiz(i){ // arkadaki masalar: tezgâhta yer yoksa burada beklenir
  const b=MASA[i],m=mus.find(m=>m.masa===i),r=42;
  kutu(g,b.x-21,b.y-76,42,62,11,'#c97a3c',KOYU,4);kutu(g,b.x-13,b.y-67,26,20,5,'#8f4c22');
  if(m)kisiCiz(g,m.kisi,m.x,m.y-ziplat(m),m.b,m.son?m.son.ruh:m.kalan/m.top,saat);
  daire(g,b.x,b.y-6,r,13,'#c9322a',KOYU,4);daire(g,b.x,b.y-11,r,12,'#ef4136',KOYU,4);
  if(m&&m.vardi&&m.durum==='bekle')sabirCub(b.x-34,b.y+4,68,17,m.kalan/m.top);
}
const ziplat=m=>m.yt<1&&!azHareket?Math.abs(Math.sin(saat*11))*16*m.b:0;
function kapiCiz(){ // iki kanatlı cam kapı içeri doğru açılır
  const k=KAPI,a=kapiA*1.25,w=k.w/2,gn=w*Math.cos(a),dy=Math.sin(a)*16;
  for(const i of[-1,1]){const hx=k.x+i*w,ix=hx-i*gn,q=(u,v)=>`${lerp(hx,ix,u)} ${lerp(lerp(k.y,k.y-dy*.4,u),lerp(k.y+k.h,k.y+k.h+dy,u),v)}`;
    yol(g,`M${q(0,0)}L${q(1,0)}L${q(1,1)}L${q(0,1)}Z`,'#1f6fb8',KOYU,5);
    yol(g,`M${q(.16,.08)}L${q(.84,.08)}L${q(.84,.66)}L${q(.16,.66)}Z`,'#bfe6fb',KOYU,4);yol(g,`M${q(.3,.5)}L${q(.62,.14)}M${q(.5,.56)}L${q(.74,.3)}`,null,'#fff',4);
    yol(g,`M${q(.16,.74)}L${q(.84,.74)}L${q(.84,.92)}L${q(.16,.92)}Z`,'#2f86d6',KOYU,4);yol(g,`M${q(.92,.46)}L${q(.92,.62)}`,null,'#ffc72e',7)}
  const sx=k.x+(1-kapiA)*0,s=kapali?'KAPALI':'AÇIK',al=azHareket?0:kapiA*Math.sin(saat*14)*.18;
  g.save();g.translate(sx,k.y-14);g.rotate(al*.4);kutu(g,-52,-4,104,34,9,kapali?'#ef4136':'#2f9e3a','#fff',4);yaz(g,s,0,13,24,'#fff','center',800);g.restore();
}
function fisCiz(){ // alınan online siparişin fişi sol duvarda asılı durur
  const o=aktif();if(!o)return;const b=FIS,cx=b.x+b.w/2,z=b.w/8,l=sipSimge(o.s);
  let d=`M${b.x} ${b.y}H${b.x+b.w}V${b.y+b.h}`;for(let i=0;i<8;i++)d+=`l${-z} ${i%2?9:-9}`;
  yol(g,d+'Z','#fff3b0',KOYU,5);daire(g,cx,b.y+1,7,7,'#ef4136',KOYU,3);yaz(g,'Online #'+o.no,cx,b.y+20,sigdir(g,'Online #'+o.no,b.w-10,22,800),'#1f5fa8','center',800);
  const sut=l.length>4?3:2,r=sut>2?15:19;for(let i=0;i<l.length;i+=sut)simgeler(l.slice(i,i+sut),cx,b.y+56+(i/sut)*(l.length>6?36:45),b.w-6,r);
  sabirCub(b.x+8,b.y+b.h-38,b.w-16,20,o.kalan/o.top);
}
function kutuCiz(b,vurgu){
  const kilit=!acikMi(b.k),se=arac===b.k,n=tezgah[at]&&tezgah[at].adet[b.k];const y=b.y-(se?4:0),h=b.h-6;
  kutu(g,b.x,b.y+7,b.w,h,14,KOYU);kutu(g,b.x,y,b.w,h,14,kilit?'#8d7d99':se?'#fff':'#ffe6bd',se?'#ef4136':KOYU,se?7:5);
  const cx=b.x+b.w/2;if(!kilit)kutu(g,b.x+7,y+7,b.w-14,h-35,9,se?'#ffe9a8':'#d98f4a');
  g.save();g.translate(cx,y+35);{const o=Math.min(.76,b.w/112);g.scale(o,o)}
  if(b.k==='hamur')[[-34,8,24],[34,8,24],[0,-2,28]].forEach(([a,c,r])=>{daire(g,a,c,r,r*.86,'#ffeec9',KOYU,5);daire(g,a-r*.25,c-r*.3,r*.35,r*.22,'#fff')});
  else if(b.k==='sos'){kepce(28,-8,.62);daire(g,-6,4,42,25,'#8fd0ff',KOYU,5);daire(g,-6,-1,34,17,'#e8392b',KOYU,4);daire(g,-16,-6,9,4,'#ff8172')}
  else if(b.k==='peynir')peynirIkon(g,0,0,1);
  else if(kilit){kutu(g,-17,-4,34,28,7,'#ffc72e',KOYU,5);yol(g,'M-10-5V-14Q0-28 10-14V-5',null,KOYU,6);daire(g,0,9,4,5,KOYU)}
  else[[-26,-9,.4],[25,-11,-.5],[-24,13,1.4],[26,13,2],[0,2,0]].forEach(([a,c,r])=>koy(g,b.k,a,c,46,r));
  g.restore();
  const s=kilit?'Seviye '+b.sv:b.ad;yaz(g,s,cx,y+h-15,sigdir(g,s,b.w-8,22,700,12),kilit?'#fff':KOYU,'center',700);
  if(!kilit){const q=K.stok[b.k],az=q<=AYAR.stok.az;kutu(g,b.x+2,y+2,32,23,8,az?'#ef4136':'#fff',KOYU,3);yaz(g,q,b.x+18,y+14,20,az?'#fff':KOYU,'center',800)}
  if(n){daire(g,b.x+b.w-13,y+13,15,15,'#1f6fd0','#fff',3);yaz(g,'×'+n,b.x+b.w-13,y+13,18,'#fff','center',800)}
  if(vurgu)parla(b.x,y,b.w,h,14);
}
function kepce(x,y,s){g.save();g.translate(x,y);g.scale(s,s);yol(g,'M6-6L58-70',null,KOYU,17);yol(g,'M6-6L58-70',null,'#c97a3c',8);daire(g,0,0,25,19,'#b9c6d8',KOYU,5);daire(g,0,-3,18,12,'#e8392b');g.restore()}
function merdane(x,y,a,o=1){g.save();g.translate(x,y);g.rotate(a);g.scale(o,o);kutu(g,-92,-9,184,18,9,'#a8562a',KOYU,5);kutu(g,-62,-20,124,40,14,'#eab06c',KOYU,5);kutu(g,-52,-13,104,8,4,'#ffd9a3');g.restore()}
function firinCiz(vurgu){
  const sur1=pismeSn(),tam=AYAR.firin.tam;
  GOZ.forEach((z,i)=>{
    const acik=i<firinSay(),f=firin[i],cx=z.x+z.w/2,d=`M${z.x} ${z.y+z.h}V${z.y+48}Q${z.x} ${z.y} ${cx} ${z.y}Q${z.x+z.w} ${z.y} ${z.x+z.w} ${z.y+48}V${z.y+z.h}Z`;
    yol(g,d,'#8a93a6',KOYU,15);yol(g,d,acik?'#3a1626':'#a5673c','#c3cad8',7);
    if(!acik){for(let j=0;j<3;j++)yol(g,`M${z.x+8} ${z.y+36+j*26}H${z.x+z.w-8}`,null,'#7d4725',4);kutu(g,z.x+7,z.y+38,z.w-14,50,9,'#fff3dc',KOYU,4);yaz(g,'Mağaza',cx,z.y+52,sigdir(g,'Mağaza',z.w-24,21,700),KOYU,'center',700);yaz(g,'satıyor',cx,z.y+73,sigdir(g,'satıyor',z.w-22,19,700),KOYU,'center',700);return}
    g.save();g.clip(new Path2D(d));
    const l=g.createRadialGradient(cx,z.y+z.h,10,cx,z.y+z.h,z.w*.7);l.addColorStop(0,'#ff9a2e');l.addColorStop(1,'rgba(200,40,30,0)');g.globalAlpha=.75+.2*(azHareket?0:Math.sin(saat*9+i));g.fillStyle=l;g.fillRect(z.x,z.y,z.w,z.h);g.globalAlpha=1;
    for(let j=0;j<5;j++){const ax=z.x+z.w*(j+.5)/5,ah=20+7*Math.sin(j*2+(azHareket?0:saat*8));yol(g,`M${ax-14} ${z.y+44}Q${ax-13} ${z.y+44-ah*.5} ${ax} ${z.y+40-ah}Q${ax+13} ${z.y+44-ah*.5} ${ax+14} ${z.y+44}Z`,j%2?'#ff6a24':'#ffb52e')}
    kutu(g,z.x,z.y+42,z.w,6,0,'#5d2434');
    if(f&&!(suruk&&suruk.tur==='firin'&&suruk.i===i&&suruk.uz>14)){g.save();g.translate(cx,z.y+78);g.scale(1,.56);pizzaCiz(g,f.p,0,0,Math.min(64,z.w*.44),false);g.restore()}
    g.restore();yol(g,d,null,'#c3cad8',7);
    const hz=!f&&(pisebilir(tezgah[at])||tezgah.some(p=>pisebilir(p)&&p.peynir.tam));
    if(hz){const pw=z.w-8;kutu(g,cx-pw/2,z.y+50,pw,46,14,'#ff7a2e','#fff',4);yaz(g,'Fırına ver',cx,z.y+73,sigdir(g,'Fırına ver',pw-10,26,800),'#fff','center',800)}
    else if(!f)yaz(g,'Boş',cx,z.y+76,24,'#ffb98a','center',600);
    // gösterge: sarı çiğ, yeşil tam, kırmızı yanık
    const T=sur1+tam+2.5,gx=z.x+2,gw=z.w-4,gy=z.y+z.h+14,p=t=>gx+gw*Math.min(1,t/T);
    kutu(g,gx-4,gy-4,gw+8,25,12,KOYU);g.save();g.beginPath();g.roundRect(gx,gy,gw,17,8);g.clip();
    kutu(g,gx,gy,gw,17,0,'#ffd76a');kutu(g,p(sur1),gy,gw,17,0,'#4fc14a');kutu(g,p(sur1+tam),gy,gw,17,0,'#ef4136');g.restore();
    if(f){const nx=p(f.t),kl=sur1+tam-f.t;yol(g,`M${nx} ${gy+18}L${nx-9} ${gy-9}H${nx+9}Z`,'#fff',KOYU,4);
      if(f.p.pis>=1&&!f.p.yanik){const y2=kl<2.4;const ew=Math.min(92,z.w+4);kutu(g,cx-ew/2,z.y-8,ew,32,12,y2?'#ef4136':'#2f9e3a','#fff',4);yaz(g,y2?'Yanıyor!':'Pişti!',cx,z.y+8,ew<90?19:22,'#fff','center',800)}
      if(f.p.yanik||kl<2.4)for(let j=0;j<4;j++){const u=azHareket?.4:(saat*.6+j*.25)%1;g.globalAlpha=(1-u)*.7;daire(g,cx+Math.sin(j*4+u*3)*30,z.y+50-u*110,12+u*20,11+u*18,f.p.yanik?'#4a3d4f':'#cfc5d3');g.globalAlpha=1}}
    if(vurgu==='goz'+i)parla(z.x-5,z.y-5,z.w+10,z.h+6,34);
  });
}
function oyunCiz(){
  const [ip,vur]=siradaki(),acil=/^(kisi|pc|tabak|goz)/.test(vur||'')&&!(vur.startsWith('goz')&&tezgah[at]&&!firin[+vur[3]]),V=K.ayar.ipucu&&(K.gun===1||acil)?vur:null;
  const pcVar=K.gun>=AYAR.online.gun,secili=secT>=0&&tabaklar[secT];
  // akşam olurken kapının dışı kızarır
  const ak=sinir((saatKac()-16.5)/4,0,1);if(ak>0){g.globalAlpha=ak*.5;kutu(g,KAPI.x-KAPI.w/2,KAPI.y,KAPI.w,KAPI.h,0,'#6a2f8f');g.globalAlpha=1}
  const kisi=m=>kisiCiz(g,m.kisi,m.x,m.y-ziplat(m),m.b,m.son?m.son.ruh:m.kalan/m.top,saat,m.son&&m.son.tur==='dogru'&&m.durum!=='git',m.durum==='git');
  const kur=k=>{kisiCiz(g,KURYE,k.x,k.y-ziplat(k),k.b,1,saat,false,k.faz==='git');if(k.faz==='gel'&&k.yt>=1)pizzaKutusu(g,k.x+2,k.y-46,.8)};
  const ayakta=[...mus.filter(m=>m.masa<0).map(m=>[m.b,()=>kisi(m)]),...kuryeler.map(k=>[k.b,()=>kur(k)])].sort((a,b)=>a[0]-b[0]);
  g.save();g.beginPath();g.rect(0,74,W,TZ-66);g.clip();
  for(const[b,f]of ayakta)if(b<.39)f();
  kapiCiz();
  for(let i=0;i<K.gel.masa;i++)masaCiz(i);
  for(const[b,f]of ayakta)if(b>=.39)f();
  g.restore();
  if(!tezgahK)tezgahK=tezgahCiz();g.drawImage(tezgahK,0,0,W,H);
  // sabır çubukları
  for(const m of mus)if(bekler(m)){const f=m.kalan/m.top,t=m.kisi.ad+'  '+Math.ceil(m.kalan);
    if(secili){const q=5+4*nabiz();kutu(g,m.x-88-q,370-q,176+2*q,30+2*q,18,'#2f9e3a','#fff',4)}
    sabirCub(m.x-88,370,176,30,f);yaz(g,secili?'Buna ver':t,m.x,385,sigdir(g,t,158,20,800),'#fff','center',800,KOYU,5)}
  // online köşesi
  if(pcVar){const n=online.filter(o=>o.durum==='yeni').length,y=K.gecmis.filter(q=>q.yeni).length;bilgisayarCiz(g,PC.x+PC.w/2,PC.y+58,n||y,!!n,saat);if(V==='pc')parla(PC.x+2,PC.y+4,PC.w-4,PC.h-4,16)}
  fisCiz();if(aktif()&&secili){parla(FIS.x+4,FIS.y+4,FIS.w-8,FIS.h-10,8);kutu(g,FIS.x+6,FIS.y+FIS.h-46,FIS.w-12,38,12,'#1f6fd0','#fff',4);yaz(g,'Hazır',FIS.x+FIS.w/2,FIS.y+FIS.h-27,26,'#fff','center',800)}
  balonlar();
  // hamurlar (perspektif için basık)
  TAHTA.forEach((t,i)=>{const p=tezgah[i];g.save();g.translate(t.x,t.y);g.scale(1,EGIM);
    if(p)pizzaCiz(g,p,0,0,t.r);else{g.setLineDash([14,12]);daire(g,0,0,t.r*.8,t.r*.8,null,'rgba(200,130,70,.55)',5);g.setLineDash([])}
    if(p&&i===at&&(TAHTA.length>1||V==='pizza')){g.globalAlpha=V==='pizza'?.4+.6*nabiz():1;daire(g,0,0,t.r+6,t.r+6,null,'#1f6fd0',6)}g.restore();
    if(p&&p.ac<1){const w=Math.min(150,t.r*1.2),y=t.y+t.r*EGIM-22;kutu(g,t.x-w/2,y,w,18,9,'#fff',KOYU,5);kutu(g,t.x-w/2+4,y+4,Math.max(10,(w-8)*p.ac),10,5,'#ef4136');if(K.gel.hamurMak)merdane(t.x,t.y+Math.sin(saat*9+i)*t.r*.35,0,Math.min(1,t.r/110))}});
  firinCiz(V);
  // tabaklar
  TABAK.forEach((t,i)=>{const p=tabaklar[i],se=i===secT&&p,y=t.y-(se?8:0);daire(g,t.x,t.y+7,t.r,t.r*EGIM,KOYU);daire(g,t.x,y,t.r,t.r*EGIM,se?'#cfe6ff':'#fff',se?'#1f6fd0':KOYU,se?7:5);
    if(p&&!(suruk&&suruk.tur==='tabak'&&suruk.i===i&&suruk.uz>14)){g.save();g.translate(t.x,y-2);g.scale(1,EGIM);pizzaCiz(g,p,0,0,t.r-5,false);g.restore()}
    else{daire(g,t.x,y,t.r*.72,t.r*.72*EGIM,'#dbeeff','#a9cdf0',3);yaz(g,'Tabak',t.x,y,Math.min(22,t.r*.44),'#41688f','center',700)}
    if(V==='tabak'+i&&p)parla(t.x-t.r,y-t.r*EGIM,t.r*2,t.r*2*EGIM,40)});
  if(BT.cop.bas>0)BT.cop.bas--;const cp=secili||tezgah[at];
  dugme(BT.cop,'','#fff','#fff',!!cp);{const b=BT.cop,x=b.x+b.w/2,y=b.y+b.h/2+(b.bas>0?4:0);yol(g,`M${x-14} ${y-10}H${x+14}L${x+11} ${y+18}H${x-11}ZM${x-18} ${y-11}H${x+18}M${x-6} ${y-17}H${x+6}M${x-4} ${y-2}V${y+11}M${x+5} ${y-2}V${y+11}`,null,cp?KOYU:'#7a6580',4.5)}
  for(const b of KUTU)kutuCiz(b,V===b.k);
  // ipucu şeridi; pizza seçiliyse üstündekiler gösterilir
  const s=bild?bild.s:K.ayar.ipucu||secili?ip:'';if(s){const mr=Object.entries(secili&&!bild?secili.adet:{}),iw=secili&&!bild?(mr.length+(secili.sos.tam?1:0)+(secili.peynir.tam?1:0))*46+20:0,b=sigdir(g,s,430,24,700);g.font=yaziTipi(b,700);const w=g.measureText(s).width+34+iw,x=Math.min(W/2-w/2,SAG.x-w-4),y=405;
    kutu(g,x,y,w,38,19,bild?bild.r:KOYU,'#fff',4);yaz(g,s,x+17,y+19,b,'#fff','left',700);
    if(iw){let q=x+w-iw+10;for(const[k,n]of[...(secili.sos.tam?[['sos',0]]:[]),...(secili.peynir.tam?[['peynir',0]]:[]),...mr]){malIkon(g,k,q+12,y+19,29);if(n)yaz(g,'×'+n,q+33,y+20,18,'#ffd76a','center',800);q+=46}}}
  hud();
  if(suruk){const{x,y,tur}=suruk,p=tur==='tabak'?tabaklar[suruk.i]:tur==='firin'&&firin[suruk.i]?firin[suruk.i].p:null;
    if(tur==='ac')merdane(x,y,suruk.a||0,Math.min(1,TAHTA[0].r/110));
    else if(p){if(suruk.uz>14)pizzaCiz(g,p,x,y-26,58)}
    else if(tur==='arac'&&arac&&suruk.uz>12){if(arac==='sos')kepce(x,y-6,1);else if(arac==='peynir')peynirIkon(g,x,y-34,.8);else koy(g,arac,x,y-28,66)}}
}
function menuCiz(){
  sokak(g,0,0,W,H);
  g.fillStyle='#ffc22e';g.fillRect(0,60,W*.57,H);g.fillStyle='#ffb11c';for(let x=0;x<W*.57;x+=70)g.fillRect(x,60,35,H);
  kutu(g,W*.57-6,60,12,H,0,KOYU);
  // tente
  const n=16,t=W/n;for(let i=0;i<n;i++)yol(g,`M${i*t} 0H${(i+1)*t}V70Q${(i+.5)*t} 118 ${i*t} 70Z`,i%2?'#fff':'#ef4136',KOYU,5);
  kisiCiz(g,KISI[1],W*.93,600,1.05,1,saat);kisiCiz(g,KISI[2],W*.645,600,1.02,1,saat+2);
  ascCiz(g,W*.79,640,1.34,saat);
  yol(g,`M${W*.57} 606H${W+10}V${H+10}H${W*.57}Z`,'#d9352b',KOYU,7);kutu(g,W*.57-14,594,W*.5,30,10,'#fff3dc',KOYU,7);
  pizzaCiz(g,MP,W*.79,590,150);
}
const MP=yeniPizza();MP.ac=1;MP.pis=1;MP.sos.tam=MP.peynir.tam=true;['mantar','sucuk','biber','zeytin'].forEach((k,j)=>{for(let i=0;i<5;i++){const n=i*4+j,r=.7*Math.sqrt((n+.5)/20),a=n*2.39996;MP.ust.push({k,x:Math.cos(a)*r,y:Math.sin(a)*r,a:n,t:1})}});
function ciz(){
  g.setTransform(cv.width/W,0,0,cv.height/H,0,0);
  if(mod==='menu'||mod==='isim'&&ayarDonus==='menu'||mod==='ayar'&&ayarDonus==='menu'||mod==='magaza'||mod==='pc'&&pcDonus==='magaza')menuCiz();
  else{if(!arka){arka=arkaCiz();tezgahK=null}g.drawImage(arka,0,0,W,H);oyunCiz()}
  for(const p of parti){g.save();g.globalAlpha=Math.min(1,p.t*2);g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.k;g.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.4);g.restore()}
  for(const u of ucan){g.globalAlpha=Math.min(1,(1.9-u.t)*2);g.font=yaziTipi(32,800);const w=g.measureText(u.s).width/2+12;yaz(g,u.s,sinir(u.x,w,W-w),u.y-(1-Math.exp(-u.t*2.5))*56,32,u.r,'center',800,KOYU,9);g.globalAlpha=1}
  if(bant&&mod==='oyun'){const q=azHareket?1:Math.min(1,bant.t*5),y=H*.44;g.globalAlpha=q;kutu(g,-10,y-66,W+20,132,0,'#ef4136',KOYU,8);yaz(g,bant.s,W/2,y-20,62,'#fff','center',800,KOYU,12);yaz(g,bant.a,W/2,y+36,30,'#fff','center',700);if(bant.k)koy(g,bant.k,W/2-g.measureText(bant.a).width/2-40,y+34,54);g.globalAlpha=1}
}

/* ───────── Dokunma ───────── */
const icinde=(b,x,y,p=0)=>x>=b.x-p&&x<=b.x+b.w+p&&y>=b.y-p&&y<=b.y+b.h+p;
const tahtada=(x,y,p=1)=>TAHTA.findIndex(t=>Math.hypot(x-t.x,(y-t.y)/EGIM)<=t.r*p);
const tabakta=(x,y)=>TABAK.findIndex(t=>Math.abs(x-t.x)<t.r+4&&Math.abs(y-t.y)<t.r*EGIM+12);
const kiside=(x,y)=>y<TZ+4&&y>74?mus.filter(bekler).find(m=>Math.abs(x-m.x)<Math.min(110,(YER[1]-YER[0])/2-6)):undefined; // balonu da müşteriye sayılır
function yer(e){const dx=e.clientX-innerWidth/2,dy=e.clientY-innerHeight/2;const[a,b]=sahneCevrik?[dy,-dx]:[dx,dy];return[(a+sahneW/2)/olcek,(b+sahneH/2)/olcek]}
let parmak=null;
function surt(x0,y0,x1,y1){ // sos/peynir: iki nokta arasını doldurarak sür; parmak hangi pizzadaysa ona
  if(arac!=='sos'&&arac!=='peynir')return;
  const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/12)),f=etki('tezgahHiz');let v=false;
  for(let i=1;i<=n;i++){const x=lerp(x0,x1,i/n),y=lerp(y0,y1,i/n),j=tahtada(x,y),p=tezgah[j];if(!p||p.ac<1)continue;
    const ilk=!p[arac].iz.length;if(ilk&&K.stok[arac]<1)return aceleAc(arac);
    if(sur(p[arac],(x-TAHTA[j].x)/TAHTA[j].r,(y-TAHTA[j].y)/TAHTA[j].r/EGIM,f)){v=true;at=j;if(ilk)K.stok[arac]--}}
  if(v&&Math.random()<.4)SES.sur();
}
/* i. tabaktaki (ya da fırından yeni çıkan) pizzayı bırakılan yere ver. Verildiyse true */
function pizzaVer(p,x,y){
  if(aktif()&&K.gun>=AYAR.online.gun&&(icinde(FIS,x,y,10)||icinde(PC,x,y,6)))return hazir(p);
  const m=kiside(x,y);return m?servis(m,p):false;
}
function tabakBosalt(i){tabaklar[i]=null;if(secT===i)secT=-1}
cv.addEventListener('pointerdown',e=>{
  sesAc();if(mod!=='oyun'||parmak!==null||dik)return;e.preventDefault();
  parmak=e.pointerId;try{cv.setPointerCapture(parmak)}catch(_){}
  const[x,y]=yer(e);suruk=null;
  if(icinde(BT.mola,x,y,8))return molaVer();
  if(icinde(BT.cop,x,y,2)){BT.cop.bas=7;if(secT>=0&&tabaklar[secT]){tabakBosalt(secT);copeAt()}else if(tezgah[at]){tezgah[at]=null;copeAt();const j=tezgah.findIndex(Boolean);if(j>=0)at=j}return}
  const tb=tabakta(x,y);if(tb>=0){if(tabaklar[tb])suruk={tur:'tabak',i:tb,x,y,uz:0};return}
  // seçili pizza varsa dokunulan müşteriye ya da fişe verilir
  if(secT>=0&&tabaklar[secT]&&y<TZ+4){const i=secT,p=tabaklar[i];if(pizzaVer(p,x,y)){tabakBosalt(i);return}secT=-1;SES.pit()}
  if(K.gun>=AYAR.online.gun&&(icinde(PC,x,y,4)||aktif()&&icinde(FIS,x,y,4)))return pcAc('oyun');
  for(let i=0;i<GOZ.length;i++)if(icinde(GOZ[i],x,y,4)){
    if(i>=firinSay())return bildir('Bu gözü sabah mağazadan alabilirsin');const f=firin[i];
    if(f&&f.p.pis>=1&&!f.p.yanik){suruk={tur:'firin',i,x,y,uz:0};return}return f?firindanAl(i):firinaVer(i)}
  const so=mus.find(m=>bekler(m)&&m.sor&&icinde(m.sor,x,y,8));
  if(so){so.soruldu=true;so.bt=0;odak=so;so.kalan=Math.max(3,so.kalan-AYAR.sacma.sormaBedeli);uc(`−${AYAR.sacma.sormaBedeli} sn`,so.x,320,'#ff8a7a');SES.gel();return}
  const k=KUTU.find(b=>icinde(b,x,y,3));
  if(k){
    if(!acikMi(k.k))return bildir(k.ad+', seviye '+k.sv+' olunca açılır');
    if(k.k==='hamur'){const j=tezgah.findIndex(p=>!p);if(j<0)return bildir(tezgah.length<SLOT?'Tezgâh dolu! Mağazada hamur yeri satılıyor':'Tezgâh dolu!');if(K.stok.hamur<1)return aceleAc('hamur');K.stok.hamur--;tezgah[j]=yeniPizza();if(!tezgah[at])at=j;SES.vur();return}
    if(!tezgah.some(Boolean))return bildir('Önce hamur kutusuna dokun!');const p=tezgah[at];
    if(K.stok[k.k]<1&&!(TEMEL[k.k]&&tezgah.some(q=>q&&q[k.k].iz.length&&!q[k.k].tam)))return aceleAc(k.k);
    arac=k.k;const ek=MAL[k.k]&&K.gel.tezgah&&p&&p.ac>=1;if(ek)malKoy(p,arac);else SES.pit();suruk={tur:'arac',x,y,uz:0,kutudan:!ek};return;
  }
  const t=tahtada(x,y,1.1);
  if(t>=0){const p=tezgah[t];if(!p)return tezgah.some(Boolean)?0:bildir('Önce hamur kutusuna dokun!');
    if(p.ac<1){at=t;if(!K.gel.hamurMak){suruk={tur:'ac',x,y,uz:0,a:0};hamurAc(t,.06)}return}
    const yeniAt=at!==t;at=t;
    if(!arac)return yeniAt?SES.pit():bildir('Sağdan bir malzeme seç!');
    suruk={tur:'arac',x,y,uz:0};
    if(TEMEL[arac])surt(x,y,x,y);else if(K.gel.tezgah&&yeniAt)SES.pit();else malKoy(p,arac);return;
  }
  const m=kiside(x,y);if(m&&m!==odak){odak=m;SES.pit()}
});
function hamurAc(i,d){const p=tezgah[i];if(!p||p.ac>=1)return;p.ac=Math.min(1,p.ac+d);if(p.ac>=1)SES.dan()}
cv.addEventListener('pointermove',e=>{
  if(e.pointerId!==parmak||!suruk||mod!=='oyun')return;const[x,y]=yer(e),s=suruk,u=Math.hypot(x-s.x,y-s.y);s.uz+=u;const x0=s.x,y0=s.y;s.x=x;s.y=y;
  if(s.tur==='ac'){if(u>1)s.a=Math.atan2(y-y0,x-x0)+PI/2;const t=tahtada(x,y,1.15);if(t>=0){if((s.ses=(s.ses||0)+u)>90){s.ses=0;SES.sur()}hamurAc(t,u/(TAHTA[t].r*6))}}
  else if(s.tur==='arac')surt(x0,y0,x,y);
});
function birak(e){
  if(e.pointerId!==parmak)return;parmak=null;const s=suruk;suruk=null;if(!s||mod!=='oyun'||e.type==='pointercancel')return;const{x,y,i}=s;
  if(s.tur==='arac'&&s.kutudan&&MAL[arac]&&s.uz>20){const t=tahtada(x,y,1.1);if(t>=0&&tezgah[t]&&tezgah[t].ac>=1){at=t;malKoy(tezgah[t],arac)}}
  if(s.tur==='tabak'&&tabaklar[i]){
    if(s.uz<14){secT=secT===i?-1:i;SES.pit();return}
    if(icinde(BT.cop,x,y,14)){tabakBosalt(i);copeAt()}else if(pizzaVer(tabaklar[i],x,y-10))tabakBosalt(i);
  }
  if(s.tur==='firin'&&firin[i]){ // pişen pizzayı fırından doğrudan müşteriye sürüklemek de olur
    if(s.uz>=14&&y<TZ+4&&pizzaVer(firin[i].p,x,y-10))firin[i]=null;else firindanAl(i);
  }
}
cv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});cv.addEventListener('touchend',sesAc);
cv.addEventListener('pointerup',birak);cv.addEventListener('pointercancel',birak);
document.addEventListener('contextmenu',e=>e.preventDefault());

/* ───────── Bilgisayar ekranı ───────── */
let pcDonus='oyun',pcSekme='siparis';
function pcAc(nereden){
  pcDonus=nereden;mod='pc';parmak=null;suruk=null;
  pcSekme=online.length&&nereden==='oyun'?'siparis':'gecmis';if(!K.gecmis.length&&nereden==='oyun')pcSekme='siparis';
  pcYaz();perde('pc');
}
function pcKapat(){for(const y of K.gecmis)y.yeni=false;kaydet();if(pcDonus==='magaza')magazaAc();else{mod='oyun';perde(null)}}
const ikonlar=(l,kls='')=>l.map(([k,y,t])=>`<span class="ik ${t||''} ${kls}"><img src="${RESIM[k]}" alt="${buyukAd(k)}">${y?`<b>${y}</b>`:''}</span>`).join('');
const isteIkon=s=>ikonlar([...s.ist.map(i=>[i.k,i.bol?'bol':'','var']),...(s.sade?[['peynir','sade','var']]:[]),...s.yok.map(k=>[k,'yok','yok'])]);
const yildizYaz=n=>`<span class="yl" role="img" aria-label="${n} yıldız">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.200 4.900 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.400l7-.8z" class="${i<=n?'d':''}"/></svg>`).join('')}</span>`;
function pcYaz(){
  if(mod!=='pc')return;
  const yeni=online.filter(o=>o.durum==='yeni').length,yy=K.gecmis.filter(y=>y.yeni).length;
  $('pcS1').textContent='Siparişler'+(yeni?` (${yeni})`:'');$('pcS2').textContent='Geçmiş ve yorumlar'+(yy?` (${yy})`:'');
  $('pcS1').parentNode.hidden=pcDonus!=='oyun';
  $('pcS1').parentNode.setAttribute('aria-selected',pcSekme==='siparis');$('pcS2').parentNode.setAttribute('aria-selected',pcSekme==='gecmis');
  const akt=aktif();let h;
  if(pcSekme==='siparis'){
    h=online.map(o=>`<article><div class="gv"><h3>#${o.no} ${o.ad}</h3><p>“${o.s.soz}”</p><div class="iks">${isteIkon(o.s)}</div></div>
      <div class="yn"><p class="sr" id="sr-${o.no}">${Math.ceil(o.kalan)} sn</p>${o.durum==='yeni'?`<button class="kb" data-al="${o.no}" ${akt?'disabled':''}>${akt?'Önce diğeri bitsin':'Siparişi al'}</button>`:`<button class="kb mavi" data-hazir="1" ${hazirTabak()>=0?'':'disabled'}>Hazır</button><p class="kc">${hazirTabak()>=0?'Kurye gelip alacak':tabaklar.some(Boolean)?'Önce tabaktan bir pizza seç':'Pizza tabağa gelince basılır'}</p>`}</div></article>`).join('')||'<p class="bos">Şu an bekleyen online sipariş yok. Yeni sipariş gelince bilgisayar çalar.</p>';
  }else{
    const not=K.gun>=AYAR.online.iftiraGun?'<p class="nt">Bazı yorumlar iftira olabilir. “İstenen” ile “verilen”i karşılaştır: haklıysan yorum silinir, haksızsan memnuniyet düşer.</p>':'';
    h=not+(K.gecmis.map(y=>{const v=Object.entries(y.p.adet).map(([k,n])=>[k,'×'+n]);if(y.p.peynir)v.unshift(['peynir','']);if(y.p.sos!==false)v.unshift(['sos','']);
      const alt=!y.yildiz?`<p class="kc">${y.yolda?'Kurye pizzayı alıyor':'Yolda, yorum bekleniyor'}</p>`:y.itiraz==='hakli'?'<p class="ok">Haklıydın, yorum silindi!</p>':
        `${yildizYaz(y.yildiz)}<p>“${y.yorum}”</p>${y.itiraz==='haksiz'?'<p class="kt">İtiraz haksız bulundu.</p>':y.yildiz<=3?`<button class="kb kcb" data-itiraz="${y.no}">İtiraz et</button>`:''}`;
      return`<article class="${y.yeni?'yeni':''}"><div class="gv"><h3>#${y.no} ${y.ad} <small>${y.gun}. gün, ${y.sure} sn'de hazırlandı</small></h3><div class="kr"><i>İstenen</i><div class="iks">${isteIkon(y.s)}</div><i>Verilen</i><div class="iks">${ikonlar(v)||'—'}</div></div></div><div class="yn">${alt}</div></article>`}).join('')||'<p class="bos">Henüz teslim edilmiş sipariş yok.</p>');
  }
  const l=$('pcListe'),t=l.scrollTop;l.innerHTML=h;l.scrollTop=t;
}
$('pcListe').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.al){onlineAl(+b.dataset.al);pcKapat()}else if(b.dataset.hazir){const i=hazirTabak();if(i>=0&&hazir(tabaklar[i]))tabakBosalt(i);pcKapat()}else if(b.dataset.itiraz)itirazEt(+b.dataset.itiraz)};
$('pcS1').parentNode.onclick=()=>{pcSekme='siparis';pcYaz()};$('pcS2').parentNode.onclick=()=>{pcSekme='gecmis';pcYaz();$('pcListe').scrollTop=0};
$('pcKapat').onclick=pcKapat;
{let x0=null,yol=0;const l=$('pcListe'); // ekran elle döndürülmüşse tarayıcının kaydırması ters çalışır, kendimiz kaydırırız
  l.addEventListener('pointerdown',e=>{if(sahneCevrik){x0=e.clientX;yol=0}});
  l.addEventListener('pointermove',e=>{if(x0===null)return;const d=e.clientX-x0;x0=e.clientX;yol+=Math.abs(d);l.scrollTop+=d});
  for(const t of['pointerup','pointercancel','pointerleave'])l.addEventListener(t,()=>{x0=null});
  l.addEventListener('click',e=>{if(yol>12){e.stopPropagation();e.preventDefault()}yol=0},true)}

/* ───────── Menü, mola, ayarlar, mağaza ───────── */
/* Android geri tuşu. Yapacak bir şey yoksa false döner, uygulama kapanır */
function geriTusu(){
  const bas=id=>($(id).click(),true);
  if(mod==='oyun')return molaVer(),true;if(mod==='mola')return bas('devam');if(mod==='pc')return pcKapat(),true;if(mod==='acele')return bas('acKapat');if(mod==='ayar')return bas(acikPerde==='gizlilik'?'gizKapat':'ayarKapat');
  if(mod==='magaza'){kaydet();menuAc();return true}
  if(mod==='isim'){if(K.dukkan&&isimSonra){const f=isimSonra;isimSonra=null;f()}else{isimSonra=null;menuAc()}return true}
  return mod!=='menu';
}
let acikPerde=null;const perde=id=>{acikPerde=id;['menu','mola','ozet','magaza','pc','ayar','acele','isim','reklam','baglanti','bekle','gizlilik'].forEach(i=>$(i).classList.toggle('acik',i===id))};
const etiket=(id,s)=>{$(id).firstElementChild.textContent=s};
function molaVer(){if(mod==='pc'&&pcDonus==='oyun')pcKapat();if(mod!=='oyun')return;mod='mola';parmak=null;suruk=null;kaydet();perde('mola')}
function menuAc(){
  mod='menu';bulutUygula();perde('menu');$('basla').disabled=bulutOku;etiket('basla',bulutOku?'Kayıt aranıyor…':K.basladi?'Devam et':'Dükkânı aç');
  const ad=K.dukkan||'Dilim Dükkânı';$('baslik').textContent=ad;$('baslik').style.fontSize=Math.min(15,64/(Math.max(...ad.split(' ').map(q=>q.length))*.62))+'em';
  $('menuYazi').textContent=K.basladi?`${K.gun}. gün, seviye ${K.sv}, kasada ${K.para}₺. Mahalle acıktı, fırını yak!`:'Siparişi iyi dinle, pizzayı yakma, müşteriyi bekletme!';
}
let isimSonra=null;
const TASLAK='dilim-isim-taslak';
function isimSor(f){ // dükkânın adını oyuncu koyar
  isimSonra=f;mod='isim';perde('isim');const e=$('dukkanAd');let t='';try{t=localStorage.getItem(TASLAK)||''}catch(_){}e.value=t||K.dukkan;isimBak();
}
const isimAl=()=>$('dukkanAd').value.replace(/\s+/g,' ').trim().slice(0,18);
const isimBak=()=>{$('isimTamam').disabled=isimAl().length<2};
let ayarDonus='menu',sil=false;
function ayarAc(n){ayarDonus=n;mod='ayar';sil=false;ayarYaz();perde('ayar')}
function ayarYaz(){for(const k of['ses','titresim','ipucu']){const b=$('a-'+k);b.setAttribute('aria-checked',K.ayar[k])}etiket('sifirla',sil?'Emin misin? Hepsi silinir':'İlerlemeyi sıfırla');$('sifirla').hidden=!K.basladi;etiket('a-isim','Dükkân adı: '+(K.dukkan||'yok'))}
for(const k of['ses','titresim','ipucu'])$('a-'+k).onclick=()=>{K.ayar[k]=!K.ayar[k];kaydet();ayarYaz();SES.pit();if(k==='titresim')titre(40)};
$('sifirla').onclick=()=>{if(!sil){sil=true;return ayarYaz()}const a=K.ayar;gunIci=false;K=yeniKayit();K.ayar=a;bulutK=null;kasa=K.para;gorXp=0;gorMem=K.mem;kaydet();menuAc()};
$('gizAc').hidden=!window.UYGULAMA;$('gizAc').onclick=()=>{$('gizTercih').hidden=!UYGULAMA.tercihVar?.();perde('gizlilik')};$('gizTercih').onclick=()=>UYGULAMA.tercih().catch(()=>{});$('gizKapat').onclick=()=>perde('ayar'); // mağazalar gizlilik metnini uygulamanın içinde de ister
$('ayarKapat').onclick=()=>{if(ayarDonus==='menu')menuAc();else{mod='mola';perde('mola')}};
$('menuAyar').onclick=()=>ayarAc('menu');$('molaAyar').onclick=()=>ayarAc('mola');
function tamEkran(){ // telefonda tam ekran + yatay kilit (destekleyen tarayıcılarda)
  if(!matchMedia('(pointer:coarse)').matches)return;
  try{const p=document.documentElement.requestFullscreen?.();p?.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch(e){}
}
function oyunaBasla(){if(!K.dukkan)return isimSor(oyunaBasla);if(K.faz==='gun')gunAc(true);else if(K.gun===1)gunAc();else magazaAc()}
$('basla').onclick=()=>{sesAc();tamEkran();SES.gel();oyunaBasla()};
$('dukkanAd').oninput=()=>{isimBak();try{localStorage.setItem(TASLAK,$('dukkanAd').value)}catch(e){}};
$('dukkanAd').onkeydown=e=>{if(e.key==='Enter'&&isimAl().length>1)$('isimTamam').click()};
$('isimOner').onclick=()=>{$('dukkanAd').value=sec(['Hamur İşi','Çıtır Köşe','Dilim Dilim','Fırın Başı','Kaşar Bey','Usta Eli','Taş Fırınım','Mutlu Dilim'].filter(a=>a!==$('dukkanAd').value));isimBak()};
$('isimTamam').onclick=()=>{K.dukkan=isimAl();arka=null;try{localStorage.removeItem(TASLAK)}catch(e){}$('dukkanAd').blur();scrollTo(0,0);kaydet();SES.sv();boyutla();const f=isimSonra;isimSonra=null;f()};
$('a-isim').onclick=()=>{const d=ayarDonus;isimSor(()=>ayarAc(d))};
$('devam').onclick=()=>{sesAc();mod='oyun';perde(null)};
$('anaMenu').onclick=()=>{kaydet();menuAc()};
$('sonraki').onclick=()=>{SES.pit();gecisReklam(magazaAc)};
$('ozRek').onclick=()=>reklamIzle('Gün sonu',`kasana +${gsKazanc}₺`,ok=>{mod='ozet';perde('ozet');if(ok){K.para+=gsKazanc;$('ozYazi').textContent=`Reklam ödülün kasada: +${gsKazanc}₺`;gsKazanc=0;ozetReklam();SES.para();kaydet()}});
$('acRek').onclick=aceleReklam;$('rkTamam').onclick=()=>rekBitir(true);$('rkKapat').onclick=()=>rekBitir(false);$('agDene').onclick=()=>{agBak();if(mod==='baglanti'){etiket('agDene','Hâlâ yok');setTimeout(()=>etiket('agDene','Tekrar dene'),1200)}};
for(const[i,k]of[['mgS1','malzeme'],['mgS2','ekipman'],['mgS3','odul']])$(i).parentNode.onclick=()=>{mgSekme=k;SES.pit();magazaYaz()};
$('mgDoldur').onclick=()=>{doldur();SES.para();kaydet();magazaYaz()};
$('acAl').onclick=aceleAl;$('acKapat').onclick=()=>{mod='oyun';perde(null)};
$('mgAc').onclick=()=>{SES.gel();gunAc()};$('mgPc').onclick=()=>pcAc('magaza');$('mgMenu').onclick=menuAc;
$('mgListe').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.odul)return odulAl(b.dataset.odul);if(b.dataset.stok){if(stokAl(b.dataset.stok,AYAR.stok.paket)){SES.pit();kaydet();magazaYaz()}return}const u=MAGAZA.find(u=>u.k===b.dataset.k),s=K.gel[u.k];if(s>=u.fiyat.length||K.sv<u.sv[s]||K.para<u.fiyat[s])return;K.para-=u.fiyat[s];K.gel[u.k]++;SES.para();titre(30);kaydet();magazaYaz()};
$('zorla').onclick=()=>{zor=true;boyutla()};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(mod==='oyun')molaVer();else if(mod==='mola')$('devam').click();else if(mod==='pc')pcKapat()}});
addEventListener('resize',boyutla);
document.addEventListener('visibilitychange',()=>{if(document.hidden){kaydet();molaVer()}});
addEventListener('pagehide',kaydet);

/* ───────── Döngü ───────── */
let onceki=0,pcT=0;
function tur(t){
  const d=Math.min(.05,(t-onceki)/1000||0);onceki=t;
  if(!dik){if(mod!=='mola')guncelle(d);ciz();
    if(mod==='pc'&&pcSekme==='siparis'&&(pcT+=d)>.5){pcT=0;for(const o of online){const e=$('sr-'+o.no);if(e)e.textContent=Math.ceil(o.kalan)+' sn'}}}
  requestAnimationFrame(tur);
}
boyutla();menuAc();bulutBasla();adsYukle();agBak();kasa=K.para;gorMem=K.mem;
if(document.fonts)document.fonts.load('700 20px "Baloo 2"','Aşğ₺').then(()=>{arka=null}).catch(()=>{});
requestAnimationFrame(tur);

/* İnternetsiz kullanım: kendi sunucundan açıldığında uygulama olarak kurulabilir */
if(!window.UYGULAMA&&'serviceWorker'in navigator&&self===top&&/^https?:$/.test(location.protocol)){
  const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l);
  try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
