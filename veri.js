// Süslerin saklandığı yer. Ortak depo: Firestore (REST). Kalıcı kopya: arsiv/<yıl>.json
import {AYAR} from "./ayar.js";
export const ILK_YIL=2026;
export const ORTAK=!!(AYAR.projectId&&AYAR.apiKey);
const KOK=`projects/${AYAR.projectId}/databases/(default)/documents`,API="https://firestore.googleapis.com/v1/";
export const sezonYili=d=>d.getUTCMonth()===11?d.getUTCFullYear():d.getUTCFullYear()-1;
export const sezonAcik=d=>d.getUTCMonth()===11||(d.getUTCMonth()===0&&d.getUTCDate()<=15);
const oku=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const yaz=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
export const cihaz={oku,yaz};
const coz=d=>{const f=d.fields||{};return{y:+d.name.split("/").pop(),o:f.o?.stringValue,c:+(f.c?.integerValue||0),t:f.t?.timestampValue||d.createTime}};
const sirala=a=>a.sort((p,q)=>p.t<q.t?-1:p.t>q.t?1:0);

async function sorgu(yil,sonra,kol="susler",jeton){
  const q={from:[{collectionId:kol}],orderBy:[{field:{fieldPath:"t"},direction:"ASCENDING"}],limit:400};
  if(sonra)q.where={fieldFilter:{field:{fieldPath:"t"},op:"GREATER_THAN",value:{timestampValue:sonra}}};
  const r=await fetch(`${API}${KOK}/agaclar/${yil}:runQuery?key=${AYAR.apiKey}`,{method:"POST",headers:jeton?{Authorization:"Bearer "+jeton}:{},body:JSON.stringify({structuredQuery:q})});
  if(!r.ok)throw new Error("okuma "+r.status);
  const l=(await r.json()).filter(x=>x.document).map(x=>x.document);
  return kol==="susler"?l.map(coz):l.map(d=>({y:+d.name.split("/").pop(),n:d.fields.n.stringValue,m:d.fields.m.stringValue}));
}
async function arsiv(yil){const r=await fetch(`arsiv/${yil}.json`,{cache:"no-cache"});if(!r.ok)throw new Error("arsiv");return (await r.json()).susler}
// Geçmiş yıllar önce arşivden gelir: veritabanı bir gün kapansa da ağaçlar durur.
export async function getir(yil,buYil){
  if(!ORTAK){try{return sirala(await arsiv(yil))}catch{return oku("agac-"+yil)||[]}}
  const sira=yil===buYil?[sorgu,arsiv]:[arsiv,sorgu];
  try{const a=sirala(await sira[0](yil));if(a.length||yil===buYil)return a;return sirala(await sira[1](yil))}
  catch{return sirala(await sira[1](yil))}
}
export const yeniler=(yil,sonra)=>ORTAK?sorgu(yil,sonra):Promise.resolve([]);
// Her dal bir belge: aynı dala iki kişi asamaz. "dolu" dönerse başka dal denenir.
export async function as(yil,s){
  if(!ORTAK){const a=oku("agac-"+yil)||[];if(a.some(x=>x.y===s.y))return"dolu";const k={...s,t:new Date().toISOString()};a.push(k);yaz("agac-"+yil,a);return k}
  // Süs herkese açık, isim ve not ayrı bir belgede: onu yalnızca sahibi okuyabilir. İkisi birlikte yazılır.
  const yazim=(kol,fields)=>({update:{name:`${KOK}/agaclar/${yil}/${kol}/${s.y}`,fields},updateTransforms:[{fieldPath:"t",setToServerValue:"REQUEST_TIME"}],currentDocument:{exists:false}});
  const writes=[yazim("susler",{o:{stringValue:s.o},c:{integerValue:String(s.c)}}),yazim("notlar",{n:{stringValue:s.n},m:{stringValue:s.m}})];
  const r=await fetch(`${API}${KOK}:commit?key=${AYAR.apiKey}`,{method:"POST",body:JSON.stringify({writes})});
  if(r.ok){const j=await r.json();return{...s,t:j.writeResults?.[0]?.transformResults?.[0]?.timestampValue||j.commitTime}}
  const v=await fetch(`${API}${KOK}/agaclar/${yil}/susler/${s.y}?key=${AYAR.apiKey}`);
  if(v.ok)return"dolu";
  throw new Error("yazma "+r.status);
}

// ---- sahibi: Google ile giriş, isimleri ve notları okur ----
const V="13.5.1",FB=n=>import(`https://www.gstatic.com/firebasejs/${V}/firebase-${n}.js`);
let kimlik;
async function hazirla(){if(kimlik)return kimlik;const[a,b]=await Promise.all([FB("app"),FB("auth")]);const auth=b.getAuth(a.initializeApp({apiKey:AYAR.apiKey,projectId:AYAR.projectId,authDomain:AYAR.projectId+".firebaseapp.com"}));await auth.authStateReady();return kimlik={auth,b}}
export const sahip={
  hazirla,
  async acik(){if(!ORTAK)return false;const k=await hazirla();return !!k.auth.currentUser},
  async gir(){const k=await hazirla();if(!k.auth.currentUser)await k.b.signInWithPopup(k.auth,new k.b.GoogleAuthProvider());return k.auth.currentUser.uid},
  async cik(){const k=await hazirla();await k.b.signOut(k.auth)},
  async notlar(yil){if(!ORTAK)return oku("agac-"+yil)||[];const k=await hazirla();return sorgu(yil,null,"notlar",await k.auth.currentUser.getIdToken())}
};
