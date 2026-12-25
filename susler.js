// Süs kataloğu. Yeni süs eklemek için: çizim (art) + aynı boyda renk haritası (ren).
// Renk harfleri: c=seçilen renk, w=beyaz, y=altın, r=kırmızı, g=yeşil, b=mavi, k=kahve, d=gri, n=koyu mavi
// Kimlikleri (id) asla değiştirme: geçmiş yılların ağaçları bunlara bağlı.
export const RENKLER = [
  ["#ffcf5a","altın","gold"],["#ff4d5e","kırmızı","red"],["#5aa2ff","mavi","blue"],["#c58bff","mor","violet"],
  ["#49e0c8","turkuaz","teal"],["#ff8ac2","pembe","pink"],["#ff9142","turuncu","orange"],["#f2f5ff","beyaz","white"],
];
export const SABIT = {w:"#f4f7ff",y:"#ffd061",r:"#ff4d55",g:"#58e07a",b:"#4f97ff",k:"#c98a4e",d:"#8f9cba",n:"#2f56d8"};
export const SUSLER = [
  {id:"saturn", tr:"Satürn", en:"Saturn", art:["  __  ","=(@@)=","  \"\"  "], ren:["  cc  ","wccccw","  cc  "]},
  {id:"roket", tr:"Roket", en:"Rocket", art:["  A  "," |o| "," /H\\ ","  *  "], ren:["  c  "," wbw "," ccc ","  y  "]},
  {id:"uydu", tr:"Uydu", en:"Satellite", art:["   !   ","##[O]##","   v   "], ren:["   w   ","bbyyybb","   d   "]},
  {id:"astronot", tr:"Astronot", en:"Astronaut", art:[" (@) ","/[#]\\"," J L "], ren:[" wyw ","wwcww"," w w "]},
  {id:"ufo", tr:"UFO", en:"UFO", art:["  _  "," (@) ","<oOo>"], ren:["  w  "," www ","cyyyc"]},
  {id:"kuyruklu", tr:"Kuyruklu yıldız", en:"Comet", art:["   .. ","..:=@@","   .. "], ren:["   ww ","wwcccc","   ww "]},
  {id:"dunya", tr:"Dünya", en:"Earth", art:[" ### ","#@@##"," #@# "], ren:[" bgb ","bggbb"," bgb "]},
  {id:"hilal", tr:"Hilal", en:"Crescent", art:[" @@  ","@@  *"," @@  "], ren:[" cc  ","cc  w"," cc  "]},
  {id:"teleskop", tr:"Teleskop", en:"Telescope", art:["  _@@","=@@  "," /|\\ "], ren:["  ccc","wcc  "," ddd "]},
  {id:"top", tr:"Cam top", en:"Bauble", art:["  o  "," @@@ ","@@@@@"," @@@ "], ren:["  y  "," wcc ","ccccc"," ccc "]},
  {id:"yildiz", tr:"Yıldız", en:"Star", art:["  A  ","<@@@>"," /V\\ "], ren:["  c  ","ccwcc"," ccc "]},
  {id:"nazar", tr:"Nazar boncuğu", en:"Evil eye bead", art:[" @@@ ","@(@)@"," @@@ "], ren:[" nnn ","nwbwn"," nnn "]},
  {id:"cay", tr:"İnce belli çay", en:"Turkish tea", art:[" ~ ~ "," \\@/ "," /@\\ "," === "], ren:[" d d "," wrw "," wrw "," www "]},
  {id:"kar", tr:"Kar tanesi", en:"Snowflake", art:["\\ | /","- * -","/ | \\"], ren:["c c c","c w c","c c c"]},
  {id:"baston", tr:"Şeker bastonu", en:"Candy cane", art:[" /@\\ "," @ @ "," @   "," @   "], ren:[" rwr "," w w "," r   "," w   "]},
  {id:"kurabiye", tr:"Zencefilli kurabiye", en:"Gingerbread", art:[" (\") ","<(:)>"," / \\ "], ren:[" kwk ","kkckk"," k k "]},
  {id:"can", tr:"Çan", en:"Bell", art:["  o  "," /@\\ ","/@@@\\","  O  "], ren:["  r  "," ccc ","ccccc","  y  "]},
  {id:"kalp", tr:"Kalp", en:"Heart", art:["@@ @@","@@@@@"," @@@ ","  V  "], ren:["cw cc","ccccc"," ccc ","  c  "]},
  {id:"kedi", tr:"Kedi", en:"Cat", art:["/\\_/\\","(o.o)"," >^< "], ren:["ccccc","cgrgc"," wrw "]},
  {id:"hediye", tr:"Hediye", en:"Gift", art:[" \\V/ ","##H##","##H##"], ren:[" yyy ","ccycc","ccycc"]},
];
export const SUS = Object.fromEntries(SUSLER.map(s=>[s.id,s]));
