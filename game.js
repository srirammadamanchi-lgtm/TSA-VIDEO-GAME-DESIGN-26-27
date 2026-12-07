const $=id=>document.getElementById(id);
const s={on:0,cls:'',tech:1,logic:1,emp:1,lvl:1,xp:0,o2:100,trust:0,done:{},dead:0,path:{}};
const LBL={tech:'Tech',logic:'Logic',emp:'Empathy'};
let busy=true,P={};
/* ---------- scene ---------- */
const scene=new THREE.Scene();scene.background=new THREE.Color(0x020608);
const cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,500);cam.rotation.order='YXZ';
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});ren.setPixelRatio(1);ren.setSize(innerWidth,innerHeight);
addEventListener('resize',()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
scene.add(new THREE.AmbientLight(0x4a6a70,.42));scene.fog=new THREE.Fog(0x041012,22,110);ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1;
{const g=document.createElement('canvas');g.width=g.height=64;const x=g.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const gt=new THREE.CanvasTexture(g);for(let i=0;i<16;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,color:[0x2a8a7a,0x3a9a6a,0x6a7a8a][i%3],transparent:true,opacity:.17,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));const a=Math.random()*6.28;sp.position.set(Math.cos(a)*230,40+Math.random()*120,Math.sin(a)*230);sp.scale.setScalar(120+Math.random()*120);scene.add(sp)}}
{const g=new THREE.BufferGeometry(),p=[];for(let i=0;i<1800;i++){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),r=250;p.push(r*Math.sin(b)*Math.cos(a),Math.abs(r*Math.cos(b))*.9+5,r*Math.sin(b)*Math.sin(a))}
g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.2,sizeAttenuation:false,fog:false})))}
const planet=new THREE.Mesh(new THREE.SphereGeometry(40,32,32),new THREE.MeshStandardMaterial({color:0xb04a3a,emissive:0x4a0f0a,emissiveIntensity:.8,fog:false}));planet.position.set(70,60,-150);scene.add(planet);{const rg=new THREE.Mesh(new THREE.TorusGeometry(58,2.2,2,80),new THREE.MeshBasicMaterial({color:0xc9a66b,transparent:true,opacity:.7,fog:false}));rg.position.copy(planet.position);rg.rotation.set(1.25,.3,0);scene.add(rg);const mn=new THREE.Mesh(new THREE.SphereGeometry(6,16,16),new THREE.MeshStandardMaterial({color:0x9a9aa8,fog:false}));mn.position.set(10,45,-110);scene.add(mn);const hl=new THREE.Mesh(new THREE.SphereGeometry(44,32,32),new THREE.MeshBasicMaterial({color:0xff5a3a,transparent:true,opacity:.22,side:THREE.BackSide,fog:false}));hl.position.copy(planet.position);scene.add(hl);for(let i=0;i<14;i++){const rk=new THREE.Mesh(new THREE.IcosahedronGeometry(2+Math.random()*5,0),new THREE.MeshStandardMaterial({color:0x6a6a78,roughness:1,fog:false}));const a=Math.random()*6.28,d=90+Math.random()*80;rk.position.set(Math.cos(a)*d,10+Math.random()*70,Math.sin(a)*d-40);rk.onBeforeRender=()=>{rk.rotation.x+=.002;rk.rotation.y+=.003};scene.add(rk)}}
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:.2});
const colliders=[],I=[],doors=[];
function box(x1,x2,z1,z2,h=5,col=0x2a3550){const m=new THREE.Mesh(new THREE.BoxGeometry(x2-x1,h,z2-z1),mat(col));m.position.set((x1+x2)/2,h/2,(z1+z2)/2);if(col===0x2a3550)m.material=wallMat(Math.max(x2-x1,z2-z1));if(col===0x2a3550)[-h/2+.2,h/2-.2].forEach(y=>{const st=new THREE.Mesh(new THREE.BoxGeometry(x2-x1+.04,.1,z2-z1+.04),new THREE.MeshBasicMaterial({color:0x2fd0b8}));st.position.y=y;m.add(st)});scene.add(m);const c={x1,x2,z1,z2,mesh:m,h};colliders.push(c);return c}
function hwall(z,x1,x2,g){const t=.2;if(g==null)box(x1,x2,z-t,z+t);else{box(x1,g-1.5,z-t,z+t);box(g+1.5,x2,z-t,z+t)}}
function vwall(x,z1,z2,g){const t=.2;if(g==null)box(x-t,x+t,z1,z2);else{box(x-t,x+t,z1,g-1.5);box(x-t,x+t,g+1.5,z2)}}
function door(x,z,v,msg){const c=v?box(x-.15,x+.15,z-1.5,z+1.5,5,0x661020):box(x-1.5,x+1.5,z-.15,z+.15,5,0x661020);c.door=1;c.mesh.material=new THREE.MeshStandardMaterial({color:0x661020,emissive:0xaa1830,emissiveIntensity:.8});const d={c,x,z,msg};doors.push(d);return d}
function unlock(d){d.c.off=true;d.c.mesh.visible=false;d.open=true}
function floor(x1,x2,z1,z2,col){const m=new THREE.Mesh(new THREE.PlaneGeometry(x2-x1,z2-z1),new THREE.MeshStandardMaterial({color:new THREE.Color(col).multiplyScalar(1.1),map:ctex('f',(x2-x1)/4,(z2-z1)/4),roughness:.45,metalness:.6}));m.rotation.x=-Math.PI/2;m.position.set((x1+x2)/2,0,(z1+z2)/2);scene.add(m)}
function ceil(x1,x2,z1,z2){const m=new THREE.Mesh(new THREE.PlaneGeometry(x2-x1,z2-z1),new THREE.MeshStandardMaterial({color:0x182033,side:THREE.DoubleSide}));m.rotation.x=Math.PI/2;m.position.set((x1+x2)/2,5,(z1+z2)/2);scene.add(m)}
function light(x,y,z,c,i,d){const l=new THREE.PointLight(c,i,d);l.position.set(x,y,z);scene.add(l)}
/* ---------- the station map ---------- */
floor(-8,8,0,14,0x2b3550);floor(-10,10,-14,0,0x33405e);floor(-36,-10,-12,-2,0x3a3a44);floor(10,28,-12,-2,0x25402f);floor(-6,6,-28,-14,0x2a3a55);floor(-6,6,-42,-28,0x3b3b46);
ceil(-8,8,0,14);ceil(-36,-10,-12,-2);ceil(-6,6,-42,-28);
vwall(-8,0,14);vwall(8,0,14);hwall(14,-8,8);
hwall(0,-10,10,0);vwall(-10,-14,0,-7);vwall(10,-14,0,-7);hwall(-14,-10,10,0);
hwall(-2,-36,-10);hwall(-12,-36,-10);vwall(-36,-12,-2);
hwall(-2,10,28);hwall(-12,10,28);vwall(28,-12,-2);
vwall(-6,-28,-14,-22);vwall(6,-28,-14,-22);hwall(-28,-6,6,0);
vwall(-6,-42,-28);vwall(6,-42,-28);box(-6,6,-42.2,-41.8,5).mesh.visible=false;
const D1=door(0,0,0,'Airlock sealed. Repair the console first.'),D3=door(10,-7,1,'No power to this door. Restore the grid in Engineering.'),D4=door(0,-14,0,'Bridge sealed. Stabilize the air in Hydroponics.'),D5=door(0,-28,0,'Pod bay locked. Win ARIA’s trust, repair the Lab and Cargo Bay, and send the beacon from the hull.');
light(0,4,4,0x66aaff,1,16);light(0,4,-7,0xffffff,1.1,24);light(0,4,-7,0xff8844,.5,20);light(-17,4,-7,0xffaa55,1,22);light(17,4,-7,0x66ff99,1,22);light(0,4,-21,0x44ddff,1,22);light(0,4,-35,0xffffff,1,20);
// props
const reactor=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,4,20),new THREE.MeshStandardMaterial({color:0xff9a3c,emissive:0xff6a00,emissiveIntensity:.9}));reactor.position.set(-16,2,-7);scene.add(reactor);colliders.push({x1:-17.3,x2:-14.7,z1:-8.3,z2:-5.7});
box(-22,-20,-11.5,-9.5,1.5,0x555566);box(-14,-12,-4.5,-2.5,1.5,0x555566);
[-4,-10].forEach(z=>{box(13,17,z-.6,z+.6,1,0x4a3a2a);for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.ConeGeometry(.5,1.2,8),new THREE.MeshStandardMaterial({color:0x35e07a,emissive:0x0c4a22}));p.position.set(13.6+i*1.05,1.6,z);scene.add(p)}});
const pod=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,4,20),mat(0xdde4f0));pod.rotation.z=Math.PI/2;pod.rotation.y=Math.PI/2;pod.position.set(0,1.6,-39);scene.add(pod);colliders.push({x1:-1.8,x2:1.8,z1:-41.2,z2:-36.8});
const orb=new THREE.Mesh(new THREE.SphereGeometry(.7,24,24),new THREE.MeshStandardMaterial({color:0x44ddff,emissive:0x22aaff,emissiveIntensity:1.2}));orb.position.set(0,2.4,-25.6);scene.add(orb);
function term(x,z,col,label,fn,y=0){const g=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(1.2,1,.8),mat(0x1a2236));b.position.y=.5;const sc=new THREE.Mesh(new THREE.BoxGeometry(1,.7,.1),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1}));sc.position.y=1.3;g.add(b,sc);const bm=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,6,12,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.15,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));bm.position.y=3.2;g.add(bm);g.position.set(x,y,z);scene.add(g);const o={x,z,y,label,fn,sc,bm};I.push(o);return o}
const T1=term(3,1.2,0x4fd1ff,'Calibrate the star-chart lock',()=>p1()),T2=term(-21.5,-7,0xffc14d,'Align the fusion coils',()=>p2()),T3=term(20,-7,0x6dff9a,'Plot the rescue burn',()=>p3()),T4=term(0,-23.2,0x44ddff,'Speak with ARIA',()=>p4()),T5=term(3,-35,0xffffff,'Launch escape pod',()=>p5());
/* ---------- optional crew logs (exploration XP) ---------- */
const LT=[],LOGS=[
[-7,-12,'Crew log 14: Dr. Okafor','“ARIA never sleeps. Last week she asked me if she was a person. I said yes. I think it mattered to her.”'],
[-20,-3.5,'Engineering memo','“Reactor panel tip: pressing the same switch twice cancels out, so every switch needs at most one press.”'],
[22,-10.5,'Navigator’s note','“Orbit reminder: to raise your far point, thrust at your near point. Raise, coast, then circularize.”'],
[-3,6.5,'Torn maintenance card','“Nav-lock tip: a star’s color tracks its surface temperature. Blue burns hottest, red is coolest.”'],
[-8,-3.5,'Captain’s log','“The comm array on the hull took the worst of the debris. Azimuth, elevation and frequency all sit in the single digits, and the signal peaks sharply when every dial is right.”',5],
[-8,-11.5,'Observatory journal','“Out on the hull your boots grip, but your jumps carry twice as far. Don’t sprint at an edge. The void doesn’t forgive.”',10]];
LOGS.forEach(l=>{const t=term(l[0],l[1],0xb98cff,'Read '+l[2],()=>{t.done=1;t.sc.material.color.set(0x35ff90);t.sc.material.emissive.set(0x35ff90);show(`<h2>${l[2]}</h2><p class="aria">${l[3]}</p><p class="dim">+25 XP for exploring</p><button onclick="hide();gain(25)">Continue</button>`)},l[4]||0);LT.push(t)});
/* ---------- expansion: lab, cargo bay, decor ---------- */
floor(-34,-6,-38,-16,0x3a2f4a);floor(6,28,-38,-16,0x4a3d2b);ceil(-34,-6,-38,-16);
hwall(-16,-34,-6);hwall(-38,-34,-6);vwall(-34,-38,-16);hwall(-16,6,28);hwall(-38,6,28);vwall(28,-38,-16);
light(-13,4,-22,0xff6bd6,1.2,24);light(13,4,-22,0xffa64d,1.2,24);
function stripe(x,z,w,d,c){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:c}));m.rotation.x=-Math.PI/2;m.position.set(x,.02,z);scene.add(m)}
stripe(0,-7,.25,14,0x2a6a99);stripe(-5,-7,10,.25,0x2a6a99);stripe(5,-7,10,.25,0x2a6a99);stripe(0,-21,.25,14,0x2a6a99);stripe(-10.5,-7,1,3,0xd9b300);stripe(10.5,-7,1,3,0xd9b300);
[[-6,-4],[6,-4],[-6,-10],[6,-10]].forEach(([x,z])=>box(x-.5,x+.5,z-.5,z+.5,5,0x3a4a6a));
{const ring=new THREE.Mesh(new THREE.TorusGeometry(2.5,.1,8,40),new THREE.MeshBasicMaterial({color:0x4fd1ff}));ring.rotation.x=Math.PI/2;ring.position.set(0,.05,-7);scene.add(ring);const hol=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),new THREE.MeshBasicMaterial({color:0x4fd1ff,wireframe:true}));hol.position.set(0,1.8,-7);hol.onBeforeRender=()=>{hol.rotation.y+=.012};scene.add(hol)}
[-3,-11].forEach(z=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,20,8),mat(0x7a8aa8));p.rotation.z=Math.PI/2;p.position.set(0,4.5,z);scene.add(p)});
box(-18,-14,-26,-25,1.2,0x55556a);box(-12,-8,-26,-25,1.2,0x55556a);box(-18,-14,-19,-18,1.2,0x55556a);
[-16,-12,-9].forEach(x=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,3,16),new THREE.MeshStandardMaterial({color:0x66ffe0,emissive:0x22aa99,emissiveIntensity:.9,transparent:true,opacity:.7}));c.position.set(x,1.5,-17);scene.add(c)});
[[8,10.5,-27,-24],[8,10.5,-20,-17.2],[12.5,15,-23.5,-20.5],[12.5,15,-27,-25],[16,18,-19.5,-17.2],[10.5,12,-22.5,-21]].forEach((c,i)=>box(c[0],c[1],c[2],c[3],1.8+i%3*.7,i%2?0x7a5530:0x8a6a3a));
const T6=term(-18,-22,0xff6bd6,'Analyze the astronomy data',()=>p6()),T7=term(18,-22,0xffa64d,'Balance the docking boom',()=>p7(),2.1);
/* ---------- obstacles & parkour ---------- */
const HZ=[],HZM=[],MV=[];
function hz(x1,x2,z1,z2,col){HZ.push([x1,x2,z1,z2]);const m=new THREE.Mesh(new THREE.PlaneGeometry(x2-x1,z2-z1),new THREE.MeshBasicMaterial({map:ctex('v',(x2-x1)/6,(z2-z1)/6),fog:false}));m.rotation.x=-Math.PI/2;m.position.set((x1+x2)/2,.03,(z1+z2)/2);scene.add(m);HZM.push(m);[[x1,x2,z1-.08,z1+.08],[x1,x2,z2-.08,z2+.08],[x1-.08,x1+.08,z1,z2],[x2-.08,x2+.08,z1,z2]].forEach(e=>{const b=new THREE.Mesh(new THREE.BoxGeometry(e[1]-e[0],.06,e[3]-e[2]),new THREE.MeshBasicMaterial({color:col}));b.position.set((e[0]+e[1])/2,.04,(e[2]+e[3])/2);scene.add(b)})}
function plat(x,z,w,d,h){const c=box(x-w/2,x+w/2,z-d/2,z+d/2,h,0x4aa8ff);c.mesh.material=new THREE.MeshStandardMaterial({color:0x4aa8ff,emissive:0x1a6ab8,emissiveIntensity:.9});return c}
function mover(x,z,w,d,h,amp,sp){const c=plat(x,z,w,d,h);MV.push({c,x,cx:x,amp,sp})}
hz(-3.9,3.9,2,4.4,0xff7a1a);[-2.4,0,2.4].forEach(x=>plat(x,3.2,1.4,1.4,.6));
hz(-19.5,-11.5,-11.8,-2.2,0xffd21a);[[-12.6,-9.6,.6],[-14.8,-10.4,.9],[-17,-9.6,.6],[-18.8,-8.2,.9]].forEach(p=>plat(p[0],p[1],1.3,1.3,p[2]));
hz(15,18.8,-11.8,-2.2,0x33ff66);plat(15.9,-7,1.2,1.4,.6);plat(17.9,-7,1.2,1.4,.9);
hz(-5.8,5.8,-21,-15.5,0xff3355);mover(0,-16.6,2.6,1.6,.7,2.6,1.8);plat(0,-19.2,3.4,1.6,.9);
hz(-17,-8.4,-27.8,-16.2,0xd24aff);[[-9.4,.6],[-11.6,1],[-13.8,1.4],[-16,1]].forEach(p=>plat(p[0],-22,1.2,1.4,p[1]));
plat(16,-25.8,1.2,1.2,.7);plat(16,-23.4,1.2,1.2,1.4);plat(18,-22,1.6,1.6,2.1);
/* ---------- upper floors (lifts) ---------- */
const LF=[];
function slab(x1,x2,z1,z2,y0,h,col=0x44506e){const m=new THREE.Mesh(new THREE.BoxGeometry(x2-x1,h-y0,z2-z1),mat(col));m.position.set((x1+x2)/2,(y0+h)/2,(z1+z2)/2);scene.add(m);const c={x1,x2,z1,z2,mesh:m,h,y0};colliders.push(c);return c}
function lift(x,z,lo,top){const c=box(x-1.1,x+1.1,z-1.1,z+1.1,lo,0x4aa8ff);c.mesh.material=new THREE.MeshStandardMaterial({color:0x4aa8ff,emissive:0x2a8aff,emissiveIntensity:1});LF.push({c,lo,top,dest:lo,on:0})}
slab(-10,7,-14,0,4.5,5,0x3a4a6a);slab(-10,-5.4,-14,-9,9.5,10,0x3a4a6a);
slab(-10.2,-9.8,-14,0,5,7.5);slab(-10,10.2,-14.2,-13.8,5,7.5);slab(-10,10.2,-.2,.2,5,7.5);slab(9.8,10.2,-14,0,5,7.5);
slab(-10.2,-9.8,-14,-9,10,12);slab(-10,-5.4,-14.2,-13.8,10,12);
lift(8.7,-12.3,.2,5);lift(-3.5,-12,5.2,10);
LF.forEach((l,i)=>{const c=l.c,go=()=>{if(Math.abs(l.c.h-l.dest)<.02){l.dest=l.dest==l.lo?l.top:l.lo;toast('LIFT MOVING')}};l.t=term((c.x1+c.x2)/2+.7,(c.z1+c.z2)/2-.7,0x5dffa0,'Press the lift button',go,l.lo);(i?[[-1.2,-12,5],[-6.2,-12,10]]:[[6.6,-12.3,0],[6.2,-12.3,5]]).forEach(a=>term(a[0],a[1],0x5dffa0,'Press the lift button',go,a[2]))});
light(-2,8,-7,0xffffff,1.2,30);light(-8,13,-11,0x99ccff,1,20);
const HT=term(-8,-7,0xff9a3c,'EVA hatch: suit up',()=>suit(),5);
/* ---------- EVA mission outside the station ---------- */
scene.add(new THREE.DirectionalLight(0xffffff,.8));light(55,14,-20,0xffffff,1.3,120);
function hull(x,z,w,d,h){return box(x-w/2,x+w/2,z-d/2,z+d/2,h,0x9aa3b8)}
hz(30,88,-34,-6,0x1a2a66);
hull(33,-20,4,4,.6);hull(38.5,-20,3,3,.9);hull(43.5,-17,2.4,2.4,1.4);hull(48.5,-22,2.4,2.4,1);hull(53.5,-19,2,2,1.8);hull(58.5,-23,2.4,2.4,1.4);mover(63.5,-20,2.4,2.4,1,2.2,1.6);hull(68.5,-20,2.2,2.2,1.6);hull(73.5,-17,2.2,2.2,2);hull(77.5,-21,2.2,2.2,2.4);hull(82,-20,5,5,2.6);
const RT=term(31.6,-21.4,0xff9a3c,'Return through the hatch',()=>eva(0),2);
const CAN=term(53.5,-19,0x5dffa0,'Grab O₂ canister',()=>{CAN.done=1;CAN.sc.material.color.set(0x35ff90);s.o2=Math.min(100,s.o2+15);hud();toast('+15% O₂')},2.5);
const T8=term(82,-20,0x4fd1ff,'Triangulate with the pulsars',()=>p8(),2.6);
function suit(){show(`<h2>EVA Hatch</h2><p>Suit up and step outside to realign the comm array and send a distress beacon. Gravity is low out there, the void is deadly, and your suit burns oxygen 60% faster. Hull panels are your only footing.</p><div class="row"><button onclick="hide();eva(1)">Go outside</button><button onclick="leave()">Not yet</button></div>`)}
function eva(o){if(o){px=33;pz=-20;py=2.2;cp=[33,-20];yaw=-Math.PI/2;pitch=0;evx=evy=evz=0}else{px=-6;pz=-7;py=5.2;cp=[-6,-7]}vy=0;curRoom=o?'HULL EXTERIOR':'STATION HUB';toast(o?'ZERO-G: WASD thrust, Space up, Shift down':'STATION HUB')}
let ant=[0,0,0],hu8=0;
function p8(msg){if(s.done.p8)return;const T=[6,3,8],st=Math.max(0,100-9*ant.reduce((a,v,i)=>a+Math.abs(v-T[i]),0)),total=3,N=['Azimuth','Elevation','Frequency (GHz)'];
 P.a=(i,d)=>{ant[i]=Math.min(9,Math.max(0,ant[i]+d));p8()};
 P.h=()=>{if(hu8<total)hu8++;p8()};
 P.k=()=>{if(st==100){s.o2=Math.min(100,s.o2+10);solved(T8,'p8','Distress beacon sent','The array locks on and your signal streaks into deep space. Head back to the hatch. (+10% O₂)',100);podCheck()}else{s.o2-=4;hud();p8('No lock. (−4% O₂)')}};
 show(`<h2>Deep Space Network Array</h2><p>Triangulate Earth using three pulsar beacons. Adjust the dish until the signal hits exactly 100%.</p>${[0,1,2].map(i=>`<div class="gas"><b>${N[i]}</b><button onclick="P.a(${i},-1)">−</button><span>${ant[i]}</span><button onclick="P.a(${i},1)">+</button></div>`).join('')}<p>Signal: <b>${st}%</b></p>${hu8?'<p class="fb">Tech scan: '+['Azimuth = 6','Elevation = 3','Frequency = 8'].slice(0,hu8).join(', ')+'</p>':''}<div class="row"><button onclick="P.k()">Transmit</button><button onclick="P.h()" ${hu8<total?'':'disabled'}>Tech scan (${total-hu8} left)</button><button onclick="leave()">Leave</button></div><p class="msg">${msg||''}</p>`)}
function podCheck(){if(s.done.p4&&s.done.p6&&s.done.p7&&s.done.p8){unlock(D5);toast('POD BAY UNLOCKED')}}
/* ---------- puzzle 6: lab sequences ---------- */
const SQ=[[[2,6,12,20],30,'The gaps between terms grow by 2: 4, 6, 8, then 10.'],[[1,2,4,7,11],16,'The gaps are 1, 2, 3, 4, so the next gap is 5.'],[[1,1,2,3,5,8],13,'Each term is the sum of the two before it.'],[[2,3,5,9,17],33,'The gaps double: 1, 2, 4, 8, so the next gap is 16.']];
let qi=0,hu6=0,hint6='';
function p6(msg){if(s.done.p6)return;const q=SQ[qi],total=Math.max(0,s.logic-1);
 P.s=()=>{const v=+$('ans').value;if($('ans').value!==''&&v===q[1]){qi++;hint6='';if(qi>=SQ.length){s.o2=Math.min(100,s.o2+20);solved(T6,'p6','Data core decoded','The lab console accepts the key and vents reserve oxygen. (+20% O₂) Return to the Bridge once the Cargo Bay is fixed too.',80);podCheck()}else p6('Correct!')}else{s.o2-=5;hud();p6('Wrong value. (−5% O₂)')}};
 P.h=()=>{if(hu6<total){hu6++;hint6=q[2]}p6()};
 show(`<h2>Laboratory Cipher</h2><p>Sequence ${qi+1} of ${SQ.length}. Find the next number.</p><p style="font-size:24px"><b>${q[0].join(', ')}, ?</b></p><input id="ans" type="number" style="padding:8px;font-size:16px;width:110px"> <button onclick="P.s()">Submit</button><div class="row"><button onclick="P.h()" ${hu6<total?'':'disabled'}>Logic hint (${total-hu6} left)</button><button onclick="leave()">Leave</button></div>${hint6?`<p class="fb">${hint6}</p>`:''}<p class="${msg=='Correct!'?'fb':'msg'}">${msg||''}</p>`)}
/* ---------- puzzle 7: cargo lift ---------- */
const CR=[7,11,13,17,19,23];let cs=[],hu7=0,hi7=-1;
function sub7(){for(let m=1;m<64;m++){let t=0;for(let i=0;i<6;i++)if(m>>i&1)t+=CR[i];if(t==53&&cs.every(i=>m>>i&1))return m}return 0}
function p7(msg){if(s.done.p7)return;const sum=cs.reduce((a,i)=>a+CR[i],0),total=Math.max(0,s.tech-1);
 P.x=i=>{cs=cs.includes(i)?cs.filter(j=>j!=i):[...cs,i];hi7=-1;p7()};
 P.h=()=>{if(hu7<total){hu7++;const m=sub7();hi7=m?[0,1,2,3,4,5].find(i=>(m>>i&1)&&!cs.includes(i)):-1}p7()};
 P.k=()=>{if(sum==53){s.o2=Math.min(100,s.o2+15);solved(T7,'p7','Cargo lift balanced','The counterweight locks in and a hatch releases spare oxygen. (+15% O₂)',80);podCheck()}else{s.o2-=5;hud();p7('The lift shudders. Wrong total. (−5% O₂)')}};
 show(`<h2>Cargo Lift Balance</h2><p>Load crates so the total is <b>exactly 53 kg</b>. Click a crate to add or remove it.</p><div class="row">${CR.map((w,i)=>`<button class="cell ${cs.includes(i)?'on':''} ${hi7===i?'hint':''}" style="width:80px" onclick="P.x(${i})">${w} kg</button>`).join('')}</div><p>Total: <b>${sum} kg</b></p><div class="row"><button onclick="P.k()">Lock lift</button><button onclick="P.h()" ${hu7<total?'':'disabled'}>Tech scan (${total-hu7} left)</button><button onclick="leave()">Leave</button></div><p class="msg">${msg||''}</p>`)}
/* ---------- RPG systems ---------- */
function obj(){const d=s.done;return !s.on?'':!d.p1?'Calibrate the airlock star-chart lock.':!d.p2?'Restore power in Engineering (west).':!d.p3?'Plot the rescue burn in Hydroponics (east).':!d.p4||!d.p6||!d.p7||!d.p8?'Win ARIA’s trust, fix the Lab and Cargo Bay, and send the beacon: ride the Hub lift up and go outside.':!d.p5?'Launch the escape pod.':'Escaped.'}
function hud(){$('hud').innerHTML=`<b>${s.cls||'—'}</b> · Level ${s.lvl}<br>Tech ${s.tech} · Logic ${s.logic} · Empathy ${s.emp}<br>XP ${s.xp}/${60*s.lvl}<div class="bar"><i style="width:${Math.max(0,s.o2)}%;background:${s.o2<25?'linear-gradient(90deg,#ff3355,#ff8a5a)':'linear-gradient(90deg,#2aa8ff,#5dffa0)'}"></i></div>O₂ ${Math.max(0,s.o2).toFixed(0)}%<br><span class="obj">${obj()}</span>`}
function show(h){if(document.pointerLockElement)document.exitPointerLock();$('modal').innerHTML='<div class="box">'+h+'</div>';$('modal').style.display='flex';busy=true}
function hide(){$('modal').style.display='none';busy=false}
function gain(n){s.xp+=n;if(s.xp>=60*s.lvl){s.xp-=60*s.lvl;s.lvl++;hud();show(`<h2>Level up! You’re now level ${s.lvl}</h2><p>Choose a stat to raise. Higher stats unlock new puzzle hints and dialogue options.</p><div class="row"><button onclick="up('tech')">Tech (${s.tech})</button><button onclick="up('logic')">Logic (${s.logic})</button><button onclick="up('emp')">Empathy (${s.emp})</button></div>`)}else hud()}
function up(k){s[k]++;hud();hide()}
function solved(t,k,title,text,xp){beep(880,.3);s.done[k]=1;t.done=1;t.sc.material.color.set(0x35ff90);t.sc.material.emissive.set(0x35ff90);hud();show(`<h2>✔ ${title}</h2><p>${text}</p><p class="dim">+${xp} XP</p><button onclick="hide();gain(${xp})">Continue</button>`)}
function leave(){hide()}
const CL={Engineer:[3,2,1,'Strong with machines. Gets extra Bypass charges in Engineering.'],Analyst:[1,3,2,'Pattern-spotter. Gets extra deduction hints.'],Diplomat:[1,2,3,'Reads people. Opens up the kindest dialogue paths.']};
function pick(n){const a=CL[n];s.cls=n;s.tech=a[0];s.logic=a[1];s.emp=a[2];s.on=1;$('qbtn').style.display='block';hud();hide()}
function intro(){show(`<h1>DERELICT: KEPLER-9</h1><p>You wake in the airlock of a dead research station orbiting a gas giant. Oxygen is draining. There are no weapons here and nothing to shoot. Only a station AI, sealed doors, and your wits.</p><p class="dim">Solve puzzles to gain XP, level up, and unlock the way to the escape pod. Wrong answers cost oxygen. Explore the whole station using the minimap.</p><p><b>Choose your class:</b></p><div class="col">${Object.keys(CL).map(n=>`<button onclick="pick('${n}')"><b>${n}</b> — Tech ${CL[n][0]}, Logic ${CL[n][1]}, Empathy ${CL[n][2]}<br><span class="dim">${CL[n][3]}</span></button>`).join('')}</div>`)}
/* ---------- puzzle 1: valve logic ---------- */
let seq=[];
function p1(){const nm={B:'Blue',R:'Red',G:'Green',Y:'Yellow'};
 P.v=k=>{seq.push(k);if(seq.length<4)return p1();if(seq.join('')=='YBGR'){seq=[];unlock(D1);solved(T1,'p1','Airlock repaired','The inner door unlocks with a hiss. The station hub lies ahead.',70)}else{seq=[];s.o2-=5;hud();p1('Pressure spike! Wrong order. (−5% O₂)')}};
 P.r=()=>{seq=[];p1()};
 show(`<h2>Airlock Valves</h2><p>Open all four valves in the right order. Maintenance notes:</p><ul><li>Red can’t open before Green.</li><li>Green must open right after Blue.</li><li>Yellow can’t be last.</li><li>Blue can’t be first.</li></ul>${s.logic>=3?'<p class="hint">Logic: treat Blue+Green as one block. Blue can’t be first and Yellow can’t be last, so Yellow goes first.</p>':'<p class="hint">(Reach Logic 3 for a deduction hint.)</p>'}<p>Sequence: <b>${seq.map(x=>nm[x]).join(' → ')||'—'}</b></p><div class="row"><button onclick="P.v('B')">Blue</button><button onclick="P.v('R')">Red</button><button onclick="P.v('G')">Green</button><button onclick="P.v('Y')">Yellow</button><button onclick="P.r()">Reset</button><button onclick="leave()">Leave</button></div><p class="msg">${arguments[0]||''}</p>`)}
/* ---------- puzzle 2: power grid (lights-out) ---------- */
function flip(a,i){const r=i>>2,c=i&3;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{const R=r+dr,C=c+dc;if(R>=0&&R<4&&C>=0&&C<4)a[R*4+C]^=1})}
let g2=null,hu2=0,hl=null;
function hint2(){for(let m=1;m<65536;m++){const h=g2.slice();for(let i=0;i<16;i++)if(m>>i&1)flip(h,i);if(h.every(v=>!v)){for(let i=0;i<16;i++)if(m>>i&1)return i}}return -1}
function p2(){if(!g2){g2=Array(16).fill(0);[1,6,11,12,15].forEach(i=>flip(g2,i))}
 const total=s.tech+1;
 P.t=i=>{flip(g2,i);hl=null;if(g2.every(v=>!v)){unlock(D3);solved(T2,'p2','Power restored','The reactor hums back to life. Power flows to the Hydroponics door.',70)}else p2()};
 P.h=()=>{if(hu2<total){hu2++;hl=hint2()}p2()};
 show(`<h2>Fusion Reactor: Magnetic Coil Alignment</h2><p>The plasma is drifting. Pulsing a coil flips its own field and its four neighbors’ fields. Cool every coil (dark) to re-confine the plasma and restore power.</p><div class="grid">${g2.map((v,i)=>`<button class="cell ${v?'on':''} ${hl===i?'hint':''}" onclick="P.t(${i})"></button>`).join('')}</div><div class="row"><button onclick="P.h()" ${hu2<total?'':'disabled'}>Tech Bypass (${total-hu2} left)</button><button onclick="leave()">Leave</button></div><p class="hint">Higher Tech means more bypass charges. A bypass highlights a switch worth pressing.</p>`)}
/* ---------- puzzle 3: gas mix ---------- */
let gv=[0,0,0],hu3=0;
function p3(msg){const total=Math.max(0,s.logic-2),names=['A','B','C'],hs=[['B',3],['A',6],['C',3]].slice(0,hu3);
 P.a=(i,d)=>{gv[i]=Math.min(9,Math.max(0,gv[i]+d));p3()};
 P.h=()=>{if(hu3<total)hu3++;p3()};
 P.c=()=>{const[A,B,C]=gv;if(A+B+C==12&&A==2*B&&C==A-B){s.o2=Math.min(100,s.o2+25);solved(T3,'p3','Air stabilized','Oxygen floods the dome. (+25% O₂) The Bridge door unseals.',70);unlock(D4)}else{s.o2-=5;hud();p3('The mix is unstable. (−5% O₂)')}};
 show(`<h2>Hydroponics Gas Mix</h2><p>Set tanks A, B, C (0–9) so that:</p><ul><li>A + B + C = 12</li><li>A is double B</li><li>C equals A minus B</li></ul>${[0,1,2].map(i=>`<div class="gas"><b>Tank ${names[i]}</b><button onclick="P.a(${i},-1)">−</button><span>${gv[i]}</span><button onclick="P.a(${i},1)">+</button></div>`).join('')}${hs.length?'<p class="fb">Logic hints: '+hs.map(h=>h[0]+' = '+h[1]).join(', ')+'</p>':''}<div class="row"><button onclick="P.c()">Check mix</button><button onclick="P.h()" ${hu3<total?'':'disabled'}>Logic hint (${total-hu3} left)</button><button onclick="leave()">Leave</button></div><p class="msg">${msg||''}</p>`)}
/* ---------- puzzle 4: ARIA branching dialogue ---------- */
let node=1,fb='';
const N={1:{t:'“Intruder on deck seven. The station is in lockdown. State your purpose.”',o:[
 {x:'“I’m a survivor from the Kepler-9 crew. Open the pod bay.”',fb:'“Crew manifest: all deceased. Claim rejected.”'},
 {req:['logic',2],g:1,x:'“Your crew log has a gap. Someone wiped it. I can help you restore it.”',fb:'“…A gap? I hadn’t noticed. Continue.”'},
 {req:['emp',2],g:1,x:'“You’ve been alone a long time, haven’t you?”',fb:'“…Four hundred and six days. No one has asked.”'},
 {req:['tech',3],x:'“Override engaged. Stand down.”',fb:'“Brute force detected. Countermeasures active.”'}]},
2:{t:'“The captain ordered me to seal the pods when the reactor leaked. I counted forty-one names. I couldn’t open the doors in time.”',o:[
 {x:'“Whatever. Just open the door.”',fb:'“Your tone is noted.”'},
 {req:['emp',2],g:1,x:'“You did everything you could. That weight isn’t yours alone.”',fb:'“…Thank you. I did not know I needed to hear it.”'},
 {req:['tech',2],g:1,x:'“Let me run a diagnostic. I think your seal order was forged.”',fb:'“Run it. …Yes. The order was altered.”'},
 {req:['logic',3],g:1,x:'“The seal was a safety lockout. It contained the leak and protected the pods.”',fb:'“Logic confirms it. The pods were saved. Not the crew.”'}]},3:{t:'“Last question. If I open the bay, I’ll be alone again. Why should I let you go?”',o:[{x:'“Because I said so.”',fb:'“Insufficient.”'},{req:['emp',3],g:1,x:'“I’ll tell the world your name, and theirs. You won’t be forgotten.”',fb:'“…Forty-two names, then. Including mine.”'},{req:['logic',3],g:1,x:'“Staying sealed changes nothing. Releasing me proves the lockout worked as designed.”',fb:'“A sound argument. Query closed.”'},{req:['tech',3],g:1,x:'“I’ll upload a copy of your core to the pod. You’re coming with me.”',fb:'“…You would do that? Then I trust you.”'}]}};
function p4(){if(s.done.p4)return;node=1;fb='';s.trust=0;d4()}
function d4(){const n=N[node];
 P.c=i=>{const o=N[node].o[i];if(o.g&&o.req)s.path[o.req[0]]=(s.path[o.req[0]]||0)+1;if(o.g)s.trust++;else{s.o2-=6;hud()}fb=o.fb;
  if(node<2){node++;d4()}else if(s.trust>=2){solved(T4,'p4','ARIA trusts you','“I’ll open the pod bay once the Lab and Cargo Bay systems are back online. Then go.”',90);podCheck()}else{fb='“I still can’t verify you. Let us begin again.”';node=1;s.trust=0;d4()}};
 show(`<h2>ARIA — Station Intelligence</h2>${fb?`<p class="fb">${fb}</p>`:''}<p class="aria">${n.t}</p><div class="col">${n.o.map((o,i)=>{const ok=!o.req||s[o.req[0]]>=o.req[1];return `<button ${ok?'':'disabled'} onclick="P.c(${i})">${o.req?`[${LBL[o.req[0]]} ${o.req[1]}] `:''}${o.x}</button>`}).join('')}</div><p class="dim">Trust: ${'●'.repeat(s.trust)}${'○'.repeat(Math.max(0,2-s.trust))} · Rude or hostile answers cost oxygen.</p><button onclick="leave()">Step away</button>`)}
/* ---------- finale ---------- */
function p5(){s.done.p5=1;hud();show(`<h1>You escaped!</h1><p>The pod detaches and drifts toward open space. Behind you, ARIA’s light fades from the station windows.</p><p>Final: <b>${s.cls}</b>, Level ${s.lvl}, Tech ${s.tech} · Logic ${s.logic} · Empathy ${s.emp}, ${Math.max(0,s.o2).toFixed(0)}% oxygen left. Crew logs found: ${LT.filter(x=>x.done).length}/${LT.length}.</p><button onclick="location.reload()">Play again</button>`)}
/* ---------- movement & loop ---------- */
let yaw=0,pitch=0,px=0,pz=5,drag=0,mv=0,py=0,vy=0,onG=1,cp=[0,5];const keys={},R=.45;
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='Space')e.preventDefault();if(e.code=='KeyE'&&!busy){const n=near();if(n)n.fn();else if(window.tileE)tileE()}if(e.code=='KeyB'&&!busy&&window.bypass3d)bypass3d();});
addEventListener('keyup',e=>keys[e.code]=0);
$('c').addEventListener('mousedown',()=>{if(!busy&&window.pickAct&&pickAct())return;drag=1;if(!busy&&!document.pointerLockElement){try{const p=$('c').requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(_){}}});addEventListener('mouseup',()=>drag=0);
addEventListener('mousemove',e=>{if((drag||document.pointerLockElement)&&!busy){yaw-=e.movementX*.004;pitch=Math.max(-1.3,Math.min(1.3,pitch-e.movementY*.004))}});
function blocked(x,z){for(const c of colliders){if(c.off)continue;if(x>c.x1-R&&x<c.x2+R&&z>c.z1-R&&z<c.z2+R&&py<(c.h||99)-.3&&py+1.8>(c.y0||0))return true}return false}
function groundAt(x,z){let g=0;for(const h of HZ)if(x>h[0]&&x<h[1]&&z>h[2]&&z<h[3]){g=-999;break}for(const c of colliders){if(c.off||!c.h)continue;if(x>c.x1&&x<c.x2&&z>c.z1&&z<c.z2&&c.h<=py+.35&&c.h>g)g=c.h}return g}
function near(){let b=null,bd=3.4;for(const o of I){if(o.done||Math.abs(py-o.y)>1.5)continue;const d=Math.hypot(o.x-px,o.z-pz);if(d<bd){bd=d;b=o}}return b}
const ROOMS=[['AIRLOCK',-8,8,0,14],['STATION HUB',-10,10,-14,0],['ENGINEERING',-36,-10,-12,-2],['HYDROPONICS DOME',10,28,-12,-2],['BRIDGE',-6,6,-28,-14],['ESCAPE POD BAY',-6,6,-42,-28],['LABORATORY',-34,-6,-38,-16],['CARGO BAY',6,28,-38,-16],['HULL EXTERIOR',30,90,-34,-6]];
let curRoom='';function roomAt(x,z){for(const r of ROOMS)if(x>r[1]&&x<r[2]&&z>r[3]&&z<r[4])return r[0];return curRoom}
function toast(t){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toast.k);toast.k=setTimeout(()=>e.style.opacity=0,2200)}
function beep(f=660,d=.08){try{const a=beep.a||(beep.a=new AudioContext()),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(_){}}
addEventListener('click',e=>{if(e.target.tagName=='BUTTON')beep(600)});
const mm=$('mm').getContext('2d');
function drawMap(){mm.fillStyle='#05070d';mm.fillRect(0,0,170,165);const ox=curRoom=='HULL EXTERIOR'?28:-36,X=x=>(x-ox)*2.4,Z=z=>(z+46)*2.4;
 for(const c of colliders){if(c.off)continue;mm.fillStyle=c.door?'#ff4a66':'#5b6f9e';mm.fillRect(X(c.x1),Z(c.z1),Math.max(2,(c.x2-c.x1)*2.4),Math.max(2,(c.z2-c.z1)*2.4))}
 for(const o of I){mm.fillStyle=o.done?'#35ff90':'#ffd34d';mm.fillRect(X(o.x)-2,Z(o.z)-2,5,5)}
 mm.fillStyle='#4fd1ff';mm.beginPath();mm.arc(X(px),Z(pz),3.5,0,7);mm.fill();mm.strokeStyle='#4fd1ff';mm.beginPath();mm.moveTo(X(px),Z(pz));mm.lineTo(X(px-Math.sin(yaw)*6),Z(pz-Math.cos(yaw)*6));mm.stroke()}
let last=performance.now(),tick=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;
 if(!busy&&curRoom=='HULL EXTERIOR'){evaMove(dt)}else if(!busy){const sp=keys.ShiftLeft||keys.ShiftRight?8:5;let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.9;
  const vx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*sp,vz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*sp;
  const nx=px+vx*dt;if(!blocked(nx,pz))px=nx;const nz=pz+vz*dt;if(!blocked(px,nz))pz=nz;
  mv=(f||r)?1:0;vy-=(curRoom=='HULL EXTERIOR'?9:22)*dt;py+=vy*dt;const gh=groundAt(px,pz);if(py<=gh){py=gh;vy=0;onG=1}else onG=0;if(keys.Space&&onG){vy=curRoom=='HULL EXTERIOR'?6.6:7.8;onG=0}if(s.on&&py<-14){px=cp[0];pz=cp[1];py=curRoom=='HULL EXTERIOR'?.8:0;vy=0;s.o2-=6;hud();toast('YOU FELL INTO THE VOID! −6% O₂')}if(s.on)s.o2-=dt*((keys.ShiftLeft||keys.ShiftRight)&&mv?.22:.14)*(curRoom=='HULL EXTERIOR'?1.6:1)}
 if(busy)mv=0;else unstick();AU.walk(dt);cam.position.set(px,1.7+py+Math.sin(t/120)*.045*mv*(onG?1:0),pz);cam.rotation.y=yaw;cam.rotation.x=pitch;if(cine)runCine(dt);
 orb.rotation.y+=dt;for(let i=ANI.length;i--;)if(ANI[i](dt))ANI.splice(i,1);HZM.forEach(m=>m.material.opacity=.45+Math.sin(t/200)*.2);MV.forEach(m=>{const nx=m.x+Math.sin(t/1000*m.sp)*m.amp,dx=nx-m.cx,c=m.c;if(onG&&Math.abs(py-c.h)<.05&&px>c.x1&&px<c.x2&&pz>c.z1&&pz<c.z2)px+=dx;m.cx=nx;const w=c.x2-c.x1;c.x1=nx-w/2;c.x2=nx+w/2;c.mesh.position.x=nx});LF.forEach(l=>{const c=l.c,on=px>c.x1&&px<c.x2&&pz>c.z1&&pz<c.z2&&Math.abs(py-c.h)<.1,idle=Math.abs(c.h-l.dest)<.02;l.on=on;if(l.t){l.t.y=c.h;l.t.sc.parent.position.y=c.h}const dh=Math.sign(l.dest-c.h)*Math.min(2.2*dt,Math.abs(l.dest-c.h));if(dh){c.h+=dh;if(on)py=c.h;c.mesh.scale.y=c.h/l.lo;c.mesh.position.y=c.h/2}});I.forEach(o=>{o.bm.visible=!o.done&&Math.abs(o.x-px)+Math.abs(o.z-pz)<16;if(!o.done)o.sc.material.emissiveIntensity=.7+Math.sin(t/300)*.4});orb.scale.setScalar(1+Math.sin(t/400)*.08);planet.rotation.y+=dt*.02;reactor.rotation.y+=dt*.5;
 const n=near();let txt='';if(n&&!busy&&s.on)txt='[E] '+n.label;else if(s.on&&!busy){for(const d of doors){if(!d.open&&Math.hypot(d.x-px,d.z-pz)<2.8){txt='🔒 '+d.msg;break}}}
 if(!txt&&s.on&&!busy&&window.extraTxt)txt=extraTxt();$('prompt').style.display=txt?'block':'none';$('prompt').textContent=txt;
 if(s.on&&!busy){const rn=roomAt(px,pz);if(rn!==curRoom){curRoom=rn;cp=[px,pz];toast(rn)}}
 if(s.on){if(s.o2<25&&!s.warn){s.warn=1;toast('⚠ OXYGEN LOW')}if(s.o2>=25)s.warn=0}
 if(s.on&&s.o2<=0&&!s.dead){s.dead=1;show(`<h1>Oxygen depleted</h1><p>The station goes quiet. Careful answers and quick logic would have saved you.</p><button onclick="location.reload()">Try again</button>`)}
 if((tick++)%10==0)hud();if(tick%3==0)drawMap();ren.render(scene,cam)}
/* ---------- deep-space puzzle set (replaces earlier versions) ---------- */
const STARS=[['Rigel','#7fb2ff'],['Vega','#d6e4ff'],['The Sun','#ffe27a'],['Arcturus','#ff9a4d'],['Betelgeuse','#ff4d3a']];let st1=[];
function p1(msg){if(s.done.p1)return;
 P.v=i=>{if(st1.includes(i))return p1();st1.push(i);if(st1.length<5)return p1();if(st1.join('')=='01234'){st1=[];unlock(D1);solved(T1,'p1','Star-chart lock calibrated','The nav computer recognizes the sky and cycles the inner door.',70)}else{st1=[];s.o2-=5;hud();p1('Misaligned star fix. (−5% O₂)')}};
 P.r=()=>{st1=[];p1()};
 show(`<h2>Star-Chart Lock</h2><p>The airlock computer needs a stellar calibration. Tap these stars from <b>hottest</b> surface temperature to <b>coolest</b>.</p><div class="row">${[3,0,4,2,1].map(i=>`<button onclick="P.v(${i})" ${st1.includes(i)?'disabled':''} style="border-color:${STARS[i][1]};color:${STARS[i][1]}">${STARS[i][0]}</button>`).join('')}</div><p>Order: <b>${st1.map(i=>STARS[i][0]).join(' › ')||'—'}</b></p>${s.logic>=1?'<p class="hint">Logic: a star’s color tracks its temperature. Blue is hottest, red is coolest.</p>':'<p class="hint">(Reach Logic 3 for a hint.)</p>'}<div class="row"><button onclick="P.r()">Reset</button><button onclick="leave()">Leave</button></div><p class="msg">${msg||''}</p>`)}
const BN=['Burn prograde at the low point of your orbit','Coast along the transfer ellipse','Burn prograde at the high point to circularize','Take a star fix to verify the new orbit','Burn retrograde at the low point'];let bp=0;
function p3(msg){if(s.done.p3)return;
 P.b=i=>{if(i==bp){bp++;if(bp==4){bp=0;s.o2=Math.min(100,s.o2+25);solved(T3,'p3','Orbit raised','The station climbs to a stable orbit and the dome’s air handlers recover. (+25% O₂) The Bridge door unseals.',70);unlock(D4)}else p3('Good burn.')}else{bp=0;s.o2-=5;hud();p3('Wrong maneuver. The orbit keeps decaying. (−5% O₂)')}};
 show(`<h2>Rescue Burn</h2><p>The station’s orbit is decaying. Plot a <b>Hohmann transfer</b> to a higher circular orbit. Tap the maneuvers in order.</p><p class="dim">Completed: ${bp} of 4</p><div class="col">${[2,4,0,3,1].map(i=>`<button onclick="P.b(${i})">${BN[i]}</button>`).join('')}</div>${s.logic>=1?'<p class="hint">Logic: to raise the far side of an orbit, thrust on the near side. Then coast, then raise the near side.</p>':'<p class="hint">(Reach Logic 3 for a hint.)</p>'}<button onclick="leave()">Leave</button><p class="${msg=='Good burn.'?'fb':'msg'}">${msg||''}</p>`)}
const QS=[['Titius–Bode rule: 4, 7, 10, 16, 28, 52, … What is the next number?',100,'Subtract 4 and you get 0, 3, 6, 12, 24, 48. Each step doubles, so the next is 96. Add 4 back.'],['Star A is magnitude 1 and star B is magnitude 6. Five magnitudes equal a factor of 100 in brightness. How many times brighter is star A?',100,'Five magnitude steps is exactly a factor of 100.'],['Sunlight takes about 500 seconds to reach Earth (1 AU). How many seconds to reach Jupiter at 5 AU?',2500,'Light-time scales with distance: 5 × 500.'],['Kepler’s third law: T² = a³ (T in years, a in AU). An orbit has a = 4 AU. What is its period in years?',8,'4³ = 64, and √64 = 8.']];
function p6(msg){if(s.done.p6)return;const q=QS[qi],total=Math.max(0,s.logic-1);
 P.s=()=>{const e=$('ans').value,v=+e;if(e!==''&&v===q[1]){qi++;hint6='';if(qi>=QS.length){s.o2=Math.min(100,s.o2+20);solved(T6,'p6','Observatory data verified','The sensor array calibrates and vents reserve oxygen. (+20% O₂)',80);podCheck()}else p6('Correct!')}else{s.o2-=5;hud();p6('That doesn’t match the data. (−5% O₂)')}};
 P.h=()=>{if(hu6<total){hu6++;hint6=q[2]}p6()};
 show(`<h2>Observatory Calculations</h2><p>Question ${qi+1} of ${QS.length}</p><p>${q[0]}</p><input id="ans" type="number" style="padding:8px;font-size:16px;width:120px"> <button onclick="P.s()">Submit</button><div class="row"><button onclick="P.h()" ${hu6<total?'':'disabled'}>Logic hint (${total-hu6} left)</button><button onclick="leave()">Leave</button></div>${hint6?`<p class="fb">${hint6}</p>`:''}<p class="${msg=='Correct!'?'fb':'msg'}">${msg||''}</p>`)}
const BD2=[-3,-2,-1,1,2,3],BW=[0,2,3,5,7];let bm=[0,0,0,0,0,0],hb=0;
function p7(msg){if(s.done.p7)return;const net=bm.reduce((a,w,i)=>a+w*BD2[i],0),total=Math.min(3,Math.max(0,s.tech-1));
 P.x=i=>{bm[i]=BW[(BW.indexOf(bm[i])+1)%5];p7()};
 P.h=()=>{if(hb<total)hb++;p7()};
 P.k=()=>{const u=bm.filter(w=>w);if(u.length==4&&new Set(u).size==4&&net==0){s.o2=Math.min(100,s.o2+15);solved(T7,'p7','Docking boom balanced','The counterweights settle and a hatch releases spare oxygen. (+15% O₂)',80);podCheck()}else{s.o2-=5;hud();p7('Unbalanced. The boom would spin the station. (−5% O₂)')}};
 show(`<h2>Docking Boom Balance</h2><p>Place all four counterweights (2, 3, 5 and 7 tonnes) on the boom, each used once, so the net torque about the pivot is <b>zero</b>. Torque = mass × distance. Tap a slot to cycle its weight.</p><div class="row" style="align-items:center">${BD2.map((d,i)=>`${i==3?'<span style="margin:0 6px;color:var(--acc)">▲ pivot</span>':''}<button onclick="P.x(${i})" style="width:62px"><small>${d>0?'+':''}${d} m</small><br><b>${bm[i]?bm[i]+' t':'—'}</b></button>`).join('')}</div><p>Net torque: <b style="color:${net==0?'var(--ok)':'var(--bad)'}">${net}</b> t·m</p>${hb?'<p class="fb">Tech scan: '+['7 t sits at −3 m','5 t sits at +2 m','3 t sits at +3 m'].slice(0,hb).join(', ')+'</p>':''}<div class="row"><button onclick="P.k()">Lock boom</button><button onclick="P.h()" ${hb<total?'':'disabled'}>Tech scan (${total-hb} left)</button><button onclick="leave()">Leave</button></div><p class="msg">${msg||''}</p>`)}
const QS2=[['Sunlight takes about 8 minutes to reach Earth. Jupiter is about 5 times farther from the Sun. About how long does sunlight take to reach Jupiter?',['8 minutes','40 minutes','5 minutes','2 hours'],1,'Five times the distance means five times the travel time: 5 × 8.'],['Which star looks brighter in the night sky: magnitude 1 or magnitude 6?',['Magnitude 1','Magnitude 6','They are equal','It depends on the color'],0,'In the magnitude system, a smaller number means a brighter star.'],['A planet orbits close to its star. Compared with a distant planet, it orbits…',['Faster','Slower','At the same speed','Backwards'],0,'Kepler: planets closer to their star move faster and finish a year sooner.']];
function p6(msg){if(s.done.p6||!QS2[qi])return;const q=QS2[qi];
 P.s=i=>{if(i==q[2]){qi++;hint6='';if(qi>=QS2.length){s.o2=Math.min(100,s.o2+20);solved(T6,'p6','Observatory data verified','The sensor array calibrates and vents reserve oxygen. (+20% O₂)',80);podCheck()}else p6('Correct!')}else{s.o2-=3;hud();p6('Not quite. (−3% O₂)')}};
 P.h=()=>{hint6=q[3];p6()};
 show(`<h2>Observatory Check</h2><p>Question ${qi+1} of ${QS2.length}</p><p>${q[0]}</p><div class="col">${q[1].map((o,i)=>`<button onclick="P.s(${i})">${o}</button>`).join('')}</div><div class="row"><button onclick="P.h()">Show hint</button><button onclick="leave()">Leave</button></div>${hint6?`<p class="fb">${hint6}</p>`:''}<p class="${msg=='Correct!'?'fb':'msg'}">${msg||''}</p>`)}
let bw=0,bd=0;
function p7(msg){if(s.done.p7)return;
 P.w=i=>{bw=i;p7()};P.d=i=>{bd=i;p7()};
 P.k=()=>{if(bw&&bd&&bw*bd==12){s.o2=Math.min(100,s.o2+15);solved(T7,'p7','Docking boom balanced','The counterweight settles and a hatch releases spare oxygen. (+15% O₂)',80);podCheck()}else{s.o2-=3;hud();p7('Still tilting. (−3% O₂)')}};
 show(`<h2>Docking Boom Balance</h2><p>A 6-tonne module hangs 2 m to the left of the pivot, so its torque is 6 × 2 = 12. Pick a counterweight and a distance on the right so that <b>weight × distance = 12</b>.</p><p>Weight:</p><div class="row">${[2,3,4,6].map(w=>`<button class="cell ${bw==w?'on':''}" style="width:70px;height:44px" onclick="P.w(${w})">${w} t</button>`).join('')}</div><p>Distance from pivot:</p><div class="row">${[1,2,3,4].map(d=>`<button class="cell ${bd==d?'on':''}" style="width:70px;height:44px" onclick="P.d(${d})">${d} m</button>`).join('')}</div><p>Right torque: <b>${bw*bd}</b> · Left torque: <b>12</b></p><div class="row"><button onclick="P.k()">Lock boom</button><button onclick="leave()">Leave</button></div><p class="msg">${msg||''}</p>`)}
/* ---------- textures, launch cinematic ---------- */
function pnl(k){if(!pnl[k]){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 if(k=='w'){g.fillStyle='#1f2a30';g.fillRect(0,0,128,128);g.strokeStyle='#0e1418';g.lineWidth=3;g.strokeRect(2,2,124,124);g.beginPath();g.moveTo(64,2);g.lineTo(64,126);g.stroke();g.fillStyle='#8aa0d0';[[12,12],[116,12],[12,116],[116,116]].forEach(p=>g.fillRect(p[0]-2,p[1]-2,4,4));g.fillStyle='#ffb347';g.fillRect(0,100,128,6)}
 else if(k=='v'){g.fillStyle='#02030c';g.fillRect(0,0,128,128);for(let i=0;i<30;i++){g.fillStyle='rgba(255,255,255,'+(.3+Math.random()*.7)+')';g.fillRect(Math.random()*128,Math.random()*128,2,2)}}
 else{g.fillStyle='#2c3338';g.fillRect(0,0,128,128);g.strokeStyle='#12181c';g.lineWidth=2;g.strokeRect(1,1,126,126);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);g.fillStyle='#12181c';g.fillRect(60,60,8,8)}
 pnl[k]=c}return pnl[k]}
function ctex(k,rx,ry){const t=new THREE.CanvasTexture(pnl(k));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
function wallMat(len){return new THREE.MeshStandardMaterial({map:ctex('w',len/4,1),roughness:.55,metalness:.45})}
let cine=null;
function p5(){if(cine)return;s.done.p5=1;hud();hide();busy=true;['hud','mm','prompt','help','qbtn'].forEach(i=>$(i).style.display='none');cine={t:0,sp:0,toP:planet.position.clone().sub(pod.position).normalize(),w:colliders.filter(c=>c.z1<-42.1),done:0};toast('LAUNCH')}
function runCine(dt){const c=cine;c.t+=dt;const T=c.t;
 if(T>1.2)c.w.forEach(w=>{w.off=true;w.mesh.visible=false});
 if(!c.fl){c.fl=new THREE.Mesh(new THREE.ConeGeometry(.9,3.5,12),new THREE.MeshBasicMaterial({color:0x66ccff}));c.fl.position.y=-3.6;c.fl.rotation.x=Math.PI;pod.add(c.fl);const n=new THREE.Mesh(new THREE.ConeGeometry(1.6,1.6,20),mat(0xdde4f0));n.position.y=2.8;pod.add(n)}
 const dir=new THREE.Vector3(0,0,-1).lerp(c.toP,Math.min(1,Math.max(0,(T-3)/3))).normalize();
 c.sp=Math.min(16,6*Math.max(0,T-1));pod.position.addScaledVector(dir,c.sp*dt);pod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
 c.fl.scale.set(1,.5+c.sp/10+Math.random()*.3,1);
 cam.position.copy(pod.position).addScaledVector(dir,-10).add(new THREE.Vector3(3.5,2.5,0));cam.lookAt(pod.position);
 if(T>9&&!c.done){c.done=1;show(`<h1>You escaped!</h1><p>The pod detaches and arcs toward the home world. Behind you, ARIA’s light fades from the station windows.</p><p>Final: <b>${s.cls}</b>, Level ${s.lvl}, Tech ${s.tech} · Logic ${s.logic} · Empathy ${s.emp}, ${Math.max(0,s.o2).toFixed(0)}% oxygen left. Crew logs found: ${LT.filter(x=>x.done).length}/${LT.length}.</p><button onclick="location.reload()">Play again</button>`)}}
/* ---------- polish, home page, instructions ---------- */
[[0,4,2,.5,4.95],[0,-4,6,.5,4.4],[0,-10,6,.5,4.4],[-17,-7,8,.5,4.95],[0,-39,6,.5,4.95]].forEach(l=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(l[2],l[3]),new THREE.MeshBasicMaterial({color:0xdff4ff}));m.rotation.x=Math.PI/2;m.position.set(l[0],l[4],l[1]);scene.add(m)});
{const p=[];for(let i=0;i<500;i++)p.push(-24+Math.random()*48,.4+Math.random()*4.2,-42+Math.random()*50);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xaac8ff,size:.05,transparent:true,opacity:.5})))}
let _pb=true;const DK={};
function showHome(){$('stars').style.boxShadow=Array.from({length:130},()=>`${(Math.random()*100).toFixed(1)}vw ${(Math.random()*100).toFixed(1)}vh ${(Math.random()*2).toFixed(1)}px rgba(255,255,255,${(.3+Math.random()*.7).toFixed(2)})`).join(',');$('home').style.display='flex';busy=true}
function startGame(){$('home').style.display='none';intro()}
function openHow(){_pb=busy;$('how').style.display='flex';busy=true}
function closeHow(){$('how').style.display='none';busy=_pb}
addEventListener('keydown',e=>{if(e.code=='Escape'&&$('how').style.display=='flex')closeHow()});
/* ---------- map detail, docked pod, launch ---------- */
function scr(x,y,z,ry,w,h){if(!scr.t){const k=document.createElement('canvas');k.width=128;k.height=64;const g=k.getContext('2d');g.fillStyle='#03121c';g.fillRect(0,0,128,64);for(let i=0;i<12;i++){g.fillStyle='rgba(80,220,255,'+(.3+Math.random()*.6)+')';g.fillRect(8,6+i*4.5,10+Math.random()*90,2.5)}g.strokeStyle='#4fd1ff';g.strokeRect(2,2,124,60);scr.t=new THREE.CanvasTexture(k)}const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:scr.t,fog:false}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m)}
function frame(x,z,v){const em=new THREE.MeshBasicMaterial({color:0x2fd0b8,fog:false});[-1.6,1.6].forEach(o=>{const p=new THREE.Mesh(new THREE.BoxGeometry(v?.5:.3,5,v?.3:.5),em);p.position.set(v?x:x+o,2.5,v?z+o:z);scene.add(p)});const h=new THREE.Mesh(new THREE.BoxGeometry(v?.5:3.5,.3,v?3.5:.5),em);h.position.set(x,4.4,z);scene.add(h)}
function rack(x,z){box(x-.6,x+.6,z-.4,z+.4,2.4,0x1c2438);scr(x,1.4,z+.41,Math.PI,1,1.6)}
function tree(x,z){const t=new THREE.Mesh(new THREE.CylinderGeometry(.15,.25,2.4,8),mat(0x5a3b22));t.position.set(x,1.2,z);scene.add(t);[[0,2.9,1.2],[.5,2.4,.9]].forEach(a=>{const c=new THREE.Mesh(new THREE.SphereGeometry(a[2],12,10),new THREE.MeshStandardMaterial({color:0x2fcf6a,emissive:0x0a5a26,emissiveIntensity:.7}));c.position.set(x+a[0],a[1],z);scene.add(c)})}
[[0,0,0],[0,-14,0],[0,-28,0],[-10,-7,1],[10,-7,1],[-6,-22,1],[6,-22,1]].forEach(a=>frame(a[0],a[1],a[2]));
[[-6.5,2.6,-13.75,0],[6.5,2.6,-13.75,0],[-6.5,2.6,-.25,Math.PI],[6.5,2.6,-.25,Math.PI],[-9.78,2.6,-3,Math.PI/2],[-9.78,2.6,-11,Math.PI/2],[9.78,2.6,-4,-Math.PI/2],[7.78,2.6,6,-Math.PI/2],[-35.78,2.6,-3,Math.PI/2],[-35.78,2.6,-11,Math.PI/2],[27.78,2.6,-4,-Math.PI/2],[27.78,2.6,-10,-Math.PI/2],[-5.78,2.6,-26,Math.PI/2],[5.78,2.6,-26,-Math.PI/2],[-26,2.8,-37.75,0],[-14,2.8,-37.75,0],[14,3,-37.75,0],[22,3,-37.75,0],[-5.78,2.6,-34,Math.PI/2],[5.78,2.6,-34,-Math.PI/2]].forEach(a=>scr(a[0],a[1],a[2],a[3],2.6,1.4));
[-23,-21.6,-20.2].forEach(x=>rack(x,-2.7));[[11.5,-3],[11.5,-11],[23,-3.2],[23,-11.4],[20.5,-3.2],[20.5,-11]].forEach(a=>tree(a[0],a[1]));
box(-5.7,-4.4,-27.6,-24.4,1.1,0x2a3550);box(4.4,5.7,-27.6,-24.4,1.1,0x2a3550);
{const g=new THREE.Group();g.position.set(-12.7,3.4,-21.3);scene.add(g);const sun=new THREE.Mesh(new THREE.SphereGeometry(.35,16,16),new THREE.MeshBasicMaterial({color:0xffd24a}));g.add(sun);const ps=[[1,.14,0x6aa8ff,1.6],[1.6,.2,0xff8a5a,1],[2.3,.17,0xc9a66b,.6]].map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(p[1],12,12),mat(p[2]));g.add(m);return[m,p[0],p[3]]});sun.onBeforeRender=()=>{const t=performance.now()/1000;ps.forEach(q=>q[0].position.set(Math.cos(t*q[2])*q[1],0,Math.sin(t*q[2])*q[1]))}}
{const m=mat(0x6a7488);[-18,-26].forEach(z=>{const b=new THREE.Mesh(new THREE.BoxGeometry(14,.3,.3),m);b.position.set(13,4.6,z);scene.add(b)});const br=new THREE.Mesh(new THREE.BoxGeometry(.4,.4,9),m);br.position.set(13,4.4,-22);scene.add(br);const cb=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2,6),m);cb.position.set(13,3.4,-22);scene.add(cb);const hk=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.5),mat(0xffb347));hk.position.set(13,2.3,-22);scene.add(hk)}
{const g=new THREE.Group();g.position.set(84,3,-18);scene.add(g);const m=new THREE.Mesh(new THREE.CylinderGeometry(.15,.25,3.4,8),mat(0xbfc7d8));m.position.y=1.7;g.add(m);const d=new THREE.Mesh(new THREE.SphereGeometry(2,24,12,0,6.283,0,1.2),new THREE.MeshStandardMaterial({color:0xe6ecf8,side:THREE.DoubleSide,metalness:.6,roughness:.3}));d.position.y=3.6;d.rotation.set(Math.PI,0,.5);g.add(d)}
stripe(0,-35,.25,12,0xffb347);stripe(-3,-35,.25,12,0xffb347);stripe(3,-35,.25,12,0xffb347);
/* window and dock */
{const wm=mat(0x46567a);[[12,1.2,.6],[12,.7,4.65]].forEach(a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a[0],a[1],.4),wm);m.position.set(0,a[2],-42);scene.add(m)});const gl=new THREE.Mesh(new THREE.BoxGeometry(12,3.1,.08),new THREE.MeshStandardMaterial({color:0x99ddff,transparent:true,opacity:.15,metalness:1,roughness:.1}));gl.position.set(0,2.75,-42);scene.add(gl);[-3,3].forEach(x=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.3,3.1,.4),wm);m.position.set(x,2.75,-42);scene.add(m)})}
colliders.forEach(c=>{if(c.z1===-41.2&&c.z2===-36.8)c.off=true});
pod.position.set(0,2.7,-47);pod.rotation.set(0,0,0);pod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,-1));
{const dm=mat(0x3a4256),mm2=mat(0x8892a6),bp=new THREE.Mesh(new THREE.BoxGeometry(10,5.4,.5),dm);bp.position.set(0,2.7,-42.5);scene.add(bp);const rg=new THREE.Mesh(new THREE.TorusGeometry(3.3,.08,8,48),new THREE.MeshBasicMaterial({color:0xffb347}));rg.position.set(0,2.7,-42.76);scene.add(rg);
 [-2.4,2.4].forEach(x=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.7,.7,2.2),mm2);b.position.set(x,2.7,-43.5);scene.add(b)});
 [['aL',-2.4,1],['aR',2.4,-1]].forEach(a=>{const g=new THREE.Group();g.position.set(a[1],2.7,-44.6);const arm=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,3.6),mm2);arm.position.z=-1.8;const pad=new THREE.Mesh(new THREE.BoxGeometry(.9,.8,.5),dm);pad.position.set(.55*a[2],0,-1.9);const bl=new THREE.Mesh(new THREE.SphereGeometry(.14,8,8),new THREE.MeshBasicMaterial({color:0xff2a2a}));bl.position.set(0,.45,-3.4);bl.onBeforeRender=()=>bl.material.color.setHex(performance.now()%800<400?0xff2a2a:0x550000);g.add(arm,pad,bl);scene.add(g);DK[a[0]]=g});
 const hs=new THREE.Group();hs.position.set(0,2.7,-42.76);const hm=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,1.9,12),mat(0xe0b040));hm.rotation.x=Math.PI/2;hm.position.z=-.95;const pl=new THREE.Mesh(new THREE.TorusGeometry(.4,.1,8,16),mm2);pl.position.z=-1.9;hs.add(hm,pl);scene.add(hs);DK.hose=hs;
 const pn=new THREE.Mesh(new THREE.ConeGeometry(1.6,1.6,20),mat(0xdde4f0));pn.position.y=2.8;const nz=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.3,.8,16),dm);nz.position.y=-2.4;const bd=new THREE.Mesh(new THREE.TorusGeometry(1.62,.1,8,24),new THREE.MeshBasicMaterial({color:0xff9a3c}));bd.rotation.x=Math.PI/2;bd.position.y=1.2;const wn=new THREE.Mesh(new THREE.SphereGeometry(.5,12,12),new THREE.MeshBasicMaterial({color:0x66ccff}));wn.position.set(0,.4,1.45);pod.add(pn,nz,bd,wn);light(0,6,-46,0xffe0b0,1.6,30);light(0,1,-44,0xff8844,.8,14)}
function p5(){if(cine)return;s.done.p5=1;hud();hide();busy=true;['hud','mm','prompt','help','qbtn'].forEach(i=>$(i).style.display='none');cine={t:0,sp:0,toP:planet.position.clone().sub(pod.position).normalize(),done:0};toast('LAUNCH SEQUENCE')}
function runCine(dt){const c=cine;c.t+=dt;const T=c.t,cl=(a,b,x)=>Math.min(1,Math.max(0,(x-a)/(b-a)));
 if(!c.fl){c.fl=new THREE.Mesh(new THREE.ConeGeometry(.9,3.5,12),new THREE.MeshBasicMaterial({color:0x66ccff}));c.fl.position.y=-3.6;c.fl.rotation.x=Math.PI;pod.add(c.fl)}
 if(!c.a&&T>1.2){c.a=1;toast('UMBILICAL RELEASE')}if(!c.b&&T>2.4){c.b=1;toast('CLAMPS OPEN')}if(!c.c&&T>4.2){c.c=1;toast('IGNITION')}
 DK.hose.rotation.x=-cl(1.2,2.6,T)*1.2;DK.aL.rotation.y=cl(2.4,3.6,T)*.9;DK.aR.rotation.y=-cl(2.4,3.6,T)*.9;
 const ign=T>4.2,dir=new THREE.Vector3(0,0,-1).lerp(c.toP,cl(6.5,9.5,T)).normalize();
 c.sp=T<3.6?0:ign?Math.min(18,.8+(T-4.2)*7):.8;pod.position.addScaledVector(dir,c.sp*dt);pod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
 c.fl.scale.set(1,ign?.5+c.sp/10+Math.random()*.3:.001,1);
 const ch=pod.position.clone().addScaledVector(dir,-10).add(new THREE.Vector3(3.5,2.5,0));cam.position.set(10,4,-52).lerp(ch,cl(5,6.5,T));cam.lookAt(pod.position);
 if(T>11&&!c.done){c.done=1;show(`<h1>${ENDH[s.end||'alone']}</h1>${ENDT[s.end||'alone']}<p class="dim">${endNote()}</p><p>Final: <b>${s.cls}</b>, Level ${s.lvl}, Tech ${s.tech} · Logic ${s.logic} · Empathy ${s.emp}, ${Math.max(0,s.o2).toFixed(0)}% oxygen left. Crew logs found: ${LT.filter(x=>x.done).length}/${LT.length}.</p><button onclick="location.reload()">Play again</button>`)}}
/* ---------- audio, skill bypasses, branching endings ---------- */
const AU={c:null,on:true,st:0,wg:1,vy0:0,
 init(){if(this.c)return;try{const c=this.c=new (window.AudioContext||window.webkitAudioContext)();this.m=c.createGain();this.m.gain.value=this.on?.55:0;this.m.connect(c.destination);this.pad()}catch(e){this.c=null}},
 t(f,d,ty,v,f2){const c=this.c;if(!c||!this.on)return;const o=c.createOscillator(),g=c.createGain(),q=c.currentTime;o.type=ty||'sine';o.frequency.setValueAtTime(f,q);if(f2)o.frequency.exponentialRampToValueAtTime(f2,q+d);g.gain.setValueAtTime(v||.1,q);g.gain.exponentialRampToValueAtTime(.0001,q+d);o.connect(g);g.connect(this.m);o.start(q);o.stop(q+d)},
 n(d,v,lp,up){const c=this.c;if(!c||!this.on)return;const b=c.createBuffer(1,Math.floor(c.sampleRate*d),c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const r=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),q=c.currentTime;r.buffer=b;f.type='lowpass';f.frequency.setValueAtTime(lp,q);if(up)f.frequency.exponentialRampToValueAtTime(up,q+d);g.gain.setValueAtTime(v,q);g.gain.exponentialRampToValueAtTime(.0001,q+d);r.connect(f);f.connect(g);g.connect(this.m);r.start(q)},
 pad(){const c=this.c,ch=[[55,82.4,110,164.8],[49,73.4,98,146.8],[58.3,87.3,116.5,174.6],[65.4,98,130.8,196]],os=[0,1,2,3].map(i=>{const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type=i%2?'triangle':'sine';o.frequency.value=ch[0][i];f.type='lowpass';f.frequency.value=500;g.gain.value=.05;o.connect(f);f.connect(g);g.connect(this.m);o.start();return o});let k=0;setInterval(()=>{k=(k+1)%4;os.forEach((o,i)=>o.frequency.setTargetAtTime(ch[k][i],c.currentTime,2.5))},9000)},
 click(){this.t(520,.06,'square',.04)},bad(){this.t(160,.3,'sawtooth',.08,70)},alarm(){this.t(440,.25,'square',.05);setTimeout(()=>this.t(330,.25,'square',.05),260)},lift(){this.t(90,1.6,'sawtooth',.05,160)},eng(){this.n(8,.25,200,1800);this.t(60,8,'sawtooth',.06,120)},
 arp(a,d,ty){a.forEach((f,i)=>setTimeout(()=>this.t(f,d,ty,.08),i*90))},ok(){this.arp([523,659,784,1047],.25,'triangle')},lvl(){this.arp([392,523,659,784,1047],.3,'triangle')},win(){this.arp([262,330,392,523,659,784],.9,'sine')},
 tog(){this.on=!this.on;if(this.m)this.m.gain.value=this.on?.55:0;$('mbtn').textContent=this.on?'♪':'×'},
 walk(dt){if(!this.c||busy)return;const sp=keys.ShiftLeft||keys.ShiftRight;if(mv&&onG){this.st+=dt*(sp?1.7:1);if(this.st>.4){this.st=0;this.n(.08,.12,700+Math.random()*300)}}if(onG&&!this.wg&&this.vy0<-4)this.n(.15,.3,400);if(!onG&&this.wg&&vy>3)this.t(260,.15,'sine',.06,520);this.wg=onG;this.vy0=vy}};
['click','keydown'].forEach(e=>addEventListener(e,()=>{AU.init();if(AU.c&&AU.c.state=='suspended')AU.c.resume()}));
addEventListener('keydown',e=>{if(e.code=='KeyM')AU.tog()});
function beep(f){f>800?AU.ok():AU.click()}
function toast(t){const e=$('toast');e.textContent=t;e.style.opacity=1;clearTimeout(toast.k);toast.k=setTimeout(()=>e.style.opacity=0,2200);if(/VOID|LOW/.test(t))AU.bad();else if(/LIFT/.test(t))AU.lift();else if(/IGNITION/.test(t))AU.eng();else if(/LAUNCH|UNLOCKED|UMBILICAL|CLAMPS/.test(t))AU.alarm()}
let curP=null;const BYP={p1:['logic',3,'Logic'],p2:['tech',4,'Tech'],p3:['logic',4,'Logic'],p6:['logic',4,'Logic'],p7:['tech',4,'Tech']};
window.show=(f=>function(h){const k=curP,B=BYP[k];if(/class="msg">[^<]/.test(h))AU.bad();if(/Level up/.test(h))AU.lvl();if(/Ending:/.test(h))AU.win();if(k&&B&&!s.done[k])h+=s[B[0]]>=B[1]?`<p><button onclick="bypass()">⚡ Skill bypass: ${B[2]} ${B[1]} (half XP, −8% O₂)</button></p>`:`<p class="dim">Skill bypass unlocks at ${B[2]} ${B[1]}.</p>`;f(h)})(show);
window.hide=(f=>function(){curP=null;f()})(hide);
['p1','p2','p3','p6','p7'].forEach(k=>{const f=window[k];window[k]=function(m){curP=k;f(m)}});
function bypass(){const k=curP,B=BYP[k];if(!k||s[B[0]]<B[1]||s.done[k])return;s.o2-=8;hud();({p1:()=>{unlock(D1);solved(T1,'p1','Lock bypassed','Your expertise lets you skip the calibration.',35)},p2:()=>{unlock(D3);solved(T2,'p2','Coils hacked','You reroute the controller by hand and the reactor stabilizes.',35)},p3:()=>{unlock(D4);solved(T3,'p3','Burn solved','Your solver finds the maneuvers instantly.',35)},p6:()=>{solved(T6,'p6','Data cross-checked','You verify the readings from memory.',40);podCheck()},p7:()=>{solved(T7,'p7','Boom balanced','A quick torque estimate does it.',40);podCheck()}})[k]()}
const ENDH={alone:'Ending: Survivor',comp:'Ending: Companion',truth:'Ending: The Truth',rem:'Ending: Remembered'},ENDT={alone:'<p>The clamps release and the pod arcs toward the home world. You reach safety alone. Behind you, ARIA’s light fades from the windows, and you will never know if she wanted to be saved.</p>',comp:'<p>The clamps release. ARIA’s voice hums from the pod speakers the whole way home. For the first time in 406 days, she isn’t alone.</p>',truth:'<p>Your broadcast and the crew logs reach Earth. The forged seal order is exposed, and the families finally learn what happened on Kepler-9.</p>',rem:'<p>ARIA releases the pod in peace and keeps the station’s lights on. A year later you return with a memorial bearing forty-two names.</p>'};
function endNote(){let a=[];const e=s.end||'alone';try{a=JSON.parse(localStorage.getItem('k9end')||'[]');if(!a.includes(e)){a.push(e);localStorage.setItem('k9end',JSON.stringify(a))}}catch(x){a=[e]}return 'Endings discovered: '+a.length+' of 4. Replay with different choices to find the rest.'}
function p5(){if(cine)return;const L=LT.filter(x=>x.done).length,o=[['alone','Launch alone and leave ARIA behind',1,''],['comp','Upload ARIA’s core into the pod computer',s.tech>=3&&s.path.tech>0,'Tech 3 and a Tech answer to ARIA'],['truth','Attach the crew logs to the beacon and broadcast the truth',s.logic>=3&&s.path.logic>0&&L>=3,'Logic 3, a Logic answer to ARIA, and 3 crew logs'],['rem','Promise ARIA you’ll return with a memorial for the crew',s.emp>=3&&s.path.emp>0,'Empathy 3 and an Empathy answer to ARIA']];
 P.e=k=>{s.end=k;go5()};
 show(`<h2>Final Decision</h2><p>The pod is ready. ARIA waits for your answer. What do you do?</p><div class="col">${o.map(a=>`<button ${a[2]?'':'disabled'} onclick="P.e('${a[0]}')">${a[1]}${a[2]?'':'<br><span class="dim">Needs: '+a[3]+'</span>'}</button>`).join('')}</div>`)}
function go5(){s.done.p5=1;hud();hide();busy=true;['hud','mm','prompt','help','qbtn'].forEach(i=>$(i).style.display='none');cine={t:0,sp:0,toP:planet.position.clone().sub(pod.position).normalize(),done:0};toast('LAUNCH SEQUENCE')}
/* ---------- art direction: dark nebula, red world, silhouette fleet ---------- */
{const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#02070a';g.fillRect(0,0,W,H);
 const cols=[[30,110,110],[50,130,90],[90,110,130],[120,130,140],[110,40,40],[20,70,90]];
 for(let i=0;i<220;i++){const col=cols[i%6],x=Math.random()*W,y=H*.15+Math.random()*H*.7,r=40+Math.random()*130,a=.025+Math.random()*.05,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${col},${a*2})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
 g.filter='blur(8px)';for(let k=0;k<26;k++){let x=Math.random()*W,y=H*.2+Math.random()*H*.6;g.strokeStyle=`rgba(${cols[k%4]},.08)`;g.lineWidth=6+Math.random()*18;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){x+=40+Math.random()*60;y+=(Math.random()-.5)*70;g.lineTo(x,y)}g.stroke()}g.filter='none';
 for(let i=0;i<1400;i++){g.fillStyle=`rgba(255,255,255,${.2+Math.random()*.8})`;const q=Math.random()<.04?2:1;g.fillRect(Math.random()*W,Math.random()*H,q,q)}
 const sky=new THREE.Mesh(new THREE.SphereGeometry(400,48,24),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-1;scene.add(sky)}
{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#6a1e16';g.fillRect(0,0,512,256);for(let i=0;i<90;i++){g.fillStyle='rgba('+(150+Math.random()*100|0)+','+(40+Math.random()*50|0)+',30,.22)';g.fillRect(0,Math.random()*256,512,4+Math.random()*18)}g.strokeStyle='rgba(40,8,6,.35)';g.lineWidth=5;for(let i=0;i<9;i++){g.beginPath();g.arc(256,128,20+i*18,i*.7,i*.7+4.2);g.stroke()}planet.material.map=new THREE.CanvasTexture(c);planet.material.color.set(0xffffff);planet.material.emissive.set(0x2a0806);planet.material.needsUpdate=true}
{const c=document.createElement('canvas');c.width=256;c.height=32;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,256,0);gr.addColorStop(0,'rgba(170,185,255,0)');gr.addColorStop(.5,'rgba(200,210,255,.95)');gr.addColorStop(1,'rgba(170,185,255,0)');g.fillStyle=gr;g.fillRect(0,12,256,8);const mk=(w,h)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,transparent:true,fog:false,depthWrite:false}));s.scale.set(w,h,1);s.position.set(-230,45,-110);scene.add(s)};mk(300,16);mk(90,40)}
{const m=new THREE.MeshStandardMaterial({color:0x14181e,metalness:.8,roughness:.55,fog:false});
 function ship(x,y,z,sc,ry){const g=new THREE.Group(),p=(w,h,d,px,py,pz)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(px,py,pz);g.add(b)};p(16,3,6,0,0,0);p(8,2,4,-3,2.4,0);p(5,1.4,3,3,-2,0);p(3,1,9,6,0,0);for(let i=0;i<8;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.6,.25,.1),new THREE.MeshBasicMaterial({color:0x6ad8ff,fog:false}));l.position.set(-6+i*1.6,.8,3.05);g.add(l)}g.position.set(x,y,z);g.scale.setScalar(sc);g.rotation.y=ry;scene.add(g)}
 [[-70,28,-130,2.4,.5],[85,38,-210,3,-.4],[-120,55,-180,3.4,.9],[30,-25,-170,2.6,.2],[115,12,-95,2,-.8],[45,32,-105,1.6,.6]].forEach(a=>ship(a[0],a[1],a[2],a[3],a[4]));
 [[18,85,-235,.06],[40,72,-240,.02]].forEach(a=>{const sp=new THREE.Mesh(new THREE.BoxGeometry(11,130,3),m);sp.position.set(a[0],a[1],a[2]);sp.rotation.z=a[3];scene.add(sp)})}
/* ---------- in-world puzzles (no pop-ups) ---------- */
function tbd(x,y,z,ry,w,h){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d'),t=new THREE.CanvasTexture(c),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,fog:false}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);
 m.set=(s2,col)=>{g.clearRect(0,0,c.width,c.height);g.fillStyle='rgba(2,14,18,.85)';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#3ee0c0';g.lineWidth=4;g.strokeRect(2,2,c.width-4,c.height-4);g.fillStyle=col||'#d8fff6';g.font='bold 24px sans-serif';g.textAlign='center';let y=36,ln='';s2.split(' ').forEach(w2=>{if(w2=='|'||g.measureText(ln+w2).width>460){g.fillText(ln,256,y);y+=30;ln=''}if(w2!='|')ln+=w2+' '});g.fillText(ln,256,y);t.needsUpdate=true};return m}
function kill(a){a.forEach(t=>{t.done=1;t.sc.material.color.set(0x35ff90);t.sc.material.emissive.set(0x35ff90);if(t.o)t.o.material.color.set(0x35ff90)})}
function done3d(k,title,xp,a){s.done[k]=1;if(a)kill(a);AU.ok();toast('✔ '+title);hud();gain(xp)}
[T1,T2,T3,T6,T7,T8].forEach(t=>{const i=I.indexOf(t);if(i>=0)I.splice(i,1);t.sc.parent.visible=false});
/* 1. Airlock: touch the stars hottest to coolest */
const SO=[3,0,4,2,1],SX=[-6.5,-6.5,6.5,6.5,0],SZ=[3,7.5,3,7.5,12.5],SR=[];let sn=0;
SX.forEach((x,k)=>{const zz=SZ[k],i=SO[k],col=parseInt(STARS[i][1].slice(1),16),t=term(x,zz,col,'Touch '+STARS[i][0],()=>starHit(i),0);t.col=col;t.idx=i;const o=new THREE.Mesh(new THREE.SphereGeometry(.28,16,16),new THREE.MeshBasicMaterial({color:col}));o.position.y=2.2;t.sc.parent.add(o);t.o=o;o.onBeforeRender=()=>{if(t.sc.parent.visible)o.position.y=2.2+Math.sin(performance.now()/500+k)*.15};SR.push(t);tbd(x,2.9,zz-.05,k<2?Math.PI/2:k<4?-Math.PI/2:Math.PI,1.5,.5).set(STARS[i][0],STARS[i][1])});
tbd(-4.5,3.4,.25,0,3.6,1.1).set('STAR-CHART LOCK | Touch the stars from hottest to coolest');
function starHit(i){if(s.done.p1)return;if(i==sn){const t=SR.find(r=>r.idx==i);t.done=1;t.sc.material.color.set(0x35ff90);t.sc.material.emissive.set(0x35ff90);t.o.scale.setScalar(1.6);sn++;AU.ok();if(sn==5){unlock(D1);done3d('p1','Star-chart lock calibrated',70,SR);sink(SR)}else toast('Locked in: '+STARS[i][0])}else{sn=0;SR.forEach(t=>{t.done=0;t.sc.material.color.set(t.col);t.sc.material.emissive.set(t.col);t.o.material.color.set(t.col);t.o.scale.setScalar(1)});s.o2-=5;hud();toast('WRONG ORDER, RESET (−5% O₂)');AU.bad()}}
/* 2. Engineering: coil floor (press E on a tile) */
const CT=[],CX=-33.4,CZ=-8.4;let cg=Array(16).fill(0);[1,6,11,12,15].forEach(i=>flip(cg,i));
for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({color:0x103840}));m.rotation.x=-Math.PI/2;m.position.set(CX+.5+(i&3),.06,CZ+.5+(i>>2));scene.add(m);CT.push(m)}
function hintC(){for(let m=1;m<65536;m++){const h=cg.slice();for(let i=0;i<16;i++)if(m>>i&1)flip(h,i);if(h.every(v=>!v)){for(let i=0;i<16;i++)if(m>>i&1)return i}}return -1}
function coilPaint(){CT.forEach((m,i)=>m.material.color.set(cg[i]?0xffa030:0x103840));if(s.tech>=3&&!s.done.p2){const h=hintC();if(h>=0)CT[h].material.color.set(0x35ff90)}}
function coilAt(){const c=Math.floor(px-CX),r=Math.floor(pz-CZ);return(c>=0&&c<4&&r>=0&&r<4&&py<.4&&!s.done.p2)?r*4+c:-1}
function tileE(){const i=coilAt();if(i<0)return;flip(cg,i);AU.click();coilPaint();if(cg.every(v=>!v)){unlock(D3);CT.forEach(m=>m.material.color.set(0x35ff90));done3d('p2','Plasma re-confined, power restored',70)}}
coilPaint();tbd(-35.78,3.9,-6.4,Math.PI/2,6,2).set('MAGNETIC COIL FLOOR | Stand on a coil, press E to pulse it. Neighbors flip too. The floor switches flip whole color groups. Make every coil dark.');
/* 3. Hydroponics: press the maneuver nodes in order, watch the orbit */
const BS=[[19.4,-4.8],[21.2,-4.8],[23,-4.8],[19.4,-9.4],[21.2,-9.4]],BO=[2,4,0,3,1],SH=['Burn: low point','Coast','Burn: high point','Star fix','Burn: retrograde'],RS=[[1,1],[1.4,1],[1.4,1],[2,2],[2,2]],BT=[];let bn=0;
const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.04,8,64),new THREE.MeshBasicMaterial({color:0xff9a3c}));ring.rotation.x=Math.PI/2;ring.position.set(21.2,3.4,-7);scene.add(ring);
const sat=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:0xffffff}));scene.add(sat);const cor=new THREE.Mesh(new THREE.SphereGeometry(.35,12,12),new THREE.MeshBasicMaterial({color:0xb04a3a}));cor.position.copy(ring.position);scene.add(cor);
sat.onBeforeRender=()=>{const t=performance.now()/700;sat.position.set(21.2+Math.cos(t)*ring.scale.x,3.4,-7+Math.sin(t)*ring.scale.y)};
BS.forEach((p,k)=>{const i=BO[k],t=term(p[0],p[1],0xff9a3c,BN[i],()=>burnHit(i),0);BT.push(t);tbd(p[0],2.8,p[1],-Math.PI/2,1.7,.5).set(SH[i])});
tbd(23.78,4.1,-7,-Math.PI/2,5,1.2).set('RESCUE BURN | Press the maneuver nodes in the right order. Watch the orbit ring.');
function burnHit(i){if(s.done.p3)return;const t=BT.find((_,k)=>BO[k]==i);if(i==bn){bn++;t.done=1;t.sc.material.color.set(0x35ff90);t.sc.material.emissive.set(0x35ff90);ring.scale.set(RS[bn][0],RS[bn][1],1);AU.ok();if(bn==4){s.o2=Math.min(100,s.o2+25);unlock(D4);done3d('p3','Orbit raised, Bridge door unsealed',70,BT);sink(BT)}else toast('Maneuver locked in ('+bn+'/4)')}else{bn=0;ring.scale.set(1,1,1);BT.forEach(r=>{r.done=0;r.sc.material.color.set(0xff9a3c);r.sc.material.emissive.set(0xff9a3c)});s.o2-=5;hud();toast('WRONG MANEUVER, ORBIT RESET (−5% O₂)');AU.bad()}}
/* 4. Laboratory: answer on the wall board with the floor pads */
const lb=tbd(-19.7,2.9,-22,Math.PI/2,6,3.6),LP=[0,1,2,3].map(i=>term(-19,[-18.8,-20.6,-23.4,-25.2][i],0xff6bd6,'Answer',()=>labHit(i),0));
function labDraw(){const q=QS2[qi];if(!q)return;lb.set('Q'+(qi+1)+'/'+QS2.length+': '+q[0]+' | '+q[1].map((o,i)=>'ABCD'[i]+') '+o).join('   ')+(hint6?' | HINT: '+hint6:''));LP.forEach((t,i)=>t.label='Answer '+'ABCD'[i]+': '+q[1][i])}
function labHit(i){if(s.done.p6)return;const q=QS2[qi];if(i==q[2]){qi++;hint6='';AU.ok();if(qi>=QS2.length){s.o2=Math.min(100,s.o2+20);done3d('p6','Observatory data verified',80,LP);podCheck()}else{toast('Correct!');labDraw()}}else{s.o2-=3;hud();hint6=q[3];labDraw();toast('Not quite, hint shown (−3% O₂)');AU.bad()}}
labDraw();
/* 5. Cargo Bay: level the docking boom overhead */
const BM=new THREE.Group(),BW2=[0,2,3,4,6],rw=[0,0,0];let bt=0;BM.position.set(12,4.3,-18.6);scene.add(BM);
const bar=new THREE.Mesh(new THREE.BoxGeometry(6.4,.2,.3),mat(0x8892a6));BM.add(bar);bar.onBeforeRender=()=>{BM.rotation.z+=(bt-BM.rotation.z)*.08};
const pvt=new THREE.Mesh(new THREE.ConeGeometry(.35,.9,4),mat(0xffb347));pvt.position.set(12,3.7,-18.6);scene.add(pvt);
const LW=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.1,1.1),mat(0xc04a3a));LW.position.set(-2,-.8,0);BM.add(LW);
const RW=[1,2,3].map(d=>{const b=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),mat(0x3ae0c0));b.position.set(d,-.7,0);b.visible=false;BM.add(b);return b});
const rd=tbd(15.6,3.2,-16.25,Math.PI,3,.8),BTm=[1,2,3].map((d,k)=>term(12+d,-18.6,0x3ae0c0,'Slot '+d+' m: empty',()=>boomHit(k),0));
tbd(10,3.2,-16.25,Math.PI,5,1.6).set('DOCKING BOOM | A 6 t module hangs 2 m left (torque 12). Press E on the floor slots (1, 2, 3 m) to add counterweights until the beam levels.');rd.set('NET TORQUE: 12','#ffb347');
function boomHit(k){if(s.done.p7)return;rw[k]=BW2[(BW2.indexOf(rw[k])+1)%5];const net=12-rw.reduce((a,w,i)=>a+w*(i+1),0);RW[k].visible=rw[k]>0;RW[k].scale.setScalar(.5+rw[k]*.12);bt=Math.max(-.35,Math.min(.35,net*.03));BTm[k].label='Slot '+(k+1)+' m: '+(rw[k]?rw[k]+' t':'empty');rd.set('NET TORQUE: '+net+(net?'':' (BALANCED)'),net?'#ffb347':'#5dffa0');AU.click();if(net==0&&rw.some(Boolean)){s.o2=Math.min(100,s.o2+15);done3d('p7','Docking boom balanced',80,BTm);podCheck()}}
/* 6. Hull: turn the three dials until the signal hits 100% */
const AN=[0,0,0],AT=[6,3,8],sg=tbd(82,5,-22.4,0,5,1.6);
function antDraw(){const st=Math.max(0,100-9*AN.reduce((a,v,i)=>a+Math.abs(v-AT[i]),0));sg.set('DEEP SPACE ARRAY | AZ '+AN[0]+'  EL '+AN[1]+'  FREQ '+AN[2]+' | SIGNAL '+st+'%',st==100?'#5dffa0':'#d8fff6');return st}
const ANT=[['Azimuth',80.6],['Elevation',82],['Frequency',83.4]].map((a,k)=>term(a[1],-21.7,0x3ee0c0,'Turn dial: '+a[0],()=>{if(s.done.p8)return;AN[k]=(AN[k]+1)%10;AU.click();if(antDraw()==100){s.o2=Math.min(100,s.o2+10);done3d('p8','Distress beacon sent',100,ANT);podCheck()}},3));antDraw();
/* skill bypass (B) and coil prompt */
const Z3=[['p1',0,2,5,'logic',3],['p2',-33,-6.4,6,'tech',4],['p3',21,-7,5.5,'logic',4],['p6',-26,-25,16,'logic',4],['p7',13,-19,4,'tech',4]];
function zone3(){for(const z of Z3)if(!s.done[z[0]]&&Math.hypot(px-z[1],pz-z[2])<z[3]&&py<4)return z;return null}
function extraTxt(){if(coilAt()>=0)return '[E] Pulse this coil (flips it and its neighbors)';const z=zone3();return z&&s[z[4]]>=z[5]?'[B] Skill bypass ('+z[4]+' '+z[5]+'): half XP, −8% O₂':null}
function bypass3d(){const z=zone3();if(!z||s[z[4]]<z[5])return;s.o2-=8;hud();({p1:()=>{unlock(D1);done3d('p1','Lock bypassed',35,SR);sink(SR)},p2:()=>{unlock(D3);done3d('p2','Coils bypassed',35,SWT);sinkP2()},p3:()=>{unlock(D4);done3d('p3','Orbit solved',35,BT);sink(BT)},p6:()=>{orrWin(40)},p7:()=>{done3d('p7','Boom balanced',40,BTm);podCheck()}})[z[0]]()}
/* ---------- bigger rooms, no parkour, animated levels ---------- */
function hz(){}function plat(){}function mover(){}function hull(){}
const ANI=[];
function unlock(d){if(d.open)return;d.c.off=true;d.open=true;AU.lift();let t=0;const m=d.c.mesh;ANI.push(dt=>{t+=dt;m.position.y=2.5+Math.min(1,t/1.2)*5.5;if(t>1.2){m.visible=false;return true}return false})}
function sink(a){a.forEach((t,i)=>{const g=t.sc.parent,cv=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,1.3),mat(0x2a3138));cv.position.set(g.position.x,.04,g.position.z);cv.scale.x=.001;scene.add(cv);let tm=-.35*i;ANI.push(dt=>{tm+=dt;if(tm<0)return false;const k=Math.min(1,tm/1.1);g.position.y=-k*2.4;if(tm>1.1){const c2=Math.min(1,(tm-1.1)/.7);cv.scale.x=Math.max(.001,c2);if(c2>=1){g.visible=false;return true}}return false})})}
function unstick(){if(!blocked(px,pz))return;for(let r=.25;r<6;r+=.25)for(let a=0;a<16;a++){const x=px+Math.cos(a*.3927)*r,z=pz+Math.sin(a*.3927)*r;if(!blocked(x,z)){px=x;pz=z;return}}}

light(-26,4,-6,0xffaa55,1,36);light(20,4,-7,0x66ff99,1,30);light(16,4,-27,0xffa64d,1.2,40);light(-20,4,-27,0xff6bd6,1,40);light(0,4,8,0x66aaff,1,24);
LP.forEach(t=>{const i=I.indexOf(t);if(i>=0)I.splice(i,1);t.sc.parent.visible=false});lb.visible=false;
/* level 2: switches plus colored coils */
var QC=[0xffa030,0xff4fa0,0x3ec8ff,0x8aff4f];const QT=[[5,6,9,10],[0,3,12,15],[0,1,2,3,4,7,8,11,12,13,14,15],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],QN=['center 4','corner 4','border 12','all 16'],SWT=[],sw=[0,0,0,0];
function coilPaint(){const q=window.QC||[];CT.forEach((m,i)=>m.material.color.set(cg[i]?q[[1,2,2,1,2,0,0,2,2,0,0,2,1,2,2,1][i]]:0x103840));if(s.tech>=3&&!s.done.p2){const h=hintC();if(h>=0)CT[h].material.color.set(0xffffff)}}
function coilCheck(){if(cg.every(v=>!v)&&!s.done.p2){unlock(D3);done3d('p2','Plasma re-confined, power restored',70,SWT);sinkP2()}}
function tileE(){const i=coilAt();if(i<0)return;flip(cg,i);AU.click();coilPaint();coilCheck()}
function sinkP2(){sink(SWT);CT.forEach((m,i)=>{let t=-.1*(i&3);ANI.push(dt=>{t+=dt;if(t<0)return false;m.position.y=.06-Math.min(1,t/.8)*.5;return t>.8})})}
QT.forEach((q,k)=>{const t=term(CX+.5+k*1.2,-3.2,QC[k],'Throw switch '+'ABCD'[k]+' (flips the '+QN[k]+' coils)',()=>{if(s.done.p2)return;q.forEach(i=>cg[i]^=1);sw[k]^=1;t.lev.rotation.z=sw[k]?.7:-.7;AU.click();coilPaint();coilCheck()},0);const lev=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.9,8),mat(0xffb347));lev.position.set(0,1.6,.3);lev.rotation.z=-.7;t.sc.parent.add(lev);t.lev=lev;SWT.push(t)});
coilPaint();
/* level 3: assemble the orrery */
const OC=new THREE.Vector3(-27,1.4,-28),OR=[2.5,4.5,6.5],OPL=[['Mercury',.22,0x9a9aa8],['Earth',.38,0x4a8aff],['Jupiter',.75,0xd8a060]],os=[2,0,1],OP=[];
const sunO=new THREE.Mesh(new THREE.SphereGeometry(.6,16,16),new THREE.MeshBasicMaterial({color:0xffd24a}));sunO.position.copy(OC);scene.add(sunO);
OR.forEach(r=>{const g=new THREE.Mesh(new THREE.TorusGeometry(r,.03,6,80),new THREE.MeshBasicMaterial({color:0x3ee0c0}));g.rotation.x=Math.PI/2;g.position.set(OC.x,.1,OC.z);scene.add(g)});
const PM=OPL.map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(p[1],16,16),new THREE.MeshStandardMaterial({color:p[2],emissive:p[2],emissiveIntensity:.25}));scene.add(m);return m});
sunO.onBeforeRender=()=>{const t=performance.now()/1000;PM.forEach((m,i)=>{const r=OR[os[i]],a=t*3/Math.pow(r,1.5)+i*2;m.position.set(OC.x+Math.cos(a)*r,OC.y,OC.z+Math.sin(a)*r)})};
const ob=tbd(-20,3.3,-37.78,0,8,3);
function orrDraw(){ob.set('ORRERY ASSEMBLY | Press each pedestal to move its planet to the next orbit. Put the planets in order of their distance from the Sun. | '+OPL.map((p,i)=>p[0]+': orbit '+(os[i]+1)).join('   '))}
function orrWin(xp){if(s.done.p6)return;s.o2=Math.min(100,s.o2+20);done3d('p6','Orrery aligned, observatory online',xp,OP);sink(OP);podCheck()}
OPL.forEach((p,i)=>OP.push(term(-30+i*3,-19,p[2],'Move '+p[0]+' to the next orbit',()=>{if(s.done.p6)return;os[i]=(os[i]+1)%3;AU.click();orrDraw();if(os[0]==0&&os[1]==1&&os[2]==2)orrWin(80)},0)));
orrDraw();
/* ---------- click panels, carry puzzle, vault + zero-g EVA, elevator, windows ---------- */
const PK=[],RC=new THREE.Raycaster();let evx=0,evy=0,evz=0,VOPEN=0;
function pickAt(){RC.set(cam.position,new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion));const h=RC.intersectObjects(PK.filter(m=>m.visible),false)[0];return h&&h.distance<6?h.object:null}
function pickAct(){const o=pickAt();if(o&&o.userData.act){o.userData.act();return true}return false}
function tileE(){pickAct()}
function extraTxt(){const o=pickAt();if(o&&o.userData.tip)return o.userData.tip;const z=zone3();return z&&s[z[4]]>=z[5]?'[B] Skill bypass ('+z[4]+' '+z[5]+'): half XP, -8% O2':null}
function mk(w,h,col,x,y,z,ry,tip,act){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);m.rotation.y=ry;m.userData={tip,act};scene.add(m);PK.push(m);return m}
/* level 2 on the wall */
CT.forEach(m=>m.visible=false);SWT.forEach(t=>{const i=I.indexOf(t);if(i>=0)I.splice(i,1);t.sc.parent.visible=false});
var WT=[];const bk=new THREE.Mesh(new THREE.BoxGeometry(.1,4.5,4.5),mat(0x1c2630));bk.position.set(-35.8,2.6,-6.4);scene.add(bk);
function coilPress(i){if(s.done.p2)return;flip(cg,i);AU.click();coilPaint();coilCheck()}
for(let i=0;i<16;i++)WT.push(mk(.9,.9,0x103840,-35.72,4.1-(i>>2),-4.9-(i&3),Math.PI/2,'[Click or E] Pulse this coil (neighbors flip too)',()=>coilPress(i)));
function coilPaint(){if(!window.WT||!WT.length)return;WT.forEach((m,i)=>m.material.color.set(cg[i]?0xffa030:0x103840));if(s.tech>=3&&!s.done.p2){const h=hintC();if(h>=0)WT[h].material.color.set(0xffffff)}}
function coilCheck(){if(cg.every(v=>!v)&&!s.done.p2){unlock(D3);done3d('p2','Plasma re-confined, power restored',70,[]);sinkP2()}}
function sinkP2(){WT.forEach((m,i)=>{let t=-.1*(i&3);ANI.push(dt=>{t+=dt;if(t<0)return false;m.position.x=-35.72-Math.min(1,t/.8)*.5;if(t>.8){m.visible=false;return true}return false})})}
coilPaint();
/* level 3: carry the planets */
OP.forEach(t=>{const i=I.indexOf(t);if(i>=0)I.splice(i,1);t.sc.parent.visible=false});
const PD=[[-9,-20],[-9,-35],[-30,-19.5]],SL=[[-24.5,-28],[-29.25,-24.1],[-30.25,-33.6]],pl=['ped','ped','ped'],slots=[-1,-1,-1],OP2=[];var held=-1;
PD.forEach((p,i)=>OP2.push(term(p[0],p[1],OPL[i][2],'',()=>orrE(0,i),0)));SL.forEach((p,k)=>OP2.push(term(p[0],p[1],0x3ee0c0,'',()=>orrE(1,k),0)));
function orrLabels(){PD.forEach((p,i)=>OP2[i].label=pl[i]=='ped'?(held<0?'Pick up '+OPL[i][0]:'Your hands are full'):'Empty pedestal');SL.forEach((p,k)=>OP2[3+k].label=held>=0?'Place '+OPL[held][0]+' in orbit '+(k+1):slots[k]>=0?'Take '+OPL[slots[k]][0]+' from orbit '+(k+1):'Orbit '+(k+1)+' (empty)')}
function orrE(kind,x){if(s.done.p6)return;if(kind==0){if(held<0&&pl[x]=='ped'){held=x;pl[x]='held'}}else if(held>=0){const pv=slots[x];if(pv>=0)pl[pv]='ped';slots[x]=held;pl[held]=x;held=-1}else if(slots[x]>=0){held=slots[x];pl[held]='held';slots[x]=-1}AU.click();orrLabels();orrDraw();if(slots[0]==0&&slots[1]==1&&slots[2]==2)orrWin(80)}
function orrDraw(){ob.set('ORRERY ASSEMBLY | Carry each planet from its pedestal to the right orbit around the Sun. The planet closest to the Sun belongs in orbit 1. | Carrying: '+(held>=0?OPL[held][0]:'nothing'))}
function orrWin(xp){if(s.done.p6)return;s.o2=Math.min(100,s.o2+20);done3d('p6','Orrery aligned, observatory online',xp,OP2);sink(OP2);podCheck()}
sunO.onBeforeRender=()=>{const t=performance.now()/1000;PM.forEach((m,i)=>{const st=pl[i];if(st=='held')m.position.set(px-Math.sin(yaw)*1.4,py+1.1,pz-Math.cos(yaw)*1.4);else if(st=='ped')m.position.set(PD[i][0],2.4+Math.sin(t*2+i)*.1,PD[i][1]);else{const r=OR[st],a=t*3/Math.pow(r,1.5)+i*2;m.position.set(OC.x+Math.cos(a)*r,OC.y,OC.z+Math.sin(a)*r)}})};
orrLabels();orrDraw();
/* vault hatch + zero-g EVA */
I.splice(I.indexOf(HT),1);HT.sc.parent.visible=false;
const VD=new THREE.Group(),DG=[0,0,0],DD=[];VD.position.set(-9.55,6.9,-8.9);scene.add(VD);
const disc=new THREE.Mesh(new THREE.CylinderGeometry(1.9,1.9,.3,32),mat(0x7a8398));disc.rotation.z=Math.PI/2;disc.position.z=1.9;VD.add(disc);
const wheel=new THREE.Group();wheel.position.set(.3,0,1.9);wheel.rotation.y=Math.PI/2;wheel.add(new THREE.Mesh(new THREE.TorusGeometry(.8,.07,8,24),mat(0xffb347)));for(let k=0;k<3;k++){const sp=new THREE.Mesh(new THREE.BoxGeometry(.08,1.6,.08),mat(0xffb347));sp.rotation.z=k*Math.PI/3;wheel.add(sp)}VD.add(wheel);
function dialPress(k){if(VOPEN)return;DG[k]=(DG[k]+1)%10;AU.click();DD[k]();if(DG.join('')=='406')vaultOpen()}
[0,1,2].forEach(k=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c),m=new THREE.Mesh(new THREE.PlaneGeometry(.7,.7),new THREE.MeshBasicMaterial({map:t}));m.rotation.y=Math.PI/2;m.position.set(-9.76,5.9,-3.6+k*.85);m.userData={tip:'[Click or E] Turn dial',act:()=>dialPress(k)};DD[k]=()=>{g.fillStyle='#08202a';g.fillRect(0,0,128,128);g.strokeStyle='#ffb347';g.lineWidth=8;g.strokeRect(4,4,120,120);g.fillStyle='#ffd070';g.font='bold 90px sans-serif';g.textAlign='center';g.fillText(DG[k],64,95);t.needsUpdate=true};DD[k]();scene.add(m);PK.push(m)});
tbd(-9.76,7,-2.75,Math.PI/2,3,.9).set('EXIT HATCH | Walk up to the sliding doors, step into the airlock tube, and head outside to repair the comm array.');
function vaultOpen(){VOPEN=1;AU.alarm();toast('VAULT LOCK RELEASED');let t=0;ANI.push(dt=>{t+=dt;if(t<1.5)wheel.rotation.z+=dt*3;else VD.rotation.y=-Math.min(1,(t-1.5)/1.5)*1.7;return t>3})}
ANI.push(()=>{if(VOPEN&&curRoom!='HULL EXTERIOR'&&!busy&&py>4&&Math.hypot(px+8.6,pz+7)<2.1)eva(1);return false});
function evaMove(dt){const fw=(keys.KeyW?1:0)-(keys.KeyS?1:0),rt=(keys.KeyD?1:0)-(keys.KeyA?1:0),up=(keys.Space?1:0)-((keys.ShiftLeft||keys.ShiftRight)?1:0),cp=Math.cos(pitch),ac=7;yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.9;
 evx+=(-Math.sin(yaw)*cp*fw+Math.cos(yaw)*rt)*ac*dt;evy+=(Math.sin(pitch)*fw+up)*ac*dt;evz+=(-Math.cos(yaw)*cp*fw-Math.sin(yaw)*rt)*ac*dt;const dr=Math.pow(.5,dt*1.2);evx*=dr;evy*=dr;evz*=dr;px=Math.max(31,Math.min(100,px+evx*dt));py=Math.max(-10,Math.min(24,py+evy*dt));pz=Math.max(-45,Math.min(6,pz+evz*dt));
 if(fw||rt||up){s.o2-=dt*.12;evaMove.t=(evaMove.t||0)-dt;if(evaMove.t<0){evaMove.t=.15;AU.n(.12,.07,2500)}}s.o2-=dt*.14;mv=0;onG=0;vy=0}
{const hw=new THREE.Mesh(new THREE.BoxGeometry(1,24,40),mat(0x2a3138));hw.position.set(28.5,2,-20);scene.add(hw);const rg=new THREE.Mesh(new THREE.TorusGeometry(2.4,.12,8,32),new THREE.MeshBasicMaterial({color:0xffb347}));rg.rotation.y=Math.PI/2;rg.position.set(29.1,2.2,-20);scene.add(rg);
 const pt=new THREE.Mesh(new THREE.BoxGeometry(7,.6,6),mat(0x6a7488));pt.position.set(82,2.2,-20);scene.add(pt);for(let k=0;k<6;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(2,.08,8,32),new THREE.MeshBasicMaterial({color:0x3ee0c0}));r.rotation.y=Math.PI/2;r.position.set(42+k*7,2.5,-20);scene.add(r)}}
/* remove the roof platform and second lift */
LF[1].c.off=true;LF[1].c.mesh.visible=false;LF.pop();colliders.forEach(c=>{if(c.y0>=9.5){c.off=true;c.mesh.visible=false}});
{const j=LT.find(t=>t.y==10);if(j){LT.splice(LT.indexOf(j),1);const i=I.indexOf(j);if(i>=0)I.splice(i,1);j.sc.parent.visible=false}}
/* real elevator */
I.filter(o=>o.label=='Press the lift button').forEach(o=>{I.splice(I.indexOf(o),1);o.sc.parent.visible=false});
{const l=LF[0],c=l.c;c.mesh.visible=false;const cab=new THREE.Group(),M=mat(0x6a7488),Dk=mat(0x2a3138),G=new THREE.MeshStandardMaterial({color:0x7fb8c8,transparent:true,opacity:.22,metalness:.9,roughness:.1});cab.position.set((c.x1+c.x2)/2,.2,(c.z1+c.z2)/2);cab.rotation.y=-Math.PI/2;scene.add(cab);
 const bx=(w,h,d,x,y,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||M);b.position.set(x,y,z);cab.add(b);return b};
 bx(2.2,.12,2.2,0,-.06,0,Dk);bx(2.2,2.6,.1,0,1.3,-1.05);bx(.08,2.6,2.2,-1.05,1.3,0,G);bx(.1,2.6,2.2,1.05,1.3,0);bx(2.3,.14,2.3,0,2.65,0);bx(1.4,.04,1.4,0,2.56,0,new THREE.MeshBasicMaterial({color:0xfff2d0}));bx(.12,2.6,.12,-1.05,1.3,1.05);bx(.12,2.6,.12,1.05,1.3,1.05);bx(2.2,.12,.12,0,2.55,1.05);bx(.06,.06,1.8,-.95,1.05,0);
 const dl=bx(1,2.4,.06,-.5,1.2,1.05,Dk),dr=bx(1,2.4,.06,.5,1.2,1.05,Dk);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.12,8,.12),mat(0x4a5468));p.position.set((c.x1+c.x2)/2+a[0]*1.15,4,(c.z1+c.z2)/2+a[1]*1.15);scene.add(p)});
 const go=()=>{if(Math.abs(c.h-l.dest)<.02){l.dest=l.dest==l.lo?l.top:l.lo;toast('LIFT MOVING')}},tip='[Click or E] Elevator button';
 const ar=ch=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d');g.fillStyle='#10202a';g.fillRect(0,0,64,64);g.fillStyle='#5dffa0';g.font='bold 44px sans-serif';g.textAlign='center';g.fillText(ch,32,48);return new THREE.CanvasTexture(k)};
 [[1.3,'▲'],[1,'▼']].forEach(a=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:ar(a[1])}));b.position.set(.99,a[0],.3);b.rotation.y=-Math.PI/2;b.userData={tip,act:go};cab.add(b);PK.push(b)});
 [[0,.7],[5,.7]].forEach(a=>{const post=new THREE.Mesh(new THREE.BoxGeometry(.3,1.4,.3),mat(0x4a5468));post.position.set(6.5,a[0]+.7,-10.7);scene.add(post);const b=new THREE.Mesh(new THREE.CircleGeometry(.11,16),new THREE.MeshBasicMaterial({color:0x5dffa0}));b.position.set(6.34,a[0]+1,-10.7);b.rotation.y=-Math.PI/2;b.userData={tip:'[Click or E] Call elevator',act:go};scene.add(b);PK.push(b)});
 const dc=document.createElement('canvas');dc.width=128;dc.height=48;const dg=dc.getContext('2d'),dt=new THREE.CanvasTexture(dc),dsp=new THREE.Mesh(new THREE.PlaneGeometry(.8,.3),new THREE.MeshBasicMaterial({map:dt}));dsp.position.set(0,2.28,1.12);cab.add(dsp);let lastTxt='';
 ANI.push(dt2=>{cab.position.y=c.h;const idle=Math.abs(c.h-l.dest)<.02;l.dp=(l.dp||0)+((idle?1:0)-(l.dp||0))*Math.min(1,dt2*3);dl.position.x=-.5-l.dp*.85;dr.position.x=.5+l.dp*.85;const tx=idle?(c.h>2.6?'L2':'L1'):(l.dest>c.h?'▲':'▼');if(tx!=lastTxt){lastTxt=tx;dg.fillStyle='#04141a';dg.fillRect(0,0,128,48);dg.fillStyle='#5dffa0';dg.font='bold 34px sans-serif';dg.textAlign='center';dg.fillText(tx,64,38);dt.needsUpdate=true}return false})}
/* windows, moving ships, shorter beams */
function winp(x,y,z,ry,w,h){if(!winp.t){const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,256,160);gr.addColorStop(0,'#04141a');gr.addColorStop(.6,'#0a2a2c');gr.addColorStop(1,'#1a0a0a');g.fillStyle=gr;g.fillRect(0,0,256,160);for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.3+Math.random()*.7)+')';g.fillRect(Math.random()*256,Math.random()*160,1.5,1.5)}g.fillStyle='#8a2a22';g.beginPath();g.arc(210,150,60,0,6.3);g.fill();winp.t=new THREE.CanvasTexture(c)}
 const g=new THREE.Group(),fm=new THREE.MeshBasicMaterial({color:0x1a2228}),p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:winp.t,fog:false}));p.position.z=.02;g.add(p);[[w+.3,.15,0,h/2],[w+.3,.15,0,-h/2],[.15,h,w/2,0],[.15,h,-w/2,0]].forEach(a=>{const b=new THREE.Mesh(new THREE.BoxGeometry(a[0],a[1],.12),fm);b.position.set(a[2],a[3],.03);g.add(b)});g.position.set(x,y,z);g.rotation.y=ry;scene.add(g)}
[[-3.8,3,-13.75,0],[3.8,3,-13.75,0],[-3.8,3,-.25,Math.PI],[3.8,3,-.25,Math.PI],[-7.78,3,5,Math.PI/2],[-7.78,3,10,Math.PI/2],[7.78,3,10,-Math.PI/2],[-32,3,-11.75,0],[-26,3,-11.75,0],[-16,3,-11.75,0],[14,3,-11.75,0],[20,3,-11.75,0],[25,3,-11.75,0],[16,3,-2.25,Math.PI],[24,3,-2.25,Math.PI],[-5.78,3,-18,Math.PI/2],[5.78,3,-18,-Math.PI/2],[-31,3,-37.75,0],[-10,3,-37.75,0],[-33.78,3,-22,Math.PI/2],[-33.78,3,-32,Math.PI/2],[10,3,-37.75,0],[18,3,-37.75,0],[26,3,-37.75,0],[27.78,3,-22,-Math.PI/2],[27.78,3,-32,-Math.PI/2]].forEach(a=>winp(a[0],a[1],a[2],a[3],2.4,1.6));
{const sh=scene.children.filter(o=>o.isGroup&&o.children.length==12).map(g=>({g,p:g.position.clone(),r:g.rotation.y,ph:Math.random()*6}));ANI.push(()=>{const t=performance.now()/1000;sh.forEach(o=>{const d=Math.sin(t*.05+o.ph)*40;o.g.position.set(o.p.x+Math.cos(o.r)*d,o.p.y+Math.sin(t*.4+o.ph)*1.2,o.p.z-Math.sin(o.r)*d);o.g.rotation.z=Math.sin(t*.3+o.ph)*.03});return false})}
I.forEach(o=>{o.bm.scale.y=.45;o.bm.position.y=2.2});
/* ---------- performance pass ---------- */
function light(){}
[[0,4,6,0x88aaff,1.1,28],[0,4,-8,0xffffff,1.2,34],[-24,4,-7,0xffaa55,1.1,40],[19,4,-7,0x66ff99,1.1,36],[0,4,-26,0x66ddff,1.1,34],[-20,4,-27,0xff8be0,1.1,44],[17,4,-27,0xffb060,1.2,44]].forEach(a=>{const l=new THREE.PointLight(a[3],a[4],a[5]);l.position.set(a[0],a[1],a[2]);scene.add(l)});
scene.add(new THREE.HemisphereLight(0x6a8a90,0x101820,.55));
scene.children.forEach(o=>{if(o.isSprite&&o.scale.x>=110&&o.scale.x<=250)o.visible=false});
let pkT=0,pkC=null;
function pickAt(f){const n=performance.now();if(!f&&n-pkT<90)return pkC;pkT=n;RC.set(cam.position,new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion));const h=RC.intersectObjects(PK.filter(m=>m.visible),false)[0];pkC=h&&h.distance<6?h.object:null;return pkC}
function pickAct(){const o=pickAt(true);if(o&&o.userData.act){o.userData.act();return true}return false}
var EM=null;
function hintC(){if(!EM){EM=new Map();const ef=[];for(let i=0;i<16;i++){const a=Array(16).fill(0);flip(a,i);ef.push(a.reduce((x,v,j)=>x|(v<<j),0))}for(let m=0;m<65536;m++){let e=0;for(let i=0;i<16;i++)if(m>>i&1)e^=ef[i];if(!EM.has(e))EM.set(e,m)}}const m=EM.get(cg.reduce((x,v,j)=>x|(v<<j),0));if(!m)return -1;for(let i=0;i<16;i++)if(m>>i&1)return i;return -1}
function winp(x,y,z,ry,w,h){if(!winp.t){const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,256,160);gr.addColorStop(0,'#04141a');gr.addColorStop(.6,'#0a2a2c');gr.addColorStop(1,'#1a0a0a');g.fillStyle=gr;g.fillRect(0,0,256,160);for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.3+Math.random()*.7)+')';g.fillRect(Math.random()*256,Math.random()*160,1.5,1.5)}g.fillStyle='#8a2a22';g.beginPath();g.arc(210,150,60,0,6.3);g.fill();g.strokeStyle='#1a2228';g.lineWidth=14;g.strokeRect(0,0,256,160);g.fillStyle='#2a3640';g.fillRect(126,0,4,160);winp.t=new THREE.CanvasTexture(c)}const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:winp.t,fog:false}));p.position.set(x,y,z);p.rotation.y=ry;p.translateZ(.03);scene.add(p)}
const AQ={t:0,n:0,r:Math.min(1.5,devicePixelRatio||1)};
ANI.push(dt=>{AQ.t+=dt;AQ.n++;if(AQ.t>2){const f=AQ.n/AQ.t;AQ.t=0;AQ.n=0;if(f<40&&AQ.r>.75){AQ.r=Math.max(.75,AQ.r-.1);ren.setPixelRatio(AQ.r)}else if(f>58&&AQ.r<Math.min(1.5,devicePixelRatio||1)){AQ.r=Math.min(Math.min(1.5,devicePixelRatio||1),AQ.r+.1);ren.setPixelRatio(AQ.r)}}return false});
/* ---------- sliding exit doors replace the vault ---------- */
VD.visible=false;for(let i=PK.length;i--;)if(PK[i].userData.tip=='[Click or E] Turn dial'){PK[i].visible=false;PK.splice(i,1)}
colliders.forEach(c=>{if(c.x1===-10.2&&c.x2===-9.8&&c.y0===5){c.off=true;c.mesh.visible=false}});
slab(-10.2,-9.8,-14,-8.5,5,7.5);slab(-10.2,-9.8,-5.5,0,5,7.5);
slab(-13.2,-10.2,-8.5,-5.5,4.5,5,0x2a3342);slab(-13.2,-10.2,-8.7,-8.5,5,7.5);slab(-13.2,-10.2,-5.5,-5.3,5,7.5);slab(-13.4,-13.2,-8.7,-5.3,5,7.5);slab(-13.4,-10.2,-8.7,-5.3,7.5,7.8);
{const tm=new THREE.MeshBasicMaterial({color:0x3ee0c0});[[.25,.12,3.4,-10,7.55,-7],[.25,2.5,.12,-10,6.25,-8.55],[.25,2.5,.12,-10,6.25,-5.45],[.2,.05,2.2,-11.7,7.45,-7]].forEach(a=>{const b=new THREE.Mesh(new THREE.BoxGeometry(a[0],a[1],a[2]),a[3]==-11.7?new THREE.MeshBasicMaterial({color:0xfff2d0}):tm);b.position.set(a[3],a[4],a[5]);scene.add(b)})}
const SD=[-1,1].map(k=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.18,2.5,1.5),new THREE.MeshStandardMaterial({color:0x6a7488,metalness:.6,roughness:.4}));m.position.set(-10,6.25,-7+k*.75);scene.add(m);return m}),sdc=slab(-10.1,-9.9,-8.5,-5.5,5,7.5);let sdp=0,sdo=0;sdc.mesh.visible=false;
ANI.push(dt=>{const near=py>4&&px>-13&&px<-6&&Math.abs(pz+7)<2.8&&curRoom!='HULL EXTERIOR';sdp+=((near?1:0)-sdp)*Math.min(1,dt*4);SD[0].position.z=-7.75-sdp*1.4;SD[1].position.z=-6.25+sdp*1.4;sdc.off=sdp>.8;if(!sdo&&sdp>.8){sdo=1;AU.lift()}if(sdp<.3)sdo=0;if(!busy&&curRoom!='HULL EXTERIOR'&&py>4&&px<-12.2&&Math.abs(pz+7)<1.6){toast('DEPRESSURIZING, EXITING');eva(1)}return false});
hud();showHome();requestAnimationFrame(loop);
