// أبطال العوالم: first-person platformer. x is across the track, d is distance along it (world z = -d).
{const $=i=>document.getElementById(i),B=document.body,cv=$('cv'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches;
const ORDER=[4,3,0,5,1,2],BOSS=['العقرب العملاق','ملك الأعماق','عملاق الجليد','الفك الكبير','ملك الظلال','وحش الكوكب'];
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .800-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.800z"/></svg>',stars=n=>`<div class="st">${[0,1,2].map(i=>`<span class="${i<n?'y':''}">${STAR}</span>`).join('')}</div>`;
let save={};try{save=JSON.parse(localStorage.getItem('abtal')||'{}')||{}}catch(e){}
const keep=()=>{try{localStorage.setItem('abtal',JSON.stringify(save))}catch(e){}};
const best=i=>(save.s||{})[i]|0;
const tabs=()=>{$('tabs').innerHTML=ORDER.map(i=>`<button data-i="${i}" aria-pressed="${i==wi}" aria-label="${WORLDS[i].name}، ${best(i)} من 3 نجوم"><img src="hero${i}.jpg" alt="">${WORLDS[i].name}${stars(best(i))}</button>`).join('')};
$('box').innerHTML=SVG.box;
let wi=4,R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){}
tabs();
if(!R){$('play').textContent='جهازك ما يدعم اللعبة'}else{
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.autoClear=false;
const GOAL=138,ARENA=117,ATK=.42,cam=new T.PerspectiveCamera(72,1,.08,330),hcam=new T.PerspectiveCamera(60,1,.05,10),hs=new T.Scene(),hl=new T.HemisphereLight('#fff','#888',2),hd=new T.DirectionalLight('#fff',2);
cam.rotation.order='YXZ';hd.position.set(-2,4,3);hs.add(hl,hd);
let W,C,sc,hero,p,crates,coins,en,parts,shots,boss,mode='menu',t=0,hearts,nG,nC,nB,shake=0,ac,tipT=0,quiet=0,key={},stick={x:0,y:0},yaw=0,pitch=-.08,third=save.hero!==false,snd=save.snd!==0,arena=false,q=0;
const cp=new T.Vector3(),cache=[];
const beep=(f,f2,d,type='square',v=.05)=>{if(!snd||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(ac.destination);o.start();o.stop(n+d)};
const tip=(s,d=3)=>{$('tip').textContent=s;$('tip').classList.add('on');tipT=d};
const segAt=d=>W.segs.find(s=>d>=s[0]&&d<=s[1]);
const ground=(x,d,m=.25,w=W)=>{let y=-99;for(const s of w.segs)if(d>s[0]-m&&d<s[1]+m&&Math.abs(x-s[2])<s[3]/2+m)y=Math.max(y,s[4]);return y};
const canvas=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'));return new T.CanvasTexture(k)};
const H=canvas(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffffb0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128)});window.HALO=()=>H;
const skyTex=c=>{const k=canvas(16,256,x=>{const g=x.createLinearGradient(0,0,0,256);[0,.28,.44,.55].forEach((s,i)=>g.addColorStop(s,c[i]));x.fillStyle=g;x.fillRect(0,0,16,256)});k.colorSpace=T.SRGBColorSpace;return k};

function build(i){const w=WORLDS[i],s=new T.Scene();seed=11+i*97;s.fog=new T.Fog(...w.fog);
  const sky=new T.Mesh(new T.SphereGeometry(280,24,24),new T.MeshBasicMaterial({map:skyTex(w.sky),side:T.BackSide,fog:false,depthWrite:false}));s.add(sky);
  s.add(new T.HemisphereLight(...w.hemi));const l=new T.DirectionalLight(w.sun[0],w.sun[1]);l.castShadow=true;l.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);Object.assign(l.shadow.camera,{left:-20,right:20,top:24,bottom:-20,near:1,far:80});l.shadow.bias=-.0006;l.shadow.normalBias=.04;s.add(l,l.target);
  const root=new T.Group();w.build(root,s,w);const land=bake(root);s.add(land);
  if(w.water){const m=new T.Mesh(new T.PlaneGeometry(90,420),new T.MeshStandardMaterial({color:w.water,roughness:.25}));m.rotation.x=-PI/2;m.position.set(0,-6.5,-60);m.receiveShadow=true;s.add(m)}
  if(w.spr){const[c,x,y,z,k,o]=w.spr,e=new T.Sprite(new T.SpriteMaterial({map:H,color:c,fog:false,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending}));e.position.set(x,y,z);e.scale.setScalar(k);sky.add(e)}
  if(w.moon){const m=new T.Mesh(new T.SphereGeometry(13,32,20),new T.MeshBasicMaterial({color:'#fff6da',fog:false}));m.position.set(30,52,-215);sky.add(m);for(const[x,y,r]of[[-5,4,2.6],[3,-3,3.4],[5,6,1.8]]){const c=new T.Mesh(new T.CircleGeometry(r,20),new T.MeshBasicMaterial({color:'#e8dcc0',fog:false}));c.position.set(30+x,52+y,-201);sky.add(c)}}
  const tick=w.extra&&w.extra(s,sky);let fish=[];
  if(w.fish){const g=new T.PlaneGeometry(3.4,34);for(let k=0;k<16;k++){const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#bffff0',transparent:true,opacity:.08,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));m.position.set((k%2?1:-1)*(6+(k%4)*3),8,-k*10);m.rotation.z=.3;s.add(m)}
    const a=mat('#ffd84a'),b=mat('#ff7a52');for(let k=0;k<26;k++){const f=new T.Group(),m=k%3?a:b;add(f,'s',m,[0,0,0],[.12,.22,.36]);add(f,'c5',m,[0,0,-.42],[.05,.3,.2],[PI/2,0,0]);for(const e of[-1,1])add(f,'s','#10222e',[e*.1,.05,.2],.045);s.add(f);f.userData={o:rnd(130),y:rnd(0,8),x:rnd(4,10)*(k%2?1:-1),v:rnd(1,2.6)};fish.push(f)}}
  const hr=heroes[i]();s.add(hr);
  // the hero carries a little light of its own so it stands out in every world
  const own=new Map();hr.traverse(o=>{if(!o.isMesh||o.material.emissive.getHex()||o.material.transparent)return;let m=own.get(o.material);if(!m){m=o.material.clone();m.emissive.copy(m.color);m.emissiveIntensity=w.moon?.38:.2;own.set(o.material,m)}o.material=m});const bl=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({map:H,color:'#1a0a20',transparent:true,opacity:.6,depthWrite:false}));bl.rotation.x=-PI/2;s.add(bl);
  const n=220,b=new Float32Array(n*3);for(let k=0;k<n;k++)b.set([rnd(-14,14),rnd(-9,9),rnd(-18,18)],k*3);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(b,3));const pt=new T.Points(pg,new T.PointsMaterial({map:H,color:w.dust,size:w.dsz||.13,transparent:true,opacity:.85,depthWrite:false}));pt.frustumCulled=false;s.add(pt);
  let ba=null;if(w.ball){const g=new T.IcosahedronGeometry(2.7,3),v=g.attributes.position;for(let k=0;k<v.count;k++){const h=1+(hash(v.getX(k),v.getY(k),v.getZ(k))-.5)*.11;v.setXYZ(k,v.getX(k)*h,v.getY(k)*h,v.getZ(k)*h)}ba=new T.Mesh(g,mat('#f3f7ff',true));for(let k=0;k<14;k++){const y=1-2*(k+.5)/14,r=Math.sqrt(1-y*y),a=k*2.4;add(ba,'s1',mat(k%3?'#7f8fce':'#6b4634',true),[cos(a)*r*2.6,y*2.6,sin(a)*r*2.6],[.4,.3,.35])}ba.castShadow=true;s.add(ba)}
  const po=grp(s,0,ground(0,GOAL,0,w)+1.9,-GOAL);add(po,new T.TorusGeometry(1.75,.24,12,36),glow(w.pc,.45),[0,0,0]);for(let k=0;k<10;k++)add(po,'s',glow('#ffffff',.5),[cos(k*PI/5)*1.75,sin(k*PI/5)*1.75,0],.3);add(po,new T.CircleGeometry(1.65,32),new T.MeshBasicMaterial({color:w.pc,transparent:true,opacity:.45,side:T.DoubleSide}),[0,0,0]);
  const wood=[crateTex(...w.crate),crateTex('#e2342c','#b51d1d','#4d0c10',true)].map(m=>new T.MeshStandardMaterial({map:m,roughness:.8}));
  const hn=hands(i);return{s,sky,l,land,tick,fish,hr,bl,pt,ba,po,wood,hn,dyn:grp(s)}}

function load(i){if(C)hs.remove(C.hn);wi=i;W=WORLDS[i];C=cache[i]||(cache[i]=build(i));sc=C.s;hero=C.hr;hs.add(C.hn);hl.color.set(W.hemi[0]);hl.groundColor.set(W.hemi[1]);
  B.dataset.w=i;$('wn').textContent=W.name;$('wp').textContent=INFO[i].p;$('wb').textContent='الزعيم: '+BOSS[i];$('bossN').textContent=BOSS[i];$('gem').innerHTML=W.gem;tabs();reset()}
function reset(atBoss){C.dyn.clear();
  crates=W.crates.map(([d,x,h=0,k=0])=>{const y=ground(x,d)+.525+h*1.06,m=new T.Mesh(crateGeo,C.wood[k]);m.position.set(x,y,-d);m.rotation.y=(hash(d,x,h)-.5)*.16;m.castShadow=m.receiveShadow=true;C.dyn.add(m);return{d,x,y,k,m,on:1}});
  coins=W.coins.map(([d,x,h])=>{let y=ground(x,d);if(y<-9)y=Math.max(ground(x,d-2.2),ground(x,d+2.2),ground(x,d-3.4));y+=.6+h;const m=gems[wi]();m.position.set(x,y,-d);C.dyn.add(m);return{d,x,y,m,on:1}});
  en=W.foes.map(([d,x,r])=>{const m=foes[wi]();C.dyn.add(m);return{o:d,d,x,r,y:ground(x,d),m,on:1}});
  const bm=foes[wi]();bm.scale.setScalar(2.7);C.dyn.add(bm);boss={m:bm,hp:3,x:0,d:132,y:ground(0,132),cd:2,hit:0,dead:0};C.po.visible=false;
  parts=[];shots=[];hearts=3;if(!atBoss){nG=nC=nB=0;arena=false}else for(const o of[...crates,...coins,...en])if(o.d<ARENA){o.on=0;C.dyn.remove(o.m)}
  p={ph:0};spawn(atBoss?ARENA+1:0);quiet=0;hud();$('boss').classList.toggle('on',arena)}
function spawn(d){const s=segAt(d)||W.segs[0];Object.assign(p,{x:s[2],d,y:s[4],vx:0,vd:0,vy:0,atk:0,cool:0,inv:1.2,jumps:0,on:true,coy:0,buf:0,safe:d,ry:PI,ball:d-12});yaw=0;pitch=-.08;p.snap=1}
function hud(){$('hearts').innerHTML=SVG.heart.repeat(Math.max(0,hearts));$('nG').textContent=nG;$('nB').textContent=nB+'/'+W.crates.length;[...$('boss').querySelectorAll('i')].forEach((e,k)=>e.className=k<boss.hp?'':'x')}
function burst(x,y,d,c,n,f=5){for(let i=0;i<n&&parts.length<160;i++){const m=add(C.dyn,'b',mat(c),[x,y,-d],[.1+Math.random()*.2,.08,.1+Math.random()*.26]);parts.push({m,l:.8,v:[(Math.random()-.5)*f*1.6,Math.random()*f+1.5,(Math.random()-.5)*f*1.6]})}}
function gain(n){const a=Math.floor(nG/30);nG+=n;if(Math.floor(nG/30)>a&&hearts<5){hearts++;tip('قلب زيادة');beep(520,1050,.3,'triangle',.1)}}
function smash(c){if(!c.on)return;c.on=0;C.dyn.remove(c.m);nB++;if(c.k){burst(c.x,c.y,c.d,'#ff7a1c',22,9);burst(c.x,c.y,c.d,'#ffe27a',12,7);shake=.5;beep(160,30,.5,'sawtooth',.12);if(Math.hypot(c.x-p.x,c.d-p.d)<1.55)hurt();for(const o of[...crates,...en])if(o.on&&Math.hypot(o.x-c.x,o.d-c.d)<2.4)o.r?kill(o):smash(o)}else{gain(2);burst(c.x,c.y,c.d,W.shard,12);beep(240,70,.14,'square',.07)}hud()}
function kill(e){e.on=0;e.dead=1.1;e.fx=(e.x>=p.x?1:-1)*5;e.fy=11;e.fd=9;beep(500,90,.25,'square',.08);burst(e.x,e.y+.6,e.d,'#ffffff',8,5)}
function hurt(fall){if(p.inv>0&&!fall||quiet)return;hearts--;p.inv=1.6;shake=.4;$('flash').className='on';setTimeout(()=>$('flash').className='',90);beep(300,80,.35,'sawtooth',.08);hud();if(hearts<=0){quiet=.01;return}if(fall)spawn(p.safe);else{p.vy=6;p.on=false;p.vd=-5}}
function jump(){if(mode!='play'||quiet)return;p.buf=.14}
function doJump(){const first=p.on||p.coy>0;if(!first&&(!W.dj||p.jumps>1))return;p.vy=first?W.jv||11.6:W.jv2||10;p.jumps=first?1:2;p.on=false;p.coy=p.buf=0;beep(280,620,.16,'triangle',.09)}
function attack(){if(mode!='play'||quiet||p.cool>0)return;p.atk=ATK;p.cool=.55;beep(700,200,.2,'sawtooth',.04)}
// anything close and in front of the player, or touching them
const reach=(x,y,d,far=2.5)=>{const a=x-p.x,b=d-p.d,l=Math.hypot(a,b);return l<far&&Math.abs(y-p.y-.8)<2&&(l<.9||(-sin(yaw)*a+cos(yaw)*b)/l>.45)};
function input(){let x=stick.x+(key.r?1:0)-(key.l?1:0),y=stick.y+(key.u?1:0)-(key.d?1:0);const n=Math.hypot(x,y);return n>1?{x:x/n,f:y/n}:{x,f:y}}

function step(dt){t+=dt;if(tipT>0&&(tipT-=dt)<=0)$('tip').classList.remove('on');
  const go=mode=='play'&&!quiet;yaw+=((key.tl?1:0)-(key.tr?1:0))*dt*2.2;
  const I=go?input():{x:0,f:0},sp=7,k=1-Math.exp(-dt*(p.on?14:7)),fx=-sin(yaw),fd=cos(yaw);
  p.vx+=((fx*I.f+fd*I.x)*sp-p.vx)*k;p.vd+=((fd*I.f-fx*I.x)*sp-p.vd)*k;if(p.atk>0&&W.dash&&p.on&&I.f>0){p.vx+=(fx*10-p.vx)*k;p.vd+=(fd*10-p.vd)*k}
  if(p.buf>0){p.buf-=dt;doJump()}
  const ox=p.x,od=p.d,py=p.y;p.x+=p.vx*dt;p.d=Math.max(.2,p.d+p.vd*dt);if(boss.hp>0&&p.d>128.5){p.d=128.5;p.vd=Math.min(0,p.vd)}
  p.vy=Math.max(p.vy-(W.grav||30)*dt,-(W.vmax||40));p.y+=p.vy*dt;
  let g=ground(p.x,p.d);if(g>-9&&py<g-.55&&ground(ox,od)<g){p.d=od;p.x=ox;p.vd=p.vx=0;g=ground(ox,od)}
  if(p.y<=g&&py>=g-.55&&p.vy<=0){if(!p.on&&p.vy<-5){burst(p.x,g+.05,p.d,W.dust,4,1.6);p.dip=.12}p.y=g;p.vy=0;p.on=true;p.jumps=0;p.coy=.13;const s=segAt(p.d);if(s&&s[0]+1.5>p.safe)p.safe=s[0]+1.5}else if(p.y>g+.02){p.on=false;if((p.coy-=dt)<=0)p.jumps=Math.max(p.jumps,1)}
  if(p.y<-5.5&&!quiet){beep(400,60,.5,'triangle',.1);hurt(true)}
  p.atk-=dt;p.cool-=dt;p.inv-=dt;p.dip=Math.max(0,(p.dip||0)-dt);const hit=p.atk>0&&p.atk<ATK-.06;
  for(const c of crates){if(!c.on)continue;let gy=ground(c.x,c.d);for(const o of crates)if(o.on&&o!==c&&o.y<c.y-.5&&Math.abs(o.d-c.d)<.9&&Math.abs(o.x-c.x)<.9)gy=Math.max(gy,o.y+.53);gy+=.525;if(c.y>gy+.01)c.m.position.y=c.y=Math.max(gy,c.y-7*dt);
    if(hit&&reach(c.x,c.y,c.d,c.k?2.2:2.5)){smash(c);continue}
    const dx=p.x-c.x,dd=p.d-c.d,top=c.y+.525;if(Math.abs(dx)<.86&&Math.abs(dd)<.86&&p.y<top+.12&&p.y+1.5>c.y-.5){if(p.vy<-.5&&p.y>c.y+.05){const m=c.k;smash(c);if(!m){p.y=top;p.vy=8.5;p.jumps=1}}else if(c.k)smash(c);else if(Math.abs(dd)>Math.abs(dx)){p.d=c.d+Math.sign(dd||-1)*.87;p.vd=0}else{p.x=c.x+Math.sign(dx||1)*.87;p.vx=0}}}
  for(const o of coins)if(o.on){o.m.rotation.y=t*2.6+o.d;o.m.position.y=o.y+sin(t*3+o.d)*.08;if(go&&Math.hypot(o.x-p.x,o.d-p.d,(o.y-p.y-.8)*.7)<1.15){o.on=0;C.dyn.remove(o.m);nC++;gain(1);hud();burst(o.x,o.y,o.d,W.cc,3,2.5);beep(880,1500,.09,'triangle',.07)}}
  for(const e of en){if(e.dead>0){e.dead-=dt;e.m.position.x+=e.fx*dt;e.m.position.z-=e.fd*dt;e.m.position.y+=(e.fy-=26*dt)*dt;e.m.rotation.x+=9*dt;if(e.dead<=0)C.dyn.remove(e.m);continue}if(!e.on)continue;
    const a=t*1.1+e.o,s=segAt(e.o),r=Math.min(e.r,s[3]/2-.6);e.x=s[2]+sin(a)*r;e.d=e.o;e.m.position.set(e.x,e.y,-e.d);e.m.rotation.y=Math.abs(p.d-e.d)<8?Math.atan2(p.x-e.x,e.d-p.d):cos(a)>0?PI/2:-PI/2;e.m.userData.anim(t+e.o);
    if(!go)continue;if(hit&&reach(e.x,e.y+.5,e.d))kill(e);else if(Math.abs(p.x-e.x)<.85&&Math.abs(p.d-e.d)<.85&&p.y<e.y+1.5){if(p.vy<-1&&p.y>e.y+.4){kill(e);p.vy=9;p.jumps=1}else hurt()}}
  bossStep(dt,go,hit);
  if(C.ba){const b=C.ba;if(p.ball>108){if(b.visible)burst(0,2,108,'#ffffff',26,8);b.visible=false}else{b.visible=mode!='menu';if(go&&p.d>1){p.ball=Math.max(p.ball+5.2*dt,p.d-14);const gap=p.d-p.ball-2.7;if(gap<3.6&&tipT<=0)tip('الكرة وراك، اركض',.6);if(gap<.4){p.ball-=10;p.inv=0;hurt()}b.rotation.x-=dt*2.2;if((p.rum=(p.rum||0)-dt)<0){p.rum=.35;beep(70,40,.3,'sawtooth',Math.max(.01,.09-gap*.007))}}b.position.set(0,2.6,-p.ball)}}
  for(let i=parts.length;i--;){const o=parts[i];o.l-=dt;o.v[1]-=16*dt;const m=o.m;m.position.x+=o.v[0]*dt;m.position.y+=o.v[1]*dt;m.position.z+=o.v[2]*dt;m.rotation.x+=8*dt;m.rotation.z+=6*dt;if(o.l<.3)m.scale.multiplyScalar(.88);if(o.l<=0){C.dyn.remove(m);parts.splice(i,1)}}
  if(go&&boss.hp<=0&&p.d>GOAL-.7&&Math.abs(p.x)<2.2)win();
  if(quiet&&mode=='play'&&(quiet+=dt)>.9){dialog('lose')}
  pose(dt,fx,fd)}

function bossStep(dt,go,hit){const b=boss,m=b.m,ph=p.y+.95;
  if(go&&!arena&&p.d>ARENA&&p.on){arena=true;hearts=Math.max(3,hearts);hud();$('boss').classList.add('on');tip('اضرب الكرة لما تقرب منك وردها عليه',5);beep(110,60,.8,'sawtooth',.1)}
  if(b.dead>0){b.dead-=dt;m.rotation.y+=14*dt;m.scale.multiplyScalar(1-dt*1.3);m.position.y+=dt*2;if(b.dead<=0){C.dyn.remove(m);C.po.visible=true;for(const c of['#ffd23f','#ff5a5f','#2fd0c0','#ffffff'])burst(b.x,3,b.d,c,14,9);tip('هزمته! ادخل البوابة',4);beep(520,1040,.5,'triangle',.1)}}
  else if(b.hp>0){b.x=arena?sin(t*(.8+(3-b.hp)*.25))*2.6:0;b.hit-=dt;m.position.set(b.x+(b.hit>0?sin(t*60)*.15:0),b.y,-b.d);m.userData.anim(t);m.rotation.y=Math.atan2(p.x-b.x,b.d-p.d);
    if(arena&&go&&(b.cd-=dt)<0){b.cd=2.7-(3-b.hp)*.45;const o=grp(C.dyn);add(o,'s1',glow(W.pc,.9),[0,0,0],.42);const h=new T.Sprite(new T.SpriteMaterial({map:H,color:W.pc,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending}));h.scale.setScalar(2.2);o.add(h);const d0=b.d-1.8,y0=b.y+2.2,T0=Math.max(.7,(d0-p.d)/(8.5+(3-b.hp)*1.5));shots.push({m:o,x:b.x,y:y0,d:d0,vx:(p.x-b.x)/T0,vy:(ph-y0)/T0,vd:(p.d-d0)/T0,l:T0+1.2});beep(200,420,.2,'sawtooth',.07)}}
  for(let i=shots.length;i--;){const o=shots[i];o.l-=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.d+=o.vd*dt;o.m.position.set(o.x,o.y,-o.d);o.m.rotation.x+=dt*6;let end=o.l<=0;
    if(!o.back&&go){if(p.atk>0&&reach(o.x,o.y,o.d,3.4)){o.back=1;const T1=Math.max(.2,(b.d-o.d)/22);o.vx=(b.x-o.x)/T1;o.vy=(b.y+1.8-o.y)/T1;o.vd=(b.d-o.d)/T1;o.l=T1;beep(900,1800,.15,'square',.08)}else if(Math.hypot(o.x-p.x,o.d-p.d)<.8&&Math.abs(o.y-ph)<1.1){hurt();end=true}}
    else if(o.back&&end&&b.hp>0){b.hp--;b.hit=.6;shake=.35;beep(180,50,.4,'square',.12);if(b.hp<=0){b.dead=1.1;for(const s of shots)if(s!==o)s.l=0}hud()}
    if(end){burst(o.x,o.y,o.d,W.pc,10,5);C.dyn.remove(o.m);shots.splice(i,1)}}}

function pose(dt,fx,fd){const v=Math.hypot(p.vx,p.vd),menu=mode=='menu',fp=!third&&!menu;p.ph+=v*dt*1.9;
  if(menu)p.ry=(cam.aspect<.8?0:-.25)+sin(t*.7)*.22;else if(fp)p.ry=yaw+PI;else if(v>.6){let d=Math.atan2(p.vx,-p.vd)-p.ry;p.ry+=Math.atan2(sin(d),cos(d))*Math.min(1,dt*13)}
  hero.visible=!fp&&!(p.inv>0&&p.inv<1.59&&!menu&&Math.floor(t*14)%2&&hearts<3);hero.scale.setScalar(menu?1.12:.96);hero.position.set(p.x,p.y,-p.d);hero.rotation.y=p.ry+(p.atk>0&&!W.dash&&!fp?(ATK-p.atk)/ATK*PI*2:0);
  if(!fp)hero.userData.anim(t,{sw:sin(p.ph)*Math.min(1,v/6)*.95,ph:p.ph,v,air:!p.on,atk:p.atk>0,wave:menu});
  C.hn.visible=fp;if(fp)C.hn.userData.anim(t,p.atk>0?1-p.atk/ATK:-1,p.on&&!calm?v:0,!p.on);
  const by=ground(p.x,p.d);C.bl.visible=by>-9;C.bl.position.set(p.x,by+.075,-p.d);C.bl.scale.setScalar(Math.max(.5,1.3-(p.y-by)*.16));
  if(C.tick)C.tick(t,p);C.po.rotation.z=t*.4;for(const f of C.fish){const u=f.userData;f.position.set(u.x,u.y+sin(t+u.o)*.4,8-(u.o+t*u.v)%138);f.rotation.y=PI+sin(t*7+u.o)*.18}
  const b=C.pt.geometry.attributes.position,V=W.dustV;for(let i=0;i<b.count;i++){let x=b.getX(i)+(V[0]+sin(t+i)*.3)*dt,y=b.getY(i)+V[1]*(.6+(i%5)*.15)*dt;if(x>14)x-=28;if(y>9)y-=18;if(y<-9)y+=18;b.setXY(i,x,y)}b.needsUpdate=true;C.pt.position.set(p.x+fx*10,p.y+3,-p.d-fd*10);
  const z=-p.d;if(menu){const w=cam.aspect<.8,D=w?8.2:4.7;cam.position.set(p.x+(w?0:1.15),p.y+(w?1.6:1.75),z+D);cam.lookAt(p.x+(w?0:1.15),p.y+(w?1.75:1.05),z)}
  else if(fp){const bob=calm||!p.on?0:sin(p.ph*1.05)*.035*Math.min(1,v/6);cam.position.set(p.x,Math.max(p.y,-5)+1.5+bob-sin(p.dip/.12*PI)*.09,z);cam.rotation.set(pitch,yaw,0)}
  else{const w=cam.aspect<.8,D=w?7:6;cp.set(p.x-fx*D,Math.max(p.y,-3)+(w?3.7:3.3)-pitch*1.5,z+fd*D);if(p.snap){p.snap=0;cam.position.copy(cp)}else cam.position.lerp(cp,Math.min(1,dt*12));cam.lookAt(p.x+fx*3,p.y+1.15+pitch*2.5,z-fd*3)}
  if(shake>0){shake-=dt;if(!calm){cam.position.x+=(Math.random()-.5)*shake*.35;cam.position.y+=(Math.random()-.5)*shake*.35}}
  C.sky.position.set(cam.position.x,0,cam.position.z);C.l.position.set(p.x+W.sun[2][0]+fx*8,W.sun[2][1]+p.y,z+W.sun[2][2]-fd*8);C.l.target.position.set(p.x+fx*8,p.y,z-fd*8);
  for(const o of[...crates,...coins,...en])o.m.visible=Math.abs(o.d-p.d)<55;boss.m.visible=p.d>70;for(const m of C.land.children)m.visible=m.userData.far>500||Math.abs(m.userData.far-z)<W.fog[2]+18}

function win(){const c=nB/W.crates.length,g=nC/W.coins.length,n=1+(c>=.7)+(g>=.7);save.s=save.s||{};save.s[wi]=Math.max(best(wi),n);keep();[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,f,.2,'triangle',.1),i*120));dialog('win',n)}
let kind='';
function dialog(k,n){kind=k;mode='stop';key={};stick.x=stick.y=0;if(document.pointerLockElement)document.exitPointerLock();
  $('dT').textContent={win:'خلصت العالم',lose:'خلصت قلوبك',pause:'إيقاف مؤقت'}[k];$('dS').innerHTML=k=='win'?stars(n):'';
  $('dP').textContent=k=='win'?`كسرت ${nB} من ${W.crates.length} صندوق، وجمعت ${nC} من ${W.coins.length}. النجمتين الثانية والثالثة لـ70% من كل واحد.`:k=='lose'?(arena?'ترجع لبداية ساحة الزعيم.':'ترجع لبداية العالم.'):touch?'اسحب على الشاشة عشان تلف وتشوف حولك.':'الماوس للنظر، WASD أو الأسهم للحركة، المسافة للقفز، زر الماوس أو X للضربة، V للمنظور.';
  $('d1').textContent={win:'العالم التالي',lose:'حاول مرة ثانية',pause:'كمّل'}[k];$('d2').textContent='من البداية';$('d2').hidden=k=='lose'&&!arena;$('opts').hidden=k!='pause';opts();$('dlg').hidden=false;$('d1').focus({preventScroll:true})}
const opts=()=>{$('oC').textContent='المنظور: '+(third?'تشوف البطل':'من عين البطل');$('oS').textContent='الصوت: '+(snd?'شغال':'مقفل');B.classList.toggle('third',third);$('view').setAttribute('aria-label',third?'شوف من عين البطل':'شوف البطل')};
const lock=()=>{if(!touch&&cv.requestPointerLock)try{const r=cv.requestPointerLock();r&&r.catch&&r.catch(()=>{})}catch(e){}};
function play(){$('dlg').hidden=true;B.classList.remove('menu');mode='play';document.activeElement&&document.activeElement.blur();try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}size();lock()}
function start(b){reset(b);play();tip(b?'اضرب الكرة لما تقرب منك وردها عليه':W.ball?'اركض، الكرة وراك':touch?'العصا للحركة، واسحب الشاشة للنظر':'WASD للحركة، والماوس للنظر والضرب',4)}
function menu(){$('dlg').hidden=true;mode='menu';B.classList.add('menu');reset();tabs();size()}
const flip=()=>{third=!third;save.hero=third;p.snap=1;keep();opts();size()};
$('play').onclick=()=>start();$('d1').onclick=()=>{if(kind=='win'){load(ORDER[(ORDER.indexOf(wi)+1)%6]);start()}else if(kind=='lose')start(arena);else play()};$('d2').onclick=()=>{arena=false;start()};$('d3').onclick=menu;$('oC').onclick=flip;$('view').onclick=()=>{flip();$('view').blur()};$('oS').onclick=()=>{snd=!snd;save.snd=snd?1:0;keep();opts()};$('pause').onclick=()=>mode=='play'&&!quiet&&dialog('pause');
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)load(+b.dataset.i)};

const map={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr',KeyQ:'tl',KeyE:'tr'};
addEventListener('keydown',e=>{if(mode!='play'){if(e.code=='Escape'&&mode=='stop'&&kind=='pause')play();return}const k=map[e.code];if(k)key[k]=1;else if(e.code=='Space'){if(!e.repeat)jump()}else if(e.code=='KeyX'||e.code=='KeyJ')attack();else if(e.code=='KeyV')flip();else if(e.code=='Escape'||e.code=='KeyP')$('pause').click();else return;e.preventDefault()});
addEventListener('keyup',e=>{const k=map[e.code];if(k)key[k]=0});const away=()=>{key={};if(mode=='play'&&!quiet)dialog('pause')};addEventListener('blur',away);document.addEventListener('visibilitychange',()=>document.hidden&&away());
let locked=false;document.addEventListener('pointerlockchange',()=>{const n=document.pointerLockElement===cv;if(locked&&!n)away();locked=n});
const look=(dx,dy,s)=>{yaw-=dx*s;pitch=Math.max(-1.2,Math.min(1,pitch-dy*s))};let drag=null;
cv.addEventListener('pointerdown',e=>{if(mode!='play')return;if(e.pointerType=='mouse'){if(locked){attack();return}lock()}if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(mode!='play')return;if(locked)look(e.movementX,e.movementY,.0024);else if(drag&&e.pointerId==drag.id){look(e.clientX-drag.x,e.clientY-drag.y,.0058);drag.x=e.clientX;drag.y=e.clientY}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(drag&&e.pointerId==drag.id)drag=null});cv.addEventListener('contextmenu',e=>e.preventDefault());
const st=$('stick'),kn=st.firstElementChild,mv=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/46,y=(e.clientY-r.top-r.height/2)/46;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}stick.x=Math.abs(x)<.18?0:x;stick.y=Math.abs(y)<.15?0:-y;kn.style.transform=`translate(${x*38}px,${y*38}px)`};let sid=null;
st.onpointerdown=e=>{sid=e.pointerId;st.setPointerCapture(sid);mv(e)};st.onpointermove=e=>{if(e.pointerId===sid)mv(e)};st.onpointerup=st.onpointercancel=()=>{sid=null;stick.x=stick.y=0;kn.style.transform=''};
$('bJump').onpointerdown=e=>{e.preventDefault();jump()};$('bAtk').onpointerdown=e=>{e.preventDefault();attack()};

function size(){const w=innerWidth,h=innerHeight,a=w/h,m=mode=='menu';R.setPixelRatio(Math.min(devicePixelRatio,[2,1.5,1.1,.85][q]));R.setSize(w,h,false);for(const c of[cam,hcam])c.aspect=a;cam.fov=m?46:third?62:a<.8?80:70;hcam.fov=a<.8?78:60;
  // hold the hands inside a tall phone screen, and lift the menu hero above the dock
  hs.scale.set(1,1,1);for(const c of cache)if(c)c.hn.scale.x=a<.8?.62:1;m?cam.setViewOffset(w,h,0,h*(a<.8?.10:.09),w,h):cam.clearViewOffset();cam.updateProjectionMatrix();hcam.updateProjectionMatrix()}
addEventListener('resize',size);
function draw(){R.clear();R.render(sc,cam);if(C.hn.visible){R.clearDepth();R.shadowMap.autoUpdate=false;R.render(hs,hcam);R.shadowMap.autoUpdate=true}}
let last=0,sum=0,cnt=0;function loop(n){requestAnimationFrame(loop);const raw=(n-last)/1000;last=n;if(document.hidden)return;let r=Math.min(.05,raw||0);if(mode!='stop')while(r>1e-4){step(Math.min(r,.0167));r-=.0167}draw();
  // drop resolution, then shadows, when the device cannot keep up
  if(mode=='play'&&raw<.5){sum+=raw;if(++cnt==90){if(sum/90>.026&&q<3){q++;if(q==3)C.l.castShadow=false;size()}sum=cnt=0}}}
load(4);size();opts();$('play').disabled=false;$('play').textContent='العب';requestAnimationFrame(loop);
window.game={load,start,step,draw,key,jump,attack,reset,look(y){yaw=y},get s(){return{W,wi,p,crates,coins,en,boss,shots,hearts,nB,nC,mode,arena,kind,t,quiet,ground,info:R.info.render}},set k(v){key=v}};
}}
