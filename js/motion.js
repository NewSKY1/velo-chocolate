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
// ---- melted chocolate runs from each dark section into the light one below
if(!calm)[['#bar3d','#1a1512'],['#gifting','#241b19']].forEach(([s,col],si)=>{const host=document.querySelector(s),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','drip');svg.setAttribute('aria-hidden','true');svg.innerHTML=`<path fill="${col}"/><path class="gloss" fill="none" stroke="#8a5a3c" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>`;host.after(svg);
const [a,b]=svg.children,r=Velo3D.rand(37+si*11),D=[...Array(48)].map(()=>({w:.55+r()*.7,l:.12+r()**1.8,s:r()*.45}));let on=false,cur=-1;
const draw=()=>{const W=svg.clientWidth,top=svg.getBoundingClientRect().top,p=Math.min(1,Math.max(0,(innerHeight-top)/(innerHeight*.75)));if(Math.abs(p-cur)<.002||!W)return;cur=p;const H=svg.clientHeight-6,g=W<700?34:46;let x=-10,d='M-20 -2V8',k='';for(let i=0;x<W+10;i++){const q=D[i%48],w=g*q.w,gap=g*(.35+q.s),t=Math.max(0,Math.min(1,(p-q.s*.6)/(1-q.s*.6))),l=10+q.l*H*(1-(1-t)**2)*.95,c=w/2;
d+=`H${x.toFixed(1)}C${(x+c*.45).toFixed(1)} 8 ${x.toFixed(1)} ${(8+l*.25).toFixed(1)} ${(x+c*.42).toFixed(1)} ${(l*.6+6).toFixed(1)}V${l.toFixed(1)}a${(c*.58).toFixed(1)} ${(c*.62).toFixed(1)} 0 0 0 ${(c*1.16).toFixed(1)} 0V${(l*.6+6).toFixed(1)}C${(x+w).toFixed(1)} ${(8+l*.25).toFixed(1)} ${(x+w-c*.45).toFixed(1)} 8 ${(x+w).toFixed(1)} 8`;if(l>26)k+=`M${(x+c*.68).toFixed(1)} ${(l*.62+6).toFixed(1)}V${l.toFixed(1)}`;x+=w+gap}
a.setAttribute('d',d+`H${W+20}V-2Z`);b.setAttribute('d',k||'M0 0')};
new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)draw()},{rootMargin:'100px'}).observe(svg);addEventListener('scroll',()=>on&&requestAnimationFrame(draw),{passive:true});new ResizeObserver(()=>{cur=-1;draw()}).observe(svg)});
// ---- Our Story: pod, bean, melt, bar
function wave(c,x,top,W,H,now,cols){for(const[amp,off,col]of cols){x.beginPath();x.moveTo(0,H);for(let i=0;i<=W+12;i+=12)x.lineTo(i,top+off+Math.sin(i/70+now/420+off)*amp+Math.sin(i/31-now/560)*amp*.4);x.lineTo(W,H);const g=x.createLinearGradient(0,top,W*.4,top+H*.7);g.addColorStop(0,col);g.addColorStop(.16,'#7a4529');g.addColorStop(.3,col);g.addColorStop(1,'#1d0f09');x.fillStyle=off?g:col;x.fill()}}
function tale(){const box=$('tale'),l=box.querySelector('.tpod.l'),r=box.querySelector('.tpod.r'),bean=box.querySelector('.tbean'),bar=box.querySelector('.tbar'),c=$('tmelt'),x=c.getContext('2d'),caps=[...box.querySelectorAll('.tcap>div')];let p=0;
const s=(a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)};const size=()=>{c.width=c.clientWidth;c.height=c.clientHeight};size();new ResizeObserver(size).observe(c);
let last=0;const step=now=>{if(!box.isConnected)return;requestAnimationFrame(step);const b=box.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;const dt=Math.min(.1,(now-last)/1000);last=now;p+=(Math.min(1,Math.max(0,-b.top/(b.height-innerHeight)))-p)*(1-Math.exp(-dt*5));
const o=s(.2,.4),z=1.02+s(0,.2)*.14;l.style.transform=`translateX(${-o*62}%) rotate(${-o*9}deg) scale(${z})`;r.style.transform=`translateX(${o*62}%) rotate(${o*9}deg) scale(${z})`;l.style.visibility=r.style.visibility=o>=1?'hidden':'';
const roast=s(.46,.62);bean.style.transform=`scale(${1.25-.2*s(.2,.6)})`;bean.style.filter=`brightness(${1-.55*roast}) saturate(${1-.35*roast}) sepia(${.35*roast})`;
const up=s(.62,.76),down=s(.82,.97),W=c.width,Hh=c.height;bar.style.visibility=up>=1?'visible':'hidden';bar.style.transform=`scale(${1.1-.1*down})`;x.clearRect(0,0,W,Hh);if(up>0&&down<1)wave(c,x,Hh*(1.12-1.3*up+1.32*down),W,Hh,now,[[26,0,'#6a3d26'],[18,30,'#3b2015']]);
const i=p<.12?0:p<.3?1:p<.47?2:p<.66?3:p<.88?4:5;caps.forEach((e,n)=>e.classList.toggle('on',n==i))};requestAnimationFrame(step)}
// ---- the 3D bar on the home page, in both styles
(()=>{const box=$('bar3d'),pin=box.querySelector('.pin'),beats=[...box.querySelectorAll('.beat')],SAY={diamond:['Signed in <em>chocolate.</em>','Our name, moulded into the heart of the bar.'],square:['Every square, <em>signed.</em>','Our symbol on each piece, and large on the back.']};let started=false,style='diamond',swap=()=>{};
box.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{if(style==b.dataset.style)return;style=b.dataset.style;box.querySelectorAll('[data-style]').forEach(x=>x.setAttribute('aria-pressed',x==b));$('b2h').innerHTML=SAY[style][0];$('b2p').textContent=SAY[style][1];swap()});
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)&&!started){started=true;o.disconnect();start().catch(()=>{pin.classList.remove('live');box.classList.add('flat')})}},{rootMargin:'900px'}).observe(box);
async function start(){const T=await Velo3D.load(),R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));pin.prepend(R.domElement);R.domElement.setAttribute('aria-hidden','true');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,100);Velo3D.studio(T,R,scene);await document.fonts?.ready;
const made={},all=new T.Group();scene.add(all);let now3,wide=false,flip=0;
const get=s=>made[s]||(made[s]=(()=>{const g=new T.Group(),b=Velo3D.bar(T,{style:s,base:s=='square'?'milk':'dark'}),w=Velo3D.sleeve(T,s=='square'?{w:b.BW+.16,h:b.BH+.12,ink:'milk',name:'CLASSIC'}:{w:b.BW+.16,h:b.BH+.12});w.position.z=.09;g.add(b.bar,w);if(s=='square')g.scale.setScalar(.95);all.add(g);return{g,b,w}})());
swap=()=>{now3=get(style);for(const k in made)made[k].g.visible=made[k]==now3;flip=1;if(calm)still()};now3=get(style);
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*x*(x*(x*6-15)+10)};
function pose(p,t){const open=ss(.08,.34,p),turn=ss(.3,.66,p),snap=ss(.66,.76,p),fly=ss(.72,1,p),f=flip*flip*(3-2*flip);now3.w.position.y=open*9.5;now3.w.visible=open<.999;
all.rotation.set(-.16+.1*turn-.2*fly+Math.sin(t*.5)*.015,-.62+open*.3+turn*(Math.PI*2-.12)+Math.sin(t*.4)*.03-f*Math.PI*1.5,.1-.06*open+.12*fly);all.scale.setScalar((wide?1:1-.13*fly)*(1-.3*f));now3.b.pose(snap,fly,wide);
const i=p<.3?0:p<.7?1:2;beats.forEach((b,j)=>{b.classList.toggle('on',i==j);b.inert=i!=j})}
const size=()=>{const w=pin.clientWidth,h=pin.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;wide=w>=900;const k=2*Math.tan(cam.fov*Math.PI/360);cam.position.z=Math.max((wide?8.6:10.3)/k,(wide?9.8:4.9)/k/cam.aspect);all.position.set(wide?cam.position.z*k*cam.aspect*.2:0,wide?-.35:.5,0);cam.updateProjectionMatrix()};
let cur=null,last=0;const prog=()=>{const b=box.getBoundingClientRect();return Math.min(1,Math.max(0,-b.top/Math.max(1,b.height-innerHeight)))},still=()=>{flip=0;pose(.32,0);R.render(scene,cam)};
new ResizeObserver(()=>{size();if(calm)still()}).observe(pin);size();
const frame=n=>{const dt=Math.min(.1,Math.max(0,(n-last)/1000));last=n;const to=prog();cur=cur===null?to:cur+(to-cur)*(1-Math.exp(-dt*4.5));flip=Math.max(0,flip-dt*1.1);pose(cur,n/1000);R.render(scene,cam)};
pin.classList.add('live');window.velo3d={pose:p=>{flip=0;pose(p,0);R.render(scene,cam)},info:R.info,stop:()=>R.setAnimationLoop(null)};
if(calm)return still();new IntersectionObserver(e=>{last=performance.now();R.setAnimationLoop(e[0].isIntersecting?frame:null)}).observe(pin)}})();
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
at(1700,()=>{IN.querySelector('.brand').style.opacity=0;SC[0].classList.add('on')});at(2500,()=>SC[1].classList.add('on'));at(3200,pourUp);at(4000,()=>SC[2].classList.add('on'));at(5300,endIntro)}
$('skip').onclick=endIntro;$('replay').onclick=runIntro;IN.hidden=true;
let seen=false;try{seen=sessionStorage.veloseen;sessionStorage.veloseen=1}catch(e){}
if(seen||location.hash.startsWith('#/')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.body.classList.remove('intro');else runIntro();

