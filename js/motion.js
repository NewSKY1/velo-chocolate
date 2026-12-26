// ---- header
const H=document.querySelector('header'),M=document.querySelector('.menu');
M.onclick=()=>M.setAttribute('aria-expanded',H.classList.toggle('open'));
const shut=()=>{H.classList.remove('open');M.setAttribute('aria-expanded',false)};
document.addEventListener('click',e=>{if(!e.target.closest('header'))shut()});
let openAt=0;M.addEventListener('click',()=>openAt=scrollY);addEventListener('scroll',()=>{if(H.classList.contains('open')&&Math.abs(scrollY-openAt)>60)shut()},{passive:true});
matchMedia('(min-width:900px)').addEventListener('change',shut);
H.querySelectorAll('nav a').forEach(a=>a.onclick=shut);
addEventListener('keydown',e=>{if(e.key!='Escape')return;if(!$('intro').hidden)endIntro();if(H.classList.contains('open')){shut();M.focus()}});
document.querySelector('.skip').onclick=e=>{e.preventDefault();$('main').focus()};
const paint=()=>{H.classList.toggle('scrolled',scrollY>30);mark()};addEventListener('scroll',paint,{passive:true});paint();
draw();route();dress();
// ---- hero: the bar rises, then the layers drift with the pointer and the scroll
const HL=[...document.querySelectorAll('#heroImg img')];
if(window.gsap&&!calm){
gsap.registerPlugin(ScrollTrigger);
const [bg,p1,p2,bar]=HL,t=gsap.timeline({delay:.25});
t.from(bg,{scale:1.12,duration:2.6,ease:'power2.out'},0).from(p1,{xPercent:-7,opacity:0,duration:1.6,ease:'power3.out'},.35).from(p2,{xPercent:7,opacity:0,duration:1.6,ease:'power3.out'},.5).from(bar,{yPercent:26,opacity:0,duration:1.9,ease:'power3.out'},.15).from('.one .copy>*',{y:40,opacity:0,duration:1,stagger:.14},.35).from('.feat',{opacity:0,y:20,duration:.8},1.5);
const wrap=$('heroImg'),D=[[bg,6],[p1,-10],[p2,-14],[bar,-22]];
t.eventCallback('onComplete',()=>{if(matchMedia('(hover:hover)').matches){const q=D.map(([e,k])=>[gsap.quickTo(e,'x',{duration:.9,ease:'power2'}),gsap.quickTo(e,'y',{duration:.9,ease:'power2'}),k]);document.querySelector('.hero').addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;q.forEach(([a,b,k])=>{a(x*k);b(y*k*.35)})})}
else D.forEach(([e,k])=>gsap.to(e,{x:k*.35,duration:4,yoyo:true,repeat:-1,ease:'sine.inOut'}))});
gsap.to(wrap,{yPercent:8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
gsap.utils.toArray('#top section h2,#top .card,.col,.split img,.trio figure,.strip>div,.melt h2,.sig>*,.make a').forEach(el=>gsap.from(el,{y:50,opacity:0,duration:.9,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 92%'}}));
}
// ---- melted chocolate runs from each dark section into the light one below, longest on the right where there is no text
if(!calm)[['#bar3d','#1a1512'],['#gifting','#241b19']].forEach(([s,col],si)=>{const host=document.querySelector(s),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','drip');svg.setAttribute('aria-hidden','true');svg.innerHTML=`<defs><linearGradient id="dg${si}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}"/><stop offset=".3" stop-color="#2b170f"/><stop offset="1" stop-color="#4a2716"/></linearGradient></defs><path fill="url(#dg${si})"/><path class="gloss" fill="none" stroke="#c08a63" stroke-width="3" stroke-linecap="round" opacity=".55"/><path fill="#4a2716"/>`;host.after(svg);
const [,a,b,drop]=svg.children,r=Velo3D.rand(37+si*11),D=[...Array(60)].map(()=>({w:.55+r()*.75,l:r(),s:r()*.4,f:r()}));let on=false,cur=-1,tips=[];
const draw=()=>{const W=svg.clientWidth,H=svg.clientHeight,top=svg.getBoundingClientRect().top,p=Math.min(1,Math.max(0,(innerHeight-top)/(innerHeight*.95)));if(Math.abs(p-cur)<.002||!W)return;cur=p;const g=W<700?36:50;let x=-10,d='M-20 -2V8',k='';tips=[];for(let i=0;x<W+10;i++){const q=D[i%60],w=g*q.w,gap=g*(.3+q.s),c=w/2,u=(x+c)/W,room=u>.72?1:u>.55?.62:.36,t=Math.max(0,Math.min(1,(p-q.s*.5)/(1-q.s*.5))),l=12+(.22+.78*q.l)*room*H*.94*(1-(1-t)**2),n=x+c*.46,m=x+w-c*.46,R=c*.62,z=Math.min(l*.55,90);
d+=`H${x.toFixed(1)}C${(x+c*.5).toFixed(1)} 8 ${n.toFixed(1)} ${(10+z*.3).toFixed(1)} ${n.toFixed(1)} ${(10+z).toFixed(1)}L${(x+c-R).toFixed(1)} ${l.toFixed(1)}A${R.toFixed(1)} ${(R*1.12).toFixed(1)} 0 0 0 ${(x+c+R).toFixed(1)} ${l.toFixed(1)}L${m.toFixed(1)} ${(10+z).toFixed(1)}C${m.toFixed(1)} ${(10+z*.3).toFixed(1)} ${(x+w-c*.5).toFixed(1)} 8 ${(x+w).toFixed(1)} 8`;
if(l>46){k+=`M${(n+c*.17).toFixed(1)} ${(14+z*.9).toFixed(1)}L${(x+c-R*.55).toFixed(1)} ${(l-2).toFixed(1)}`;if(room>.6&&q.l>.45&&t>.8)tips.push([x+c,l+R,R*.42])}x+=w+gap}
a.setAttribute('d',d+`H${W+20}V-2Z`);b.setAttribute('d',k||'M0 0')};
let t0=0;const fall=n=>{if(!on)return;requestAnimationFrame(fall);const T=(n-t0)/1500;if(T>1.6||!tips.length){t0=n;drop.dataset.i=(+drop.dataset.i||0)+1;return}const q=tips[(+drop.dataset.i||0)%tips.length];if(!q||T>1){drop.setAttribute('d','M0 0');return}const s=Math.min(1,T/.35),f=Math.max(0,(T-.35)/.65),y=q[1]-2+s*q[2]*.8+f*f*260,z=q[2]*s*(1-f**4);drop.setAttribute('opacity',1-f**5);drop.setAttribute('d',`M${q[0]} ${y-z*2.1}C${q[0]+z*.4} ${y-z} ${q[0]+z} ${y-z*.5} ${q[0]+z} ${y}A${z} ${z} 0 0 1 ${q[0]-z} ${y}C${q[0]-z} ${y-z*.5} ${q[0]-z*.4} ${y-z} ${q[0]} ${y-z*2.1}Z`)};
new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;draw();requestAnimationFrame(fall)}else on=v},{rootMargin:'100px'}).observe(svg);addEventListener('scroll',()=>on&&requestAnimationFrame(draw),{passive:true});new ResizeObserver(()=>{cur=-1;draw()}).observe(svg)});
// ---- Our Story: pod, bean, melt, bar
function wave(c,x,top,W,H,now,cols){for(const[amp,off,col]of cols){x.beginPath();x.moveTo(0,H);for(let i=0;i<=W+12;i+=12)x.lineTo(i,top+off+Math.sin(i/70+now/420+off)*amp+Math.sin(i/31-now/560)*amp*.4);x.lineTo(W,H);const g=x.createLinearGradient(0,top,W*.4,top+H*.7);g.addColorStop(0,col);g.addColorStop(.16,'#7a4529');g.addColorStop(.3,col);g.addColorStop(1,'#1d0f09');x.fillStyle=off?g:col;x.fill()}}
function tale(){const box=$('tale'),l=box.querySelector('.tpod.l'),r=box.querySelector('.tpod.r'),bean=box.querySelector('.tbean'),bar=box.querySelector('.tbar'),c=$('tmelt'),x=c.getContext('2d'),caps=[...box.querySelectorAll('.tcap>div')];let p=0;
const s=(a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)};const size=()=>{c.width=c.clientWidth;c.height=c.clientHeight};size();new ResizeObserver(size).observe(c);
let last=0;const step=now=>{if(!box.isConnected)return;requestAnimationFrame(step);const b=box.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;const dt=Math.min(.1,(now-last)/1000);last=now;p+=(Math.min(1,Math.max(0,-b.top/(b.height-innerHeight)))-p)*(1-Math.exp(-dt*5));
const o=s(.2,.4),z=1.02+s(0,.2)*.14;l.style.transform=`translateX(${-o*62}%) rotate(${-o*9}deg) scale(${z})`;r.style.transform=`translateX(${o*62}%) rotate(${o*9}deg) scale(${z})`;l.style.visibility=r.style.visibility=o>=1?'hidden':'';
const roast=s(.46,.62);bean.style.transform=`scale(${1.25-.2*s(.2,.6)})`;bean.style.filter=`brightness(${1-.55*roast}) saturate(${1-.35*roast}) sepia(${.35*roast})`;
const up=s(.62,.76),down=s(.82,.97),W=c.width,Hh=c.height;bar.style.visibility=up>=1?'visible':'hidden';bar.style.transform=`scale(${1.1-.1*down})`;x.clearRect(0,0,W,Hh);if(up>0&&down<1)wave(c,x,Hh*(1.12-1.3*up+1.32*down),W,Hh,now,[[26,0,'#6a3d26'],[18,30,'#3b2015']]);
const i=p<.12?0:p<.3?1:p<.47?2:p<.66?3:p<.88?4:5;caps.forEach((e,n)=>e.classList.toggle('on',n==i))};requestAnimationFrame(step)}
// ---- unwrapping the bar on the home page. The frames were rendered in Blender and follow the scroll
(()=>{const NA=147,NB=120,NC=80,FR=NA+NB+NC,file=i=>i<NA?'a'+String(i).padStart(3,'0'):i<NA+NB?'t'+String(i-NA).padStart(3,'0'):'c'+String(i-NA-NB).padStart(2,'0'),REST=52,box=$('bar3d'),pin=box.querySelector('.pin'),cv=document.createElement('canvas'),x=cv.getContext('2d'),beats=[...box.querySelectorAll('.beat')],SAY={diamond:['Signed in <em>chocolate.</em>','Our name, moulded into the heart of the bar.'],square:['Every square, <em>signed.</em>','Our symbol on each piece, and large on the back.']},sets={};
const OP=calm?0:.33,PF=65,SPLIT=38,BF=41,CELL=24,open={full:[],half:[],bean:[],bar:{}},ease=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};let moving=1,bits=null,soft=null,now=0;
let style='diamond',cur=null,shown='',on=false,fade=1,old=null,seen=false;cv.setAttribute('aria-hidden','true');pin.prepend(cv);
// load a coarse set first so scrolling works at once, then fill the gaps
function load(s){if(sets[s])return;const L=sets[s]=Array(FR).fill(null);if(calm){const im=new Image();im.onload=()=>{L[REST]=im;pin.classList.add('live');draw()};im.src=`${base}${s}/${file(REST)}.webp`;return}go(L,0,FR,i=>`${base}${s}/${file(i)}.webp`)}
// the opening: a pod, its beans, and the wrapped bar turning to face you. Phones get smaller pictures, never fewer frames
const small=innerWidth<700,dir='img/seq/open/'+(small?'s/':'l/'),base=small?'img/seq/s-':'img/seq/',two=i=>String(i).padStart(2,'0');
function go(L,a,n,url,keep){const o=[...new Set([a,n-1,...[16,8,4,2,1].flatMap(k=>[...Array(Math.ceil((n-a)/k))].map((_,i)=>a+i*k))])].filter(i=>!keep||keep(i));let c=0;const next=()=>{if(c>=o.length)return;const i=o[c++],im=new Image();im.onload=()=>{(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{L[i]=im;pin.classList.add('live');next()})};im.onerror=next;im.src=url(i)};for(let k=0;k<4;k++)next()}
const one=(k,u)=>{const im=new Image();im.onload=()=>open[k]=im;im.src=dir+u};
function loadOpen(){if(calm)return;go(open.full,0,SPLIT,i=>`${dir}full/${two(i)}.webp`);go(open.half,SPLIT,PF,i=>`${dir}half/${two(i)}.webp`);go(open.bean,SPLIT,PF,i=>`${dir}bean/${two(i)}.webp`);one('L','half/L.webp');one('R','half/R.webp');const b=new Image();b.onload=()=>bits=b;b.src=`img/seq/open/bits${small?'-s':''}.webp`;const f=new Image();f.onload=()=>soft=f;f.src='img/seq/open/soft.webp';loadBar(style)}
function loadBar(st){if(open.bar[st])return;go(open.bar[st]=[],0,BF,i=>`${dir}${st}/${two(i)}.webp`)}
// scroll to picture: the paper and foil, then one slow full turn, then the snap
const TA=.42,TB=.78,turn=u=>NA+(.5*u+.5*u*u*(3-2*u))*(NB-1),
atf=p=>p<TA?p/TA*(NA-1):p<TB?turn((p-TA)/(TB-TA)):NA+NB+Math.min(1,(p-TB)/(1-TB))*(NC-1);
const near=(L,i)=>{for(let d=0;d<FR;d++){if(L[i-d])return L[i-d];if(L[i+d])return L[i+d]}return null};
const size=()=>{const k=Math.min(devicePixelRatio,2),w=pin.clientWidth,h=pin.clientHeight;if(!w)return;cv.width=w*k;cv.height=h*k;shown='';if(calm)draw()};
// where the bar sits, with a slow drift so it is never quite still
function place(){const W=cv.width,H=cv.height,wide=pin.clientWidth>=900,h=wide?H*.9:Math.min(H*.76,W/.8*1.22);return{W,H,wide,h,cx:wide?W*.7:W/2,cy:(wide?H*.095:H*.095)+h/2}}
function spot(P){const v=place(),k=calm?0:1,m=v.wide?1:.45;v.cx+=k*m*v.W*(.022*Math.sin(P*9.5)+.004*Math.sin(now*.55));v.cy+=k*v.H*(.006*Math.sin(now*.8)+.01*Math.sin(P*7));v.r=k*(.018*Math.sin(P*8+1)+.007*Math.sin(now*.62));return v}
function pic(im,v,a,z=1,ratio=.8,rot=0){if(!im||a<=0)return;const h=v.h*z,w=h*ratio;x.save();x.globalAlpha=a;x.translate(v.cx,v.cy);x.rotate(v.r+rot);x.drawImage(im,-w/2,-h/2,w,h);x.restore()}
// two neighbouring frames melt into each other, so slow scrolling never steps
function mix(L,f,v,a,z,ratio,rot=0){if(!L||a<=0)return;let i=Math.floor(f),j=i+1;if(!L[i]&&L[i-1])i--;if(!L[j]&&L[j+1])j++;const A=L[i],B=L[j];if(!A||!B||f==i)return pic(A||near(L,Math.round(f)),v,a,z,ratio,rot); // at rest it settles on one clean picture
const m=(f-i)/(j-i),t=Math.min(1,Math.max(0,(m-.5)*2+.5));if(t<.985)pic(A,v,a,z,ratio,rot);if(t>.015)pic(B,v,a*t,z,ratio,rot)}
// loose pieces: kind 0 and 1 beans, 2 crumbs, 3 gold. Each has its own depth, path and tumble
const rnd=(n=>()=>(n=Math.imul(n^n>>>15,2246822519)+0x9e3779b9|0,((n^n>>>13)>>>0)/4294967296))(41),few=innerWidth<700,
AIR=[...Array(few?24:52)].map((_,i)=>({k:[0,1,3,0,2,3,1,2][i%8],x:rnd(),y:rnd(),z:i%5==4?1.5+rnd()*.9:.3+rnd()*.6,t:rnd()*24,s:(rnd()<.5?-1:1)*(.8+rnd()*2),a:rnd()*6.3,d:rnd()*6.3})),
DUST=[...Array(few?26:60)].map(()=>({x:rnd(),y:rnd(),z:.3+rnd()*1.2,d:rnd()*6.3,r:.5+rnd()*1.3})),
BURST=[...Array(few?30:54)].map((_,i)=>{const a=i*2.39996+rnd()*.5,q=.35+rnd()*.95;return{k:i%7==6?3:i%2,a,q,vz:.25+rnd()*1.5,t:rnd()*24,s:(rnd()<.5?-1:1)*(10+rnd()*20),l:rnd()*.22,tw:.5+rnd()*.7,m:.75+rnd()*.5}});
function bit(k,t,X,Y,size,a,blur,rot){const im=blur&&soft||bits;if(!im||a<=.01||X<-size||Y<-size||X>cv.width+size||Y>cv.height+size)return;t=((t*3)%72+72)%72;const c=im.width/CELL,i=Math.floor(t),m=t-i,put=(n,o)=>{x.globalAlpha=Math.min(1,o);x.drawImage(im,(n%24)*c,(k*3+(n/24|0))*c,c,c,-size/2,-size/2,size,size)};x.save();x.translate(X,Y);x.rotate(rot);put(i,a);if(m>.03)put((i+1)%72,a*m);x.restore();x.globalAlpha=1}
function air(P,front){const W=cv.width,H=cv.height,wide=pin.clientWidth>=900,u=Math.min(W,H*1.1),p=(P-OP)/(1-OP);
for(const o of AIR){if((o.z>1)!=front)continue;const w=o.k==3?ease(.02,.16,p)*(1-ease(.62,.8,p))+.25*ease(.02,.1,P):o.k==2?ease(.66,.8,p):1-.5*ease(.1,.5,p);if(w<=.02)continue;const Y=((o.y-P*o.z*1.15-now*.011*(.6+o.z*.5)+40)%1.3)-.15,X=o.x+.02*Math.sin(now*.25+o.d)+.02*Math.sin(P*4+o.d),e=Math.min(1,Math.min(Y+.15,1.15-Y)*6);
const dim=(wide?(X<.46?.4:1):(Y>.68?.35:1))*(front?.85:.55+.45*o.z)*(front&&Math.abs(X*W-(wide?W*.7:W/2))<H*.27?.12:1);bit(o.k,o.t+o.s*(now*.42+P*7),X*W,(Y+.012*Math.sin(now*.5+o.d))*H,u*(o.k>1?.072:.1)*o.z,w*e*dim*ease(0,.05,P+.02),front||o.z<.5,o.a+now*.05*o.s)}
if(front)return;for(const o of DUST){const Y=((o.y-P*o.z*1.1-now*.006*o.z+10)%1.1)-.05,X=o.x+.015*Math.sin(now*.3+o.d);x.globalAlpha=(.12+.5*(.5+.5*Math.sin(now*1.1+o.d*3))**3)*(.4+.5*o.z);x.fillStyle='#f0c98a';x.beginPath();x.arc(X*W,Y*H,o.r*o.z*Math.max(1,W/1100),0,7);x.fill()}x.globalAlpha=1}
// beans thrown out of the pod: those with depth rush past, the rest curl round the bar as it arrives
function burst(q,v,front){const b=(q-.5)/.52;if(b<=0)return;const u=Math.min(cv.width,cv.height*1.1);
for(const o of BURST){const t=Math.max(0,b-o.l)/(1-o.l);if(t<=0)continue;const z=-.25+o.vz*t*1.35;if((z>.42)!=front)continue;const f=1/Math.max(.09,1.05-z*.72),d=(1-(1-t)**2.2)*o.q,an=o.a+o.tw*t*1.5,X=v.cx+Math.cos(an)*d*u*.5*f,Y=v.cy+Math.sin(an)*d*u*.44*f+u*.1*t*t,big=z>.95;
bit(o.k,o.t+o.s*t,X,Y,u*(o.k==3?.05:.078)*o.m*f,Math.min(1,t*5)*(1-ease(1.05,1.36,z))*(1-ease(.84,1.02,b)),big,an)}}
const GL=document.createElement('canvas');GL.width=GL.height=256;{const g=GL.getContext('2d'),c=g.createRadialGradient(128,128,0,128,128,128);c.addColorStop(0,'rgba(214,138,62,1)');c.addColorStop(.45,'rgba(150,84,38,.42)');c.addColorStop(1,'rgba(90,50,24,0)');g.fillStyle=c;g.fillRect(0,0,256,256)}
function glow(v,a,g){const r=v.h*(.62+g*.25);x.globalAlpha=a;x.drawImage(GL,v.cx-r,v.cy-r,r*2,r*2);x.globalAlpha=1}
function shine(v,P,k=1){const f=(P*3.1+now*.035)%1.6-.3,w=v.h*.8,X=v.cx-w*.8+w*1.6*f,g=x.createLinearGradient(X-w*.22,v.cy-w*.1,X+w*.22,v.cy+w*.1);g.addColorStop(0,'rgba(255,226,180,0)');g.addColorStop(.5,`rgba(255,226,180,${(.13*k).toFixed(3)})`);g.addColorStop(1,'rgba(255,226,180,0)');x.globalCompositeOperation='source-atop';x.fillStyle=g;x.fillRect(X-w*.6,0,w*1.2,v.H);x.globalCompositeOperation='source-over'}
function draw(){const L=sets[style],P=calm?1:cur,q=OP?P/OP:1,p=calm?24/63:Math.max(0,(P-OP)/(1-OP)),v=spot(P);if(!v.W)return;x.clearRect(0,0,v.W,v.H);
if(!OP){pic(L&&near(L,REST),v,1);x.globalAlpha=1}
else{ // the subject first, so light can sweep over it alone
if(q<1){ // one unbroken shot: the bar waits inside the pod, the halves swing past on both sides, the beans fly by
const e=Math.min(1,q/.66),f1=(.55*e+.45*ease(0,1,e))*39,f=f1<14?f1:14+(f1-14)*2,z0=(.82+.3*ease(0,.5,q)+.42*ease(.3,.8,q))*1.06,out=Math.max(0,(q-.66)/.26),cy=v.cy+v.h*.13*(1-ease(0,.4,q)),w={...v,cy},inA=ease(-.02,.1,q),bt=Math.min(1,Math.max(0,(q-.44)/.56)),bs=1-(1-bt)**2.1;
if(q>.44)mix(open.bar[style],bs*(BF-1),{...v,cy:cy+(v.cy-cy)*ease(.44,.9,q)},1,.3+.7*(bt*bt*(3-2*bt)*.55+bs*.45),1.2);
if(f<SPLIT){mix(open.full,Math.min(f,SPLIT-1),w,inA,z0,1);const j=f-SPLIT+1;if(j>0){pic(near(open.half,SPLIT),w,j,z0,1);pic(near(open.bean,SPLIT),w,j,z0,1)}}
else{const side=v.wide?v.W*1.15:v.W*1.5,o=.22*out+.78*out*out,g=z0*(1+.9*o);
if(out<=0)mix(open.half,f,w,1,z0,1);else if(out<1.1){pic(open.L,{...w,cx:w.cx-side*o,cy:w.cy+v.h*.05*o},1,g,1,-.22*o);pic(open.R,{...w,cx:w.cx+side*o,cy:w.cy-v.h*.03*o},1,g,1,.22*o)}
const bo=Math.max(0,(q-.56)/.36);if(bo<1)mix(open.bean,Math.min(f,PF-1),w,1-ease(.62,1,bo),z0*(1+bo*1.2+5.5*bo**2.4),1,.16*bo)}}
else{const F=atf(p),ra=F>=NA+NB-.5?1.1:.8;mix(sets[old]||[],F,v,1-fade,1,ra);mix(L,F,v,fade,1,ra)}
if(p<.82)shine(v,P,1-ease(.74,.82,p));x.globalCompositeOperation='destination-over';burst(q,v,false);air(P,false);glow(v,.2+.5*ease(.36,.62,q)*(1-ease(.66,1.1,q))+.34*ease(.78,.95,p),ease(.3,.7,q));x.globalCompositeOperation='source-over';if(q<1.02)burst(q,v,true);air(P,true)}
const b=OP&&q<.56?0:v.wide&&q<.87&&OP?-1:OP&&q<.985?1:p<TA?2:p<TB?3:4,on3=calm?2:b;beats.forEach((e,j)=>{if(e.classList.contains('on')!=(on3==j))e.classList.toggle('on',on3==j);e.inert=on3!=j});const sw=box.querySelector('.styles');if(sw)sw.classList.toggle('wait',!calm&&q<.95)}
const prog=()=>{const b=box.getBoundingClientRect();return Math.min(1,Math.max(0,-b.top/Math.max(1,b.height-innerHeight)))};let last=0,vel=0; // a spring follows the scroll, so each turn of the mouse wheel starts and ends softly
// the glide always ends exactly on one clean picture, never between two
let rin=-1,rout=0;function rest(P){if(P===rin)return rout;rin=P;rout=P;if(P<=OP||P>=1)return P;let b=9;for(let k=0;k<=24;k++){const Q=P+(k%2?1:-1)*Math.ceil(k/2)*.00015;if(Q<=OP||Q>=1)continue;const f=atf((Q-OP)/(1-OP)),d=Math.abs(f-Math.round(f));if(d<b-.02){b=d;rout=Q}}return rout}
function frame(n){if(!on)return;requestAnimationFrame(frame);const dt=Math.min(.1,Math.max(0,(n-last)/1000));last=n;now+=dt;const to=rest(prog());if(cur===null)cur=to;else for(let k=0,h=dt/4;k<4;k++){vel+=((to-cur)*49-vel*14)*h;cur+=vel*h}moving+=(Math.min(1,Math.abs(vel)*70)-moving)*(1-Math.exp(-dt*9));fade=Math.min(1,fade+dt*1.8);draw()}
box.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{if(style==b.dataset.style)return;old=style;fade=calm?1:0;style=b.dataset.style;load(style);if(!calm)loadBar(style);box.querySelectorAll('[data-style]').forEach(q=>q.setAttribute('aria-pressed',q==b));$('b2h').innerHTML=SAY[style][0];$('b2p').textContent=SAY[style][1];if(calm)draw()});
new ResizeObserver(size).observe(pin);
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();loadOpen();setTimeout(()=>load(style),calm?0:500)}},{rootMargin:'1400px'}).observe(box);
if(!calm)new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(frame)}else on=v}).observe(pin);
window.unwrap={rest,at:()=>[cur,sets[style]&&sets[style].filter(Boolean).length,[open.full,open.half,open.bean].reduce((t,l)=>t+l.filter(Boolean).length,0),(open.bar[style]||[]).filter(Boolean).length],set:(P,t,m=1)=>{on=false;cur=P;now=t;moving=m;draw()}}})();
// ---- opening
const IN=$('intro'),SC=[...IN.querySelectorAll('.scene')],CV=$('pour');let timers=[],raf;
function pourUp(){const c=CV.getContext('2d'),W=CV.width=innerWidth,H=CV.height=innerHeight,t0=performance.now();CV.style.opacity=1;
(function step(now){const k=Math.min(1,(now-t0)/800),top=H*(1.12-1.3*k*k*(3-2*k));c.clearRect(0,0,W,H);
for(const [amp,off,col] of [[26,0,'#6a3d26'],[18,30,'#3b2015']]){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+12;x+=12)c.lineTo(x,top+off+Math.sin(x/70+now/170+off)*amp+Math.sin(x/31-now/230)*amp*.4);c.lineTo(W,H);const g=c.createLinearGradient(0,top,W*.4,top+H*.7);g.addColorStop(0,col);g.addColorStop(.18,'#8a5234');g.addColorStop(.3,col);g.addColorStop(1,'#1d0f09');c.fillStyle=off?g:col;c.fill()}
if(k<1)raf=requestAnimationFrame(step)})(t0)}
function endIntro(){timers.forEach(clearTimeout);cancelAnimationFrame(raf);IN.classList.add('out');document.body.classList.remove('intro');behind(false);window.gsap&&gsap.globalTimeline.resume();timers=[setTimeout(()=>IN.hidden=true,750)]}
const behind=on=>document.querySelectorAll('header,main,footer,.skip').forEach(x=>x.inert=on);
function runIntro(){timers.forEach(clearTimeout);IN.hidden=false;IN.classList.remove('out');document.body.classList.add('intro');behind(true);$('skip').focus({preventScroll:true});CV.style.opacity=0;SC.forEach(x=>x.classList.remove('on'));
const br=IN.querySelector('.brand');br.style.opacity=1;br.replaceWith(br.cloneNode(true));window.gsap&&gsap.globalTimeline.pause();
const at=(ms,fn)=>timers.push(setTimeout(fn,ms));
at(2000,()=>{IN.querySelector('.brand').style.opacity=0;SC[0].classList.add('on')});at(2950,()=>SC[1].classList.add('on'));at(3850,pourUp);at(4650,()=>SC[2].classList.add('on'));at(6000,endIntro)}
$('skip').onclick=endIntro;$('replay').onclick=runIntro;IN.hidden=true;
let seen=false;try{seen=sessionStorage.veloseen;sessionStorage.veloseen=1}catch(e){}
if(seen||location.hash.startsWith('#/')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.body.classList.remove('intro');else runIntro();

