// Small toolkit plus every character, enemy and prop, built from primitives.
const T=THREE,PI=Math.PI,sin=Math.sin,cos=Math.cos;
let seed=7;const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
const hash=(x,y,z)=>{const s=sin(Math.round(x*50)*12.9898+Math.round(y*50)*78.233+Math.round(z*50)*37.719)*43758.5453;return s-Math.floor(s)};
const mats={};
const mat=(c,flat=false,o)=>{const k=c+'|'+flat+(o?JSON.stringify(o):'');return mats[k]||(mats[k]=new T.MeshStandardMaterial({color:c,roughness:.85,flatShading:flat,...o}))};
const glow=(c,i=1)=>mat(c,false,{emissive:c,emissiveIntensity:i});
const G={s:new T.SphereGeometry(1,22,16),s1:new T.IcosahedronGeometry(1,1),b:new T.BoxGeometry(1,1,1),c:new T.ConeGeometry(1,1,10),c5:new T.ConeGeometry(1,1,6),cy:new T.CylinderGeometry(1,1,1,14),o:new T.OctahedronGeometry(1)};
const LO=new Map([[G.s,new T.SphereGeometry(1,9,7)],[G.cy,new T.CylinderGeometry(1,1,1,7)]]);
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p&&p.add(g);return g};
const add=(p,g,m,pos,sc,rot)=>{const e=new T.Mesh(typeof g==='string'?G[g]:g,typeof m==='object'?m:mat(m));e.position.set(...pos);if(sc!==undefined)typeof sc==='number'?e.scale.setScalar(sc):e.scale.set(...sc);if(rot)e.rotation.set(...rot);p.add(e);return e};
const shadows=g=>(g.traverse(o=>{if(o.isMesh)o.castShadow=true}),g);

// Merge a static group into a few vertex-coloured meshes, one per 32 units of track.
function bake(root){
  root.updateMatrixWorld(true);const bins={},v=new T.Vector3();
  root.traverse(o=>{if(!o.isMesh)return;
    const m=o.material,src=LO.get(o.geometry)||o.geometry,g=src.index?src.toNonIndexed():src.clone();g.applyMatrix4(o.matrixWorld);
    if(m.flatShading)g.computeVertexNormals();
    o.getWorldPosition(v);const k=Math.floor(-v.z/32)+(m.emissive.getHex()?'en':o.userData.noShadow?'n':'');
    const b=bins[k]||(bins[k]={p:[],n:[],c:[]}),P=g.attributes.position.array,N=g.attributes.normal.array,C=g.attributes.color&&g.attributes.color.array,c=m.color;
    for(let i=0;i<P.length;i+=3){b.p.push(P[i],P[i+1],P[i+2]);b.n.push(N[i],N[i+1],N[i+2]);
      C?b.c.push(C[i]*c.r,C[i+1]*c.g,C[i+2]*c.b):b.c.push(c.r,c.g,c.b)}g.dispose()});
  const out=new T.Group(),M=new T.MeshStandardMaterial({vertexColors:true,roughness:.92}),E=new T.MeshBasicMaterial({vertexColors:true});
  for(const k in bins){const g=new T.BufferGeometry(),b=bins[k];g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    const e=new T.Mesh(g,k.endsWith('en')?E:M);e.receiveShadow=true;e.castShadow=!k.endsWith('n');e.userData.far=k.endsWith('n')?1e3:-(parseInt(k)+.5)*32;out.add(e)}
  return out}

// Colour a geometry by height with uneven strata bands.
function strata(g,cols,step,off=0){const p=g.attributes.position,c=new Float32Array(p.count*3),k=cols.map(x=>new T.Color(x));
  for(let i=0;i<p.count;i++){const y=p.getY(i)+off+sin(p.getX(i)*.7+p.getZ(i)*.5)*.25,j=((Math.floor(y/step)%k.length)+k.length)%k.length;c.set([k[j].r,k[j].g,k[j].b],i*3)}
  g.setAttribute('color',new T.BufferAttribute(c,3));return g}
function rock(p,x,y,z,r,h,cols,taper=.75,step=1.1){
  const g=new T.CylinderGeometry(r*taper,r,h,9,Math.max(3,Math.round(h/1.3))),q=g.attributes.position,s=rnd(99);
  for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),n=1+(hash(X+s,Y,Z)-.5)*.34+sin(Y*1.7+s)*.07;q.setXYZ(i,X*n,Y+(hash(Z,X+s,Y)-.5)*.35,Z*n)}
  const f=g.toNonIndexed();
  // one colour per face keeps the bands crisp
  strata(f,cols,step,s);const c=f.attributes.color.array;for(let i=0;i<c.length;i+=9)for(let j=3;j<9;j++)c[i+j]=c[i+j%3];
  const e=add(p,f,mat('#ffffff',true),[x,y+h/2,z],1,[0,rnd(6),0]);return e}

const limb=(p,m,r,len,pos)=>{const g=grp(p,...pos);add(g,'cy',m,[0,-len/2,0],[r,len,r]);add(g,'s',m,[0,0,0],r*1.08);return g};
function eyes(p,y,z,dx,r,iris,look=0){for(const s of[-1,1]){add(p,'s',mat('#ffffff',false,{roughness:.25}),[s*dx,y,z],[r,r*1.15,r*.8]);add(p,'s',iris,[s*(dx-.02),y+look,z+r*.55],[r*.55,r*.62,r*.36]);add(p,'s','#120d10',[s*(dx-.025),y+look,z+r*.75],[r*.3,r*.42,r*.22]);add(p,'s',glow('#ffffff',.8),[s*(dx-.025)+r*.16,y+look+r*.22,z+r*.93],r*.12)}}
const smile=(p,y,z,r,w=1,t=.035)=>add(p,new T.TorusGeometry(r,t,8,20,PI*.8),'#4a1620',[0,y,z],[w,.7,1],[.12,0,PI+PI*.1]);

const heroes=[
function lizard(){const h=new T.Group(),skin='#d9a13b',dk='#a8662a',cream='#ffe6ac',sp='#7c3f22',red='#d8262c';
  const body=grp(h,0,0,0);
  add(body,'s',skin,[0,.82,0],[.4,.48,.36]);add(body,'s',cream,[0,.8,.1],[.31,.4,.3]);
  add(body,'cy','#6b3a1f',[0,.53,0],[.39,.09,.35]);add(body,'b',mat('#ffcf4a',false,{metalness:.5,roughness:.35}),[0,.53,.36],[.16,.13,.05]);
  const hd=grp(body,0,1.42,0);
  add(hd,'s',skin,[0,.08,0],[.5,.42,.46]);add(hd,'s',skin,[0,-.06,.3],[.43,.25,.36]);add(hd,'s',cream,[0,-.15,.27],[.4,.19,.35]);
  smile(hd,-.02,.6,.24,1.25);for(const s of[-1,1]){add(hd,'c','#ffffff',[s*.13,-.17,.64],[.04,.09,.03],[PI,0,0]);add(hd,'s',dk,[s*.09,.09,.64],[.03,.022,.02]);add(hd,'s','#f08a4b',[s*.38,-.07,.38],[.08,.06,.06])}
  eyes(hd,.3,.27,.2,.2,'#2f9e5b');for(const s of[-1,1])add(hd,'s',dk,[s*.21,.47,.29],[.2,.06,.15],[.2,0,s*.3]);
  for(let i=0;i<6;i++){const a=.25+i*.36;add(hd,'c5',sp,[0,.08+cos(a)*.5,-sin(a)*.54],[.09,.34,.09],[-a,0,0])}
  for(const s of[-1,1])for(let i=0;i<3;i++)add(hd,'c5',sp,[s*(.4+i*.02),.12-i*.14,-.18],[.05,.18,.05],[-.6,0,-s*1.2]);
  add(body,new T.TorusGeometry(.33,.11,10,22),red,[0,1.13,.02],[1,.95,1],[PI/2,0,0]);add(body,'c',red,[0,1,.34],[.24,.32,.06],[PI-.15,0,0]);
  for(let i=0;i<5;i++)add(body,'s','#fff3df',[(i-2)*.12,1.1-Math.abs(i-2)*-.02,.42-Math.abs(i-2)*.035],[.028,.028,.02]);
  const sc=grp(body,.1,1.14,-.32);add(sc,'b',red,[0,-.06,-.25],[.17,.04,.5],[.25,.1,0]);add(sc,'b','#b51c24',[.13,-.12,-.22],[.14,.04,.44],[.4,.35,0]);
  const tail=grp(body,0,.55,-.25);let q=tail;const seg=[];for(let i=0;i<6;i++){const r=.24-i*.031;const n=grp(q,0,i?.02:0,i?-.2:0);add(n,'s',i%2?dk:skin,[0,0,-.08],[r*1.15,r*.8,.18]);for(const a of[-1.35,-.65,0,.65,1.35])add(n,'c5',sp,[sin(a)*r*1.1,cos(a)*r*.75,-.12],[.045,.2,.045],[-.85*cos(a),0,-a]);seg.push(n);q=n}
  const arms=[-1,1].map(s=>{const a=limb(body,skin,.09,.36,[s*.38,1.02,0]);a.rotation.z=s*.35;add(a,'s',skin,[0,-.42,0],[.13,.13,.13]);for(let i=0;i<3;i++)add(a,'c5',sp,[(i-1)*.075,-.54,.03],[.03,.12,.03],[PI,0,0]);add(a,'cy','#6b3a1f',[0,-.29,0],[.115,.09,.115]);return a});
  const legs=[-1,1].map(s=>{const l=limb(h,skin,.13,.32,[s*.2,.45,0]);add(l,'s',skin,[0,-.36,.1],[.17,.1,.27]);for(let i=0;i<3;i++)add(l,'c5',sp,[(i-1)*.1,-.38,.36],[.04,.12,.04],[PI/2,0,0]);return l});
  h.userData={anim(t,s){hd.rotation.x=sin(t*2)*.03;legs[0].rotation.x=s.sw;legs[1].rotation.x=-s.sw;arms[0].rotation.x=-s.sw*1.1;arms[1].rotation.x=s.sw*1.1;if(s.air){arms[0].rotation.z=-2.2;arms[1].rotation.z=2.2}else{arms[0].rotation.z=-.35;arms[1].rotation.z=.35}if(s.atk){arms[0].rotation.z=-1.5;arms[1].rotation.z=1.5}if(s.wave){arms[1].rotation.z=2.5+sin(t*9)*.3}sc.rotation.x=sin(t*8)*.12+s.v*.03;body.position.y=Math.abs(sin(s.ph))*.06*s.v/7;seg.forEach((n,i)=>{n.rotation.y=sin(t*5-i*.6)*.16;n.rotation.x=s.atk?0:(i<2?.12:.16)})}};
  return shadows(h)},
function octopus(){const h=new T.Group(),c='#ff6470',dk='#d63f58',lt='#ffc0b0',br=mat('#e8a93a',false,{metalness:.55,roughness:.3});
  const body=grp(h,0,.62,0);
  add(body,'s',c,[0,.62,-.06],[.62,.68,.6]);add(body,'s',c,[0,.12,.02],[.5,.4,.46]);
  for(const[a,b,r]of[[-.7,.7,.12],[.8,.75,.1],[2.4,.6,.15],[3.4,.9,.12],[-2,.5,.11],[.2,1.25,.09],[2.9,.35,.1]]){const x=sin(a)*cos(b)*.6,z=cos(a)*cos(b)*.58-.06,y=.62+sin(b)*.66;const e=add(body,'s',dk,[x,y,z],[r,r,.03]);e.lookAt(x*3,(y-.62)*3+.62,z*3)}
  eyes(body,.36,.4,.22,.22,'#0b8d9b');smile(body,.14,.47,.13,1.1,.03);for(const s of[-1,1])add(body,'s','#ff9a8c',[s*.4,.16,.35],[.09,.06,.05]);
  // diver's goggles pushed up on the forehead, with a strap
  add(body,new T.TorusGeometry(.6,.045,8,30),'#5b3420',[0,.8,-.06],[1,1,1],[PI/2-.12,0,0]);
  for(const s of[-1,1]){const g=grp(body,s*.21,.86,.5);g.rotation.set(-.35,s*.32,0);add(g,new T.TorusGeometry(.17,.05,10,22),br,[0,0,.03]);add(g,'s',mat('#8ff1f5',false,{roughness:.1,emissive:'#1b8b9a',emissiveIntensity:.4}),[0,0,.02],[.15,.15,.06])}add(body,'b',br,[0,.86,.56],[.12,.05,.05]);
  // pearl necklace
  for(let i=0;i<13;i++){const a=(i-6)*.24;add(body,'s',mat('#fff7ee',false,{roughness:.2}),[sin(a)*.49,-.02-cos(a)*.07,cos(a)*.47],i==6?.085:.048)}
  const arms=[];for(let k=0;k<8;k++){const a=k/8*PI*2+PI/8,r=grp(h,sin(a)*.27,.58,cos(a)*.25);r.rotation.y=a;let n=r;const seg=[];for(let i=0;i<7;i++){n=grp(n,0,0,i?.135:0);const w=.155-i*.017;add(n,'s',k%2?c:'#f4566a',[0,0,.05],[w,w,.115]);if(i)add(n,'s',lt,[0,-w*.68,.06],[w*.55,w*.4,.05]);seg.push(n)}arms.push(seg)}
  h.userData={anim(t,s){body.position.y=.62+sin(t*3)*.03+Math.abs(sin(s.ph))*.08*s.v/7;const st=1+sin(t*3)*.02+(s.air?.07:0);body.scale.set(2-st,st,2-st);
    arms.forEach((g,k)=>g.forEach((n,i)=>{const w=sin(s.ph*1.1+k*1.7-i*.5)*.2*(s.v/7)+sin(t*2.4+k-i*.6)*.08;let x=i==0?.95:i<3?.12:-.42;if(s.air)x=i==0?1.15:.1;if(s.atk)x=i==0?.02:-.03;if(s.wave&&(k==0))x=i==0?-.9:-.12+sin(t*7)*.07;n.rotation.x=x+w;n.rotation.y=s.atk?.18:sin(t*2+k*2-i*.4)*.06}))}};
  return shadows(h)},
function lynx(){const h=new T.Group(),f='#e9b98a',wh='#fff6ea',dk='#33262c',vest='#157f8c',or='#ff7a2f';
  const body=grp(h);
  add(body,'s',vest,[0,.84,0],[.4,.42,.35]);for(const y of[.68,.84,1])add(body,new T.TorusGeometry(.375-Math.abs(y-.84)*.35,.055,8,24),'#1b95a2',[0,y,0],[1,.88,1],[PI/2,0,0]);add(body,'b','#ffe08a',[0,.84,.395],[.035,.4,.035]);
  add(body,'s','#3c4a78',[0,.52,0],[.34,.2,.3]);
  const hd=grp(body,0,1.42,0);
  add(hd,'s',f,[0,.1,0],[.5,.44,.43]);add(hd,'s',wh,[0,-.07,.28],[.27,.19,.2]);add(hd,'s',dk,[0,.04,.47],[.085,.06,.05]);smile(hd,-.06,.45,.13,1.1,.022);
  for(const s of[-1,1]){for(let i=0;i<3;i++)add(hd,'c5',i==1?wh:f,[s*(.46+i*.02),-.02-i*.12,.08],[.12,.34,.09],[0,0,-s*(1.9+i*.28)]);
    const e=grp(hd,s*.32,.4,-.02);e.rotation.z=-s*.3;add(e,'c',f,[0,.17,0],[.18,.42,.1]);add(e,'c','#f59a8f',[0,.14,.05],[.11,.3,.06]);add(e,'c5',dk,[0,.47,0],[.045,.34,.035]);
    for(let i=0;i<3;i++)add(hd,'s','#b9774c',[s*(.13+i*.0),.5-i*.02,.12+i*.09],[.03,.03,.07],[.5,0,0]);
    add(hd,'s','#b9774c',[s*.4,.1,.27],[.03,.025,.09],[0,s*.8,0])}
  eyes(hd,.17,.3,.19,.165,'#ff9a1f');for(const s of[-1,1])add(hd,'s','#7b4a35',[s*.2,.345,.35],[.14,.04,.06],[0,0,s*.25]);
  add(body,new T.TorusGeometry(.31,.12,10,22),or,[0,1.12,.02],[1,1,1],[PI/2,0,0]);
  const sc=grp(body,-.14,1.14,-.3);add(sc,'b',or,[0,0,-.3],[.2,.05,.62]);add(sc,'b','#ffd9b0',[0,0,-.53],[.205,.055,.07]);add(sc,'b','#e65f1b',[.2,-.03,-.23],[.18,.05,.5],[0,-.3,0]);
  const tail=grp(body,0,.6,-.3);add(tail,'s',f,[0,.05,-.1],[.11,.11,.18]);add(tail,'s',dk,[0,.09,-.26],[.12,.12,.12]);
  const arms=[-1,1].map(s=>{const a=limb(body,vest,.11,.24,[s*.4,1.02,0]);add(a,'cy',f,[0,-.3,0],[.09,.16,.09]);add(a,'s',wh,[0,-.43,0],.14);return a});
  const legs=[-1,1].map(s=>{const l=limb(h,'#3c4a78',.135,.24,[s*.19,.46,0]);add(l,'cy','#6e412c',[0,-.28,0],[.15,.18,.15]);add(l,'cy',wh,[0,-.2,0],[.17,.07,.17]);add(l,'s','#6e412c',[0,-.38,.09],[.16,.1,.25]);return l});
  h.userData={anim(t,s){hd.rotation.z=sin(t*2)*.03;legs[0].rotation.x=s.sw*1.15;legs[1].rotation.x=-s.sw*1.15;arms[0].rotation.x=-s.sw*1.2;arms[1].rotation.x=s.sw*1.2;const z=s.air?1.9:.3;arms[0].rotation.z=-z;arms[1].rotation.z=z;if(s.atk){arms[0].rotation.x=arms[1].rotation.x=-1.6}if(s.wave){arms[1].rotation.z=2.5+sin(t*9)*.3}body.rotation.x=s.atk?.5:s.v*.015;sc.rotation.x=.5-s.v*.06+sin(t*10)*.12;sc.rotation.y=sin(t*6)*.15;body.position.y=Math.abs(sin(s.ph))*.08*s.v/7;tail.rotation.y=sin(t*6)*.4}};
  return shadows(h)}];

const foes=[
function scorpion(){const h=new T.Group(),c='#6d2140',d='#40122b';add(h,'s',c,[0,.32,0],[.42,.26,.55]);for(let i=0;i<3;i++)add(h,new T.TorusGeometry(.36,.04,6,16),d,[0,.33,-.25+i*.2],[1,.68,1]);
  eyes(h,.52,.38,.15,.12,'#f7d13b');for(const s of[-1,1]){add(h,'s',d,[s*.16,.67,.42],[.14,.04,.1],[0,0,s*.5]);add(h,'s',c,[s*.48,.28,.45],[.12,.1,.25],[0,s*.5,0]);add(h,'s','#a8324f',[s*.56,.3,.78],[.18,.13,.22]);add(h,'c',d,[s*.48,.32,1],[.06,.24,.06],[PI/2,0,0]);add(h,'c',d,[s*.66,.32,1],[.06,.24,.06],[PI/2,0,0]);for(let i=0;i<3;i++)add(h,'cy',d,[s*.48,.18,.15-i*.23],[.04,.42,.04],[0,0,s*.9])}
  const t=grp(h,0,.4,-.5);let n=t;for(let i=0;i<6;i++){n=grp(n,0,i?.23:0,0);n.rotation.x=i?.42:-.75;add(n,'s',c,[0,.1,0],[.15-i*.012,.15,.15-i*.012])}add(n,'c',glow('#ffcf33',.4),[0,.33,0],[.09,.32,.09]);h.userData.anim=(k)=>{t.rotation.x=sin(k*4)*.12;h.position.y+=Math.abs(sin(k*10))*.04};return shadows(h)},
function puffer(){const h=new T.Group(),b=grp(h,0,.8,0),c='#ffb52e';add(b,'s',c,[0,0,0],.52);add(b,'s','#fff0cf',[0,-.1,.06],[.47,.44,.47]);for(let i=0;i<46;i++){const y=1-2*(i+.5)/46,r=Math.sqrt(1-y*y),a=i*2.4,v=new T.Vector3(cos(a)*r,y,sin(a)*r);if(v.z>.72)continue;const e=add(b,'c5','#a14a12',[v.x*.58,v.y*.58,v.z*.58],[.045,.22,.045]);e.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)}
  eyes(b,.14,.4,.2,.15,'#c42b2b');for(const s of[-1,1]){add(b,'s','#8a3a0e',[s*.2,.34,.43],[.15,.04,.08],[0,0,s*.45]);add(b,'s','#ff7d2b',[s*.58,-.02,0],[.2,.13,.05],[0,s*.5,s*.3])}add(b,new T.TorusGeometry(.08,.04,8,14),'#d9603c',[0,-.12,.51]);add(b,'s','#ff7d2b',[0,0,-.62],[.05,.22,.2]);h.userData.anim=k=>{b.position.y=.8+sin(k*2.5)*.15;b.scale.setScalar(1+sin(k*3)*.06)};return shadows(h)},
function icebeast(){const h=new T.Group(),b=grp(h),i='#8fd0f5',w='#f3f8ff';add(b,'s1',mat(w,true),[0,.5,0],[.52,.5,.48]);add(b,'s1',mat(w,true),[0,1.15,0],[.4,.36,.38]);eyes(b,1.2,.28,.15,.12,'#e8364f');for(const s of[-1,1]){add(b,'s','#31528f',[s*.16,1.37,.33],[.13,.045,.07],[0,0,s*.5]);add(b,'c5',mat(i,true),[s*.3,1.55,0],[.09,.45,.09],[0,0,-s*.5]);add(b,'s1',mat(i,true),[s*.62,.6,.15],[.2,.24,.2]);for(let k=0;k<3;k++)add(b,'c5',mat(i,true),[s*(.56+k*.07),.42,.32],[.04,.2,.04],[PI*.7,0,0])}
  add(b,'b','#31528f',[0,1,.36],[.24,.07,.05]);for(let k=0;k<3;k++)add(b,'c5','#ffffff',[(k-1)*.07,1,.39],[.025,.07,.02],[PI,0,0]);for(let k=0;k<4;k++)add(b,'c5',mat(i,true),[0,1-k*.2,-.38-(k%2)*.08],[.1,.4,.1],[-1,0,0]);h.userData.anim=k=>{b.rotation.z=sin(k*6)*.12;b.position.y=Math.abs(sin(k*6))*.06};return shadows(h)}];

function crateTex(base,edge,line,sign){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,128,128);
  for(let i=0;i<4;i++){x.fillStyle=i%2?'#00000014':'#ffffff18';x.fillRect(0,i*32,128,32);x.fillStyle=line;x.fillRect(0,i*32,128,3);x.globalAlpha=.25;for(let k=0;k<4;k++)x.fillRect(rnd(90),i*32+rnd(6,28),rnd(14,40),1.6);x.globalAlpha=1}
  if(!sign){x.save();x.translate(64,64);x.rotate(PI/4);x.fillStyle=line;x.fillRect(-90,-13,180,26);x.fillStyle=edge;x.fillRect(-90,-10,180,20);x.restore()}
  x.strokeStyle=line;x.lineWidth=42;x.strokeRect(0,0,128,128);x.strokeStyle=edge;x.lineWidth=36;x.strokeRect(0,0,128,128);x.fillStyle=line;for(const a of[9,119])for(const b of[9,119]){x.beginPath();x.arc(a,b,4,0,7);x.fill()}
  if(sign){x.fillStyle='#fff3d0';x.beginPath();x.arc(64,64,35,0,7);x.fill();x.fillStyle='#c21a1a';x.beginPath();x.moveTo(72,34);x.lineTo(44,70);x.lineTo(62,70);x.lineTo(55,96);x.lineTo(85,57);x.lineTo(67,57);x.closePath();x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const crateGeo=new T.BoxGeometry(1.05,1.05,1.05);
const gems=[
()=>{const g=new T.Group();add(g,'s',mat('#a3431c',false,{roughness:.25,emissive:'#7a2a08',emissiveIntensity:.5}),[0,0,0],[.17,.27,.17]);add(g,'s','#ffd36a',[0,.24,0],[.1,.06,.1]);add(g,'cy','#6f8f2a',[0,.33,0],[.02,.14,.02]);return g},
()=>{const g=new T.Group();add(g,'s',mat('#fff4f0',false,{roughness:.12,emissive:'#ffb7c4',emissiveIntensity:.35}),[0,.04,0],.2);const s=mat('#ff9d8a');for(let i=0;i<5;i++)add(g,'s',s,[(i-2)*.12,-.1+Math.abs(i-2)*.05,-.08],[.09,.2,.07],[-.3,0,-(i-2)*.35]);return g},
()=>{const g=new T.Group();add(g,'o',mat('#35c8ff',true,{roughness:.15,emissive:'#0b78d8',emissiveIntensity:.55}),[0,0,0],[.18,.31,.18]);return g}];
