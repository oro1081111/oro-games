'use strict';
function makePhysics(trackSeed=2026,sectionCount=9,selected=null){
const DT=1/120,R=.43,G=9.81,colors=['#f04d50','#2c95f5','#f7bb39','#21bd91','#9564ef','#ff8942','#e861b2','#46d4e9','#e6e9ee','#344154','#9f253f','#28398e','#a4cb36','#d19b16','#c1a8f2','#f28476','#146955','#c82880','#8999a6','#8e5133'],names=['赤紅','湛藍','金黃','翠綠','紫羅蘭','橙橘','桃粉','青藍','珍珠白','曜石黑','酒紅','靛青','萊姆','琥珀','薰衣草','珊瑚','墨綠','玫瑰','銀灰','栗棕'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function random(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const rng=random(trackSeed),pick=(a,b)=>mix(a,b,rng());
sectionCount=clamp(Math.round(Number(sectionCount)||9),5,30);
const pool=['upturn','lightning','ziggate','splitRubber','splitMetal','funnel','funnelSingle','neck','pegs','rotor','sliders','stairs','jump','pinball','chicane','waves','halfpipe','elbow','offsetgate','slalom','rebound','hairpin','helix','minijumps','triple','holes','seesaw','conveyor','turntable','pendulum','liftfloor','spring'];
for(let i=pool.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
const chosen=Array.isArray(selected)?selected.filter(k=>pool.includes(k)).slice(0,30):null;const types=chosen?.length?chosen:pool.slice(0,sectionCount);if(chosen?.length)sectionCount=types.length;
if(sectionCount>pool.length){const extra=pool.slice();for(let i=extra.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[extra[i],extra[j]]=[extra[j],extra[i]]}if(extra[0]===types.at(-1)){[extra[0],extra[1]]=[extra[1],extra[0]]}types.push(...extra.slice(0,sectionCount-pool.length));}
const specs={start:[24,24,'起跑發射台','#ebf2ef'],pegs:[34,42,'交錯梅花釘板','#f2cc82'],hairpin:[49,55,'180° 峽谷髮夾彎','#7bc6e5'],split:[46,50,'雙層分岔橋','#8bcfbb'],stairs:[26,34,'瀑布階梯','#f3b987'],jump:[27,35,'飛躍斷崖','#f3a56b'],minijumps:[45,51,'交錯半幅小跳台','#ec68af'],triple:[88,96,'三路立體分流：高架蛇行／中央波浪／深谷急彎','#bc80ef'],holes:[70,78,'三落口階梯式下層競速','#6eb8d4'],seesaw:[48,54,'重力翻板蓄球區','#f2bb59'],conveyor:[39,45,'雙向平行輸送帶','#59d2ac'],turntable:[36,42,'雙旋轉地板','#a98ce7'],pendulum:[40,46,'交錯擺錘區','#ec8b73'],liftfloor:[40,46,'波動升降地板','#6ebfef'],spring:[40,46,'彈簧彈射區','#f0a3db'],funnel:[42,46,'雙切線入口淺漏斗','#a992dd'],funnelSingle:[35,39,'單入口偏心漏斗','#bc9acb'],rotor:[31,39,'雙旋轉閘門','#eeac9e'],slalom:[40,50,'蛇行障礙','#9ad5b0'],helix:[64,70,'360° 螺旋高塔','#79b9d7'],waves:[34,44,'波浪滑道','#c6de8d'],halfpipe:[28,34,'半管起伏滑道','#73bbda'],pinball:[30,37,'彈力撞球區','#f4be73'],chicane:[28,34,'交錯迷宮閘道','#cf9cdb'],sliders:[30,36,'往復移動障礙','#ed9c85'],sweep:[38,48,'高速大彎','#a6cbd5'],switchback:[54,66,'連續反向 S 彎','#c3d4a3'],neck:[27,34,'雙段窄口合流','#8cc9d2'],offsetgate:[32,39,'左右偏心窄門','#e5bc89'],ziggate:[39,43,'長斜板交錯迷宮','#b5a3db'],elbow:[36,44,'直角 L 型撞牆彎','#75c2c8'],rebound:[42,46,'撞擊折返彎','#e5a28b'],lightning:[50,54,'閃電 Z 字急轉道','#f2d17c'],upturn:[56,60,'U 型上翹回轉道','#7ebdcc'],finish:[17,20,'終點衝刺','#f4d49c']};
let modules=[],L=0;for(const key of ['start',...types,'finish']){let type=key==='splitRubber'||key==='splitMetal'?'split':key==='funnelSingle'?'funnel':key,a=specs[key==='funnelSingle'?'funnelSingle':type],len=Math.round(pick(a[0],a[1])),sign=rng()<.5?-1:1;let m={id:modules.length,type,start:L,end:L+len,len,name:a[2],color:a[3],sign,width:pick(3.6,5.1),grade:pick(.27,.39),drops:[]};if(type==='split'){m.variant=key==='splitRubber'?0:1;m.name=m.variant===0?'捷徑：粗糙內線／光滑外線':'高低岔路：金屬內線／木質外線';}if(type==='funnel'){m.single=key==='funnelSingle';m.radius=6.5;m.center=L+(m.single?17:25);m.entry=m.center-(m.single?1.5:1.15);m.cx=m.single?sign*4.55:0;m.inlet=m.single?-sign*.55:5.25;m.hole=1.22;m.depth=2.15;m.drop=5.3;m.drops.push([m.entry,m.drop])}if(type==='stairs')for(let i=0;i<6;i++)m.drops.push([L+5+i*3.3,.48]);if(type==='jump'){m.lip=L+len*.46;m.gapEnd=m.lip+4.5;m.drops.push([m.lip,2.8])}if(type==='minijumps'){m.lips=[.24,.49,.74].map(t=>L+len*t);m.ramps=m.lips.map((lip,i)=>({lip,start:lip-4.7,side:i%2===0?-1:1,height:1.45,blend:1.45}));}if(type==='triple'||type==='holes')m.branch=true;if(type==='seesaw'||type==='liftfloor'||type==='spring'||type==='conveyor'||type==='turntable'||type==='pendulum')m.mechanical=true;modules.push(m);L+=len}
const raceLimit=sectionCount<=9&&!chosen?.length?165:Math.max(165,Math.ceil((L*.37+20)/5)*5),END=L+10;modules.push({id:modules.length,type:'runout',start:L,end:END,len:10,name:'完賽緩衝區',color:'#a9c5c9',width:4.7,grade:.08,sign:1,drops:[]});
const at=Array.from({length:END*4+1},(_,i)=>modules.find(m=>i/4<m.end)||modules[modules.length-1]);
const mod=z=>at[clamp(Math.floor(z*4),0,at.length-1)];
function pulse(t,c,w){return 1-smooth(Math.abs(t-c)/w)}
function pwidth(m,t){if(m.type==='upturn')return 2.7+.25*Math.sin(Math.PI*t)**2;if(m.type==='lightning')return 2.0+.28*Math.sin(3*Math.PI*t)**2;if(m.type==='elbow'||m.type==='rebound')return 2.55+.85*Math.sin(Math.PI*t)**2;if(m.type==='neck')return 3.9-3.13*Math.max(pulse(t,.28,.24),pulse(t,.72,.24));if(m.type==='offsetgate')return 3.8-2.9*Math.max(pulse(t,.22,.21),pulse(t,.50,.20),pulse(t,.78,.21));if(m.type==='ziggate')return 3.6;if(m.branch)return 4.65;if(m.mechanical)return 4.3;if(m.type==='minijumps')return 3.7;if(m.type==='start')return 6.8;if(m.type==='finish'||m.type==='runout')return 4.7;if(m.type==='funnel'){let z=m.start+t*m.len;return z<m.entry?(m.single?mix(3,1,smooth((z-m.start)/(m.entry-m.start))):mix(4.0,6.02,smooth((z-m.start)/(m.entry-m.start)))):2.5};if(m.type==='sweep')return 3.2+.65*Math.sin(Math.PI*t);if(m.type==='switchback')return 3.1+.55*Math.sin(Math.PI*t);if(m.type==='halfpipe')return 3.0+1.0*Math.sin(Math.PI*t);if(m.type==='chicane')return 3.3+.9*Math.sin(Math.PI*t);if(m.type==='pinball')return 4.8;if(m.type==='sliders')return 4.0;if(m.type==='split')return 4.8+2.4*Math.sin(Math.PI*t)**2;if(m.type==='pegs'||m.type==='rotor')return 4.4+1.2*Math.cos(2*Math.PI*t);return m.type==='slalom'?2.9+2.1*Math.cos(t*2*Math.PI)**2:m.type==='waves'?2.6+2.3*Math.cos(t*3*Math.PI)**2:m.width+.55*Math.sin(t*2*Math.PI)**2}
function rawGrade(m,t){switch(m.type){case'start':return -.25;case'stairs':return -.16;case'jump':return t<.46?(-.82+1.68*smooth((t-.29)/.13)):-.43;case'minijumps':return -.76;case'triple':return -.95;case'holes':return -.92;case'seesaw':case'liftfloor':case'spring':return -.76;case'conveyor':return -.66;case'turntable':return -.73;case'pendulum':return -.68;case'funnel':return -.22;case'waves':return -.34-.30*Math.sin(t*6*Math.PI);case'halfpipe':return -.37-.21*Math.sin(t*4*Math.PI);case'chicane':return -.40;case'pinball':return -.37;case'sliders':return -.36;case'finish':return -.48;case'runout':return -.08;case'helix':return -.36;case'neck':return -.32;case'offsetgate':return -.35;case'ziggate':return -.30+.19*Math.cos(t*10*Math.PI);case'upturn':{let a=-.94+.89*smooth((t-.25)/.08);return a-.55*smooth((t-.49)/.10)}case'lightning':return -.43;case'elbow':return -.48;case'rebound':return -.53;case'sweep':return -.37-.08*Math.sin(2*Math.PI*t);case'switchback':return -.39-.08*Math.sin(4*Math.PI*t);default:return -m.grade-.075*Math.sin(2*Math.PI*t)}}
function grade(m,t){return rawGrade(m,t)*.65}
function kappa(m,t){
 const u=clamp(t,0,1),s=m.sign;let a=0;
 if(m.type==='lightning'){let total=0;for(const [c,w,d] of [[.20,.22,1.10],[.50,.28,-2.20],[.80,.22,1.10]]){let v=(u-c+w/2)/w;if(v>0&&v<1)total+=d/(m.len*w)*(1-Math.cos(2*Math.PI*v))}return s*total}
 if(m.type==='elbow'||m.type==='rebound'){let v=clamp((u-.24)/.52,0,1),turn=m.type==='elbow'?Math.PI/2:Math.PI;return s*turn/(m.len*.52)*(1-Math.cos(2*Math.PI*v))}
 if(m.type==='upturn'){let u2=clamp((u-.29)/.34,0,1);return s*Math.PI/(m.len*.34)*(1-Math.cos(2*Math.PI*u2))}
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
 else if(m.type==='split')a=Math.PI*(m.variant===0?.55:.40);
 return s*a/m.len*(1-Math.cos(2*Math.PI*u));
}
const samples=[],drops=[];let cx=0,cy=0,cz=0,ang=0;for(const m of modules)for(const d of m.drops)drops.push(d);
for(let i=0;i<=END*4;i++){let z=i/4,m=mod(z),t=clamp((z-m.start)/m.len,0,1);if(i){let mid=z-.125,mm=mod(mid),u=(mid-mm.start)/mm.len,kk=kappa(mm,u),a=ang+.125*kk;cx+=.25*Math.sin(a);cz+=.25*Math.cos(a);cy+=.25*grade(mm,u);ang+=.25*kk}
let prev=modules[Math.max(0,m.id-1)],next=modules[Math.min(modules.length-1,m.id+1)],w=pwidth(m,t);if(t<.16)w=mix((pwidth(prev,1)+pwidth(m,0))/2,w,smooth(t/.16));if(t>.84)w=mix(w,(pwidth(m,1)+pwidth(next,0))/2,smooth((t-.84)/.16));if(m.type==='start'){let target=(pwidth(m,1)+pwidth(next,0))/2;w=mix(6.8,target,smooth((t-.50)/.50));}
let k=kappa(m,t);w=Math.min(w,.67/Math.max(.001,Math.abs(k)));let bank=clamp(-k*(m.type==='upturn'?0:m.type==='elbow'||m.type==='rebound'||m.type==='lightning'||m.type==='split'?0:2.4),-.16,.16),trough=m.type==='upturn'?0:m.type==='waves'?.78:m.type==='halfpipe'?1.15:0;
trough*=.35+.65*Math.sin(Math.PI*t)**2;
let gap=m.type==='split'?2.7*Math.sin(Math.PI*clamp((t-.12)/.76,0,1))**2:0;
samples.push([cx,cy,cz,ang,k,bank,grade(m,t),w,trough,gap])}
function sample(z,j){let u=clamp(z*4,0,samples.length-1),i=Math.min(samples.length-2,Math.floor(u)),f=u-i;return mix(samples[i][j],samples[i+1][j],f)}
const angle=z=>sample(z,3),curvature=z=>sample(z,4),bank=z=>sample(z,5),slope=z=>sample(z,6),half=z=>{let m=mod(z);return m.type==='funnel'&&!m.single&&z>=m.entry-.3&&z<m.entry?6.02:sample(z,7)},gap=z=>{let m=mod(z);if(m.type==='funnel')return !m.single&&z<m.entry?4.42*smooth((z-m.start-3)/(m.entry-m.start-3)):0;return sample(z,9)};
function sideHalf(z,side){let m=mod(z);if(m.branch&&branchActive(m,z)){let r=branchLane(m,z,side<0?0:2);return side*(r.c+side*r.w)}if(m.type==='upturn'){let t=clamp((z-m.start)/m.len,0,1),f=smooth((t-.16)/.20)*(1-smooth((t-.68)/.20));return half(z)+(side===-m.sign?4.8*f:0)}if(m.type!=='split')return half(z);let t=clamp((z-m.start)/m.len,0,1);return half(z)+(-side*m.sign)*1.05*Math.sin(Math.PI*t)**2}
const materials={metal:{name:'拋光金屬',drag:.155,color:'#a9cbdc',gloss:.62},wood:{name:'木質',drag:.235,color:'#c6a077',gloss:.16},rubber:{name:'粗糙橡膠',drag:.33,color:'#bf8b69',gloss:.07},resin:{name:'光滑樹脂',drag:.19,color:'#83c9bd',gloss:.38}};
function material(z,x){let m=mod(z);if(m.branch&&branchActive(m,z)){let i=branchIndex(m,z,x);return i===0?materials.metal:i===1?materials.rubber:materials.resin}if(m.type==='split'&&gap(z)>.08)return materials[m.variant===0?(x*m.sign>0?'rubber':'resin'):(x*m.sign>0?'metal':'wood')];if(m.type==='funnel'&&z<m.entry&&gap(z)>.08)return materials[x<0?'metal':'wood'];return null}
function dropAt(z){let h=0;for(const d of drops)if(z>=d[0])h+=d[1];return h}
function laneCenter(z){let m=mod(z);if(m.type==='offsetgate'){let t=clamp((z-m.start)/m.len,0,1);return m.sign*1.65*(pulse(t,.22,.22)-pulse(t,.50,.24)+pulse(t,.78,.22))}if(m.type==='funnel'&&m.single){if(z<m.entry)return m.inlet*smooth((z-m.start)/(m.entry-m.start));if(z<=m.center+2)return m.cx;return m.cx*(1-smooth((z-m.center-2)/(m.end-m.center-2)))}return 0}
function continuous(z,x){let w=half(z),g=gap(z),m=mod(z),t=clamp((z-m.start)/m.len,0,1);let rel=g>.01?Math.max(0,Math.abs(x)-g)/(w-g):(x-laneCenter(z))/w;return sample(z,1)+bank(z)*x+sample(z,8)*rel*rel+(m.type==='upturn'?(Math.max(0,-m.sign*x)/Math.max(1,sideHalf(z,-m.sign)))**2.6*9.2*smooth((t-.19)/.13)*(1-smooth((t-.66)/.18)):0)+(m.type==='split'?Math.tanh(x*1.5)*m.sign*(m.variant===0?.65*Math.sin(Math.PI*t)**2:.85*Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t)**2):0)}
function miniRamp(z,x){
 let m=mod(z);if(m.type!=='minijumps')return null;
 let ramp=m.ramps.find(r=>z>=r.start&&z<r.lip);if(!ramp)return null;
 let u=clamp((z-ramp.start)/(ramp.lip-ramp.start),0,1),v=clamp(ramp.side*x/ramp.blend,0,1),w=smooth(v);
 return {h:ramp.height*u*u*u*w,dx:ramp.height*u*u*u*6*v*(1-v)*ramp.side/ramp.blend,dz:3*ramp.height*u*u*w/(ramp.lip-ramp.start)};
}
let mechanicTime=0;
function branchActive(m,z){let u=(z-m.start)/m.len;return !!m.branch&&u>=.12&&u<=.88}
function branchLane(m,z,i){
 let u=clamp((z-m.start)/m.len,0,1),v=clamp((u-.12)/.76,0,1),f=Math.sin(Math.PI*v)**2,base=half(z)*2/3;
 let middle=m.type==='triple'?f*3.6*Math.sin(4*Math.PI*v):f*1.6*Math.sin(2*Math.PI*v);let c=middle+(i===0?-base-f*(m.type==='triple'?12+3.2*Math.sin(5*Math.PI*v):7):i===2?base+f*(m.type==='triple'?13+4*Math.sin(3*Math.PI*v):8):0);
 return {c,w:half(z)/3+.12*f, i};
}
function branchIndex(m,z,x){let best=0,d=Infinity;for(let i=0;i<3;i++){let l=branchLane(m,z,i),a=Math.abs(x-l.c);if(a<d){d=a;best=i}}return best}
function branchHeight(m,z,i){
 let u=clamp((z-m.start)/m.len,0,1),v=clamp((u-.12)/.76,0,1),f=Math.sin(Math.PI*v)**2;
 if(m.type==='triple')return i===0?f*(5.8+2.0*Math.sin(2*Math.PI*v)):i===2?f*(-6.0+2.4*Math.sin(4*Math.PI*v)):f*1.65*Math.sin(6*Math.PI*v);
 let lip=[.24,.35,.47][i],depth=[3.0,4.3,5.5][i];return u<lip?0:-depth*(1-smooth((u-.56)/.32));
}
function mechCells(m){return m.type==='seesaw'?Array.from({length:2},(_,i)=>({z:m.start+m.len*(.28+i*.45),len:16,side:0,i,phase:'load',since:null,load:0,openAt:0,tilt:.30,gate:0,cycles:0})):m.type==='liftfloor'||m.type==='spring'?Array.from({length:4},(_,i)=>({z:m.start+m.len*(.18+i*.215),len:7,side:0,i})):[]}
function mechHeight(m,z,x,t=mechanicTime){
 if(!m.mechanical)return 0;
 for(let p of m.cells||[]){let u=(z-p.z)/(p.len*.5);if(Math.abs(u)>=1)continue;
 let env=(1-u*u)**2;
 if(m.type==='seesaw'){return env*u*p.len*.5*p.tilt;}
 if(m.type==='liftfloor')return env*(.78+.73*Math.sin(t*2.6+p.i*1.8+x*.52));
 if(m.type==='spring')return env*(.25-(m.compress?.[p.i]||0));
 }
 return 0;
}
for(let m of modules){if(m.mechanical){m.cells=mechCells(m);m.tilts=m.cells.map(()=>0);m.compress=m.cells.map(()=>0);}}
function specialHeight(z,x,t=mechanicTime){let m=mod(z);return (m.branch&&branchActive(m,z)?branchHeight(m,z,branchIndex(m,z,x)):0)+mechHeight(m,z,x,t)}
function floor(z,x=0,t=mechanicTime){return continuous(z,x)-dropAt(z)+(miniRamp(z,x)?.h||0)+specialHeight(z,x,t)}
function grad(z,x){let ramp=miniRamp(z,x),m=mod(z),dx=0,dz=0;
 if(m.branch&&branchActive(m,z)){let i=branchIndex(m,z,x);if(m.type!=='holes'||Math.abs((z-m.start)/m.len-[.24,.35,.47][i])>.002)dz=(branchHeight(m,z+.04,i)-branchHeight(m,z-.04,i))/.08;}
 if(m.mechanical){dx=(mechHeight(m,z,x+.04)-mechHeight(m,z,x-.04))/.08;dz=(mechHeight(m,z+.04,x)-mechHeight(m,z-.04,x))/.08;}
 return [(continuous(z,x+.04)-continuous(z,x-.04))/.08+(ramp?.dx||0)+dx,((continuous(z+.04,x)-continuous(z-.04,x))/.08+(ramp?.dz||0)+dz)/metric(x,z)]}
function mechanics(s,t,dt){mechanicTime=t;
 for(let m of modules){if(m.type!=='seesaw'&&m.type!=='spring')continue;
 for(let p of m.cells){let load=0;for(let b of s.balls){if(b.finish!==null||Math.abs(b.z-p.z)>p.len*.5||b.bowl||b.y-floor(b.z,b.x)>R+.25)continue;
 if(m.type==='seesaw')load+=b.mass*(b.z-p.z)/(p.len*.5);else load+=b.mass;}
 if(m.type==='seesaw'){let gateZ=p.z+1.1,waiting=s.balls.filter(b=>b.finish===null&&!b.bowl&&b.z>p.z-7.5&&b.z<gateZ+.1);p.load=waiting.reduce((a,b)=>a+b.mass,0);if(p.phase==='load'){if(waiting.some(b=>b.z>=gateZ-R-.25)&&p.since===null)p.since=t;if(p.since!==null&&((p.load>=3.0&&t-p.since>=1.25)||t-p.since>=3.2)){p.phase='release';p.openAt=t;p.cycles++;s.seesawEvents.push({id:m.id,cell:p.i,time:t,load:p.load,balls:waiting.map(b=>b.id),wait:t-p.since});}}else if(t-p.openAt>3.5&&!s.balls.some(b=>b.finish===null&&b.z>p.z-8.5&&b.z<p.z+7.5)){p.phase='load';p.since=null;}let target=p.phase==='load'?.30:-.47;p.tilt+=(target-p.tilt)*(1-Math.exp(-dt*5));p.gate+=( (p.phase==='release'?1:0)-p.gate)*(1-Math.exp(-dt*8));m.tilts[p.i]=p.tilt;}
 else m.compress[p.i]+=(clamp(load*.12,0,.52)-m.compress[p.i])*(1-Math.exp(-dt*8));
 }}
}
function recordEffect(b,m,key,amount=0){let k=m.id+':'+key;if(!b.effects[k])b.effects[k]={hits:0,amount:0};b.effects[k].hits++;b.effects[k].amount+=Math.abs(amount)}
function conveyorDirection(x){return x>=0?1:-1;}
function surfaceMotion(b,m,t,dt){
 let u=(b.z-m.start)/m.len;
 if(m.branch&&u>.025&&u<.12){
  // Moving entrance distributor: a visible oscillating switch guides arrivals across all three entrances.
  if(!b.routePlan.has(m.id)){let i=[0,2,1][m.routeCursor++%3];b.routePlan.set(m.id,i)}let i=b.routePlan.get(m.id),target=branchLane(m,m.start+m.len*.12,i).c;
  let force=clamp((target-b.x)*9-b.vx*4.5,-16,16);
  b.vx+=force*dt;recordEffect(b,m,'guide',force*dt);
 }
 if(m.type==='conveyor'&&u>.10&&u<.90){let dir=conveyorDirection(b.x),target=dir>0?10:-3,force=dir>0?clamp((target-b.vz)*2.8,-2.8,7):clamp((target-b.vz)*.62,-2.8,0);b.vz+=force*dt;recordEffect(b,m,'belt',force*dt);}
 if(m.type==='turntable'){for(let i=0;i<2;i++){let z=m.start+m.len*(.28+i*.44),x=b.x,d=b.z-z,r=Math.hypot(x,d);if(r<5.5){let w=(i===0?1:-1)*1.7,k=(1-smooth((r-4.1)/1.4))*3.4,fx=(-w*d-b.vx)*k,fz=(w*x-b.vz)*k; b.vx+=clamp(fx,-10,10)*dt;b.vz+=clamp(fz,-8,8)*dt;recordEffect(b,m,'disk',Math.hypot(fx,fz)*dt);}}}
 if(m.type==='spring'){for(let p of m.cells){if(Math.abs(b.z-p.z)<p.len*.37){let key=m.id+':'+p.i;if(!b.springHits.has(key)){b.springHits.add(key);let v=Math.min(4.8,3.1+.65*Math.sqrt(b.mass));b.vy=Math.max(b.vy,v);recordEffect(b,m,'spring',v);}}}}
 if(m.type==='seesaw'||m.type==='liftfloor'){for(let p of m.cells){if(Math.abs(b.z-p.z)<p.len*.5){recordEffect(b,m,m.type,Math.abs(mechHeight(m,b.z,b.x))*dt);}}}
}
function center(z){let x=laneCenter(z);return point(x,floor(z,x),z)}
function point(x,y,z){let a=angle(z);return [sample(z,0)+Math.cos(a)*x,y,sample(z,2)-Math.sin(a)*x]}
function metric(x,z){return Math.max(.40,1-curvature(z)*x)}
const bowls=modules.filter(m=>m.type==='funnel');for(const m of bowls){let u=clamp((Math.hypot(m.inlet-m.cx,m.entry-m.center)-m.hole)/(m.radius-m.hole),0,1);m.rim=floor(m.entry-.05,m.inlet)+m.depth*(1-.45*u-.55*u*u)};
function bowlHeight(m,x,z){let r=Math.hypot(x-m.cx,z-m.center),u=clamp((r-m.hole)/(m.radius-m.hole),0,1);return m.rim-m.depth+m.depth*(.45*u+.55*u*u)}
const posts=[],rotors=[],dividers=[],baffles=[],sliders=[],gates=[],shapes=[];
function shape(m,z,x,kind,size){let v=kind==='triangle'?[[0,-size],[size*.9,size*.72],[-size*.9,size*.72]]:kind==='diamond'?[[0,-size],[size*.74,0],[0,size],[-size*.74,0]]:kind==='arc'?Array.from({length:9},(_,i)=>{let a=Math.PI*(.12+.76*i/8);return [size*Math.cos(a),-size*Math.sin(a)]}):[[-size,-.22],[.22,-.22],[.22,size]];shapes.push({z,x,kind,h:kind==='arc'?1.12:1.0,r:.16,closed:kind==='triangle'||kind==='diamond',v:v.map(p=>[p[0]+x,p[1]+z])})}
function gateLift(g,t){let u=((t+g.phase)%g.period)/g.period;return 2.1*smooth((u-.62)/.10)*(1-smooth((u-.90)/.10))}
function addPost(x,z,r=.35,h=1.25,type='peg'){posts.push({x,z,r,h,type})}
for(const m of modules){if(m.type==='start'){const spacing=1.85,phase=m.sign*.08;for(let j=0;j<5;j++){let z=m.start+6.5+j*2.65,w=half(z),offset=(j%2)*spacing*.5+phase;for(let i=-6;i<=6;i++){let x=i*spacing+offset;if(Math.abs(x)>w-2.15)continue;addPost(x,z,.27,1.28,'peg')}for(let side of [-1,1]){let zz=z+((j%2===0)===(side===1)?.42:-.42);addPost(side*(half(zz)+.08),zz,.72,1.28,'peg')}}}
if(m.type==='pegs'){const rows=7,spacing=1.8,phase=m.sign*.12;for(let j=0;j<rows;j++){let z=m.start+5+j*(m.len-10)/(rows-1),w=half(z),offset=(j%2)*spacing*.5+phase;for(let i=-5;i<=5;i++){let x=i*spacing+offset;if(Math.abs(x)>w-1.40)continue;let jitter=.075*Math.sin((m.id+1)*2.31+j*4.7+i*7.3);addPost(x+jitter,z+.10*Math.cos(i*2.7+j*3.1),.31,1.24,'peg')}}}
if(m.type==='rotor')for(let j=0;j<2;j++){let z=m.start+m.len*(.3+j*.42);rotors.push({x:0,z,arm:half(z)-1.6,r:.2,omega:m.sign*(j? -1.65:1.35),phase:pick(0,6.28)})}
if(m.type==='split')for(let j=0;j<(m.variant===0?3:1);j++){let z=m.start+m.len*(.29+.19*j),side=m.sign,w=sideHalf(z,side),g=gap(z);let x=side*(g+(w-g)*.50);addPost(x,z,.25,1.15,'gate')}
if(m.type==='slalom')for(let j=0;j<4;j++){let z=m.start+6+j*(m.len-12)/3;addPost((j%2?1:-1)*half(z)*.40,z,.65,1.15,'gate')}if(m.type==='pinball'){for(let j=0;j<5;j++){let z=m.start+5+j*(m.len-10)/4;addPost((j%2?1:-1)*.85,z,.82,1.15,'bumper');if(j%2===0)addPost(0,z+2,.45,.9,'bumper')}}if(m.type==='sliders')for(let j=0;j<3;j++){let z=m.start+7+j*(m.len-14)/2;sliders.push({z,amp:half(z)-1.65,r:.68,h:1.2,omega:.85+j*.17,phase:pick(0,6.28)})}if(m.type==='chicane'||m.type==='ziggate'){let rows=m.type==='ziggate'?6:4;for(let j=0;j<rows;j++){let z=m.start+4+j*(m.len-12)/(rows-1),k=(j%2?1:-1)*m.sign; baffles.push({ax:k*(half(z)+.1),az:z,bx:-k*(m.type==='ziggate'?.28:.12),bz:z+(m.type==='ziggate'?1.95:4.2),r:.22,h:1.15,e:m.type==='ziggate'?.83:.54,type:'chicane'})}}}
for(const m of modules){if(m.type==='lightning'||m.type==='sweep'){for(let j=0;j<3;j++){let z=m.start+m.len*(.22+j*.27);shape(m,z,(j%2?1:-1)*half(z)*.34,['triangle','diamond','arc'][j],m.type==='lightning'?.40:.62)}}if(m.type==='rebound'){let z=m.start+m.len*.18;shape(m,z,-m.sign*.65,'arc',.42)}if(m.type==='waves'||m.type==='stairs'){for(let j=0;j<2;j++){let z=m.start+m.len*(m.type==='waves'?.09+j*.34:.25+j*.46);shape(m,z,(j%2?1:-1)*half(z)*.18,'diamond',m.type==='waves'?.42:.63)}}}
for(const m of modules){if(!['hairpin','helix'].includes(m.type))continue;for(let z=m.start+8,j=0;z<m.end-6;z+=12,j++){let k=-m.sign,az=z,bz=z+2.8,ax=k*(half(az)+.05),bx=k*Math.max(.65,half(bz)-2.0);baffles.push({ax,az,bx,bz,r:.19,h:1.05});}}
for(const m of modules){if(m.type==='ziggate'){let z=m.end-5.5,k=m.sign; baffles.push({ax:-k*(half(z)+.05),az:z,bx:-k*(half(z+1.7)-1.3),bz:z+1.7,r:.20,h:1.0,e:.72,type:'short'})}}
for(const m of modules){if(m.type==='neck'||m.type==='offsetgate'){let z=m.start+m.len*(m.type==='neck'?.72:.50),x=laneCenter(z),w=half(z);gates.push({z,x,w,r:.18,h:1.1,period:6.5,phase:pick(0,6.5)})}}
for(let m of modules.filter(m=>m.type==='pendulum'))for(let i=0;i<4;i++){let z=m.start+m.len*(.18+i*.215);sliders.push({z,amp:.82,arm:4.0,pivot:4.65,omega:1.70+i*.24,phase:i*Math.PI*.82,r:1.18,h:2.36,kind:'pendulum'});}
for(let m of modules.filter(m=>m.type==='pendulum'))for(let i=0;i<3;i++){let z=m.start+m.len*(.28+i*.215),k=i%2?-1:1;baffles.push({ax:k*(half(z)+.05),az:z,bx:-k*.35,bz:z+2.1,r:.18,h:1.15,e:.55,type:'chicane'})}
const nearby=Array.from({length:END+3},(_,i)=>({p:posts.filter(p=>Math.abs(i-p.z)<4),r:rotors.filter(r=>Math.abs(i-r.z)<r.arm+4),b:baffles.filter(b=>i>b.az-4&&i<b.bz+4),s:sliders.filter(p=>Math.abs(i-p.z)<4),g:gates.filter(g=>Math.abs(i-g.z)<4),sh:shapes.filter(p=>Math.abs(i-p.z)<4)}));
const CATCHUP_MAX=.30,CATCHUP_GAP=20,CATCHUP_DEADZONE=4,MASS_BONUS=.15,MASS_MAX=2,MASS_GAP=8,MASS_FRACTION=.25;
const catchupBoundaries=modules.filter(m=>!['start','finish','runout'].includes(m.type)).map(m=>m.start);
const massCheckpoints=modules.filter(m=>!['start','finish','runout'].includes(m.type));
function applyMassBonus(s,t){
 if(!s.catchupEnabled||s.massNext>=massCheckpoints.length)return;
 const rank=ranked(s),lead=progress(rank[0]);
 while(s.massNext<massCheckpoints.length&&lead>=massCheckpoints[s.massNext].end){
  const m=massCheckpoints[s.massNext++];
  const recipients=rank.filter(b=>b.finish===null).slice(-Math.max(1,Math.ceil(s.n*MASS_FRACTION))).filter(b=>lead-progress(b)>=MASS_GAP&&b.mass<MASS_MAX-1e-6);
  for(const b of recipients){b.mass=Math.min(MASS_MAX,b.mass+MASS_BONUS);b.massBoosts++}
  s.massEvents.push({time:t,section:s.massNext,module:m.id,recipients:recipients.map(b=>({id:b.id,mass:b.mass}))});
 }
}
function applyCatchup(s,dt){
 if(!s.catchupEnabled)return;
 const rank=ranked(s),lead=progress(rank[0]);
 while(s.catchupNext<catchupBoundaries.length&&lead>=catchupBoundaries[s.catchupNext]){
  s.catchupNext++;
  s.catchupEligible=new Set(rank.slice(1).filter(b=>b.finish===null).map(b=>b.id));
 }
 const phase=clamp((lead-modules[0].end)/(L-modules[0].end),0,1),fade=1-smooth((phase-.75)/.25),alpha=1-Math.exp(-dt/0.8);
 for(let i=0;i<rank.length;i++){
  const b=rank[i],eligible=i>0&&b.finish===null;
  const target=eligible?s.catchupMax*clamp((lead-progress(b)-CATCHUP_DEADZONE)/CATCHUP_GAP,0,1)*fade:0;
  b.catchupTarget=target;b.catchup=!eligible||fade<=0?0:b.catchup+(target-b.catchup)*alpha;
  b.catchupPeak=Math.max(b.catchupPeak,b.catchup);
 }
}
function create(n,seed,catchupEnabled=true,catchupMax=CATCHUP_MAX){mechanicTime=0;for(let m of modules){m.routeCursor=0;if(m.tilts)m.tilts.fill(0);if(m.type==='seesaw')for(let p of m.cells){p.phase='load';p.since=null;p.load=0;p.openAt=0;p.tilt=.30;p.gate=0;p.cycles=0;}if(m.compress)m.compress.fill(0)}n=clamp(Math.round(Number(n)||6),2,20);let rr=random(seed),ids=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=Math.floor(rr()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}return{n,seed,time:0,order:[],complete:false,contacts:0,first:null,catchupEnabled,catchupMax:clamp(catchupMax,0,.5),catchupNext:0,catchupEligible:new Set(),massNext:0,massEvents:[],seesawEvents:[],balls:ids.map((id,i)=>{let front=n<=10?n:Math.ceil(n/2),row=i<front?0:1,count=row?n-front:front,slot=row?i-front:i,x=(slot-(count-1)/2)*1.15,z=row?1.55:3;return{id,mass:1,massBoosts:0,branchLock:null,routePlan:new Map(),branches:[],springHits:new Set(),effects:{},catchup:0,catchupTarget:0,catchupPeak:0,startHits:0,jumpRise:0,jumpAir:0,x,y:floor(z,x)+R,z,vx:(rr()-.5)*.18,vy:0,vz:0,q:[0,0,0,1],finish:null,dnf:false,prevZ:z,collisions:0,obstacleHits:0,bowl:null,drained:new Set(),fork:null,forks:[],airtime:0,bowlTime:0,bowlTurns:0,lastAngle:0,uphillRise:0,uphillWallHits:0,uphillTime:0,uphillBack:0,mazeReverse:0,mazeBack:0}})}}
function impulse(b,nx,ny,nz,rvx=0,rvz=0,e=.42){let v=(b.vx-rvx)*nx+b.vy*ny+(b.vz-rvz)*nz;if(v<0){let j=-(1+e)*v;b.vx+=j*nx;b.vy+=j*ny;b.vz+=j*nz;return -v}return 0}
function pendulumPose(p,t){let a=p.amp*Math.sin(t*p.omega+p.phase),da=p.amp*p.omega*Math.cos(t*p.omega+p.phase),pivot=floor(p.z,0)+p.pivot;return {a,x:p.arm*Math.sin(a),y:pivot-p.arm*Math.cos(a),z:p.z,pivot,vx:p.arm*Math.cos(a)*da,vy:p.arm*Math.sin(a)*da};}
function hammerCollision(b,p,t){let q=pendulumPose(p,t),met=metric(b.x,b.z),dx=b.x-q.x,dy=b.y-q.y,dz=(b.z-p.z)*met,d=Math.hypot(dx,dy,dz),want=R+p.r;if(d>=want)return false;let nx=d>1e-8?dx/d:1,ny=d>1e-8?dy/d:0,nz=d>1e-8?dz/d:0;b.x+=nx*(want-d+.0001);b.y+=ny*(want-d+.0001);b.z+=nz*(want-d+.0001)/met;let vn=(b.vx-q.vx)*nx+(b.vy-q.vy)*ny+b.vz*nz;if(vn<0){let j=-1.64*vn;b.vx+=j*nx;b.vy+=j*ny;b.vz+=j*nz;if(-vn>.2){b.collisions++;b.obstacleHits++;return true}}return false}
function capsule(b,ax,az,bx,bz,rad,h,omega=0,cx=0,cz=0,extraV=0,restitution=.54){if(b.y-R>floor(b.z,b.x)+h)return;let met=metric(b.x,b.z),dx=bx-ax,dz=(bz-az)*met,t=clamp(((b.x-ax)*dx+(b.z-az)*met*dz)/(dx*dx+dz*dz||1),0,1),px=ax+t*dx,pz=az+t*(bz-az),x=b.x-px,z=(b.z-pz)*met,d=Math.hypot(x,z),want=R+rad;if(d>=want)return;let nx=d>1e-8?x/d:1,nz=d>1e-8?z/d:0;b.x+=nx*(want-d+.0001);b.z+=nz*(want-d+.0001)/metric(b.x,b.z);if(impulse(b,nx,0,nz,extraV-omega*(pz-cz),omega*(px-cx),restitution)>.2){b.collisions++;b.obstacleHits++;if(mod(b.z).type==='start')b.startHits++;return true}return false}
function wall(b,side,bound,derivative,outer){let v=side*b.x-bound+R;if(!outer)v=bound+R-side*b.x;if(v<=0)return;let nx=outer?-side:side,nz=outer?derivative:-derivative,d=Math.hypot(nx,nz);b.x+=nx*v/(d*d);b.z+=nz*v/(d*d)/metric(b.x,b.z);let hit=impulse(b,nx/d,0,nz/d,0,0,.35);if(outer&&mod(b.z).type==='upturn'&&side===-mod(b.z).sign&&hit>.2)b.uphillWallHits++}
function constraints(b,t){if(b.bowl){let m=b.bowl,dx=b.x-m.cx,dz=b.z-m.center,rad=Math.hypot(dx,dz)||.0001,nx=dx/rad,nz=dz/rad;
if(rad>m.radius-R){let p=rad-(m.radius-R);b.x-=nx*p;b.z-=nz*p;impulse(b,-nx,0,-nz,0,0,.36);rad=m.radius-R}
if(rad>m.hole-.20){let h=bowlHeight(m,b.x,b.z),u=clamp((rad-m.hole)/(m.radius-m.hole),0,1),g=m.depth*(.45+1.1*u)/(m.radius-m.hole),norm=Math.hypot(1,g),signed=(b.y-h)/norm;if(signed<R){let p=R-signed;b.y+=p/norm;b.x-=p*g*nx/norm;b.z-=p*g*nz/norm;impulse(b,-g*nx/norm,1/norm,-g*nz/norm,0,0,.08)}}else if(b.y<m.rim-m.depth+.22){b.drained.add(m.id);b.bowl=null;b.fork=null}return}
let m=mod(b.z);if(m.type==='funnel'&&!b.drained.has(m.id)&&b.z>=m.entry){b.bowl=m;b.lastAngle=Math.atan2(b.z-m.center,b.x-m.cx);b.entries=(b.entries||[]);b.entries.push({id:m.id,vx:b.vx,vz:b.vz,x:b.x,z:b.z,side:b.x>=0?1:-1}); // unchanged velocity at transition
constraints(b,t);return}
if(m.branch&&branchActive(m,b.z)){if(b.branchLock?.id!==m.id){let i=b.routePlan.get(m.id)??branchIndex(m,b.z,b.x);b.branchLock={id:m.id,i};b.branches.push({id:m.id,i});recordEffect(b,m,'branch'+i);}let i=b.branchLock.i,l=branchLane(m,b.z,i),lo=l.c-l.w,hi=l.c+l.w;for(let side of [-1,1]){let n=branchLane(m,b.z+.05,i),p=branchLane(m,b.z-.05,i),ds=side*((n.c+side*n.w)-(p.c+side*p.w))/.1;wall(b,side,side*(side<0?lo:hi),ds,true);}}else b.branchLock=null;
let g=grad(b.z,b.x),norm=Math.hypot(1,g[0],g[1]),signed=(b.y-floor(b.z,b.x))/norm;if(signed<R){let p=R-signed;b.y+=p/norm;b.x-=p*g[0]/norm;b.z-=p*g[1]/norm/metric(b.x,b.z);impulse(b,-g[0]/norm,1/norm,-g[1]/norm,0,0,.19)}
let w=half(b.z),c=laneCenter(b.z),dw=(half(b.z+.05)-half(b.z-.05))/.1/metric(b.x,b.z),dc=(laneCenter(b.z+.05)-laneCenter(b.z-.05))/.1/metric(b.x,b.z);if(!b.branchLock)for(let side of [-1,1]){let ws=sideHalf(b.z,side),ds=(sideHalf(b.z+.05,side)-sideHalf(b.z-.05,side))/.1/metric(b.x,b.z);wall(b,side,ws+side*c,ds+side*dc,true)}
if(m.type==='seesaw')for(let p of m.cells){let gz=p.z+1.1;if(p.gate<.82&&b.prevZ<=gz+R&&b.z>gz-R&&b.z<gz+R+1){b.z=gz-R-.002;if(b.vz>0)b.vz*= -.12;recordEffect(b,m,'hold',1);}}let ga=gap(b.z);if((m.type==='split'||m.type==='funnel'&&b.z<m.entry)&&ga>.08){if(!b.fork||b.fork.id!==m.id){let side=b.x>=0?1:-1;b.fork={id:m.id,side};b.forks.push({id:m.id,side})}let dg=(gap(b.z+.05)-gap(b.z-.05))/.1/metric(b.x,b.z);wall(b,b.fork.side,ga,dg,false)}else b.fork=null;
if(m.type==='funnel'&&b.drained.has(m.id)&&b.z<(m.single?m.center-2:m.entry)){b.z=m.single?m.center-2:m.entry;impulse(b,0,0,1,0,0,.3)}
if(b.z<1){b.z=1;impulse(b,0,0,1,0,0,.3)}
let near=nearby[clamp(Math.round(b.z),0,END)];for(let g of near.g){let lift=gateLift(g,t),base=floor(g.z,g.x);if(b.y+R>base+lift&&b.y-R<base+lift+g.h)capsule(b,g.x-g.w-.1,g.z,g.x+g.w+.1,g.z,g.r,4,0,0,0,0,.22)}for(let d of near.b)if(capsule(b,d.ax,d.az,d.bx,d.bz,d.r,d.h,0,0,0,0,d.e||.54))d.hits=(d.hits||0)+1;for(let p of near.sh){for(let j=0;j<p.v.length-(p.closed?0:1);j++){let a=p.v[j],c=p.v[(j+1)%p.v.length];if(capsule(b,a[0],a[1],c[0],c[1],p.r,p.h,0,0,0,0,.66))p.hits=(p.hits||0)+1}}for(let p of near.p)if(Math.abs(b.z-p.z)<R+p.r+.3&&capsule(b,p.x,p.z,p.x,p.z,p.r,p.h,0,0,0,0,p.type==='bumper'?.84:.54))p.hits=(p.hits||0)+1;for(let p of near.s){if(p.kind==='pendulum'){if(hammerCollision(b,p,t))recordEffect(b,mod(p.z),'hammer',1);continue}let x=p.amp*Math.sin(t*p.omega+p.phase),v=p.amp*p.omega*Math.cos(t*p.omega+p.phase);capsule(b,x,p.z,x,p.z,p.r,p.h,0,0,0,v,.48)}for(let r of near.r)if(Math.abs(b.z-r.z)<r.arm+1)for(let i=0;i<2;i++){let a=r.phase+t*r.omega+i*Math.PI/2,c=Math.cos(a)*r.arm,s=Math.sin(a)*r.arm;capsule(b,-c,r.z-s,c,r.z+s,r.r,.95,r.omega,0,r.z)}}
function rotate(b,dt){let ax=b.vz/R,az=-b.vx/R,w=Math.hypot(ax,az);if(w<1e-8)return;let h=w*dt*.5,si=Math.sin(h)/w,q=b.q,x=ax*si,z=az*si,c=Math.cos(h);b.q=[c*q[0]+x*q[3]-z*q[1],c*q[1]+z*q[0]-x*q[2],c*q[2]+z*q[3]+x*q[1],c*q[3]-x*q[0]-z*q[2]]}
function progress(b){if(b.finish!==null)return L;if(b.bowl)return b.bowl.entry+clamp((b.bowl.radius-Math.hypot(b.x-b.bowl.cx,b.z-b.bowl.center))/(b.bowl.radius-b.bowl.hole),0,1)*(b.bowl.center-b.bowl.entry);return b.z}
function step(s,dt=DT){if(s.complete)return;applyCatchup(s,dt);let t=s.time+dt;mechanics(s,t,dt);for(let b of s.balls){b.prevZ=b.z;let prevY=b.y;if(b.finish!==null){b.vx*=Math.exp(-dt*1.7);b.vz*=Math.exp(-dt*1.7);b.z=Math.min(END-R,b.z+Math.max(0,b.vz)*dt);b.x=clamp(b.x+b.vx*dt,-half(b.z)+R,half(b.z)-R);b.y=floor(b.z,b.x)+R;rotate(b,dt);continue}
let bowl=b.bowl,m=metric(b.x,b.z),k=curvature(b.z),grounded=!bowl&&b.y-floor(b.z,b.x)<R+.15,drag=bowl?.24:(grounded?(material(b.z,b.x)?.drag||.23):.23),damp=Math.exp(-drag*(grounded?1-b.catchup:1)*dt),vx=b.vx,vz=b.vz;b.vx=(vx-(bowl?0:k*vz*vz/m)*dt)*damp;b.vz=(vz+(bowl?0:k*vx*vz/m)*dt)*damp;if(grounded)surfaceMotion(b,mod(b.z),t,dt);b.vy-=G*dt;b.x+=b.vx*dt;b.z+=b.vz*dt/(bowl?1:m);b.y+=b.vy*dt;constraints(b,t);
if(!b.bowl&&mod(b.z).type==='jump'){let j=mod(b.z);if(b.z>=j.lip&&b.z<=j.end){b.jumpRise=Math.max(b.jumpRise,b.y-floor(j.lip-.001,b.x)-R);if(b.y>floor(b.z,b.x)+R+.3)b.jumpAir+=dt}}if(!b.bowl&&mod(b.z).type==='upturn'){let dz=b.z-b.prevZ,dy=b.y-prevY;if(dz>0&&dy>0&&b.vz>.2){b.uphillRise+=dy;b.uphillTime+=dt}if(b.vz<-.35)b.uphillBack+=-b.vz*dt}if(!b.bowl&&mod(b.z).type==='ziggate'&&b.vz<-.35){b.mazeReverse+=dt;b.mazeBack+=-b.vz*dt}if(b.bowl){b.bowlTime+=dt;let a=Math.atan2(b.z-b.bowl.center,b.x-b.bowl.cx),d=a-b.lastAngle;d=Math.atan2(Math.sin(d),Math.cos(d));b.bowlTurns+=Math.abs(d)/(2*Math.PI);b.lastAngle=a}else if(b.y>floor(b.z,b.x)+R+.3)b.airtime+=dt}
for(let iter=0;iter<3;iter++){for(let i=0;i<s.balls.length;i++){let a=s.balls[i];if(a.finish!==null)continue;for(let j=i+1;j<s.balls.length;j++){let b=s.balls[j];if(b.finish!==null||a.bowl!==b.bowl||Math.abs(b.z-a.z)>2*R/.40||Math.abs(b.x-a.x)>2*R||Math.abs(b.y-a.y)>2*R)continue;let m=a.bowl?1:metric((a.x+b.x)/2,(a.z+b.z)/2),dx=b.x-a.x,dy=b.y-a.y,dz=(b.z-a.z)*m,d=Math.hypot(dx,dy,dz);if(d>=2*R)continue;let nx=d>1e-8?dx/d:1,ny=d>1e-8?dy/d:0,nz=d>1e-8?dz/d:0,ia=1/(a.mass||1),ib=1/(b.mass||1),p=(2*R-d+.0001)/(ia+ib);a.x-=nx*p*ia;a.y-=ny*p*ia;a.z-=nz*p*ia/m;b.x+=nx*p*ib;b.y+=ny*p*ib;b.z+=nz*p*ib/m;let v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny+(b.vz-a.vz)*nz;if(v<0){let k=-(1+.66)*v/(ia+ib);a.vx-=k*nx*ia;a.vy-=k*ny*ia;a.vz-=k*nz*ia;b.vx+=k*nx*ib;b.vy+=k*ny*ib;b.vz+=k*nz*ib;if(-v>.2){s.contacts++;a.collisions++;b.collisions++}}}}for(let b of s.balls)if(b.finish===null)constraints(b,t)}
let arrivals=[];for(let b of s.balls){if(b.finish!==null)continue;rotate(b,dt);if(b.z>=L&&!b.bowl){b.finish=s.time+clamp((L-b.prevZ)/(b.z-b.prevZ||1),0,1)*dt;arrivals.push(b)}}arrivals.sort((a,b)=>a.finish-b.finish||a.id-b.id);for(let b of arrivals){s.order.push(b.id);if(s.first===null)s.first=b.finish}s.time=t;applyMassBonus(s,t);if(s.order.length===s.n||s.time>=raceLimit){for(let b of s.balls)if(b.finish===null)b.dnf=true;s.complete=true}}
function ranked(s){return [...s.balls].sort((a,b)=>a.finish!==null&&b.finish!==null?a.finish-b.finish||a.id-b.id:a.finish!==null?-1:b.finish!==null?1:progress(b)-progress(a)||a.id-b.id)}
return{DT,R,L,END,conveyorDirection,terrainCatalog:pool.map(key=>({key,name:key==='splitRubber'?'粗糙／光滑雙岔路':key==='splitMetal'?'高低金屬／木質岔路':specs[key][2],color:key==='splitRubber'||key==='splitMetal'?specs.split[3]:specs[key][3]})),pendulumPose,branchActive,branchLane,branchIndex,branchHeight,mechHeight,sectionCount,raceLimit,CATCHUP_MAX,CATCHUP_GAP,CATCHUP_DEADZONE,MASS_BONUS,MASS_MAX,MASS_GAP,MASS_FRACTION,terrainKeys:types.slice(),materials,material,colors,names,clamp,modules,mod,half,sideHalf,gap,bank,slope,curvature,angle,center,point,metric,floor,grad,laneCenter,bowls,bowlHeight,posts,rotors,dividers,baffles,sliders,gates,shapes,gateLift,create,step,ranked,progress,drops,trackSeed}
}
if(typeof module!=='undefined')module.exports=makePhysics;
