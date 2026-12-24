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
(()=>{const FR=101,HALF=74,at=p=>{const v=p*63;return v<37?Math.min(73,Math.round(v*2)):Math.min(FR-1,HALF+Math.round(v-37))},file=i=>{const n=i<HALF?i>>1:i-37;return String(n).padStart(2,'0')+(i<HALF&&i%2?'h':'')},REST=48,box=$('bar3d'),pin=box.querySelector('.pin'),cv=document.createElement('canvas'),x=cv.getContext('2d'),beats=[...box.querySelectorAll('.beat')],SAY={diamond:['Signed in <em>chocolate.</em>','Our name, moulded into the heart of the bar.'],square:['Every square, <em>signed.</em>','Our symbol on each piece, and large on the back.']},sets={};
let style='diamond',cur=null,shown='',on=false,fade=1,old=null,seen=false;cv.setAttribute('aria-hidden','true');pin.prepend(cv);
// load a coarse set first so scrolling works at once, then fill the gaps
function load(s){if(sets[s])return;const L=sets[s]=Array(FR).fill(null),order=[...new Set([0,24,48,74,88,100,...[8,4,2,1].flatMap(k=>[...Array(Math.ceil(FR/k))].map((_,i)=>i*k))])],list=calm?[REST]:order;let n=0;const next=()=>{if(n>=list.length)return;const i=list[n++],im=new Image();im.onload=()=>{L[i]=im;pin.classList.add('live');shown='';if(calm)draw();next()};im.onerror=next;im.src=`img/seq/${s}/${file(i)}.webp`};for(let k=0;k<5;k++)next()}
const near=(L,i)=>{for(let d=0;d<FR;d++){if(L[i-d])return L[i-d];if(L[i+d])return L[i+d]}return null};
const size=()=>{const k=Math.min(devicePixelRatio,2),w=pin.clientWidth,h=pin.clientHeight;if(!w)return;cv.width=w*k;cv.height=h*k;shown='';if(calm)draw()};
function put(im,a){if(!im||a<=0)return;const W=cv.width,H=cv.height,wide=pin.clientWidth>=900,h=wide?H*.98:Math.min(H*.76,W/.8*1.22),w=h*.8,X=wide?W*.7-w/2:(W-w)/2,Y=wide?H*.02:H*.095;x.globalAlpha=a;x.drawImage(im,X,Y,w,h);x.globalAlpha=1}
function draw(){const L=sets[style],p=calm?24/63:cur,i=calm?REST:at(p),im=L&&near(L,i),key=style+(im?im.src:'')+fade.toFixed(2);if(key!=shown){shown=key;x.clearRect(0,0,cv.width,cv.height);if(fade<1&&old)put(near(sets[old]||[],i),1-fade);put(im,fade)}
const b=p<.52?0:p<.77?1:2;beats.forEach((e,j)=>{if(e.classList.contains('on')!=(b==j))e.classList.toggle('on',b==j);e.inert=b!=j})}
const prog=()=>{const b=box.getBoundingClientRect();return Math.min(1,Math.max(0,-b.top/Math.max(1,b.height-innerHeight)))};let last=0;
function frame(n){if(!on)return;requestAnimationFrame(frame);const dt=Math.min(.1,Math.max(0,(n-last)/1000));last=n;const to=prog();cur=cur===null?to:cur+(to-cur)*(1-Math.exp(-dt*5));fade=Math.min(1,fade+dt*1.8);draw()}
box.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{if(style==b.dataset.style)return;old=style;fade=calm?1:0;style=b.dataset.style;load(style);box.querySelectorAll('[data-style]').forEach(q=>q.setAttribute('aria-pressed',q==b));$('b2h').innerHTML=SAY[style][0];$('b2p').textContent=SAY[style][1];if(calm)draw()});
new ResizeObserver(size).observe(pin);
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();load(style)}},{rootMargin:'1400px'}).observe(box);
if(!calm)new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(frame)}else on=v}).observe(pin);
window.unwrap={at:()=>[cur,sets[style]&&sets[style].filter(Boolean).length]}})();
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

