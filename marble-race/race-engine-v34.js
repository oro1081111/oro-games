'use strict';
function makePhysics(trackSeed=2026){
const DT=1/120,R=.43,G=9.81,colors=['#f04d50','#2c95f5','#f7bb39','#21bd91','#9564ef','#ff8942','#e861b2','#46d4e9','#e6e9ee','#344154'],names=['赤紅','湛藍','金黃','翠綠','紫羅蘭','橙橘','桃粉','青藍','珍珠白','曜石黑'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function random(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const rng=random(trackSeed),pick=(a,b)=>mix(a,b,rng()),types=['pegs','hairpin','split','stairs','jump','funnel','rotor','slalom','helix','funnel','split','waves','halfpipe','pinball','chicane','sliders'];
for(let i=types.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[types[i],types[j]]=[types[j],types[i]]}
// Separate specialist mechanisms with broad sweeping connectors and an S-bend.
for(const [i,t] of [[13,'sweep'],[9,'switchback'],[5,'sweep'],[2,'sweep']])types.splice(i,0,t);
for(const [i,t] of [[types.length,'offsetgate'],[15,'neck'],[8,'ziggate'],[3,'neck']])types.splice(i,0,t);
const specs={start:[24,24,'起跑發射台','#ebf2ef'],pegs:[34,42,'彈珠釘板','#f2cc82'],hairpin:[58,70,'180° 峽谷髮夾彎','#7bc6e5'],split:[42,54,'雙層分岔橋','#8bcfbb'],stairs:[26,34,'瀑布階梯','#f3b987'],jump:[27,35,'飛躍斷崖','#f3a56b'],funnel:[35,39,'螺旋重力漏斗','#a992dd'],rotor:[31,39,'雙旋轉閘門','#eeac9e'],slalom:[40,50,'蛇行障礙','#9ad5b0'],helix:[80,94,'360° 螺旋高塔','#79b9d7'],waves:[34,44,'波浪滑道','#c6de8d'],halfpipe:[28,34,'半管起伏滑道','#73bbda'],pinball:[30,37,'彈力撞球區','#f4be73'],chicane:[28,34,'交錯迷宮閘道','#cf9cdb'],sliders:[30,36,'往復移動障礙','#ed9c85'],sweep:[38,48,'高速大彎','#a6cbd5'],switchback:[54,66,'連續反向 S 彎','#c3d4a3'],neck:[27,34,'雙段窄口合流','#8cc9d2'],offsetgate:[32,39,'左右偏心窄門','#e5bc89'],ziggate:[36,43,'長斜板交錯迷宮','#b5a3db'],finish:[23,27,'終點衝刺','#f4d49c']};
let modules=[],L=0;for(const type of ['start',...types,'finish']){let a=specs[type],len=Math.round(pick(a[0],a[1])),sign=rng()<.5?-1:1;let m={id:modules.length,type,start:L,end:L+len,len,name:a[2],color:a[3],sign,width:pick(3.6,5.1),grade:pick(.27,.39),drops:[]};if(type==='funnel'){m.radius=6.5;m.center=L+17;m.entry=m.center-1.5;m.cx=sign*4.55;m.inlet=-sign*.55;m.hole=1.22;m.depth=2.15;m.drop=5.3;m.drops.push([m.entry,m.drop])}if(type==='stairs')for(let i=0;i<6;i++)m.drops.push([L+5+i*3.3,.68]);if(type==='jump'){m.lip=L+len*.46;m.gapEnd=m.lip+4.5;m.drops.push([m.lip,3.7])}modules.push(m);L+=len}
const END=L+10;modules.push({id:modules.length,type:'runout',start:L,end:END,len:10,name:'完賽緩衝區',color:'#a9c5c9',width:4.7,grade:.08,sign:1,drops:[]});
const at=Array.from({length:END*4+1},(_,i)=>modules.find(m=>i/4<m.end)||modules[modules.length-1]);
const mod=z=>at[clamp(Math.floor(z*4),0,at.length-1)];
function pulse(t,c,w){return 1-smooth(Math.abs(t-c)/w)}
function pwidth(m,t){if(m.type==='neck')return 3.9-3.13*Math.max(pulse(t,.28,.24),pulse(t,.72,.24));if(m.type==='offsetgate')return 3.8-2.9*Math.max(pulse(t,.22,.21),pulse(t,.50,.20),pulse(t,.78,.21));if(m.type==='ziggate')return 3.6;if(m.type==='start')return 6.8;if(m.type==='finish'||m.type==='runout')return 4.7;if(m.type==='funnel'){let z=m.start+t*m.len;return z<m.entry?mix(3.0,1.0,smooth((z-m.start)/(m.entry-m.start))):2.5};if(m.type==='sweep')return 3.2+.65*Math.sin(Math.PI*t);if(m.type==='switchback')return 3.1+.55*Math.sin(Math.PI*t);if(m.type==='halfpipe')return 3.0+1.0*Math.sin(Math.PI*t);if(m.type==='chicane')return 3.3+.9*Math.sin(Math.PI*t);if(m.type==='pinball')return 4.8;if(m.type==='sliders')return 4.0;if(m.type==='split')return 5.5+3.5*Math.sin(Math.PI*t)**2;if(m.type==='pegs'||m.type==='rotor')return 4.4+1.2*Math.cos(2*Math.PI*t);return m.type==='slalom'?2.9+2.1*Math.cos(t*2*Math.PI)**2:m.type==='waves'?2.6+2.3*Math.cos(t*3*Math.PI)**2:m.width+.55*Math.sin(t*2*Math.PI)**2}
function grade(m,t){switch(m.type){case'start':return -.25;case'stairs':return -.16;case'jump':return t>.38&&t<.46?.08:-.43;case'funnel':return -.22;case'waves':return -.34-.30*Math.sin(t*6*Math.PI);case'halfpipe':return -.37-.21*Math.sin(t*4*Math.PI);case'chicane':return -.40;case'pinball':return -.37;case'sliders':return -.36;case'finish':return -.48;case'runout':return -.08;case'helix':return -.36;case'neck':return -.32;case'offsetgate':return -.35;case'ziggate':return -.39;case'sweep':return -.37-.08*Math.sin(2*Math.PI*t);case'switchback':return -.39-.08*Math.sin(4*Math.PI*t);default:return -m.grade-.075*Math.sin(2*Math.PI*t)}}
function kappa(m,t){
 const u=clamp(t,0,1),s=m.sign;let a=0;
 if(m.type==='hairpin')a=Math.PI;
 else if(m.type==='helix'){let ramp=.15;return s*2*Math.PI/(m.len*(1-ramp))*Math.min(1,u/ramp,(1-u)/ramp)}
 else if(m.type==='sweep')a=Math.PI*(.48+.12*(m.id%3));
 else if(m.type==='neck')return s*.027*Math.sin(2*Math.PI*u);
 else if(m.type==='offsetgate')return s*.023*Math.sin(2*Math.PI*u);
 else if(m.type==='switchback')return s*.058*Math.sin(2*Math.PI*u);
 else if(m.type==='slalom')return s*.052*Math.sin(2*Math.PI*u);
 else if(m.type==='halfpipe')return s*.042*Math.sin(2*Math.PI*u);
 else if(m.type==='chicane')return s*.038*Math.sin(2*Math.PI*u);
 else if(m.type==='waves')return s*.036*Math.sin(2*Math.PI*u);
 else if(m.type==='pegs'||m.type==='pinball')a=Math.PI*.18;
 else if(m.type==='sliders'||m.type==='rotor')a=Math.PI*.22;
 else if(m.type==='split')a=Math.PI*.12;
 return s*a/m.len*(1-Math.cos(2*Math.PI*u));
}
const samples=[],drops=[];let cx=0,cy=0,cz=0,ang=0;for(const m of modules)for(const d of m.drops)drops.push(d);
for(let i=0;i<=END*4;i++){let z=i/4,m=mod(z),t=clamp((z-m.start)/m.len,0,1);if(i){let mid=z-.125,mm=mod(mid),u=(mid-mm.start)/mm.len,kk=kappa(mm,u),a=ang+.125*kk;cx+=.25*Math.sin(a);cz+=.25*Math.cos(a);cy+=.25*grade(mm,u);ang+=.25*kk}
let prev=modules[Math.max(0,m.id-1)],next=modules[Math.min(modules.length-1,m.id+1)],w=pwidth(m,t);if(t<.16)w=mix((pwidth(prev,1)+pwidth(m,0))/2,w,smooth(t/.16));if(t>.84)w=mix(w,(pwidth(m,1)+pwidth(next,0))/2,smooth((t-.84)/.16));if(m.type==='start')w=6.8;
let k=kappa(m,t);w=Math.min(w,.67/Math.max(.001,Math.abs(k)));let bank=clamp(-k*4,-.32,.32),trough=m.type==='waves'?1.05:m.type==='halfpipe'?1.6:0;
trough*=.35+.65*Math.sin(Math.PI*t)**2;
let gap=m.type==='split'?3.3*Math.sin(Math.PI*clamp((t-.13)/.74,0,1))**2:0;
samples.push([cx,cy,cz,ang,k,bank,grade(m,t),w,trough,gap])}
function sample(z,j){let u=clamp(z*4,0,samples.length-1),i=Math.min(samples.length-2,Math.floor(u)),f=u-i;return mix(samples[i][j],samples[i+1][j],f)}
const angle=z=>sample(z,3),curvature=z=>sample(z,4),bank=z=>sample(z,5),slope=z=>sample(z,6),half=z=>sample(z,7),gap=z=>sample(z,9);
function dropAt(z){let h=0;for(const d of drops)if(z>=d[0])h+=d[1];return h}
function laneCenter(z){let m=mod(z);if(m.type==='offsetgate'){let t=clamp((z-m.start)/m.len,0,1);return m.sign*1.65*(pulse(t,.22,.22)-pulse(t,.50,.24)+pulse(t,.78,.22))}if(m.type!=='funnel')return 0;if(z<m.entry)return m.inlet*smooth((z-m.start)/(m.entry-m.start));if(z<=m.center+2)return m.cx;return m.cx*(1-smooth((z-m.center-2)/(m.end-m.center-2)))}
function continuous(z,x){let w=half(z),g=gap(z),m=mod(z),t=clamp((z-m.start)/m.len,0,1);let rel=g>.01?Math.max(0,Math.abs(x)-g)/(w-g):(x-laneCenter(z))/w;return sample(z,1)+bank(z)*x+sample(z,8)*rel*rel+(m.type==='split'?Math.tanh(x*1.5)*m.sign*1.1*Math.sin(Math.PI*t)**2:0)}
function floor(z,x=0){return continuous(z,x)-dropAt(z)}
function grad(z,x){return [(continuous(z,x+.04)-continuous(z,x-.04))/.08,(continuous(z+.04,x)-continuous(z-.04,x))/.08/metric(x,z)]}
function center(z){let x=laneCenter(z);return point(x,floor(z,x),z)}
function point(x,y,z){let a=angle(z);return [sample(z,0)+Math.cos(a)*x,y,sample(z,2)-Math.sin(a)*x]}
function metric(x,z){return Math.max(.40,1-curvature(z)*x)}
const bowls=modules.filter(m=>m.type==='funnel');for(const m of bowls){let u=clamp((Math.hypot(m.inlet-m.cx,m.entry-m.center)-m.hole)/(m.radius-m.hole),0,1);m.rim=floor(m.entry-.05,m.inlet)+m.depth*(1-.45*u-.55*u*u)};
function bowlHeight(m,x,z){let r=Math.hypot(x-m.cx,z-m.center),u=clamp((r-m.hole)/(m.radius-m.hole),0,1);return m.rim-m.depth+m.depth*(.45*u+.55*u*u)}
const posts=[],rotors=[],dividers=[],baffles=[],sliders=[],gates=[];
function gateLift(g,t){let u=((t+g.phase)%g.period)/g.period;return 2.1*smooth((u-.62)/.10)*(1-smooth((u-.90)/.10))}
function addPost(x,z,r=.35,h=1.25,type='peg'){posts.push({x,z,r,h,type})}
for(const m of modules){if(m.type==='pegs'||m.type==='start'){let rows=m.type==='start'?3:5;for(let j=0;j<rows;j++){let z=m.start+8+j*(m.len-12)/(rows-1),w=half(z),n=Math.max(3,Math.round((2*w-2.8)/2.1));for(let i=0;i<n;i++){let x=mix(-w+1.45,w-1.45,(i+.3*(j%2))/(n-1+.3*(j%2)));addPost(x,z,.27,1.28)}}}
if(m.type==='rotor')for(let j=0;j<2;j++){let z=m.start+m.len*(.3+j*.42);rotors.push({x:0,z,arm:half(z)-1.6,r:.2,omega:m.sign*(j? -1.65:1.35),phase:pick(0,6.28)})}
if(m.type==='split')for(let j=0;j<3;j++){let z=m.start+m.len*(.30+.18*j),side=m.sign;addPost(side*(gap(z)+(half(z)-gap(z))*.5),z,.37,1.4,'gate')}
if(m.type==='slalom')for(let j=0;j<4;j++){let z=m.start+6+j*(m.len-12)/3;addPost((j%2?1:-1)*half(z)*.40,z,.65,1.15,'gate')}if(m.type==='pinball'){for(let j=0;j<5;j++){let z=m.start+5+j*(m.len-10)/4;addPost((j%2?1:-1)*1.4,z,.7,1.0,'bumper');if(j%2===0)addPost(0,z+2,.45,.9,'bumper')}}if(m.type==='sliders')for(let j=0;j<3;j++){let z=m.start+7+j*(m.len-14)/2;sliders.push({z,amp:half(z)-1.65,r:.68,h:1.2,omega:.85+j*.17,phase:pick(0,6.28)})}if(m.type==='chicane'||m.type==='ziggate'){let rows=m.type==='ziggate'?5:4;for(let j=0;j<rows;j++){let z=m.start+4+j*(m.len-12)/(rows-1),k=(j%2?1:-1)*m.sign; baffles.push({ax:k*(half(z)+.1),az:z,bx:-k*(m.type==='ziggate'?.65:.12),bz:z+4.2,r:.19,h:.95,type:'chicane'})}}}
for(const m of modules){if(!['hairpin','helix','sweep'].includes(m.type))continue;for(let z=m.start+8,j=0;z<m.end-6;z+=12,j++){let k=(j%2?1:-1)*m.sign,az=z,bz=z+2.5,ax=k*(half(az)+.1),bx=k*(half(bz)-1.55);baffles.push({ax,az,bx,bz,r:.19,h:1.05});}}
for(const m of modules){if(m.type==='neck'||m.type==='offsetgate'){let z=m.start+m.len*(m.type==='neck'?.72:.50),x=laneCenter(z),w=half(z);gates.push({z,x,w,r:.18,h:1.1,period:9.5,phase:pick(0,9.5)})}}
const nearby=Array.from({length:END+3},(_,i)=>({p:posts.filter(p=>Math.abs(i-p.z)<4),r:rotors.filter(r=>Math.abs(i-r.z)<r.arm+4),b:baffles.filter(b=>i>b.az-4&&i<b.bz+4),s:sliders.filter(p=>Math.abs(i-p.z)<4),g:gates.filter(g=>Math.abs(i-g.z)<4)}));
function create(n,seed){let rr=random(seed),ids=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=Math.floor(rr()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}return{n,seed,time:0,order:[],complete:false,contacts:0,first:null,balls:ids.map((id,i)=>{let x=(i-(n-1)/2)*1.15;return{id,x,y:floor(3,x)+R,z:3,vx:(rr()-.5)*.18,vy:0,vz:0,q:[0,0,0,1],finish:null,dnf:false,prevZ:3,collisions:0,obstacleHits:0,bowl:null,drained:new Set(),fork:null,forks:[],airtime:0,bowlTime:0,bowlTurns:0,lastAngle:0}})}}
function impulse(b,nx,ny,nz,rvx=0,rvz=0,e=.42){let v=(b.vx-rvx)*nx+b.vy*ny+(b.vz-rvz)*nz;if(v<0){let j=-(1+e)*v;b.vx+=j*nx;b.vy+=j*ny;b.vz+=j*nz;return -v}return 0}
function capsule(b,ax,az,bx,bz,rad,h,omega=0,cx=0,cz=0,extraV=0,restitution=.54){if(b.y-R>floor(b.z,b.x)+h)return;let met=metric(b.x,b.z),dx=bx-ax,dz=(bz-az)*met,t=clamp(((b.x-ax)*dx+(b.z-az)*met*dz)/(dx*dx+dz*dz||1),0,1),px=ax+t*dx,pz=az+t*(bz-az),x=b.x-px,z=(b.z-pz)*met,d=Math.hypot(x,z),want=R+rad;if(d>=want)return;let nx=d>1e-8?x/d:1,nz=d>1e-8?z/d:0;b.x+=nx*(want-d+.0001);b.z+=nz*(want-d+.0001)/metric(b.x,b.z);if(impulse(b,nx,0,nz,extraV-omega*(pz-cz),omega*(px-cx),restitution)>.2){b.collisions++;b.obstacleHits++}}
function wall(b,side,bound,derivative,outer){let v=side*b.x-bound+R;if(!outer)v=bound+R-side*b.x;if(v<=0)return;let nx=outer?-side:side,nz=outer?derivative:-derivative,d=Math.hypot(nx,nz);b.x+=nx*v/(d*d);b.z+=nz*v/(d*d)/metric(b.x,b.z);impulse(b,nx/d,0,nz/d,0,0,.35)}
function constraints(b,t){if(b.bowl){let m=b.bowl,dx=b.x-m.cx,dz=b.z-m.center,rad=Math.hypot(dx,dz)||.0001,nx=dx/rad,nz=dz/rad;
if(rad>m.radius-R){let p=rad-(m.radius-R);b.x-=nx*p;b.z-=nz*p;impulse(b,-nx,0,-nz,0,0,.36);rad=m.radius-R}
if(rad>m.hole-.20){let h=bowlHeight(m,b.x,b.z),u=clamp((rad-m.hole)/(m.radius-m.hole),0,1),g=m.depth*(.45+1.1*u)/(m.radius-m.hole),norm=Math.hypot(1,g),signed=(b.y-h)/norm;if(signed<R){let p=R-signed;b.y+=p/norm;b.x-=p*g*nx/norm;b.z-=p*g*nz/norm;impulse(b,-g*nx/norm,1/norm,-g*nz/norm,0,0,.08)}}else if(b.y<m.rim-m.depth+.22){b.drained.add(m.id);b.bowl=null;b.fork=null}return}
let m=mod(b.z);if(m.type==='funnel'&&!b.drained.has(m.id)&&b.z>=m.entry){b.bowl=m;b.lastAngle=Math.atan2(b.z-m.center,b.x-m.cx);b.entries=(b.entries||[]);b.entries.push({id:m.id,vx:b.vx,vz:b.vz,x:b.x,z:b.z}); // unchanged velocity at transition
constraints(b,t);return}
let g=grad(b.z,b.x),norm=Math.hypot(1,g[0],g[1]),signed=(b.y-floor(b.z,b.x))/norm;if(signed<R){let p=R-signed;b.y+=p/norm;b.x-=p*g[0]/norm;b.z-=p*g[1]/norm/metric(b.x,b.z);impulse(b,-g[0]/norm,1/norm,-g[1]/norm,0,0,.19)}
let w=half(b.z),c=laneCenter(b.z),dw=(half(b.z+.05)-half(b.z-.05))/.1/metric(b.x,b.z),dc=(laneCenter(b.z+.05)-laneCenter(b.z-.05))/.1/metric(b.x,b.z);for(let side of [-1,1])wall(b,side,w+side*c,dw+side*dc,true);
let ga=gap(b.z);if(m.type==='split'&&ga>.08){if(!b.fork||b.fork.id!==m.id){let side=b.x>=0?1:-1;b.fork={id:m.id,side};b.forks.push({id:m.id,side})}let dg=(gap(b.z+.05)-gap(b.z-.05))/.1/metric(b.x,b.z);wall(b,b.fork.side,ga,dg,false)}else b.fork=null;
if(m.type==='funnel'&&b.drained.has(m.id)&&b.z<m.center-2){b.z=m.center-2;impulse(b,0,0,1,0,0,.3)}
if(b.z<1){b.z=1;impulse(b,0,0,1,0,0,.3)}
let near=nearby[clamp(Math.round(b.z),0,END)];for(let g of near.g){let lift=gateLift(g,t),base=floor(g.z,g.x);if(b.y+R>base+lift&&b.y-R<base+lift+g.h)capsule(b,g.x-g.w-.1,g.z,g.x+g.w+.1,g.z,g.r,4,0,0,0,0,.22)}for(let d of near.b)capsule(b,d.ax,d.az,d.bx,d.bz,d.r,d.h);for(let p of near.p)if(Math.abs(b.z-p.z)<R+p.r+.3)capsule(b,p.x,p.z,p.x,p.z,p.r,p.h,0,0,0,0,p.type==='bumper'?.84:.54);for(let p of near.s){let x=p.amp*Math.sin(t*p.omega+p.phase),v=p.amp*p.omega*Math.cos(t*p.omega+p.phase);capsule(b,x,p.z,x,p.z,p.r,p.h,0,0,0,v,.48)}for(let r of near.r)if(Math.abs(b.z-r.z)<r.arm+1)for(let i=0;i<2;i++){let a=r.phase+t*r.omega+i*Math.PI/2,c=Math.cos(a)*r.arm,s=Math.sin(a)*r.arm;capsule(b,-c,r.z-s,c,r.z+s,r.r,.95,r.omega,0,r.z)}}
function rotate(b,dt){let ax=b.vz/R,az=-b.vx/R,w=Math.hypot(ax,az);if(w<1e-8)return;let h=w*dt*.5,si=Math.sin(h)/w,q=b.q,x=ax*si,z=az*si,c=Math.cos(h);b.q=[c*q[0]+x*q[3]-z*q[1],c*q[1]+z*q[0]-x*q[2],c*q[2]+z*q[3]+x*q[1],c*q[3]-x*q[0]-z*q[2]]}
function progress(b){if(b.finish!==null)return L;if(b.bowl)return b.bowl.entry+clamp((b.bowl.radius-Math.hypot(b.x-b.bowl.cx,b.z-b.bowl.center))/(b.bowl.radius-b.bowl.hole),0,1)*(b.bowl.center-b.bowl.entry);return b.z}
function step(s,dt=DT){if(s.complete)return;let t=s.time+dt;for(let b of s.balls){b.prevZ=b.z;if(b.finish!==null){b.vx*=Math.exp(-dt*1.7);b.vz*=Math.exp(-dt*1.7);b.z=Math.min(END-R,b.z+Math.max(0,b.vz)*dt);b.x=clamp(b.x+b.vx*dt,-half(b.z)+R,half(b.z)-R);b.y=floor(b.z,b.x)+R;rotate(b,dt);continue}
let bowl=b.bowl,m=metric(b.x,b.z),k=curvature(b.z),damp=Math.exp(-(bowl?.24:.28)*dt),vx=b.vx,vz=b.vz;b.vx=(vx-(bowl?0:k*vz*vz/m)*dt)*damp;b.vz=(vz+(bowl?0:k*vx*vz/m)*dt)*damp;b.vy-=G*dt;b.x+=b.vx*dt;b.z+=b.vz*dt/(bowl?1:m);b.y+=b.vy*dt;constraints(b,t);
if(b.bowl){b.bowlTime+=dt;let a=Math.atan2(b.z-b.bowl.center,b.x-b.bowl.cx),d=a-b.lastAngle;d=Math.atan2(Math.sin(d),Math.cos(d));b.bowlTurns+=Math.abs(d)/(2*Math.PI);b.lastAngle=a}else if(b.y>floor(b.z,b.x)+R+.3)b.airtime+=dt}
for(let iter=0;iter<3;iter++){for(let i=0;i<s.balls.length;i++){let a=s.balls[i];if(a.finish!==null)continue;for(let j=i+1;j<s.balls.length;j++){let b=s.balls[j];if(b.finish!==null||a.bowl!==b.bowl)continue;let m=a.bowl?1:metric((a.x+b.x)/2,(a.z+b.z)/2),dx=b.x-a.x,dy=b.y-a.y,dz=(b.z-a.z)*m,d=Math.hypot(dx,dy,dz);if(d>=2*R)continue;let nx=d>1e-8?dx/d:1,ny=d>1e-8?dy/d:0,nz=d>1e-8?dz/d:0,p=(2*R-d+.0001)*.5;a.x-=nx*p;a.y-=ny*p;a.z-=nz*p/m;b.x+=nx*p;b.y+=ny*p;b.z+=nz*p/m;let v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+(b.vz-a.vz)*nz;if(v<0){let k=-(1+.66)*v*.5;a.vx-=k*nx;a.vy-=k*ny;a.vz-=k*nz;b.vx+=k*nx;b.vy+=k*ny;b.vz+=k*nz;if(-v>.2){s.contacts++;a.collisions++;b.collisions++}}}}for(let b of s.balls)if(b.finish===null)constraints(b,t)}
let arrivals=[];for(let b of s.balls){if(b.finish!==null)continue;rotate(b,dt);if(b.z>=L&&!b.bowl){b.finish=s.time+clamp((L-b.prevZ)/(b.z-b.prevZ||1),0,1)*dt;arrivals.push(b)}}arrivals.sort((a,b)=>a.finish-b.finish||a.id-b.id);for(let b of arrivals){s.order.push(b.id);if(s.first===null)s.first=b.finish}s.time=t;if(s.order.length===s.n||s.time>=420){for(let b of s.balls)if(b.finish===null)b.dnf=true;s.complete=true}}
function ranked(s){return [...s.balls].sort((a,b)=>a.finish!==null&&b.finish!==null?a.finish-b.finish||a.id-b.id:a.finish!==null?-1:b.finish!==null?1:progress(b)-progress(a)||a.id-b.id)}
return{DT,R,L,END,colors,names,clamp,modules,mod,half,gap,bank,slope,curvature,angle,center,point,metric,floor,grad,laneCenter,bowls,bowlHeight,posts,rotors,dividers,baffles,sliders,gates,gateLift,create,step,ranked,progress,drops,trackSeed}
}
if(typeof module!=='undefined')module.exports=makePhysics;
