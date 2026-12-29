'use strict';
// Проводник: куда идти, где выход и от чего погиб герой
(function(){
var PT=null,PK='',HIT=null;
function lied(){return M.rule=='lie'&&!M.truth}
function seenP(p){return !!M.seen[p.y*M.w+p.x]}
function crow(p){return Math.hypot(p.x-H.x,p.y-H.y)}
// {p:цель, t:подпись, ex:1 — точно, 0 — только сторона света}
function target(){if(!M||!H||T.over)return null;if(M.base){if(G.runs>2)return null;var mk=markOf(),mu=mk&&M.units.filter(function(u){return u.k==mk&&u.npc})[0],bd=!mk&&M.props.filter(function(p){return p.act=='board'})[0];return mu?{p:{x:mu.x,y:mu.y,cx:mu.fx,cy:mu.fy,u:mu},t:X(mu.n),ex:1,path:1}:bd?{p:bd,t:'Дверь 47',ex:1,path:1}:null}var c=M.c0,L=[];
 if(okRun()){M.props.forEach(function(p){if(p.exit&&!p.warp&&!p.gone)L.push(p)});M.relays.forEach(function(p){if(p.on)L.push(p)});L.sort(function(a,b){return crow(a)-crow(b)});if(L[0]&&M.ab){var tp=abNext(L[0]);if(tp!==L[0])return{p:tp,t:'Плёнка: открыть дорогу',ex:1,path:1}}return L[0]?{p:L[0],t:'Выход',ex:1,path:1}:null}
 if(M.steps){var st=step();return st&&st.p?{p:st.p,t:st.go||st.t,ex:1,path:st.path}:null}
 if(lied())return null;
 if(c.goal&&M.goal&&!M.goal.done){if(c.id=='t0')return{p:M.goal,t:G.tut.parcel&&!G.notut&&M.vis[M.goal.y*M.w+M.goal.x]?(MOB?'Нажмите на стол':'Щёлкните по столу'):'Оставить посылку',ex:1,path:1};L.push({p:M.goal,t:IT[c.goal].n,ex:seenP(M.goal)||!!G.perks.p3})}
 if(c.needRelay&&M.relays.filter(function(p){return p.on}).length<c.needRelay)M.relays.forEach(function(p){if(!p.on)L.push({p:p,t:'Ретранслятор',ex:seenP(p)})});
 L.sort(function(a,b){return b.ex-a.ex||crow(a.p)-crow(b.p)});return L[0]||null}
function way(p){var k=[H.x,H.y,p.x,p.y,M.seed,T.er|0].join();if(k!=PK){PK=k;PT=wayTo(p)}return PT}
// ---------- рисунок
function arrow(x,y,a,s){ox.save();ox.translate(x,y);ox.rotate(a);ox.beginPath();ox.moveTo(s,0);ox.lineTo(-s*.62,-s*.78);ox.lineTo(-s*.25,0);ox.lineTo(-s*.62,s*.78);ox.closePath();ox.lineWidth=5;ox.lineJoin='round';ox.strokeStyle='rgba(8,12,14,.92)';ox.stroke();ox.fillStyle='#ffc14a';ox.fill();ox.restore()}
var RC=null,RT=0;function panel(){var n=performance.now();if(n-RT>300){RT=n;RC=['right','order'].map(function(k){var e=el(k),r=e&&e.getBoundingClientRect();return r&&r.height>4&&r.width>4?r:null}).filter(Boolean)}return RC}
function plate(t,x,y,sz){ox.font='700 '+sz+'px Narrow';var w=ox.measureText(t).width+18,h=sz+11;
 panel().forEach(function(r){if(x+w/2>r.left-6&&x-w/2<r.right+6&&y+h/2>r.top-4&&y-h/2<r.bottom+4){if(r.left-w-14>4&&r.left>innerWidth*.45)x=r.left-10-w/2;else y=r.bottom+8+h/2}});
 var hp=cell2scr(H.fx,H.fy,.9),z=V.cam.z;if(Math.abs(x-hp[0])<w/2+20*z&&Math.abs(y-hp[1])<h/2+58*z&&Math.hypot(x-hp[0],y-hp[1])>1)y=y<hp[1]+10?hp[1]-66*z-h/2:hp[1]+70*z+h/2;ox.fillStyle='rgba(11,17,20,.88)';ox.strokeStyle='#f0a23a';ox.lineWidth=1.5;ox.beginPath();ox.roundRect(x-w/2,y-h/2,w,h,3);ox.fill();ox.stroke();ox.fillStyle='#ffd98a';ox.textAlign='center';ox.fillText(t,x,y+sz*.35);return[x-w/2,y-h/2,w,h]}
function steps(n){return n+' '+pl(n,'шаг','шага','шагов')}
function paint(now){HIT=null;if(V.cine||UI.busy()||T.mode=='c'||!el('res').hidden)return;var g=target();if(!g)return;var p=g.p,W=innerWidth,Hh=VH(),z=V.cam.z,P=g.ex?way(p):null;
 // пока до цели есть дверь, указываем на дверь: по прямой через стену не пройти
 var wp=null;if(g.path&&P&&!(M.vis[p.y*M.w+p.x]&&P.length<9))for(var k=1;k<P.length;k++)if(doorAt(P[k][0],P[k][1])){wp=P[k];break}
 var c=wp?cell2scr(wp[0],wp[1],0):cell2scr(p.cx,p.cy,0),h=cell2scr(H.fx,H.fy,.8),l=MOB?74:70,r=W-(MOB?74:W>1100?250:90),t=MOB?(W>Hh?96:138):140,b=Hh-(MOB?(W>Hh?92:176):120),sz=MOB?15:17,n=P?P.length:0,tb=el('toasts');
 // пока висит сообщение, стрелка держится под ним
 if(tb.firstChild){var tr=tb.getBoundingClientRect();if(tr.height)t=Math.max(t,Math.min(b-70,tr.bottom+16))}
 var top=c[1]-(wp?120:p.exit?95:70)*z,inn=c[0]>l-30&&c[0]<r+30&&top-30>t-50&&c[1]<b+20;
 if(g.ex&&inn){var near=n<1,by=Math.min(c[1]-8,Math.max(top-12,(MOB?(W>Hh?88:108):100)+53))-Math.abs(Math.sin(now/330))*9;arrow(c[0],by,Math.PI/2,15);if(!V.hov||g.path){var t1=near&&g.path?g.t:g.t+(n?' · '+steps(n):'');ox.font='700 '+sz+'px Narrow';var w1=ox.measureText(t1).width/2+15,a=plate(t1,Math.max(w1,Math.min(W-w1-(MOB?48:W>1100&&by<340?244:4),c[0])),by-31,sz);HIT={x:a[0]-8,y:a[1]-8,w:a[2]+16,h:c[1]-a[1],p:p,g:g,pl:a,ar:[c[0],by],wp:wp}}return}
 var an=Math.atan2(c[1]-h[1],c[0]-h[0]);if(!g.ex)an=Math.round(an/(Math.PI/4))*Math.PI/4;
 var dx=Math.cos(an),dy=Math.sin(an),ox0=Math.max(l,Math.min(r,h[0])),oy0=Math.max(t,Math.min(b,h[1])),kx=dx>0?(r-ox0)/dx:dx<0?(l-ox0)/dx:1e9,ky=dy>0?(b-oy0)/dy:dy<0?(t-oy0)/dy:1e9,kk=Math.max(0,Math.min(Math.abs(dx)<1e-6?1e9:kx,Math.abs(dy)<1e-6?1e9:ky)),x=ox0+dx*kk,y=oy0+dy*kk,wob=Math.sin(now/260)*4;
 panel().forEach(function(q){if(x>q.left-26&&x<q.right+26&&y>q.top-24&&y<q.bottom+24){if(q.left>W*.45&&q.left>90)x=q.left-28;else y=q.bottom+28}});
 var tx=g.t+(g.ex?(n?' · '+steps(n):''):': в той стороне');ox.font='700 '+sz+'px Narrow';var hw=ox.measureText(tx).width/2+12,px=Math.max(hw+6,Math.min(W-hw-(MOB?60:W>1100?(y<340?244:12):10),x-dx*(hw*.4+20))),py=y-dy*30;if(Math.abs(dy)<.5)py=y+31;
 var e=plate(tx,px,py,sz);if(x>e[0]-18&&x<e[0]+e[2]+18&&y>e[1]-18&&y<e[1]+e[3]+18)y=e[1]-22>t-20&&dy<.3?e[1]-22:e[1]+e[3]+22;var bb=V.bb;if(bb&&bb[4]==now&&x>bb[0]-20&&x<bb[0]+bb[2]+20&&y>bb[1]-20&&y<bb[1]+bb[3]+14)y=bb[1]-24;arrow(x+dx*wob,y+dy*wob,an,MOB?17:20);if(g.ex)HIT={x:Math.min(e[0],x-24),y:Math.min(e[1],y-24),w:Math.max(e[0]+e[2],x+24)-Math.min(e[0],x-24),h:Math.max(e[1]+e[3],y+24)-Math.min(e[1],y-24),p:p,g:g,e:e,pl:e,ar:[x,y]}}
var ov0=ovl;ovl=function(now){ov0(now);if(M&&H&&(M.base||T.max)){paint(now);if(!M.base&&M.c0.id=='t0'&&M.goal&&!M.goal.done&&M.vis[M.goal.y*M.w+M.goal.x]&&!T.busy&&!UI.busy()&&crow(M.goal)<9)tip()}};
var tipd=0;function tip(){if(G.tut.parcel||performance.now()-tipd<900)return;tipd=performance.now();UI.tut('parcel')}
UI.gHit=function(){return HIT};
// нажали на саму стрелку или подпись: идём к цели, но не дальше уже увиденного
// под подписью и стрелкой мог оказаться другой человек или вещь: тогда нажатие достаётся им, а не цели
function other(h,x,y){var l=h.pl;if(x>=l[0]-4&&x<=l[0]+l[2]+4&&y>=l[1]-4&&y<=l[1]+l[3]+4||Math.hypot(x-h.ar[0],y-h.ar[1])<=26)return false;
 var u=pickUnit(x,y);if(u&&u!==H)return u!==h.p.u;var a=pickAt(x,y,h.e?0:1);if(!a)return false;if(h.e)return true;if(a.p)return a.p.x!=h.p.x||a.p.y!=h.p.y;return !(h.wp&&a.d.x==h.wp[0]&&a.d.y==h.wp[1])&&!(a.d.x==h.p.x&&a.d.y==h.p.y)}
UI.gTap=function(x,y){var h=HIT;if(!h||x<h.x||y<h.y||x>h.x+h.w||y>h.y+h.h||!heroCan()||other(h,x,y))return false;V.pend=null;V.cam.free=0;if(h.p.u){goTalk(h.p.u);return true}if(seenP(h.p)&&M.vis[h.p.y*M.w+h.p.x]){use(h.p);return true}
 var P=wayTo(h.p);if(P&&!P.length){use(h.p);return true}if(!P)return false;var k=0;while(k<P.length&&M.seen[P[k][1]*M.w+P[k][0]])k++;k=Math.max(k,Math.min(2,P.length));while(k>1&&doorAt(P[k-1][0],P[k-1][1])&&k<P.length)k++;go(P.slice(0,k));return true};
setInterval(function(){if(M&&!M.base&&!MOB&&!UI.win()&&T.max&&!T.over)UI.map()},220);
// ---------- от чего погиб герой
var SRC={floor:'стёртый пол',bleed:'кровотечение',event:'находка в слое',cold:'холод слоя',shock:'ток от воды и железа',late:'запоздалый удар слоя',boom:'взрыв'};
var hu0=hurt;hurt=function(t,n,a,o){if(t!==H||t.dead||T.over||M.base)return hu0(t,n,a,o);var k=o&&o.why||(a===H?'boom':a&&a.n?'u:'+un(a):'boom'),h=t.hp,d=T.dm=T.dm||{};T.dlast=k;d[k]=(d[k]||0)+.01;try{return hu0(t,n,a,o)}finally{d[k]+=Math.max(0,h-Math.max(0,t.hp))}};
var sr0=startRun;startRun=function(){if(!T.starting){T.dm=null;T.dlast=null}return sr0.apply(this,arguments)};
function name(k){return k.indexOf('u:')==0?k.slice(2):SRC[k]||'слой'}
UI.whyDead=function(){if(!H||!H.dead)return '';
 var k=T.dlast,d=T.dm||{},s,m=Object.keys(d).sort(function(a,b){return d[b]-d[a]})[0];if(!k)return 'Здоровье кончилось.';
 if(k=='floor')s='Вы стояли на стёртом полу. В бою с белого пола лучше уйти.';else if(k=='bleed')s='Вы истекли кровью. Аптечка на поясе останавливает кровотечение.';else if(k.indexOf('u:')==0)s='Вас убил враг: '+name(k)+'.';else s='Последний удар нанёс '+name(k)+'.';
 if(m&&m!=k)s+=' Больше всего здоровья отнял другой источник: '+name(m)+' (−'+Math.round(d[m])+').';else if(k.indexOf('u:')==0)s+=' Он отнял '+Math.round(d[k])+' здоровья.';
 if(k.indexOf('u:')==0)s+=' Держитесь за укрытием и лечитесь аптечкой, пока здоровья больше трети.';return s};
var rs=UI.result;UI.result=function(ok,why){var t=!ok&&G&&M&&M.c0?UI.whyDead():'',r=rs.apply(this,arguments);if(t&&!FAST){var h=document.querySelector('#res .rc h1');if(h){var p=document.createElement('p');p.className='why';p.textContent=X(t);h.after(p)}}return r};
})();
