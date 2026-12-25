// ASCII sahne motoru: 3B noktalar -> karakter ızgarası -> WebGL2
import {SUS,RENKLER,SABIT} from "./susler.js";
const LAND="000000000000000000,00001fff0000000000,0008b0ff000003e000,0ffffe3e01e0ffffff,1fffc43007ffffffff,007fcf0002ffffff18,003fff801fffffff00,001ffe001fcffffe80,001ff80030fffffc00,000ff0003e1ffff000,000780007ffdfff000,000180007fef3bc000,000060007ffc11c000,000007007ffc000000,00000fc003f801b000,00000ff003f000a100,00000ff801f0000080,000007f003f4000680,000003f001e4001fc0,000003c001e0001fe0,0000038000c00019c0,000007000000000000,000006000000000000,000004000000000000,000000000000000000,000000000000000000,00000000000fcfffe0,007cfb00fffffffff8,07fffc2ffffffffff0,ffffffffffffffffff".split(",").map(h=>BigInt("0x"+h).toString(2).padStart(72,"0"));
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export const OLCU=1.125;              // müzikte bir ölçü (sn)
const Z={vur:2*OLCU,buyu:2*OLCU,tel:6*OLCU,sus:7*OLCU,karar:11*OLCU,isik:12*OLCU,yazi:13*OLCU,son:15*OLCU};
export const ZAMAN=Z;
export const YUVA=220, YORUNGE=120, H=1.9;
const zarf=y=>.72*Math.pow(Math.max(0,1-y/H),.92);
// Ağaç üst üste binen etek katlarından oluşur: her katın altı geniş, üstü dar.
const KAT=6,KB=Array.from({length:KAT+1},(_,k)=>.1+(H-.12)*(1-Math.pow(1-k/KAT,1.22))),KATLAR=Array.from({length:KAT},(_,k)=>{const a=KB[k],b=k===KAT-1?H+.02:KB[k+1]+(KB[k+1]-a)*.38;return{a,b,ra:zarf(a)*1.08+.04,rb:k===KAT-1?0:zarf(a)*.40}});
const etek=(k,s)=>k.rb+(k.ra-k.rb)*Math.pow(s,.95);           // s: 0 üst, 1 alt kenar
const yaric=y=>{let r=0;for(const k of KATLAR)if(y>=k.a&&y<=k.b)r=Math.max(r,etek(k,(k.b-y)/(k.b-k.a)));return r||.03};

export const TEMALAR=[
 {id:"ay",tr:"Ay",en:"the Moon",ust:"#050a24",alt:"#1b2a66",zemin:"#8d97b5",koyu:"#0a1030",igne:["#07461d","#27b84a","#8df58a"],cisim:"dunya",tel:"#ffcf6b"},
 {id:"mars",tr:"Mars",en:"Mars",ust:"#160a1c",alt:"#8a3f2c",zemin:"#d0714a",koyu:"#2a0f12",igne:["#0c6b55","#35d6a0","#b8ffe0"],cisim:"phobos",tel:"#ffe0a0"},
 {id:"titan",tr:"Titan",en:"Titan",ust:"#1a1206",alt:"#7d5a1e",zemin:"#c79a4a",koyu:"#231706",igne:["#1f7a2a","#6fdc4a","#e8ffb0"],cisim:"saturn",tel:"#ff9d6b"},
 {id:"europa",tr:"Europa",en:"Europa",ust:"#04131f",alt:"#1d5a78",zemin:"#b9dcea",koyu:"#062030",igne:["#0c6a78","#35c9d6","#c8fbff"],cisim:"jupiter",tel:"#ffc9e0"},
];
export const tema=y=>TEMALAR[(((y-2026)%4)+4)%4];

function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
const kod=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const KS=[kod(":vx{YW8&$#"),kod("-=+*%#@@"),kod(":+XNHB8$"),kod(".:+*#%@@"),kod(".*o#@@")];const r2=u=>7*(1-u*.6);

const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;uniform sampler2D C,G,A;uniform vec2 px,cell,grid;uniform vec3 ust,alt,koyu;uniform vec4 uf;uniform float isi,kay;out vec4 o;
void main(){vec2 q=vec2(gl_FragCoord.x,px.y-gl_FragCoord.y+kay);vec2 g=q/cell;ivec2 i=ivec2(g);
 vec4 c=texelFetch(C,min(i,ivec2(grid)-1),0);int k=int(c.a*255.+.5);bool dolu=k>127;k&=127;
 vec2 f=fract(g);vec2 a=(vec2(float(k&15),float(k>>4))+vec2(.0)+f)/vec2(16.,8.);
 float m=texture(A,a).r;
 float dx=(q.x/px.x-.5);float hz=uf.x+uf.y*dx*dx;float y=q.y/px.y;
 vec3 sky=mix(ust,alt,pow(clamp(y/hz,0.,1.),2.2)*.62);
 vec3 bg=mix(sky,mix(koyu*1.25,koyu*.5,clamp((y-hz)*2.6,0.,1.)),smoothstep(hz-.002,hz+.004,y));
 vec2 pd=(q/px-uf.zw)*vec2(px.x/px.y,1.9);bg+=vec3(1.,.62,.28)*isi*.13*exp(-dot(pd,pd)*9.);
 if(dolu)bg=c.rgb*.40;
 vec3 b=vec3(0);float w=0.;
 for(int y1=-2;y1<=2;y1++)for(int x1=-3;x1<=3;x1++){vec2 d=vec2(float(x1)*1.35,float(y1)*.95);float e=exp(-dot(d*vec2(.6,1.),d*vec2(.6,1.))*.42);
  vec3 t=texture(G,(g+d)/grid).rgb;b+=t*t*e;w+=e;}
 b/=w;
 o=vec4(bg*(1.-.0)+c.rgb*m*1.12+b*.66,1);}`;

export class Sahne{
  constructor(cv){
    this.cv=cv;const gl=this.gl=cv.getContext("webgl2",{alpha:false,antialias:false,powerPreference:"high-performance"});
    if(!gl)throw new Error("webgl2");
    const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);
      if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}
    gl.linkProgram(pr);gl.useProgram(pr);this.U=n=>gl.getUniformLocation(pr,n);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const l=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
    const tx=(u,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);
      for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);return t};
    tx(0,gl.NEAREST);tx(1,gl.LINEAR);tx(2,gl.LINEAR);
    gl.uniform1i(this.U("C"),0);gl.uniform1i(this.U("G"),1);gl.uniform1i(this.U("A"),2);
    this.aci=.4;this.hiz=.16;this.zoom=1;this.zoomH=1;this.kay=0;this.kayH=0;this.odak=null;this.susler=[];this.gecmis=[];this.hayalet=null;this.t=0;this.patlama=[];
    this.yuvalar=[];
    for(let i=0;i<YUVA;i++){const h=1-Math.sqrt(1-(i+.5)/YUVA*.965),y=.16+h*(H-.3),a=i*2.399963;this.yuvalar.push([a,y,yaric(y)+.02])}
    for(let i=0;i<YORUNGE;i++)this.yuvalar.push([i*Math.PI*2*37/YORUNGE,-1,.98]);
    this.kur(2026);
  }
  kur(yil){this.yil=yil;const T=this.tema=tema(yil),R=rng(yil*7919),P=[];
    const n=(x,y,z,c,b,k,d)=>P.push(x,y,z,c[0],c[1],c[2],b,k,d||0);  // d: iç gölge
    this.golge=hex(T.igne[0]);const ig=T.igne.map(hex),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),g=()=>(R()+R()+R()-1.5)/1.5;
    this.uc=[];const kar=[232,241,255];
    KATLAR.forEach((K,ki)=>{const u=ki/KAT,m=Math.round(7600*Math.pow(1-u,1.2)+700),dal=Math.max(6,Math.round(19*(1-u)+4)),don=ki*1.7;
      for(let i=0;i<m;i++){const v=Math.pow(R(),.72),a=R()*6.283,par=Math.abs(Math.sin((a+don)*dal/2)),uz=.72+.28*Math.pow(par,.7);   // dal parmakları
        const s=v*uz*(1+.05*g()),y=K.b-(K.b-K.a)*s-.05*s*s*par+g()*.008,q=etek(K,Math.min(1,s))*(1-.05*R())*(.93+.07*par);
        const kn=noise(a*3.1+ki*9,s*4+ki)*.6+noise(a*9+ki*5,s*9)*.4,karli=s>.80&&s>.84&&kn>.56-.08*par;
        const b=.10+1.05*Math.pow(s,1.7)*(.5+.5*par),c=karli?kar:mix(ig[0],R()<.05&&s>.75?ig[2]:ig[1],Math.min(1,b+R()*.18));
        n(Math.cos(a)*q,Math.max(0,y),Math.sin(a)*q,c,Z.buyu+(Z.tel-Z.buyu)*u*.92+s*.25+R()*.15,karli?4:0,karli?.62+.25*R():Math.min(1.2,.20+b*1.1))}
      const L=Math.round(17*(1-u)+4);for(let j=0;j<L;j++){const a=don+(j+R()*.7)/L*6.283,s=.35+R()*.6,q=etek(K,s)+.015;this.uc.push([Math.cos(a)*q,K.b-(K.b-K.a)*s-.02,Math.sin(a)*q,R()])}
      // cam toplar: katın kenarından sarkar
      const TP=[[226,30,48],[255,196,64],[226,30,48],[236,240,255]],tn=Math.max(4,Math.round(11*(1-u)));
      if(ki<KAT-1)for(let j=0;j<tn;j++){const a=don*2.3+j/tn*6.283,q=K.ra*.97,rr=.05*(1.08-u*.35),cy=K.a-.03-.02*R(),c=TP[(j+ki)%4],bo=Z.tel+.9+u*1.6+R()*.4;
        for(let i=0;i<240;i++){const h=R()*2-1,t=R()*6.283,w=Math.sqrt(1-h*h),pr=h>.35&&R()<.4;n(Math.cos(a)*q+w*Math.cos(t)*rr,cy+h*rr,Math.sin(a)*q+w*Math.sin(t)*rr,pr?[255,250,240]:c,bo,3,.72+.4*(h+1)/2)}}});
    const te=hex(T.tel);
    for(let i=0;i<4200;i++){const u=Math.pow(R(),1.35)*.97,a=u*6.283*3.4,sw=.03*Math.sin(a*2.6),y=.14+u*(H-.24)-sw+g()*.005,r=yaric(y)+.03;
      const f=g()*.02;n(Math.cos(a)*(r+f),y,Math.sin(a)*(r+f),mix(te,[255,250,225],R()*.35),Z.tel+u*(Z.sus-Z.tel+1.6),1,.72+R()*.4)}
    // dibindeki kar
    for(let i=0;i<5200;i++){const q=Math.sqrt(R())*.84,a=R()*6.283,e=1-q/.84;if(R()>e*2.6)continue;n(Math.cos(a)*q,.012+e*.03,Math.sin(a)*q,[176,194,235],Z.buyu+.3+q*1.2,4,.42+.5*noise(Math.cos(a)*q*9+20,Math.sin(a)*q*9+20))}
    // gövde
    for(let i=0;i<500;i++){const a=R()*6.283;n(Math.cos(a)*.05,R()*.12-.02,Math.sin(a)*.05,[110,72,44],Z.buyu,3,.7)}
    // yıldız
    const S=[];for(let i=0;i<10;i++){const r=i%2?.07:.168,a=-Math.PI/2+i*Math.PI/5;S.push([Math.cos(a)*r,-Math.sin(a)*r])}
    for(let d=0;d<2;d++)for(let i=0;i<1500;i++){const k=i%10,p=S[k],q=S[(k+1)%10];let e=R(),f=R();if(e+f>1){e=1-e;f=1-f}
      const x=p[0]*e+q[0]*f,y=p[1]*e+q[1]*f,z=(R()-.5)*.05;n(d?z:x,H+.085+y,d?x:z,[255,205+R()*40,95],Z.karar+.3+R()*.5,3,1.25)}
    // hediyeler
    const HK=[["#e5383b","#ffd76a"],["#f0b429","#c1272d"],["#2f6bff","#ffffff"],["#1fa36b","#ffd76a"],["#d9e2ff","#e5383b"],["#8a4fff","#ffd76a"]];
    for(let b=0;b<9;b++){const a=b/9*6.283+.5+R()*.3,d=.66+R()*.07,w=.07+R()*.04,h=.06+R()*.06,cx=Math.cos(a)*d,cz=Math.sin(a)*d,rt=R()*2,c=hex(HK[b%6][0]),k=hex(HK[b%6][1]);
      if(b===2)continue;const bo=Z.sus+1.2+b*.18;
      for(let i=0;i<2000;i++){const f=Math.floor(R()*5),p=R()*2-1,q=R()*2-1;let x=f<1?1:f<2?-1:p,z=f===2?1:f===3?-1:f===4?q:(f<2?p:q),y=f===4?1:q;if(f<2)z=p;
        const ri=Math.abs(f===4?Math.min(Math.abs(x),Math.abs(z)):f<2?z:x)<.2;x*=w;z*=w;const X=x*Math.cos(rt)-z*Math.sin(rt),Zz=x*Math.sin(rt)+z*Math.cos(rt);
        n(cx+X,h+y*h,cz+Zz,ri?k:c,bo,2,f===4?1.25:f<2?.7:1)}
      for(let i=0;i<240;i++){const t=R()*6.283,s=i%2?1:-1;n(cx+s*(.032+.032*Math.cos(t)),2*h+.02+.026*Math.sin(t),cz,k,bo+.1,2,1.2)}}
    // astronot
    {const a=.5+6.283*2/9,cx=Math.cos(a)*.78,cz=Math.sin(a)*.78,bo=Z.sus+.6,B=[214,222,240],sf=(x,y,z,rx,ry,rz,c,m,k)=>{for(let i=0;i<m;i++){const v=R()*2-1,t=R()*6.283,s=Math.sqrt(1-v*v),X=s*Math.cos(t),Zz=s*Math.sin(t);
        let col=typeof c==="function"?c(X,v,Zz):c;const ux=Math.cos(a),uz=Math.sin(a),lx=x+X*rx,lz=z+Zz*rz;n(cx-uz*lx+ux*lz,y+v*ry,cz+ux*lx+uz*lz,col,bo,3,k||1)}};
      sf(0,.345,0,.068,.066,.068,(X,Y,Zz)=>Zz>.45&&Math.abs(Y)<.62?[255,176,64]:B,1500);
      sf(0,.205,0,.066,.085,.05,(X,Y,Zz)=>Zz>.7&&Y>0&&Y<.5?[255,77,85]:B,1300);sf(0,.22,-.06,.055,.08,.035,[150,162,190],600);
      sf(-.032,.07,0,.026,.075,.03,B,500,.9);sf(.032,.07,0,.026,.075,.03,B,500,.9);
      sf(-.09,.19,0,.024,.065,.026,B,400);this.kol=[cx,cz,a,bo];}
    this.P=Float32Array.from(P);this.N=P.length/9;this.gokKur=true;
  }
  boyut(){const cv=this.cv,w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2.5);
    if(this.w===w&&this.h===h&&this.d===d&&!this.gokKur)return;const gl=this.gl;
    this.w=w;this.h=h;this.d=d;cv.width=Math.round(w*d);cv.height=Math.round(h*d);
    this.chh=Math.max(8.2,Math.min(11.5,h/88));this.cw=this.chh*.575;
    const X=this.cols=Math.ceil(w/this.cw),Y=this.rows=Math.ceil(h/this.chh),M=X*Y;
    this.buf=new Uint8Array(M*4);this.bg=new Uint8Array(M*4);this.dep=new Float32Array(M);this.kim=new Int16Array(M);this.sys=new Uint8Array(M);this.havuz=new Float32Array(M);
    this.S0=Math.min(h*.245,w*.48);this.BY=h*(h>w?.70:.76);this.CX=w/2;
    const T=this.tema,hz=this.hz=(this.BY-this.S0*.2)/h;this.eg=h>w?.10:.16;const zc=hex(T.zemin),R=rng(this.yil+5);
    const kr=[];for(let i=0;i<26;i++){const y=hz+.015+Math.pow(R(),1.5)*(1.02-hz);kr.push([R()*1.1-.05,y,(.022+R()*.045)*(.45+(y-hz)*3.2)])}
    for(let r=0;r<Y;r++)for(let c=0;c<X;c++){const i=r*X+c,x=(c+.5)/X,y=(r+.5)/Y,H0=hz+this.eg*(x-.5)**2,s=hash(c+this.yil,r);let ch=32,b=0,col=[190,205,255];
      if(y<H0){const bant=Math.exp(-(((x-.5)*.55+(y-.26)*1.1+.05)**2)*42)*noise(c*.11,r*.17),v=noise(c*.22+9,r*.34);
        if(s>.988){ch=s>.996?42:43;b=.5+hash(r,c)*.5}else if(s<.07+bant*.62&&v>.32){ch=[46,46,58,39,46][Math.floor(hash(c,r+7)*5)];b=.18+bant*.55+hash(c+3,r)*.12}}
      else{const dy=y-H0;let e=.12+.42*noise(c*.06,r*.3)*noise(c*.02+3,r*.09+1)*1.9+.16*noise(c*.35,r*.9);
        if(T.id==="europa"){const q=Math.abs(noise(c*.045+4,r*.12)-.5);if(q<.03){e=.12;col=[190,90,70]}}
        for(const k of kr){const dx=(x-k[0])*(this.w/this.h)/k[2],d=Math.hypot(dx,(y-k[1])/k[2]*2.9);if(d<1.12){if(d>.78)e+=(y<k[1]?.05:.42);else e*=y<k[1]-k[2]*.05?.2:.55}}
        if(dy<1.4/Y)e=.95;else e*=1-Math.min(.62,dy*1.7);
        const sf=" .,-~:=+*#";ch=sf.charCodeAt(Math.max(0,Math.min(9,Math.floor(e*9+hash(c,r)*2-.6))));b=e*.8;if(col[1]>200)col=zc;
        const px=(x-.5)*this.w/this.S0,py=(y*this.h-this.BY)/this.S0;this.havuz[i]=Math.exp(-(px*px*1.5+py*py*16));}
      this.bg.set([col[0]*b,col[1]*b,col[2]*b,ch],i*4)}
    this.pir=[];for(let i=0;i<70;i++){const c=Math.floor(R()*X),r=Math.floor(R()*Y*hz);this.pir.push([r*X+c,R()*6,1+R()*2.4,R()>.5?43:42])}
    this.toz=[];for(let i=0;i<(w>700?170:80);i++)this.toz.push([R(),R(),.006+R()*.014,R()*6]);
    this.gokCisim(h,w);
    // karakter atlası
    const a=document.createElement("canvas"),gw=Math.ceil(this.cw*d*2),gh=Math.ceil(this.chh*d*2);a.width=gw*16;a.height=gh*8;const x=a.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,a.width,a.height);x.fillStyle="#fff";
    x.font=`700 ${gh*.93}px "Red Hat Mono Variable",monospace`;x.textAlign="center";x.textBaseline="middle";
    for(let k=33;k<127;k++){x.save();x.beginPath();x.rect((k&15)*gw,(k>>4)*gh,gw,gh);x.clip();x.fillText(String.fromCharCode(k),(k&15)*gw+gw/2,(k>>4)*gh+gh*.53);x.restore()}
    gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a);
    gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(this.U("px"),cv.width,cv.height);gl.uniform2f(this.U("cell"),this.cw*d,this.chh*d);gl.uniform2f(this.U("grid"),X,Y);
    for(const[k,v]of[["ust",T.ust],["alt",T.alt],["koyu",T.koyu]])gl.uniform3fv(this.U(k),hex(v).map(q=>q/255));
    gl.uniform4f(this.U("uf"),hz,this.eg,.5,this.BY/h);
    this.gokKur=false}
  gokCisim(h,w){const tip=this.tema.cisim,dar=w<700,r=tip==="phobos"?h*.03:tip==="saturn"?h*.055:h*(tip==="jupiter"?.10:.072);
    const cx=dar?w*(tip==="saturn"?.24:.19):w*.2,cy=h*(dar?.235:.27),L=[];
    const R0=Math.ceil(r*2.4/this.chh),C0=Math.ceil(r*2.4/this.cw),oc=Math.floor(cx/this.cw),or=Math.floor(cy/this.chh);
    for(let j=-R0;j<=R0;j++)for(let i=-C0;i<=C0;i++){const c=oc+i,q=or+j;if(c<0||q<0||c>=this.cols||q>=this.rows)continue;
      let x=((c+.5)*this.cw-cx)/r,y=((q+.5)*this.chh-cy)/r;const id=q*this.cols+c;
      if(tip==="saturn"){const X=x*.95+y*.3,Yy=(-x*.3+y*.95)/.3,d=Math.hypot(X,Yy);if(d>1.3&&d<2.25&&(Yy>0||x*x+y*y>1)){const b=(d>1.78&&d<1.88?.15:.75)*(.7+.3*hash(Math.floor(d*20),1));L.push([id,1,0,0,b,d]);continue}}
      const d=x*x+y*y;if(d<1){const z=Math.sqrt(1-d),t=.35,yy=y*Math.cos(t)+x*Math.sin(t),xx=x*Math.cos(t)-y*Math.sin(t);
        const li=Math.max(.05,Math.min(1,(x*.62-y*.35+z*.72)*1.15));L.push([id,0,Math.asin(yy),Math.atan2(xx,z),li,0])}}
    this.cisim=L}
  proj(x,y,z,o){const c=this._c,s=this._s,rx=x*c+z*s,rz=-x*s+z*c,Y=y*.985-rz*.17,dp=rz*.985+y*.17,k=this._S/(1-dp*.1);o[0]=this._cx+rx*k;o[1]=this._by-Y*k;o[2]=rz;o[3]=dp;return o}
  put(c,r,d,ch,R,G,B,id){if(c<0||r<0||c>=this.cols||r>=this.rows)return;const i=r*this.cols+c;if(d<this.dep[i])return;this.dep[i]=d;const b=this.buf,j=i*4;b[j]=R>255?255:R;b[j+1]=G>255?255:G;b[j+2]=B>255?255:B;b[j+3]=ch;this.kim[i]=id===undefined?-1:id}
  yuvaKonum(i,t){const q=this.yuvalar[i];if(i>=YUVA){const a=q[0]+t*.05;return[Math.cos(a)*q[2],1.02+.34*Math.sin(a+.6),Math.sin(a)*q[2]]}return[Math.cos(q[0])*q[2],q[1]-.02,Math.sin(q[0])*q[2]]}
  sprite(s,ox,oy,dp,par,lod,id,glow){const D=SUS[s.o]||SUS.top,ck=hex((RENKLER[s.c]||RENKLER[0])[0]),go=this.golge;let art=D.art,ren=D.ren;
    if(lod){const m=Math.min(1+(art.length>3),art.length-1),k=Math.floor((art[0].length-3)/2);art=[art[m].substr(k,3)];ren=[ren[m].substr(k,3)]}
    const w=art[0].length,h=art.length,c0=Math.round(ox/this.cw-w/2),r0=Math.round(oy/this.chh-h/2);
    for(let r=0;r<h;r++)for(let c=0;c<w;c++){const q=ren[r][c];if(q===" ")continue;
      for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=c0+c+a,y=r0+r+b;if(x>=0&&x<this.cols&&y>=0&&y<this.rows&&this.dep[y*this.cols+x]>-1.5)this.put(x,y,dp+.2,160,go[0]*.42,go[1]*.42,go[2]*.42,id)}}
    for(let r=0;r<h;r++)for(let c=0;c<w;c++){const q=ren[r][c];if(q===" ")continue;const k=q==="c"?ck:hex(SABIT[q]);
      this.put(c0+c,r0+r,dp+.21,art[r].charCodeAt(c)|128,k[0]*par+glow,k[1]*par+glow,k[2]*par+glow,id)}}
  ciz(t,dt){this.boyut();this.t=t;const X=this.cols,Y=this.rows,M=X*Y,B=this.buf,T=this.tema;
    B.set(this.bg);this.dep.fill(-9);this.kim.fill(-1);
    // görünüm
    const e=1-Math.exp(-dt*5);this.zoom+=(this.zoomH-this.zoom)*e;this.kay+=(this.kayH-this.kay)*e;
    if(this.odak!=null){const q=this.yuvalar[this.odak],hd=(this.odak<YUVA?q[0]:q[0]+t*.05)-Math.PI/2;let d=(hd-this.aci)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;this.aci+=d*e}
    else if(!this.surukle)this.aci+=this.hiz*dt;
    if(this.ivme&&!this.surukle){this.aci+=this.ivme*dt;this.ivme*=Math.exp(-dt*2.5)}
    this._c=Math.cos(this.aci);this._s=Math.sin(this.aci);this._S=this.S0*this.zoom;this._cx=this.CX;
    const oy=this.odakY??.95;this._by=this.BY+(this.zoom-1)*this.S0*oy;
    const isik=t<Z.isik?0:Math.min(1,(t-Z.isik)/1.2),kar=t>Z.karar&&t<Z.isik+.4?1-.62*Math.min(1,(t-Z.karar)/.5)*(t>Z.isik?1-(t-Z.isik)/.4:1):1;
    // pırıltı, zemin ışığı
    if(isik)for(let i=0;i<M;i++){const h=this.havuz[i];if(h>.02){const j=i*4,k=h*isik*(.8+.2*Math.sin(t*2+i));B[j]+=(255-B[j])*k*.62;B[j+1]+=(196-B[j+1]*.8)*k*.45;B[j+2]*=1-k*.35}}
    for(const p of this.pir){const b=Math.max(0,Math.sin(t*p[2]+p[1])),j=p[0]*4;if(b>.25){B[j]=210*b;B[j+1]=225*b;B[j+2]=255*b;B[j+3]=p[3]}}
    this.cisimCiz(t);this.gecmisCiz(t);
    for(const p of this.toz){const c=Math.floor(((p[0]+Math.sin(t*.3+p[3])*.01+1)%1)*X),r=Math.floor(((p[1]+t*p[2])%1)*Y);this.put(c,r,-5,p[2]>.013?42:46,170,185,225)}
    // noktalar
    const P=this.P,N=this.N,C=this._c,Sn=this._s,S=this._S,cx=this._cx,by=this._by,cw=this.cw,ch=this.chh,dep=this.dep,kim=this.kim;
    for(let i=0,q=0;i<N;i++,q+=9){const yas=t-P[q+6];if(yas<0)continue;const x=P[q],y=P[q+1],z=P[q+2],rz=-x*Sn+z*C;const kd=P[q+7];
      if(rz<-.12&&kd<2&&y<1.7)continue;
      const rx=x*C+z*Sn,dp=rz*.985+y*.17,k=S/(1-dp*.1);let yy=y;if(kd===2&&yas<.7){const v=1-yas/.7;yy+=v*v*1.4}
      const c=(cx+rx*k)/cw|0,r=(by-(yy*.985-rz*.17)*k)/ch|0;if(c<0||r<0||c>=X||r>=Y)continue;const id=r*X+c;if(dp<dep[id])continue;dep[id]=dp;kim[id]=-1;
      let b=P[q+8]*((kd===0||kd===4)?.42+.58*Math.max(0,Math.min(1,.5+rz*1.15)):kd===1?.55+.45*Math.max(0,rz*2):.75+.25*Math.min(1,.5+rz));
      b*=kar;const ta=yas<1?Math.exp(-yas*3.2)*170:0,ks=KS[kd],h=hash(id,kd+3);
      if(kd===0&&isik)b*=1+.12*isik;
      const ci=Math.max(0,Math.min(ks.length-1,(b*.72+h*.42)*ks.length|0)),j=id*4;b=b*(.82+.3*h);
      let R=P[q+3]*b+ta,G=P[q+4]*b+ta,Bb=P[q+5]*b+ta;B[j]=R>255?255:R;B[j+1]=G>255?255:G;B[j+2]=Bb>255?255:Bb;B[j+3]=ks[ci]}
    const o=[0,0,0,0];
    // astronotun el sallayan kolu
    if(this.kol&&t>this.kol[3]){const[ax,az,a]=this.kol,w=.5+Math.sin(t*4)*.38,ux=Math.cos(a),uz=Math.sin(a);for(let i=0;i<=12;i++){const s=i/12,lx=.06+s*.11*Math.sin(w),y=.25+s*.13*Math.cos(w);this.proj(ax-uz*lx,y,az+ux*lx,o);this.put(o[0]/cw|0,o[1]/ch|0,o[3]+.02,i>9?64:35,238*kar,243*kar,255*kar)}}
    // ampuller
    if(isik){const LR=[[255,226,150],[255,190,110],[255,245,215],[255,84,84],[255,226,150],[96,170,255],[255,206,90],[120,255,150]];for(let i=0;i<this.uc.length;i++){const u=this.uc[i];if(t<Z.isik+(1-u[1]/H)*1.1)continue;this.proj(u[0]*1.03,u[1],u[2]*1.03,o);if(o[2]<-.06)continue;
      const b=.55+.45*Math.sin(t*(1.5+u[3]*2)+u[3]*40),k=LR[i&7];this.put(o[0]/cw|0,o[1]/ch|0,o[3]+.04,b>.75?42:b>.4?43:111,k[0]*(.5+b*.6),k[1]*(.5+b*.6),k[2]*(.5+b*.6))}}
    if(t>Z.karar+.6){this.proj(0,H+.085,0,o);const pw=.55+.2*Math.sin(t*2.2)+isik*.35;for(const[dx,dy,c,L]of[[1,0,45,9],[-1,0,45,9],[0,-1,124,5],[1,-.58,47,5],[-1,-.58,92,5],[1,.58,92,4],[-1,.58,47,4]])for(let i=0;i<L;i++){const f=pw*(1-i/L);if(f<.12)continue;const q=this.S0*.2+i*cw*1.3;this.put((o[0]+dx*q)/cw|0,(o[1]+dy*q)/ch|0,-3.5,c,255*f,214*f,120*f)}}
    // yörünge ve uydu
    if(t>Z.tel){const m=170;for(let i=0;i<m;i++){const a=i/m*6.283;this.proj(Math.cos(a)*.98,1.02+.34*Math.sin(a+.6),Math.sin(a)*.98,o);const g=Math.min(1,(t-Z.tel)/2);if(i/m<g&&i%2)this.put(o[0]/cw|0,o[1]/ch|0,o[2]>0?o[3]-.02:-3,46,92,116,170)}
      const a=t*.42;this.proj(Math.cos(a)*.98,1.02+.34*Math.sin(a+.6),Math.sin(a)*.98,o);const s="=[o]=",c0=(o[0]/cw|0)-2,r=o[1]/ch|0;for(let i=0;i<5;i++)this.put(c0+i,r,o[2]>0?o[3]+.02:-2.9,s.charCodeAt(i),i%4?235:90,i%4?215:150,i%4?150:255)}
    // süsler
    const n=this.susler.length;this.cokluk=n;const yakin=this.zoom>1.5;
    for(let i=0;i<n;i++){const s=this.susler[i];const bas=s.dog??(Z.sus+i/Math.max(6,n)*(Z.karar-Z.sus-.8));const yas=t-bas;if(yas<0)continue;
      const k=this.yuvaKonum(s.y,t);let dy=0;if(yas<.9){const v=yas/.9;dy=(1-v)*(1-v)*1.5*Math.abs(Math.cos(v*4.7))}
      this.proj(k[0],k[1]+dy,k[2],o);if(o[2]<-.02&&s.y<YUVA)continue;const sec=this.secili===s.y;
      const par=Math.min(1,.5+.62*Math.max(0,o[2]*1.7))*(kar*.75+.25);
      this.sprite(s,o[0],o[1],o[2]<0?-2.8:o[3]+(sec?1:0),sec?1.1:par,!sec&&!yakin&&(n>70||s.y>=YUVA),i,yas<1.2?Math.exp(-yas*3)*110:sec?20*Math.sin(t*5)+15:0)}
    if(this.hayalet){const h=this.hayalet,k=this.yuvaKonum(h.y,t);this.proj(k[0],k[1],k[2],o);this.sprite(h,o[0],o[1],o[3]+2,1,false,-1,24+24*Math.sin(t*5))}
    if(t<Z.vur+1.6)this.kapsul(t);
    this.havai(t,dt);
    const gl=this.gl;gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    for(const u of[0,1]){gl.activeTexture(gl.TEXTURE0+u);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,X,Y,0,gl.RGBA,gl.UNSIGNED_BYTE,B)}
    gl.uniform1f(this.U("isi"),isik);gl.uniform1f(this.U("kay"),this.kay*this.d);gl.drawArrays(gl.TRIANGLES,0,3)}
  cisimCiz(t){const tip=this.tema.cisim,B=this.buf;for(const[i,h,la,lo,li,d]of this.cisim){let c,ch;
      if(h){c=[226*li,196*li,140*li];ch=d>1.8?61:45}
      else if(tip==="dunya"){let l=(lo+t*.03+.6)/6.2832;l-=Math.floor(l);const r=Math.min(29,Math.max(0,((la/Math.PI+.5)*30)|0)),k=LAND[r][Math.min(71,l*72|0)]==="1",bu=noise(l*26,la*6+20)>.63,ku=Math.abs(la)>1.25;
        c=bu||ku?[235,242,255]:k?[92,200,96]:[52,120,255];const b=.12+li*.95;c=c.map(v=>v*b);ch=bu?"%":k?(li>.5?"#":"+"):(li>.6?"=":li>.25?"-":".");ch=ch.charCodeAt(0)}
      else if(tip==="jupiter"){const s=Math.sin(la*9)+.4*noise(lo*4+t*.05,la*14),l=Math.hypot((lo-.35)*1.4,(la-.42)*3.4)<.42;c=l?[222,92,62]:s>.2?[240,214,178]:[188,128,88];c=c.map(v=>v*(.1+li));ch=(s>.2?61:35)}
      else if(tip==="saturn"){const s=Math.sin(la*8);c=(s>0?[242,214,150]:[212,172,104]).map(v=>v*(.12+li));ch=s>0?61:37}
      else{const q=noise(lo*5,la*5);c=[190,170,158].map(v=>v*(.12+li)*(.6+q*.6));ch=q>.5?35:37}
      B.set([Math.min(255,c[0]),Math.min(255,c[1]),Math.min(255,c[2]),ch],i*4)}}
  gecmisCiz(t){this.kucuk=[];const L=this.gecmis,yer=this.w<this.h?[.055,.945,.135,.865]:[.22,.78,.1,.9,.3,.7];L.slice(-yer.length).reverse().forEach((g,n)=>{const x=yer[n],yy=this.hz+this.eg*(x-.5)**2;const A=["  *  ","  A  "," /o\\ "," /oo\\"," /ooo\\".slice(0,5),"  H  "];
      A[3]="/o*o\\";A[4]="/ooo\\";const c0=Math.round(x*this.cols)-2,r0=Math.round(yy*this.rows)-5;let s=0;const y=String(g.yil);
      A.forEach((l,r)=>[...l].forEach((ch,c)=>{if(ch===" ")return;let k=[62,170,92];if(r===0)k=[255,214,110];else if(ch==="o"||(ch==="*"&&r)){const u=g.susler[s++%Math.max(1,g.susler.length)];k=u?hex((RENKLER[u.c]||RENKLER[0])[0]):[88,150,100];const b=.7+.3*Math.sin(t*2+s);k=k.map(v=>v*b)}else if(r===5)k=[120,84,56];this.put(c0+c,r0+r,-6,ch.charCodeAt(0),k[0],k[1],k[2])}));
      [...y].forEach((ch,c)=>this.put(c0+c+(c>1?0:0),r0+7,-6,ch.charCodeAt(0),255,224,160));
      this.kucuk.push([(c0+2)*this.cw,(r0+3)*this.chh,g.yil])})}
  kapsul(t){const o=[0,0,0,0],pr=(x,y,ch,k)=>this.put(x/this.cw|0,y/this.chh|0,5,ch,k[0],k[1],k[2]),v=Z.vur,gx=this.CX,gy=this._by;
    if(t<v){const e=q=>{const s=Math.max(0,q/v),k=s*s*.55+s*.45;return[gx+(1-k)*this.w*.62,gy-(1-k)*this.h*.86-Math.sin(k*3.14)*this.h*.05]};
      for(let i=70;i>0;i--){const p=e(t-i*.009),f=1-i/70;if(t-i*.009<0)continue;const j=(1-f)*7;for(let m=0;m<2;m++)pr(p[0]+(hash(i,t*40|0)-.5)*j*2,p[1]+(hash(t*40|0,i+m)-.5)*j*2,f>.7?64:f>.35?42:46,[255*f+40,190*f+30,110*f+50])}
      const p=e(t);["/@\\","[#]"].forEach((s,r)=>[...s].forEach((ch,c)=>pr(p[0]+(c-1)*this.cw,p[1]+(r-1)*this.chh,ch.charCodeAt(0),[255,250,235])))}
    else{const a=t-v;for(let i=0;i<220;i++){const h=hash(i,11)*6.283,s=.35+hash(i,5)*.9,x=gx+Math.cos(h)*s*this.S0*.95*(1-Math.exp(-a*2.6)),y=gy+Math.sin(h)*s*this.S0*.16*(1-Math.exp(-a*2.6))-Math.sin(Math.min(1,a/1.4)*3.14)*hash(i,9)*this.S0*.42;const b=Math.max(0,1-a/1.6);if(b>.05)pr(x,y,b>.6?35:b>.3?43:46,[235*b,238*b,255*b])}}}
  havaiAt(x,y){this.patlama.push({x:x??(.15+Math.random()*.7),y:y??(.08+Math.random()*.26),t:0,c:hex(RENKLER[Math.random()*8|0][0]),s:Math.random()*999|0})}
  havai(t,dt){this.patlama=this.patlama.filter(p=>(p.t+=dt)<2);for(const p of this.patlama)for(let i=0;i<90;i++){const a=hash(i,p.s)*6.283,z=hash(p.s,i),v=Math.sqrt(z)*(1-Math.exp(-p.t*2.4))*this.h*.13,b=Math.max(0,1-p.t/2);
      this.put((p.x*this.w+Math.cos(a)*v)/this.cw|0,(p.y*this.h+Math.sin(a)*v+p.t*p.t*this.h*.02)/this.chh|0,-4,b>.7?42:b>.35?43:46,p.c[0]*b+60*b,p.c[1]*b+60*b,p.c[2]*b+60*b)}}
  bos(){const d=new Set(this.susler.map(s=>s.y));return i=>!d.has(i)}
  onYuva(){const b=this.bos(),o=[0,0,0,0];let en=-1,sk=-9;for(let i=0;i<this.yuvalar.length;i++){if(!b(i))continue;const k=this.yuvaKonum(i,this.t);this.proj(...k,o);const s=o[2]*2-Math.abs(k[1]-.75)+(i>=YUVA?-6:0)+hash(i,this.susler.length)*.3;if(s>sk){sk=s;en=i}}return en}
  yakinYuva(x,y){const b=this.bos(),o=[0,0,0,0];let en=-1,sk=70*this.zoom;for(let i=0;i<this.yuvalar.length;i++){if(!b(i))continue;if(i>=YUVA)continue;this.proj(...this.yuvaKonum(i,this.t),o);if(o[2]<.02)continue;const d=Math.hypot(o[0]-x,o[1]-y);if(d<sk){sk=d;en=i}}return en}
  bul(x,y){const c=x/this.cw|0,r=y/this.chh|0;for(let d=0;d<=3;d++)for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){const a=c+i,b=r+j;if(a<0||b<0||a>=this.cols||b>=this.rows)continue;const k=this.kim[b*this.cols+a];if(k>=0)return this.susler[k]}return null}
  yilBul(x,y){for(const k of this.kucuk||[])if(Math.abs(k[0]-x)<26&&Math.abs(k[1]-y)<38)return k[2];return null}
}
