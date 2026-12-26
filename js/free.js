'use strict';
// Свободный бег: пока нет боя, герой движется плавно и сразу слушается (клавиши, мышь, стик), а слой живёт по часам, не по его шагам.
// В бою и в симуляторе (FAST) работает прежний ход по клеткам.
var FREE=(function(){
var RAD=.25,RUN=5,STEP=.46,P=null,hop=null,vx=0,vy=0,acc=0,stk=null,hold=null,edge=0,still=0,snd=0,hud=0,nr=null,nk='',nt=0,gait=0;
function on(){return !!(M&&H&&!H.dead&&!T.over&&T.mode!='c'&&!FAST)}
function hzAt(x,y){return M.hz?M.hz[y*M.w+x]:0}
// можно ли встать на клетку x,y, если идёшь с клетки ax,ay
function cellOk(x,y,ax,ay,strict){if(x==ax&&y==ay)return true;if(!pass(H,x,y))return false;var d=hzAt(x,y)-hzAt(ax,ay);if(d>.6)return false;if(d<-.6&&!(P||edge>.3))return false;return !(strict&&M.er[y*M.w+x]&&!M.er[ay*M.w+ax])}
function posOk(px,py,ax,ay,strict){var x0=Math.round(px-RAD),x1=Math.round(px+RAD),y0=Math.round(py-RAD),y1=Math.round(py+RAD);for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)if(!cellOk(x,y,ax,ay,strict))return false;return true}
function solid(x,y){var u=unitAt(x,y);return u&&u!==H&&!u.ally?u:null}
// прямая между точками без задевания углов, людей и дыр
function clear(ax,ay,bx,by){var L=Math.hypot(bx-ax,by-ay),n=Math.ceil(L/.2)||1,cx=Math.round(ax),cy=Math.round(ay);for(var k=1;k<=n;k++){var x=ax+(bx-ax)*k/n,y=ay+(by-ay)*k/n,X=Math.round(x),Y=Math.round(y);if(!posOk(x,y,cx,cy,1))return false;if((X!=cx||Y!=cy)&&solid(X,Y))return false;cx=X;cy=Y}return true}
function dirV(x,y){var b=H.dir||0,v=DIRV[b],m=(x*v[0]+y*v[1])/Math.hypot(v[0],v[1])+.12*Math.hypot(x,y);for(var k=0;k<8;k++){v=DIRV[k];var q=(x*v[0]+y*v[1])/Math.hypot(v[0],v[1]);if(q>m){m=q;b=k}}return b}
function end(ok){var p=P;P=null;still=0;if(p)p.r(ok)}
function stop(){end(false);vx=vy=0;hold=null;if(H&&!hop)H.mv=0}
function enter(x,y){var ox=H.x,oy=H.y,u=unitAt(x,y);
 if(u&&u!==H){if(u.ally){u.x=ox;u.y=oy}else return false}
 H.x=x;H.y=y;edge=0;
 if(!M.base){if(T.mask>0)T.mask--;var q=(H.crouch>1?.55:H.crouch?1:gait>1?3.4:2)*(SH.perks.p1?.5:1)*(impOn('quiet')?.5:1)*(SH.eq.a&&IT[SH.eq.a.id].loud&&!H.crouch?1.35:1);noiseQ(x,y,window.gearNoise?gearNoise(q):q);if(window.stepped)stepped(H,ox,oy)}
 relight();if(T.over||H.dead)return true;var b=bagAt(x,y);if(b)takeBag(b);if(window.onHeroCell)onHeroCell(x,y);allies().forEach(follow);if(T.want)return true;
 if(M.warps){var w=M.warps[y*M.w+x];if(w&&(!P||P.i>=P.p.length-1)){end(false);vx=vy=0;H.fx=x;H.fy=y;T.busy++;warp(w).then(function(){T.busy=Math.max(0,T.busy-1);UI.hud()})}}
 return true}
function bump(u){if(u.team&&!u.npc&&!u.al){u.seen=1;alert(u,'столкнулись');u.al=1;T.want=1}}
function touchDoors(px,py,dx,dy){if(!M.doors.length)return;var x=Math.round(px+Math.sign(dx)*(RAD+.12)),y=Math.round(py+Math.sign(dy)*(RAD+.12));[[x,H.y],[H.x,y],[x,y]].forEach(function(c){var d=doorAt(c[0],c[1]);if(d&&!d.open&&pass(H,c[0],c[1])&&(c[0]==H.x||c[1]==H.y))doorOpen(d)})}
function put(px,py){var X=Math.round(px),Y=Math.round(py);if(X!=H.x||Y!=H.y){var u=solid(X,Y);if(u){bump(u);return false}if(!cellOk(X,Y,H.x,H.y))return false;H.fx=px;H.fy=py;return enter(X,Y)}H.fx=px;H.fy=py;return true}
function move(dx,dy){var ox=H.fx,oy=H.fy;touchDoors(ox,oy,dx,dy);
 if(!posOk(ox,oy,H.x,H.y)){var k=.12;H.fx+=(H.x-ox)*k;H.fy+=(H.y-oy)*k}
 var a=dx&&posOk(H.fx+dx,H.fy,H.x,H.y)&&put(H.fx+dx,H.fy),b=dy&&posOk(H.fx,H.fy+dy,H.x,H.y)&&put(H.fx,H.fy+dy),s=Math.hypot(dx,dy);
 // у косяка и угла героя мягко подправляет в проём
 if(!a&&!b){var sx=Math.sign(dx),sy=Math.sign(dy);[[1,Math.abs(dx),sx,0],[0,Math.abs(dy),0,sy]].sort(function(p,q){return q[1]-p[1]}).some(function(o){if(o[1]<1e-4)return false;var f=o[0]?'fy':'fx',c=o[0]?H.y:H.x,off=H[f]-c,g=Math.sign(off)||1,t=null;
   if(cellOk(H.x+o[2],H.y+o[3],H.x,H.y))t=c;else if(Math.abs(off)>.08){var X=o[0]?H.x+o[2]:H.x+g,Y=o[0]?H.y+g:H.y+o[3],X2=o[0]?H.x:H.x+g,Y2=o[0]?H.y+g:H.y;if(cellOk(X,Y,H.x,H.y)&&cellOk(X2,Y2,H.x,H.y))t=c+g}
   if(t==null)return false;var d=Math.max(-s,Math.min(s,t-H[f]));if(Math.abs(d)<1e-4)return false;return o[0]?put(H.fx,H.fy+d):put(H.fx+d,H.fy)})}
 return Math.hypot(H.fx-ox,H.fy-oy)}
// перемахнуть через низкое препятствие (правило «Мало веса») или доехать, если застрял
function leap(x,y,z,ms){hop={a:H.fx,b:H.fy,x:x,y:y,z:z,t:0,T:ms};H.dir=dirV(x-H.fx,y-H.fy);H.mv=2}
function input(){if(T.busy||UI.busy())return null;var x=0,y=0,k=KEYS;
 if(k.has('KeyW')||k.has('ArrowUp')){x--;y--}if(k.has('KeyS')||k.has('ArrowDown')){x++;y++}if(k.has('KeyA')||k.has('ArrowLeft')){x--;y++}if(k.has('KeyD')||k.has('ArrowRight')){x++;y--}
 if(x||y){var n=Math.hypot(x,y);return{x:x/n,y:y/n,k:k.has('ShiftLeft')||k.has('ShiftRight')?.5:1}}
 if(stk){x=stk.x/64+stk.y/32;y=stk.y/32-stk.x/64;n=Math.hypot(x,y);var m=Math.min(1,Math.hypot(stk.x,stk.y));if(n>1e-3&&m>.16)return{x:x/n,y:y/n,k:m<.55?.5:1}}
 // кнопка ещё зажата, но герой уже идёт по щелчку: вести за курсором, только если курсор сдвинули. Иначе долгое нажатие обрывало путь
 if(hold&&MS.in&&performance.now()-hold.t>230&&(!hold.o&&!P||Math.hypot(MS.x-hold.x,MS.y-hold.y)>26)){hold.o=0;hold.on=1;var c=scr2cell(MS.x,MS.y);x=c.wx-H.fx;y=c.wy-H.fy;n=Math.hypot(x,y);if(n>.45)return{x:x/n,y:y/n,k:n<1.4?.5:1};return{x:0,y:0,k:0}}
 return null}
function speed(){var s=H.crouch>1?1.35:H.crouch?2.7:RUN;if(M.rule=='light')s*=1.08;if(M.pud&&M.pud[H.y*M.w+H.x])s*=.72;if(H.legs>0)s*=.7;return window.gearSpeed?s*gearSpeed():s}
function steer(dt){ // вдоль дороги, срезая углы там, где видно насквозь
 var p=P.p,z=p[p.length-1],i,q;while(P.i<p.length-1&&Math.hypot(p[P.i][0]-H.fx,p[P.i][1]-H.fy)<.3)P.i++;
 if(M.b[p[P.i][1]*M.w+p[P.i][0]]&&P.i<p.length-1){q=p[P.i+1];P.i++;leap(q[0],q[1],.75,430);return null}
 var j=P.i;for(i=Math.min(p.length-1,P.i+9);i>P.i;i--){for(var b=0,k=P.i;k<=i;k++)if(M.b[p[k][1]*M.w+p[k][0]])b=1;if(!b&&clear(H.fx,H.fy,p[i][0],p[i][1])){j=i;break}}
 P.i=j;q=p[j];var dx=q[0]-H.fx,dy=q[1]-H.fy,d=Math.hypot(dx,dy);if(j==p.length-1&&d<.07){end(true);return{x:0,y:0,k:0}}
 return{x:dx/(d||1),y:dy/(d||1),k:j==p.length-1?Math.min(P.k,.25+d*1.1):P.k,d:d}}
function frame(dt){if(!on()){if(P&&!FAST)end(false);vx=vy=0;return}
 dt=Math.min(.05,dt);
 if(hop){hop.t+=dt*1000;var k=Math.min(1,hop.t/hop.T);H.fx=hop.a+(hop.x-hop.a)*k;H.fy=hop.b+(hop.y-hop.b)*k;H.z=Math.sin(k*Math.PI)*hop.z;H.mv=2;if(k>=1){var h=hop;hop=null;H.z=0;H.fx=h.x;H.fy=h.y;if(H.x!=h.x||H.y!=h.y)enter(h.x,h.y);want()}clock(dt);return}
 if(P&&!P.s&&(UI.busy()||T.busy))end(false);
 var I=input();if(I&&P&&!P.s)end(false);if(!I&&P)I=steer(dt);if(hop)return;
 var s=speed(),tx=I?I.x*I.k*s:0,ty=I?I.y*I.k*s:0,g=1-Math.exp(-dt*(I&&I.k?13:16));if(P&&I&&I.d<1){vx=tx;vy=ty}else{vx+=(tx-vx)*g;vy+=(ty-vy)*g}
 var v=Math.hypot(vx,vy);if(!I&&v<.25)vx=vy=v=0;
 if(v>.05){if(I&&I.k||v>1)H.dir=dirV(I&&I.k?I.x:vx,I&&I.k?I.y:vy);gait=H.crouch?1:(I&&I.k>.6||v>3.2)?2:1;var X=H.x,Y=H.y,m=move(vx*dt,vy*dt),full=v*dt;H.mv=m>full*.12?gait:0;V.cam.free=0;
  if(m<full*.3)still+=dt;else still=Math.max(0,still-dt*2);
  if(m>1e-4&&performance.now()-snd>(gait>1?330:H.crouch>1?900:H.crouch?620:470)){snd=performance.now();SND.play(SND.surf(H.y*M.w+H.x),H.crouch>1?.12:H.crouch?.22:gait>1?.6:.42)}
  if(!P&&I&&still>.12){edge+=dt;var a=Math.round(H.fx+I.x*.75),b=Math.round(H.fy+I.y*.75),a2=2*a-H.x,b2=2*b-H.y;if(still>.16&&(a==H.x||b==H.y)&&jumpable(a,b)&&pass(H,a2,b2)&&!solid(a2,b2)){still=0;leap(a2,b2,.75,430)}}
  if(P&&still>.3){still=0;var q=P.p[P.i],F,N;if(!solid(q[0],q[1])&&Math.hypot(q[0]-H.fx,q[1]-H.fy)<1.9&&pass(H,q[0],q[1])&&!P.j){P.j=1;leap(q[0],q[1],0,260)}else{F=flood(H,600);q=P.p[P.p.length-1];N=pathTo(F,q[0],q[1]);if(N&&N.length&&(P.n=(P.n||0)+1)<4){P.p=N;P.i=0;P.j=0}else end(false)}}
 }else{H.mv=0;still=0}
 want();clock(dt)}
function want(){if(T.want&&T.mode!='c'&&!T.over&&!T.busy){stop();startCombat()}}
// часы слоя: обходы, холод, приборы. Стоят, пока открыто окно или идёт разговор
function clock(dt){if(!M||M.base||T.over||T.mode=='c'||UI.busy()||T.busy&&!P)return;acc+=dt;if(acc<STEP)return;acc=0;tick(1);if(T.over)return;worldStep();if(M.lit!==0)relight();detect();want();var n=performance.now();if(n-hud>400){hud=n;UI.hud()}}
// ---------- что под рукой
function near1(){if(!on()||UI.busy()||T.busy||V.aim)return null;var b=null,m=1e9;function t(o,x,y,a,d){var k=Math.hypot(x-H.fx,y-H.fy)-(DIRV[H.dir][0]*(x-H.fx)+DIRV[H.dir][1]*(y-H.fy))*.15+(d||0);if(a&&k<m){m=k;b=o}}
 M.units.forEach(function(u){if(u===H||u.dead||!u.npc&&!u.ally||!u.seen||u.evu&&!u.meetF)return;if(u.ally&&!u.talk)return;t({u:u,t:u.n||'Поговорить'},u.fx,u.fy,Math.hypot(u.fx-H.fx,u.fy-H.fy)<1.7)});
 if(!M.base&&!M.away&&Math.hypot(H.x-M.start.x,H.y-M.start.y)>4)M.away=1;
 M.props.forEach(function(p){if(!can(p)||p.sv<.3&&!M.base||p.exit&&!okRun()&&(!M.away||M.c0.id=='t0'))return;t({p:p,t:lbl(p)||'Осмотреть'},p.cx,p.cy,near(p)&&wallOk(p),p.srch?.35:0)});return b}
function wallOk(p){var w=p.w||1,d=p.d||1,x=Math.max(p.x,Math.min(p.x+w-1,H.x)),y=Math.max(p.y,Math.min(p.y+d-1,H.y));return Math.abs(x-H.x)+Math.abs(y-H.y)<2||!(M.wl[y*M.w+H.x]&&M.wl[H.y*M.w+x])}
var bt=null;
function button(now){if(now-nt<120)return;nt=now;nr=near1();if(!bt){bt=document.createElement('button');bt.id='bact';bt.hidden=true;bt.addEventListener('click',function(e){e.stopPropagation();bt.blur();act1()});el('hud').appendChild(bt)}
 var k=nr?nr.t:'';if(k!=nk){nk=k;bt.hidden=!k;bt.innerHTML=k?(MOB?'':'<kbd>E</kbd>')+'<span>'+UI.esc(X(k))+'</span>':''}}
function act1(){var n=near1();if(!n)return false;end(false);vx=vy=0;H.mv=0;V.pend=null;if(n.u){H.dir=dirV(n.u.fx-H.fx,n.u.fy-H.fy);goTalk(n.u)}else use(n.p);return true}
// ---------- подмена хода по клеткам
var mh0=moveHero;moveHero=function(path,o){if(FAST||T.mode=='c'||!M||T.over)return mh0(path,o);if(!path||!path.length)return Promise.resolve(true);path=path.slice();while(path.length&&M.b[path[path.length-1][1]*M.w+path[path.length-1][0]])path.pop();if(!path.length)return Promise.resolve(false);end(false);V.path=null;V.pend=null;V.cam.free=0;T.stop=0;hold&&(hold.o=hold.o||0);return new Promise(function(r){P={p:path.slice(),i:0,r:r,s:T.busy>0,k:o&&o.walk?.5:1}}).then(function(ok){if(H&&!hop)H.mv=0;UI.hud();return ok})};
var sc0=startCombat;startCombat=function(){if(on()&&!M.base){end(false);vx=vy=0;hop=null;H.z=0;H.mv=0;hold=null;if(Math.hypot(H.fx-H.x,H.fy-H.y)>.02)slide(H,H.x,H.y,160)}return sc0.apply(this,arguments)};
var rs0=reset;reset=function(){P=null;hop=null;vx=vy=acc=edge=still=0;hold=null;stk=null;return rs0.apply(this,arguments)};
addEventListener('mouseup',function(e){if(e.button==0){var h=hold;hold=null;if(h&&h.on&&!P){vx*=.6;vy*=.6}}});addEventListener('blur',function(){hold=null;stk=null});
return{frame:frame,stop:stop,button:button,act:act1,on:on,near:near1,
 stick:function(x,y){stk=x||y?{x:x,y:y}:null},
 press:function(far){if(!on()||UI.busy())return;hold={t:performance.now(),x:MS.x,y:MS.y,o:far||V.hovU||V.hov||V.hovD?1:0}},
 moving:function(){return !!(P||hop||Math.hypot(vx,vy)>.1)},path:function(){return P&&P.p.slice(P.i)}}})();
