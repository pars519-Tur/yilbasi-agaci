// Yalnızca ?ornek=40 ile tasarımı denemek için uydurma süsler. Hiçbir yere kaydedilmez.
import {SUSLER} from "./susler.js";import {YUVA} from "./sahne.js";
export function ornek(yil,n){const a=[],d=new Set();for(let i=0;i<n;i++){let y=(i*61+yil*17)%YUVA;while(d.has(y))y=(y+1)%YUVA;d.add(y);a.push({y,n:"Örnek "+(i+1),m:i%3?"":"Örnek not.",o:SUSLER[(i*7+yil)%SUSLER.length].id,c:(i*5+yil)%8,t:`${yil}-12-${String(1+i%30).padStart(2,"0")}T18:00:00Z`})}return a.sort((p,q)=>p.t<q.t?-1:1)}
