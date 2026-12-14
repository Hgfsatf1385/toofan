const T=THREE,$=id=>document.getElementById(id),R=(a,b)=>a+Math.random()*(b-a),V=(x,y,z)=>new T.Vector3(x,y,z);
// name, damage, delay, magazine, spread, range, pellets, pitch
const GUNS=[['کلت شهاب',22,.3,12,.025,60,1,1800],['مسلسل زنبور',17,.07,35,.045,50,1,2400],['تفنگ البرز',31,.12,30,.025,130,1,1100],['تفنگ سهند',26,.09,30,.018,130,1,1500],['شکاری تندر',14,.9,5,.09,30,8,600],['نیمه‌خودکار دنا',48,.35,15,.01,200,1,900],['تک‌تیر عقاب',95,1.4,5,.002,280,1,500],['تیربار کوه',27,.085,90,.04,110,1,800]].map(g=>({n:g[0],d:g[1],t:g[2],m:g[3],s:g[4],r:g[5],p:g[6],f:g[7]}));
const scene=new T.Scene();scene.background=new T.Color('#9cc4d8');scene.fog=new T.Fog('#9cc4d8',80,300);
const cam=new T.PerspectiveCamera(65,innerWidth/innerHeight,.1,600);cam.rotation.order='YXZ';
const ren=new T.WebGLRenderer({antialias:true});ren.setSize(innerWidth,innerHeight);ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;document.body.prepend(ren.domElement);
scene.add(new T.HemisphereLight('#dff0ff','#556b3a',.8));const sun=new T.DirectionalLight('#fff0d0',.9);sun.position.set(60,120,40);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-160,right:160,top:160,bottom:-160,far:300});sun.shadow.mapSize.set(2048,2048);scene.add(sun);
const mats={},mat=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
function mesh(g,c,x,y,z,p=scene){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
mesh(new T.PlaneGeometry(320,320),'#6f8f46',0,0,0).rotation.x=-Math.PI/2;
box(320,.05,7,'#77706a',0,.03,0);box(7,.05,320,'#77706a',0,.04,0);
const walls=[];
function wall(x,z,w,d,h,c){box(w,h,d,c,x,h/2,z);walls.push(new T.Box3(V(x-w/2,0,z-d/2),V(x+w/2,h,z+d/2)))}
for(let i=0;i<22;i++){let x=R(-130,130),z=R(-130,130);if(Math.abs(x)<12||Math.abs(z)<12)continue;const c=['#c9b79c','#a8654f','#8d9aa3'][i%3];
wall(x,z-5,10,.4,4,c);wall(x-5,z,.4,10,4,c);wall(x+5,z,.4,10,4,c);wall(x-3.25,z+5,3.5,.4,4,c);wall(x+3.25,z+5,3.5,.4,4,c);box(11,.4,11,'#5a3b32',x,4.2,z)}
for(let i=0;i<40;i++)wall(R(-140,140),R(-140,140),2,2,1.3,'#8a6a3f');
for(let i=0;i<220;i++){const x=R(-150,150),z=R(-150,150);wall(x,z,.7,.7,3,'#6b4a2f');mesh(new T.ConeGeometry(2.2,5,7),'#2f5d34',x,5,z)}
function blocked(x,z){return walls.some(b=>x>b.min.x-.4&&x<b.max.x+.4&&z>b.min.z-.4&&z<b.max.z+.4)}
function move(o,dx,dz){const p=o.g.position;if(p.y>2||!blocked(p.x+dx,p.z))p.x=T.MathUtils.clamp(p.x+dx,-155,155);if(p.y>2||!blocked(p.x,p.z+dz))p.z=T.MathUtils.clamp(p.z+dz,-155,155)}
function wallDist(o,d,max){const ray=new T.Ray(o,d),q=V();for(const b of walls)if(ray.intersectBox(b,q))max=Math.min(max,q.distanceTo(o));return max}
function human(c){const g=new T.Group();
for(const s of[-.18,.18]){box(.26,.8,.3,c.pants,s,.4,0,g);box(.2,.7,.22,c.shirt,s*2.4,1.15,0,g)}
box(.65,.75,.36,c.shirt,0,1.18,0,g);box(.5,.55,.22,'#4a4032',0,1.2,.28,g);
mesh(new T.SphereGeometry(.23,12,10),c.skin,0,1.75,0,g);mesh(new T.SphereGeometry(.27,12,8,0,7,0,1.5),c.helm,0,1.8,0,g);
box(.1,.14,.9,'#222',.25,1.15,-.45,g);scene.add(g);return g}
const look=()=>({skin:$('skin').value,shirt:$('shirt').value,pants:$('pants').value,helm:$('helm').value});
try{const s=JSON.parse(localStorage.getItem('look'));for(const k in s)$(k).value=s[k]}catch(e){}
let me={g:human(look()),hp:100};
$('menu').oninput=()=>{scene.remove(me.g);me.g=human(look());try{localStorage.setItem('look',JSON.stringify(look()))}catch(e){}};
// ---------- lobby ----------
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const stats=load('stats',{games:0,wins:0,kills:0}),opts=load('opts',{nick:'',sv:1,mv:1,sens:1});let inMusic=false;
for(const k in opts){$(k).value=opts[k];$(k).addEventListener('input',()=>{opts[k]=k=='nick'?$(k).value:+$(k).value;save('opts',opts)})}
$('stats').textContent='بازی: '+stats.games+' | برد: '+stats.wins+' | کشته: '+stats.kills;
for(const b of document.querySelectorAll('#side button'))b.onclick=()=>{for(const p of document.querySelectorAll('.panel'))p.style.display=p.id==b.dataset.p&&p.style.display!='block'?'block':'none';tone(600,.06,.15)};
const stage=mesh(new T.CylinderGeometry(1.3,1.5,.3,32),'#14313b',0,99.85,0),trim=mesh(new T.TorusGeometry(1.35,.05,8,40),'#f2b134',0,100,0);trim.rotation.x=Math.PI/2;
$('go').onclick=()=>{$('go').disabled=true;for(const p of document.querySelectorAll('.panel'))p.style.display='none';let n=3;const next=()=>{if(!n)return startMatch();$('count').textContent=n--;tone(520,.15,.25);setTimeout(next,800)};next()};
// ---------- audio: all synthesized ----------
let ac,noise,nextNote=0,step=0;
function initAudio(){ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R(-1,1);nextNote=ac.currentTime;setInterval(music,100)}
initAudio();
function tone(f,len,vol,type='square',at=ac.currentTime,end=f){vol*=inMusic?opts.mv:opts.sv;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+len);g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+len);o.connect(g).connect(ac.destination);o.start(at);o.stop(at+len)}
function burst(f,len,vol,at=ac.currentTime){vol*=inMusic?opts.mv:opts.sv;const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;l.frequency.value=f;g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.001,at+len);s.connect(l).connect(g).connect(ac.destination);s.start(at);s.stop(at+len)}
function shotSound(g,v){if(v<.02)return;burst(g.f*2,.08+g.d/400,v);tone(g.f/8,.12,v*.6,'sawtooth',ac.currentTime,30)}
function music(){inMusic=true;while(nextNote<ac.currentTime+.3){const root=[110,87.3,130.8,98][(step>>4)%4],quiet=running?.35:1;
tone(root*[2,3,4,3,2.4,3,4,6][step%8],.22,.05*quiet,'triangle',nextNote);if(step%8==0)tone(root/2,1.2,.09*quiet,'sawtooth',nextNote);
if(step%4==0)tone(120,.15,.2*quiet,'sine',nextNote,40);if(step%4==2)burst(5000,.05,.06*quiet,nextNote);nextNote+=.2;step++}inMusic=false}
document.addEventListener('visibilitychange',()=>ac&&(document.hidden?ac.suspend():ac.resume()));
// ---------- match ----------
let running=false,yaw=0,pitch=0,vy=0,crouch=0,ads=false,firing=false,cool=0,rel=0,meds=1,kills=0,msg='',msgT=0,zone=210,zt=0,stepT=0,jx=0,jy=0,cur=0;
let inv=[{i:0,a:12,r:36}];const bots=[],loot=[];let chute;
const ring=new T.Mesh(new T.CylinderGeometry(1,1,60,64,1,true),new T.MeshBasicMaterial({color:'#3aa0ff',transparent:true,opacity:.22,side:T.DoubleSide}));ring.visible=false;scene.add(ring);
const say=t=>{msg=t;msgT=3};
function addLoot(x,z,type){const m=box(type<0?.6:1.1,.3,type<0?.6:.35,type<0?'#e04b4b':'#f2b134',x,.4,z);loot.push({m,type})}
function startMatch(){scene.remove(stage,trim);$('menu').style.display='none';$('hud').style.display='block';running=true;ring.visible=true;
me.g.position.set(R(-90,90),60,R(-90,90));chute=mesh(new T.SphereGeometry(2.5,12,6,0,7,0,1.4),'#d9542f',0,2.2,0,me.g);
for(let i=0;i<24;i++){const g=human({skin:'#c68e68',shirt:['#7a3b35','#38506e','#6d6a3a','#514060'][i%4],pants:'#333',helm:'#444'});do g.position.set(R(-130,130),0,R(-130,130));while(blocked(g.position.x,g.position.z));bots.push({g,hp:100,w:GUNS[i%6],cool:R(2,4),think:0,foe:null,tx:0,tz:0,name:'بات '+(i+1)})}
for(let i=0;i<60;i++){let x,z;do{x=R(-130,130);z=R(-130,130)}while(blocked(x,z));addLoot(x,z,i%4?1+i%7:-1)}
say('فرود بیا و اسلحه پیدا کن')}
function hurt(t,d,by){if(t.hp<=0)return;t.hp-=d;if(t==me){burst(400,.15,.4);if(t.hp<=0)finish(false)}else if(t.hp<=0){scene.remove(t.g);addLoot(t.g.position.x,t.g.position.z,GUNS.indexOf(t.w));if(by==me){kills++;say('حذف شد: '+t.name);tone(700,.2,.2,'square',ac.currentTime,1400)}if(bots.every(b=>b.hp<=0))finish(true)}}
function finish(win){if(!running)return;running=false;firing=false;stats.games++;stats.kills+=kills;if(win)stats.wins++;save('stats',stats);[0,4,7,12].forEach((n,i)=>tone((win?440:220)*2**((win?n:-n)/12),.4,.2,'triangle',ac.currentTime+i*.18));
$('end').style.display='block';$('end').innerHTML=(win?'🏆 تو آخرین نفر هستی!':'حذف شدی، رتبه '+(bots.filter(b=>b.hp>0).length+1))+'<br>کشتن‌ها: '+kills+'<br><button id="go" onclick="location.reload()">بازی دوباره</button>'}
function shoot(){const w=inv[cur],g=GUNS[w.i];if(cool>0||rel>0||me.g.position.y>1.5)return;if(!w.a)return reload();w.a--;cool=g.t;shotSound(g,.35);
const o=cam.position.clone(),aim=cam.getWorldDirection(V());
for(let p=0;p<g.p;p++){const s=g.s*(ads?.4:1)*(crouch?.7:1),d=aim.clone().add(V(R(-s,s),R(-s,s),R(-s,s))).normalize(),ray=new T.Ray(o,d);let best=wallDist(o,d,g.r),hit,head;
for(const b of bots){if(b.hp<=0)continue;const q=b.g.position;for(const[y,r,h]of[[1.75,.3,true],[1.05,.55,false],[.45,.4,false]]){const c=V(q.x,q.y+y,q.z),k=c.distanceTo(o);if(k<best&&ray.distanceSqToPoint(c)<r*r){best=k;hit=b;head=h}}}
if(hit){hurt(hit,g.d*(head?2.2:1),me);tone(head?1800:1000,.05,.15)}const l=new T.Line(new T.BufferGeometry().setFromPoints([me.g.position.clone().add(V(0,1.2,0)),ray.at(best,V())]),new T.LineBasicMaterial({color:'#ffe08a'}));scene.add(l);setTimeout(()=>{scene.remove(l);l.geometry.dispose()},50)}
pitch+=g.d/6000}
function reload(){const w=inv[cur];if(rel>0||!w.r||w.a==GUNS[w.i].m)return;rel=2;tone(300,.08,.2);tone(500,.08,.2,'square',ac.currentTime+1.7)}
function botAI(b,dt){const p=b.g.position;b.think-=dt;b.cool-=dt;
if(b.think<=0){b.think=R(.6,1.2);let best=45;b.foe=null;for(const t of[me,...bots]){if(t==b||t.hp<=0||t.g.position.y>3)continue;const d=p.distanceTo(t.g.position);if(d<best){const a=p.clone().add(V(0,1.5,0)),v=t.g.position.clone().add(V(0,1.2,0)).sub(a).normalize();if(wallDist(a,v,d)>=d-.5){best=d;b.foe=t}}}
if(Math.hypot(p.x,p.z)>zone*.8){b.tx=R(-10,10);b.tz=R(-10,10)}else if(Math.random()<.3){b.tx=p.x+R(-30,30);b.tz=p.z+R(-30,30)}}
let dx=b.tx-p.x,dz=b.tz-p.z;const f=b.foe;
if(f&&f.hp>0){dx=f.g.position.x-p.x;dz=f.g.position.z-p.z;const d=Math.hypot(dx,dz);b.g.rotation.y=Math.atan2(-dx,-dz);
if(b.cool<=0){b.cool=b.w.t*2+R(.3,.9);shotSound(b.w,.3*Math.max(0,1-p.distanceTo(me.g.position)/90));if(Math.random()<.45-d/140)hurt(f,b.w.d*.45,b)}if(d<15)return}
else if(Math.hypot(dx,dz)>1)b.g.rotation.y=Math.atan2(-dx,-dz);else return;
const l=Math.hypot(dx,dz)||1,x=p.x,z=p.z;move(b,dx/l*3*dt,dz/l*3*dt);if(Math.abs(p.x-x)+Math.abs(p.z-z)<dt){b.tx=p.x+R(-20,20);b.tz=p.z+R(-20,20)}}
function tick(dt){const p=me.g.position;cool-=dt;msgT-=dt;zt+=dt;
if(rel>0){rel-=dt;if(rel<=0){const w=inv[cur],n=Math.min(GUNS[w.i].m-w.a,w.r);w.a+=n;w.r-=n}}
const air=p.y>.01,sp=(air&&chute?14:crouch?3:jy<-.9?8:5.5)*(ads?.6:1),s=Math.sin(yaw),c=Math.cos(yaw);
move(me,(c*jx+s*jy)*sp*dt,(-s*jx+c*jy)*sp*dt);
if(chute){p.y-=9*dt;if(p.y<=0){p.y=0;scene.remove(chute);me.g.remove(chute);chute=null;burst(300,.3,.5)}}else{vy-=18*dt;p.y=Math.max(0,p.y+vy*dt);if(!p.y)vy=0}
stepT-=dt;if(!air&&(jx||jy)&&!crouch&&stepT<=0){stepT=.34;burst(500,.06,.15)}
me.g.rotation.y=yaw;me.g.scale.y=crouch?.7:1;
if(firing)shoot();
for(const b of bots)if(b.hp>0&&running)botAI(b,dt);
if(zt>20&&zone>12)zone-=1.1*dt;ring.scale.set(zone,1,zone);
for(const t of[me,...bots])if(t.hp>0&&Math.hypot(t.g.position.x,t.g.position.z)>zone)hurt(t,(2+(210-zone)/40)*dt*(t==me?1:.6));
for(let i=loot.length;i--;){const l=loot[i];if(Math.hypot(l.m.position.x-p.x,l.m.position.z-p.z)<1.4&&p.y<1){if(l.type<0){meds++;say('بسته درمان برداشتی')}else{const g=GUNS[l.type],has=inv.find(w=>w.i==l.type);if(has)has.r+=g.m*2;else{const w={i:l.type,a:g.m,r:g.m*2};if(inv.length<3){inv.push(w);cur=inv.length-1}else inv[cur]=w;rel=0}say(g.n)}tone(900,.1,.2,'sine',ac.currentTime,1300);scene.remove(l.m);loot.splice(i,1)}}
const w=inv[cur],inZone=Math.hypot(p.x,p.z)<=zone;
$('info').textContent='زنده: '+(1+bots.filter(b=>b.hp>0).length)+' | کشتن: '+kills+(inZone?'':' | خارج از محدوده!')+(msgT>0?' | '+msg:'');
$('gun').textContent=GUNS[w.i].n+' '+(rel>0?'...':w.a+'/'+w.r)+' | درمان: '+meds;$('hp').firstChild.style.width=Math.max(0,me.hp)+'%';
const m=$('map').getContext('2d');m.fillStyle='#3d5230';m.fillRect(0,0,120,120);m.strokeStyle='#3aa0ff';m.beginPath();m.arc(60,60,zone*.375,0,7);m.stroke();m.save();m.translate(60+p.x*.375,60+p.z*.375);m.rotate(-yaw);m.fillStyle='#f2b134';m.beginPath();m.moveTo(0,-6);m.lineTo(4,4);m.lineTo(-4,4);m.fill();m.restore()}
// ---------- controls ----------
let joyId=null,lookId=null,lx=0,ly=0,ox=0,oy=0;
function joyMove(e){let x=(e.clientX-ox)/50,y=(e.clientY-oy)/50;const l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;$('knob').style.transform=`translate(${jx*35}px,${jy*35}px)`}
addEventListener('pointerdown',e=>{if(!running)return;const id=e.target.id;
if(id=='joy'||id=='knob'){joyId=e.pointerId;const r=$('joy').getBoundingClientRect();ox=r.x+60;oy=r.y+60;joyMove(e);return}
if(id=='fire'||id=='fire2')firing=e.pointerId+1;
if(id=='ads'){ads=!ads;cam.fov=ads?(GUNS[inv[cur].i].r>190?22:42):65;cam.updateProjectionMatrix()}
if(id=='jump'&&me.g.position.y==0){vy=7;crouch=0}
if(id=='crouch')crouch^=1;
if(id=='reload')reload();
if(id=='swap'){cur=(cur+1)%inv.length;rel=0;tone(400,.06,.2)}
if(id=='heal'&&meds&&me.hp<100){meds--;me.hp=Math.min(100,me.hp+60);tone(400,.6,.2,'sine',ac.currentTime,900)}
if(id=='fire'||e.target.tagName=='CANVAS'){lookId=e.pointerId;lx=e.clientX;ly=e.clientY}});
addEventListener('pointermove',e=>{if(e.pointerId==joyId)joyMove(e);if(e.pointerId==lookId){const k=(ads?.002:.005)*opts.sens;yaw-=(e.clientX-lx)*k;pitch=T.MathUtils.clamp(pitch-(e.clientY-ly)*k,-1.1,.9);lx=e.clientX;ly=e.clientY}});
const up=e=>{if(e.pointerId==joyId){joyId=null;jx=jy=0;$('knob').style.transform=''}if(e.pointerId==lookId)lookId=null;if(firing==e.pointerId+1)firing=false};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight)});
let last=0;
ren.setAnimationLoop(t=>{const dt=Math.min(.05,(t-last)/1000);last=t;
if(running)tick(dt);
const p=me.g.position;
if($('menu').style.display!='none'){me.g.rotation.y=Math.PI+t/1500;p.set(0,100,0);cam.position.set(0,101.5,4.2);cam.rotation.set(-.1,0,0)}
else{cam.rotation.set(pitch,yaw,0);const d=cam.getWorldDirection(V()),head=p.clone().add(V(Math.cos(yaw)*.8,crouch?1.5:2,-Math.sin(yaw)*.8)),back=d.clone().negate(),dist=wallDist(head,back,ads?1.5:4.5);cam.position.copy(head).addScaledVector(back,Math.max(.3,dist-.2));if(cam.position.y<.3)cam.position.y=.3}
ren.render(scene,cam)});
