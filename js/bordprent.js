// Hoe die bord breek, sonder enige skerm. Die bord self is beelde/porselein.webp, met middelpunt 260,260 en straal 250.
export const rng=(s)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const f=(n)=>n.toFixed(1),TAU=Math.PI*2;

export const C=260,R=250;
const pool=(r,h)=>[C+r*Math.cos(h),C+r*Math.sin(h)];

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
