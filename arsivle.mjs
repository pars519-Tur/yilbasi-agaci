// Süsleri repoya kalıcı olarak kopyalar: arsiv/<yıl>.json
// İsim ve notlar bilerek yazılmaz: repo herkese açık.
import {writeFile,readFile,mkdir} from "node:fs/promises";
import {AYAR} from "./ayar.js";
await mkdir("arsiv",{recursive:true});
await writeFile("arsiv/durum.json",JSON.stringify({son:new Date().toISOString().slice(0,10)})+"\n");
if(!AYAR.projectId){console.log("ayar.js boş, arşivlenecek bir şey yok");process.exit(0)}
const d=new Date(),yil=d.getUTCMonth()===11?d.getUTCFullYear():d.getUTCFullYear()-1;
const r=await fetch(`https://firestore.googleapis.com/v1/projects/${AYAR.projectId}/databases/(default)/documents/agaclar/${yil}:runQuery?key=${AYAR.apiKey}`,{method:"POST",body:JSON.stringify({structuredQuery:{from:[{collectionId:"susler"}],orderBy:[{field:{fieldPath:"t"}}],limit:400}})});
if(!r.ok)throw new Error("Firestore "+r.status);
const susler=(await r.json()).filter(x=>x.document).map(({document:{name,fields:f}})=>({y:+name.split("/").pop(),o:f.o.stringValue,c:+f.c.integerValue,t:f.t.timestampValue}));
const yol=`arsiv/${yil}.json`;let eski=0;try{eski=JSON.parse(await readFile(yol)).susler.length}catch{}
// Veritabanı boş dönerse dolu arşivin üstüne yazma.
if(!susler.length&&eski)console.log("boş yanıt, arşiv korunuyor");
else{await writeFile(yol,JSON.stringify({yil,susler},null,1)+"\n");console.log(yil,susler.length,"süs")}
