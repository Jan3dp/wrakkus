// Die stukkende bord as ’n prent: ons eie tekening, en hoe dit breek. Sonder enige skerm.
export const rng=(s)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const f=(n)=>n.toFixed(1),TAU=Math.PI*2;

// Die bord: ons eie tekening, middelpunt 260,260 en straal 250
export const C=260,R=250;
const D="#1f3f8f",M="#4f74b8",L="#a9bfdf",W="#eef3f1";
const blaar=(x,y,l,h,w,k=D)=>{const c=Math.cos(h),s=Math.sin(h),p=(a,b)=>`${f(x+a*c-b*s)} ${f(y+a*s+b*c)}`;return `<path fill="${k}" d="M${p(0,0)}Q${p(l*.4,-w)} ${p(l,0)}Q${p(l*.45,w)} ${p(0,0)}Z"/>`};
const lyn=(d,w=3,k=D)=>`<path d="${d}" fill="none" stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ring=(r,w,k=D)=>`<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="${k}" stroke-width="${w}"/>`;
const pool=(r,h)=>[C+r*Math.cos(h),C+r*Math.sin(h)];
function blom(x,y,s,h){let o="";for(let i=0;i<7;i++)o+=blaar(x,y,s,h+i*TAU/7,s*.62,i%2?M:L);for(let i=0;i<7;i++)o+=blaar(x,y,s*.62,h+.4+i*TAU/7,s*.3,D);return o+`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s*.2)}" fill="${W}" stroke="${D}" stroke-width="2"/>`}
export function bordTeken(){
  let o=`<circle cx="${C}" cy="${C}" r="${R}" fill="${W}"/>`;
  // die rand: agt velde met blomme en golwe om die beurt
  for(let i=0;i<8;i++){const h=i*TAU/8-Math.PI/2+.2,[x,y]=pool(212,h);
    if(i%2){o+=blom(x,y,25,h);for(const s of [-1,1]){const [a,b]=pool(205,h+s*.17);o+=blaar(a,b,27,h+s*1.2,8,D)+blaar(a,b,22,h+s*2.1,7,M)+blaar(a,b,20,h+s*.5,6,M)}}
    else for(let r=0;r<3;r++)for(let k=-2+r%2*.5;k<=2;k++){const q=190+r*20,a=h+k*.118,[x1,y1]=pool(q,a-.055),[x2,y2]=pool(q,a+.055);o+=lyn(`M${f(x1)} ${f(y1)}A13 13 0 0 1 ${f(x2)} ${f(y2)}`,3,r==1?M:D)+lyn(`M${f((x1*3+x2)/4)} ${f((y1*3+y2)/4)}A6 6 0 0 1 ${f((x1+x2*3)/4)} ${f((y1+y2*3)/4)}`,2,M)}
    const g=h+TAU/16;for(const s of [-.035,.035]){const [a,b]=pool(184,g+s),[c,d]=pool(242,g+s);o+=lyn(`M${f(a)} ${f(b)}L${f(c)} ${f(d)}`,2.5)}
    for(const r of [196,213,230]){const [a,b]=pool(r,g);o+=`<circle cx="${f(a)}" cy="${f(b)}" r="4" fill="${D}"/>`}}
  o+=ring(245,5)+ring(182,3)+ring(177,1.5,M)+ring(150,1.5,M)+ring(145,4);
  // die band met ruitjies
  for(let i=0;i<44;i++){const h=i*TAU/44,[a,b]=pool(151,h),[c,d]=pool(176,h+TAU/44),[e,g]=pool(176,h-TAU/44),[p,q]=pool(163.5,h);o+=lyn(`M${f(a)} ${f(b)}L${f(c)} ${f(d)}M${f(a)} ${f(b)}L${f(e)} ${f(g)}`,1.8,M);if(i%2)o+=`<circle cx="${f(p)}" cy="${f(q)}" r="2.2" fill="${D}"/>`}
  // die middel: ’n kraanvoël by die water, met maan en bamboes
  o+=`<circle cx="205" cy="180" r="27" fill="${L}"/><circle cx="205" cy="180" r="27" fill="none" stroke="${M}" stroke-width="2"/>`;
  o+=lyn("M150 208q16 -9 30 0t30 -2t28 3",2.5,M)+lyn("M163 219q14 -7 26 0t26 -1",2,L);
  // bamboes
  o+=lyn("M352 340Q350 290 342 240T326 152",6,M)+lyn("M368 330Q372 285 364 232T360 188",4.5,D);
  for(const [x,y] of [[350,298],[344,250],[335,196]])o+=lyn(`M${x-5} ${y}h10`,3,D);
  for(const [x,y,h] of [[335,196,2.6],[335,196,.5],[344,250,2.7],[326,152,2.3],[326,152,.7],[326,152,1.4],[364,232,.4],[360,188,-.9],[360,188,.5],[360,188,2.4],[350,298,2.9]])o+=blaar(x,y,36,h,7,D)+blaar(x,y,28,h+.45,6,M);
  // rots en water
  o+=`<path d="M160 344q12 -34 40 -30q14 -22 38 -8q26 -6 34 18q20 4 24 24Z" fill="${M}"/><path d="M176 344q10 -20 28 -18q12 -14 26 -4M232 344q4 -18 22 -16" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/>`;
  for(const [y,a,b] of [[352,148,372],[364,162,358],[376,182,338],[388,214,306]]){let d=`M${a} ${y}`;for(let x=a;x<b-10;x+=22)d+=`q5.5 -7 11 0t11 0`;o+=lyn(d,y%8?2.5:3,y%3?M:D)}
  // die kraanvoël
  o+=lyn("M248 262L243 316M264 264L268 288L262 318",4)+lyn("M243 316l-11 4M243 316l9 5M262 318l-10 4M262 318l10 4",3);
  o+=blaar(222,246,58,2.75,11,D)+blaar(224,252,54,2.5,10,D)+blaar(228,256,46,2.25,9,D);
  o+=`<path d="M212 246q18 -34 56 -30q24 4 26 22q-6 26 -40 30q-28 0 -42 -22Z" fill="${W}" stroke="${D}" stroke-width="3.5"/>`;
  o+=lyn("M228 246q16 10 34 2M226 238q20 8 42 -2M236 230q18 4 36 -6",2.5,M);
  o+=lyn("M286 232C306 220 300 204 290 194C278 182 282 166 296 164",11,D)+lyn("M287 230C303 219 297 205 287 195",4.5,W);
  o+=`<circle cx="297" cy="165" r="9" fill="${D}"/><circle cx="299" cy="163" r="2" fill="${W}"/><path d="M304 161L334 171L303 170Z" fill="${D}"/><path d="M290 158q6 -7 13 -1l-3 3Z" fill="${M}"/>`;
  return o;
}

// Breek die bord: Voronoi-selle, met rowwe rande wat presies pas
export function breek(n,saad){
  const r=rng(saad),pt=[];let g=0;
  while(pt.length<n){const h=r()*TAU,q=Math.sqrt(r())*R*.92,p=[C+q*Math.cos(h),C+q*Math.sin(h)];const min=R*1.5/Math.sqrt(n)*Math.max(.3,1-g++/900);if(pt.every(k=>Math.hypot(k[0]-p[0],k[1]-p[1])>min))pt.push(p)}
  const sirkel=[...Array(120)].map((_,i)=>{const [x,y]=pool(R,i*TAU/120);return [x,y,1]});
  return pt.map((p)=>{let v=sirkel;
    for(const q of pt){if(q===p)continue;const nx=q[0]-p[0],ny=q[1]-p[1],c=(q[0]**2+q[1]**2-p[0]**2-p[1]**2)/2,s=(a)=>a[0]*nx+a[1]*ny-c,u=[];
      for(let i=0;i<v.length;i++){const a=v[i],b=v[(i+1)%v.length],sa=s(a),sb=s(b);if(sa<=0)u.push(a);if((sa<0&&sb>0)||(sa>0&&sb<0)){const t=sa/(sa-sb),z=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
        // a[2]=1: die sy wat by a begin, is die bord se eie rand
        z[2]=sa<0?0:a[2];u.push(z)}}v=u}
    let d="",uit=[];v.forEach((a,i)=>{const b=v[(i+1)%v.length];uit.push([a[0],a[1]]);if(!a[2])for(const k of ruw(a,b))uit.push(k)});
    let A=0,X=0,Y=0;uit.forEach((a,i)=>{const b=uit[(i+1)%uit.length],k=a[0]*b[1]-b[0]*a[1];A+=k;X+=(a[0]+b[0])*k;Y+=(a[1]+b[1])*k});
    const cx=X/3/A,cy=Y/3/A;d="M"+uit.map(a=>f(a[0])+" "+f(a[1])).join("L")+"Z";
    const s=Math.max(...uit.map(a=>Math.hypot(a[0]-cx,a[1]-cy)));return {d,cx,cy,s,A:Math.abs(A/2)}})}
function ruw(a,b){const om=a[0]>b[0]||(a[0]===b[0]&&a[1]>b[1]);if(om)[a,b]=[b,a];const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(l/16);if(n<2)return [];
  const r=rng(Math.round(a[0])*7919+Math.round(a[1])*104729+Math.round(b[0])*31+Math.round(b[1])),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,bo=(r()-.5)*l*.12,o=[];
  for(let i=1;i<n;i++){const t=i/n,k=Math.sin(t*Math.PI)*bo+(r()-.5)*5;o.push([a[0]+(b[0]-a[0])*t+nx*k,a[1]+(b[1]-a[1])*t+ny*k])}return om?o.reverse():o}
