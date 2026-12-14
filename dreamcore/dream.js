'use strict';
const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,s=Math.sin,c=Math.cos;
let seed=885;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.06,420),r=new T.WebGLRenderer({antialias:true});
document.body.appendChild(r.domElement);
scene.fog=new T.FogExp2(0xefacc9,.0105);
scene.add(new T.HemisphereLight(0xffdcff,0xffa2c1,1.64));
function sun(col,k,x,y,z){let l=new T.DirectionalLight(col,k);l.position.set(x,y,z);scene.add(l)}
sun(0xffcfab,2.45,7,5,-4);sun(0xb7abff,.64,-5,3,6);
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group=(p,...a)=>add(p,new T.Group(),...a),world=group(scene);
let mats={};function mat(a){return a.isMaterial?a:mats[a]??=new T.MeshStandardMaterial({color:a,roughness:.53})}
function mesh(p,g,a,...v){return add(p,new T.Mesh(g,mat(a)),...v)}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,10),rod=new T.CylinderGeometry(1,1,1,12);
const bead=new T.IcosahedronGeometry(1,0), rib=new T.CylinderGeometry(1,1,1,5,1,true);
function shape(p,g,a,x,y,z,w,h,d){let m=mesh(p,g,a,x,y,z);m.scale.set(w,h,d);return m}
const box=(p,a,...v)=>shape(p,cube,a,...v),oval=(p,a,...v)=>shape(p,ball,a,...v),pole=(p,a,x,y,z,w,h)=>shape(p,rod,a,x,y,z,w,h,w);
function line(p,a,A,B,w){let u=V(...A),v=V(...B),m=shape(p,rib,a,...u.clone().lerp(v,.5).toArray(),w,u.distanceTo(v),w);m.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return m}
function curve(p,a,pts,w,n=24){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),n,w,7,false),a)}
function grid(p,a,n,m,f){let g=new T.BufferGeometry(),pos=[],uv=[],idx=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){pos.push(...f(i/n,j/m));uv.push(i/n,j/m);let k=j*(n+1)+i;if(i*j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mat(a).side=T.DoubleSide;return mesh(p,g,a)}
function texture(w,h,draw){let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t}
const basic=(map,o={})=>new T.MeshBasicMaterial({map,fog:false,...o});
let noiseData=Float32Array.from({length:65536},rand);
function noise(x,y){let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);let k=i+j*256,d=noiseData;return (d[k&65535]*(1-a)+d[k+1&65535]*a)*(1-b)+(d[k+256&65535]*(1-a)+d[k+257&65535]*a)*b}
function fb(x,y){let h=0;for(let k=1;k<=64;k*=2)h+=(noise(x*k,y*k)-.5)/k;return h}
const clamp=x=>Math.min(1,Math.max(0,x));
function pixels(w,h,f){return texture(w,h,(ctx)=>{let im=ctx.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)im.data.set(f(i/w,j/h),4*(j*w+i));ctx.putImageData(im,0,0)})}
let skyMap=pixels(2048,768,(u,v)=>{
let x=u*36,y=v*13,h=fb(x,y),q=clamp((v-.24)*2.65),cloud=clamp((h+v*1.8-.95)*7),light=clamp(.38+(h-fb(x+.055,y-.09))*3.8+h*.42),mist=clamp((v-.61)*6),g=rand()*4;
return [75+124*q,62+79*q,134+60*q].map((k,i)=>g+((k*(1-cloud)+cloud*([154,101,159][i]+light*[112,97,57][i]))*(1-mist)+[246,175,198][i]*mist)).concat(255)});
skyMap.wrapS=T.RepeatWrapping;skyMap.repeat.x=3;
let sky=mesh(scene,new T.CylinderGeometry(175,175,240,128,1,true),basic(skyMap,{side:T.BackSide}));sky.rotation.y=.6;sky.position.y=35;
let glowMap=texture(256,256,ctx=>{let g=ctx.createRadialGradient(128,128,0,128,128,128);[1,.62,.32,.14,.07,.03,0].forEach((a,i)=>g.addColorStop(i/6,'rgba(255,255,255,'+a+')'));ctx.fillStyle=g;ctx.fillRect(0,0,256,256)});
function glow(p,x,y,z,w,col,k=1){let m=add(p,new T.Sprite(new T.SpriteMaterial({map:glowMap,color:col,opacity:k,blending:T.AdditiveBlending,depthWrite:false,fog:false})),x,y,z);m.scale.set(w,w,1);return m}
let moonMap=pixels(768,768,(u,v)=>{let x=u*2-1,y=v*2-1,d=x*x+y*y,h=fb(x*5,y*5),b=clamp(.53+h*.84+x*.32+.17*d+.12*fb(x*18,y*18));return [180+109*b,110+117*b,175+49*b,255*clamp((1-d)*320)]});
let moon=add(scene,new T.Sprite(new T.SpriteMaterial({map:moonMap,fog:false})),44,54,-124);moon.scale.set(39,39,1);glow(scene,44,54,-123,86,0xff7999,.85);
let stars=[];for(let i=0;i<3800;i++){let a=rand()*pi*2;stars.push(120*s(a),rand()*96,120*c(a))}
let dust=(p,pos,size)=>add(p,new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)),new T.PointsMaterial({size,map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffcd95,fog:false})));
dust(scene,stars,.39);
const red=0x8a3036,dark=0x481d2c,gold=0xe19a54,tile=0x393349,stone=0xd5aea9;
const lamps=[],targets=[];
function lantern(p,x,y,z,k){
let l=group(p,x,y,z);l.scale.setScalar(k);
oval(l,new T.MeshStandardMaterial({color:0xff4059,emissive:0xff3652,emissiveIntensity:.86}),0,0,0,.77,.67,.77);
for(let i=0;i<14;i++){let a=i*pi/7;curve(l,0xd35249,[-1,-.65,0,.65,1].map(b=>[.782*c(b*1.23)*s(a),.67*s(b*1.23),.782*c(b*1.23)*c(a)]),.009,k>1?12:5)}
for(let b of [-1,1])pole(l,gold,0,b*.63,0,.24,.11);
pole(l,dark,0,1,0,.026,.73);pole(l,gold,0,-1,0,.018,.8);oval(l,gold,0,-1.32,0,.082,.1,.082);pole(l,red,0,-1.78,0,.061,.79);
for(let i=0;i<13;i++)pole(l,gold,.2*s(i*.49),-.86,.2*c(i*.49),.011,.34);
let halo=glow(l,0,-.11,.77,3.8,0xff7753,.82);glow(l,0,-.16,.78,1.1,0xffcd88,1);
lamps.push({l,halo});targets.push(l);
}
function roof(p,x,y,z,W,D,H){
let q=group(p,x,y,z);
function pt(a,b){let t=Math.abs(b),u=Math.abs(a);return [W*a*(.78+.22*t),H*((1-t)**2+.48*u**6+.26*u**10*t),D*b]}
for(let j of [-1,1]){
grid(q,tile,48,12,(u,v)=>pt(2*u-1,j*v));
let count=W<8?32:21;for(let i=-count;i<=count;i++){let a=i/count;for(let n=0;n<6;n++)line(q,0x615369,pt(a,j*n/6),pt(a,j*(n+1)/6),W*.009);shape(q,bead,gold,...pt(a,j),W*.009,W*.009,W*.009)}
for(let n=-24;n<24;n++){let A=pt(n/24,j),B=pt((n+1)/24,j);for(let h of [.14,.31])line(q,h<.2?dark:red,[A[0],A[1]-H*h,A[2]],[B[0],B[1]-H*h,B[2]],H*.096)}
}
for(let i=-20;i<20;i++)line(q,tile,pt(i/20,0),pt((i+1)/20,0),H*.09);
for(let j of [-1,1])for(let b of [-1,0,1]){let [X,Y,Z]=pt(j,b);curve(q,tile,[[X-j*.6,Y-.34,Z],[X,Y,Z],[X+j*.22,Y+.52,Z],[X,Y+.68,Z]],.13)}
}
function hall(p,x,y,z,w,h,d){
let q=group(p,x,y,z);
for(let b of [-1,1]){
for(let a of [-1,-.61,.61,1]){
let X=w*a,Z=b*d;pole(q,red,X,h/2,Z,.21,h);pole(q,stone,X,.21,Z,.34,.42);
for(let i=0;i<4;i++)box(q,i==2?gold:red,X,h-.42-i*.26,Z,1.96-i*.41,.22,1.2-i*.2);
}
for(let Y of [h,h-.42,h-1.31,.26,.6,1.09])box(q,Y==h?dark:red,0,Y,b*d,2*w+.5,.16,.21);
for(let i=-18;i<=18;i++){let X=i*w/18;box(q,red,X,h-.84,b*d,.079,.97,.1);box(q,red,X,.64,b*d,.079,.92,.1)}
box(q,red,0,h-.86,b*d,2*w,.09,.1)
}
roof(q,0,h+.39,0,w*1.37,d*1.67,2.7);
for(let a of [-1,1])lantern(q,a*w*1.15,h-1.04,d*1.38,.88);
}
function gate(x,z){
let p=group(world,x,0,z);
for(let b of [-1,1]){
grid(p,stone,46,1,(u,v)=>[b*(v?7.1:Math.sqrt(Math.max(0,4.65**2-(u*9-3)**2))),u*9,1]);
box(p,stone,b*5.89,4.5,0,2.55,9,2);
box(p,stone,b*2.45,8.4,0,5,1.2,2)
}
for(let j of [0,1]){let ring=mesh(p,new T.TorusGeometry(4.68+j*.26,j?.065:.17,10,96),j?gold:0x97757b,0,3,1.09)}
box(p,stone,0,9,0,14.6,.46,5);hall(p,0,9.2,0,6.45,5,2);
}
for(let i=0;i<4;i++)gate(9.5+i*2.68,-55-i*20);
for(let a of [-1,1])for(let i=0;i<3;i++)hall(world,9.5+a*(16+i*18),1,-59,9,8,1.5);
hall(world,26,10.8,-24,5.5,6,2);
hall(world,-20,0,24,8,7,3);gate(26,43);
let near=group(world,-8.79,0,-1.4);near.rotation.y=.26;near.scale.y=1.18;
for(let a of [-1,1]){
pole(near,red,a*5,4,0,.29,8.5);for(let j=0;j<3;j++)pole(near,stone,a*5,.17+j*.23,0,.52-.06*j,.23);
for(let j=0;j<6;j++)box(near,j%2?red:dark,a*5,7+j*.23,0,.5+j*.48,.22,.7+j*.28)
}
for(let y of [7.1,7.58,8.1])box(near,red,0,y,0,12,.34,.68);
roof(near,0,8.42,0,7.6,2.6,2.4);
mesh(near,new T.TorusGeometry(4.37,.16,12,96),red,0,3.38,0);
for(let i=-7;i<=7;i++){let t=i*.65,b=3.38+Math.sqrt(Math.max(0,19.1-t*t));box(near,red,t,(b+7.3)/2,0,.082,7.3-b,.13)}
for(let y=3;y<7.3;y+=.64)for(let a of [-1,1]){let t=Math.sqrt(Math.max(0,19.1-(y-3.38)**2));box(near,red,a*(5+t)/2,y,0,5-t,.084,.13)}
lantern(world,-2.34,7.76,-.2,1.22);
add(scene,new T.PointLight(0xff6737,19,8),-2.34,7.5,.4);
// The wet marble causeway
let marble=pixels(256,256,(x,y)=>{let a=fb(x*3,y*3),h=206+35*a+30*Math.abs(s(7*x+8*a))+rand()*12;return [h,h,h,255]});
let stones=[0x734f67,0xffd8ce].map(color=>new T.MeshStandardMaterial({map:marble,color,roughness:.22}));
function path(t){return -4.24+13.74*(1-Math.exp(-t*t/670))+.8*s(t*.23)*s(t*.056)}
let road=group(scene);
for(let j=-9;j<55;j++)for(let i=-3;i<3;i++)grid(road,stones[(i+j+20)%2],1,4,(u,v)=>{let t=(j+v)*1.18;return [path(t)+(i+u)*.97,.108,9-t]});
for(let a of [-1,1])curve(world,stone,Array.from({length:66},(_,i)=>[path(i*1.18-10)+a*2.91,.02,19-i*1.18]),.092,144);
// Threshold and ascending steps
let door=group(world,11.24,0,-4);door.rotation.y=.41;
for(let a of [-1,1]){box(door,stone,a*1.65,3,0,.32,6,.46);box(door,gold,a*1.49,3,.23,.048,6,.04);for(let y of [.3,2.1,5])box(door,gold,a*1.64,y,.25,.19,.24,.048)}
box(door,stone,0,6,0,3.62,.38,.46);
for(let i=0;i<19;i++)box(world,stone,11.9+i*.68,i*.24,-6-i*.72,2.28,.26,.74);
let chair=group(world,7.15,0,-1.9);chair.rotation.y=-.56;
for(let a of [-1,1])for(let b of [-1,1]){let h=b<0?2.82:1.67;pole(chair,dark,a*.85,h/2,b*.7,.067,h);pole(chair,gold,a*.85,.24,b*.7,.071,.063);box(chair,red,0,.86,b*.7,1.7,.1,.1)}
box(chair,dark,0,1,0,1.95,.17,1.64);box(chair,red,0,1.09,0,1.85,.035,1.54);
for(let a of [-1,1])curve(chair,dark,[[a*.85,1.7,-.7],[a*.85,1.64,.6],[a*.85,1.7,.93]],.065);
curve(chair,dark,[[-1.1,2.81,-.7],[0,2.91,-.7],[1.1,2.81,-.7]],.079);
box(chair,red,0,1.94,-.7,.49,1.8,.1);mesh(chair,new T.TorusGeometry(.16,.024,8,24),gold,0,2.22,-.63);
// Carve the face from a continuous surface
let bust=group(world,-10.32,7.55,-6.8);bust.rotation.set(.11,1.14,-.42,'ZXY');bust.scale.setScalar(1.22);
let alabaster=0xecd3ce;
function gauss(x,y){return Math.exp(-x*x-y*y)}
function face(a,y){
let t=Math.sqrt(Math.max(0,1-((y-.31)/3.55)**2)),x=2.61*t*s(a),z=2.72*t*c(a),X=Math.abs(x);
if(c(a)>0){
let ey=X-1.03,L=y-.18-.105*ey*ey;
z+=1.05*gauss(x/1.46,(y+2.57)/1.13)+.28*gauss(x/1.36,(y+1.54)/.89)
+.27*gauss((X-1.38)/.73,(y+.58)/.79)-.23*gauss(ey/.84,(y-.39)/.49)+.16*gauss(ey/.87,(y-.86)/.22)
+.26*gauss(ey/.58,L/.24)-.09*gauss(ey/.57,L/.045)
+.58*gauss(x/.275,y/.95)+.66*gauss(x/.38,(y+.68)/.33)+.31*gauss((X-.39)/.2,(y+.76)/.2)-.14*gauss((X-.29)/.12,(y+.87)/.07)
+.21*gauss(x/.57,(y+1.67)/.14)+.22*gauss(x/.64,(y+1.38+.065*gauss(x/.15,0))/.13)-.09*gauss(x/.76,(y+1.526)/.04);
}
return [x,y,z]}
grid(bust,alabaster,240,196,(u,v)=>face((u-.5)*2*pi,v*7.1-3.24));
for(let a of [-1,1]){
oval(bust,alabaster,a*2.45,-.1,0,.42,.77,.37);
for(let j of [0,1])curve(bust,j?0xc2a09f:0x95757d,Array.from({length:25},(_,i)=>{let x=.41+i*.052,y=j?.73+.19*s(pi*i/24):.18+.105*(x-1.03)**2;let pt=face(a*Math.asin(x/2.61),y);pt[2]+=.076;return pt}),j?.021:.016)
}
curve(bust,0xb27e85,Array.from({length:27},(_,i)=>{let pt=face((i-13)*.021,-1.526);pt[2]+=.08;return pt}),.023);
oval(bust,alabaster,0,-3.8,-.52,1.58,3.4,1.6);
for(let b of [-1,1])for(let i=0;i<16;i++){
let pts=[];for(let j=0;j<=20;j++){let t=j/20,a=b*(.06+2.47*t+.07*s(15*t+i*.35)),h=.97-.084*i+1.36*t+.085*s(t*15+i*.54),R=3.03+.17*s(i*4+9*t);pts.push([R*s(h)*s(a),.38+3.6*c(h),R*s(h)*c(a)])}
curve(bust,0xdabeb8,pts,.245);for(let j of [-1,1])curve(bust,alabaster,pts.map(([x,y,z])=>[x*1.065,y*1.055+j*.095,z*1.065]),.05)
}
let fish=[];
function koi(x,y,z,k,dir){
let q=group(scene,x,y,z);q.scale.set(k*dir,k,k);
let skin=pixels(512,256,(u,v)=>{let a=fb(7*u,4*v),d=clamp((a+.32*c(v*2*pi)-.16)*34),b=12*s(190*u+3*c(90*v))+rand()*15;return [244+b,226-136*d+b,209-145*d+b,255]});
let body=grid(q,new T.MeshStandardMaterial({map:skin}),70,40,(u,v)=>{let w=.75*Math.sqrt(s(pi*u))*(.5+u)+.18*(1-u);return [4.65*u-2,w*c(v*2*pi),.74*w*s(v*2*pi)]});
let fin=new T.MeshStandardMaterial({color:0xffbfac,transparent:true,opacity:.82});
grid(q,fin,24,20,(u,v)=>[-1.98-u*(1.04+.5*Math.abs(v*2-1)),(v-.5)*(.38+1.72*u),.03*s(v*62)+.28*u*u]);
for(let b of [-1,1]){
oval(q,gold,2.07,.064,b*.42,.178,.18,.061);oval(q,dark,2.09,.074,b*.46,.117,.124,.058);oval(q,0xffffff,2.12,.118,b*.51,.037,.037,.025);
grid(q,fin,20,10,(u,v)=>[1.17-u+.55*v,-.23-u*(.43+.35*s(pi*v)),b*(.4+u*.67+.025*c(41*v))]);
curve(q,0xecac85,[[2.59,-.11,0],[2.55,-.15,b*.21],[2.36,-.12,b*.31]],.026)
}
grid(q,fin,24,4,(u,v)=>[u*2.64-1.37-v*.28,.36+.25*u+(.18+.36*v)*s(pi*u),0]);
fish.push({q,x,y,z,dir,boost:0,parts:q.children.filter(o=>o.geometry.type==='BufferGeometry').map(o=>[o.geometry.attributes.position,o.geometry.attributes.position.array.slice()])});targets.push(q)
}
koi(3.18,12.6,-15,1.12,1);koi(-1.68,11,-23,1.04,-1);
const tvs=[];
function tv(x,z,k){
let q=group(scene,x,1.04*k,z);q.scale.setScalar(k);q.rotation.y=.45;
box(q,0x65505b,0,0,0,2.78,2.26,1.73);
for(let i=0;i<4;i++)box(q,[0xb18a74,0x392332,0xd79e73,0x261a30][i],0,.13,.88+i*.025,2.73-.102*i,1.95-.076*i,.07);
let screen=skyMap.clone();screen.repeat.set(.092,.22);screen.offset.set(.07,.37);
grid(q,basic(screen),28,24,(u,v)=>{let X=u*2-1,Y=v*2-1;return [1.16*X*(1-.088*Y**8),.82*Y*(1-.08*X**8)+.13,1+.17*(1-X*X)*(1-Y*Y)]});
for(let i=0;i<18;i++){box(q,dark,-1.12+.065*i,-.983,.886,.036,.15,.03);box(q,dark,-1.399,.58,i*.07-.68,.02,.51,.03)}
for(let b of [.79,1.06])oval(q,gold,b,-.98,.91,.093,.092,.07);glow(q,0,.1,1.19,3.1,0x9237fb,.37);
tvs.push({q,screen});targets.push(q)
}
tv(-6.6,4.6,1);tv(-11,-18,1.14);tv(-2.2,-35,.88);tv(14,-34,.97);
// A branching plum tree, with individually timed clusters
let limbs=[],blooms=[],wood=0x532e39;
function branch(start,dir,len,w,depth){
let u=V(...start),v=u.clone().addScaledVector(dir,len),mid=u.clone().lerp(v,.51).add(V((rand()-.5)*len*.32,0,(rand()-.5)*len*.29));
if(depth===5){mid.x=u.x-.44;mid.z=u.z+.16}
limbs.push([u,mid,w,(5-depth)*.29],[mid,v,w*.87,(5-depth)*.29+.145]);
if(depth<3)for(let i=0;i<3;i++)blooms.push([v.clone().lerp(mid,rand()).add(V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(.49)),.058+.137*rand(),1.2+rand()+.13*v.y]);
if(depth)for(let i=0;i<(depth%2?3:2);i++)branch(v.toArray(),dir.clone().add(V((rand()-.5)*2,rand()*1.5-.64,(rand()-.5)*1.8)).normalize(),len*(.59+rand()*.24),w*.64,depth-1)
}
for(let i=0;i<5;i++)branch([-6.5,0,-24],V(-.16,.99,0),3.8,.29,5);
for(let side of [-1,1]){
let pts=side<0?[[-8,2,6],[-7,3,6],[-6.3,3.83,6],[-5.54,3.75,6],[-4.64,4,6]]:[[8,8.4,6],[7,7.45,6],[6.45,7.3,6],[5.35,6.92,6],[4.93,7.02,6]];
curve(world,wood,pts,.05);
for(let i=0;i<16;i++){let P=V(...pts[1+i%4]).lerp(V(...pts[i%4]),rand()),Q=P.clone().add(V(rand()-.5,rand()-.34,rand()-.5));line(world,wood,P.toArray(),Q.toArray(),.022);blooms.push([P,.19+rand()*.14,rand()], [Q,.15+rand()*.2,rand()])}
}
let petGeo=new T.SphereGeometry(1,6,3),flowers=add(scene,new T.InstancedMesh(petGeo,new T.MeshStandardMaterial({roughness:.58}),blooms.length*6)),dummy=new T.Object3D();
flowers.frustumCulled=false;
let flowerData=[];
blooms.forEach(([p,w,t],i)=>{
let rot=new T.Quaternion().setFromEuler(new T.Euler(rand()*2.6-1.3,rand()*2-1,rand()*6));
for(let j=0;j<6;j++){
let a=j*1.257,idx=i*6+j;
flowers.setColorAt(idx,new T.Color(j==5?0xffc15a:[0xff91af,0xffcbcf,0xffb2ca,0xf87599][Math.floor(rand()*4)]));
flowerData.push([p,new T.Quaternion().setFromEuler(new T.Euler(0,-.35,a,'ZYX')).premultiply(rot),V(.49*w*c(a),.49*w*s(a),.16*w).applyQuaternion(rot),j==5?V(.23,.23,.23).multiplyScalar(w):V(.56,.32,.128).multiplyScalar(w),t])
}
});
let startBloom=0;
let tree=add(scene,new T.InstancedMesh(rib,mat(wood),limbs.length));
tree.frustumCulled=false;
function grow(t){
if(t<2.1){
limbs.forEach(([u,v,w,delay],i)=>{
let f=Math.max(.0001,clamp((t-delay)/.15));
dummy.position.copy(u).lerp(v,.5*f);
dummy.quaternion.setFromUnitVectors(V(0,1,0),v.clone().sub(u).normalize());
dummy.scale.set(w*f,u.distanceTo(v)*f,w*f);
dummy.updateMatrix();tree.setMatrixAt(i,dummy.matrix)
});
tree.instanceMatrix.needsUpdate=true;
}
flowerData.forEach(([p,q,o,w,d],i)=>{let f=clamp((t-d)*.94);f=.025+.975*f*f*(3-2*f);dummy.position.copy(p).addScaledVector(o,f);dummy.quaternion.copy(q);dummy.scale.copy(w).multiplyScalar(f);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix)});flowers.instanceMatrix.needsUpdate=true}
let petals=add(scene,new T.InstancedMesh(petGeo,mat(0xff9fb5),370));petals.frustumCulled=false;
let motes=[];for(let i=0;i<700;i++)motes.push(rand()*50-25,rand()*16,rand()*54-40);
let embers=dust(scene,motes,.09);
// Scattered banks of mist at different depths
let mistMap=pixels(256,256,(u,v)=>{
let x=u*2-1,y=v*2-1,f=fb(3*x+17,3*y+6),h=1-x*x-y*y+f*.36,
a=clamp(.51-.47*y+.2*x+.21*f+.26*Math.exp(-Math.abs(h)*7));
return [167+105*a,112+90*a,169+54*a,255*clamp(h*4)*clamp(2-2*(x*x+y*y))]});
function bank(x,y,z,w,h,n,opacity){
for(let i=0;i<n;i++){
let size=h*(.45+rand()*.96),p=add(scene,new T.Sprite(new T.SpriteMaterial({map:mistMap,transparent:true,opacity,depthWrite:false,fog:false})),x+w*(rand()-.5),y+rand()*h*.27,z+(rand()-.5)*h*.7);p.scale.set(size*1.38,size,1)
}}
bank(-11,-.85,-3.5,10,5.4,24,.81);
bank(-17,.2,-17,14,7,16,.74);
bank(29,.6,-19,30,10,29,.8);
bank(29,5,-31,19,9,15,.74);
bank(-6,-1.8,-42,36,9,20,.63);
for(let i=0;i<40;i++)bank(96*s(i*2.4),rand()*12,96*c(i*2.4),20,20,5,.86);
glow(scene,18,4,-17,28,0xff955c,.47);
glow(scene,3,3,-39,22,0xffbac9,.36);
scene.background=new T.Color(0x916daa);
let leaves=Array.from({length:370},(_,i)=>[rand()*32-16,rand()*17,rand()*34-23,.038+rand()*.09]);
let waveID=0,burst=0,desiredYaw=0,desiredPitch=0,zoom=30,night=0,phase=0;
function ripple(x,z){waves[waveID++%6].set(x,z,clock)}
function animate(t,dt){
let ease=1-Math.exp(-dt*9);
yaw+=(desiredYaw-yaw)*ease;pitch+=(desiredPitch-pitch)*ease;dist+=(zoom-dist)*ease;
if(t-startBloom<6)grow(t-startBloom);
sky.rotation.y=.6+t*.0016;
phase+=(night-phase)*dt;
sky.material.color.setRGB(1-phase*.65,1-phase*.71,1-phase*.29);
scene.fog.color.setRGB(.86-phase*.68,.414-phase*.329,.585-phase*.235);
moon.material.color.setRGB(1,1-.28*phase,1);
embers.position.y=s(t*.42);embers.rotation.y=.026*t;
lamps.forEach(({l,halo},i)=>{l.rotation.z=.052*s(t*1.3+i);halo.material.opacity=.78+.09*c(t*3+i)+phase*.22+Math.max(0,(l.userData.lit||0)-t)*.4});
fish.forEach(({q,dir,x,y,z,parts},i)=>{
let fast=Math.max(0,(q.userData.lit||0)-t);
q.position.set(x+dir*1.7*s(t*.26),y+.4*s(t*.62+i)+fast*.47,z+.72*s(t*.45));q.rotation.z=dir*(-.31+.1*s(t*.51));q.rotation.y=.17*s(t*.7);
for(let [attr,orig] of parts){for(let j=2;j<orig.length;j+=3){let u=(2.65-orig[j-2])/6;attr.array[j]=orig[j]+u*u*s(4*u-t*2.5-fast*6)*(.73+fast*.3)}attr.needsUpdate=true}
});
for(let {screen} of tvs)screen.offset.x+=dt*.003;
leaves.forEach(([x,y,z,w],i)=>{
let a=(y+t*.46)%17,b=i<145;
dummy.position.set(x+s(t*.66+i)*.74,b?.05+.013*s(i+t*2):17-a,z+.43*s(i+t*.5));dummy.rotation.set(b?.16:t+i,i+t*.34,b?.07:t*.68+i);dummy.scale.set(w,w*.21,w*.63);dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix)
});petals.instanceMatrix.needsUpdate=true;
if(t>burst){ripple(7.1,-1.9);burst=t+3.4}
}
// Batch repeated joinery and tiles by geometry and finish
function batch(root){
root.updateWorldMatrix(true,true);let sets={},inv=root.matrixWorld.clone().invert();
root.traverse(o=>{if(o.isMesh)(sets[o.geometry.uuid+o.material.uuid]??=[]).push(o)});
for(let items of Object.values(sets))if(items.length>1){
let {geometry,material}=items[0],m=new T.InstancedMesh(geometry,material,items.length);items.forEach((o,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()});root.add(m)}
}
// Combine static surfaces with matching materials into one vertex buffer.
function joinSurfaces(root){
root.updateWorldMatrix(true,true);
let byMaterial=new Map();
root.traverse(m=>{
if(!m.isMesh||m.isInstancedMesh)return;
if(!byMaterial.has(m.material))byMaterial.set(m.material,[]);
byMaterial.get(m.material).push(m)
});
for(let [material,objects] of byMaterial){
if(objects.length<2)continue;
let geo=new T.BufferGeometry(),indices=[],data={position:[],normal:[],uv:[]};
for(let o of objects){
let part=o.geometry.clone().applyMatrix4(o.matrixWorld),offset=data.position.length/3;
for(let i of part.index.array)indices.push(i+offset);
for(let key in data)for(let val of part.attributes[key].array)data[key].push(val);
o.removeFromParent()
}
geo.setIndex(indices);for(let key in data)geo.setAttribute(key,new T.Float32BufferAttribute(data[key],key==='uv'?2:3));
mesh(root,geo,material)
}}
batch(world);joinSurfaces(world);joinSurfaces(road);
for(let tv of tvs)batch(tv.q);
let rt=new T.WebGLRenderTarget(900,500),mirror=cam.clone(),clock=0;
let waves=Array.from({length:6},()=>V(0,0,-100)),water=mesh(scene,new T.PlaneGeometry(340,340),new T.ShaderMaterial({
uniforms:{tex:{value:rt.texture},time:{value:0},waves:{value:waves}},
vertexShader:`varying vec4 clip;varying vec3 wp;
void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=clip=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
fragmentShader:`uniform sampler2D tex;uniform float time;uniform vec3 waves[6];varying vec4 clip;varying vec3 wp;
float hash(vec2 p){return fract(sin(dot(mod(p,100.),vec2(127.1,311.7)))*43758.545);}
float n(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
void main(){
vec2 uv=clip.xy/clip.w*.5+.5;uv.y=1.-uv.y;
vec2 p=wp.xz;float t=time*.6;
float h=n(p*vec2(2,15)+t)+.46*n(p*vec2(6,45)-t)+.22*n(p*vec2(18,96)+t)+.6*n(p*vec2(.8,3)-t)-1.14;
for(int i=0;i<6;i++){float d=length(p-waves[i].xy);float age=time-waves[i].z;float a=d-2.*age;h+=sin(16.*a)*exp(-2.*abs(a)-.38*age)*2.6;}
float k=min(1.,18./clip.w);vec2 off=vec2(.009,.039)*h*k;
vec3 col=texture2D(tex,uv+off).rgb; col+=.17*col*col;
col=mix(col*vec3(.86,.77,.9),vec3(.22,.115,.23),.25)+vec3(.11,.034,.032)*k+vec3(1.,.55,.31)*smoothstep(.49,.89,h)*k;
gl_FragColor=vec4(mix(col,vec3(.87,.43,.61),smoothstep(40.,158.,clip.w)),1.);
#include <colorspace_fragment>
}`}));
water.rotation.x=-pi/2;
for(let stone of stones)stone.onBeforeCompile=shader=>{
shader.uniforms.reflection={value:rt.texture};
shader.vertexShader='varying vec4 projected;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nprojected=gl_Position;');
shader.fragmentShader='varying vec4 projected;uniform sampler2D reflection;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
vec2 rc=projected.xy/projected.w*vec2(.5,-.5)+.5;
outgoingLight=mix(outgoingLight,texture2D(reflection,rc).rgb,.39);
#include <opaque_fragment>`);
};
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=2*Math.atan(.427*Math.max(1,1.58/cam.aspect))*180/pi;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(1.6,devicePixelRatio,1920/Math.max(innerWidth,innerHeight)));r.setSize(innerWidth,innerHeight);rt.setSize(Math.round(Math.min(1400,innerWidth*.77)),Math.round(Math.min(1400,innerWidth*.77)/cam.aspect));mirror.projectionMatrix.copy(cam.projectionMatrix)}
onresize=resize;resize();
let yaw=0,pitch=0,dist=30,aim=V(0,4,-14),ray=new T.Raycaster();
function render(){
cam.position.copy(aim).add(V(dist*s(yaw)*c(pitch),dist*s(pitch)-1,dist*c(yaw)*c(pitch)));cam.lookAt(aim);
mirror.position.copy(cam.position);mirror.position.y*=-1;mirror.lookAt(aim.x,-aim.y,aim.z);
water.material.uniforms.time.value=clock;road.visible=water.visible=false;r.setRenderTarget(rt);r.render(scene,mirror);road.visible=water.visible=true;r.setRenderTarget(null);r.render(scene,cam)
}
let last=performance.now();
function tick(now){let dt=Math.min(.1,(now-last)*.001);clock+=dt;last=now;
animate(clock,dt);
render();requestAnimationFrame(tick)}
requestAnimationFrame(tick);
// Mouse, pen and two-finger navigation
let touches=new Map(),dragStart=null,pinch=0;
const limit=x=>Math.max(7,Math.min(56,x)),span=()=>{let [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)};
function reset(){desiredYaw=desiredPitch=0;zoom=30;startBloom=clock}
function tap(x,y){
ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam);
let hit=ray.intersectObjects([...targets,moon],true)[0];
if(hit){
let o=hit.object;while(o.parent&&!targets.includes(o)&&o!==moon)o=o.parent;
o.userData.lit=clock+2.55;
if(o===moon)night=1-night;
if(tvs.some(v=>v.q===o)){for(let tv of tvs)tv.screen.offset.x=rand();night=1-night}
if(lamps.some(v=>v.l===o))startBloom=clock;
return
}
let p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V());
if(p&&p.length()<130)ripple(p.x,p.z);else startBloom=clock
}
let el=r.domElement;
el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);touches.set(e.pointerId,e);dragStart=touches.size===1?e:null;if(touches.size===2)pinch=span()});
el.addEventListener('pointermove',e=>{
let prev=touches.get(e.pointerId);if(!prev)return;touches.set(e.pointerId,e);
if(touches.size===2){let d=span();zoom=limit(zoom*pinch/Math.max(1,d));pinch=d;return}
if(dragStart&&Math.hypot(e.x-dragStart.x,e.y-dragStart.y)>5)dragStart=null;
desiredYaw-=(e.x-prev.x)*.004;desiredPitch=Math.max(-.038,Math.min(1.33,desiredPitch+(e.y-prev.y)*.004))
});
el.addEventListener('pointerup',e=>{touches.delete(e.pointerId);if(dragStart)tap(e.x,e.y);dragStart=null});
el.addEventListener('pointercancel',e=>{touches.delete(e.pointerId);dragStart=null});
el.addEventListener('wheel',e=>{e.preventDefault();zoom=limit(zoom*Math.exp(Math.sign(e.deltaY)*.106))},{passive:false});
el.addEventListener('dblclick',reset);addEventListener('keydown',e=>{if(e.key==='Escape')reset()});
