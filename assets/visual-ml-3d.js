
function init3D(){
 const canvas=document.getElementById("threeCanvas"), ctx=canvas.getContext("2d"), panel=document.getElementById("threePanel");
 let data=null,yaw=-.85,pitch=.48,zoom=1,drag=null;
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), fmt=v=>Number(v.toPrecision(3)).toString();
 function draw(){
  if(!ctx||!data||panel.hidden)return;
  const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);
  const pts=data.points||[],surf=data.kind==="surface",xx=(surf?data.x:[]).concat(pts.map(p=>p.x)),yy=(surf?data.y:[]).concat(pts.map(p=>p.y)),zz=(surf?data.z.flat():[]).concat(pts.flatMap(p=>p.pred===undefined?[p.z]:[p.z,p.pred]));if(data.plane!==null&&data.plane!==undefined)zz.push(data.plane);
  function range(a){let lo=Math.min(...a),hi=Math.max(...a);if(lo===hi){let d=Math.max(1,Math.abs(lo)*.1);lo-=d;hi+=d}return[lo,hi]}
  let bounds=[range(xx),range(yy),range(zz)],scale=125*zoom, cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  function project(x,y,z){let a=2*(x-bounds[0][0])/(bounds[0][1]-bounds[0][0])-1,b=2*(y-bounds[1][0])/(bounds[1][1]-bounds[1][0])-1,c=2*(z-bounds[2][0])/(bounds[2][1]-bounds[2][0])-1;let u=cy*a-sy*b,v=sy*a+cy*b;return[W*.5+scale*u,H*.51+scale*(sp*v-cp*c),cp*v+sp*c]}
  const line=(a,b,color="#cbd5e1",width=1,dash=[])=>{ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])};
  const text=(s,p,color="#42536a",size=12)=>{ctx.font=size+"px system-ui";ctx.fillStyle=color;ctx.textAlign="center";ctx.fillText(s,p[0],p[1])};
  const [xr,yr,zr]=bounds,[xl,xh]=xr,[yl,yh]=yr,[zl,zh]=zr;
  for(let i=0;i<=5;i++){let t=i/5,x=xl+(xh-xl)*t,y=yl+(yh-yl)*t,z=zl+(zh-zl)*t;
   line(project(x,yl,zl),project(x,yh,zl),"#e1e7ef");line(project(xl,y,zl),project(xh,y,zl),"#e1e7ef");line(project(xl,yl,z),project(xl,yh,z),"#e1e7ef");line(project(xl,yl,z),project(xh,yl,z),"#e1e7ef");
   text(fmt(x),project(x,yl,zl).map((v,j)=>j===1?v+14:v));text(fmt(y),project(xh,y,zl).map((v,j)=>j===0?v+17:v+8));text(fmt(z),project(xl,yl,z).map((v,j)=>j===0?v-23:v));
  }
  line(project(xl,yl,zl),project(xh,yl,zl),"#64748b",1.5);line(project(xh,yl,zl),project(xh,yh,zl),"#64748b",1.5);line(project(xl,yl,zl),project(xl,yl,zh),"#64748b",1.5);
  text(data.xlabel,project((xl+xh)/2,yl,zl).map((v,j)=>j===1?v+33:v),"#15233a",14);text(data.ylabel,project(xh,(yl+yh)/2,zl).map((v,j)=>j===0?v+38:v+20),"#15233a",14);text(data.zlabel,project(xl,yl,zh).map((v,j)=>j===1?v-18:v),"#15233a",14);
  let faces=[];
  function face(corners,fill,stroke){let p=corners.map(v=>project(...v));faces.push({p,fill,stroke,depth:p.reduce((s,r)=>s+r[2],0)/p.length})}
  if(surf){let [mn,mx]=zr;for(let j=0;j<data.y.length-1;j++)for(let i=0;i<data.x.length-1;i++){let x=data.x,y=data.y,z=data.z,vertices=[[x[i],y[j],z[j][i]],[x[i+1],y[j],z[j][i+1]],[x[i+1],y[j+1],z[j+1][i+1]],[x[i],y[j+1],z[j+1][i]]],v=vertices.reduce((s,r)=>s+r[2],0)/4,t=clamp((v-mn)/(mx-mn),0,1),h=225-215*t;face(vertices,"hsla("+h+",70%,55%,.78)","hsla("+h+",50%,35%,.22)")}}
  if(data.plane!==null&&data.plane!==undefined)face([[xl,yl,data.plane],[xh,yl,data.plane],[xh,yh,data.plane],[xl,yh,data.plane]],"rgba(148,163,184,.23)","rgba(71,85,105,.65)");
  faces.sort((a,b)=>a.depth-b.depth).forEach(f=>{ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();ctx.strokeStyle=f.stroke;ctx.lineWidth=.6;ctx.stroke()});
  if(surf&&data.plane!==null&&data.plane!==undefined){let level=data.plane;for(let j=0;j<data.y.length-1;j++)for(let i=0;i<data.x.length-1;i++){let x=data.x,y=data.y,z=data.z,v=[[x[i],y[j],z[j][i]],[x[i+1],y[j],z[j][i+1]],[x[i+1],y[j+1],z[j+1][i+1]],[x[i],y[j+1],z[j+1][i]]],hits=[];for(let k=0;k<4;k++){let a=v[k],b=v[(k+1)%4];if((a[2]<level)!==(b[2]<level)){let t=(level-a[2])/(b[2]-a[2]);hits.push(project(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),level))}}for(let k=1;k<hits.length;k+=2)line(hits[k-1],hits[k],"#111827",2)}}
  pts.forEach(p=>{let q=project(p.x,p.y,p.z);if(p.pred!==undefined)line(q,project(p.x,p.y,p.pred),"#d97706",2,[4,3]);ctx.beginPath();ctx.arc(q[0],q[1],p.support?7:5,0,Math.PI*2);ctx.fillStyle=["#2563eb","#dc2626","#15803d","#9333ea"][p.c||0];ctx.fill();ctx.strokeStyle=p.support?"#111827":"#fff";ctx.lineWidth=p.support?2.5:1.4;ctx.stroke();if(p.label)text(p.label,[q[0]+13,q[1]-9],"#1e293b",10)});
 }
 canvas.addEventListener("pointerdown",e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener("pointermove",e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.009;pitch=clamp(pitch+(e.clientY-drag[1])*.008,-1.25,1.25);drag=[e.clientX,e.clientY];draw()});
 for(let event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,()=>drag=null);
 canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.55,2.2);draw()},{passive:false});
 document.getElementById("threeReset").onclick=()=>{yaw=-.85;pitch=.48;zoom=1;draw()};
 document.getElementById("threeLeft").onclick=()=>{yaw-=.25;draw()};document.getElementById("threeRight").onclick=()=>{yaw+=.25;draw()};
 document.getElementById("threeUp").onclick=()=>{pitch=clamp(pitch+.18,-1.25,1.25);draw()};document.getElementById("threeDown").onclick=()=>{pitch=clamp(pitch-.18,-1.25,1.25);draw()};
 document.getElementById("threeZoomIn").onclick=()=>{zoom=clamp(zoom*1.15,.55,2.2);draw()};document.getElementById("threeZoomOut").onclick=()=>{zoom=clamp(zoom/1.15,.55,2.2);draw()};
 return function(v){data=v;panel.hidden=!v;if(!v)return;document.getElementById("threeTitle").textContent=v.title;document.getElementById("threeNote").textContent=v.note;draw()};
}
