// VELŌ 3D kit: both bar styles, pairings, wrappers and a small viewer. Uses three.js, loaded only when needed.
window.Velo3D=(()=>{
const LOGO="M486 544L473 555L448 605L448 618L376 765L376 786L473 996L489 1007L502 996L527 946L527 933L599 786L599 765L502 555ZM51 25L40 50L96 165L96 178L136 253L136 266L176 341L176 354L272 562L247 612L234 624L219 623L148 465L32 469L168 765L168 786L32 1082L148 1086L219 928L234 927L247 939L272 994L40 1501L50 1525L148 1526L222 1367L434 1367L447 1379L464 1426L477 1439L498 1439L510 1428L528 1379L541 1367L753 1367L827 1526L924 1526L935 1501L879 1386L879 1373L839 1298L839 1285L799 1210L799 1197L703 989L728 939L741 927L756 928L827 1086L943 1082L807 786L807 765L943 469L827 465L756 623L741 624L728 612L703 557L935 50L925 26L827 25L753 184L541 184L528 172L511 125L498 112L477 112L465 123L447 172L434 184L222 184L148 25ZM643 1129L680 1189L680 1202L712 1261L708 1271L584 1268L583 1253ZM332 1129L392 1253L391 1268L267 1271L263 1261L295 1202L295 1189ZM486 343L494 346L536 429L592 570L688 774L536 1109L536 1122L489 1208L481 1205L439 1122L383 981L287 777L439 442L439 429ZM708 280L712 290L680 349L680 362L643 422L583 298L584 283ZM267 280L391 283L392 298L332 422L295 362L295 349L263 290Z";
const BASE={milk:[0x633619,0x7a4a26],dark:[0x361709,0x4a2310],extra:[0x1c0b06,0x2c130a],mocha:[0x452011,0x5a3019],white:[0xe6c998,0xead6ae],blond:[0xb3834b,0xc49a66],ruby:[0x9c4a57,0xae6872]};
let lib;const load=()=>lib||(lib=import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js').catch(e=>{lib=null;throw e}));
const rand=seed=>()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
let grainC;const grain=T=>{if(!grainC){const n=256;grainC=document.createElement('canvas');grainC.width=grainC.height=n;const x=grainC.getContext('2d'),d=x.createImageData(n,n),r=rand(7);for(let i=0;i<n*n;i++){const v=128+(r()-.5)*120;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0)}const t=new T.CanvasTexture(grainC);t.wrapS=t.wrapT=T.RepeatWrapping;return t};

// soft boxes to reflect in the chocolate, plus a key light with shadows
function studio(T,R,scene){R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.28;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
const room=new T.Scene();room.background=new T.Color(0x0c0806);
const lamp=(x,y,z,w,h,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)};
lamp(-9,5,2.5,1.8,9,0xffe2bd,9);lamp(9,1,1.5,1.4,10,0xffd0a0,8);lamp(0,9,1,9,1.6,0xfff0dc,6);lamp(2,-8,4,8,2,0x8a5a3a,1.4);lamp(-3,3,9,1.2,5,0xffe8cc,1.6);
const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(room,.03).texture;pm.dispose();
const key=new T.DirectionalLight(0xffe0c0,2.5);key.position.set(-7,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:25});key.shadow.bias=-.0006;key.shadow.normalBias=.02;key.shadow.intensity=.72;scene.add(key);
const fill=new T.DirectionalLight(0xffd9b0,.75);fill.position.set(6,2,7);scene.add(fill);return key}

function mats(T,base){const g=grain(T),[c,i]=BASE[base]||BASE.dark,pale=base=='white'||base=='blond';
return{choc:new T.MeshPhysicalMaterial({color:c,roughness:pale?.5:.38,clearcoat:pale?.15:.35,clearcoatRoughness:.25,bumpMap:g,bumpScale:.08,envMapIntensity:pale?.55:.8,specularIntensity:.7}),inside:new T.MeshStandardMaterial({color:i,roughness:.95,bumpMap:g,bumpScale:3,envMapIntensity:.5})}}

function symbol(T,size,depth,bevel){
const polys=LOGO.split('M').filter(Boolean).map(q=>q.replace('Z','').split('L').map(a=>{const[x,y]=a.trim().split(' ').map(Number);return new T.Vector2((x-488)/1552*size,(776-y)/1552*size)}));
const area=q=>Math.abs(T.ShapeUtils.area(q)),inPoly=(pt,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i].y>pt.y)!=(q[j].y>pt.y)&&pt.x<(q[j].x-q[i].x)*(pt.y-q[i].y)/(q[j].y-q[i].y)+q[i].x)c=!c;return c};
const depthOf=q=>polys.filter(o=>o!==q&&area(o)>area(q)&&inPoly(q[0],o)).length;
const S=polys.filter(q=>depthOf(q)%2==0).map(q=>{const s=new T.Shape(q);s.holes=polys.filter(o=>o!==q&&depthOf(o)==depthOf(q)+1&&inPoly(o[0],q)).map(o=>new T.Path(o));return s});
return new T.ExtrudeGeometry(S,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel*1.6,bevelSegments:2})}

// Classic: twelve moulded squares, symbol on each and large on the back
function squares(T,choc,inside){const BW=3.18,BH=5.44;
// one moulded square: sloped edges with the symbol raised on top
const W=1.06,H=1.36,B=.24,COL=3,ROW=4;
const sq=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s};
const tileG=new T.ExtrudeGeometry(sq(W-.34,H-.34,.05),{depth:.05,bevelEnabled:true,bevelSize:.14,bevelThickness:.17,bevelSegments:6,curveSegments:5});tileG.translate(0,0,B/2+.0);
const markG=symbol(T,.74,.018,.008);markG.translate(0,0,B/2+.05+.17);
// broken edges: neighbours share the same jagged line, so they fit back together
const jag=(k,a,z)=>.034*Math.sin(a*5+k*2.1)+.018*Math.sin(a*13+z*7+k)+.01*Math.sin(a*23+z*17+k*5);
const bar=new T.Group(),bits=[];
for(let r=0;r<ROW;r++)for(let c=0;c<COL;c++){
const g=new T.BoxGeometry(W,H,B,14,18,5),p=g.attributes.position,X=(c-(COL-1)/2)*W,Y=((ROW-1)/2-r)*H;
for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),fx=Math.abs(x)/(W/2),fy=Math.abs(y)/(H/2);let nx=x,ny=y;
if(fx>.99&&!(x<0&&c==0)&&!(x>0&&c==COL-1))nx+=jag(c+(x>0?1:0),Y+y,z)*(1-fy**8);
if(fy>.99&&!(y>0&&r==0)&&!(y<0&&r==ROW-1))ny+=jag(9+r+(y<0?1:0),X+x,z)*(1-fx**8);p.setXYZ(i,nx,ny,z)}
g.computeVertexNormals();
const e=(o)=>o?choc:inside,piece=new T.Group();
for(const m of [new T.Mesh(g,[e(c==COL-1),e(c==0),e(r==0),e(r==ROW-1),choc,choc]),new T.Mesh(tileG,choc),new T.Mesh(markG,choc)]){m.castShadow=m.receiveShadow=true;piece.add(m)}
piece.position.set(X,Y,0);const h=Math.sin(r*12.9+c*78.2)*43758.5,u=n=>((h*n)%1+1)%1-.5;
bits.push({piece,X,Y,r,c,rx:u(1.7)*1.1,ry:u(2.3)*1.2,rz:u(3.1)*.7,dz:u(4.7)*1.6});bar.add(piece)}
bits.forEach(b=>{b.up=b.r<2?1:-1});
return{bar,bits,BW,BH}}

// Reserve: the faceted diamond bar
function diamonds(T,choc,inside){
// the diamond bar: same tile layout as the photographed VELO bar
const BW=2.76,BH=5.44,B=.2,u=BW/6,k=BH/1620,mirror=q=>q.map(([x,y])=>[x,1620-y]).reverse();
const upper=[[[0,0],[2,0],[1,130]],[[2,0],[4,0],[3,130]],[[4,0],[6,0],[5,130]],
[[2,0],[3,130],[3,240],[2,380],[1,240],[1,130]],[[4,0],[5,130],[5,240],[4,380],[3,240],[3,130]],
[[0,0],[1,130],[1,240],[0,380]],[[6,0],[6,380],[5,240],[5,130]],
[[1,240],[2,380],[1,520],[0,380]],[[3,240],[4,380],[3,520],[2,380]],[[5,240],[6,380],[5,520],[4,380]],
[[0,380],[1,520],[0,660]],[[6,380],[6,660],[5,520]],[[2,380],[3,520],[1,810],[1,520]],[[4,380],[5,520],[5,810],[3,520]]];
const heart=[[3,520],[5,810],[3,1100],[1,810]];
const cells=[...upper,...upper.map(mirror),[[0,660],[1,520],[1,810],[1,1100],[0,960]],[[6,660],[6,960],[5,1100],[5,810],[5,520]],heart];
const outer=(a,b)=>[0,1].some(n=>{const L=n?BH/2:BW/2;return Math.abs(Math.abs(a[n])-L)<1e-4&&Math.abs(a[n]-b[n])<1e-4});
const inset=(q,d)=>q.map((_,i)=>{const n=q.length,a=q[(i+n-1)%n],b=q[i],c=q[(i+1)%n],e=(p,r)=>{const x=r[0]-p[0],y=r[1]-p[1],l=Math.hypot(x,y);return[-y/l,x/l]},m=e(a,b),o=e(b,c),t=1+m[0]*o[0]+m[1]*o[1];return[b[0]+(m[0]+o[0])/t*d,b[1]+(m[1]+o[1])/t*d]});
const geo=t=>{const g=new T.BufferGeometry(),f=t.flat();g.setAttribute('position',new T.Float32BufferAttribute(f,3));const uv=[];for(let i=0;i<f.length;i+=3)uv.push((f[i]+f[i+2])*.8,(f[i+1]+f[i+2])*.8);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g};
const face=(t,q,z,up)=>T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[]).forEach(f=>{const v=(up?f:[f[0],f[2],f[1]]).map(n=>[...q[n],z]);t.push(...v.flat())});
const wall=(t,a,za,b,zb)=>a.forEach((p,i)=>{const n=(i+1)%a.length;t.push(...p,za,...a[n],za,...b[n],zb,...p,za,...b[n],zb,...b[i],zb)});
// neighbours share one ragged line along each groove, so the pieces fit back together
const rag=(a,b,z)=>{const fl=a[0]>b[0]+1e-6||(Math.abs(a[0]-b[0])<1e-6&&a[1]>b[1]),[p,q]=fl?[b,a]:[a,b],x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y),h=p[0]*7.3+p[1]*3.1+q[0]*1.7,o=[];for(let i=0;i<9;i++){const t=i/9,m=Math.sin(Math.PI*t),d=outer(a,b)?0:m*(.03*Math.sin(t*9+h)+.016*Math.sin(t*23+h*2+z*8)+.008*Math.sin(t*47+z*19+h));o.push([p[0]+x*t-y/l*d,p[1]+y*t+x/l*d])}if(fl){o.push([...q]);o.shift();o.reverse()}return o};
const bar=new T.Group(),bits=[];
cells.forEach((cell,ci)=>{
let q=cell.map(([x,y])=>[(x-3)*u,(810-y)*k]);if(T.ShapeUtils.area(q.map(p=>new T.Vector2(...p)))<0)q.reverse();
const mid=cell===heart,cx=q.reduce((a,p)=>a+p[0],0)/q.length,cy=q.reduce((a,p)=>a+p[1],0)/q.length,C=[],I=[];
let ar=T.ShapeUtils.area(q.map(p=>new T.Vector2(...p))),pe=q.reduce((a,p,i)=>{const n=q[(i+1)%q.length];return a+Math.hypot(p[0]-n[0],p[1]-n[1])},0),rad=2*ar/pe;
const zs=[-B/2,-B/6,B/6,B/2],rings=zs.map(z=>q.map((p,i)=>rag(p,q[(i+1)%q.length],z)));
face(C,rings[3].flat(),B/2,true);face(C,rings[0].flat(),-B/2,false);
for(let z=0;z<3;z++)q.forEach((p,i)=>{const n=(i+1)%q.length,t=outer(p,q[n])?C:I,a=[...rings[z][i],rings[z][n][0]],b=[...rings[z+1][i],rings[z+1][n][0]];for(let e=0;e<9;e++)t.push(...a[e],zs[z],...a[e+1],zs[z],...b[e+1],zs[z+1],...a[e],zs[z],...b[e+1],zs[z+1],...b[e],zs[z+1])});
const h=mid?[[.03,0],[.062,.09],[.09,.105]]:[[.03,0],[Math.min(.055,rad*.35),.08],[Math.min(.16,rad*.72),.17]],L=h.map(([d])=>inset(q,d));
wall(C,L[0],B/2,L[1],B/2+h[1][1]);wall(C,L[1],B/2+h[1][1],L[2],B/2+h[2][1]);face(C,L[2],B/2+h[2][1],true);
const piece=new T.Group();for(const[t,m]of[[C,choc],[I,inside]]){const g=geo(t);g.translate(-cx,-cy,0);const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;piece.add(o)}
if(mid){const S=[],sh=a=>S.push(new T.Shape(a.map(p=>new T.Vector2(...p))));
sh([[-.66,.17],[-.6,.17],[-.505,-.09],[-.41,.17],[-.35,.17],[-.475,-.17],[-.535,-.17]]);
sh([[-.27,-.17],[-.05,-.17],[-.05,-.12],[-.215,-.12],[-.215,-.022],[-.07,-.022],[-.07,.026],[-.215,.026],[-.215,.12],[-.05,.12],[-.05,.17],[-.27,.17]]);
sh([[.05,-.17],[.255,-.17],[.255,-.12],[.105,-.12],[.105,.17],[.05,.17]]);
const o=new T.Shape();o.absellipse(.485,0,.178,.178,0,Math.PI*2);const hole=new T.Path();hole.absellipse(.485,0,.122,.122,0,Math.PI*2,true);o.holes=[hole];S.push(o);sh([[.375,.235],[.595,.235],[.595,.275],[.375,.275]]);
const g=new T.ExtrudeGeometry(S,{depth:.035,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:2,curveSegments:28});g.scale(.92,.92,1);g.translate(0,0,B/2+.105);const w=new T.Mesh(g,choc);w.castShadow=w.receiveShadow=true;piece.add(w)}
piece.position.set(cx,cy,0);const hs=Math.sin(ci*12.9+4)*43758.5,rn=n=>((hs*n)%1+1)%1-.5;
bits.push({piece,mid,X:cx,Y:cy,up:cy>.05?1:-1,rx:rn(1.7)*1.5,ry:rn(2.3)*1.6,rz:rn(3.1)*1.1,dz:rn(4.7)*1.7-.5});bar.add(piece)});
return{bar,bits,BW,BH,keep:(x,y)=>Math.abs(x)/.95+Math.abs(y)/1<1}}

function bar(T,{style='square',base='dark',pairings=[],seed=5}={}){const {choc,inside}=mats(T,base),o=(style=='diamond'?diamonds:squares)(T,choc,inside);
o.mats=[choc,inside];
const B=style=='diamond'?.2:.24,back=new T.Mesh(symbol(T,style=='diamond'?2.3:2.6,.03,.012),choc);back.rotation.y=Math.PI;back.position.z=-B/2;back.castShadow=back.receiveShadow=true;o.bar.add(back);o.back=back;
if(pairings.length){o.bar.updateMatrixWorld(true);o.tops=scatter(T,pairings,o,seed)}
const N=70,r=rand(11),cg=lump(T,3),crumbs=new T.InstancedMesh(cg,inside,N),cd=[...Array(N)].map(()=>({a:r()*6.28,d:.6+r()*3.4,y:(r()-.5)*4.6,s:.018+r()**3*.09,r:r()*6}));crumbs.frustumCulled=false;crumbs.visible=false;o.bar.add(crumbs);
const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),S=new T.Vector3();
// snap: 0 whole, 1 cracked. fly: 0 together, 1 apart
o.pose=(snap,fly,wide=true)=>{back.visible=snap<.01;o.bits.forEach(b=>{const d=snap*.13+fly*.2;if(b.mid){b.piece.position.set(0,-snap*.13*(1-fly),fly*1.5);b.piece.rotation.set(.12*fly,.3*fly,-.08*fly);return}
b.piece.position.set(b.X*(1+fly*(wide?.75:.42)*(style=='diamond'?1:.7)),b.Y*(1+fly*.16)+b.up*d,b.dz*fly);b.piece.rotation.set(b.rx*fly,b.ry*fly,b.rz*fly+b.up*snap*.05*(1-fly))});
crumbs.visible=snap>.01;if(crumbs.visible){cd.forEach((c,i)=>{const k=snap*.35+fly*.65;E.set(c.r+k*3,c.r*2+k*2,0);S.setScalar(c.s*Math.min(1,snap*2));M4.compose(P.set(Math.cos(c.a)*c.d*k,c.y*(.3+.8*k)-k*k*.5,Math.sin(c.a)*c.d*k*.7+.1),Q.setFromEuler(E),S);crumbs.setMatrixAt(i,M4)});crumbs.instanceMatrix.needsUpdate=true}};
return o}

function lump(T,s=1,k=.07){const g=new T.SphereGeometry(1,22,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),m=1+k*Math.sin(x*4.1*s+y*3.3+z*3+s)+k*.7*Math.sin(x*3+y*5*s-z*4*s);p.setXYZ(i,x*m,y*m,z*m)}g.computeVertexNormals();return g}
// pairings: [shape, colours, size, count, roughness, metal]
const PAIR={hazelnut:['ball',[0xb8793e,0xc98f52,0x8a5226],.115,26,.6],almond:['nut',[0xc99a62,0xb07b42],.13,20,.65],pistachio:['nut',[0x8fa348,0xa9b75c,0x6f8436],.12,26,.6],raspberry:['berry',[0xa5122e,0xc42743],.075,46,.55],cranberry:['berry',[0x6e0f1f,0x8b1a2b],.11,22,.4],orange:['peel',[0xe07b1a,0xf09a32],.14,26,.45],coconut:['flake',[0xf6eee0,0xfffaf0],.15,46,.8],caramel:['cube',[0xc9761c,0xdd9434],.1,30,.25],salt:['cube',[0xffffff],.032,90,.3],coffee:['nut',[0x2a140b,0x3a1d10],.1,24,.4],fig:['berry',[0x7a2a35,0x9b4a3a],.12,18,.6],ginger:['cube',[0xe6bf62,0xf0d186],.085,28,.55],gold:['leaf',[0xe8c069],.13,26,.25,1]};
const shapes={ball:T=>{const g=new T.SphereGeometry(1,20,14);return g},nut:T=>{const g=lump(T,.6,.05);g.scale(1.25,.72,.55);return g},berry:T=>{const g=new T.SphereGeometry(1,22,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.9+.16*Math.abs(Math.sin(x*5)*Math.sin(y*5+1)*Math.sin(z*5+2))**.5;p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g},cube:T=>{const g=new T.BoxGeometry(1.6,1.6,1.3,2,2,2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*(1+.1*Math.sin(p.getY(i)*3)),p.getY(i)*(1+.12*Math.sin(p.getZ(i)*4)),p.getZ(i));g.computeVertexNormals();return g},
peel:T=>new T.TorusGeometry(1,.26,8,16,2.2),flake:T=>{const g=new T.PlaneGeometry(1.7,.7,8,2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getX(i)**2*.35+.12);g.computeVertexNormals();return g},leaf:T=>{const g=new T.PlaneGeometry(2,1.6,7,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x*(.8+.35*Math.sin(y*5)),y*(.8+.3*Math.sin(x*6)),.1*Math.sin(x*5+y*4)+.08)}g.computeVertexNormals();return g}};
function pieces(T,k,n){const [sh,cols,size,,rough,metal]=PAIR[k],m=new T.InstancedMesh(shapes[sh](T),new T.MeshStandardMaterial({color:0xffffff,roughness:rough,metalness:metal||0,side:T.DoubleSide,envMapIntensity:metal?1.6:.8}),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const c=new T.Color();for(let i=0;i<n;i++)m.setColorAt(i,c.set(cols[i%cols.length]));return{m,size}}
function scatter(T,list,o,seed){const g=new T.Group(),ray=new T.Raycaster(),dn=new T.Vector3(0,0,-1),from=new T.Vector3(),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),r=rand(seed*977+3),put=[],hit=o.bits.map(b=>b.piece);
list.forEach(k=>{if(!PAIR[k])return;const n=Math.round(PAIR[k][3]/Math.sqrt(list.length)),{m,size}=pieces(T,k,n);let i=0,t=0;while(i<n&&t++<n*14){const x=(r()-.5)*(o.BW-.35),y=(r()-.5)*(o.BH-.35);if(put.some(p=>Math.hypot(p[0]-x,p[1]-y)<(p[2]+size)*1.15))continue;if(o.keep&&o.keep(x,y))continue;
from.set(x,y,3);ray.set(from,dn);const h=ray.intersectObjects(hit,true)[0];if(!h)continue;put.push([x,y,size]);const z=size*(.75+r()*.5);e.set((r()-.5)*.7,(r()-.5)*.7,r()*6.28);M.compose(from.set(x,y,h.point.z+size*.28),q.setFromEuler(e),s.set(z,z,z));m.setMatrixAt(i++,M)}m.count=i;g.add(m)});
o.bar.add(g);return g}

const INK={milk:'#5b321c',dark:'#160d09',extra:'#0d0908',white:'#d9c4a0',blond:'#9a6a35',ruby:'#7e3343',mocha:'#33190f',green:'#3d4a2c',wine:'#4a1822',navy:'#1c2430',orange:'#8a4413'};
function sleeve(T,{w=2.92,h=5.56,d=.72,ink='dark',name='VELŌ',line='BEAN-TO-BAR CHOCOLATE',foot='50 g'}={}){const bg=INK[ink]||ink,g=grain(T),pale=ink=='white';
const print=metal=>{const c=document.createElement('canvas');c.width=640;c.height=Math.round(640*h/w);const x=c.getContext('2d'),W=c.width,H=c.height;x.fillStyle=metal?'#000':bg;x.fillRect(0,0,W,H);const gr=x.createLinearGradient(0,0,W,H);(pale?['#7a5a24','#a27c3c','#7a5a24']:['#a27c3c','#f3dca0','#c49a52','#ecd08e']).forEach((q,i,a)=>gr.addColorStop(i/(a.length-1),q));x.fillStyle=x.strokeStyle=metal?(pale?'#777':'#fff'):gr;
x.lineWidth=4;x.strokeRect(30,30,W-60,H-60);x.lineWidth=1.5;x.strokeRect(42,42,W-84,H-84);x.save();x.translate(W/2,H*.40);const k=H*.36/1552;x.scale(k,k);x.translate(-488,-776);x.fill(new Path2D(LOGO),'evenodd');x.restore();
const put=(t,y,f,sp)=>{x.font=f;if('letterSpacing' in x)x.letterSpacing=sp+'px';let z=1;const wd=x.measureText(t).width;if(wd>W-130)z=(W-130)/wd;x.save();x.translate(W/2+sp/2*z,y);x.scale(z,z);x.fillText(t,0,0);x.restore()};x.textAlign='center';
put(name,H*.72,'300 92px Inter,sans-serif',22);put(line,H*.775,'500 21px Inter,sans-serif',6);put(foot,H*.90,'500 21px Inter,sans-serif',6);const t=new T.CanvasTexture(c);t.anisotropy=8;if(!metal)t.colorSpace=T.SRGBColorSpace;return t};
const paper=new T.MeshStandardMaterial({color:bg,roughness:.85,bumpMap:g,bumpScale:.12}),front=new T.MeshStandardMaterial({map:print(0),metalnessMap:print(1),metalness:1,roughness:.5,bumpMap:g,bumpScale:.08,envMapIntensity:1.7});
const m=new T.Mesh(new T.BoxGeometry(w,h,d),[paper,paper,paper,paper,front,front]);m.castShadow=m.receiveShadow=true;return m}

const bin=o=>o.traverse(m=>{m.geometry&&m.geometry.dispose();[].concat(m.material||[]).forEach(x=>{for(const k of['map','metalnessMap','bumpMap','roughnessMap'])x[k]&&x[k].dispose();x.dispose()})});
// a bar you can turn by dragging. set() swaps the recipe, stop() frees the graphics card
let meshes;const getMesh=()=>window.VeloMesh?Promise.resolve():meshes||(meshes=new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/velomesh.js';s.onload=ok;s.onerror=()=>{meshes=null;no()};document.head.append(s)}));
const dec=(t,C)=>{const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
let smearC;function smear(T){if(!smearC){const n=512;smearC=document.createElement('canvas');smearC.width=smearC.height=n;const x=smearC.getContext('2d'),r=rand(5);x.fillStyle='#8a8a8a';x.fillRect(0,0,n,n);x.filter='blur(9px)';for(let i=0;i<240;i++){const v=r()<.5?70:185;x.fillStyle=`rgba(${v},${v},${v},.16)`;x.beginPath();x.ellipse(r()*n,r()*n,20+r()*70,6+r()*20,r()*3,0,7);x.fill()}x.filter='none';for(let i=0;i<90;i++){x.fillStyle='rgba(30,30,30,.7)';x.beginPath();x.arc(r()*n,r()*n,.6+r()*1.3,0,7);x.fill()}}const t=new T.CanvasTexture(smearC);t.wrapS=t.wrapT=T.RepeatWrapping;return t}
// the smooth bar used by the live view: one rounded skin with baked shadows in the grooves
function smooth(T,{style='square',base='dark',pairings=[],seed=5}={}){const d=VeloMesh[style=='diamond'?'diamond':'square'],g=new T.BufferGeometry(),q=dec(d.p,Int16Array),P=new Float32Array(q.length),A=dec(d.a,Uint8Array),C=new Float32Array(q.length),uv=new Float32Array(q.length/3*2);
for(let i=0;i<q.length;i++)P[i]=q[i]/32767*d.s;for(let i=0;i<A.length;i++){const a=(A[i]/255)**1.5,k=.18+.82*a;C[i*3]=k;C[i*3+1]=k*(.86+.14*a);C[i*3+2]=k*(.78+.22*a);uv[i*2]=P[i*3]*.32+P[i*3+2]*.3;uv[i*2+1]=P[i*3+1]*.32+P[i*3+2]*.3}
g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(dec(d.n,Int8Array),3,true));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(dec(d.i,d.w==4?Uint32Array:Uint16Array),1));
const pale=base=='white'||base=='blond',s=smear(T),m=new T.MeshPhysicalMaterial({color:BASE[base][0],vertexColors:true,roughness:pale?.85:.72,roughnessMap:s,bumpMap:s,bumpScale:.9,envMapIntensity:pale?.6:.95,specularIntensity:.8,sheen:pale?.25:.35,sheenRoughness:.6,sheenColor:new T.Color(BASE[base][1])}),k=new T.Mesh(g,m),bar=new T.Group();k.castShadow=k.receiveShadow=true;bar.add(k);
const dia=style=='diamond',o={bar,bits:[{piece:k}],BW:dia?2.76:3.18,BH:5.44,keep:dia?(x,y)=>Math.abs(x)/.95+Math.abs(y)<1:null};if(pairings.length){bar.updateMatrixWorld(true);scatter(T,pairings,o,seed)}return o}
async function viewer(el,spec){const [T]=await Promise.all([load(),getMesh()]);if(!el.isConnected)return null;const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,100);studio(T,R,scene);
el.append(R.domElement);R.domElement.setAttribute('aria-hidden','true');el.classList.add('live');const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let o,wrap,spin=0,vel=0,sway=0,drag=null,pop=1,on=true,last=performance.now(),dead=false,face=0;const hold=new T.Group();scene.add(hold);
const set=s=>{if(dead)return;if(o){hold.remove(o.bar);bin(o.bar)}if(wrap){hold.remove(wrap);bin(wrap);wrap=null}o=smooth(T,s);hold.add(o.bar);if(s.wrap){wrap=sleeve(T,{w:o.BW+.16,h:o.BH+.1,d:.5,ink:s.base,name:s.wrap,line:'MADE WITH VELŌ'});wrap.position.set(0,0,.06);hold.add(wrap)}pop=0;if(calm)draw(0)};
const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;const t=2*Math.tan(cam.fov*Math.PI/360);cam.position.z=Math.max(7.1/t,4.9/t/cam.aspect);cam.updateProjectionMatrix();if(calm&&o)draw(0)};
const draw=dt=>{pop=calm?1:Math.min(1,pop+dt*1.6);const e=1-Math.pow(1-pop,3);if(!drag){vel*=Math.exp(-dt*3);spin+=vel*dt;if(!calm&&Math.abs(vel)<.05)sway+=dt*.6}hold.rotation.set(-.12,spin-.42*Math.cos(sway)+(1-e)*-1.4,.05);hold.scale.setScalar(.82+.18*e);if(wrap)wrap.position.y=calm?0:.9+Math.sin(performance.now()/1100)*.12+(1-e)*3;R.render(scene,cam)};
const c=R.domElement;c.style.touchAction='pan-y';c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(drag===null)return;const d=(e.clientX-drag)*.01;drag=e.clientX;spin+=d;vel=d*30;if(calm)draw(0)};c.onpointerup=c.onpointercancel=()=>drag=null;
drag=null;const ro=new ResizeObserver(size);ro.observe(el);set(spec);size();
if(!calm){R.setAnimationLoop(n=>{const dt=Math.min(.1,(n-last)/1000);last=n;if(on)draw(Math.max(0,dt))})}
const io=new IntersectionObserver(e=>on=e[0].isIntersecting);io.observe(el);
return{set,stop(){dead=true;R.setAnimationLoop(null);ro.disconnect();io.disconnect();bin(scene);R.dispose();c.remove()}}}
return{INK,load,studio,bar,sleeve,viewer,mats,symbol,lump,pieces,PAIR,BASE,bin,rand}})();
