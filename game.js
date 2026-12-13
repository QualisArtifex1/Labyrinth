import {makeCourse} from './courses.mjs'
import courses from './levels.json'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import maple from './maple.jpg'
import walnut from './walnut.jpg'
const $=id=>document.getElementById(id), pi=Math.PI, clamp=(x,l=-1,h=1)=>Math.min(h,Math.max(l,x)),R=.253;let H=.343
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
let noise=canvas(400,400)
for(let i=0;i<160000;i++){noise.fillStyle=Math.random()<.5?'black':'white';noise.globalAlpha=Math.random();noise.fillRect(i%400,i/400|0,1,1)}
$('felt').style.background='url('+noise.canvas.toDataURL()+')'
let renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(19,1,.1,120)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const board=new T.Group(),world=new T.Group();scene.add(world);world.add(board);board.position.set(-6.5,0,-4)
function mesh(g,m,x,y,z,p=board){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);o.castShadow=o.receiveShadow=true;return o}
const mat=o=>new T.MeshStandardMaterial(o),basic=color=>new T.MeshBasicMaterial({color})
function box(w,h,d,m,x,y,z,r=.02,p){return mesh(new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z,p)}
function cyl(r,h,m,x,y,z,p,n=48){return mesh(new T.CylinderGeometry(r,r,h,n),m,x,y,z,p)}
function texture(c){let t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function wood(url,vertical=false){let t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(vertical){t.center.set(.5,.5);t.rotation=pi/2}return t}
let dark=mat({map:wood(walnut),roughness:.39}),side=mat({map:wood(walnut,true),roughness:.39}),light=mat({map:wood(maple),color:0xe8c79c}),cross=mat({map:wood(maple,true),color:0xe8c79c}),black=mat({color:0x24150e}),gold=mat({color:0xeeba63,metalness:.54,roughness:.29})
let level=0,checkpoints=[],path=[[0,0],[3,0],[3,2],[1,2],[1,4],[4,4],[4,6],[2,6],[2,7],[6,7],[6,5],[8,5],[8,3],[6,3],[6,1],[8,1],[8,0],[11,0],[11,2],[10,2],[10,4],[12,4],[12,6],[10,6],[10,7],[8,7]]
let holes=[[4,0],[6,0],[12,0],[1,1],[9,1],[0,2],[5,2],[8,2],[2,3],[12,3],[0,4],[6,4],[9,4],[2,5],[5,5],[10,5],[0,6],[7,6],[12,7]].map(([x,z])=>[x+.5,z+.5])
let walls=[];const classic={route:path.map(([x,z])=>[x+.5,z+.5]),holes,markers:[1,3,5,7,9,11,13,15,17,19,21,23],checkpoints:[5,11,17]};const tray=new T.Group();board.add(tray)
function wall(x,z,w,d){walls.push([x,z,w/2,d/2]);box(w,.34,d,w>d?light:cross,x,.168,z,.018,tray)}
function batch(group,material){
let objects=group.children.filter(o=>o.material===material&&o.geometry&&!o.geometry.index)
if(objects.length<2)return
let combined=mergeGeometries(objects.map(o=>{o.updateMatrix();return o.geometry.applyMatrix4(o.matrix)}))
group.remove(...objects);mesh(combined,material,0,0,0,group)}
function row(z,...pairs){for(let i=0;i<pairs.length;i+=2)wall((pairs[i]+pairs[i+1])/2,z,pairs[i+1]-pairs[i]+.09,.115)}
function col(x,...pairs){for(let i=0;i<pairs.length;i+=2)wall(x,(pairs[i]+pairs[i+1])/2,.115,pairs[i+1]-pairs[i]+.09)}
const img=new Image();img.src=maple
// A transparent light ring sits on the wood so the printed number stays legible.
const halo=canvas(128,128)
const gradient=halo.createRadialGradient(64,64,0,64,64,64)
for(const [r,alpha] of [[0,0],[.31,.1],[.36,1],[.42,1],[.46,.67],[.67,.23],[1,0]])
  gradient.addColorStop(r,`rgba(255,255,255,${alpha})`)
halo.fillStyle=gradient;halo.fillRect(0,0,128,128)
const haloMap=texture(halo), haloGeometry=new T.PlaneGeometry(1.15,1.15)
const lights=[]
function setupLights(indices){
  for(const {ring} of lights){board.remove(ring);ring.material.dispose()}
  lights.length=0
  for(const i of indices){
    const [x,z]=path[i]
    const ring=mesh(haloGeometry,new T.MeshBasicMaterial({
      map:haloMap,color:checkpoints.includes(i)?0x60ffaf:0xffbb0a,
      transparent:true,depthWrite:false,toneMapped:false
    }),x,.008,z)
    ring.rotation.x=-pi/2
    ring.castShadow=ring.receiveShadow=ring.visible=false
    lights.push({i,ring,pulse:0,inside:false})
  }
}
function visitMarkers(){
  for(const light of lights){
    const {i,ring}=light
    const distance=Math.hypot(x-ring.position.x,z-ring.position.z)
    if(distance>.42)light.inside=false
    if(distance>.35||light.inside)continue
    light.inside=true
    light.pulse=1
    ring.visible=true
    if(checkpoints.includes(i))save=Math.max(save,i)
  }
}
function animateLights(dt){
  for(const light of lights){
    if(!light.pulse)continue
    light.pulse=Math.max(0,light.pulse-dt/.85)
    const t=light.pulse
    light.ring.scale.setScalar(1+.54*t)
    light.ring.material.opacity=.97+.03*t
    dirty=true
  }
}
function recordKey(){return level?'labyrinthSlalom'+level:'labyrinthBestV1'}
function loadLevel(id){
for(let o of tray.children){
o.geometry.dispose()
if(o.material!==light&&o.material!==cross){o.material.map?.dispose();o.material.dispose()}}
tray.clear();walls=[];level=id;prevX=-1;record=0
try{record=Number(localStorage[recordKey()])||0}catch{}
$('level').selectedIndex=id
$('again').textContent=id===3?'Play again':'Next level'
const data=id?makeCourse(courses[id-1],id):classic
path=data.route;holes=data.holes;H=.343+id*.014
checkpoints=data.checkpoints;setupLights(data.markers)
if(id){for(let [vertical,...pairs] of data.lines)(vertical?col:row)(...pairs)}
else{
row(1,0,3,4,6,10,11);row(2,1,3,4,5,7,10);row(3,2,6,7,9,11,13);row(4,2,4,6,8);row(5,0,4,5,7,9,12);row(6,1,4,7,11);row(7,0,2,3,6,7,10,11,12)
col(1,1,2,3,4,5,6);col(3,3,4);col(4,2,3);col(5,3,5,6,7);col(6,1,3,4,7);col(7,0,1,2,3,6,7);col(8,4,5);col(9,1,2,3,6);col(10,1,2,3,4);col(11,3,4);col(12,1,2,3,4,5,6)
}
batch(tray,light);batch(tray,cross)
let c=canvas(2600,1600);c.scale(200,200);c.drawImage(img,0,0,13,8)
for(let [x,z,w,d] of [...walls,[0,4,.02,4],[13,4,.02,4],[6.5,0,6.5,.02],[6.5,8,6.5,.02]]){
for(let i=1;i<=14;i++){let b=i*.012;c.fillStyle='rgba(66,27,5,'+(.058*(1-i/15))+')';c.beginPath();c.roundRect(x-w-b,z-d-b,2*w+2*b,2*d+2*b,b);c.fill()}}
let pts=path
c.strokeStyle='#85532c';c.lineWidth=.035;c.setLineDash([.073,.084]);c.lineCap='round';c.beginPath();c.moveTo(...pts[0])
for(let i=1;i<pts.length-1;i++)c.arcTo(...pts[i],...pts[i+1],.18)
c.lineTo(...pts.at(-1));c.stroke();c.setLineDash([])
function circle(x,z,r,fill){c.beginPath();c.arc(x,z,r,0,2*pi);c.fillStyle=fill;c.fill()}
c.textAlign='center';c.textBaseline='middle'
let n=0
for(let i of data.markers){
let [x,z]=pts[i];circle(x,z,.21,checkpoints.includes(i)?'#315e48':'#e7c58e');c.strokeStyle='#88542f';c.lineWidth=.022;c.stroke();c.fillStyle=checkpoints.includes(i)?'#fff4d4':'#6c391d';c.font='bold .258px Georgia';c.fillText(++n,x,z+.012)}
for(let [x,z,color] of [[...path[0],'#315e48'],[...path.at(-1),'#992f1f']]){circle(x,z,.403,color);circle(x,z,.352,'#ebcb95');circle(x,z,.31,color)}
c.font='bold .21px Arial';c.fillStyle='#35563b';if(!level)c.fillText('START',1.36,.28);c.fillStyle='#8d2b19';if(!level)c.fillText('FINISH',7.59,7.52)
c.save();c.translate(path.at(-1)[0]-8.5,path.at(-1)[1]-7.5)
c.fillStyle='#fff2cc';c.fillRect(8.35,7.32,.035,.37);for(let a=0;a<4;a++)for(let b=0;b<3;b++)if((a+b)%2===0)c.fillRect(8.38+.068*a,7.32+.063*b,.07,.065)
c.restore()
let inner=mat({color:0x4b2918,side:T.BackSide}),depth=basic(0x120b08);let shape=new T.Shape();shape.moveTo(0,0);shape.lineTo(13,0);shape.lineTo(13,8);shape.lineTo(0,8);shape.closePath()
for(let [x,z] of holes){
let p=new T.Path();p.absarc(x,z,H,0,pi*2,true);shape.holes.push(p)
circle(x,z,H+.027,'#ac7341');circle(x,z,H+.013,'#ffdfaa')
let tube=mesh(new T.CylinderGeometry(H,H,.52,48,1,true),inner,x,-.26,z,tray);tube.castShadow=false
cyl(H,.01,depth,x,-.19,z,tray)}
let geo=new T.ShapeGeometry(shape,24);geo.rotateX(pi/2)
let uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/13,1-uv.getY(i)/8)
let floor=mesh(geo,mat({map:texture(c),side:T.DoubleSide}),0,0,0,tray);floor.castShadow=false
walls.push([-.5,4,.5,5],[13.5,4,.5,5],[6.5,-.5,7,.5],[6.5,8.5,7,.5])
reset()}
for(let z of [-.34,8.34])box(14.36,1.09,.68,dark,6.5,-.12,z,.073)
for(let x of [-.34,13.34])box(.68,1.09,8.02,side,x,-.12,4,.062)
for(let x of [-.33,13.33])for(let z of [-.33,8.33]){
cyl(.131,.014,black,x,.425,z);cyl(.112,.024,gold,x,.436,z);box(.16,.01,.022,black,x,.449,z,.004).rotation.y=x+z}
for(let z of [-.13,8.13])box(12.99,.008,.019,gold,6.5,.426,z)
for(let x of [-.13,13.13])box(.019,.008,8.27,gold,x,.426,4)
function wheel(x,z,right){
let group=new T.Group();board.add(group);group.position.set(x,-.09,z);if(right)group.rotation.y=pi/2
let rotor=new T.Group();group.add(rotor)
function disc(r,h,m,pos,p=rotor){cyl(r,h,m,0,0,pos,p,80).rotation.x=pi/2}
disc(.29,.48,black,-.49,group);disc(.414,.09,gold,-.46,group);disc(.49,.67,gold,0)
for(let a of [-.34,.34])disc(.513,.065,gold,a)
for(let i=0;i<56;i++){let a=i*pi/28;box(.031,.035,.61,gold,.494*Math.sin(a),.494*Math.cos(a),0,.009,rotor).rotation.z=-a}
disc(.416,.028,black,.379);disc(.371,.03,dark,.396);disc(.111,.04,gold,.415)
box(.055,.025,.54,black,0,.517,0,.009,rotor)
batch(rotor,gold);return rotor}
let front=wheel(6.5,9.24,false),right=wheel(14.24,4,true)
let arrows=canvas(100,100)
arrows.lineWidth=8;arrows.strokeStyle='#efd09b';arrows.lineJoin='round';arrows.lineCap='round'
for(let i of [30,56]){arrows.beginPath();arrows.moveTo(i,20);arrows.lineTo(i+25,50);arrows.lineTo(i,80);arrows.stroke()}
for(let i of [-1,1])for(let f of [true,false]){
let o=mesh(new T.PlaneGeometry(.45,.45),new T.MeshBasicMaterial({map:texture(arrows),transparent:true,opacity:.83}),f?6.5+i*.87:14.24,0,f?9.24:4+i*.94)
o.rotation.x=-pi/2;o.rotation.z=(i===1?0:pi)-(f?0:pi/2);o.castShadow=false}
let shadow=canvas(1024,720);shadow.filter='blur(24px)';shadow.fillStyle='#000b';shadow.fillRect(72,66,880,580);shadow.filter='blur(7px)';shadow.fillRect(74,57,874,578)
let shade=mesh(new T.PlaneGeometry(17.6,11.6),new T.MeshBasicMaterial({map:texture(shadow),transparent:true,depthWrite:false}),.09,-.92,.12,scene);shade.rotation.x=-pi/2;shade.castShadow=false
scene.add(new T.HemisphereLight(0xfff7ea,0xffddb4,1.45))
let sun=new T.DirectionalLight(0xfff4e4,1.86);sun.position.set(-5,10,-4);scene.add(sun);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:.1,far:35});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00018;sun.shadow.normalBias=.008;sun.shadow.radius=3
let env=canvas(1024,512);env.fillStyle='#26201f';env.fillRect(0,0,1024,512);env.fillStyle='#c6c5be';env.fillRect(0,0,1024,130);env.fillStyle='white';for(let x of [50,100,150,570,620,670,720,810])env.fillRect(x,80,45,134)
let room=texture(env);room.mapping=T.EquirectangularReflectionMapping;scene.environment=room;scene.environmentIntensity=.33
let rt=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),cube=new T.CubeCamera(.06,30,rt);board.add(cube)
let ball=mesh(new T.SphereGeometry(R,64,40),new T.MeshBasicMaterial({envMap:rt.texture,combine:T.MixOperation,reflectivity:.96}),.5,R,.5)
let contact=canvas(128,128),gr=contact.createRadialGradient(64,64,1,64,64,64);gr.addColorStop(0,'#190900ed');gr.addColorStop(.46,'#250e0077');gr.addColorStop(1,'#260d0000');contact.fillStyle=gr;contact.fillRect(0,0,128,128)
let spot=mesh(new T.PlaneGeometry(.86,.86),new T.MeshBasicMaterial({map:texture(contact),transparent:true,depthWrite:false}),.5,.005,.5);spot.rotation.x=-pi/2;spot.castShadow=false
let x,z,vx,vz,ax,az,tx,tz,elapsed,started,won,fall,save,drops,record=0,last=0,dirty=true,keys=new Set(),pointers=new Map(),audio,muted=false,rollGain

function clock(t){let n=Math.floor(t);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function show(){ $('time').textContent=clock(elapsed);$('best').textContent=record?clock(record):'--:--'}
function clear(){keys.clear();pointers.clear();tx=tz=0}
function reset(full=true){
if(motion&&full)origin=null
if(full){elapsed=save=drops=0;started=won=false;$('msg').hidden=true}
for(const light of lights){
  light.inside=light.i===save
  light.pulse=0
  if(full||light.i>save)light.ring.visible=false
  light.ring.scale.setScalar(1)
  light.ring.material.opacity=.97
}
clear();[x,z]=path[save];vx=vz=ax=az=0;fall=null;dirty=true;show()}
function enable(){
if(muted)return
if(!audio){audio=new AudioContext();let buf=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),data=buf.getChannelData(0)
for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
let src=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.frequency.value=370;src.buffer=buf;src.loop=true;rollGain=audio.createGain();rollGain.gain.value=0;src.connect(filter).connect(rollGain).connect(audio.destination);src.start()}
if(audio.state==='suspended')audio.resume()}
function tone(freq,v,d=.1,delay=0){
if(muted||!audio)return
let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d)}
$('sound').onclick=()=>{muted=!muted;$('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14');$('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');enable();dirty=true}
$('restart').onclick=()=>reset()
$('again').onclick=()=>level<3?loadLevel(level+1):reset()
$('level').onchange=e=>{loadLevel(e.target.selectedIndex);e.target.blur()}
function resize(){
let w=innerWidth,h=innerHeight,small=w<=800||h<=560,top=small?54:82,bot=small?36:60
renderer.setPixelRatio(Math.min(devicePixelRatio,navigator.maxTouchPoints?1.5:2));renderer.setSize(w,h);cam.aspect=w/h
const wide=matchMedia('(pointer:coarse) and (min-aspect-ratio:19/10) and (max-height:560px)').matches
if(wide)top=bot=0
let dist=Math.max(16.7*3*h/(wide?w*.675:w),10.95*3*h/(h-top-bot))
cam.position.set(.24,.91*dist,.414*dist);cam.lookAt(.24,0,.32);cam.far=dist+40;cam.setViewOffset(w,h,0,(bot-top)/2,w,h);cam.updateProjectionMatrix();cam.updateMatrixWorld();dirty=true}
window.onresize=resize;resize()
function screen(o){let p=o.getWorldPosition(new T.Vector3()).project(cam);return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]}
let motion=false,origin=null,reading=null,guard,timer
function notice(message){
clearTimeout(timer);$('notice').hidden=false;$('notice').textContent=message
timer=setTimeout(()=>$('notice').hidden=true,4000)}
function recenter(){
clear();origin=motion?reading:null
if(motion)notice('Centered. Tilt gently to roll.')}
function stopMotion(message){
clearTimeout(guard);window.removeEventListener('deviceorientation',sense)
motion=false;reading=origin=null;clear()
$('tilt').textContent='Phone tilt';$('tilt').setAttribute('aria-pressed','false');$('center').textContent='Level'
notice(message)}
function sense(e){
if(!motion||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma)||document.hidden)return
const angle=window.screen.orientation?.angle??window.orientation??0
const a=angle*pi/180,b=e.beta*pi/180,g=e.gamma*pi/180
let u=Math.sin(g)*Math.cos(b),v=Math.sin(b)
reading={angle,x:u*Math.cos(a)+v*Math.sin(a),z:v*Math.cos(a)-u*Math.sin(a)}
if(!origin||origin.angle!==angle){
clearTimeout(guard);origin=reading;clear()
$('tilt').textContent='Tilt on';$('center').textContent='Recenter'
notice('Tilt gently to roll. Tap Recenter to adjust your grip.');return}
if(won||fall)return
let map=t=>clamp(Math.sign(t)*Math.max(0,Math.abs(t)-.024)/.23)
tx=map(reading.x-origin.x);tz=map(reading.z-origin.z)}
$('center').onclick=recenter
$('tilt').onclick=async()=>{
if(motion)return stopMotion('Drag either wheel or the board to steer.')
const D=window.DeviceOrientationEvent
if(!window.isSecureContext||!D)return notice('Tilt needs a motion sensor and a secure browser page. Drag to steer.')
$('tilt').disabled=true
try{
if(typeof D.requestPermission==='function'&&await D.requestPermission()!=='granted')return notice('Motion permission denied. Drag to steer.')
enable();clear();motion=true;origin=reading=null
$('tilt').textContent='Connecting…';$('tilt').setAttribute('aria-pressed','true')
guard=setTimeout(()=>stopMotion('No sensor readings. Open over HTTPS or drag to steer.'),4000)
window.addEventListener('deviceorientation',sense)
}catch{stopMotion('Motion unavailable. Open over HTTPS or drag to steer.')}
finally{$('tilt').disabled=false}}
document.addEventListener('visibilitychange',()=>{if(motion){origin=reading=null;clear()}})

let cv=$('view')
function input(e){
let [fx,fy]=screen(front),[rx,ry]=screen(right),s=(rx-fx)/7.74
return {x:e.clientX,y:e.clientY,s,mode:Math.hypot(e.clientX-fx,e.clientY-fy)<Math.max(30,s*1.05)?'x':Math.hypot(e.clientX-rx,e.clientY-ry)<Math.max(30,s*1.05)?'z':'both'}}
cv.onpointerdown=e=>{if(won||fall||motion)return;enable();cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,input(e));cv.style.cursor='grabbing'}
cv.onpointermove=e=>{let p=pointers.get(e.pointerId);if(!p){let m=input(e).mode;cv.style.cursor=m==='x'?'ew-resize':m==='z'?'ns-resize':'grab';return}
let range=Math.max(48,1.42*p.s)
if(p.mode!=='z')tx=clamp(tx+(e.clientX-p.x)/range)
if(p.mode!=='x')tz=clamp(tz+(e.clientY-p.y)/range)
p.x=e.clientX;p.y=e.clientY}
cv.onlostpointercapture=cv.onpointerup=cv.onpointercancel=e=>{let p=pointers.get(e.pointerId);if(!p)return;pointers.delete(e.pointerId);cv.style.cursor='grab'}
window.onblur=()=>{keys.clear();pointers.clear();if(rollGain)rollGain.gain.value=0}
window.onkeydown=e=>{if(e.target===$('level')||e.metaKey||e.ctrlKey||e.altKey)return;let k=e.key.toLowerCase();if(k==='r')reset()
if(!['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d',' '].includes(k))return;e.preventDefault();enable();if(k===' ')recenter();else if(!motion&&!e.repeat&&!won&&!fall){
keys.add(k)
if(k==='arrowright'||k==='d')tx=clamp(tx+.08)
if(k==='arrowleft'||k==='a')tx=clamp(tx-.08)
if(k==='arrowdown'||k==='s')tz=clamp(tz+.08)
if(k==='arrowup'||k==='w')tz=clamp(tz-.08)
}}
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
const key=(a,b)=>Number(keys.has(a)||keys.has(b))

function tick(dt){
if(won)return
tx=clamp(tx+dt*1.35*(key('d','arrowright')-key('a','arrowleft')))
tz=clamp(tz+dt*1.35*(key('s','arrowdown')-key('w','arrowup')))
let u=tx,v=tz
if(!started&&!u&&!v)return
started=true;elapsed+=dt
if(fall){fall.t+=dt;x+=(fall.x-x)*dt*16;z+=(fall.z-z)*dt*16;if(fall.t>.83)reset(false);return}
ax+=(u-ax)*dt*(u?8:14);az+=(v-az)*dt*(v?8:14)
let speed=Math.hypot(vx,vz),drag=Math.max(0,1-dt*(2.62+.73/Math.max(.001,speed)))
vx=vx*drag+ax*dt*10.8;vz=vz*drag+az*dt*10.8
x+=vx*dt;z+=vz*dt
for(let [a,b,w,h] of walls){
let dx=x-clamp(x,a-w,a+w),dz=z-clamp(z,b-h,b+h),d=Math.hypot(dx,dz)
if(d>=R||!d)continue
dx/=d;dz/=d;x+=(R-d)*dx;z+=(R-d)*dz
let hit=dx*vx+dz*vz
if(hit<0){vx-=1.24*hit*dx;vz-=1.24*hit*dz;if(hit<-.45){tone(265+Math.random()*50,Math.min(.13,-hit*.038));tone(950,.015,.036)}}}
for(let [a,b] of holes){
let d=Math.hypot(x-a,z-b)
if(d<H-(level ? .035 : .088)){fall={x:a,z:b,t:0};drops++;clear();tone(158,.15,.18,.12);tone(84,.14,.28,.24);break}
if(d<H){vx+=(a-x)*dt*21;vz+=(b-z)*dt*21}}
if(!fall)visitMarkers()
if(Math.hypot(x-path.at(-1)[0],z-path.at(-1)[1])<.325){
won=true;clear();if(!record||elapsed<record){record=elapsed;try{localStorage[recordKey()]=record}catch{}}
$('msg').hidden=false;$('result').textContent=clock(elapsed)+'  ·  '+drops+' fall'+(drops===1?'':'s');[523,659,784,1047].forEach((f,i)=>tone(f,.07,.52,i*.11))}
dirty=true}
let prevX=-1,prevZ=-1
function loop(t){
requestAnimationFrame(loop)
let dt=Math.min(.12,(t-last)/1000);last=t
if(document.hidden)return
animateLights(dt)
if(started&&!won&&!fall&&!dirty&&!keys.size&&!tx&&!tz&&Math.abs(ax)+Math.abs(az)+Math.abs(vx)+Math.abs(vz)<.00001){
elapsed+=dt;if($('time').textContent!==clock(elapsed))show();return}
while(dt>0){let d=Math.min(dt,1/180);tick(d);dt-=d}
if(fall)dirty=true
if(!dirty)return;dirty=false;show()
if(rollGain)rollGain.gain.setTargetAtTime(muted||won||fall?0:Math.min(.14,Math.hypot(vx,vz)*.035),audio.currentTime,.035)
world.rotation.set(az*.077,0,-ax*.077);front.rotation.z=-ax*2.4;right.rotation.z=az*2.4
ball.position.set(x,R-(fall?Math.min(1.2,fall.t**2*15):0),z);spot.position.set(x,.004,z);spot.visible=!fall
ball.visible=!fall||fall.t<.22
if(ball.visible&&Math.hypot(x-prevX,z-prevZ)>.085){
prevX=x;prevZ=z;cube.position.copy(ball.position);ball.visible=spot.visible=false;scene.background=room;renderer.shadowMap.enabled=false;cube.update(renderer,scene);renderer.shadowMap.enabled=true;scene.background=null;ball.visible=true;spot.visible=!fall}
renderer.render(scene,cam)}
img.decode().then(()=>{loadLevel(0);$('level').disabled=false;requestAnimationFrame(loop)})
