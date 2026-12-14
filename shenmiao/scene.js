'use strict'
const T=THREE,canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:false}),scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.08,130)
scene.fog=new T.FogExp2(0x6588ac,.015)
let seed=3914
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rnd()*a.length)],sin=Math.sin,cos=Math.cos,pi=Math.PI
// Pixel sky
let sky=document.createElement('canvas'),g=sky.getContext('2d')
sky.width=1200;sky.height=560
function gradient(x,y,r,colors){
 let grad=r?g.createRadialGradient(x,y,0,x,y,r):g.createLinearGradient(0,0,0,340)
 colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
 g.fillStyle=grad;g.fillRect(0,0,1200,560)
}
gradient(0,0,0,['#07102b','#142951','#49729b','#c6def2'])
gradient(500,198,145,['#e6ffff','#659bcb70','#5597ef00'])
for(let y=-23;y<=23;y++){
 let w=Math.round(Math.sqrt(529-y*y))
 g.fillStyle='#fffbe1';g.fillRect(500-w,198+y,2*w,1)
}
for(let i=0;i<320;i++){
 g.fillStyle=pick(['#accbe915','#c7e4ff15','#172e5022'])
 g.fillRect(rnd()*1200,155+rnd()*135,10+rnd()*100,1+rnd()*5)
}
for(let j=0;j<4;j++){
 let n=0
 for(let x=0;x<1200;x+=2){
 n=n*.94+rnd()*5-2.5
 let y=Math.round(241+j*22+18*sin(x*.024+j*4)+9*sin(x*.055+j)+n)
 g.fillStyle=['#537598','#3b5a80','#253f62','#182e4c'][j];g.fillRect(x,y,2,560-y)
 if(j<2){g.fillStyle='#bedbfd55';g.fillRect(x,y,2,Math.max(1,258+j*20-y)*(.22+rnd()*.4))}
 if(j>=2&&rnd()<.5)for(let k=0;k<5;k++)g.fillRect(x-k,y-12+k*3,1+k*2,5)
 }
}
let tex=new T.CanvasTexture(sky);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=tex.minFilter=T.NearestFilter
let bg=new T.Mesh(new T.PlaneGeometry(168,78.4),new T.MeshBasicMaterial({map:tex,fog:false}));bg.position.set(0,4,-45);scene.add(bg)
// Bake shaded cuboids into a single mesh per moving part
let pos=[],cols=[],indices=[],ox=0,oz=0,a=0,lamps=[]
function setOrigin(x=0,z=0,angle=0){ox=x;oz=z;a=angle}
function world(x,z){return [ox+x*cos(a)+z*sin(a),oz+z*cos(a)-x*sin(a)]}
function flush(){
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(indices)
 let mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true}));scene.add(mesh)
 pos=[];cols=[];indices=[];return mesh
}
const cube=new T.BoxGeometry(),v=new T.Vector3(),rot=new T.Euler(),mat=new T.Matrix4(),c=new T.Color()
function box(x,y,z,w,h,d,color,rz=0,rx=0,ry=0,lit=true){
 let [X,Z]=world(x,z),base=pos.length/3
 mat.makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ')).premultiply(new T.Matrix4().makeRotationY(a))
 c.set(color)
 let warm=0
 if(lit)for(let [u,b,t,p] of lamps) warm+=p/Math.pow(1+(X-u)**2+(y-b)**2+(Z-t)**2,1.6)
 for(let i=0;i<24;i++){
 v.fromBufferAttribute(cube.attributes.position,i);v.set(v.x*w,v.y*h,v.z*d).applyMatrix4(mat);pos.push(X+v.x,y+v.y,Z+v.z)
 if(i%4===0){
 v.fromBufferAttribute(cube.attributes.normal,i).applyMatrix4(mat)
 let l=lit?.54+.42*v.y-.19*v.x:1
 for(let k=0;k<4;k++)cols.push(c.r*l*(lit?.71:1)+warm*(.075+c.r),c.g*l*(lit?.83:1)+warm*(.018+c.g*.26),c.b*l+warm*.003)
 }
 }
 for(let i of cube.index.array)indices.push(base+i)
}
function beam(x,y,z,X,Y,Z,w,color,d=w){
 let dx=X-x,dy=Y-y,dz=Z-z
 box((x+X)/2,(y+Y)/2,(z+Z)/2,w,Math.hypot(dx,dy,dz)+.02,d,color,-Math.atan2(Math.hypot(dx,dz),dy),0,Math.atan2(-dz,dx))
}
let snow=0xbcd8f3,wood=0x532d30,trim=0xa04a32,dark=0x241d2b,stone=0x526382
const ice=[0xabc9ec,0x98b8df,0xb0ccef,0xa4c2e8],rocks=[0x394860,0x4b6080,0x334764]
setOrigin(3.35,-3,-.32)
function lamp(x,y,z,p){let [X,Z]=world(x,z);lamps.push([X,y,Z,p])}
for(let s of [-1,1]){lamp(2.12*s,3.14,2.91,4);lamp(2.65*s,2.4,1.65,2)}
lamp(0,1.4,2.2,7);lamp(0,1.2,3.85,1.85)
lamp(-3.6,1.25,5.2,3)
// shrine
box(0,.32,0,8.9,.75,5.9,stone)
for(let i=-9;i<=9;i++)box(i*.48,.74,0,.475,.14,6,0x8999ac)
for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){
 let z=5-j*.46
 box(i*.54,j*.15+.055,z,.535,.16,.48,pick(rocks))
 box(i*.54,j*.15+.14,z,.535,.025,.46,Math.abs(i)==3?snow:pick([0x859aba,0x778aac]))
}
box(0,2.58,-.18,7.9,3.5,3.6,wood)
for(let s of [-1,1]){
 for(let i=0;i<12;i++)box(4*s,2.56,1.52-i*.31,.12,3.5,.296,pick([0x633532,wood,dark]))
 for(let x of [1.47,3.93]){
 box(s*x,2.52,2.53,.27,3.6,.29,trim)
 for(let y of [.97,1.16,3.96,4.14])box(s*x,y,2.53,.39,.15,.4,y<1.2?stone:wood)
 for(let j=0;j<3;j++)box(s*x,4.22+j*.14,2.6,.53+j*.28,.14,.65+j*.2,j%2?trim:0x473039)
 }
 for(let j=0;j<8;j++)box(s*(.12+.17*j),2.48,1.69,.163,3.4,.14,pick([0x52242a,0x361e27,wood]))
 for(let y of [1.18,3.57])box(s*.75,y,1.8,1.39,.12,.09,dark)
 box(s*.26,2.22,1.85,.12,.18,.09,0xd09445)
 for(let j=0;j<9;j++)for(let k=0;k<7;k++)box(s*(1.68+j*.24),1.84+k*.275,1.67,.207,.244,.08,pick([0xffaf52,0xffcf72,0xf9953b,0xffbe55]),0,0,0,false)
 for(let y of [1.62,2.64,3.7])box(s*2.64,y,1.74,2.29,.12,.12,wood)
 for(let x of [1.52,2.5,2.98,3.8])box(s*x,2.65,1.75,.09,2.16,.13,dark)
}
for(let j=0;j<3;j++)box(0,4.39+j*.18,2.78,9.5,.18,.4,[trim,dark,wood][j])
// Swept tiled roof
for(let i=-26;i<=26;i++){
 let x=i*.207,lift=1.02*(Math.abs(i)/26)**5
 for(let s of [-1,1])for(let k=0;k<9;k++){
 let t=k/9,z=s*t*3.66,y=7.34-4.2*t+1.65*t*t+lift*(.36+.64*t)
 let tilt=s*Math.atan((4.2-3.3*t-.64*lift)/3.66)
 box(x,y,z,.215,.31,.69,0x27334b,0,tilt)
 box(x,y+.18,z,.209,.13+rnd()*.085,.65,pick(ice),0,tilt)
 if(k===8){
 box(x,y-.19,z,.145,.18,.7,wood,0,tilt)
 if(rnd()<.48)box(x,y-.12,z+s*.32,.05,rnd()*.55,.07,snow)
 }
 }
 box(x,7.57+lift*.36,0,.23,.42,.4,dark)
 box(x,7.81+lift*.36,0,.23,.1,.44,snow)
}
for(let s of [-1,1])for(let i=0;i<4;i++){
 box(s*(5.24+i*.133),7.95+i*.154,0,.19,.42,.36,dark)
 box(s*(5.24+i*.133),8.17+i*.154,0,.2,.08,.38,snow)
 for(let t of [-1,1])box(s*(5.22+i*.105),5.85+i*.17,t*(3.4+i*.095),.22,.35,.26,0x27334b)
}
// plaque
box(0,4.07,3,2.48,.93,.19,0xbf7e37)
box(0,4.07,3.1,2.38,.84,.05,dark)
let sign=document.createElement('canvas');sign.width=256;sign.height=88
let ctx=sign.getContext('2d')
ctx.fillStyle='#ffcf73';ctx.textAlign='center';ctx.font='bold 67px "Noto Serif CJK SC",serif';ctx.fillText('山神廟',128,68)
let label=new T.Mesh(new T.PlaneGeometry(2.32,.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(sign),transparent:true}))
let [X,Z]=world(0,3.14);label.position.set(X,4.07,Z);label.rotation.y=a;scene.add(label)
let glows=[]
function glow(x,y,z,size,color){
 let [X,Z]=world(x,z);glows.push([X,y,Z,size,color])
}
for(let s of [-1,1]){
 let x=s*2.12
 for(let [y,w,h,col] of [[4,.035,1.6,dark],[3.57,.35,.14,dark],[3.43,.49,.15,0xff4618],[3.14,.61,.51,0xff8022],[3.14,.5,.41,0xffce54],[2.85,.48,.12,0xfe3914],[2.74,.31,.11,dark],[2.49,.07,.4,0xd42814]]){
 box(x,y,2.96,w,h,w,col,0,0,0,false)
 }
 for(let i=-2;i<=2;i++)box(x+i*.129,3.14,3.272,.017,.49,.015,0xe64612)
 glow(x,3.14,3.35,3.7,0xff6019)
 glow(s*2.7,2.7,1.95,4,0xff821f)
}
function toro(x,z){
 for(let [y,w,h,c] of [[.15,.75,.3,stone],[.62,.37,.73,stone],[1,.72,.14,stone],[1.29,.47,.48,0xffca61],[1.59,.91,.14,dark],[1.71,.94,.14,snow],[1.83,.58,.15,snow],[1.99,.22,.24,stone],[2.13,.25,.1,snow]])box(x,y,z,w,h,w,c)
 for(let i of [-1,1])for(let j of [-1,1])box(x+i*.25,1.29,z+j*.25,.07,.46,.07,dark)
 glow(x,1.29,z+.32,2.3,0xff912e)
}
toro(-3.6,5.2);lamp(3.65,1.25,5.2,3);toro(3.65,5.2)
setOrigin()
// banks, tracks and trees
box(0,-.26,0,100,.45,100,0x779ac8)
for(let i=0;i<1800;i++){
 let x=rnd()*38-19,z=rnd()*29-19
 let path=Math.abs(x-2.1+z*.64)
 let h=(x<-4||x>6||z<-7)?rnd()*.65:path>2.2?rnd()*.1:rnd()*.021
 box(x,h-.31,z,.3+rnd()*2,.6,.25+rnd(),pick([0x92b1da,0x8fafd6,0x9bb9df,0x839ecd]))
}
function shadow(x,z,w,d){
 for(let i=0;i<3;i++)box(x,.042+i*.006,z,w*(1-i*.2),.012,d*(1-i*.2),[0x728ab4,0x526892,0x394e74][i])
}
for(let i=0;i<11;i++)box(-2.32-i*.28+(i%2)*.27,.068,6.14+i*.29,.15,.02,.29,0x475f86,0,0,-.62)
function pine(x,z,h){
 box(x,h*.43,z,h*.046,h*.86,h*.046,0x172339)
 for(let i=0;i<9;i++){
 let w=h*(.39-.039*i),y=h*(.24+i*.089)
 for(let j=0;j<3;j++){
 let u=x+(rnd()-.5)*w*.44,t=z+(rnd()-.5)*w*.44
 box(u,y,t,w,.065*h,w*.36,0x10273c,0,0,j*1.04)
 box(u,y+h*.04,t,w*.94,h*.026,w*.33,pick([0x6b8ab0,0x506d92,0x86a5c6]),0,0,j*1.04)
 }
 }
}
for(let i=0;i<105;i++){
 let x=rnd()*65-32,z=-10-rnd()*24
 pine(x,z,Math.min(3+10*rnd(),Math.abs(x+.23*(14-z))*.76+3.7))
}
for(let [x,z,h] of [[-8,-2,8],[-5,-4,6],[-9,2,9],[8,2,10],[7.95,3,6],[10,-3,10],[-12,-6,12]])pine(x,z,h)
function branch(x,y,z,len,angle,n){
 let X=x+len*sin(angle),Y=y+len*cos(angle),Z=z+rnd()*.8-.4,w=.032*n*n
 beam(x,y,z,X,Y,Z,w,0x152036)
 if(Math.abs(angle)>.48&&n>1)beam(x,y+w*.55,z,X,Y+w*.55,Z,w*.29,snow,w*.94)
 if(n>1)for(let s of [-1,1])branch(X,Y,Z,len*(.58+rnd()*.26),angle+s*(.18+rnd()*.68),n-1)
}
branch(-6.53,0,4.55,2.9,-.12,6)
branch(-6.8,2.6,4.56,1.5,1.12,5)
branch(7.4,0,4,3.4,.1,6)
function fence(x,z,count,dx,dz){
 for(let i=0;i<count;i++){
 let h=.96+rnd()*.24
 box(x,h/2,z,.16,h,.16,wood,.15*rnd())
 box(x,h,z,.19,.09,.19,snow)
 for(let y of [.44,.84]){
 beam(x,y,z,x+dx,y,z+dz,.11,wood)
 beam(x,y+.08,z,x+dx,y+.08,z+dz,.06,snow,.12)
 }
 x+=dx;z+=dz
 }
}
fence(-7,3,6,.89,-.74);fence(4.4,3.3,6,.22,1)
for(let i=0;i<200;i++){
 let z=rnd()*13-5,x=pick([-1,1])*(3.35+rnd()*6)
 if(z<2&&x>0)continue
 let w=.13+rnd()*.95
 box(x,.16*w,z,w,w*.56,.8*w,pick(rocks))
 box(x,.45*w,z,w*.94,w*.14,.8*w,snow)
 for(let j=0;j<4;j++)box(x+.46,.14,z+j*.05,.026,rnd()*.58,.03,0x433444,rnd()-.5)
}
shadow(-2.26,6,1.68,.83)
flush()
// Lin Chong
setOrigin(-2.25,6,-.47)
let navy=0x192138,blue=0x334560,red=0xcb2222,gold=0xd38c48
for(let s of [-1,1]){
 let x=s*.255,z=-s*.19
 box(x,.17,z-.06,.26,.24,.48,0x141326)
 box(x,.55,z,.25,.65,.28,navy)
 for(let y of [.33,.42,.51,.6])box(x,y,z,.26,.034,.29,0x69667a)
 box(x,.88,z,.33,.54,.34,blue)
}
for(let i=0;i<7;i++){
 let x=(i-3)*.146
 box(x,.97,.03,.153,.73-Math.abs(x)*.47,.57,pick([blue,navy,0x293550]),x*.49)
 box(x,.68+Math.abs(x)*.4,.03,.156,.064,.59,0x786051,x*.49)
}
box(0,1.59,0,.78,.69,.53,blue)
box(0,1.29,0,.81,.17,.59,dark)
for(let i=-2;i<3;i++)box(i*.165,1.3,.309,.104,.094,.04,gold)
for(let s of [-1,1]){
 box(.46*s,1.66,0,.32,.52,.49,navy,.29*s)
 box(.47*s,1.86,0,.37,.23,.56,0x5d3431,.26*s)
 for(let y of [1.73,1.81,1.89])box(.48*s,y,0,.37,.036,.58,gold,.26*s)
}
beam(.57,1.48,0,.89,1.61,-.18,.22,navy)
box(.89,1.61,-.18,.18,.21,.21,0xcd8451)
box(-.61,1.29,0,.23,.32,.31,navy)
box(0,2.16,0,.51,.49,.48,0x1d1621)
box(.2,2.16,-.159,.2,.34,.28,0xd99562)
box(.261,2.13,-.042,.079,.13,.1,0xe7a168)
box(0,1.986,.02,.77,.22,.68,red)
box(-.09,2.068,.04,.7,.1,.64,0xf13b29)
for(let i=0;i<9;i++){
 let w=1.58-i*.155
 for(let j=-3;j<=3;j++){
 let d=w*Math.sqrt(1-(j/3.55)**2)
 box(0,2.35+i*.052,j*w/7,d,.062,w/7+.002,i===0?0x452120:pick([0xb07b49,0x885332,0xb38450,0x976237]))
 if((i>4||rnd()<.29)&&i>0)box(-.05,2.387+i*.052,j*w/7,d*.73,.02,w/7,snow)
 }
}
box(0,2.83,0,.28,.072,.29,snow)
// spear and tassel
beam(.49,.1,-.18,1.43,3.67,-.18,.061,0x8b4831)
for(let i=0;i<8;i++)box(1.405+i*.014,3.56+i*.055,-.18,.139-.014*i,.06,.08,0xe7faff)
for(let i=0;i<8;i++)box(1.36-.045*i,3.48-.049*i,-.18,.18-i*.012,.097,.11,i%3?red:0xf7351b)
box(1.39,3.53,-.18,.107,.13,.11,gold)
for(let i=0;i<12;i++){
 let x=-.51+i*.078,h=1.25-.048*i+.04*sin(i)
 box(x-.22,1.96-h/2,.415,.078,h,.093,[0x71162a,0xab1d29,0x961423,0x581627][i%4],-.38)
}
flush()
setOrigin()
let scarf=[]
for(let j=0;j<2;j++)for(let i=0;i<25;i++){
 box(0,0,0,.104,(j?.12:.2)*(1-i*.019),.068,pick(j?[red,0xa11221]:[0xfd3823,0xe5291d,red]))
 scarf.push(flush())
}
let disk=document.createElement('canvas');disk.width=disk.height=128
let dc=disk.getContext('2d'),grad=dc.createRadialGradient(64,64,0,64,64,64)
;[1,.5,.21,.08,.03,0].forEach((v,i)=>grad.addColorStop(i/5,'rgba(255,255,255,'+v+')'))
dc.fillStyle=grad;dc.fillRect(0,0,128,128)
let halo=new T.CanvasTexture(disk)
for(let [x,y,z,s,col] of glows){
 let sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 sprite.scale.set(s,s,1);sprite.position.set(x,y,z);scene.add(sprite)
}
let flakes=[]
for(let i=0;i<3;i++){
 let data=new Float32Array((3000-i*1170)*3)
 for(let j=0;j<data.length;j+=3)data.set([rnd()*38-19,rnd()*17-4,rnd()*32-20],j)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(data,3))
 let snowfield=new T.Points(geo,new T.PointsMaterial({size:[.024,.049,.072][i],color:0xe9faff,transparent:true,opacity:[.86,.78,.56][i],depthWrite:false}))
 scene.add(snowfield);flakes.push(geo.attributes.position)
}
let yaw=0,pitch=0,zoom=1,down,paused=false,t=0,last=0
function resize(){
 let ar=innerWidth/innerHeight
 camera.aspect=ar;camera.fov=ar<1.44?Math.min(67,43*Math.pow(1.44/ar,.65)):43
 camera.updateProjectionMatrix()
 let h=Math.min(innerHeight,520);renderer.setSize(Math.round(h*ar),h,false)
}
onresize=resize;resize()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,yaw,pitch]}
canvas.onpointermove=e=>{if(down){
 yaw=T.MathUtils.clamp(down[2]-(e.clientX-down[0])*.002,-.38,.38)
 pitch=T.MathUtils.clamp(down[3]+(e.clientY-down[1])*.002,-.1,.26)
}}
canvas.onpointerup=canvas.onpointercancel=()=>down=null
canvas.onwheel=e=>zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.82,1.66)
canvas.ondblclick=()=>{yaw=pitch=0;zoom=1}
function frame(ms){
 let dt=paused?0:Math.min(.06,(ms-last)*.001);last=ms;t+=dt
 let radius=14.85+Math.max(0,1.22-camera.aspect)*5.9
 camera.position.set(radius*sin(yaw),3.05+pitch*14+Math.max(0,1-camera.aspect)*4,radius*cos(yaw));camera.lookAt(0,2.85,0)
 bg.scale.setScalar(Math.max(1,Math.min(1.83,1.16/camera.aspect), camera.aspect/2.35));bg.position.x=Math.max(0,1-camera.aspect)*26-32*sin(yaw);bg.position.y=4-4*Math.max(0,1-camera.aspect)-35*pitch
 camera.zoom=zoom;camera.updateProjectionMatrix()
 scarf.forEach((m,k)=>{
 let j=k>=25?1:0,i=k%25,u=i*.091,dy=sin(u*4-t*4+j)*.13
 m.position.set(-2.47-u,2.01+(dy+.13-j*.25)*Math.min(1,u*2)+.12*u,6.3+.1*u)
 })
 flakes.forEach((attr,k)=>{
 let arr=attr.array
 for(let i=0;i<arr.length;i+=3){
 arr[i]-=dt*(1.54+k*.49+.66*sin(t*1.53+arr[i+1])+.52*cos(i))
 arr[i+1]-=dt*(1.29+k*.42+.38*sin(i))
 if(arr[i]<-19)arr[i]+=38
 if(arr[i+1]<-4)arr[i+1]+=17
 }
 attr.needsUpdate=true
 })
 renderer.render(scene,camera);requestAnimationFrame(frame)
}
frame(0)
// Local wind ambience
const [sound,motion,expand]=document.querySelectorAll('button')
function icon(el,title,path){
 el.title=title;el.setAttribute('aria-label',title)
 el.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
}
let audio,volume,audible=false
function controls(){
 icon(sound,audible?'关闭风声':'开启风声','M3 9h4l5-4v14l-5-4H3z '+(audible?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6'))
 icon(motion,paused?'继续动画':'暂停动画',paused?'M7 4l12 8-12 8z':'M8 5v14M16 5v14')
 icon(expand,document.fullscreenElement?'退出全屏':'全屏',document.fullscreenElement?'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')
}
sound.onclick=()=>{
 if(!audio){
 audio=new AudioContext()
 let src=audio.createBufferSource(),buf=audio.createBuffer(1,audio.sampleRate*8,audio.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 src.buffer=buf;src.loop=true
 let filter=audio.createBiquadFilter(),breeze=audio.createOscillator(),depth=audio.createGain()
 filter.type='lowpass';filter.frequency.value=510;breeze.frequency.value=.134;depth.gain.value=260
 breeze.connect(depth).connect(filter.frequency);breeze.start()
 volume=audio.createGain();volume.gain.value=0
 src.connect(filter).connect(volume).connect(audio.destination);src.start()
 }
 audio.resume();audible=!audible
 volume.gain.setTargetAtTime(audible?.41:0,audio.currentTime,.28);controls()
}
motion.onclick=()=>{paused=!paused;controls()}
expand.onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()
}
expand.hidden=!document.fullscreenEnabled
if(expand.hidden)expand.style.display='none'
document.onfullscreenchange=controls
controls()
