const menu=document.querySelector('nav'),button=document.querySelector('button')
function toggle(open){
 menu.classList.toggle('open',open)
 button.setAttribute('aria-expanded',open)
}
button.onclick=()=>toggle(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(e.target!==button)toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const links=[...menu.children]
function highlight(){
 const current=innerHeight+scrollY>=document.body.scrollHeight-2 ? links.at(-1)
 : links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.38).at(-1)
 links.forEach(a=>a.classList.toggle('active',a===current))
}
addEventListener('scroll',highlight,{passive:true})
highlight()

const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math,rad=PI/180
// Simplified coastlines in longitude and latitude
const land=new Path2D()
for(const coast of [
 [-17,15,-16,29,-6,36,11,37,12,32,31,31,43,12,52,12,42,-3,40,-17,33,-26,28,-34,18,-35,11,-17,13,-5,8,4,-7,4],
 [-9,36,-10,44,0,44,-5,49,9,55,13,54,22,60,28,65,14,58,5,59,14,67,27,71,44,66,65,70,76,67,95,77,133,72,170,66,170,53,140,50,123,39,121,23,107,17,105,6,98,16,90,22,80,8,74,14,68,24,58,25,49,30,57,22,44,13,35,29,34,36,25,36,28,42,19,40,12,45,18,38,13,38,8,44,1,41],
 [-6,50,-5,59,0,57,2,51],[-11,51,-10,55,-6,55,-6,52],[-24,64,-21,67,-13,66,-14,63],
 [-74,78,-41,84,-16,78,-21,70,-44,59,-53,68],[-138,70,-83,75,-58,55,-53,48,-73,40,-81,26,-95,18,-80,9,-85,8,-110,22,-125,49],
 [-80,9,-64,12,-50,2,-35,-6,-45,-24,-56,-37,-68,-55,-75,-48,-71,-20,-81,-6],[44,-25,44,-17,50,-12,48,-23]
]){
 land.moveTo(coast[0],coast[1])
 for(let i=2;i<coast.length;i+=2)land.lineTo(coast[i],coast[i+1])
 land.closePath()
}
const dots=[]
for(let lat=-85;lat<86;lat+=1.12){
 for(let lon=-115;lon<150;lon+=1.12/cos(lat*rad)){
 const isLand=ctx.isPointInPath(land,lon+Math.random()*1.8,lat+Math.random()*1.8)
 if(isLand||Math.random()<.18)dots.push([lon,lat,isLand,Math.random()])
 }
}
const stars=Array.from({length:530},()=>[Math.random(),Math.random(),Math.random()])
const cities=[[35,34],[-1,52],[2,48],[37,56],[55,25],[73,19],[31,30],[3,7],[28,-26],[-46,-23],[-74,41],[13,52],[104,30],[-6,33],[18,60],[45,1]]
const routes=[[0,1],[0,3],[0,4],[0,7],[0,12],[1,10],[1,7],[1,3],[2,9],[2,6],[3,5],[3,12],[4,8],[4,5],[5,15],[6,8],[7,9],[7,8],[11,14],[13,10],[13,11],[15,7]]
let w,h,r,x,y,last=-100
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 const mobile=w<=760,d=Math.min(devicePixelRatio,2)
 r=mobile?w*.36:Math.min(w*.188,h*.355)
 x=w*(mobile?.5:.749);y=mobile?h-w*.46:h*.47
 canvas.width=w*d;canvas.height=h*d
 ctx.setTransform(d,0,0,d,x*d,y*d)
 draw(0)
}
function circle(a,b,size,color){
 ctx.beginPath();ctx.arc(a,b,size,0,2*PI);ctx.fillStyle=color;ctx.fill()
}
function draw(t){
 ctx.clearRect(-x,-y,w,h)
 for(const [a,b,s] of stars){
 ctx.globalAlpha=s*s*(.52+.32*sin(t+b*55))*(w>760&&a<.42?.3:1)
 circle(a*w-x,b*h-y,s*1.25,'#68bcff')
 }
 ctx.globalAlpha=1
 const center=19+sin(t*.16)*10
 function project(lon,lat){
 const a=(lon-center)*rad,b=lat*rad,z=cos(b)*cos(a)
 return [r*cos(b)*sin(a),r*(z*.46-sin(b)*.888),z*.888+sin(b)*.46]
 }
 const glow=ctx.createRadialGradient(0,0,0,0,0,r*1.34)
 ;['#061837','#07204b','#09347a','#1476ef','#168aff44','#006aff00'].forEach((c,i)=>glow.addColorStop([0,.52,.69,.745,.76,1][i],c))
 circle(0,0,r*1.34,glow)
 ctx.strokeStyle='#449aff38'
 for(let i=0;i<3;i++){
 ctx.beginPath();ctx.ellipse(0,0,r*1.26,r*(.62+i*.13),-.46+i*1.02,0,2*PI);ctx.stroke()
 }
 for(const [lon,lat,solid,s] of dots){
 const [a,b,z]=project(lon,lat)
 if(z<0)continue
 ctx.globalAlpha=solid?.38+s*.62:.21
 circle(a,b,Math.max(.52,r*.0044)*(solid?1:.6),s>.68?'#88dbff':'#329cff')
 }
 ctx.globalAlpha=1
 const nodes=cities.map(c=>project(...c))
 routes.forEach(([i,j],k)=>{
 const [a,b]=nodes[i],[u,v]=nodes[j],length=Math.hypot(u-a,v-b)
 const m=(a+u)*.63,n=(b+v)*.63-length*.26
 ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(m,n,u,v)
 ctx.strokeStyle='#61bfffaa';ctx.lineWidth=.95;ctx.stroke()
 const p=(t*.19+k*.37)%1,q=1-p
 circle(q*q*a+2*q*p*m+p*p*u,q*q*b+2*q*p*n+p*p*v,1.65,'white')
 })
 nodes.forEach(([a,b],i)=>{
 ctx.shadowBlur=14;ctx.shadowColor='#008aff'
 circle(a,b,i?8:14,'#008cff55');circle(a,b,i?4:7,'#29aeff');circle(a,b,i?2.5:4,'white')
 ctx.shadowBlur=0
 })
}
function frame(now){
 if(!reduced.matches&&scrollY<h&&now-last>33){draw(now/1000);last=now}
 requestAnimationFrame(frame)
}
new ResizeObserver(resize).observe(canvas)
requestAnimationFrame(frame)
