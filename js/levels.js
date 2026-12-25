'use strict';
// Авторские уровни: карта буквами → GMap. Общие знаки:
//  # внешняя стена  % внутренняя стена  & треснувшая (ломается взрывом)  + дверь
//  . пол темы  , трава (тихо)  : земля  _ бетон  = второй пол темы  ~ битое стекло (громко)
//  ^ полступени  H крыша или помост  L гремучий лист на высоте  ! провал  пробел — пусто
//  cut:[[x0,y0,x1,y1],…] в уровне вырезает углы: там пусто, по новому краю встаёт внешняя стена
//  @ вход. Остальные буквы — из key уровня: ['вещь',{свойства}], {u:'враг',…}, либо функция(M,x,y)
var LV={};
function lvCut(V,err){var A=V.map;if(!V.cut)return A;var g=A.map(function(s){return s.split('')}),H=g.length;V.cut.forEach(function(c){for(var y=c[1];y<=c[3]&&y<H;y++)for(var x=c[0];x<=c[2]&&x<g[y].length;x++){if('#,.:_= '.indexOf(g[y][x])<0&&!/^(tree|tree2|lamppost)$/.test((V.key[g[y][x]]||[])[0]))err('вырезано '+g[y][x]+' '+x+','+y);g[y][x]=' '}});
 var B=g.map(function(q){return q.slice()});for(var y=0;y<H;y++)for(var x=0;x<g[y].length;x++)if(B[y][x]!=' '&&B[y][x]!='#')for(var a=-1;a<2;a++)for(var b=-1;b<2;b++)if(B[y+a]&&B[y+a][x+b]==' ')g[y+a][x+b]='#';
 return lvThin(g)}
// стена, вокруг которой только стены и пустота, не нужна: иначе по краю встают два ряда вплотную
function lvThin(g){return Array.from(g,function(s,y){return Array.from(s,function(c,x){if(c!='#'&&c!='%')return c;for(var a=-1;a<2;a++)for(var b=-1;b<2;b++){var q=g[y+a]&&g[y+a][x+b];if(q&&' #%'.indexOf(q)<0)return c}return' '}).join('')})}
function lvBuild(c,seed){var V0=LV[c.lv||c.id],A=V0.r?lvThin(V0.map):lvCut(V0,lvErr),H0=A.length,W=A.reduce(function(m,s){return Math.max(m,s.length)},0),th=Object.assign({},THEME[c.theme]),r=Rng(seed),M=new GMap(W,H0,THEME[c.theme]),todo=[],x,y,i,ch;
 M.rnd=r;M.rule=c.rule;M.nolight=c.rule=='dark';M.c0=c;M.seed=seed;M.lv=V0;M.open=V0.open;M.hz=null;M.loud={};M.bombs=[];M.timers=[];M.crack={};var hz=new Float32Array(W*H0),any=0,FL=V0.fl||{};
 var F={'.':FL['.']||th.cor,',':'f_grass',':':'f_dirt','_':FL['_']||'f_concrete','=':FL['=']||th.fl[0],'~':FL['~']||th.cor};
 function near(x,y){for(var k=1;k<4;k++)for(var d=0;d<4;d++){var X=x+[-1,1,0,0][d]*k,Y=y+[0,0,-1,1][d]*k,s=A[Y]&&A[Y][X];if(s&&F[s])return F[s]}return F['.']}
 for(y=0;y<H0;y++)for(x=0;x<W;x++){ch=A[y][x]||' ';i=M.i(x,y);if(ch==' ')continue;
  if(ch=='#')M.setW(x,y,V0.wall||th.wall);else if(ch=='%')M.setW(x,y,V0.wall2||th.in||th.wall);else if(ch=='&'){M.setW(x,y,'w_brick');M.crack[i]=1}
  else if(ch=='!'){M.pit=M.pit||{};M.pit[i]=1;M.f[i]='void';M.b[i]=1}
  else if(ch=='^'||ch=='H'||ch=='L'){any=1;M.f[i]=ch=='^'?'f_concrete':ch=='L'?'f_metal':FL.H||'f_paving';hz[i]=ch=='^'?.5:1;if(ch=='L')M.loud[i]=1}
  else if(F[ch]){M.f[i]=F[ch];if(ch=='~')M.loud[i]=1}
  else{M.f[i]=near(x,y);var nh=[A[y][x-1],A[y][x+1],(A[y-1]||'')[x],(A[y+1]||'')[x]];if(nh.filter(function(q){return q=='H'||q=='L'}).length>2){any=1;hz[i]=1;M.f[i]=FL.H||'f_paving'}todo.push([ch,x,y])}}
 if(any){M.hz=hz;M.hzs=[1,.5];M.hw=V0.hw}
 (V0.rooms||[]).forEach(function(q){var R={x0:q[0],y0:q[1],x1:q[2],y1:q[3],type:q[4]||'x'};if(q[5])R[q[5]]=1;R.i=M.rooms.length;M.rooms.push(R);if(!q[6])for(var y=R.y0;y<=R.y1;y++)for(var x=R.x0;x<=R.x1;x++)M.room[M.i(x,y)]=R.i});
 var K=V0.key||{},late=[];M.at={};
 todo.forEach(function(t){var ch=t[0],x=t[1],y=t[2],k=K[ch];if(ch=='@'){M.start={x:x,y:y};return}
  if(ch=='+'){// двойная дверь: соседняя створка тоже считается стеной, иначе обе встают поперёк проёма
   var sd=function(X){return '#%&+'.indexOf((A[y]||'')[X]||'?')>=0},ax=sd(x-1)&&sd(x+1)?'x':'y';M.door(x,y,ax,{});return}
  if(!k){lvErr('нет знака '+ch);return}(M.at[ch]=M.at[ch]||[]).push([x,y]);
  if(typeof k=='function')return late.push([k,x,y]);
  if(k.u){M.units.push(Object.assign({k:k.u,x:x,y:y},k,{u:undefined}));return}
  if(k.floor){M.f[M.i(x,y)]=k.floor;return}
  if(k[1]&&k[1].hzz){}var p=ATL.props[k[0]],fl=k[2]||0;if(!p){lvErr('нет вещи '+k[0]);return}var w=fl?p[7]:p[6],d=fl?p[6]:p[7];for(var a=0;a<w;a++)for(var b=0;b<d;b++){var j=M.i(x+a,y+b);if(!M.in(x+a,y+b)||M.wl[j]||M.b[j]||!M.f[j])lvErr(k[0]+' не влезает '+x+','+y)}
  var q=M.put(k[0],x,y,fl,Object.assign({},k[1]));q.ch=ch;if(q.relay)M.relays.push(q);if(q.goal)M.goal=q});
 // мебель поверх карты: [имя,x,y,поворот]
 (V0.fur||[]).forEach(function(q){if(!ATL.props[q[0]])return;if(!M.fits(q[0],q[1],q[2],q[3]))return lvErr(q[0]+' не влезает '+q[1]+','+q[2]);var n0=reachN(),p=M.put(q[0],q[1],q[2],q[3]||0,{});if(n0-reachN()>p.w*p.d+3){M.rem(p);lvErr(q[0]+' загораживает '+q[1]+','+q[2])}});
 function reachN(){for(var D=M.bfs(M.start.x,M.start.y),n=0,i=0;i<D.length;i++)if(D[i]>=0)n++;return n}
 function lvErr(s){(window.LVERR=window.LVERR||[]).push((c.lv||c.id)+': '+s)}
 var D=M.D=M.bfs(M.start.x,M.start.y);
 var far=M.rooms.filter(function(q){return !q.cor&&!q.start}).map(function(q){var best=null,m=-1;for(var y=q.y0;y<=q.y1;y++)for(var x=q.x0;x<=q.x1;x++){var i=M.i(x,y),d=D[i];if(d>m&&!M.keep[i]){m=d;best=[x,y]}}q.d=m;q.p=best;return q}).filter(function(q){return q.d>0}).sort(function(a,b){return b.d-a.d});
 M.far=far;M.goalRoom=M.rooms.filter(function(q){return q.goal})[0]||far[0];
 M.free=function(q,md){for(var t=0;t<60;t++){var x=q.x0+(r()*(q.x1-q.x0+1)|0),y=q.y0+(r()*(q.y1-q.y0+1)|0),i=M.i(x,y);if(!M.b[i]&&!M.keep[i]&&D[i]>(md||0)&&!M.occ(x,y)&&!(M.hz&&M.hz[i]))return[x,y]}return null};
 M.spot=function(k,md){var n=far.length;for(var m=md;m>=0;m-=2)for(var t=0;t<n;t++){var p=M.free(far[(k+t)%n],m);if(p&&!(window.unitAt&&M.units.some(function(u){return u.x==p[0]&&u.y==p[1]&&!u.dead})))return p}return null};
 var at=M.exitAt(),ex=M.put('doorexit',at.x,at.y,0,{flat:1,exit:1,id:'start'});M.lights.push({x:ex.x,y:ex.y,c:DOORC[c.theme]||[.72,.66,.55],r:5,z:1});
 late.forEach(function(q){q[0](M,q[1],q[2],r)});
 M.props.forEach(function(q){if(SEARCH[q.n]&&!q.goal&&!q.loot&&!q.dev&&!q.tip&&q.srch==null&&r()<.4*SEARCH[q.n])q.srch=1});
 (V0.lights||[]).forEach(function(l){M.lights.push({x:l[0],y:l[1],c:l[2]||[.9,.75,.5],r:l[3]||4,z:l[4]||1.6})});
 var ord=[];for(i=0;i<W*H0;i++)if(M.f[i]&&M.f[i]!='void'){x=i%W;y=i/W|0;ord.push([Math.hypot(x-M.start.x,y-M.start.y)+Math.sin(x*.8)*2+Math.cos(y*.9+x*.3)*2+r()*1.5,i])}ord.sort(function(a,b){return b[0]-a[0]});M.ord=ord.map(function(o){return o[1]});
 decorLv(M,r);if(V0.init)V0.init(M,r,c);
 M.props.forEach(function(q){if(q.gate||q.load)for(var a=0;a<q.w;a++)for(var b=0;b<q.d;b++){var j=M.i(q.x+a,q.y+b);M.b[j]=0;M.c[j]=0;M.o[j]=0}});
 M.gateAt(ex);
 D=M.D=M.bfs(M.start.x,M.start.y);calmIn(M,D);M.props.forEach(function(q){if(!(q.goal||q.relay||q.loot||q.dev))return;if(q.hide||q.sec)return;for(var a=-1;a<=q.w;a++)for(var b=-1;b<=q.d;b++)if(M.in(q.x+a,q.y+b)&&D[M.i(q.x+a,q.y+b)]>=0)return;lvErr('не подойти к '+q.n+' '+q.x+','+q.y)});
 M.units.forEach(function(u){if(D[M.i(u.x,u.y)]<0)lvErr('враг в стене '+u.k+' '+u.x+','+u.y);(u.pat||[]).forEach(function(p){if(D[M.i(p[0],p[1])]<0)lvErr('обход в стене '+p)})});
 if(V0.reveal)for(i=0;i<W*H0;i++)if(M.f[i]&&M.room[i]<0||M.wl[i])M.seen[i]=1;
 M.steps=V0.steps?V0.steps(M):null;M.opts=V0.opts?V0.opts(M):[];return M}
// спокойный вход: бодрствующие враги и их обходы держатся поодаль от начала пути, первые шаги принадлежат игроку
function calmIn(M,D){var S=M.start;function ok(x,y,a,b){var d=D[M.i(x,y)];return d<0||d>=a&&Math.hypot(x-S.x,y-S.y)>=b}
 M.units.forEach(function(u){if(u.sleep||u.npc)return;if(u.pat){u.pat=u.pat.filter(function(p){return ok(p[0],p[1],19,15)});if(u.pat.length<2)u.pat=null}
  if(ok(u.x,u.y,22,17))return;var b=null,m=1e9;for(var y=1;y<M.h-1;y++)for(var x=1;x<M.w-1;x++){var i=M.i(x,y),e=Math.hypot(x-u.x,y-u.y);if(e>=m||D[i]<22||!ok(x,y,22,17)||M.b[i]||M.keep[i]||M.wet&&M.wet[i]||M.pit&&M.pit[i]||M.hz&&M.hz[i]||M.occ(x,y)||M.units.some(function(q){return q!==u&&q.x==x&&q.y==y}))continue;m=e;b=[x,y]}if(b){u.x=b[0];u.y=b[1]}})}
function decorLv(M,r){try{decor(M,r,M.lv.decor==null?40:M.lv.decor)}catch(e){}}
var gm0=genMap;genMap=function(c,seed){return LV[c.lv||c.id]?lvBuild(c,seed):gm0(c,seed)};
// ---------- взрывы, запалы, отложенные события
function crackOpen(x,y,rad){var n=0;for(var i in M.crack){i=+i;var X=i%M.w,Y=i/M.w|0;if(Math.hypot(X-x,Y-y)<=rad){M.wl[i]=null;M.b[i]=0;M.o[i]=0;M.c[i]=0;M.f[i]='f_dirt';delete M.crack[i];n++}}if(n){M.dirty=1;M.D=M.bfs(H.x,H.y);L('Треснувшая стена осыпалась: есть проход.','good')}return n}
async function blast(x,y,by){fxBoom(x,y,2.1);SND.play('boom');await wait(120);var U0=M.units.filter(function(u){return !u.dead&&!u.npc&&Math.abs(u.x-x)<2&&Math.abs(u.y-y)<2});
 for(var k=0;k<U0.length;k++){var u=U0[k];if(u.dead)continue;hurt(u,26,by===undefined?H:by);if(!u.dead&&!T.over){var v=[Math.sign(u.x-x),Math.sign(u.y-y)];if(v[0]||v[1])await push(u,v,1,by===undefined?H:by,6)}}
 crackOpen(x,y,2.3);noise(x,y,13,'взрыв');M.props.filter(function(p){return p.boom&&!p.done&&Math.abs(p.x-x)<2&&Math.abs(p.y-y)<2}).forEach(function(p){p.done=1;M.rem(p);M.bombs.push({x:p.x,y:p.y,t:1,boom:1})});relight(1)}
function bombTick(all){var B=M.bombs.filter(function(b){return all||--b.t<=0});if(!B.length)return null;M.bombs=M.bombs.filter(function(b){return B.indexOf(b)<0});return B.reduce(function(p,b){return p.then(function(){return blast(b.x,b.y)})},Promise.resolve())}
function later(n,f){M.timers.push({t:n,f:f})}
function timers(n){if(!M.timers||!M.timers.length)return;M.timers.forEach(function(t){t.t-=n});M.timers.filter(function(t){return t.t<=0}).forEach(function(t){M.timers.splice(M.timers.indexOf(t),1);t.f()})}
// в бою один ход врага = 3 шага разведки; зажжённые бочки рвутся до ударов
window.lvRound=async function(){if(!M||!M.lv)return;timers(3);if(M.bombs&&M.bombs.length)await bombTick(true)};
var ws0=worldStep;worldStep=function(){if(M&&!M.base&&T.mode!='c'&&!T.over){timers(1);if(M.bombs&&M.bombs.length)bombTick();if(M.lv&&M.lv.tick)M.lv.tick(M)}return ws0()};
var dg0=dangers;dangers=function(){var D=dg0();if(!M.bombs||!M.bombs.length)return D;D=Object.assign({},D);M.bombs.forEach(function(b){for(var a=-1;a<2;a++)for(var c=-1;c<2;c++){var x=b.x+a,y=b.y+c,i=y*M.w+x;if(M.in(x,y)&&!M.wl[i]&&M.f[i])D[i]=(D[i]||[]).concat(b)}});return D};
var pd0=planDmg;planDmg=function(u,t){return u.boom?26:pd0(u,t)};
// выстрел или удар врага попал в клетку вещи
window.PROPHIT=function(x,y,u){var p=M.props.filter(function(p){return p.boom&&!p.done&&!p.lit&&p.x==x&&p.y==y})[0];if(p){p.lit=1;explodeProp(p)}};
function explodeProp(p){if(p.done)return Promise.resolve();p.done=1;M.rem(p);return blast(p.x,p.y)}
// ---------- устройства: с чем можно что-то сделать
var DEV={
 radio:{t:'Завести радио: зашумит через 4 шага',s:'relay',f:function(p){p.uses=(p.uses||3)-1;L('Радио зашипит через четыре шага. Отойдите.','dim');flt(p0(p),'4…','#ffd98a',1);later(4,function(){noise(p.cx,p.cy,p.rad||11,'приманка');SND.play('buzz');flt(p0(p),'шипит','#ffd98a',1);p.on=0});if(p.uses<=0)p.dead=1}},
 swing:{t:'Качнуть качели: скрип приманит',f:function(p){SND.play('hit_metal',.4);noise(p.cx,p.cy,p.rad||9,'приманка');flt(p0(p),'скрип-скрип','#ffd98a',1)}},
 boom:{t:'Поджечь: рванёт в конце хода',ap:2,f:function(p){p.done=1;M.bombs.push({x:p.x,y:p.y,t:4,boom:1,p:p});p.done=0;p.lit=1;L('Горит. '+(T.mode=='c'?'Рванёт в конце хода.':'Рванёт через четыре шага.'),'bad');flt(p0(p),'горит','#ff8a50',1);SND.play('ui')}},
 tip:{t:function(p){return foes().some(function(u){return u.seen&&Math.hypot(u.x-p.cx,u.y-p.cy)<4.5})?'Повалить на врага':'Повалить: грохот и завал'},ap:2,f:async function(p){var dx=p.cx-H.x,dy=p.cy-H.y,v=Math.abs(dx)/(p.w)>Math.abs(dy)/(p.d)?[Math.sign(dx),0]:[0,Math.sign(dy)],C=[],a,b,k;M.rem(p);p.done=1;
   for(a=0;a<p.w;a++)for(b=0;b<p.d;b++){for(k=v[0]||v[1]?1:0;k<=2;k++){var x=p.x+a+v[0]*k,y=p.y+b+v[1]*k,i=y*M.w+x;if(!M.in(x,y)||M.wl[i])break;C.push([x,y])}}SND.play('thud');shake(.6);
   for(k=0;k<C.length;k++){var u=unitAt(C[k][0],C[k][1]);burst(C[k][0],C[k][1],.3,6,function(){return{vx:rnd(-1,1),vy:rnd(-1,1),vz:rnd(1,2.5),g:6,l:.7,s:3,c:[.4,.36,.3],k:0}});if(u&&u!==H&&!u.npc){hurt(u,22,H);if(!u.dead)stun(u,3)}}
   var z=C.filter(function(q){return !unitAt(q[0],q[1])&&!M.b[M.i(q[0],q[1])]})[0];if(z)M.put('rubble',z[0],z[1],0,{});noise(p.x,p.y,11,'грохот');M.D=M.bfs(H.x,H.y);relight(1)}}
};
function p0(p){return{x:p.cx,y:p.cy,fx:p.cx,fy:p.cy,h:1,sc:1,hp:1,max:1,seen:1}}
function dv(p){return p.dev&&(typeof p.dev=='string'?DEV[p.dev]:p.dev)}
var can0=can;can=function(p){if(!M.base&&p.dev)return !p.gone&&!p.done&&!p.hide&&!p.dead&&!p.lit&&!(dv(p).ok&&!dv(p).ok(p));return can0(p)};
var lbl0=lbl;lbl=function(p){var d=!M.base&&dv(p);if(d){if(p.dev=='boom'&&canPop(p))return 'Выстрелить: взрыв сразу';return typeof d.t=='function'?d.t(p):d.t}return lbl0(p)};
function canPop(p){var w=wdef(H);return !w.melee&&w.mag&&curW().am>0&&dist(H,p)>1.9&&dist(H,p)<=(w.rng||10)&&line(H.x,H.y,p.x,p.y)}
var use0=use;use=async function(p){var d=!M.base&&dv(p);if(!d){var g=p.goal&&!p.done&&M.lv&&M.lv.onGoal,m=M;await use0(p);if(g&&p.done&&M===m&&!T.over&&!p.og){p.og=1;m.lv.onGoal(m);relight(1);UI.hud();if(T.want&&T.mode!='c')startCombat()}return}
 if(p.dev=='boom'&&canPop(p))return act(apCost(H),async function(){face(H,p0(p));play(H,'shoot');SND.play(wdef(H).snd||'pistol');fxTracer(H,p0(p),'b',true);curW().am--;if(T.mode!='c')T.amb=1;await wait(160);await explodeProp(p);if(T.mode!='c')T.want=foes().some(function(u){return u.al})?1:0});
 if(!await approach(p)||T.over||!can(p))return;await act(T.mode=='c'?(d.ap||2):0,async function(){face(H,p0(p));play(H,'use');SND.play(d.s||'ui',.6);await wait(380);if(T.mode!='c')tick(1);if(!T.over)await d.f(p)});if(!M||M.base)return;UI.hud();dirtyHover();if(T.mode!='c'){detect();if(T.want&&!T.over)startCombat()}};
// ---------- ступени задания
function step(){if(!M||!M.steps)return null;for(var i=0;i<M.steps.length;i++)if(!M.steps[i].done())return M.steps[i];return null}
var or0=okRun;okRun=function(){return M&&M.steps&&M.lv?!step()||or0()&&!M.steps.some(function(s){return s.must&&!s.done()}):or0()};
// цель: первые секунды шага видно целиком, потом остаётся одна строка; подробности всегда в карте
var gk='',gt=0;function brief(t){return t.split(/[.:](?:\s|$)/)[0]}
window.lvGoal=function(full){var esc=function(t){return X(t).replace(/</g,'&lt;')},s=step(),o='';var K=M.seed+'|'+M.c0.id+'|'+(s?s.t:'-');if(K!=gk){gk=K;gt=performance.now();setTimeout(function(){if(M&&!M.base&&G&&H)UI.hud()},10200)}if(!full&&performance.now()-gt>1e4)return '<div>'+esc(s?s.s||brief(s.t):'Уйти через дверь')+'</div>';var ix=s?M.steps.indexOf(s):M.steps.length;M.steps.slice(Math.max(0,ix-1),ix).forEach(function(q){o+='<div class="ok">'+esc(q.t)+'</div>'});o+='<div>'+esc(s?s.t:'Уйти: '+(M.lv.out||'дверь'))+'</div>';(M.opts||[]).forEach(function(q){var d=q.done();o+='<div class="'+(d&&!q.keep?'ok':'dim')+'">'+esc((q.keep&&!(q.ok?q.ok():d)?'Не вышло: ':'По желанию: ')+q.t+(q.rw&&(d||!q.keep)?' (+'+q.rw+'\u00a0₽)':''))+'</div>'});return o};
function dev(k,o){return Object.assign({dev:k,hl:0},o||{})}

// ================= ГЛАВА 1: ТИХИЙ ДВОР =================
// Правило: шум будит, гром его прячет. Три дороги к павильону: подъезд, площадка, крыши гаражей.
LV.c1={cut:[[0,26,9,31],[35,26,43,31]],reveal:1,wall:'w_panel',wall2:'w_brick',hw:'w_brick',decor:46,out:'проступившая дверь за павильоном или та, где вошли',fl:{'=':'f_lino','_':'f_concrete'},map:[
'############################################',
'#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
'#,,,,,,,,,,,T,,,%%%%%%%%%,,,,,,,,t,,,%%%%%%#',
'##%%%%%%%%%,,,,,%c_____c%,,t,,X,,,,,,%W__e%#',
'##o==w==v=%,t,,,%___G___%,,,,,,,,T,,,%____%#',
'##========%,,,,,%_______%,,,,,,,,,,,,+____%#',
'##========+,,,,,%c______%,,B,,,,,,,,,%___r%#',
'##l=====a=%,,l,,%%%%+%%%%,,,,,,,,,,^^%%%%%%#',
'##========%,,,,,,~~~~~~~,,,,,,,HHHHHH,,,,,,#',
'##%%+%%%%%%,..................,HHLLHH,,,,,,#',
'##u=====v=%,..................,HHHHHH,t,,,,#',
'##========%,..................,HHHHHm,,,,,,#',
'##========+,..,,,,,,,,,,,,,,..,HHHHHH,,,g,,#',
'##q=======%,..,,::::::::::,,..,HHHHHH,,,,,,#',
'##======s=%,..t,::S:::::l:,,..,HLLLHH,,,,,,#',
'##========%,..,,::::::::::,,..,HHHHHH,,c,,t#',
'##%%%+%%%%%,..,,::::::::::,,..,HHkHHH,,,,,,#',
'##R=%===l=%,..,,::::::::::t,n.,hHHHHH,,,,,,#',
'##==&=====%,..,,::::::::::,,..,HHHHHH,,z,T,#',
'##==%=====%,..T,::::::::::,,..,HHHLLH,,,,,,#',
'##==%=====+,..,,:B::::::c:,,..,HHHHHH,b,,,,#',
'##==%=====%,..,,::::::::::,,..,HHHHHH,,b,,,#',
'##=y%=d===%,..,,::::::::::,,..,HHHHHH,,,,f,#',
'##==%=====%,..,,,,,,,,,,,,,,..,HHHHHH,,,,,,#',
'##%%%%%%%%%,...................^^....,,,,,,#',
'#,,,,,,,,,,,.........................,,,,,,#',
'#,t,,,,,,,,,....l.............l..B...,,,,,,#',
'#,,,,,,,,T,,,,,,,,,,.....,,,,,,,,,,,,,,,,,,#',
'#,,,,t,,,,,,M,t,,,l,.....,,K,,,,,t,,,,,,T,,#',
'#,,,,,,,t,,,,,,,,,,,..@..,,,,,,,,,,t,,,,,,,#',
'#,,,,,T,,,,,,,,,,,,,.....,,,,,,,,,,,,,,,,,,#',
'############################################'],
 key:{t:['tree'],T:['tree2'],l:['lamppost'],c:['crate',{loot:0}],w:['tv',dev('radio',{lb0:1})],a:['armchair',{rest:'flat'}],o:['shelf',{loot:0}],v:['cabinet'],s:['stove'],u:['sofa'],d:['wardrobe',{loot:1}],
  G:['chest',{goal:'l_toy',hl:1}],S:['swing',{rest:'swing'}],b:['barrel',dev('boom',{boom:1})],B:['bench',{rest:'yard'}],h:['chair',{rest:'roof'}],e:['safe',{loot:2,safe:1}],W:['workbench'],r:['relay_off',{relay:1}],
  R:['chest',{loot:2,gear:'g_dv_h',sec:1}],y:['boxes',{loot:1,sec:1}],m:['bagdrop',{loot:1,gear:'g_dv_b'}],M:['bagdrop',{loot:1,gear:'x_ulitka'}],f:['trash',{loot:1}],g:['garage'],K:['kiosk',{loot:1}],
  k:{u:'skrepka'},z:{u:'klyaksa',sleep:1},n:{u:'nabrosok'},q:{u:'nabrosok',sleep:1},
  X:['doorexit',{flat:1,exit:1,hide:1,id:'new'}]},
 rooms:[[11,1,15,8,'yard'],[17,3,23,6,'store','goal'],[2,4,9,8,'living'],[2,10,9,15,'living'],[5,17,9,23,'living'],[2,17,3,19,'store'],[2,21,3,23,'store'],[38,3,41,6,'store'],[14,9,29,23,'yard2',0,1],[11,24,36,30,'yard3','start',1]],
 init:function(M){var i,x,y;// двор — улица: комнаты только под крышей
  M.rooms.forEach(function(q,k){if(/yard/.test(q.type))for(y=q.y0;y<=q.y1;y++)for(x=q.x0;x<=q.x1;x++)if(M.room[M.i(x,y)]==k)M.room[M.i(x,y)]=-1});
  M.units.forEach(function(u){if(u.k=='nabrosok'&&!u.sleep)u.pat=[[28,12],[28,24],[13,25],[13,11]];if(u.k=='skrepka')u.pat=[[33,11],[35,17],[33,22],[32,12]]});
  M.th0=9},
 tick:function(M){if(T.mask>0)return;if(--M.th0<=0){M.th0=26;thunder()}},
 steps:function(M){return[{t:'Забрать жестяную птицу из павильона',go:'Жестяная птица',p:M.goal,done:function(){return M.goal.done}}]},
 opts:function(M){return[{t:'уйти, никого не разбудив',rw:80,keep:1,done:function(){return !M.woke}}]},
 onGoal:function(M){var X=M.props.filter(function(p){return p.id=='new'})[0];X.hide=0;M.lights.push({x:X.x,y:X.y,c:[.9,.75,.5],r:5,z:1});M.sl=null;M.sing=1;L('Птица завелась и поёт. Весь двор слышит! За павильоном проступила дверь.','bad');noise(H.x,H.y,20,'приманка')}
};
function thunder(){T.mask=8;SND.play('thud',.3);V.glT=0;V.thT=performance.now();if(!FAST)UI.toast('Гром вдалеке. Пока он катится, шагов не слышно','good')}
// битое стекло видно на полу
var mk00=fmarks;fmarks=function(now,k){if(k==0&&M&&M.lv&&M.loud)for(var i in M.loud){i=+i;if(M.hz&&M.hz[i]>.1||M.sv[i]<.05)continue;var x=i%M.w,y=i/M.w|0,a=M.sv[i]*(.35+.4*(1-M.ev[i]));for(var q=0;q<7;q++){var s=Math.sin(i*12.9+q*78.2)*43758.5,u=s-Math.floor(s),v=(u*97.3)%1,p=iso(x+u-.5,y+v-.5),z=3+u*6,g=.55+.35*Math.sin(now/900+q+i);R.poly([p[0],p[1]-z*.6,p[0]+z,p[1],p[0]+z*.2,p[1]+z*.5,p[0]-z*.8,p[1]+z*.1],[.62*g+.2,.78*g+.2,.82*g+.2],a)}}return mk00(now,k)};
// граната тоже ломает треснувшие стены и подрывает бочки
var ex00=explode;explode=async function(x,y,r,fl){await ex00(x,y,r,fl);if(fl||!M.crack)return;crackOpen(x,y,2.3);var B=M.props.filter(function(p){return p.boom&&!p.done&&dist(p,{x:x,y:y})<2.3});for(var i=0;i<B.length;i++)await explodeProp(B[i])};
// врагов мало, бой короткий: четыре-шесть ходов на встречу
Object.keys(EN).forEach(function(k){var e=EN[k];if(k!='rita')e.hp=Math.round(e.hp*(e.boss?.7:.85));if(e.arm>1)e.arm--});
