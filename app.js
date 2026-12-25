import {Sahne,ZAMAN,tema,YUVA} from "./sahne.js";
import {SUSLER,SUS,RENKLER,SABIT} from "./susler.js";
import {AYAR} from "./ayar.js";
import {getir,yeniler,as,sezonYili,sezonAcik,ILK_YIL,ORTAK,cihaz,sahip} from "./veri.js";
const $=s=>document.querySelector(s),par=new URLSearchParams(location.search);
const simdi=()=>par.get("tarih")?new Date(par.get("tarih")+"T12:00:00"):new Date();
const BU=Math.max(ILK_YIL,sezonYili(simdi())),ACIK=sezonAcik(simdi());
let dil=cihaz.oku("dil")||((navigator.language||"tr").startsWith("tr")?"tr":"en");
const M={tr:{
 ac:"Ağacı dik",acalt:s=>`${s}'${ek(s)} yılbaşı ağacı`,ses:"Sesli açılır",atla:"Açılışı atla",sus:"Süs as",benim:"Süsünü göster",mutlu:"MUTLU YILLAR",
 kisi:n=>n?`${n} süs asıldı`:"Henüz süs yok",ilk:"İlk süsü sen as.",kapali:y=>`${y} ağacı tamamlandı. Yenisi 1 Aralık'ta dikilecek.`,
 baslik:"Süsünü seç",dal:"Yerini değiştirmek için ağaçta bir dala dokun.",ad:"Adın",adyer:"Süs kimden?",not:"Notun (istersen)",notyer:"Yeni yıl dileğin, bir selam…",as:"Ağaca as",asiliyor:"Asılıyor…",
 herkes:`Süsünü herkes görür. Adını ve notunu yalnızca ${AYAR.sahip} görür.`,sir:`Kimin astığını yalnızca ${AYAR.sahip} görüyor.`,senin:"Bu senin süsün",giris:`${AYAR.sahip} girişi`,cikis:"Çıkış yap",girhata:"Giriş yapılamadı. Tekrar dene.",yetkisiz:u=>`Bu hesap isimleri göremiyor. Senin hesabınsa firestore.rules içindeki SAHIP_UID yerine bunu yaz: ${u}`,yedek:"İsimleri ve notları indir",agaclar:"Ağaçlar",adgerek:"Süsün kimden geldiği belli olsun diye adını yaz.",hata:"Süs asılamadı. Bağlantını kontrol edip tekrar dene.",
 asildi:"Süsün ağaçta. Her yıl burada duracak.",paylas:"Linki paylaş",kopya:"Link kopyalandı",liste:"Süsleyenler",gecmis:"Geçmiş ağaçlar",yok:"Yıllar geçtikçe eski ağaçlar burada ve arkadaki ufukta birikecek.",
 yil:(y,t)=>`${y}, ${t}`,don:"Bu yılın ağacına dön",yeni:"yeni",kaldi:"Yeni yıla",g:"gün",kapat:"Kapat",sesac:"Sesi aç",seskapa:"Sesi kapat",onizleme:"Önizleme: süsler yalnızca bu cihazda görünür.",bugun:"Bu yıl",yukle:"Süsler yüklenemedi. Sayfayı yenileyip tekrar dene.",renk:"Renk",agacta:"Ağaçta gör"},
en:{
 ac:"Plant the tree",acalt:(s)=>`${s}'s New Year tree`,ses:"Plays with sound",atla:"Skip intro",sus:"Hang an ornament",benim:"Show my ornament",mutlu:"HAPPY NEW YEAR",
 kisi:n=>n?`${n} ornament${n===1?"":"s"} so far`:"No ornaments yet",ilk:"Hang the first ornament.",kapali:y=>`The ${y} tree is complete. The next one goes up on December 1.`,
 baslik:"Pick your ornament",dal:"To move it, tap a branch on the tree.",ad:"Your name",adyer:"Who is it from?",not:"Your note (optional)",notyer:"A wish, a hello…",as:"Hang it",asiliyor:"Hanging…",
 herkes:`Everyone sees your ornament. Only ${AYAR.sahip} sees your name and note.`,sir:`Only ${AYAR.sahip} can see who hung this.`,senin:"This one is yours",giris:`${AYAR.sahip}'s sign-in`,cikis:"Sign out",girhata:"Sign-in failed. Try again.",yetkisiz:u=>`This account can't see names. If it's yours, put this in place of SAHIP_UID in firestore.rules: ${u}`,yedek:"Download names and notes",agaclar:"Trees",adgerek:"Add your name so people know who hung it.",hata:"Your ornament wasn't hung. Check your connection and try again.",
 asildi:"Your ornament is up. It will stay here every year.",paylas:"Share the link",kopya:"Link copied",liste:"Who decorated",gecmis:"Past trees",yok:"As years go by, old trees will gather here and on the horizon.",
 yil:(y,t)=>`${y}, ${t}`,don:"Back to this year's tree",yeni:"new",kaldi:"New Year in",g:"d",kapat:"Close",sesac:"Turn sound on",seskapa:"Turn sound off",onizleme:"Preview: ornaments are only visible on this device.",bugun:"This year",yukle:"Ornaments didn't load. Refresh the page to try again.",renk:"Color",agacta:"Show on tree"}};
const L=()=>M[dil];
// Türkçe iyelik eki: Onur'un, Ayşe'nin…
function ek(s){const v=(s.toLocaleLowerCase("tr").match(/[aıoueiöü]/g)||["e"]).pop(),u={a:"ı","ı":"ı",o:"u",u:"u",e:"i",i:"i","ö":"ü","ü":"ü"}[v];return(/[aıoueiöü]$/i.test(s)?"n":"")+u+"n"}
const kac=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

let S;try{S=new Sahne($("#sahne"))}catch(e){document.body.classList.add("desteksiz");throw e}
let yil=BU,susler=[],gecmis=[],basladi=false,t0=0,durum="kapi",secim={o:SUSLER[Math.random()*8|0].id,c:0,y:-1};
const sonZiyaret=cihaz.oku("son-ziyaret")||"";let benimK=cihaz.oku("benim-"+BU);const adlar={};let sahipMi=false;
const adi=(s,y=yil)=>(sahipMi&&adlar[y]?.get(s.y))||(y===BU&&benimK?.y===s.y?benimK:null);

// ---- ses ----
let ac,kz,buf,kaynak,sesli=true;
const muzik=fetch("carol.mp3").then(r=>r.arrayBuffer()).catch(()=>null);
async function sesBasla(){try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume();kz=ac.createGain();kz.connect(ac.destination);kz.gain.value=sesli?.85:0;
  const b=await muzik;if(!b)return null;buf=await ac.decodeAudioData(b);return true}catch{return null}}
function cal(sn){if(!buf)return;const B=1.125;kaynak=ac.createBufferSource();kaynak.buffer=buf;kaynak.loop=true;kaynak.loopStart=13*B;kaynak.loopEnd=45*B;kaynak.connect(kz);kaynak.start(ac.currentTime+.05,sn)}
function cin(){if(!ac||!sesli)return;[79,82,86,91].forEach((m,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.005);g.gain.exponentialRampToValueAtTime(.0005,t+1.1);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.2)})}
document.addEventListener("visibilitychange",()=>{if(ac)document.hidden?ac.suspend():ac.resume()});

// ---- döngü ----
let once=performance.now(),st=-1;
function kare(n){requestAnimationFrame(kare);if(document.hidden)return;if(n-once<29)return;const dt=Math.min(.1,(n-once)/1000);once=n;
  if(basladi)st+=dt;S.ciz(st,dt);if(basladi)yaziCiz(st)}
let yaziBit=false;
function yaziCiz(t){if(yaziBit)return;const el=$("#yazi"),m=`${L().mutlu} ${yil+1}`;const a=t-ZAMAN.yazi;if(a<0){el.textContent="";return}let s="",bit=true;for(let i=0;i<m.length;i++){const y=a-i*.055;if(m[i]===" ")s+=" ";else if(y<0){bit=false;s+="\u00a0"}else if(y<.38){bit=false;s+=String.fromCharCode(33+Math.random()*90|0)}else s+=m[i]}el.textContent=s;yaziBit=bit;if(bit)arayuzAc()}
function arayuzAc(){if(durum==="acilis"){durum="ana";document.body.dataset.durum="ana"}}
async function basla(){if(durum!=="kapi")return;durum="yukleniyor";$("#ac").disabled=true;const p=sesBasla();
  await Promise.race([Promise.all([p,ilkYukleme]),new Promise(r=>setTimeout(r,3500))]);
  durum="acilis";document.body.dataset.durum="acilis";st=0;S.aci=.4;basladi=true;
  if(buf)cal(0);else p.then(()=>{if(buf&&kaynak===undefined)cal(st)});
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)atla()}
function atla(){st=ZAMAN.son;if(kaynak){kaynak.stop();cal(12*1.125)}yaziBit=false}

// ---- veri ----
const ilkYukleme=(async()=>{
  try{susler=await getir(BU,BU)}catch{susler=[];bildir(L().yukle)}
  for(let y=ILK_YIL;y<BU;y++){let a=[];try{a=await getir(y,BU)}catch{}gecmis.push({yil:y,susler:a})}
  if(par.has("ornek")){const {ornek}=await import("./ornek.js");if(!susler.length)susler=ornek(BU,+par.get("ornek")||24);gecmis.forEach(g=>{if(!g.susler.length)g.susler=ornek(g.yil,20+g.yil%7*5)})}
  S.kur(BU);S.susler=susler;S.gecmis=gecmis;metin();
  if(ORTAK&&cihaz.oku("sahip")){try{if(await sahip.acik()){await adlariAl();sahipMi=true;metin()}}catch{}}})();
setInterval(async()=>{if(!ORTAK||document.hidden||!ACIK||durum==="kapi")return;const son=susler.reduce((a,s)=>s.t>a?s.t:a,"");try{const y=await yeniler(BU,son||undefined);let k=0;for(const s of y)if(!susler.some(x=>x.y===s.y)){s.dog=st+k++*.4;susler.push(s)}if(k){if(sahipMi)await adlariAl();cin();metin()}}catch{}},45000);
function yilAc(y){if(y===yil)return kapat();kapat();yil=y;const g=y===BU?{susler}:gecmis.find(x=>x.yil===y);S.kur(y);S.susler=g.susler;S.gecmis=y===BU?gecmis:gecmis.filter(x=>x.yil<y);S.zoomH=1;yaziBit=false;st=Math.max(st,ZAMAN.son);metin()}
const aktif=()=>yil===BU?susler:gecmis.find(x=>x.yil===yil).susler;

// ---- metin ----
function metin(){const l=L();document.documentElement.lang=dil;const mevcut=aktif(),ozel=yil!==BU;
  $("#kapiad").textContent=l.acalt(AYAR.sahip);$("#ac").textContent=l.ac;$("#kapises").textContent=l.ses;$("#atla").textContent=l.atla;
  $("#dil").textContent=dil==="tr"?"EN":"TR";$("#dil").setAttribute("aria-label",dil==="tr"?"English":"Türkçe");
  $("#yer").textContent=l.yil(yil,tema(yil)[dil]);const n=mevcut.length;$("#kisi").textContent=l.kisi(n);
  const yeniN=sahipMi&&sonZiyaret&&!ozel?susler.filter(s=>s.t>sonZiyaret&&s.y!==benimK?.y).length:0;$("#rozet").textContent=yeniN||"";$("#rozet").hidden=!yeniN;
  const b=$("#ana");b.hidden=false;if(ozel)b.textContent=l.don;else if(!ACIK)b.hidden=true;else b.textContent=benimki()?l.benim:l.sus;
  $("#bilgi").textContent=!ozel&&!ACIK?l.kapali(BU):!ORTAK&&!par.has("ornek")&&!ozel?l.onizleme:"";
  $("#ses").setAttribute("aria-label",sesli?l.seskapa:l.sesac);$("#ses").textContent=sesli?"♪":"♪̸";$("#ses").classList.toggle("kapali",!sesli);
  $("#paylas").textContent=l.paylas;yaziBit=false;sayac()}
const benimki=()=>benimK&&susler.find(s=>s.y===benimK.y);
function sayac(){const d=simdi(),h=new Date(BU+1,0,1),k=h-d,el=$("#sayac");if(yil!==BU||k<=0||k>31*864e5){el.textContent="";return}const s=k/1000|0,p=x=>String(x).padStart(2,"0"),g=s/86400|0;el.textContent=`${L().kaldi} ${g?g+" "+L().g+" ":""}${p((s/3600|0)%24)}:${p((s/60|0)%60)}:${p(s%60)}`}
let geceyarisi=simdi()>=new Date(BU+1,0,1);
setInterval(()=>{sayac();const y=simdi()>=new Date(BU+1,0,1);if(basladi&&st>ZAMAN.yazi&&y&&simdi()<new Date(BU+1,0,2)&&yil===BU){if(!geceyarisi)for(let i=0;i<6;i++)setTimeout(()=>S.havaiAt(),i*180);S.havaiAt()}geceyarisi=y},1000);

// ---- alt sayfa ----
function sayfa(html,ad){const p=$("#sayfa");p.innerHTML=`<div class="ust"><h2>${ad}</h2><button class="kapat" aria-label="${L().kapat}">×</button></div>${html}`;p.hidden=false;document.body.dataset.sayfa="1";p.scrollTop=0;p.querySelector(".kapat").onclick=kapat;
  requestAnimationFrame(()=>{const yan=innerWidth>=820,kay=yan?0:Math.min(innerHeight*.2,Math.max(0,p.offsetHeight-innerHeight*.24));S.kayH=kay})}
function kapat(){$("#sayfa").hidden=true;delete document.body.dataset.sayfa;S.kayH=0;S.hayalet=null;S.odak=null;S.secili=null;S.zoomH=1;S.hiz=.16}
const cizim=(s,c)=>`<pre aria-hidden="true">${s.art.map((r,i)=>[...r].map((ch,j)=>{const k=s.ren[i][j];return k===" "?" ":`<i style="color:${k==="c"?RENKLER[c][0]:SABIT[k]}">${kac(ch)}</i>`}).join("")).join("\n")}</pre>`;
function susSayfasi(){const l=L();secim.y=S.onYuva();if(secim.y<0)return;S.hayalet=secim;S.hiz=0;S.odak=secim.y;
  const ad=cihaz.oku("ad")||"";
  sayfa(`<p class="ipucu">${l.dal}</p><div class="izgara" role="radiogroup" aria-label="${l.baslik}">${SUSLER.map(s=>`<button type="button" role="radio" data-o="${s.id}">${cizim(s,secim.c)}<span>${s[dil]}</span></button>`).join("")}</div>
  <div class="renkler" role="radiogroup" aria-label="${l.renk}">${RENKLER.map((r,i)=>`<button type="button" role="radio" data-c="${i}" aria-label="${r[dil==="tr"?1:2]}" style="--r:${r[0]}"></button>`).join("")}</div>
  <form><label>${l.ad}<input name="n" maxlength="24" autocomplete="given-name" placeholder="${l.adyer}" value="${kac(ad)}"></label><label>${l.not}<textarea name="m" maxlength="140" rows="2" placeholder="${l.notyer}"></textarea></label>
  <p class="kucuk">${l.herkes}</p><p class="hata" role="alert"></p><button class="buyuk">${l.as}</button></form>`,l.baslik);
  const p=$("#sayfa"),isaret=()=>{p.querySelectorAll("[data-o]").forEach(b=>b.setAttribute("aria-checked",b.dataset.o===secim.o));p.querySelectorAll("[data-c]").forEach(b=>b.setAttribute("aria-checked",+b.dataset.c===secim.c))};isaret();
  p.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{secim.o=b.dataset.o;isaret()});
  p.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{secim.c=+b.dataset.c;p.querySelectorAll("[data-o]").forEach(x=>x.querySelector("pre").outerHTML=cizim(SUS[x.dataset.o],secim.c));isaret()});
  const sec=p.querySelector(`[data-o="${secim.o}"]`);sec&&(sec.parentNode.scrollLeft=sec.offsetLeft-120);
  p.querySelector("form").onsubmit=async e=>{e.preventDefault();const f=e.target,n=f.n.value.trim(),h=p.querySelector(".hata"),bt=f.querySelector(".buyuk");h.textContent="";if(!n){h.textContent=l.adgerek;f.n.focus();return}
    bt.disabled=true;bt.textContent=l.asiliyor;const kayit={n,m:f.m.value.trim(),o:secim.o,c:secim.c,y:secim.y};
    try{let r="dolu";for(let i=0;i<6&&r==="dolu";i++){r=await as(BU,kayit);if(r==="dolu"){S.susler=[...S.susler,{...kayit,dog:1e9}];kayit.y=S.onYuva()}}
      if(r==="dolu")throw 0;S.susler=susler;r.dog=st;susler.push(r);benimK={y:r.y,n:kayit.n,m:kayit.m};cihaz.yaz("benim-"+BU,benimK);if(sahipMi)adlar[BU]?.set(r.y,benimK);cihaz.yaz("ad",n);document.activeElement?.blur();cin();kapat();metin();setTimeout(()=>kart(r,true),1300)}
    catch(x){S.susler=susler;h.textContent=l.hata;bt.disabled=false;bt.textContent=l.as}}}
const tarih=t=>new Date(t).toLocaleDateString(dil==="tr"?"tr-TR":"en-US",{day:"numeric",month:"long",year:"numeric"});
function kart(s,yeni){const l=L(),d=SUS[s.o]||SUS.top,k=adi(s);S.odak=s.y;S.secili=s.y;S.zoomH=s.y<YUVA?1.35:1;S.odakY=S.yuvalar[s.y][1]<0?1:S.yuvalar[s.y][1];
  sayfa(`<div class="kart">${cizim(d,s.c)}<div>${k?.m?`<p class="not">${kac(k.m)}</p>`:""}<p class="kucuk">${k?d[dil]+", ":""}${tarih(s.t)}</p>${k?"":`<p class="kucuk">${l.sir}</p>`}</div></div>${yeni?`<p>${l.asildi}</p><button class="buyuk" id="pay2">${l.paylas}</button>`:""}`,k?kac(k.n):d[dil]);
  const b=$("#pay2");if(b)b.onclick=paylas}
function liste(){const l=L(),a=sahipMi?[...aktif()].reverse():[],yl=[...gecmis].reverse();
  sayfa(`${sahipMi?(a.length?`<ul class="liste">${a.map(s=>{const k=adi(s);return`<li><button data-i="${s.y}">${cizim(SUS[s.o]||SUS.top,s.c)}<span><b>${kac(k?.n||"?")}</b>${yil===BU&&sonZiyaret&&s.t>sonZiyaret&&s.y!==benimK?.y?`<em>${l.yeni}</em>`:""}${k?.m?`<small>${kac(k.m)}</small>`:""}</span></button></li>`}).join("")}</ul>`:`<p>${l.ilk}</p>`)+`<h3>${l.agaclar}</h3>`:""}
  <div class="yillar">${[{yil:BU,susler},...yl].map(g=>`<button data-y="${g.yil}" aria-current="${g.yil===yil}">${l.yil(g.yil,tema(g.yil)[dil])}<small>${l.kisi(g.susler.length)}</small></button>`).join("")}</div>${yl.length?"":`<p class="kucuk bosluk">${l.yok}</p>`}
  <p class="hata" role="alert"></p><div class="sahip">${sahipMi?`<button id="yedek">${l.yedek}</button><button id="cikis">${l.cikis}</button>`:`<button id="giris">${l.giris}</button>`}</div>`,sahipMi?l.liste:l.agaclar);
  const p=$("#sayfa");p.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>kart(aktif().find(s=>s.y===+b.dataset.i)));p.querySelectorAll("[data-y]").forEach(b=>b.onclick=()=>yilAc(+b.dataset.y));
  if(sahipMi){$("#cikis").onclick=async()=>{sahipMi=false;for(const k in adlar)delete adlar[k];if(ORTAK)await sahip.cik();metin();liste()};
    $("#yedek").onclick=()=>{const j={};for(const g of[{yil:BU,susler},...gecmis])j[g.yil]=g.susler.map(s=>({...s,dog:undefined,...(adlar[g.yil]?.get(s.y)||{})}));const u=URL.createObjectURL(new Blob([JSON.stringify(j,null,1)],{type:"application/json"})),e=document.createElement("a");e.href=u;e.download="agac-isimler.json";e.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}}
  else $("#giris").onclick=async e=>{const h=p.querySelector(".hata");h.textContent="";e.target.disabled=true;let u="";try{if(ORTAK)u=await sahip.gir();await adlariAl();sahipMi=true;cihaz.yaz("sahip",1);metin();liste()}catch(x){h.textContent=u&&/403/.test(x.message)?l.yetkisiz(u):l.girhata;e.target.disabled=false}}}
async function adlariAl(){for(const y of[BU,...gecmis.map(g=>g.yil)]){adlar[y]=new Map((await sahip.notlar(y)).map(k=>[k.y,k]))}
  if(par.has("ornek"))for(const g of[{yil:BU,susler},...gecmis])for(const s of g.susler)if(s.n&&!adlar[g.yil].has(s.y))adlar[g.yil].set(s.y,s)}
async function paylas(){const url=location.origin+location.pathname;const d={title:document.title,url};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(url);bildir(L().kopya)}}catch{}}
let bz;function bildir(m){const e=$("#bildirim");e.textContent=m;e.classList.add("ac");clearTimeout(bz);bz=setTimeout(()=>e.classList.remove("ac"),2600)}

// ---- dokunma ----
const cv=$("#sahne"),pt=new Map();let hareket=0,pz=0;
const yerel=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top+S.kay]};
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1){hareket=0;S.ivme=0}else pz=0;S.surukle=true});
cv.addEventListener("pointermove",e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0];pt.set(e.pointerId,[e.clientX,e.clientY]);
  if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pz)S.zoomH=S.zoom=Math.max(1,Math.min(3,S.zoom*d/pz));pz=d;hareket=99;return}
  hareket+=Math.abs(dx)+Math.abs(e.clientY-p[1]);if(hareket>8&&basladi){S.odak=null;const k=dx/(S._S*.75);S.aci-=k;S.ivme=-k*30}});
const birak=e=>{const v=pt.get(e.pointerId);pt.delete(e.pointerId);if(!pt.size)S.surukle=false;if(!v||e.type==="pointercancel"||hareket>8||durum!=="ana")return;const[x,y]=yerel(e);
  if(S.hayalet){const q=S.yakinYuva(x,y);if(q>=0){secim.y=q;S.odak=null}return}
  const s=S.bul(x,y);if(s)return kart(s);const g=S.yilBul(x,y);if(g)return yilAc(g);if(document.body.dataset.sayfa)return kapat();if(y<S.h*.5)S.havaiAt(x/S.w,y/S.h)};
cv.addEventListener("pointerup",birak);cv.addEventListener("pointercancel",birak);
cv.addEventListener("wheel",e=>{e.preventDefault();S.zoomH=Math.max(1,Math.min(3,S.zoomH*Math.exp(-e.deltaY*.0015)))},{passive:false});
addEventListener("keydown",e=>{if(e.key==="Escape")kapat();if(e.target===document.body||e.target===cv){if(e.key==="ArrowLeft")S.ivme=1.2;if(e.key==="ArrowRight")S.ivme=-1.2}});
$("#ac").onclick=basla;$("#atla").onclick=atla;$("#paylas").onclick=paylas;$("#kisiler").onclick=liste;
$("#ana").onclick=()=>yil!==BU?yilAc(BU):benimki()?kart(benimki()):susSayfasi();
$("#dil").onclick=()=>{dil=dil==="tr"?"en":"tr";cihaz.yaz("dil",dil);kapat();metin()};
$("#ses").onclick=()=>{sesli=!sesli;if(kz)kz.gain.setTargetAtTime(sesli?.85:0,ac.currentTime,.08);metin()};
metin();cihaz.yaz("son-ziyaret",new Date().toISOString());
(document.fonts?.load?document.fonts.load('700 16px "Red Hat Mono Variable"').catch(()=>{}):Promise.resolve()).then(()=>{S.gokKur=true;requestAnimationFrame(kare)});
if(par.has("hizli")){window.__S=S;window.__git=t=>{st=t};window.__durum=()=>({st,n:susler.length,durum})}
