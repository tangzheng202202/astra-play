const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const menu=$('#menu'),nav=$('nav'),audio=$('audio'),video=$('video'),modal=$('dialog')
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'))
nav.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded',false)}
audio.volume=.38
let music=false
$('#sound').onclick=async()=>{
 if(music)audio.pause()
 else await audio.play()
 music=!music
 $('#sound').setAttribute('aria-pressed',music)
 $('#state').textContent=music?'开':'关'
}
$('#watch').onclick=()=>{audio.pause();modal.showModal();video.currentTime=0;video.play()}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onclose=()=>{video.pause();if(music)audio.play()}

let step=0
const steps=all('#steps button')
steps.forEach((btn,i)=>btn.onclick=()=>{
 step=i
 steps.forEach(b=>b.setAttribute('aria-pressed',b===btn))
 $('#caption').textContent=['需求解析 · 4 个功能','代码生成 · focus.html','验证完成 · 可导出'][i]
 draw(0)
})
const fire=$('#fire'),mesh=$('#mesh'),home=$('#home')
const sparks=Array.from({length:175},()=>Array.from({length:5},Math.random))
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
let pitch=0,yaw=0,time=0,prev=0
mesh.onpointermove=e=>{
 const rect=mesh.getBoundingClientRect()
 pitch=((e.clientY-rect.top)/rect.height-.5)*1.9
 yaw=((e.clientX-rect.left)/rect.width-.5)*2.4
}
mesh.onpointerleave=()=>pitch=yaw=0
function fit(el){
 const d=Math.min(2,devicePixelRatio)
 el.width=el.clientWidth*d;el.height=el.clientHeight*d
 el.getContext('2d').scale(d,d)
}
function draw(dt){
 time+=dt
 if(home.getBoundingClientRect().bottom>0){
 const c=fire.getContext('2d'),w=fire.clientWidth,h=fire.clientHeight
 c.clearRect(0,0,w,h)
 for(const [u,v,z,s,r] of sparks){
 const a=(v+time*(.025+z*.065))%1
 const x=(w<761?u:.28+.78*u)*w+28*Math.sin(time*.6+v*33)+45*a
 const y=h*(.96-a*(w<761?.39:.84))
 c.globalAlpha=Math.sin(Math.PI*a)*(.52+.42*Math.sin(time*3+r*50))
 c.fillStyle=s>.65?'#ffb052':'#ff561c'
 c.beginPath();c.ellipse(x,y,.45+z*.65,.7+s*s*2,-.6,0,Math.PI*2);c.fill()
 }
 }
 const box=mesh.getBoundingClientRect()
 if(box.top>innerHeight||box.bottom<0)return
 const c=mesh.getContext('2d'),w=mesh.clientWidth,h=mesh.clientHeight
 c.clearRect(0,0,w,h)
 const a=.48*Math.sin(time*.72)+yaw,b=.23*Math.cos(time*.54)+pitch
 function point(i,r,z){
 const angle=i*2*Math.PI/3-Math.PI/2+z*.28
 const x=r*Math.cos(angle),y=r*Math.sin(angle)+.18
 const X=x*Math.cos(a)+z*Math.sin(a),Z=z*Math.cos(a)-x*Math.sin(a)
 const Y=y*Math.cos(b)-Z*Math.sin(b),depth=Z*Math.cos(b)+y*Math.sin(b)
 const k=Math.min(w,h)*.42/(1+depth*.22)
 return [w/2+X*k,h/2+Y*k]
 }
 c.globalCompositeOperation='lighter'
 for(let j=0;j<45;j++){
 let z=(j-22)*.013
 if(step===0)z+=.22*(Math.floor(j/15)-1)
 if(step===1)z*=2.2
 c.strokeStyle='rgba(255,89,20,'+(.15+.52*Math.pow(Math.cos(j*.08-time*1.5),10))+')'
 c.lineWidth=1
 for(let r of [1,.55]){
 c.beginPath()
 for(let i=0;i<4;i++)c.lineTo(...point(i,r,z))
 c.stroke()
 }
 for(let i=0;i<3;i++){
 c.beginPath();c.moveTo(...point(i,1,z));c.lineTo(...point(i,.55,z));c.stroke()
 }
 }
}
function resize(){fit(fire);fit(mesh);draw(0)}
window.addEventListener('resize',resize)
window.addEventListener('scroll',()=>{if(paused)draw(0)})
function tick(t){
 if(!paused&&t-prev>=16){draw(Math.min(.05,(t-prev)/1000));prev=t}
 requestAnimationFrame(tick)
}
function updateMotion(){
 document.body.classList.toggle('paused',paused)
 $('#motion').setAttribute('aria-label',paused?'播放动画':'暂停动画')
}
$('#motion').onclick=()=>{paused=!paused;updateMotion()}
updateMotion();resize();requestAnimationFrame(tick)

let color,html,url
for(const hex of ['#ff692b','#74c9ff','#c395ff','#7ee4b0']){
 const b=document.createElement('button')
 b.style.background=hex
 b.setAttribute('aria-label',{'#ff692b':'橙色','#74c9ff':'蓝色','#c395ff':'紫色','#7ee4b0':'绿色'}[hex])
 b.onclick=()=>{color=hex;all('#colors button').forEach(el=>el.setAttribute('aria-pressed',el===b))}
 $('#colors').append(b)
}
$('#colors button').click()
function display(code){
 $('iframe').hidden=code
 $('pre').hidden=!code
 $('#view').setAttribute('aria-pressed',!code)
 $('#source').setAttribute('aria-pressed',code)
}
$('#view').onclick=()=>display(false)
$('#source').onclick=()=>display(true)
function generate(){
 const input=$('#minutes')
 if(!input.reportValidity())return
 const mins=input.valueAsNumber
 html=`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>专注计时器</title>
<style>
 body{background:#131315;color:white;text-align:center;font:16px Arial,sans-serif;margin:0;display:grid;place-content:center;min-height:100vh}
 output{font:bold clamp(52px,16vw,90px) monospace;color:${color};display:block;margin:20px 0}
 button{background:#323235;color:white;border:0;border-radius:9px;padding:12px 24px;font-size:16px;cursor:pointer}
 button:first-child{background:${color};color:black}
</style>
<main>
 <div id="title">专注时间</div>
 <output></output>
 <div><button id="run">开始</button> <button id="reset">重置</button></div>
</main>
<script>
const total = ${mins} * 60
let remaining = total, timer, end
const run = document.querySelector('#run')
function show(){
 const pad = n => String(n).padStart(2,'0')
 document.querySelector('output').value =
   pad(Math.floor(remaining/60)) + ':' + pad(remaining%60)
 document.querySelector('#title').textContent = remaining ? '专注时间' : '专注完成'
}
function stop(){
 clearInterval(timer)
 timer = null
 run.textContent = '开始'
}
run.onclick = () => {
 if(timer){ stop(); run.textContent='继续'; return }
 if(!remaining) remaining=total
 show()
 end = Date.now() + remaining*1000
 run.textContent='暂停'
 timer=setInterval(()=>{
   remaining=Math.max(0,Math.ceil((end-Date.now())/1000))
   show()
   if(!remaining) stop()
 },100)
}
document.querySelector('#reset').onclick=()=>{
 stop()
 remaining=total
 show()
}
show()
</script>
</html>`
 $('iframe').srcdoc=html
 $('pre').textContent=html
 if(url)URL.revokeObjectURL(url)
 url=URL.createObjectURL(new Blob([html],{type:'text/html'}))
 $('#save').href=url
 display(false)
 $('#status').textContent='已生成 '+mins+' 分钟计时器，可预览或下载'
}
generate()
$('#status').textContent='本地模板演示，无需联网'
$('#build').onclick=generate
