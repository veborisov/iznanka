'use strict';
var ATL={props:null},G=null,M=null,H=null,UI={},FAST=false;
var DIRV=[[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]];
function dirOf(dx,dy){var a=Math.atan2(dy,dx),k=Math.round(a/(Math.PI/4));return {'0':1,'1':0,'2':7,'3':6,'4':5,'-4':5,'-3':4,'-2':3,'-1':2}[k]}
function dist(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))+Math.min(Math.abs(a.x-b.x),Math.abs(a.y-b.y))*.35}
function adj(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))<=1}
function rnd(a,b){return a+Math.random()*(b-a)}function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}function chance(p){return Math.random()*100<p}
function wait(ms){return FAST?Promise.resolve():new Promise(function(r){setTimeout(r,ms)})}
function el(i){return document.getElementById(i)}
// ---------- состояние игры
function newItem(id,q,o){var t=IT[id],i={id:id,q:q||1};if(t.layer&&G)i.r=G.runs;if(t.k=='w'||t.k=='a')i.dur=100;if(t.layer){i.dur=100;i.melt=1}if(t.mag)i.am=t.mag;for(var k in o||{})i[k]=o[k];if(i.dur!=null)i.dur=100;return i}
function newGame(){return optTo({v:1,dif:window.DIF0==null?1:window.DIF0,sex:'m',step:'t0',offers:null,day:1,runs:0,week:0,money:60,debt:0,xp:0,lvl:1,pts:0,perks:{},imps:{},impOff:0,hp:60,flags:{},done:{},echo:null,seed:Math.random()*1e9|0,stash:[newItem('medkit')],inv:[],eq:{a:newItem('jacket'),w:[newItem('knife'),null],cur:0},quick:['medkit','stim','flash','frag'],stats:{kills:0,runs:0,fails:0,time:0},talk:{},log:[],tut:{},vol:{m:.5,s:.8},t0:Date.now()})}
// сумма свойств надетого (gear.js)
function gx(k){return window.GEAR&&G&&SH.eq?GEAR.sum(k):0}
function cap(){return 18+(SH.perks.p5?6:0)+gx('cap')}
// квестовая вещь и предмет заказа всегда лежат у героя, остальное — у того, кто выбран
function bagOf(id){return IT[id]&&IT[id].k=='q'||M&&!M.base&&M.c0&&M.c0.goal==id?G.inv:SH.inv}
function count(id){var n=0;bagOf(id).forEach(function(i){if(i.id==id)n+=i.q});return n}
function addItem(id,q,o){var t=IT[id],it=typeof id=='string'?newItem(id,q,o):id;if(typeof id!='string'){t=IT[it.id]}var B=bagOf(it.id);
 if(t.st||t.k=='c'){for(var i=0;i<B.length;i++)if(B[i].id==it.id){B[i].q+=it.q;return true}}
 if(B===SH.inv&&B.length>=cap()&&t.k!='q')return false;B.push(it);return true}
function takeItem(id,q){q=q||1;var B=bagOf(id);for(var i=0;i<B.length;i++)if(B[i].id==id){if(B[i].q<q)return false;B[i].q-=q;if(B[i].q<=0)B.splice(i,1);return true}return false}
function hpMax(){return (SH.hp0||60)+(SH.lvl-1)*6+(SH.perks.m2?15:0)+gx('hp')}
function impOn(k){return !!(SH.imps[k]&&!G.impOff&&!(M&&M.rule=='dark'))}
function curW(){var i=SH.eq.w[SH.eq.cur];return i||null}
function wdef(u){if(mine(u)){var e=sheet(u).eq,i=e.w[e.cur];return i?(window.GEAR?GEAR.wd(i):IT[i.id]):IT.fists}return u.wd}
function heroArm(){var a=SH.eq.a;return (a?IT[a.id].arm:0)+(impOn('shell')?3:0)+gx('arm')}
function armOf(u){return mine(u)?as(u,heroArm):u.arm||0}
function heroLook(g){g=g||G;var a=g.eq.a,l=a?IT[a.id].lk:'hero';return g.sex=='f'?l.replace('hero','hera'):l}
function price(i){var t=IT[i.id];return Math.max(1,Math.round((t.price||0)*(i.rr==3?2.4:i.rr==2?1.5:1)*(1+.12*(i.up||0))*i.q))}
function gainXp(n){squad().forEach(function(u){as(u,function(){gain1(n)})})}
function gain1(n){n=Math.round(n*(1+gx('xp')/100));SH.xp+=n;while(SH.xp>=XPL(SH.lvl)){SH.xp-=XPL(SH.lvl);SH.lvl++;SH.pts++;if(H){H.max=hpMax();if(!H.down)H.hp=Math.min(H.max,H.hp+12)}UI.toast&&UI.toast((H&&H.sq?un(H)+': уровень ':'Уровень ')+SH.lvl+'. Можно взять умение (K)','lvl');SND.play('level')}}
// настройки живут отдельно от сохранения: их не сбрасывает новая игра
var OPT;
function optTo(g){if(OPT){g.vol={m:OPT.vol.m,s:OPT.vol.s,a:OPT.vol.a};['noshake','notut','tap1','esp','big','q'].forEach(function(k){g[k]=OPT[k]})}return g}
function optSave(){OPT={vol:{m:G.vol.m,s:G.vol.s,a:G.vol.a==null?.7:G.vol.a},noshake:G.noshake?1:0,notut:G.notut?1:0,tap1:G.tap1?1:0,esp:G.esp|0,big:G.big?1:0,q:G.q|0};try{localStorage.setItem('iznanka_opt',JSON.stringify(OPT))}catch(e){}}
function optLoad(){var o=null;try{o=JSON.parse(localStorage.getItem('iznanka_opt'))}catch(e){}if(!o||!o.vol)o=load()||{};var v=o.vol||{};OPT={vol:{m:v.m>=0?+v.m:.5,s:v.s>=0?+v.s:.8,a:v.a>=0?+v.a:.7},noshake:o.noshake?1:0,notut:o.notut?1:0,tap1:o.tap1?1:0,esp:o.esp==1||o.esp==2?o.esp:0,big:o.big?1:0,q:o.q==1||o.q==2?o.q:0}}
// скорость чужого хода из настроек: обычная, быстрая, медленная
function foeK(){return G&&T.mode=='c'&&T.phase=='e'?[1,.5,1.6][G.esp|0]:1}
function save(slot,force){if(!G||M&&!M.base&&!slot&&!force)return;G.stats.time+=(Date.now()-G.t0)/1000;G.t0=Date.now();keep(slot,JSON.stringify(G))}
// финал пройден: отдельный флаг, «Новая игра» его не стирает; открывает вторую часть комикса
function finMark(e){try{if(e||!localStorage.getItem('iznanka_fin'))localStorage.setItem('iznanka_fin',e||'1')}catch(x){}}
// старые сохранения: вещи Эха возвращаются в шкаф, импланты включены, заказы раздаются заново
function calmSave(s){s.col=s.col&&typeof s.col=='object'&&!Array.isArray(s.col)?s.col:Array.isArray(s.col)?s.col.reduce(function(a,k){a[k]=1;return a},{}):{};SQ.clean(s);var ok=function(i){return i&&IT[i.id]};s.stash=(s.stash||[]).filter(ok);s.inv=(s.inv||[]).filter(ok);if(!ok(s.eq.a))s.eq.a=null;s.eq.w=[0,1].map(function(k){return ok(s.eq.w[k])?s.eq.w[k]:null});if(s.eq.g)Object.keys(s.eq.g).forEach(function(k){if(!ok(s.eq.g[k]))s.eq.g[k]=null});if(s.echo){s.stash=(s.stash||[]).concat(s.echo);s.echo=null}s.impOff=0;s.sf=null;if(s.offers)s.offers.forEach(function(o){if(o.k=='kills')o.k='pick'});(s.stash||[]).concat(s.inv||[],s.eq.w,[s.eq.a]).forEach(function(i){if(i&&i.dur!=null)i.dur=100})}
// запись с проверкой; раз в пять минут прежнее целое сохранение уходит в запасное. STALE — игру продолжили в другой вкладке, старая её не затирает
var STALE=0,bakT=0,saveBad=0;
function keep(slot,s){var K=GAME.saveKey,ok=0;if(window.STALE)return 0;if(!slot&&Date.now()-bakT>3e5)try{var o=localStorage.getItem(K);if(good(o)){localStorage.setItem(K+'_b',o);bakT=Date.now()}}catch(e){}
 for(var k=0;k<2&&!ok;k++)try{localStorage.setItem(K+(slot||''),s);ok=localStorage.getItem(K+(slot||''))===s}catch(e){try{localStorage.removeItem(K+'_b')}catch(x){}}
 if(ok)saveBad=0;else if(!slot&&!saveBad){saveBad=1;window.UI&&UI.toast&&UI.toast('Сохранение не записалось: у браузера нет места или закрыта память. Сделайте копию: меню → «Копия сохранения»','bad')}return ok}
function good(t){try{var s=JSON.parse(t);return s&&s.v==1&&s.eq&&Array.isArray(s.eq.w)&&s.flags?s:null}catch(e){return null}}
function raw(){var K=GAME.saveKey,t=null;try{t=localStorage.getItem(K);if(t!=null&&!good(t)){var b=localStorage.getItem(K+'_b');if(good(b)){console.warn('сохранение испорчено, взято запасное');return b}}}catch(e){}return t}
function load(){try{var s=JSON.parse(raw());if(s&&s.v==1){if(s.step=='end')finMark();calmSave(s);s.t0=Date.now();return optTo(s)}}catch(e){}return null}
optLoad();
// ---------- линии и обзор
function opq(x,y){return !M.in(x,y)||M.o[y*M.w+x]}
function line(x0,y0,x1,y1){var hz=M.hz,hi=hz&&((M.in(x0,y0)?hz[y0*M.w+x0]:0)>.7||(M.in(x1,y1)?hz[y1*M.w+x1]:0)>.7);var dx=x1-x0,dy=y1-y0,n=Math.max(Math.abs(dx),Math.abs(dy))*2;for(var i=1;i<n;i++){var x=Math.round(x0+dx*i/n+1e-4),y=Math.round(y0+dy*i/n+1e-4);if((x!=x0||y!=y0)&&(x!=x1||y!=y1)&&(hz&&M.in(x,y)&&hz[y*M.w+x]>.7?!hi:opq(x,y)))return false}return true}
function leans(x,y){var r=[[x,y]];for(var a=0;a<4;a++){var dx=[1,-1,0,0][a],dy=[0,0,1,-1][a];if(opq(x+dx,y+dy)){[[dy,dx],[-dy,-dx]].forEach(function(p){var X=x+p[0],Y=y+p[1];if(M.in(X,Y)&&!M.b[Y*M.w+X])r.push([X,Y])})}}return r}
function los(a,b){if(line(a.x,a.y,b.x,b.y))return true;var A=leans(a.x,a.y),B=leans(b.x,b.y);for(var i=0;i<A.length;i++)if((i>0)&&line(A[i][0],A[i][1],b.x,b.y))return true;for(var j=1;j<B.length;j++)if(line(a.x,a.y,B[j][0],B[j][1]))return true;return false}
function lum(x,y){var i=y*M.w+x;return M.tl?(M.tl[i*3]*.3+M.tl[i*3+1]*.5+M.tl[i*3+2]*.2):1}
function initMapArrays(){var n=M.w*M.h;M.vis=new Uint8Array(n);M.rv=new Float32Array(n);M.sv=new Float32Array(n);M.ev=new Float32Array(n);M.hh=new Float32Array(n).fill(2.3);M.tl=new Float32Array(n*3);M.cl=new Float32Array(n*3);M.sl=null;M.dirty=1;M.pud=new Uint8Array(n)}
function calcLight(){var n=M.w*M.h,W=M.w,A=M.th.amb;if(!M.sl){M.sl=new Float32Array(n*3);for(var i=0;i<n;i++){var oa=M.th===THEME.yard||M.open,out=oa&&M.room[i]<0?1:(oa?.55:1);M.sl[i*3]=A[0]*out;M.sl[i*3+1]=A[1]*out;M.sl[i*3+2]=A[2]*out}
  M.lights.forEach(function(l){addL(M.sl,l.x,l.y,l.r,l.c,0)})}
 M.tl.set(M.sl);if(H&&!M.base)ups().forEach(function(u){as(u,function(){if(M.rule=='dark'){addL(M.tl,H.x,H.y,2.6,[.55,.45,.30],0);addL(M.tl,H.x,H.y,10.5,[1.5,1.25,.85],1)}else addL(M.tl,H.x,H.y,4.2,[.34,.31,.26],0)})})}
function addL(T,lx,ly,r,c,cone){var X0=Math.max(0,Math.floor(lx-r)),X1=Math.min(M.w-1,Math.ceil(lx+r)),Y0=Math.max(0,Math.floor(ly-r)),Y1=Math.min(M.h-1,Math.ceil(ly+r)),rx=Math.round(lx),ry=Math.round(ly);
 for(var y=Y0;y<=Y1;y++)for(var x=X0;x<=X1;x++){var d=Math.hypot(x-lx,y-ly);if(d>r)continue;var k=1-d/r;k=k*k*(3-2*k);if(cone&&d>.7){var v=DIRV[H.dir],q=((x-lx)*v[0]+(y-ly)*v[1])/d/Math.hypot(v[0],v[1]);k*=Math.max(0,Math.min(1,(q-.62)*5));k=Math.sqrt(k)*.9}if(k<=.004)continue;var i=y*M.w+x;if(!M.o[i]&&!line(rx,ry,x,y))continue;T[i*3]+=c[0]*k;T[i*3+1]+=c[1]*k;T[i*3+2]+=c[2]*k}}
function calcVis(){var W=M.w,Ht=M.h,n=W*Ht;M.vis.fill(0);if(M.base){M.vis.fill(1);M.seen.fill(1);return}
 var R0=17,x,y,i,Q=eyes();Q.forEach(function(q){var see=q.see;for(y=Math.max(0,q.y-R0);y<=Math.min(Ht-1,q.y+R0);y++)for(x=Math.max(0,q.x-R0);x<=Math.min(W-1,q.x+R0);x++){i=y*W+x;if(M.vis[i]||!M.f[i]||M.o[i])continue;var d=Math.hypot(x-q.x,y-q.y);if(d>R0)continue;if(!line(q.x,q.y,x,y))continue;if(d>2.5&&!see&&lum(x,y)<.2)continue;M.vis[i]=1}});
 for(y=0;y<Ht;y++)for(x=0;x<W;x++){i=y*W+x;if(!M.o[i])continue;for(var a=-1;a<=1&&!M.vis[i];a++)for(var b=-1;b<=1;b++){var X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W&&Y<Ht&&M.vis[Y*W+X]==1&&!M.o[Y*W+X]){M.vis[i]=2;break}}}
 for(i=0;i<n;i++)if(M.vis[i]){M.seen[i]=1}
 M.units.forEach(function(u){if(u.dead)return;if(mine(u)){u.seen=1;return}var v=M.vis[u.y*W+u.x]==1||Q.some(function(q){return los(q,u)&&dist(q,u)<R0&&(lum(u.x,u.y)>.2||q.see||dist(q,u)<=2.5)});u.seen=v;if(v){for(var a=-2;a<3;a++)for(var b=-2;b<3;b++){var X=u.x+a,Y=u.y+b;if(a*a+b*b<6&&M.in(X,Y)&&M.f[Y*W+X]&&(a*a+b*b<3||los(u,{x:X,y:Y})))M.seen[Y*W+X]=1}if(!u.met){u.met=1;UI.meet&&UI.meet(u)}}})}
function relight(st){if(st)M.sl=null;calcLight();calcVis()}
// ---------- пути
function unitAt(x,y){for(var i=0;i<M.units.length;i++){var u=M.units[i];if(!u.dead&&u.x==x&&u.y==y)return u}return null}
function doorAt(x,y){return M.doors.length?M.doorAt(x,y):null}
function pass(u,x,y){if(!M.in(x,y))return false;var i=y*M.w+x;if(!M.f[i]||M.f[i]=='void')return false;if(M.b[i]){return false}if(u!==H&&M.er[i])return false;return true}
function jumpable(x,y){var i=y*M.w+x;return M.rule=='light'&&M.in(x,y)&&M.b[i]&&!M.wl[i]&&M.c[i]<=1&&!M.o[i]&&M.f[i]&&!M.er[i]}
function stepCost(u,x,y){var c=u.crouch>1?3:u.crouch?2:1;if(u.legs>0)c+=1;if(M.pud[y*M.w+x]&&u.k!='klyaksa')c+=1;if(M.rule=='light')c*=.5;return c}
// Дейкстра: возвращает {d,p}; lim — предел цены
function flood(u,lim,free,through){var W=M.w,n=W*M.h,D=new Float32Array(n).fill(1e9),P=new Int32Array(n).fill(-1),s=u.y*W+u.x,B=[[s]],k,q;D[s]=0;
 for(k=0;k<B.length&&k<=lim*2;k++){var L=B[k];if(!L)continue;for(q=0;q<L.length;q++){var i=L[q];if(D[i]*2!=k)continue;var x=i%W,y=i/W|0,jmp=M.b[i];
  for(var a=0;a<8;a++){var X=x+DIRV[a][0],Y=y+DIRV[a][1];if(!M.in(X,Y))continue;var j=Y*W+X,ok=pass(u,X,Y),jp=!ok&&!jmp&&jumpable(X,Y);if(!ok&&!jp)continue;if(jmp&&jp)continue;if(a%2==0&&(M.b[y*W+X]||M.b[Y*W+x]))continue;if((jp||jmp)&&a%2==0)continue;
   if(M.hz){var dz=M.hz[j]-M.hz[i];if(dz>.6||dz<-.6&&(u!==H||through===1&&0))continue}var o=unitAt(X,Y);if(o&&o!==u&&!(through&&(through===o||through===1))&&!(o.ally&&!u.team)&&!(u===H&&o.team&&!o.seen))continue;var c=free?1:stepCost(u,X,Y);if(jp&&!free)c+=1;if(M.er[j])c+=6;var nd=D[i]+c;if(nd<D[j]&&nd<=lim){D[j]=nd;P[j]=i;var b=Math.round(nd*2);(B[b]=B[b]||[]).push(j)}}}}
 return {d:D,p:P,w:W}}
function pathTo(F,x,y){var r=[],i=y*F.w+x;if(F.d[i]>=1e9)return null;while(i>=0&&F.p[i]>=0){r.push([i%F.w,i/F.w|0]);i=F.p[i]}return r.reverse()}
// путь до ближайшего врага, который заткнул проход: {p:клетки,u:кто}
function pathBlk(F,x,y){var P=pathTo(F,x,y);if(!P)return null;for(var i=0;i<P.length;i++){var u=unitAt(P[i][0],P[i][1]);if(u&&u!==H&&!u.ally)return{p:P.slice(0,i),u:u}}return{p:P}}
// ---------- персонажи
var UID=1;
function mkUnit(k,x,y,o){var e=EN[k],u={id:UID++,k:k,e:e,at:e.at,sc:e.sc||1,x:x,y:y,fx:x,fy:y,z:0,dir:ri(0,7),hp:e.hp,max:e.hp,ap:e.ap,apMax:e.ap,arm:e.arm||0,an:'idle',at0:0,ft:Math.random()*9,crouch:0,ow:0,supp:0,arms:0,legs:0,stun:0,bleed:0,alert:0,wd:null,n:e.n,home:[x,y],team:k=='marauder'?2:(k=='collector'?3:1),al:1,wsp:e.wp||null};
 if(k=='marta'){u.wsp='smg'}if(k=='echo'){u.at=heroLook()}if(k=='first'&&G.sex=='f')u.at='first_f';
 u.wd={n:e.n,dmg:e.dmg,ap:e.cost,acc:e.acc,melee:e.melee,rng:e.rng,mod:k=='korrektor'?[-10,4,6]:k=='marauder'?[10,-8,-30]:[4,0,-16],burst:e.burst,kb:e.kb,noise:e.melee?4:12,crit:e.boss?12:6,supp:k=='marauder',snd:e.snd||{marauder:'shotgun',collector:'smg',korrektor:'rifle',klyaksa:'spit',first:'eraser',echo:'pistol'}[k]||'',pierce:e.boss};
 var s=1+(M.c0&&M.c0.lvl?M.c0.lvl*.12:0);u.hp=u.max=Math.round(u.hp*s);for(var q in o||{})u[q]=o[q];return u}
function mkHero(x,y){var u={id:0,k:'hero',hero:1,at:heroLook(),sc:1,x:x,y:y,fx:x,fy:y,z:0,dir:1,hp:G.hp,max:hpMax(),ap:8,apMax:8,arm:0,an:'idle',at0:0,ft:0,av:1,crouch:0,ow:0,supp:0,arms:0,legs:0,stun:0,bleed:0,n:G.sex=='f'?'Кира':'Глеб',al:1,team:0};SQ.n++;SQ.view=null;SQ.h=u;return u}
function heroSprite(){squad().forEach(function(u){as(u,function(){var w=curW();if(H.hero)H.at=heroLook();H.wsp=w?IT[w.id].sp:null})})}
