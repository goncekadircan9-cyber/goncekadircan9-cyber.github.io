'use strict';
/* ═══════════════════════════════════════════════════════════════
   DİLİM DÜKKÂNI — TEK AYAR DOSYASI
   Bütün fiyatlar, süreler ve oranlar burada. Süreler saniyedir.
   g = gün numarası, m = memnuniyet (0-100), s = seviye
   ═══════════════════════════════════════════════════════════════ */
const AYAR={
  baslangic:{para:50,mem:50},

  gun:{
    sure:g=>Math.min(235,160+g*15),          // 1. gün 175 sn … 5. günden sonra 235 sn (+ kapanışta kalanlar)
    acilis:10,kapanis:22,                    // ekrandaki saat
    yogun:[{ad:'Öğle yoğunluğu!',bas:12,son:14,kat:1.6},{ad:'Akşam yoğunluğu!',bas:18,son:20.5,kat:1.8}]
  },

  /* Zorluk: ilk günler sırayla artar, sonra oyuncuya göre ayarlanır.
     Müşterilerin çoğu mutlu ayrıldıysa ertesi gün zorlaşır, çoğu kızdıysa hafifler. Aşağıdaki g = zorluk. */
  zorluk:{alistirma:4,enAz:3,cokIyi:.92,iyi:.78,kotu:.6,artis:[2,1],azalis:2,berbat:.35,berbatAzalis:4},

  musteri:{
    aralik:g=>g<5?[24,27,25,23][(g|0)-1]:Math.max(11,22-(g-5)*.45), // iki giriş arası ortalama süre
/* Dükkânda aynı anda kaç kişi olur? Satır = açık slot sayısı (hamur yeri ya da fırın gözünden hangisi çoksa).
       Sayılar sırayla 1, 2, 3, 4 kişi olma ihtimali. */
    kalabalik:{1:[.88,.12],2:[.1,.82,.08],3:[.1,.4,.4,.1],4:[.05,.25,.4,.3]},
    gelisHizi:{1:1,2:4,3:3,4:3},       // ikinci slottan sonra boşalan yer bu kat çabuk dolar
    tahmin:{1:1.15,2:1.6,3:1.8,4:2.1},       // sabahki malzeme önerisi kaç müşteriye göre yapılır
    birFazla:{masa:.12,yogun:.15},           // her masa ve yoğun saat, bir kişi daha gelme ihtimalini bu kadar artırır
    memnunGelis:m=>Math.min(1,.7+.6*m/100),  // memnuniyet 50'nin altındaysa daha az kişi gelir
    bosBekleme:2,                            // dükkân boşsa yeni müşteri en geç bu sürede gelir
    sabir:g=>g<5?[100,82,78,74][(g|0)-1]:Math.max(38,71-(g-5)*1.3), // tezgâhtaki müşterinin sabrı
    masadaHiz:.45,                           // masada oturanın sabrı bu hızla azalır
    ilkMusteri:1.8,                          // eğitimdeki ilk müşterinin sabır çarpanı
    tezgahta:g=>g<2?2:3,                     // tezgâhta yan yana kaç kişi durabilir (masalar buna eklenir)
    dorduncu:3,                              // hamur yeri ya da fırın gözü bu kadar yükseltilince 4. kişi de tezgâha gelir
    redGunu:2,                               // "zeytin koyma" diyen müşteriler bu gün başlar
    // karakterlerin sabır farkı (yazılmayan 1)
    karakter:{'Nermin Teyze':1.15,'Şükrü Dede':1.2,'Zeynep Hanım':1.1,'Cemal Abi':1.05,'Ece':.95,'Minik Poyraz':.95,'Punk Rıza':.88,'Melis':.92,'Usta Bekir':.9}
  },

  /* Gizli ünlüler: kim oldukları ancak servisten sonra anlaşılır */
  unlu:{
    gun:2,ihtimal:g=>g<4?.05:.08,gundeEnCok:2,
    iyi:{influencer:{mem:8,reklam:1},gurme:{mem:12,xp:40},denetci:{mem:5,xp:70},futbolcu:{mem:5,para:120}},
    kotu:{influencer:{mem:-14,reklam:-1},gurme:{mem:-18},denetci:{mem:-6,ceza:90},futbolcu:{mem:-14}},
    // influencer reklamı ertesi günün sonuna kadar sürer
    reklamIyi:{gelis:1.25,bahsis:1.5},reklamKotu:{gelis:.75,bahsis:.4}
  },

  /* Oyun yalnızca internet (mobil veri ya da Wi-Fi) açıkken çalışsın mı? */
  internet:{gerekli:true},

  /* Reklamlar. saglayici:
       'deneme'  → gerçek reklam yerine "burada reklam çıkacak" ekranı (şu an bu)
       'adsense' → Google H5 Games Ads. Kendi sitende ve onaylı AdSense hesabıyla çalışır; adsense satırına
                   'ca-pub-…' numaranı yaz. adsTest:true iken Google da deneme reklamı gösterir.
     Reklam sonuna kadar izlenmezse ödül verilmez. */
  reklam:{
    acik:false,saglayici:'adsense',adsense:'',adsTest:true,denemeSn:5,
    cocuk:false,                             // oyun 13 yaş ve üstü için, normal reklamlar çıkar. true: yalnız çocuklara uygun reklam
    gecis:{gun:2,her:1,sn:3},                // 2. günden sonra her gün, sabaha geçerken kısa reklam
    gunSonu:.5,                              // gün sonunda izlenirse satış ve bahşişin bu kadarı eklenir
    malzeme:5,malzemeHak:3,                  // biten malzemeden kaç tane gelir, günde kaç kez
    koli:4,sabir:1.25,bahsis:2,xp:1.5        // sabah ödülleri: her biri günde bir kez, o gün geçerli
  },

  siparis:{
    enCok:(g,sv)=>g<2?1:Math.min(5,2+Math.floor(sv/4)+(g>=5?1:0)),  // en çok kaç çeşit malzeme istenir
    enAz:sv=>sv<8?1:sv<15?2:3,
    bol:g=>g<2?.15:.35, red:.75, ikinciRed:(g,sv)=>g<3?0:Math.min(.6,.15+sv*.04),
    peynirsiz:sv=>sv<3?0:.1, sossuz:sv=>sv<3?0:.08, sade:g=>g<2?0:.06
  },

  stok:{
    baslangic:{temel:12,malzeme:6},          // ilk gün elde olan: hamur/sos/peynir ve her malzeme
    paket:5,                                 // mağazada bir dokunuşta alınan adet
    acelePaket:4,aceleKat:1.6,               // gün içinde biterse: kaç adet gelir, fiyat kaç katı
    veresiye:3,                              // para hiç yetmezse komşudan ödünç gelen adet (oyun kilitlenmesin)
    hediye:4,                                // yeni açılan malzemeden hediye
    az:2                                     // bu sayıya inince kutuda kırmızı uyarı çıkar
  },

  sacma:{ // ne istediğini bilmeyen müşteriler: hep SON söyledikleri geçerlidir
    gun:2,oran:g=>g<4?.16:.2,
    komikSoz:.18,                            // normal siparişe eklenen zararsız komik laflar
    sormaBedeli:6,                           // "Nasıl yani?" diye sorunca azalan sabır (sn)
    sormadanXp:8                             // sormadan doğru çözene ek XP
  },

  mem:{ // memnuniyet değişimleri
    dogru:3,hizli:1,doygun:75,                // bu değerin üstünde kazanç yarıya iner
    gece:.25,                                // 50'nin altındaysa her sabah aradaki farkın bu kadarı toparlanır
    hizliEsik:.6,fazlaMalzeme:0,yanlis:-9,giden:-9,
    sabirEsik:[[.5,-1],[.25,-2]]             // sabır bu orana düşünce memnuniyet azalır
  },

  fiyat:{taban:18,malzeme:7,bol:11,paket:6},  // paket: online siparişte ek ücret
  bahsis:{ihtimal:m=>.03+.6*m/100, oran:m=>.08+.3*m/100},
  ceza:{yanlis:g=>Math.min(60,15+g*2),cop:0}, // para hiçbir zaman sıfırın altına inmez
  xp:{taban:12,malzeme:4,hizli:5,seviye:s=>70+s*32},

  firin:{pisme:11,tam:8},                    // pişme süresi / piştikten sonra yanmadan kalma süresi
  hamurMakinesi:4,                           // makinenin hamuru açma süresi

  online:{
    gun:3,                                   // bilgisayar bu gün açılır
    ilk:20,aralik:g=>g<5?70:Math.max(48,62-(g-5)), enCok:slot=>slot<2?1:2,
    bekleme:g=>g<5?120:Math.max(80,110-(g-5)*3),
    zaman:.35,                               // bilgisayara bakarken dükkânda zaman bu hızla akar
    yorumSn:[9,18],                          // teslimattan ne kadar sonra yorum gelir
    yildizSinir:{bes:.4,uc:.15},             // kalan süre oranı: üstü 5 yıldız, arası 4, altı 3
    yildizMem:{5:4,4:2,3:0,2:-4,1:-6},
    iptal:-6,
    iftiraGun:5,iftira:.13,                  // yorumların iftira olma oranı
    haksizItiraz:-6
  },

  yakinGecmis:14                             // bilgisayarda saklanan sipariş sayısı
};

/* Her pizzada bir tane harcanan temel malzemeler; fiyat = bir adedi */
const TEMEL={hamur:{ad:'Hamur',fiyat:3},sos:{ad:'Sos',fiyat:2},peynir:{ad:'Peynir',fiyat:4}};
/* Malzemeler: sv = açıldığı seviye, fiyat = bir porsiyonu ("bol" iki porsiyon harcar) */
const MAL={
  mantar:{ad:'Mantar',li:'mantarlı',sv:1,fiyat:3},
  zeytin:{ad:'Zeytin',li:'zeytinli',sv:1,fiyat:2},
  sucuk:{ad:'Sucuk',li:'sucuklu',sv:1,fiyat:5},
  biber:{ad:'Biber',li:'biberli',sv:1,fiyat:2},
  misir:{ad:'Mısır',li:'mısırlı',sv:2,fiyat:2},
  sogan:{ad:'Soğan',li:'soğanlı',sv:4,fiyat:2},
  domates:{ad:'Domates',li:'domatesli',sv:6,fiyat:3},
  ananas:{ad:'Ananas',li:'ananaslı',sv:8,fiyat:5},
  tavuk:{ad:'Tavuk',li:'tavuklu',sv:11,fiyat:6},
  aci:{ad:'Acı biber',li:'acı biberli',sv:14,fiyat:3},
  pastirma:{ad:'Pastırma',li:'pastırmalı',sv:17,fiyat:8},
  karides:{ad:'Karides',li:'karidesli',sv:21,fiyat:9}
};

/* Mağaza: fiyat[s] = s. seviyedeyken bir sonrakinin fiyatı, sv[s] = onun için gereken dükkân seviyesi.
   Dördüncü fırın gözü ve hamur yeri bilerek en sona bırakıldı. */
const kat=(ilk,carp,n)=>Array.from({length:n},(_,i)=>Math.round(ilk*carp**i/10)*10);
const MAGAZA=[
  {k:'firinSlot',ikon:'firin',ad:'Fırın gözü',yazi:'Fazladan pizza, daha çok müşteri.',fiyat:[400,3500,14000],sv:[3,10,24]},
  {k:'hamurSlot',ikon:'hamur',ad:'Hamur yeri',yazi:'Fazladan hamur, daha çok müşteri.',fiyat:[320,2800,11000],sv:[2,8,21]},
  {k:'hamurMak',ikon:'makine',ad:'Hamur makinesi',yazi:'Bütün hamurları kendi açar.',fiyat:[650],sv:[5]},
  {k:'tezgah',ikon:'tezgah',ad:'Malzeme tezgâhı',yazi:'Kutuya dokun, pizzaya gitsin.',fiyat:[500],sv:[4]},
  {k:'masa',ikon:'masa',ad:'Masa seti',yazi:'Bir müşteri daha bekler.',fiyat:[450,2400],sv:[4,12]},
  {k:'firinHiz',ikon:'hiz',ad:'Fırın hızı',yazi:'Her seviye %8 daha çabuk.',fiyat:kat(180,1.6,10),sv:[2,4,6,9,12,15,18,22,26,30],etki:s=>.92**s},
  {k:'hamurHiz',ikon:'hiz',ad:'Hamur hızı',yazi:'Makine %20 daha çabuk.',gerek:'hamurMak',fiyat:kat(180,1.7,5),sv:[5,8,11,14,17],etki:s=>.8**s},
  {k:'tezgahHiz',ikon:'hiz',ad:'Tezgâh hızı',yazi:'Sos, peynir geniş yayılır.',gerek:'tezgah',fiyat:kat(150,1.7,4),sv:[4,7,10,13],etki:s=>1+.17*s},
  {k:'kalite',ikon:'kalite',ad:'Malzeme kalitesi',yazi:'Satış fiyatın %7 artar.',fiyat:kat(300,1.7,8),sv:[3,6,9,13,16,20,25,30],etki:s=>1+.07*s},
  {k:'dekor',ikon:'dekor',ad:'Dekor',yazi:'Müşteriler %4 daha sabırlı.',fiyat:kat(220,1.9,5),sv:[2,5,9,14,20],etki:s=>1+.04*s}
];

/* Sabah ekranında çıkan notlar */
const GUN_NOTU={
  2:'Bazen iki müşteri birden gelir. Fırın gözü ya da hamur yeri alırsan müşterin artar.',
  3:'Bilgisayarın geldi! Online siparişler başlıyor. Zil çalınca bilgisayara dokun.',
  4:'Dükkân tanınıyor. İçeri giren sıradan biri gizli bir ünlü olabilir, kimse söylemez!',
  5:'Bazı online yorumlar iftira olabilir: geçmişe bak, haklıysan itiraz et.'
};
