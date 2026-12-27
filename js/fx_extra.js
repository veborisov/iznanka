'use strict';
// Отдача ударов и выстрелов, погода слоёв, разметка хода, полоски здоровья. Только картинка: на правила и ожидания не влияет.
// Подключать последним. Выключить всё: window.NOFX=1. При FAST и NODRAW молчит.
var FX={stop:0,kx:0,ky:0,zp:0,z0:0,fl:0,fc:[1,1,1],num:[],xx:[],glow:[],cur:null,pre:0,out:null,crit:0,cv:null};
(function(){
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)');
function on(){return !window.NOFX&&!window.NODRAW&&!FAST&&!!M&&!!H&&!document.hidden}
function calm(){return G&&G.noshake||RM&&RM.matches}
function now(){return performance.now()}
function hs(a,b){var s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
function ease(t){return 1-(1-t)*(1-t)*(1-t)}
function dir(a,b){var x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||1;return[x/d,y/d]}
function kick(d,n){if(calm())return;var X=(d[0]-d[1])*TW,Y=(d[0]+d[1])*TH,l=Math.hypot(X,Y)||1;SP.vx+=X/l*n*8;SP.vy+=Y/l*n*8}
var SP={x:0,y:0,vx:0,vy:0},CM={x:0,y:0,vx:0,vy:0,z:0};
// критически затухающая пружина: T — время догоняния, с; не зависит от частоты кадров
function sd(p,v,g,T,dt){var w=2/T,e=Math.exp(-w*dt),d=p-g,q=(v+w*d)*dt;return[g+(d+q)*e,(v-w*q)*e]}
function punch(n){if(!calm())FX.zp=Math.max(FX.zp,n*.3)}
function add(o){o.s=now();V.fx.push(o)}
function glow(x,y,r,c,d){FX.glow.push({x:x,y:y,r:r,c:c,d:d,s:now()})}
function wind(){return M.rule=='wind'&&M.wdir?M.wdir:[.25,-.12]}
function smoke(x,y,z,r,d,a,c){var w=wind();add({k:'smk',x:x,y:y,z:z,r:r,d:d,a:a,c:c||[.62,.6,.56],vx:w[0]*.5+rnd(-.12,.12),vy:w[1]*.5+rnd(-.12,.12)})}
function wk(a){return a===H?(curW()?/^k_/.test(curW().id)?IT[curW().id].sp:curW().id:'fists'):a.e&&(a.e.wp||a.e.snd)||'pistol'}

// ---------- звук: слои поверх записи — низ, щелчок, хвост, механика. Свой контекст, громкость из настроек
var ac=null,am=null,nb={};
function au(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();var c=ac.createDynamicsCompressor();am=ac.createGain();var lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;lp.Q.value=.5;c.threshold.value=-20;c.ratio.value=5;c.attack.value=.002;c.release.value=.16;am.connect(lp);lp.connect(c);c.connect(ac.destination)}catch(e){ac=null;return}}if(ac.state=='suspended')ac.resume();HS.load()}
addEventListener('pointerdown',au,true);addEventListener('keydown',au,true);
// мягкая цепь для всех эффектов: полка и срез верха на выходе компрессора (музыка идёт мимо), плавное начало записей, меандр и пила -> треугольник
(function(){if(!window.AudioNode)return;var ch=new WeakMap(),dn=new WeakMap(),co=AudioNode.prototype.connect,bp=AudioBufferSourceNode.prototype,bs=bp.start,op=AudioScheduledSourceNode.prototype,os=op.start;
AudioNode.prototype.connect=function(d){if(this instanceof DynamicsCompressorNode&&d===this.context.destination&&!window.NOFX){var c=this.context,h=ch.get(c);if(!h){h=c.createBiquadFilter();h.type='highshelf';h.frequency.value=3200;h.gain.value=-8;var l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=8500;l.Q.value=.5;co.call(h,l);co.call(l,d);ch.set(c,h)}return co.call(this,h)}return co.apply(this,arguments)};
bp.start=function(){var b=this.buffer;if(b&&!this.loop&&!window.NOFX&&!dn.has(b)){var lead=1e9;for(var q=0;q<b.numberOfChannels;q++){var D=b.getChannelData(q),n=D.length,pk=0,i,o=0,a=b.sampleRate*.005|0,e=Math.min(n>>2,b.sampleRate*.015|0);for(i=0;i<n;i++)if(Math.abs(D[i])>pk)pk=Math.abs(D[i]);while(o<n&&Math.abs(D[o])<pk*.12)o++;o=Math.max(0,o-(a>>2));lead=Math.min(lead,o);for(i=0;i<a&&o+i<n;i++)D[o+i]*=.5-.5*Math.cos(Math.PI*i/a);for(i=0;i<o;i++)D[i]*=i/o;for(i=0;i<e;i++)D[n-1-i]*=i/e}dn.set(b,lead<1e9?lead/b.sampleRate:0)}
 // тишина в начале записи не проигрывается: звук совпадает с действием
 if(b&&!this.loop&&!window.NOFX&&arguments.length<2&&dn.get(b)>.004)return bs.call(this,arguments[0]||0,dn.get(b));return bs.apply(this,arguments)};
op.start=function(){if(!window.NOFX&&(this.type=='square'||this.type=='sawtooth'))this.type='triangle';return os.apply(this,arguments)};
var _pl=SND.play;SND.play=function(n,v){if(window.NOFX)return _pl(n,v);var k=/^(pistol|smg|shotgun|rifle|taser|eraser|boom|flash)/.test(n)?.45:/^(hit|die|swing|whiff|thud|ric|spit)/.test(n)?.5:/^step/.test(n)?.8:n=='pick'?1.7:n=='cloth'?1.05:/^door$|^drawer/.test(n)?.55:.7;if(HS.map(n,v==null?1:v))return;return _pl(n,(v==null?1:v)*k*(.86+Math.random()*.24))}})();
// [вид,задержка,длина,громкость,f0,f1,Q] : s синус, n шум полосой, h шум сверху, q меандр
var HS={b:{},l:{},
 load:function(){var a=window.HITS;if(!a||!ac||HS.ok)return;HS.ok=1;for(var k in a)(function(k){HS.b[k]=[];a[k].forEach(function(q,i){var s=atob(q),u=new Uint8Array(s.length);for(var j=0;j<s.length;j++)u[j]=s.charCodeAt(j);ac.decodeAudioData(u.buffer).then(function(d){HS.b[k].push(d)}).catch(function(){})})})(k);window.HITS=null},
 play:function(k,v,dl){if(FX.log)FX.log('@'+k,v,dl);if(!ac||ac.state!='running'||!G)return;HS.load();var B=HS.b[k];if(!B||!B.length)return;var i=Math.random()*B.length|0;if(B.length>1&&i===HS.l[k])i=(i+1+(Math.random()*(B.length-1)|0))%B.length;HS.l[k]=i;am.gain.value=G.vol?G.vol.s:.8;var s=ac.createBufferSource(),g=ac.createGain();s.buffer=B[i];s.playbackRate.value=.95+Math.random()*.1;g.gain.value=v*.42*(.85+Math.random()*.2);s.connect(g);g.connect(am);s.start(ac.currentTime+(dl||0))},
 // имена игры -> записи; тональные сигналы боя заменены шорохом или убраны
 map:function(n,v){if(!on()||!HS.ok&&!window.HITS)return 0;if(/^hit_/.test(n)){hitSnd(n.slice(4));return 1}if(/^die_/.test(n)){HS.play('fall',.7*v,.34);return 1}
  if(n=='thud'){HS.play('body',.6*v);HS.play('stone',.5*v,.02);return 1}if(n=='ric'){HS.play(FX.wm||'bwall',.9*v,.05);return 1}if(n=='wood'){HS.play('wood',.7*v);return 1}
  if(n=='alert'||n=='inter'||n=='ow'){_cl('cloth',.35);return 1}if(n=='calm')return 1;return 0}};
function _cl(n,v){SND.play(n,v)}
FX.HS=HS;NET.idle(function(){var s=document.createElement('script');s.src='data/'+SND.dir+'hits.js';document.head.appendChild(s)});
var LY={pistol:[['s',0,.11,.55,170,48],['h',0,.035,.5,3200],['n',.01,.22,.22,900,260,.7],['q',.09,.012,.05,1800,1200]],
 smg:[['s',0,.07,.42,190,60],['h',0,.025,.45,4200],['n',0,.09,.2,1500,500,.8]],
 shotgun:[['s',0,.32,.95,120,30],['n',0,.16,.75,700,160,.5],['h',0,.05,.6,2200],['n',.08,.75,.26,420,90,.5],['n',.36,.05,.35,1700,900,3],['n',.47,.06,.4,1100,1900,3]],
 rifle:[['s',0,.2,.75,210,36],['h',0,.045,.85,3600],['n',.05,.95,.25,1300,160,.6],['q',.43,.02,.07,1500,900],['q',.56,.025,.08,900,1500]],
 taser:[['q',0,.05,.12,1900,300],['q',.06,.05,.1,2300,280],['q',.13,.07,.1,1700,200],['h',0,.32,.22,5200],['s',0,.12,.3,120,60]],
 eraser:[['n',0,.16,.5,2400,900,1.2],['n',.17,.2,.5,1000,3000,1.2],['s',0,.35,.5,90,34]],spit:[['n',0,.12,.4,400,1200,3],['s',0,.1,.3,260,90]],
 sw_lt:[['n',0,.10,.2,1500,3600,1.6]],sw_hv:[['n',0,.2,.4,380,1300,1.3]],
 boom:[['s',0,.9,1,95,20],['n',0,.5,.8,600,70,.4],['h',0,.08,.5,1800],['n',.2,1.4,.25,260,60,.5],['n',.5,.7,.1,3000,1500,1.5]],fl:[['h',0,.07,.8,3000],['s',.05,1.3,.05,3100,3080],['s',0,.2,.5,160,40]]};
for(var ln in LY)LY[ln].forEach(function(l){if(l[0]=='h'){l[3]*=.4;l[4]*=.7}else if(l[0]=='q'){l[0]='n';l[6]=2;l[3]*=.8}else if(l[0]=='s'&&l[4]>800)l[3]*=.5});
function synth(c,out,n,v){v*=.86+Math.random()*.24;var L=LY[n];if(!L)return;var t0=c.currentTime,pr=.94+Math.random()*.12;L.forEach(function(l){var t=t0+l[1],d=l[2],g=c.createGain(),s,f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(l[3]*v,t+Math.min(.005,d*.25));g.gain.exponentialRampToValueAtTime(.0006,t+d);if(l[0]=='s'||l[0]=='q'){s=c.createOscillator();s.type=l[0]=='s'?'sine':'triangle';s.frequency.setValueAtTime(l[4]*pr,t);s.frequency.exponentialRampToValueAtTime(l[5]*pr,t+d);s.connect(g)}
 else{var r=c.sampleRate,b=nb[r];if(!b){b=nb[r]=c.createBuffer(1,r*2,r);for(var D=b.getChannelData(0),i=0;i<D.length;i++)D[i]=Math.random()*2-1}s=c.createBufferSource();s.buffer=b;f=c.createBiquadFilter();if(l[0]=='h'){f.type='highpass';f.frequency.value=l[4]*pr}else{f.type='bandpass';f.Q.value=l[6]||1;f.frequency.setValueAtTime(l[4]*pr,t);f.frequency.exponentialRampToValueAtTime(l[5]*pr,t+d)}s.connect(f);f.connect(g)}
 g.connect(out);if(l[0]=='s'||l[0]=='q')s.start(t);else s.start(t,Math.random()*.5);s.stop(t+d+.03)})}
FX.synth=synth;FX.LY=LY;
function snd(n,v){if(FX.log)FX.log(n,v);if(!ac||ac.state!='running'||!G)return;am.gain.value=G.vol?G.vol.s:.8;synth(ac,am,n,(v||1)*.26)}
// попадания: записи из data/hits.js (CC0, наборы 1-3 в snd_src/hits), 4-6 вариантов на тип, без повтора подряд
function hitSnd(sn){var t=now(),c=FX.cur;if(t-(HS.t||0)<70&&HS.sn==sn)return;HS.t=t;HS.sn=sn;var g=!c||c.gun,w=c?c.w:'';
 HS.play(sn=='metal'?'metal':sn=='paper'?'paper':sn=='ink'||sn=='spit'?'ink':g&&c?'bflesh':w=='knife'||w=='blade'?'blade':'body',g?.8:1);
 if(!g&&(w=='knife'||w=='blade')&&(sn=='paper'||sn=='ink'))HS.play('blade',.5);if(g&&c&&sn!='human')HS.play('bflesh',.4)}

// ---------- кадр. Правила двигают людей по клеткам, картинка идёт за ними пружиной: скорость ровная, углы скруглены, разгон и остановка мягкие
var NOM={walk:4,run:6.06,sneak:3.33,crawl:1.5};
function glide(u,dt,T0){if(u.gx==null||Math.hypot(u.fx-u.gx,u.fy-u.gy)>1.9||M.fresh){u.gx=u.fx;u.gy=u.fy;u.gvx=u.gvy=0;u.gd=u.dir;u.gp=u.gp||0}
 var a=sd(u.gx,u.gvx,u.fx,.08,dt),b=sd(u.gy,u.gvy,u.fy,.08,dt),v;u.gx=a[0];u.gvx=a[1];u.gy=b[0];u.gvy=b[1];v=Math.hypot(a[1],b[1]);if(u.mv){u.gm=u.mv;u.gt=T0}
 var mv=u.mv?(v>.3||T0-(u.g0||0)<60?u.mv:0):(u.an=='idle'&&!u.dead&&v>.8&&T0-(u.gt||0)<260?u.gm:0);if(!u.mv)u.g0=T0;var an=prn(u)&&(ATL[u.at+'_p']||(ATL[u.at]||{}).prone)?'crawl':u.crouch?'sneak':mv>1?'run':'walk';if(mv)u.gp+=v*dt*FPS[an]/NOM[an];
 if(u.dead||u.gd==null)u.gd=u.dir;else if(u.gd!=u.dir&&T0-(u.gdt||0)>38){u.gdt=T0;u.gd=(u.gd+(((u.dir-u.gd+8)%8)<=4?1:7))%8}
 var o=[u,u.fx,u.fy,u.mv,u.dir,u.hitT,u.stun];u.fx=u.gx;u.fy=u.gy;u.mv=mv;u.dir=u.gd;u.hitT=0;u.sst=u.stun;u.stun=0;return o}
var _fo=frameOf;frameOf=function(u,t){if(!on())return _fo(u,t);if(u.dead)t=Math.max(t,u.dt||0);else if(!LOOP[u.an]&&u.at0)t=Math.max(t,u.at0);var f=_fo(u,t);if(!u.dead&&NOM[f.an]&&u.gp!=null){var A=ATL[u.at][f.an],L=A[u.dir]||A[0],k=Math.floor(u.gp)%L.length;return{an:f.an,k:k,fr:L[k]}}return f};
// телефон в бою: масштаб и сдвиг такие, чтобы герой и видимые враги были в кадре. Ближние важнее, мельче .5 не делаем, ради самого ближнего — до .42. Щипок в бою отменяет это до конца боя, потом масштаб прежний
var AZ=null;
function farOff(c){if(AZ){if(!AZ.off&&c.z===AZ.set)c.z=AZ.z;AZ=null}}
function far(c,hp){var W=innerWidth,Hh=VH(),sh=W>Hh;
 if(!AZ||AZ.M!==M)AZ={M:M,z:c.z,set:c.z,sh:sh,off:0};else if(c.z!==AZ.set){if(AZ.sh==sh)AZ.off=1;AZ.z=AZ.set=c.z;AZ.sh=sh}
 var mz=Math.min(AZ.z,.5),m1=Math.min(AZ.z,.42),rt=sh?88:30,w=W-30-rt,top=sh?84:150,bot=sh?84:190,h=Hh-top-bot,B=[0,0,0,0],n=0;
 foes().filter(function(u){return u.seen}).sort(function(a,b){return dist(a,H)-dist(b,H)}).forEach(function(u){var p=isoH(u.fx,u.fy,.7),x=p[0]-hp[0],y=p[1]-hp[1],g=u.mini?48:0,q=[Math.min(B[0],x-g),Math.max(B[1],x+g),Math.min(B[2],y-g),Math.max(B[3],y)];if(!n||AZ.off||Math.min(w/(q[1]-q[0]||1),h/(q[3]-q[2]||1))>=mz){B=q;n++}});
 if(!n){if(!AZ.off)c.z=AZ.set=AZ.z;return null}
 if(!AZ.off){var z=Math.max(m1,Math.min(AZ.z,w/(B[1]-B[0]||1),h/(B[3]-B[2]||1)));z=Math.floor(z*50)/50;if(z>AZ.z-.02)z=AZ.z;c.z=AZ.set=Math.max(m1,z)}
 function mv(a,b,r1,r2){return a<-r1&&b>r2?(a+b+r1-r2)/2:b>r2?Math.min(b-r2,r1):a<-r1?Math.max(a+r1,-r2):0}
 var o=V.oy||0;return[mv(B[0],B[1],(W/2-30)/c.z,(W/2-rt)/c.z),mv(B[2],B[3],(Hh/2-top-o)/c.z,(Hh/2-bot+o)/c.z)]}
var _draw=draw;draw=function(t){if(AZ&&(T.mode!='c'||AZ.M!==M||T.over))farOff(V.cam);if(!on()||!R.gl)return _draw(t);var T0=now(),dt=Math.min(.1,Math.max(.001,(t-(FX.lt||t-16))/1000)),c=V.cam,q;FX.lt=t;FX.pre=0;
 var S=M.units.map(function(u){return glide(u,dt,T0)});if(M.units.indexOf(H)<0)S.push(glide(H,dt,T0));
 if(!c.free&&!c.lock){var hp=isoH((c.fol||H).fx,(c.fol||H).fy,.7);c.tx=hp[0];c.ty=hp[1];if(MOB&&T.mode=='c'&&!c.fol){var bx=far(c,hp);if(bx){c.tx+=bx[0];c.ty+=bx[1]}}}
 else if(c.free&&CM.tx!=null&&KEYS.size&&!drag){c.tx=CM.tx+(c.tx-CM.tx)*dt*60;c.ty=CM.ty+(c.ty-CM.ty)*dt*60}
 if(CM.m!==M||c.x!==CM.x||c.y!==CM.y){CM.x=c.x;CM.y=c.y;CM.vx=CM.vy=0;CM.m=M}
 var Tc=c.free?.14:.27;q=sd(CM.x,CM.vx,c.tx,Tc,dt);CM.x=q[0];CM.vx=q[1];q=sd(CM.y,CM.vy,c.ty,Tc,dt);CM.y=q[0];CM.vy=q[1];
 q=sd(SP.x,SP.vx,0,.12,dt);SP.x=q[0];SP.vx=q[1];q=sd(SP.y,SP.vy,0,.12,dt);SP.y=q[0];SP.vy=q[1];FX.zp*=Math.exp(-dt*9);FX.zq=(FX.zq||0)+(FX.zp-(FX.zq||0))*(1-Math.exp(-dt*16));FX.fk=Math.exp(-dt*20);
 var K=[c.tx,c.ty,c.lock];CM.tx=c.tx;CM.ty=c.ty;c.lock=1;c.x=c.tx=CM.x;c.y=c.ty=CM.y;var z0=c.z;CM.z=CM.z&&CM.zm===M?CM.z+(z0-CM.z)*(1-Math.exp(-dt*11)):z0;CM.zm=M;c.z=CM.z;
 try{_draw(t)}finally{c.z=z0;c.tx=K[0];c.ty=K[1];c.lock=K[2];S.forEach(function(o){var u=o[0];u.fx=o[1];u.fy=o[2];u.mv=o[3];u.dir=o[4];u.hitT=o[5];u.stun=o[6]})}};
var _begin=R.begin;R.begin=function(a,b){if(on()){var tm=now()/1000,sh=calm()?0:V.trauma*V.trauma*5;R.sx=SP.x+sh*(Math.sin(tm*47)+Math.sin(tm*71+1))*.5;R.sy=SP.y+sh*(Math.sin(tm*53+2)+Math.sin(tm*67))*.5;var z=1+(FX.zq||0);if(FX.z0){var k=(now()-FX.z0)/1100;if(k<1)z+=.13*(1-ease(k));else FX.z0=0}R.cam.z*=z}return _begin(a,b)};
var _end=R.end;R.end=function(){if(on()){weather(now()/1000);if(FX.fl>.02){if(FX.fl>R.flash){R.flash=FX.fl;R.flashCol=FX.fc}FX.fl*=FX.fk||.72}else R.flashCol=[1,1,1]}return _end()};

// ---------- нижний слой: до первого стоящего предмета
function first(){if(FX.pre)return;FX.pre=1;if(on()){floorFx(now());FX.more&&FX.more(now())}}
['dWall','dDoor','dProp'].forEach(function(n){var f=window[n];window[n]=function(a,b,c){first();f(a,b,c);if(n=='dWall'&&FX.mk&&FX.mk[c]&&FX.mkM===M)marks(c)}});
function dia(x,y,s,c,a){var p=isoH(x,y);R.poly([p[0],p[1]-TH*s,p[0]+TW*s,p[1],p[0],p[1]+TH*s,p[0]-TW*s,p[1]],c,a)}
var DX=[0,1,0,-1],DY=[-1,0,1,0],CO=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
function edge(x,y,q,w,c,a,in_){var k=1-(in_||0),p=CO[q],r=CO[(q+1)%4],A=isoH(x+p[0]*k,y+p[1]*k),B=isoH(x+r[0]*k,y+r[1]*k);R.line(A[0],A[1],B[0],B[1],w,c,a)}
FX.dia=dia;FX.edge=edge;
function floorFx(t){var W=M.w,h=M.h,n=W*h,i,q,x,y,j;
 // отсвет вспышек на полу
 FX.glow=FX.glow.filter(function(g){var k=(t-g.s)/g.d;if(k>1)return false;var p=isoH(g.x,g.y);R.blob(p[0],p[1],g.r*TW,g.r*TH,g.c,(1-k)*(1-k)*.36,1);return true});
 V.fx.forEach(function(f){if(f.k!='wipe')return;var k=Math.min(1,(now()-f.s)/f.d),g0=isoH(f.a[0],f.a[1]),g2=isoH(f.b[0],f.b[1]),e2=Math.min(1,k*7),al=Math.min(1,(1-k)*1.8);for(i=0;i<7;i++)R.line(g0[0]+(hs(i,1)-.5)*16,g0[1]+(i-3)*6,g0[0]+(g2[0]-g0[0])*e2*(.9+hs(i,2)*.14),g0[1]+(g2[1]-g0[1])*e2*(.9+hs(i,2)*.14)+(i-3)*6,8,[.97,.95,.89],al*.62*(.7+.3*hs(i,9)));});
 if(FX.shM===M)FX.sh.forEach(function(e){if(now()<e.s)return;var j=Math.round(e.y)*W+Math.round(e.x);if(!M.f[j]||!M.vis[j]||M.er[j])return;var g=isoH(e.x,e.y),X=Math.cos(e.a)*4.5,Y=Math.sin(e.a)*2.4;R.line(g[0]-X,g[1]-Y+1.5,g[0]+X,g[1]+Y+1.5,e.w+1,[.02,.02,.02],.5);R.line(g[0]-X,g[1]-Y,g[0]+X,g[1]+Y,e.w,e.c,1)});
 // кромка стирания: рваный край и крошка
 if(!M.base&&T.max&&T.time<T.max*.6)for(i=0;i<n;i++)if(M.er[i]&&M.f[i]){x=i%W;y=i/W|0;for(q=0;q<4;q++){j=(y+DY[q])*W+x+DX[q];if(!M.in(x+DX[q],y+DY[q])||M.er[j]||!M.f[j]||!M.vis[j])continue;edge(x,y,q,5,[.98,.96,.9],.9);edge(x,y,q,1.6,[.75,.2,.14],.55+.3*Math.sin(t/160+i),.05);
   if(Math.random()<.05)part(x+DX[q]*.5+rnd(-.4,.4),y+DY[q]*.5+rnd(-.4,.4),.05,{vz:rnd(.5,1.5),g:-.2,vx:rnd(-.2,.2),vy:rnd(-.2,.2),l:rnd(.8,1.6),s:rnd(2,5),c:[.96,.94,.87],k:2})}}
 // разметка хода
 if(V.range&&!T.busy&&T.mode=='c'){var F=V.range,ok=function(x,y,m){if(!M.in(x,y))return false;var j=y*W+x;return F.d[j]<=m&&!M.b[j]&&M.seen[j]},m1=F.max-F.atk,pu=.5+.5*Math.sin(t/420);
  for(i=0;i<n;i++){x=i%W;y=i/W|0;if(!ok(x,y,F.max))continue;var near=F.d[i]<=m1;if(F.d[i]>0)dia(x,y,.9,near?[.22,.86,.80]:[.98,.66,.18],near?.15+.03*pu:.10);
   for(q=0;q<4;q++){if(near&&!ok(x+DX[q],y+DY[q],m1)){edge(x,y,q,5,[.02,.07,.08],.45,.07);edge(x,y,q,2.4,[.36,.95,.88],.95,.07)}
    if(!ok(x+DX[q],y+DY[q],F.max)){edge(x,y,q,5,[.05,.03,.01],.5);edge(x,y,q,2.6,[1,.70,.24],.9)}}}}
 // путь: бегущие штрихи и метка цели
 if(V.path&&V.path.length&&!T.busy&&T.mode=='c'){var P=[isoH(H.x,H.y)].concat(V.path.map(function(p){return isoH(p[0],p[1])})),of=(t/28)%26,acc=-of;
  for(i=1;i<P.length;i++){var a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,o2=T.mode!='c'||V.path[i-1][2]<=H.ap,c=o2?[1,.80,.42]:[.95,.32,.22];R.line(a[0],a[1],b[0],b[1],8,[.03,.03,.03],.34);
   for(var d=-acc;d<L;d+=26){var s=Math.max(0,d),e=Math.min(L,d+13);if(e>s)R.line(a[0]+ux*s,a[1]+uy*s,a[0]+ux*e,a[1]+uy*e,4,c,1)}acc=(acc+L)%26;if(acc>0)acc-=26}
  var z=V.path[V.path.length-1],kk=1+.06*Math.sin(t/170);for(q=0;q<4;q++)corner(z[0],z[1],q,.92*kk,o2?[1,.80,.42]:[.95,.32,.22],3)}
 else if(V.hover&&M.in(V.hover.x,V.hover.y)&&M.seen[V.hover.y*W+V.hover.x]&&!M.wl[V.hover.y*W+V.hover.x])for(q=0;q<4;q++)corner(V.hover.x,V.hover.y,q,.94,[.97,.94,.86],2.4);
 // куда идёт герой
 var ds=V.dst;if(ds){var da=lit(ds,0);if(da<=0)V.dst=null;else if(!V.path){var dk=.86+.07*Math.sin(t/190)+.25*Math.max(0,1-(now()-ds.s)/200);dia(ds.x,ds.y,dk,[1,.80,.42],.13*da);if(da>.5)for(q=0;q<4;q++)corner(ds.x,ds.y,q,dk,[1,.80,.42],2.6)}}
 // область броска
 if(V.aoe){var A=V.aoe,cA=A.ok?[1,.36,.2]:[.5,.5,.5],In=function(x,y){return M.in(x,y)&&Math.hypot(x-A.x,y-A.y)<=A.r+.3&&M.f[y*W+x]};for(y=Math.max(0,A.y-4);y<=Math.min(h-1,A.y+4);y++)for(x=Math.max(0,A.x-4);x<=Math.min(W-1,A.x+4);x++)if(In(x,y))for(q=0;q<4;q++)if(!In(x+DX[q],y+DY[q])){edge(x,y,q,5,[.04,.02,.02],.5);edge(x,y,q,3,cA,.95)}}
 // линия прицела и метка под целью
 var u=V.hovU;if(u&&u.team&&V.hit&&!T.busy){var g=isoH(u.fx,u.fy),r0=1+.08*Math.sin(t/140),hc=V.hit.p>=65?[.5,1,.55]:V.hit.p>=40?[1,.78,.3]:[1,.35,.25];for(q=0;q<4;q++){var an=q*1.571+t/900,X=Math.cos(an),Y=Math.sin(an);R.line(g[0]+X*38*r0,g[1]+Y*19*r0,g[0]+X*52*r0,g[1]+Y*26*r0,4,hc,1)}
  if(V.hit.p>0){var h0=isoH(H.fx,H.fy),D=Math.hypot(g[0]-h0[0],g[1]-h0[1]);for(d=44+(t/20)%18;d<D-44;d+=18){var k0=d/D,k1=(d+7)/D;R.line(h0[0]+(g[0]-h0[0])*k0,h0[1]+(g[1]-h0[1])*k0,h0[0]+(g[0]-h0[0])*k1,h0[1]+(g[1]-h0[1])*k1,2.2,hc,.75)}}}}
function corner(x,y,q,s,c,w){var p=isoH(x,y),P=[[0,-TH*s],[TW*s,0],[0,TH*s],[-TW*s,0]],a=P[q],b=P[(q+1)%4],d=P[(q+3)%4],f=.3;[b,d].forEach(function(e){R.line(p[0]+a[0],p[1]+a[1],p[0]+a[0]+(e[0]-a[0])*f,p[1]+a[1]+(e[1]-a[1])*f,w+3,[.03,.03,.03],.4);R.line(p[0]+a[0],p[1]+a[1],p[0]+a[0]+(e[0]-a[0])*f,p[1]+a[1]+(e[1]-a[1])*f,w,c,1)})}

// ---------- люди: контур вырезанной фигуры, выпад, отдача, пыль из-под ног
var _spr=R.spr;R.spr=function(n,fr,X,Y,sc,l,a,sk,fl,flip,md,sq){var u=FX.out;if(u&&n===u.at){FX.out=null;if(!u.dead){var hv=hot(u)>.3;if(hv||u.team&&(M.th.amb[0]+M.th.amb[2])<.4){var w=1.2/Math.max(.8,V.cam.z);[[-w,0],[w,0],[0,-w]].forEach(function(o){_spr(n,fr,X+o[0],Y+o[1],sc,[.86,.84,.78],a*(1-(sk||0))*(hv?.5:.16),sk,1,flip,0,sq)})}}if(u.dk)return dying(u,(now()-u.dk.s)/u.dk.d,n,fr,X,Y,sc,l,a,sk,fl,flip,md)}return _spr(n,fr,X,Y,sc,l,a,sk,fl,flip,md,sq)};
function cut(n,fr,X,Y,sc,l,a,sk,fl,md,k0,k1){var y=Math.floor(fr[3]*k0),h=Math.floor(fr[3]*k1)-y;if(h>0&&a>.02)_spr(n,[fr[0],fr[1]+y,fr[2],h,fr[4],fr[5]+y,fr[6]],X,Y,sc,l,a,sk,fl,0,md)}
function dying(u,k,n,fr,X,Y,sc,l,a,sk,fl,flip,md){var w=u.dk.w,i,q;
 if(w=='eraser'){for(i=0;i<16;i++){q=k*1.35-i/16;if(q<0)cut(n,fr,X,Y,sc,l,a,sk,fl,md,i/16,(i+1)/16);else cut(n,fr,X+(i%2?1:-1)*Math.min(1,q*5)*26,Y,sc,[1.1,1.05,1],k<1?a*(1-Math.min(1,q*5)):0,sk,1,md,i/16,(i+1)/16)}if(k>=1)_spr(n,fr,X,Y,sc,[.95,.92,.85],a*.30*Math.min(1,(k-1)*3),sk,1,flip,md);return}
 return _spr(n,fr,X,Y,sc,l,a,sk,fl,flip,md)}
function mot(o,t){if(!o)return 0;var k=(t-o.s)/o.d;if(k<0||k>1)return 0;return o.a*(k<.3?ease(k/.3):1-ease((k-.3)/.7))}
var _dU=dUnit;dUnit=function(u,t){first();if(!on())return _dU(u,t);var x=u.fx,y=u.fy,T0=now(),a=mot(u.lg,T0),b=mot(u.rc,T0);if(a){u.fx+=u.lg.x*a;u.fy+=u.lg.y*a}if(b){u.fx+=u.rc.x*b;u.fy+=u.rc.y*b}
 if(u.dead&&u.dk&&u.dk.w!='blade'&&T0<u.dk.s+u.dk.d)u.dt=t;else if(u.dead&&u.dk&&u.dk.w=='eraser')u.dt=Math.min(u.dt,t-2000);var dr=u.dir;if(u.an=='melee'&&!u.dead&&/^her/.test(u.at)){var kf=frameOf(u,t);if(kf.an=='melee'&&kf.k>1&&kf.k<5)u.dir=(dr+7)%8}FX.out=u.fake||u.dead&&!u.dk?null:u;try{_dU(u,t)}finally{FX.out=null;u.dir=dr;u.fx=x;u.fy=y}
 if(u.mv&&!u.crouch&&!u.dead&&T0>(u.fdt||0)){u.fdt=T0+(u.mv>1?170:300);smoke(x,y,.04,u.mv>1?12:8,620,.12)}};

// ---------- частицы и вспышки своих видов
var _dP=dPart;dPart=function(p){if(p.k==5){var s=isoH(p.x,p.y,p.z),an=p.t*14*(p.z>.02?1:0)+p.x*9,c=Math.cos(an)*4,d=Math.sin(an)*2.4,a=Math.min(1,(p.l-p.t)*3);R.line(s[0]-c,s[1]-d,s[0]+c,s[1]+d,3,p.c,a);return}
 if(p.k==6){var a1=isoH(p.x,p.y,p.z),b1=isoH(p.x-p.vx*.035,p.y-p.vy*.035,p.z-p.vz*.035),q=Math.min(1,(p.l-p.t)/p.l*1.6);R.line(b1[0],b1[1],a1[0],a1[1],p.s,p.c,q);R.blob(a1[0],a1[1],p.s*3,p.s*3,p.c,q*.35,1);return}if(!p.k&&p.c[0]>.35&&p.c[1]<.1&&p.c[2]<.1)p.c=[.24,.025,.02];return _dP(p)};
function ell(x,y,r,w,c,a){var p=null;for(var i=0;i<=26;i++){var t=i/26*6.283,q=[x+Math.cos(t)*r,y+Math.sin(t)*r*.5];if(p)R.line(p[0],p[1],q[0],q[1],w,c,a);p=q}}
var _dF=dFx;dFx=function(f,t){var k=(now()-f.s)/f.d;if(k>1)k=1;var s,i;
 if(f.k=='smk'){var x=f.x+f.vx*k*f.d/1000,y=f.y+f.vy*k*f.d/1000;s=isoH(x,y,f.z+k*.5);var r=f.r*(.6+1.5*ease(k));R.blob(s[0],s[1],r,r*.8,f.c,f.a*(1-k)*Math.min(1,k*8));return}
 if(f.k=='ring'){s=isoH(f.x,f.y);ell(s[0],s[1],20+ease(k)*f.r,1.2,f.c,(1-k)*.14);return}
 if(f.k=='mz'){s=isoH(f.x,f.y,f.z);var L=f.r*(1-k*.4),X=f.dx,Y=f.dy,a=1-k*k,W=L*.13*f.wd;R.blob(s[0]+X*L*.3,s[1]+Y*L*.3,L*.75,L*.6,f.c,a*.55,1);if(f.u){var hp=isoH(f.u.fx,f.u.fy,f.z*.8);R.blob(hp[0]+X*7,hp[1]+Y*7,20,40,[1.2,.72,.34],a*.34,1);f.wl.forEach(function(e){var q=isoH(e[0],e[1],1.1);R.blob(q[0],q[1],58,66,[1.1,.66,.3],a*.34*e[2],1)})}R.poly([s[0]-Y*W*.5,s[1]+X*W*.5,s[0]+X*L*.5-Y*W,s[1]+Y*L*.5+X*W,s[0]+X*L*1.25,s[1]+Y*L*1.25,s[0]+X*L*.5+Y*W,s[1]+Y*L*.5-X*W],[1,.86,.6],a*.75);return}
 if(f.k=='bolt'||f.k=='arc'){var u=f.u,PA,PB,sd=Math.floor(now()/38),nn=f.k=='bolt'?1:4;for(var g1=0;g1<nn;g1++){if(u){var a0=hs(g1,sd)*6.28,a3=a0+1.4+hs(g1,sd+7)*2;PA=isoH(u.fx,u.fy,.2+hs(g1,sd+1)*1.5);PB=isoH(u.fx,u.fy,.2+hs(g1,sd+2)*1.5);PA[0]+=Math.cos(a0)*24;PB[0]+=Math.cos(a3)*24}else{PA=isoH(f.a[0],f.a[1],f.za);PB=isoH(f.b[0],f.b[1],f.zb)}var pr=PA,st=u?4:10,am=u?9:16;for(i=1;i<=st;i++){var kk=i/st,nx=[PA[0]+(PB[0]-PA[0])*kk+(i<st?(hs(i+f.s%99,sd+g1)-.5)*am*2:0),PA[1]+(PB[1]-PA[1])*kk+(i<st?(hs(i+50+f.s%99,sd+g1)-.5)*am*2:0)];R.line(pr[0],pr[1],nx[0],nx[1],u?5:9,[.15,.5,.8],.30*(1-k));R.line(pr[0],pr[1],nx[0],nx[1],u?1.8:2.8,[.85,1,1],1-k*k);pr=nx}}return}
 if(f.k=='wipe'){var z0=isoH(f.a[0],f.a[1],1.2),z2=isoH(f.b[0],f.b[1],1.1),kz=Math.max(0,1-k*4);if(kz){R.line(z0[0],z0[1],z2[0],z2[1],20*kz,[1,1,1],.95);R.line(z0[0],z0[1]-9*kz,z2[0],z2[1]-9*kz,2.4,[.85,.24,.16],1);R.line(z0[0],z0[1]+9*kz,z2[0],z2[1]+9*kz,2.4,[.85,.24,.16],1)}return}
 if(f.k=='cut'){s=isoH(f.x,f.y,1.1);var cw=Math.sin(Math.min(1,k*1.4)*3.14)*f.w,cX=Math.cos(f.an)*f.r,cY=Math.sin(f.an)*f.r;R.poly([s[0]-cX,s[1]-cY,s[0]-cY/f.r*cw,s[1]+cX/f.r*cw,s[0]+cX,s[1]+cY,s[0]+cY/f.r*cw,s[1]-cX/f.r*cw],f.c,.35*(1-k));return}
 if(f.k=='imp'){s=isoH(f.x,f.y,f.z);R.blob(s[0],s[1],f.r*.5*(1+k),f.r*.5*(1+k),f.c,(1-k)*.35,1);return}
 if(f.k=='slash'){s=isoH(f.x,f.y,1.05);var P=null,e0=Math.max(0,k*1.7-.7),e1=Math.min(1,k*1.9);for(i=0;i<=12;i++){var m=e0+(e1-e0)*i/12,g=f.an+(m-.5)*2.7*f.sg,R0=f.r,w=Math.sin(i/12*3.14)*f.w*(1-k*.5),cx=Math.cos(g),cy=Math.sin(g)*.72,A1=[s[0]+cx*R0,s[1]+cy*R0,s[0]+cx*(R0-w),s[1]+cy*(R0-w)];if(P){R.poly([P[0]+(P[0]-s[0])*.05,P[1]+(P[1]-s[1])*.05,A1[0]+(A1[0]-s[0])*.05,A1[1]+(A1[1]-s[1])*.05,A1[2],A1[3],P[2],P[3]],[.03,.03,.04],0);R.poly([P[0],P[1],A1[0],A1[1],A1[2],A1[3],P[2],P[3]],f.c,(1-k)*.2)}P=A1}return}
 if(f.k=='pel'){if(k<0)return;var A2=isoH(f.a[0],f.a[1],f.za),B2=isoH(f.b[0],f.b[1],f.zb),q0=Math.max(0,k*1.5-.5),q1=Math.min(1,k*1.8),lx=function(t){return A2[0]+(B2[0]-A2[0])*t},ly=function(t){return A2[1]+(B2[1]-A2[1])*t};R.line(lx(0),ly(0),lx(q1),ly(q1),f.w*2.6,[.85,.84,.8],.10*(1-k));R.line(lx(q0),ly(q0),lx(q1),ly(q1),f.w,[1,.88,.66],.72*(1-k*k));return}
 return _dF(f,t)};

// ---------- характер оружия: k толчок камеры, r вспышка, g отсвет, sm дым, n дробин, w трассер, st стоп-кадр, rc отброс цели, cs гильза
var WX={pistol:{k:4,r:20,g:3,sm:1,n:1,w:2.6,st:40,rc:.16,cs:[.95,.72,.28]},smg:{k:2.5,r:17,g:2.6,sm:.6,n:1,w:2.2,st:16,rc:.09,cs:[.95,.72,.28]},shotgun:{k:10,r:32,g:5,sm:3,n:9,w:1.9,st:75,rc:.45,cs:[.78,.18,.12],late:360},rifle:{k:8,r:30,g:4.5,sm:2,n:1,w:3.4,st:75,rc:.30,cs:[.95,.72,.28],late:430},
 taser:{k:4,st:50,rc:.06},eraser:{k:8,st:80,rc:.14},spit:{k:2,st:20,rc:.10},fists:{st:45,rc:.14,r:58,w:12},punch:{st:34,rc:.14,r:58,w:12},knife:{st:44,rc:.10,r:72,w:9},pipe:{st:80,rc:.40,r:94,w:26,hv:1},baton:{st:60,rc:.16,r:82,w:15},blade:{st:60,rc:.16,r:92,w:24},heavy:{st:90,rc:.45,r:104,w:32,hv:1},melee:{st:44,rc:.16,r:74,w:16}};
function wx(w){return WX[w]||IT[w]&&WX[IT[w].sp]||WX.pistol}
// куда улетит пуля: до ближайшей стены за целью
function ray(b,d,L){for(var s=0,px=Math.round(b.x),py=Math.round(b.y);s<L;s+=.12){var x=b.x+d[0]*s,y=b.y+d[1]*s,cx=Math.round(x),cy=Math.round(y);if(!M.in(cx,cy))return{x:x,y:y};var i=cy*M.w+cx;if(M.wl[i]){var fx=px>cx,fy=py>cy;return{x:fx?cx+.14:x,y:fy&&!fx?cy+.14:y,i:i,f:fx?'x':fy?'y':0}}px=cx;py=cy}return{x:b.x+d[0]*L,y:b.y+d[1]*L}}
function mark(q,z,k,r){if(!q.f||q.i==null)return;if(FX.mkM!==M){FX.mkM=M;FX.mk={}}var m=FX.mk[q.i]=FX.mk[q.i]||[];if(m.length>13)m.shift();m.push({x:q.x,y:q.y,z:z,k:k,r:r,a:rnd(0,6)})}
function marks(i){var v=M.rv[i]*(1-M.ev[i]),L=.16;if(v<.1)return;[i,i+1,i-1,i+M.w,i-M.w].forEach(function(j){if(M.cl[j*3]!=null)L=Math.max(L,Math.min(1,M.cl[j*3]*.3+M.cl[j*3+1]*.5+M.cl[j*3+2]*.2))});FX.mk[i].forEach(function(m){if(m.z>M.hh[i])return;var p=isoH(m.x,m.y,m.z);if(m.k=='hole'){R.blob(p[0],p[1],m.r*2.6,m.r*2.6,[.72*L,.68*L,.60*L],.6*v);R.blob(p[0],p[1],m.r*1.3,m.r*1.3,[.02,.02,.02],v);for(var q=0;q<3;q++){var a=m.a+q*2.1;R.line(p[0],p[1],p[0]+Math.cos(a)*m.r*2.4,p[1]+Math.sin(a)*m.r*2.4,1,[.05,.05,.05],.7*v)}}else{var c=m.k=='ink'?[.02,.02,.04]:m.k=='human'?[.24*L,.02,.02]:[.9*L,.88*L,.8*L];for(q=0;q<4;q++)R.blob(p[0]+Math.cos(m.a+q*2)*m.r*q*.55,p[1]+Math.sin(m.a+q*2)*m.r*q*.5,m.r/(1+q*.4),m.r*1.1/(1+q*.4),c,.8*v);R.line(p[0],p[1],p[0]+1,p[1]+m.r*2.2,2.4,c,.7*v)}})}
var _tr=fxTracer;fxTracer=function(a,b,kind,hit){if(!on())return _tr(a,b,kind,hit);var d=dir(a,b),w=kind=='b'?wk(a):kind,c=wx(w),z=prn(a)?.35:a.crouch?.9:1.32,S=[a.x+d[0]*.5,a.y+d[1]*.5],ic=isoH(d[0],d[1]),il=Math.hypot(ic[0],ic[1])||1,i,B,q;FX.cur={a:a,t:b,d:d,gun:1,w:w};
 snd(w);a.rc={x:-d[0],y:-d[1],a:.05+c.k*.012,s:now(),d:240};
 if(kind!='b'){_tr(a,b,kind,hit);kick(d,-c.k);
  if(kind=='taser'){glow(a.x,a.y,2.8,[.4,.9,1.2],260);glow(b.x,b.y,3,[.4,.9,1.2],520);if(hit){sparks(b.x,b.y,1,d,18,[.6,1,1.2]);add({k:'arc',x:b.x,y:b.y,u:b,d:620})}for(i=0;i<3;i++)add({k:'bolt',x:1e3,y:1e3,a:S,b:hit?[b.x,b.y]:[b.x+rnd(-1,1),b.y+rnd(-1,1)],za:z,zb:1.1,d:150+i*70,sd:rnd(0,99)})}
  if(kind=='eraser'){FX.fl=Math.max(FX.fl,.12);FX.fc=[1,.98,.92];glow(b.x,b.y,3.4,[1,.9,.85],480);q=ray(b,d,hit?1.6:5);add({k:'wipe',x:a.x-.3,y:a.y-.3,a:S,b:[q.x,q.y],d:900});for(i=0;i<34;i++){var t=i/34;part(S[0]+(q.x-S[0])*t,S[1]+(q.y-S[1])*t,1.1,{vx:rnd(-.8,.8),vy:rnd(-.8,.8),vz:rnd(-.3,1.4),g:1.6,l:rnd(.6,1.5),s:rnd(2,6),c:i%6?[.97,.95,.9]:[.85,.27,.2],k:2})}}return}
 var big=c.k>=8;var wl=[],mx=Math.round(S[0]),my=Math.round(S[1]);for(i=-2;i<3;i++)for(q=-2;q<3;q++){var wi=(my+q)*M.w+mx+i,wd=Math.hypot(mx+i-S[0],my+q-S[1]);if(M.in(mx+i,my+q)&&M.wl[wi]&&M.vis[wi]&&wd<2.6)wl.push([mx+i,my+q,1-wd/2.8])}add({k:'mz',u:a,wl:wl,x:S[0],y:S[1],z:z,d:big?115:100,r:c.r*rnd(.88,1.14),dx:ic[0]/il,dy:ic[1]/il,wd:w=='shotgun'?1.8:1,c:[1.4,.9,.4]});glow(a.x+d[0],a.y+d[1],c.g,[1.25,.74,.3],big?260:190);
 var sd=w=='smg'?(FX.alt=-(FX.alt||1)):0;kick([d[0]-d[1]*sd*.6,d[1]+d[0]*sd*.6],-c.k);if(big){}
 for(i=0;i<c.sm*2;i++)smoke(S[0]+d[0]*i*.22+rnd(-.08,.08),S[1]+d[1]*i*.22+rnd(-.08,.08),z,(11+i*3)*(c.sm<1?.7:1),700+i*170,.30-i*.03);
 var shell=function(){if(!on()||!M)return;var vx=-d[1]*rnd(1,1.9)-d[0]*.5,vy=d[0]*rnd(1,1.9)-d[1]*.5,vz=rnd(1.8,2.8),tt=(vz+Math.sqrt(vz*vz+16*z))/8;part(a.x,a.y,z,{vx:vx,vy:vy,vz:vz,g:8,l:tt,s:c.late?4:3,c:c.cs,k:5});if(FX.shM!==M){FX.shM=M;FX.sh=[]}if(FX.sh.length>80)FX.sh.shift();FX.sh.push({x:a.x+vx*tt,y:a.y+vy*tt,s:now()+tt*1000,a:rnd(0,3),c:c.cs,w:c.late?3.6:2.6});setTimeout(function(){HS.play('shell',c.late&&w=='shotgun'?.10:.13)},tt*1000)};if(c.late)setTimeout(shell,c.late);else shell();
 var D=dist(a,b),hs0=c.n>1?.2:.08;for(i=0;i<c.n;i++){var miss=c.n>1?i%2==1||!hit:!hit,sp=c.n>1?.06*D+.10:.30;B={x:b.x+(miss?rnd(-sp,sp):rnd(-hs0,hs0)),y:b.y+(miss?rnd(-sp,sp):rnd(-hs0,hs0))};var zb=c.n>1?rnd(.6,1.7):hit?1.1:rnd(.7,1.8);
  if(miss||w=='rifle')q=ray(B,d,miss?6:2.4);else q=B;add({k:'pel',x:1e3,y:1e3,a:S,b:[q.x,q.y],za:z,zb:zb,d:c.n>1?115:105,w:c.w*.8});
  if(miss||q.i!=null)setTimeout((function(q,zb,i,MM){return function(){if(!on()||M!==MM)return;if(q.i!=null){mark(q,zb,'hole',c.n>1?2.2:w=='rifle'?4:3);sparks(q.x,q.y,zb,[-d[0],-d[1]],c.n>1?3:8,[1,.8,.45]);smoke(q.x,q.y,zb,c.n>1?8:13,650,.34,[.74,.70,.62]);for(var e=0;e<(c.n>1?1:4);e++)part(q.x,q.y,zb,{vx:-d[0]*rnd(.5,2)+rnd(-.6,.6),vy:-d[1]*rnd(.5,2)+rnd(-.6,.6),vz:rnd(0,1.6),g:7,l:rnd(.6,1.2),s:rnd(2,3.6),c:[.62,.58,.5]})}
   else if(M.decals.length<240&&i%3==0)M.decals.push({x:q.x,y:q.y,t:'dust',s:.3,a:rnd(0,6)})}})(q,zb,i,M),70)}};
function sparks(x,y,z,d,n,c){for(var i=0;i<n;i++)part(x,y,z,{vx:d[0]*rnd(1,4)+rnd(-2,2),vy:d[1]*rnd(1,4)+rnd(-2,2),vz:rnd(.5,4),g:9,l:rnd(.25,.55),s:rnd(1.4,2.6),c:c,k:6})}

// ---------- попадание
var _bl=fxBlood;fxBlood=function(u,sn){_bl(u,sn);if(!on())return;var c=FX.cur&&FX.cur.t===u?FX.cur:null,d=c?c.d:[rnd(-1,1),rnd(-1,1)],i,pc=sn=='paper',ink=sn=='ink'||sn=='spit';
 add({k:'imp',x:u.x-d[0]*.15,y:u.y-d[1]*.15,z:1.1,d:150,r:c&&!c.gun?30:24,an:rnd(0,6),c:sn=='metal'?[1.3,.9,.4]:[1,.9,.7],lc:ink?[.03,.03,.05]:[1,.96,.84]});if(c&&c.gun)smoke(u.x-d[0]*.15,u.y-d[1]*.15,1.1,c.w=='shotgun'?17:11,460,.34,ink?[.05,.05,.08]:[.74,.70,.62]);
 if(sn=='metal'||sn=='heavy')sparks(u.x,u.y,1.1,d,12,[1,.8,.4]);
 for(i=0;i<(pc?14:9);i++)part(u.x,u.y,rnd(.8,1.4),{vx:d[0]*rnd(1.5,5)+rnd(-.8,.8),vy:d[1]*rnd(1.5,5)+rnd(-.8,.8),vz:rnd(.3,2.4),g:pc?2.4:7,l:rnd(.5,1.1),s:pc?rnd(3,7):rnd(2,4.5),c:pc?[.93,.91,.83]:ink?[.03,.03,.06]:sn=='metal'?[.5,.5,.5]:[.45,.05,.04],k:pc?2:0});
 if((ink||pc)&&M.decals.length<240)M.decals.push({x:u.x+d[0]*.8,y:u.y+d[1]*.8,t:pc?'page':'ink',s:rnd(.3,.6),a:rnd(0,6)})};
var _bl2=fxBlood;fxBlood=function(u,sn){_bl2(u,sn);if(!on())return;var c=FX.cur&&FX.cur.t===u?FX.cur:null;hitSnd(sn);if(!c)return;var w=c.w,x=wx(w),q=ray(u,c.d,2.2),k=sn=='paper'?'paper':sn=='ink'||sn=='spit'?'ink':sn=='human'?'human':0;if(q.i!=null&&k)for(var i=0;i<(x.st>60?3:1);i++)mark({x:q.x+(q.f=='y'?rnd(-.3,.3):0),y:q.y+(q.f=='x'?rnd(-.3,.3):0),i:q.i,f:q.f},rnd(.6,1.6),k,rnd(5,10));
 if(!c.gun){var p=isoH(c.d[0],c.d[1]),an=Math.atan2(p[1],p[0]);if(w=='knife'||w=='blade'){add({k:'cut',x:u.x,y:u.y,d:190,r:w=='blade'?86:62,w:w=='blade'?9:5,an:an-1.1,c:w=='blade'?[.03,.03,.06]:[1,.98,.92]});if(w=='blade')for(i=0;i<12;i++)part(u.x,u.y,1.2,{vx:c.d[0]*rnd(1,4)+rnd(-1.4,1.4),vy:c.d[1]*rnd(1,4)+rnd(-1.4,1.4),vz:rnd(.5,3),g:7,l:rnd(.6,1.1),s:rnd(3,6),c:[.03,.03,.06]})}else if(x.hv){for(i=0;i<5;i++)smoke(u.x+rnd(-.3,.3),u.y+rnd(-.3,.3),.1,16,600,.35)}}
 else if(w=='shotgun'||w=='rifle')for(i=0;i<12;i++)part(u.x+c.d[0]*.3,u.y+c.d[1]*.3,rnd(.8,1.4),{vx:c.d[0]*rnd(3,8)+rnd(-1,1),vy:c.d[1]*rnd(3,8)+rnd(-1,1),vz:rnd(0,2.4),g:6,l:rnd(.4,.9),s:rnd(3,7),c:k=='paper'?[.95,.93,.86]:k=='ink'?[.03,.03,.06]:k?[.4,.04,.03]:[.6,.6,.6],k:k=='paper'?2:0})};
var _hurt=hurt;hurt=function(t,n,a,o){if(!on()||t.dead)return _hurt(t,n,a,o);var h0=t.hp,d=a&&a!==t?dir(a,t):[0,0];FX.crit=o&&o.crit;FX.hd=d;try{var r=_hurt(t,n,a,o)}finally{FX.crit=0;FX.hd=null}var k=Math.max(0,h0-t.hp),big=o&&o.crit||t.dead;if(k>0||t.dead){var f=Math.min(1,k/24);var cw=a&&FX.cur&&FX.cur.a===a?wx(FX.cur.w):WX.pistol,bs=isBig(t)||t.e&&t.e.boss?.35:1;if(a){t.rc={x:d[0],y:d[1],a:Math.max(.06*bs,Math.min(.3,cw.rc*.66*bs)),s:now(),d:cw.rc>.25?270:180};kick(d,FX.cur&&FX.cur.gun?2+5*f:5+cw.st*.09)}if(big&&n&&FX.cur&&!FX.cur.gun)HS.play('body',.5);if(t===H){FX.fl=Math.max(FX.fl,(.04+.08*f));FX.fc=[.7,.1,.06]}}return r};
var _die=die;die=function(t,a){var was=t.dead;_die(t,a);if(!on()||was||!t.dead||t===H)return;var sn=t.e?t.e.sn:'human',h=t.sc>1.2?.8:1.6,ink=sn=='ink';var W=FX.cur&&FX.cur.t===t?FX.cur.w:0,cd=FX.cur&&W?FX.cur.d:[0,0],DK={eraser:620};if(DK[W]&&!calm())t.dk={w:W,s:now(),d:DK[W],x:cd[0],y:cd[1]};if(W=='shotgun'||W=='pipe')for(var j=0;j<8;j++)part(t.x,t.y,rnd(.4,1.6),{vx:cd[0]*rnd(3,9)+rnd(-1.5,1.5),vy:cd[1]*rnd(3,9)+rnd(-1.5,1.5),vz:rnd(.5,3.5),g:3,l:rnd(.6,1.3),s:rnd(4,9),c:ink?[.03,.03,.06]:sn=='human'?[.3,.29,.27]:[.95,.93,.86],k:ink?0:2});0;
 for(var i=0;i<8;i++)part(t.x+rnd(-.25,.25),t.y+rnd(-.25,.25),rnd(.1,h),{vx:rnd(-1.3,1.3),vy:rnd(-1.3,1.3),vz:rnd(.2,2.6),g:ink?7:1.4,l:rnd(.7,1.7),s:rnd(3,7),c:ink?[.03,.03,.06]:sn=='human'?[.3,.29,.27]:[.95,.93,.86],k:ink?0:2});
 smoke(t.x,t.y,.3,26,900,.3)};

// ---------- ближний бой: дуга клинка и выпад
var _att=attack;attack=function(a,t,o){if(a===H&&T.mode=='c'&&wdef(a).melee)H.m3u=1;if(on()){var w=wdef(a),d=dir(a,t);FX.cur={a:a,t:t,d:d,gun:!w.melee,w:w.id};if(w.melee){var id=isBig(a)?'heavy':WX[w.id]?w.id:/^k_/.test(w.id)?w.sp:a===H?'fists':w.kb?'heavy':'melee',c=WX[id],hv=c.hv;FX.cur.w=id;a.lg={x:d[0],y:d[1],a:Math.min(.6,dist(a,t)*(hv?.22:.18)),s:now()+60,d:460};var p=isoH(d[0],d[1]),an=Math.atan2(p[1],p[0]);
  setTimeout(function(){if(!on()||!M)return;add({k:'slash',x:a.x+d[0]*.35,y:a.y+d[1]*.35,d:hv?270:190,r:c.r,w:c.w,an:an,sg:Math.random()<.5?-1:1,c:id=='blade'?[.05,.05,.09]:id=='baton'?[.6,1,1.1]:[1,.97,.88]});if(id=='baton'){glow(t.x,t.y,2.4,[.4,.9,1.2],260);sparks(t.x,t.y,1.1,d,10,[.6,1,1.2])}snd('sw_'+(hv?'hv':'lt'))},140)}}return _att(a,t,o)};

// ---------- взрыв
var _boom=fxBoom;fxBoom=function(x,y,r,fl){_boom(x,y,r,fl);if(!on())return;snd(fl?'fl':'boom');var i,q;glow(x,y,r*2.6,fl?[1.3,1.3,1.4]:[1.5,.75,.25],fl?600:520);FX.fl=fl?.4:.16;FX.fc=fl?[1,1,1]:[1,.86,.62];punch(.05);
 if(fl)return;for(i=0;i<16;i++){q=rnd(0,6.28);smoke(x+Math.cos(q)*rnd(0,r*.7),y+Math.sin(q)*rnd(0,r*.7),rnd(.1,1.4),rnd(26,54),rnd(900,2000),.42,i%3?[.2,.19,.18]:[.45,.42,.38])}
 sparks(x,y,.5,[0,0],26,[1,.7,.25]);for(i=0;i<6;i++)M.decals.push({x:x+rnd(-.7,.7),y:y+rnd(-.7,.7),t:'dust',s:rnd(1,2.2),a:0})};

// ---------- цифры урона
var _flt=flt;flt=function(u,t,c,big){if(!on())return _flt(u,t,c,big);var m=/^−\d/.test(t);FX.num=FX.num.slice(-14);var nr=FX.num.filter(function(f){return f.u===u&&now()-f.s<700}).length;FX.num.push({u:u,x:u.fx!=null?u.fx:u.x,y:u.fy!=null?u.fy:u.y,z:u.e&&u.e.tall?u.e.tall+.05:u.sc>1.2?1.05:u.at=='lastik'?2.55:prn(u)?.8:u.crouch?1.5:2,w:Math.max(44,Math.min(92,26+(u.max||0)*.8)),t:t,c:m?(u.team?'#ece4d2':'#dc9583'):'#c9c4b6',b:m&&(FX.crit||big),m:m,s:now(),i:nr})};
function num(t){FX.num=FX.num.filter(function(f){var k=(t-f.s)/1100;if(k>1)return false;var p=cell2scr(f.x,f.y,f.z);ox.save();ox.globalAlpha=Math.min(1,k*9,(1-k)*2.5)*.95;ox.font=(f.m?'600 '+(f.b?20:17):'500 13')+'px Narrow';ox.textAlign='left';ox.lineJoin='round';ox.lineWidth=2.5;ox.strokeStyle='rgba(8,12,14,.75)';var X=p[0]+f.w/2+12,Y=p[1]+34-14*ease(k)+f.i*18;ox.strokeText(f.t,X,Y);ox.fillStyle=f.c;ox.fillText(f.t,X,Y);ox.restore();return true})}

// ---------- полоски здоровья и прицел: свои вместо стандартных
function t0n(){return performance.now()}
function plate(u,t){var hh=u.e&&u.e.tall||u.sc>1.2&&1.05||(u.at=='lastik'?2.5:prn(u)?.75:u.crouch?1.45:1.95),p=cell2scr(u.fx,u.fy,(u.z||0)+hh+.05),w=Math.max(44,Math.min(92,26+u.max*.8)),k=Math.max(0,u.hp/u.max),x=Math.round(p[0]-w/2),y=Math.round(p[1]),hv=V.hovU===u&&V.hit;
 FX.pl.forEach(function(o){if(Math.abs(o[0]-p[0])<(o[2]+w)/2&&Math.abs(o[1]-y)<12)y=o[1]-13});FX.pl.push([p[0],y,w]);var nm=0;FX.num.forEach(function(f){if(f.u===u)nm=Math.max(nm,1100-(t0n()-f.s))});
 u.hb=u.hb==null?k:u.hb+(k-u.hb)*.07;ox.fillStyle='rgba(6,10,12,.88)';ox.fillRect(x-2,y-2,w+4,10);ox.fillStyle='#f4ecd8';ox.fillRect(x,y,w*u.hb,6);ox.fillStyle=u.team?'#e04b34':'#58c4bb';ox.fillRect(x,y,w*k,6);ox.fillStyle='rgba(255,255,255,.22)';ox.fillRect(x,y,w*k,2);
 var m=hv&&V.hit.d?[0,V.hit.d,V.hit.d]:null;if(m){var lo=Math.max(0,u.hp-m[1])/u.max,hi=Math.max(0,u.hp-m[2])/u.max;ox.globalAlpha=.55+.4*Math.sin(t/120);ox.fillStyle='#ffd98a';ox.fillRect(x+w*lo,y,w*(k-lo),6);ox.globalAlpha*=.5;ox.fillRect(x+w*hi,y,w*(lo-hi),6);ox.globalAlpha=1}
 ox.fillStyle='rgba(6,10,12,.7)';for(var i=10;i<u.max;i+=10)ox.fillRect(Math.round(x+w*i/u.max),y,1,6);
 if(u.supp){var bx=p[0]+w/2+(u.ow?32:12);ox.strokeStyle='rgba(6,10,12,.85)';ox.lineCap='round';for(var bl=5;bl>1;bl-=3){ox.lineWidth=bl;if(bl==2)ox.strokeStyle='#f0cd88';ox.beginPath();ox.moveTo(bx-5,y-3);ox.lineTo(bx,y+1);ox.lineTo(bx+5,y-3);ox.moveTo(bx-5,y+3);ox.lineTo(bx,y+7);ox.lineTo(bx+5,y+3);ox.stroke()}}
 var ty=y-7,tl=MOB?(innerWidth>innerHeight?86:126):Math.abs(p[0]-innerWidth/2)<300?176:104;if(hv&&ty-46<tl)ty=Math.max(y+44,tl+46);if(hv&&nm>500){}else if(hv){var b=V.hit,c=b.p>=65?'#a8e8a0':b.p>=40?'#ffc95e':'#ff8268';FX.hvt=[b.t+(m&&+m[1]>=u.hp&&!nm?' · добьёт':''),b.d?'−'+b.d:b.no||'0',c,p[0],ty,b.d?32:20]}
 else if(u.open)txt('раскрыт ×1,5',p[0],ty,'#a8e0a0',14);else if(u.team&&!u.al)txt(u.sleep?'спит':u.inv?'ищет':'не видит',p[0],ty,u.inv?'#ffc95e':'#a9cbdc',15);else{var ss=[];if(u.sst||u.stun>=3)ss.push('оглушён');if(u.drop)ss.push('без оружия');else if(u.arms>0)ss.push('слабая рука');if(u.legs>0)ss.push('хромает');if(ss.length)txt(ss.join(' · '),p[0],ty,'#e6d9a8',14)}
 if(u.ow){ox.strokeStyle='#f0a23a';ox.lineWidth=2;ox.beginPath();ox.ellipse(p[0]+w/2+13,y+3,8,4.6,0,0,7);ox.stroke();ox.beginPath();ox.arc(p[0]+w/2+13,y+3,2,0,7);ox.stroke()}}
var _ovl=ovl,lowC=null;ovl=function(t){if(!on())return _ovl(t);var L=T.mode=='c'&&!V.cine?M.units.filter(function(u){return !u.dead&&!u.npc&&u.av>=.4}):[],A=L.map(function(u){return u.av});L.forEach(function(u){u.av=0});try{_ovl(t)}finally{L.forEach(function(u,i){u.av=A[i]})}
 var lw=!M.base&&H.hp<H.max*.3&&!T.over;if(lw!==lowC){lowC=lw;document.body.classList.toggle('low',lw)}if(V.cine||!ox)return;var N=now();FX.pl=[];FX.hvt=null;L.sort(function(a,b){return(V.hovU===b)-(V.hovU===a)||(b.fx+b.fy)-(a.fx+a.fy)});L.forEach(function(u){plate(u,N)});num(N)};

// ---------- погода слоя
var OUT={f_asphalt:1,f_grass:1,f_dirt:1};
function wrap(v,c,P){var m=(v-c)%P;if(m<0)m+=P;return c-P/2+m}
function cellAt(X,Y){var a=X/TW,b=Y/TH,x=Math.round((a+b)/2),y=Math.round((b-a)/2);return M.in(x,y)?y*M.w+x:-1}
function thn(){for(var k in THEME)if(THEME[k]===M.th)return k;return ''}
function weather(t){if(M.base||M.pw===0)return;if(FX.thM!==M){FX.thM=M;FX.th=thn()}var th=FX.th,z=R.cam.z,w=R.W/z+260,h=R.H/z+260,cx=R.cam.x,cy=R.cam.y,i,X,Y,j,k,q=RM&&RM.matches?.4:1,wd=M.rule=='wind'&&M.wdir?isoH(M.wdir[0],M.wdir[1]):null,wx=wd?wd[0]/TW:.12,wy=wd?wd[1]/TH:0;
 function vis(j){return j<0?0:M.rv[j]*(1-M.ev[j])}
 // туман и пар: крупные мягкие пятна
 var fog={yard:[[.42,.55,.72],.10],hospital:[[.42,.66,.52],.08],factory:[[.72,.58,.42],.07],metro:[[.5,.52,.56],.08],archive:[[.10,.12,.16],.22]}[th];
 if(fog)for(i=0;i<9*q;i++){X=wrap(hs(i,1)*4000+t*(9+i*3)*(wx||.3)*3,cx,w+500);Y=wrap(hs(i,2)*4000+t*(3+i%3)+t*wy*20,cy,h+300);k=vis(cellAt(X,Y));if(k>.03)R.blob(X,Y,230+i*16,95+i*7,fog[0],fog[1]*k*(.7+.3*Math.sin(t*.4+i)))}
 if(th=='yard')for(i=0;i<95*q;i++){var per=.5+hs(i,3)*.25,f=t/per+hs(i,4),n=Math.floor(f),p=f-n;X=wrap(hs(i,n%997)*5000,cx,w);Y=wrap(hs(i+500,n%997)*5000,cy,h);j=cellAt(X,Y);if(j>=0&&M.f[j]&&!OUT[M.f[j]])continue;k=vis(j);var hz=(1-p/.8)*340;if(p<.8){R.line(X-hz*(.1+wx*.35),Y-hz-24,X-hz*(.1+wx*.35)+2.5,Y-hz,1.3,k>.3?[.72,.82,.95]:[.05,.06,.09],k>.3?.42:.16)}else if(k>.3){var e=(p-.8)/.2;R.blob(X,Y,4+e*10,2+e*5,[.7,.8,.92],.4*(1-e),1)}}
 if(th=='factory'){for(i=0;i<16*q;i++){per=2.2+hs(i,5)*2;f=t/per+hs(i,6);n=Math.floor(f);p=f-n;X=wrap(hs(i,n%991)*5000,cx,w);Y=wrap(hs(i+70,n%991)*5000,cy,h);k=vis(cellAt(X,Y));if(k<.2)continue;if(i%4==0){R.blob(X+Math.sin(p*5+i)*10,Y-p*120,26+p*60,20+p*42,[.78,.72,.64],.16*k*Math.sin(p*3.14))}else{var up=M.rule=='light'?-1:1,yy=Y-(up>0?(1-p)*220:p*220);R.blob(X+Math.sin(p*9+i)*7,yy,2.6,2.6,[1.4,.62,.18],k*Math.sin(p*3.14),1)}}}
 if(th=='archive'||th=='hospital'||th=='metro')for(i=0;i<26*q;i++){X=wrap(hs(i,7)*4000+Math.sin(t*.7+i)*26+t*wx*60,cx,w);Y=wrap(hs(i,8)*4000+t*(16+i%5*5),cy,h);k=vis(cellAt(X,Y));if(k<.15)continue;if(i%4==0){var a=t*1.4+i*2,c=Math.cos(a)*6,s=Math.sin(a)*4;R.poly([X-c,Y-s,X+s*1.4,Y-c*.5,X+c,Y+s,X-s*1.4,Y+c*.5],th=='hospital'?[.70,.82,.72]:[.82,.79,.7],.6*k)}else R.blob(X,Y,2,2,[.95,.93,.85],.35*k,1)}
 if(th=='final')for(i=0;i<34*q;i++){X=wrap(hs(i,9)*4000+Math.sin(t*.6+i)*40,cx,w);Y=wrap(hs(i,10)*4000-t*(14+i%6*6),cy,h);a=t*(.8+i%3*.5)+i;c=Math.cos(a)*(3+i%5*1.6);s=Math.sin(a)*(2+i%4*1.2);R.poly([X-c+1,Y-s+2,X+s*1.4+1,Y-c*.5+2,X+c+1,Y+s+2,X-s*1.4+1,Y+c*.5+2],[.2,.18,.16],.22);R.poly([X-c,Y-s,X+s*1.4,Y-c*.5,X+c,Y+s,X-s*1.4,Y+c*.5],i%9?[1,.985,.94]:[.85,.27,.18],.9)}
 // правила слоя
 if(wd)for(i=0;i<34*q;i++){var sp=260+hs(i,11)*260,dl=Math.hypot(wd[0],wd[1]),ux=wd[0]/dl,uy=wd[1]/dl;X=wrap(hs(i,12)*4000+t*sp*ux,cx,w);Y=wrap(hs(i,13)*4000+t*sp*uy,cy,h);k=vis(cellAt(X,Y));if(k<.1)continue;if(i%4)R.line(X,Y,X-ux*(34+i%5*12),Y-uy*(34+i%5*12),1.5,[.9,.92,.88],.30*k);else{a=t*6+i;c=Math.cos(a)*9;s=Math.sin(a)*6;R.poly([X-c,Y-s,X+s*1.3,Y-c*.6,X+c,Y+s,X-s*1.3,Y+c*.6],[.88,.86,.78],.85*k)}}
 if(M.rule=='rise')for(i=0;i<22*q;i++){per=2+hs(i,14)*2;f=t/per+hs(i,15);n=Math.floor(f);p=f-n;X=wrap(hs(i,n%983)*5000,cx,w);Y=wrap(hs(i+90,n%983)*5000,cy,h);k=vis(cellAt(X,Y));if(k>.2)R.line(X+Math.sin(p*6+i)*5,Y-p*110,X+Math.sin(p*6+i+.6)*5,Y-p*110-20,1.6,[.76,.54,.92],.65*k*Math.sin(p*3.14))}
 if(M.rule=='hunger'){var hp=isoH(H.fx,H.fy,.8);for(i=0;i<20*q;i++){per=1.5+hs(i,16);f=t/per+hs(i,17);n=Math.floor(f);p=f-n;a=hs(i,n%977)*6.28;var rr=(1-p)*330+40;X=hp[0]+Math.cos(a+p)*rr;Y=hp[1]+Math.sin(a+p)*rr*.55;R.blob(X,Y,2.6,2.6,[1.3,.6,.3],.7*Math.sin(p*3.14),1)}}
 if(M.rule=='lie'){n=Math.floor(t/3.2);p=t/3.2-n;if(p<.07){Y=cy+(hs(n,21)-.5)*h*.8;R.poly([cx-w,Y,cx+w,Y,cx+w,Y+7,cx-w,Y+7],[.62,.95,.74],.35);R.poly([cx-w,Y+22,cx+w,Y+22,cx+w,Y+24,cx-w,Y+24],[.62,.95,.74],.4)}}}

// ---------- переходы
var _fade=UI.fade;UI.fade=function(o,w){if(!o&&w&&!FAST&&!calm())FX.z0=now();return _fade(o,w)};
var _sc=startCombat;startCombat=function(){if(on()&&T.mode!='c'&&!T.over&&!M.base)punch(.06);return _sc()};
var _tm=0;setInterval(function(){if(!G||!M||T.mode!='c'||FAST)return;var b=document.getElementById('bend');document.body.classList.toggle('mine',!!(b&&b.classList.contains('on')))},150);
})();
