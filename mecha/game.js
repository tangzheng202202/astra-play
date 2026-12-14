'use strict';
const $=id=>document.getElementById(id),T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=pi*2,{sin,cos,abs,min,max,pow}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x))
let seed=142;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const render=new T.WebGLRenderer({canvas:$('world'),alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(49,1,.15,240),sky=$('sky'),ctx=sky.getContext('2d'),marks=$('marks'),pen=marks.getContext('2d')
scene.fog=new T.FogExp2(0xc3e1dc,.014)
let W,H
function background(){
 seed=14
 const c=ctx;sky.width=2000;sky.height=1200
 let grad=c.createLinearGradient(0,0,0,940)
 ;['#43869f','#90c3c9','#ffdfaf','#e6eee0','#aad5d6','#6fa3af'].forEach((s,i)=>grad.addColorStop(i/5,s))
 c.fillStyle=grad;c.fillRect(0,0,2000,1200)
 grad=c.createRadialGradient(1260,263,81,1260,263,430);grad.addColorStop(0,'#fff5bb');grad.addColorStop(.33,'#ffdda696');grad.addColorStop(1,'#ffd49b00');c.fillStyle=grad;c.fillRect(0,0,2000,700)
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
 oval(1260,263,94,94,'#fffde1')
 for(let i=0;i<85;i++){
 let x=rand()*2250,y=75+rand()*385,r=rand()*92
 for(let j=0;j<15;j++)oval(x-rand()*r*3,y+rand()*16,r*rand()*2,rand()*6,'#fffae524')
 }
 for(let k=0;k<4;k++){
 let y=530+k*78
 for(let i=0;i<23;i++){
 let x=rand()*2200-100,r=45+rand()*210,h=(100+rand()*320)*(0.45+abs(x-1080)/1600)+k*25
 if(x>1040&&x<1480)h*=.64
 let color=['#a6bcbc','#83a9af','#588997','#306378'][k]
 let g=c.createLinearGradient(0,y-h,0,y);g.addColorStop(0,color);g.addColorStop(1,'#d0e5dd')
 c.fillStyle=g;c.beginPath()
 for(let j=-100;j<=100;j++){
 let u=j/100,f=pow(1-abs(u),1.65)*(1+.065*sin(u*19)+.033*sin(u*54)+rand()*.025)
 c.lineTo(x+u*r+sin(u*8)*14,y-h*f)
 }c.fill()
 }
 }
 for(let i=0;i<1700;i++)oval(rand()*2000,520+rand()*680,20+rand()*180,rand()*14,'#ecfffa1a')
 for(let i=0;i<15;i++){let x=820+rand()*260,y=239+rand()*68+sin(x/70)*35,r=2+rand()*9;c.strokeStyle='#335463bd';c.lineWidth=1.8;c.beginPath();c.moveTo(x-r,y-r*.3);c.lineTo(x,y);c.lineTo(x+r*.7,y-r*.55);c.stroke()}
}
background()
function resize(){W=innerWidth;H=innerHeight;cam.aspect=W/H;cam.updateProjectionMatrix();render.setPixelRatio(min(devicePixelRatio,1.65));render.setSize(W,H);marks.width=W;marks.height=H}
onresize=resize;resize()
scene.add(new T.HemisphereLight(0xfff8e9,0x9bbace,1.58))
const sun=new T.DirectionalLight(0xffe4ad,2.25);sun.position.set(6,9,-5);scene.add(sun)
const rim=new T.DirectionalLight(0xbbe9ff,1);rim.position.set(-6,3,4);scene.add(rim)
const ink=0x112538,navy=0x26455a,jade=0x126265,gold=0xd09339,light=0xffda80,ivory=0xf3ebce,red=0xb11720,aqua='#68fffa',hot='#ff4632'
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>add(p,new T.Group(),...a),materials=new Map()
function mat(c){
 if(c.isMaterial)return c
 if(!materials.has(c))materials.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c,side:T.DoubleSide}):new T.MeshStandardMaterial({color:c,metalness:c===gold?.5:.22,roughness:.45,flatShading:true,side:T.DoubleSide}))
 return materials.get(c)
}
const mesh=(p,g,c,...a)=>add(p,new T.Mesh(g,mat(c)),...a),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry()
function box(p,c,x,y,z,w,h,d){let o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o}
function diamond(p,c,x,y,z,w,h,d){let o=mesh(p,gem,c,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,c,x,y,z,a,b,h,n=12){return mesh(p,new T.CylinderGeometry(a,b,h,n),c,x,y,z)}
function ring(p,c,x,y,z,r,w,n=80){let o=mesh(p,new T.RingGeometry(r-w,r,n),c,x,y,z);o.rotation.x=-pi/2;return o}
// Tapered hexagonal armour with a raised central ridge
function plate(p,c,x,y,z,w,h,d,t=.45){
 const a=[0,.56,.48,.27,.5,-.2,0,-.58,-.5,-.2,-.48,.27],v=[]
 for(let i=0;i<12;i+=2){
 let j=(i+2)%12,A=[a[i]*w,a[i+1]*h,0],B=[a[j]*w,a[j+1]*h,0],C=[0,h*.1,d*t],D=[0,0,-d*(1-t)]
 v.push(...B,...A,...C,...A,...B,...D)
 }
 return mesh(p,geo(v),c,x,y,z)
}
function geo(v){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g}
function batch(p){
 let sets=new Map();p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert(),pt=V()
 p.traverse(o=>{if(!o.isMesh)return
 let m=inv.clone().multiply(o.matrixWorld),g=o.geometry,idx=g.index,a=g.attributes.position,v=sets.get(o.material)||[]
 for(let i=0;i<(idx?idx.count:a.count);i++){pt.fromBufferAttribute(a,idx?idx.getX(i):i).applyMatrix4(m);v.push(pt.x,pt.y,pt.z)}
 sets.set(o.material,v)})
 p.clear();sets.forEach((v,c)=>mesh(p,geo(v),c))
}
function glowTex(){
 let a=document.createElement('canvas');a.width=a.height=128;let c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
 ;[1,.52,.16,.05,0].forEach((v,i)=>g.addColorStop(i/4,'rgba(255,255,255,'+v+')'));c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(a)
}
const tex=glowTex()
function glow(p,c,x,y,z,s){let o=add(p,new T.Sprite(new T.SpriteMaterial({map:tex,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),x,y,z);o.scale.setScalar(s);return o}
const land=group(scene)
function pine(p,x,y,z,s){
 let a=group(p,x,y,z);a.scale.setScalar(s)
 cyl(a,ink,0,1,0,.1,.22,2.5,6).rotation.z=.15
 for(let i=0;i<6;i++){let u=sin(i*4)*(1-i/7)*1.45
 cyl(a,ink,u/2,1+i*.32,0,.07,.1,abs(u)+.4,5).rotation.z=-Math.sign(u)*1.2
 diamond(a,0x174447,u,1.3+i*.32,0,1.36-i*.08,.51,1.14)
 diamond(a,0x30716a,u-.18,1.5+i*.32,0,1.05-i*.06,.38,1)}
}
function tower(p,n){
 for(let j=0;j<n;j++){
 let y=j*2.8,r=3.9-j*.33
 cyl(p,red,0,y+1,0,r*.52,r*.57,2.4,8)
 cyl(p,ink,0,y+1.25,0,r*.54,r*.54,1.08,8)
 for(let i=0;i<8;i++){let a=group(p,0,y,0);a.rotation.y=i*pi/4
 box(a,'#ffca65',0,1.24,r*.505,.21,.85,.12)
 box(a,red,0,1,r*.68,.23,2.3,.23)
 diamond(a,gold,0,2.6,r*.97,.105,.57,.14).rotation.x=.7}
 cyl(p,gold,0,y+2.16,0,r,r*.96,.13,8)
 cyl(p,ink,0,y+2.4,0,r*.67,r,.4,8)
 cyl(p,navy,0,y+2.94,0,j===n-1?.12:r*.42,r*.7,.73,8)
 }diamond(p,gold,0,n*2.8+1,0,.26,1.85,.26)
}
function isle(x,y,z,s,n){
 let p=group(land,x,y,z);p.scale.setScalar(s);p.rotation.y=rand()*2
 for(let i=0;i<15;i++){let u=rand()*tau,r=rand()*5,h=4+rand()*11
 cyl(p,i%2?0x335568:0x406475,r*sin(u),-h/2-.2,r*cos(u),2.8,rand()*.95,h,6).rotation.z=rand()*.25-.125}
 cyl(p,jade,0,-.36,0,6.5,6.9,.76)
 if(n)tower(p,n)
 for(let i=0;i<8;i++)pine(p,sin(i*2)*5,0,cos(i*2)*5,.5+rand()*.8)
}
isle(-27,2,-27,1,5);isle(32,1,-35,1.16,6);isle(9,0,-54,.95,3)
for(let i=0;i<18;i++){let a=i*tau/18,r=43+rand()*30;if(cos(a)<-.65)continue;isle(r*sin(a),rand()*13-7,r*cos(a),.6+rand(),i%3?0:4)}
cyl(land,navy,0,-2,0,25,23,4,80)
for(let i=0;i<64;i++){
 let a=group(land);a.rotation.y=i*pi/32
 for(let j=0;j<5;j++)mesh(a,new T.RingGeometry(j*5+.035,(j+1)*5-.035,3,1,.002,pi/32-.004),[0x65818a,0x6a858e,0x617e88][(rand()*3)|0],0,.012,0).rotation.x=-pi/2
 box(a,light,0,.05,23,.11,.035,i%4?.48:1.2)
}
for(let r of [3,3.3,7,10,10.3,15,19.85,20.2,22.4,24.3,24.6])ring(land,r===20.2?aqua:gold,0,.05,0,r,.1)
for(let i=0;i<8;i++){
 let p=group(land);p.rotation.y=i*pi/4
 for(let j=0;j<3;j++)for(let k of [-1,1])box(p,light,k*.96,.07,8+j*.62,i&(1<<j)?1.58:1.93,.03,.31)
 diamond(p,gold,0,.07,17,.52,.04,1.64)
}
const pillars=[]
for(let i=0;i<12;i++){
 let a=group(scene);pillars.push(a);a.rotation.y=(i+.5)*pi/6
 let p=group(a,0,0,24)
 for(let [y,r,h,c] of [[.3,1,.6,ink],[.7,.73,.25,gold],[2.4,.5,3.4,navy],[4,.62,.3,gold],[4.6,.33,1,'#ffbc53'],[5.2,.68,.22,ink]])cyl(p,c,0,y,0,r,r,h,6)
 diamond(p,gold,0,5.65,0,.34,.84,.34)
 if(i%3!==0||i===6)continue
 cyl(p,gold,0,5,0,.075,.1,10);box(p,gold,0,9.4,0,2.9,.12,.13)
 for(let k of [-1,1]){box(p,red,k*.69,7.1,0,1.23,4.6,.08);diamond(p,gold,k*.69,7.5,.04,.42,.92,.05)}
}
pillars.forEach(batch);batch(land)
const player=group(scene,0,4.2,17),body=group(player),shell=group(body),limbs=[],jets=[],cloth=[]
box(shell,ink,0,.1,0,.78,1.31,.59)
plate(shell,navy,0,.39,0,1.53,1.5,1.28)
plate(shell,gold,0,.44,.25,1.24,1.25,.74)
plate(shell,ink,0,.48,.35,1.07,1.12,.72)
diamond(shell,aqua,0,.52,.69,.16,.31,.08)
cyl(shell,red,0,1,0,.49,.42,.26)
cyl(shell,ink,0,1.36,0,.31,.42,.57,8)
plate(shell,ivory,0,1.46,.15,.74,.76,.56)
plate(shell,gold,0,1.52,.37,.13,.74,.12)
diamond(shell,red,0,1.8,0,.115,.39,.155)
for(let s of [-1,1]){
 const part=(p,c,x,y,z,w,h,d,r)=>{let o=plate(p,c,x*s,y,z,w,h,d);o.rotation.z=-r*s;return o}
 part(shell,gold,.46,1.72,0,.15,1.17,.22,.85)
 part(shell,gold,.36,1.52,.08,.11,.72,.2,1.18)
 part(shell,navy,.35,1.27,.04,.29,.59,.56,-.21)
 part(shell,ivory,.51,.57,.16,.5,.91,.61,.32)
 box(shell,gold,0,-.35,0,.98,.18,.7)
 let arm=group(body,s*.86,.69,0),leg=group(body,s*.32,-.49,0)
 limbs.push({arm,leg,s})
 box(arm,ink,0,-.61,0,.37,1.45,.42)
 for(let j=0;j<3;j++){
 part(arm,gold,.15,-.14+j*.15,.04+j*.04,.81,.67,.9,.73)
 part(arm,j===2?ivory:navy,.15,-.08+j*.15,.05+j*.04,.84,.69,.95,.73)}
 part(arm,gold,.22,.26,.36,.22,.61,.25,.79)
 part(arm,ivory,.07,-.93,.07,.55,.95,.63,.18)
 part(arm,navy,.1,-1,.29,.31,.68,.25,.18)
 part(arm,aqua,.09,-.96,.39,.055,.35,.05,.18)
 box(arm,ink,s*.12,-1.5,-.07,.35,.45,.39)
 box(arm,gold,s*.12,-1.31,-.05,.42,.12,.44)
 box(leg,navy,0,-.74,0,.41,1.59,.44)
 part(leg,ivory,0,-.36,0,.56,.95,.8,.02)
 part(leg,gold,.18,-.38,.23,.6,1,.51,-.28)
 part(leg,ink,.18,-.42,.26,.52,.84,.56,-.28)
 part(leg,red,.18,-.4,.53,.11,.57,.07,-.28)
 part(leg,ivory,0,-1.41,.04,.61,1.25,.86,.02)
 part(leg,navy,0,-1.46,.36,.39,.94,.41,.02)
 box(leg,ink,0,-1.97,-.1,.45,.38,.65)
 box(leg,gold,0,-1.83,0,.48,.12,.52)
 // swept vanes and engines
 for(let i=0;i<3;i++){
 let a=group(shell,s*(.67+i*.12),.21-i*.16,.38);a.rotation.z=-s*(.72+i*.36)
 let l=2.32-i*.42
 plate(a,ink,0,l*.38,0,.45,l,.39)
 plate(a,gold,0,l*.46,.1,.31,l*.97,.23)
 plate(a,i?navy:ivory,0,l*.43,.17,.26,l*.89,.21)
 diamond(a,aqua,0,l*.28,.27,.045,l*.32,.035)}
 part(shell,ink,.64,.04,.54,.47,1.31,.63,.25)
 part(shell,gold,.65,.12,.73,.29,1.14,.28,.25)
 part(shell,jade,.65,.1,.8,.25,1,.31,.25)
 for(let i=0;i<2;i++){
 let a=group(i?leg:body,i?0:s*.8,i?-2.14:-.46,i?0:.58)
 cyl(a,ink,0,0,0,.18,.22,.23,8);cyl(a,gold,0,-.11,0,.23,.22,.07,8)
 let jet=group(a,0,-.12,0);jets.push(jet)
 diamond(jet,aqua,0,-.34,0,.15,.52,.15);glow(jet,'#00fbff',0,-.2,0,1.24)
 let tail=cyl(jet,new T.MeshBasicMaterial({color:0x25fffe,transparent:true,opacity:.28,depthWrite:false}),0,-.81,0,.21,0,1.64,8)
 }
 batch(arm);batch(leg)
 let g=new T.PlaneGeometry(1,1,1,30),o=mesh(body,g,0xe42216);o.frustumCulled=false;cloth.push(g.attributes.position)
}
batch(shell)
const blade=group(scene)
diamond(blade,gold,0,1.91,0,.17,.26,.14)
cyl(blade,ink,0,1.33,0,.081,.081,1)
for(let i=0;i<6;i++)cyl(blade,gold,0,1+i*.14,0,.092,.092,.044)
for(let s of [-1,1])diamond(blade,gold,s*.26,.85,0,.43,.109,.16).rotation.z=-s*.37
diamond(blade,gold,0,-.82,0,.32,2.11,.14)
diamond(blade,ivory,0,-.9,0,.272,1.94,.16)
diamond(blade,ink,0,-.69,.07,.187,1.68,.12)
diamond(blade,aqua,0,-.74,.17,.045,1.33,.04)
diamond(blade,gold,0,.73,0,.22,.42,.23)
diamond(blade,aqua,0,.76,.21,.105,.21,.054)
batch(blade)
function ribbons(t){
 cloth.forEach((attr,k)=>{for(let j=0;j<=30;j++)for(let i=0;i<2;i++){
 let u=j/30,x=-.24-u*(k?3.3:2.8),y=1-u*(k?.56:1.21)+sin(u*7-t*4)*.28*u
 attr.setXYZ(j*2+i,x+i*.09,y+(i-.5)*(.28-u*.14),.39+u*1.53+.25*sin(u*8+t*3)*u+i*.08)
 }attr.needsUpdate=true})
}
function dock(){blade.position.copy(body.localToWorld(V(.17,.12,1)));blade.quaternion.copy(body.getWorldQuaternion(new T.Quaternion()));blade.rotateZ(-.61);blade.scale.setScalar(1)}
const shadows=[]
function shadow(anchor,r){
 let o=mesh(scene,new T.PlaneGeometry(r,r),new T.MeshBasicMaterial({map:tex,color:0x0a1a2b,transparent:true,opacity:.84,depthWrite:false}))
 o.rotation.x=-pi/2;shadows.push({o,anchor})
}
shadow(player,9)
const up=V(0,1,0),pos=player.position,enemies=[],orbs=[],sparks=[],keys=new Set(),vel=V(),step=V()
let time=0,yaw=0,hp=100,wave=0,alive=0,active=false,paused=false,over=false,delay=0,cast=null,cd=0,dc=0,dash=0,shake=0,hurt=0,target=null,muted=false,ac
function audio(){if(!ac&&window.AudioContext)ac=new AudioContext();if(ac?.state==='suspended')ac.resume()}
function chime(f,end,dur,g=.09,type='sine'){
 if(!ac||muted)return
 let o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);gain.gain.setValueAtTime(g,t);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(gain).connect(ac.destination);o.start();o.stop(t+dur)
}
for(let i=0;i<5;i++){
 let o=group(scene),a=group(o)
 diamond(a,ink,0,0,0,.96,1.23,.84)
 ring(a,gold,0,0,.45,.81,.1,8).rotation.x=0
 diamond(a,red,0,0,.65,.6,.77,.43)
 diamond(a,'#fff394',0,0,1,.22,.4,.125)
 for(let s of [-1,1]){
 for(let j=0;j<3;j++){
 let x=s*(.98+j*.21),y=.64-j*.55
 plate(a,gold,x,y,0,.49,1.48,.46).rotation.z=-s*.64
 plate(a,red,x,y,.1,.48,1.28,.52).rotation.z=-s*.64
 }
 diamond(a,ink,s*.53,.88,0,.23,.82,.23).rotation.z=-s*.39}
 batch(a);let eye=glow(o,hot,0,0,1.15,2)
 shadow(o,6);enemies.push({o,eye,i,p:o.position})
}
function spawn(){
 alive=3+wave
 enemies.forEach((e,i)=>{
 e.o.visible=i<alive;e.p.set(...[[-10,5.8,0],[5.45,5.95,-4],[12,4,1],[-14,6,6],[8,8,-12]][i])
 e.timer=3+i*.97;e.base=e.p.y
 })
 $('wave').textContent='第'+'一二三'[wave]+'阵';goal()
}
function goal(){$('goal').textContent='击破傀儡　'+(wave+3-alive)+' / '+(wave+3)}
spawn()
for(let i=0;i<20;i++){
 let o=group(scene);diamond(o,'#fff799',0,0,0,.25,.25,.25);glow(o,hot,0,0,0,2.7);o.visible=false;orbs.push(o)}
for(let i=0;i<95;i++){let o=mesh(scene,gem,i%3?aqua:'#ffe491');o.visible=false;sparks.push(o)}
function burst(p,n,k){
 for(let o of sparks){if(o.visible)continue
 o.visible=true;o.position.copy(p);o.v=V(rand()-.5,rand()-.28,rand()-.5).multiplyScalar(k);o.life=.29+rand()*.47;o.lookAt(p.clone().add(o.v));if(!--n)break}
}
const sigil=group(scene),flash=glow(scene,'#28ffea',0,0,0,10)
ring(sigil,aqua,0,0,0,3.1,.052);ring(sigil,'#fff2aa',0,.02,0,2.8,.08);ring(sigil,aqua,0,0,0,2.7,.04,6)
for(let i=0;i<16;i++){let a=group(sigil);a.rotation.y=i*pi/8;diamond(a,'#fff6ad',0,0,3,.105,.05,.39)}
batch(sigil);sigil.visible=flash.visible=false
const trail=glow(blade,'#00fffe',0,-1,.05,3)
function choose(){
 let best=Infinity;target=null
 for(let e of enemies)if(e.o.visible){
 let q=e.p.clone().project(cam),score=(q.z>1?100:0)+Math.hypot(q.x,q.y)*15+e.p.distanceTo(pos)*.25
 if(score<best){target=e;best=score}}
}
function strike(){
 if(paused||cd>0)return
 active=true;audio();choose()
 if(target){
 let screenPos=target.p.clone().project(cam)
 if(abs(screenPos.x)>.83||screenPos.z>1)yaw=Math.atan2(pos.x-target.p.x,pos.z-target.p.z)
 }
 let dest=target?target.p.clone():V(0,0,-13).applyAxisAngle(up,yaw).add(pos)
 cast={t:0,dest,from:blade.position.clone(),q:blade.quaternion.clone(),heading:yaw};cd=2.05
 chime(340,1550,.64,.14,'triangle');chime(780,785,1)
}
function swordStep(dt){
 trail.visible=!!cast
 if(!cast){dock();return}
 let a=cast,t=a.t+=dt,p=a.dest
 let top=p.clone();top.y=max(p.y+6.4,a.from.y+5.4)
 let apex=a.from.clone().add(V(2.3,3.5,-3).applyAxisAngle(up,a.heading))
 let hit=p.clone();hit.y=max(3.1,p.y+.65)
 let q=new T.Quaternion().setFromAxisAngle(up,a.heading)
 sigil.visible=t>.27&&t<1.34;sigil.position.copy(p);sigil.position.y=.18;sigil.rotation.y=time*2
 sigil.scale.setScalar(t<.91?clamp((t-.27)*4):1+(t-.91)*3)
 let f=clamp(t/.61)
 blade.quaternion.copy(a.q).slerp(q,f);blade.scale.setScalar(1+f*.85)
 if(t<.61){
 blade.position.copy(a.from).lerp(apex,clamp(t/.34)).lerp(top,f*f)
 blade.rotateZ(-.45*sin(f*pi))
 }else if(t<1.24){
 blade.position.copy(top).lerp(hit,pow(clamp((t-.68)/.23),3))
 if(t>.67&&!a.down){chime(970,55,.35,.21,'sawtooth');a.down=true}
 if(t>=.91&&!a.hit){
 a.hit=true;shake=.29;burst(p,70,19);chime(164,31,.74,.48,'triangle')
 for(let e of enemies)if(e.o.visible&&Math.hypot(e.p.x-p.x,e.p.z-p.z)<5.4){
 e.o.visible=false;alive--;goal();if(!alive)delay=1.6}
 }
 }else{
 dock();let v=clamp((t-1.24)/.46)
 blade.position.lerp(hit,1-v);blade.position.y+=sin(v*pi)*3
 blade.quaternion.slerp(q,1-v);blade.scale.setScalar(1+.85*(1-v))
 if(v>=1)cast=null
 }
 flash.visible=t>=.89&&t<1.31;flash.position.copy(p);flash.scale.setScalar(max(0,1.31-t)*34)
}
function moveDir(){return V(+keys.has('KeyD')-keys.has('KeyA'),+keys.has('Space')-+(keys.has('ControlLeft')||keys.has('ControlRight')||keys.has('KeyC')),+keys.has('KeyS')-keys.has('KeyW')).normalize().applyAxisAngle(up,yaw)}
function boost(){if(paused||dc>0)return;active=true;audio();dash=.23;dc=1.35;step.copy(moveDir());if(!step.lengthSq())step.set(-sin(yaw),0,-cos(yaw));chime(350,48,.43,.13,'triangle')}
function flight(dt){
 let dir=moveDir()
 dash=max(0,dash-dt);dc=max(0,dc-dt);cd=max(0,cd-dt)
 vel.lerp(dir.multiplyScalar(10),1-Math.exp(-dt*8))
 pos.addScaledVector(dash?step:vel,dt*(dash?36:1))
 pos.y=clamp(pos.y,3.15,16)
 let r=Math.hypot(pos.x,pos.z)
 if(r>21){pos.x*=21/r;pos.z*=21/r}
 let v=vel.clone().applyAxisAngle(up,-yaw)
 player.rotation.y=yaw;body.rotation.z=-v.x*.024;body.rotation.x=v.z*.028-(dash?.48:0)
 body.position.y=.11*sin(time*2.8)
 for(let {leg,arm,s} of limbs){
 leg.rotation.z=s*(.14+.045*sin(time*2))
 leg.rotation.x=-.23+s*.21+v.z*.034
 arm.rotation.z=s*(.22+.04*sin(time*3))
 arm.rotation.x=.18+s*.14+(cast&&s===1?2.46*sin(pi*clamp(cast.t/1.21)):0)}
 jets.forEach((o,i)=>o.scale.y=.92+.2*sin(31*time+i)+(dash?1.5:vel.length()*.05))
 ribbons(time);swordStep(dt)
 shake=max(0,shake-dt);hurt=max(0,hurt-dt)
 cam.position.set(min(1.48,cam.aspect),2.16,11.45+max(0,1.15-cam.aspect)*8+(cast?2.7*sin(pi*clamp(cast.t/1.7)):0)).applyAxisAngle(up,yaw).add(pos)
 cam.position.y+=(rand()-.5)*shake*1.8
 cam.rotation.set(-.162-(pos.y-4.2)*.022,yaw,0,'YXZ');cam.updateMatrixWorld()
}
function combat(dt){
 for(let e of enemies)if(e.o.visible){
 let d=pos.clone().sub(e.p),r=d.length()
 e.o.rotation.y=Math.atan2(d.x,d.z);e.o.rotation.z=sin(time+e.i)*.14
 if(active){
 if(r>13)e.p.addScaledVector(d.normalize(),dt*(1.56+wave*.54))
 else if(r<7)e.p.addScaledVector(d.normalize(),-dt*2.4)
 e.base=e.p.y-.32*sin((time-dt)*2+e.i)
 e.timer-=dt
 if(e.timer<0){
 let o=orbs.find(o=>!o.visible)
 if(o){o.visible=true;o.position.copy(e.p);o.v=d.normalize().multiplyScalar(6+wave*1.6);o.life=6;chime(210,66,.24,.035)}
 e.timer=5.6-wave*.66+rand()
 }}
 e.p.y=clamp(e.base+.32*sin(time*2+e.i),2.5,15);e.eye.scale.setScalar(e.timer<.7?4:1.9)
 }
 for(let o of orbs)if(o.visible){
 o.position.addScaledVector(o.v,dt);o.life-=dt
 if(o.life<=0||!alive)o.visible=false
 else if(o.position.distanceTo(pos)<1.32&&!dash&&!hurt){
 o.visible=false;hp=max(0,hp-10);hurt=.54;shake=.22;chime(130,30,.32,.11,'sawtooth')
 if(!hp)menu('玄甲破损',true)
 }}
 for(let o of sparks)if(o.visible){
 o.position.addScaledVector(o.v,dt);o.v.y-=dt*11;o.life-=dt;o.scale.set(.1,.1,.85).multiplyScalar(max(o.life,0));if(o.life<=0)o.visible=false
 }
 if(delay>0&&!over){
 delay-=dt
 if(delay<=0){
 if(wave===2)menu('云阙已守住',true)
 else{wave++;hp=min(100,hp+20);spawn();chime(660,880,.6)}
 }}
}
function ui(){
 $('life').style.width=hp+'%';$('count').textContent=hp+' / 100'
 $('height').textContent='离地 '+pos.y.toFixed(1)+' 米　·　'+(dash?'掠影':vel.length()>1?'飞行':'悬停')
 $('dir').textContent='北 东北 东 东南 南 西南 西 西北'.split(' ')[(Math.round(-yaw*4/pi)%8+8)%8]
 $('note').textContent=delay>0?'◆　破 阵　◆':''
 for(let [id,k] of [['sword',cd],['dash',dc]]){
 let o=$(id);o.querySelector('svg').style.opacity=k?.22:1;o.querySelector('.cd').textContent=k?k.toFixed(1):''}
 pen.clearRect(0,0,W,H)
 if(hurt){let g=pen.createRadialGradient(W/2,H/2,0,W/2,H/2,W*.6);g.addColorStop(0,'#ff000000');g.addColorStop(1,'rgba(240,38,10,'+hurt+')');pen.fillStyle=g;pen.fillRect(0,0,W,H)}
 choose()
 for(let e of enemies)if(e.o.visible){
 let p=e.p.clone().project(cam),x=(1+p.x)*W/2,y=(1-p.y)*H/2,r=H*1.98/e.p.distanceTo(cam)
 pen.save()
 let lock=e===target
 if(p.z>1||x<0||x>W||y<0||y>H){
 pen.translate(clamp(p.z>1?W-x:x,28,W-28),clamp(y,100,H-110));pen.rotate(Math.atan2(y-H/2,x-W/2)+(p.z>1?pi:0));pen.fillStyle='#ffe5a5';pen.beginPath();pen.moveTo(9,0);pen.lineTo(-7,-7);pen.lineTo(-7,7);pen.fill()
 }else{
 pen.translate(x,y);pen.lineWidth=2;pen.strokeStyle='#fff3b2';pen.shadowColor='#512014';pen.shadowBlur=4
 if(lock){
 for(let i=0;i<4;i++){pen.beginPath();pen.arc(0,0,r*1.02,i*pi/2+.52,i*pi/2+1.05);pen.stroke()}
 }
 pen.translate(0,-r-11);pen.rotate(pi/4);pen.fillStyle='#ce3123';pen.fillRect(-5,-5,10,10);pen.strokeRect(-5,-5,10,10)
 }
 pen.restore()
 }
}
function menu(title,end=false){
 paused=true;over=end;keys.clear();drag=null
 $('modal').style.display='grid';$('title').textContent=title;$('desc').textContent=end?(hp?'三阵尽破，云海归宁':'升降或冲刺可躲开赤色光弹'):'拖动视角锁定傀儡，按 E 或单击出剑'
 $('resume').textContent=end?'再战一局':'继续飞行'
}
function resume(){if(over){location.reload();return}paused=false;$('modal').style.display='none'}
$('pause').onclick=()=>menu('暂停');$('resume').onclick=resume;$('sword').onclick=strike;$('dash').onclick=boost
$('sound').onclick=()=>{audio();muted=!muted;$('mute').setAttribute('visibility',muted?'visible':'hidden');chime(550,880,.3)}
let drag=null
$('world').onpointerdown=e=>{if(paused)return;drag={start:e.clientX,x:e.clientX,dist:0};e.target.setPointerCapture(e.pointerId)}
$('world').onpointermove=e=>{if(!drag)return;let d=e.clientX-drag.x;yaw-=d*.006;drag.x=e.clientX;drag.dist+=abs(d)}
$('world').onpointerup=e=>{if(drag&&drag.dist<5)strike();drag=null}
$('world').onpointercancel=()=>drag=null
onkeydown=e=>{
 if(e.code==='Escape'){if(!e.repeat)paused?resume():menu('暂停');return}
 if(paused||!/^((Key[WASDECQR])|Space|Shift(Left|Right)|Control(Left|Right))$/.test(e.code))return
 e.preventDefault();keys.add(e.code);if(e.repeat)return
 active=true;audio();if(e.code==='KeyE')strike();if(e.code.startsWith('Shift'))boost()
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();drag=null;if(active&&!paused)menu('暂停')}
let last=performance.now()
// Windborne leaves cross the arena.
const leaves=new T.InstancedMesh(gem,mat(0xdf6025),170),leaf=new T.Object3D()
scene.add(leaves);leaves.frustumCulled=false
function wind(){
 for(let i=0;i<leaves.count;i++){
 let u=time*(1+i%3*.3)
 leaf.position.set(30-((i*33.8+u*2)%60),18-((i*13.3+u*.7)%18)+.38*sin(u*3+i),29-(i*9.47)%58)
 leaf.rotation.set(u*3,i+u,u*2+i);leaf.scale.set(.052,.012,.145);leaf.updateMatrix();leaves.setMatrixAt(i,leaf.matrix)
 }
 leaves.instanceMatrix.needsUpdate=true
}
function frame(now){
 let dt=clamp((now-last)*.001,0,.065);last=now
 if(!paused){
 time+=dt;yaw+=dt*2*(keys.has('KeyQ')-keys.has('KeyR'))
 flight(dt);combat(dt);wind()
 for(let {o,anchor} of shadows){
 let p=anchor.position;o.position.set(p.x,.13,p.z);o.visible=anchor.visible;o.material.opacity=.9-p.y*.035
 }
 for(let p of pillars){
 let q=V(0,4,24).applyQuaternion(p.quaternion).applyMatrix4(cam.matrixWorldInverse)
 p.visible=q.z<-11||abs(q.x)>5
 }
 render.render(scene,cam);ui()
 }
 requestAnimationFrame(frame)
}
frame(last)
