'use strict';
// Тактика: точный урон, замахи врагов, толчок, обходы и поле зрения, высоты. Подключать сразу после combat.js.
var PMUL=1.5,DIR8={};DIRV.forEach(function(v,k){DIR8[v[0]+','+v[1]]=k});
function dirTo(a,t){var dx=t.x-a.x,dy=t.y-a.y,b=0,m=-9;for(var k=0;k<8;k++){var v=DIRV[k],q=(dx*v[0]+dy*v[1])/Math.hypot(v[0],v[1]);if(q>m){m=q;b=k}}return b}
function hAt(x,y){return M&&M.hz&&M.in(x,y)?M.hz[y*M.w+x]:0}
// ---------- точный урон: один выстрел, целый залп
function shots(a,o){var w=wdef(a);if(w.melee)return 1;if(a===H){var it=curW();return Math.min(o&&o.burst?w.burst+(SH.perks.s4?1:0):1,it&&w.mag?it.am:1)}return w.burst||1}
function exact(a,t,o){if(a.fake)return 0;var w=wdef(a),p=hitCh(a,t,o).p,R=dmgRange(a,t,o);if(p<15)return 0;return Math.max(1,Math.round((R[0]+R[1])/2*(1+(w.crit||5)*.006)*p/100*(t.open&&ownerSide(a)?1.5:1)))}
function volley(a,t,o){return exact(a,t,o)*Math.max(1,shots(a,o))}
// ---------- замахи
function planCells(u){var p=u.plan,C=[],Z={},k,x,y,v;if(!p||u.dead)return C;
 function add(x,y){if(!M.in(x,y))return false;var i=y*M.w+x;if(M.wl[i]||!M.f[i])return false;if(!Z[i]&&(x!=u.x||y!=u.y)){Z[i]=1;C.push([x,y])}return true}
 if(p.k=='arc'){(p.n?[0]:[-1,0,1]).forEach(function(d){v=DIRV[(p.d+d+8)%8];var q={x:u.x+v[0],y:u.y+v[1]};if(M.in(q.x,q.y)&&meleeOk(u,q)&&Math.abs(hAt(q.x,q.y)-hAt(u.x,u.y))<.8)add(q.x,q.y)})}
 else if(p.k=='lunge'||p.k=='charge'){v=DIRV[p.d];for(k=1;k<=p.r;k++){x=u.x+v[0]*k;y=u.y+v[1]*k;if(!M.in(x,y)||M.wl[y*M.w+x]||M.o[y*M.w+x]||doorAt(x,y)&&!doorAt(x,y).open||hAt(x,y)-hAt(u.x,u.y)>.8)break;if(!add(x,y))break;var o=unitAt(x,y);if(o&&o.at=='lastik')break}}
 else if(p.k=='ray'){var sx=u.x+p.s[0],sy=u.y+p.s[1],L=Math.max(Math.abs(p.x),Math.abs(p.y))||1,hi=hAt(u.x,u.y)>=.8;for(k=1;k<=p.r;k++){x=Math.round(sx+p.x*k/L+1e-4);y=Math.round(sy+p.y*k/L+1e-4);if(!M.in(x,y)||opq(x,y)&&!(M.hz&&hi&&M.hz[y*M.w+x]>=.8&&!M.wl[y*M.w+x]))break;add(x,y);o=unitAt(x,y);if(o&&o!==u&&!o.dead&&!p.p)break;
   if(p.w&&k==L)(Math.abs(p.x)>=Math.abs(p.y)?[[0,1],[0,-1]]:[[1,0],[-1,0]]).forEach(function(q){if(line(x,y,x+q[0],y+q[1])&&!opq(x+q[0],y+q[1]))add(x+q[0],y+q[1])})}}
 else if(p.k=='blob'){x=u.x+p.x;y=u.y+p.y;if(M.in(x,y)&&line(u.x,u.y,x,y))for(var a=-1;a<2;a++)for(var b=-1;b<2;b++)if(!opq(x+a,y+b)&&line(x,y,x+a,y+b)&&!(p.c&&a&&b))add(x+a,y+b)}
 return C}
function planDmg(u,t){var p=u.plan||u.pl0;if(u.fake||!p)return 0;if(p.gr)return DIF.boom(t);var d;if(p.k=='blob'){var R=dmgRange(u,t);d=(R[0]+R[1])/2*.85}else d=exact(u,t)*(wdef(u).melee?1:Math.max(1,shots(u)*.8));return Math.max(1,Math.round(d*PMUL*(p.m||1)*(t.team?.8:1)))}
// что случится с клеткой: список {u,d}
var dgK='',dgV=null;
function dangers(){var s=T.round+'|';foes().forEach(function(u){if(u.plan)s+=u.id+','+u.x+','+u.y+','+u.plan.k+u.plan.d+';'});M.units.forEach(function(u){s+=u.dead?'':u.x+'.'+u.y+' '});if(s===dgK&&dgV)return dgV;dgK=s;dgV={};foes().forEach(function(u){if(u.plan)planCells(u).forEach(function(c){var i=c[1]*M.w+c[0];(dgV[i]=dgV[i]||[]).push(u)})});return dgV}
function dangerAt(x,y,t){var L=dangers()[y*M.w+x],n=0;if(!L)return 0;var o=t||H,X=o.x,Y=o.y;o.x=x;o.y=y;L.forEach(function(u){if(u!==t)n+=planDmg(u,o)});o.x=X;o.y=Y;return n}
function dropPlan(u,why){if(!u.plan)return;u.plan=null;if(why)flt(u,why,'#a8e0a0')}
function rayFrom(u,t){if(line(u.x,u.y,t.x,t.y))return[0,0];var L=leans(u.x,u.y);for(var i=1;i<L.length;i++)if(line(L[i][0],L[i][1],t.x,t.y))return[L[i][0]-u.x,L[i][1]-u.y];return null}
function mkPlan(u,t){var w=wdef(u),d=dirTo(u,t),v=DIRV[d],D=Math.max(Math.abs(t.x-u.x),Math.abs(t.y-u.y)),al=t.x-u.x==v[0]*D&&t.y-u.y==v[1]*D,p=null;
 function mates(q){u.plan=q;var C=planCells(u),bad=0,hit=0;C.forEach(function(c){var o=unitAt(c[0],c[1]);if(o===t)hit=1;else if(o&&o.team==u.team&&!o.fake)bad++});u.plan=null;return{hit:hit,bad:bad}}
 if(w.melee){
  if(u.k=='lastik'){if(al&&D<=5&&D>1){p={k:'charge',d:d,r:5,m:1.1};if(!mates(p).hit||mates(p).bad)p=null}if(!p&&adj(u,t)&&meleeOk(u,t))p={k:'arc',d:d}}
  else if(u.e.ai=='hitrun'){if(al&&D<=3){p={k:'lunge',d:d,r:3};if(!mates(p).hit||mates(p).bad)p=null}if(!p&&adj(u,t)&&meleeOk(u,t))p={k:'arc',d:d,n:1}}
  else if(adj(u,t)&&meleeOk(u,t)){p={k:'arc',d:d};if(mates(p).bad)p.n=1}
  return p&&mates(p).hit?p:null}
 if(!los(u,t)||dist(u,t)>(w.rng||10)+2)return null;
 if(u.at=='klyaksa'||w.snd=='spit'){p={k:'blob',x:t.x-u.x,y:t.y-u.y};return line(u.x,u.y,t.x,t.y)?p:null}
 if(u.e.ai=='boss'&&(u.bt=(u.bt||0)+1)%2==0&&line(u.x,u.y,t.x,t.y))return{k:'blob',x:t.x-u.x,y:t.y-u.y,m:.9};
 if(hitCh(u,t).p<15)return null;var s=rayFrom(u,t);if(!s)return null;
 p={k:'ray',s:s,x:t.x-u.x-s[0],y:t.y-u.y-s[1],r:Math.min(16,(w.rng||10)+3),w:w.burst||w.id=='shotgun'||w.snd=='shotgun'||u.k=='marauder'?1:0,p:u.e.ai=='sniper'||u.e.ai=='boss'?1:0};
 return mates(p).hit?p:null}
// удар по отмеченным клеткам
var afterHit=null;
async function strike(u){u.open=0;var C=planCells(u),p=u.plan,w=wdef(u),A=ATL[u.at]||{};if(!p)return;if(u.stun>=3){u.plan=null;return}u.pl0=p;
 var V0=[],see=u.seen||C.some(function(c){return M.vis[c[1]*M.w+c[0]]==1});C.forEach(function(c){var o=unitAt(c[0],c[1]);if(o&&!o.npc&&o!==u)V0.push([o,planDmg(u,o)])});
 u.plan=null;if(see&&!FAST){V.cam.fol=V0.some(function(q){return q[0]===H})?null:u;await wait(V0.length?130:60)}
 var end=p.k=='blob'?{x:u.x+p.x,y:u.y+p.y}:C.length?{x:C[p.k=='arc'?C.length>>1:C.length-1][0],y:C[p.k=='arc'?C.length>>1:C.length-1][1]}:null;if(end){end.fx=end.x;end.fy=end.y;face(u,end)}
 var gun=!w.melee,an=gun?(A.shoot?'shoot':'melee'):u.k=='skrepka'?'melee':w.anim||(A.melee?'melee':'punch');if(!A[an])an=A.melee?'melee':'idle';u.aimT=gun?1:0;
 var pr=see?play(u,an):null,snd=w.snd||'pistol';
 if(gun){var n=p.gr?1:w.burst||1;for(var i=0;i<n;i++){if(see){SND.play(snd,.7);shake(.12)}if(end)fxTracer(u,end,p.gr?'spit':snd=='eraser'?'eraser':snd=='taser'?'taser':snd=='spit'?'spit':'b',!!V0.length);if(see)await wait(snd=='spit'?280:75)}}
 else if(see){SND.play('swing',.5);await wait(200)}
 if(u.fake){if(V0.length){flt(V0[0][0],'пустота','#8fc7a0');L('Удар прошёл насквозь: врага не существует.','dim');u.gone=1;u.dead=1;fxPaper(u.x,u.y,14)}V.cam.fol=null;return}
 if(p.k=='charge')await charge(u,p,V0,C);
 else for(i=0;i<V0.length;i++){await land(u,V0[i][0],V0[i][1],w);if(T.over)return}
 if(p.k=='blob'&&u.e.nocov)C.forEach(function(c){if(!M.b[c[1]*M.w+c[0]])M.pud[c[1]*M.w+c[0]]=1});
 if(p.gr&&end&&see){fxBoom(end.x,end.y,1.3);SND.play('boom',.7);shake(.3)}
 if(!V0.length&&p.k!='charge'&&!u.fake&&!p.cut&&!p.gr){u.open=1;if(see){flt(u,'раскрылся','#a8e0a0');L(un(u)+' бьёт в пустоту и раскрывается: до конца вашего хода урон по нему в полтора раза выше.','good')}}
 if(u.k=='lastik'&&u.e.eat&&V0.length){L('Ластик оставляет белый след.','dim')}
 if(window.PROPHIT)C.forEach(function(c){PROPHIT(c[0],c[1],u,gun)});
 u.supp=Math.max(0,(u.supp||0)-1);if(pr)await pr;if(see)await wait(60);u.aimT=0;V.cam.fol=null;UI.hud()}
async function land(u,t,d,w){if(t.dead||t.down)return;if(t.fake){hurt(t,99,u);return}SND.play('hit_'+(t.e?t.e.sn:'human'),.8);fxBlood(t,t.e?t.e.sn:'human');if(t.at!='lastik')play(t,'hit');t.lp='torso';var h=t.hp;hurt(t,d,u,{});if(t.team&&h>t.hp)L(un(u)+' задевает своего: '+un(t)+'.','good');
 if(!t.dead&&!t.down){if(w.stun&&!(w.el&&M.rule=='dark'))stun(t,w.stun);if(w.bleed)t.bleed=Math.max(t.bleed,2);if((w.burst||w.supp)&&!(t.e&&t.e.boss))t.supp=Math.min(3,(t.supp||0)+1);if(w.kb||u.e.kb)await push(t,DIRV[dirTo(u,t)],Math.min(2,w.kb||u.e.kb),u,4)}
 if(afterHit&&!T.over)afterHit(u,t,h-t.hp)}
// рывок Ластика: едет по прямой, сносит людей, о стену оглушается
async function charge(u,p,V0,C){var v=DIRV[p.d];for(var k=1;k<=p.r;k++){var x=u.x+v[0],y=u.y+v[1],o=unitAt(x,y);
  if(o&&!o.npc){var q=V0.filter(function(z){return z[0]===o})[0];await land(u,o,q?q[1]:planDmg(u,o),{kb:2});if(T.over||!o.dead)return}
  if(!M.in(x,y)||M.wl[y*M.w+x]||M.b[y*M.w+x]&&M.o[y*M.w+x]){SND.play('thud',.9);shake(.4);hurt(u,8,null,{raw:1});if(!u.dead){u.stun=(u.stun||0)+4;flt(u,'оглушён','#ffe070');L('Ластик с разгона бьётся о стену.','good')}return}
  if(!pass(u,x,y)){var pp=M.props.filter(function(z){return !z.gone&&x>=z.x&&x<z.x+(z.w||1)&&y>=z.y&&y<z.y+(z.d||1)})[0];if(pp&&!pp.goal&&!pp.hl&&!pp.exit&&!pp.loot&&!pp.gear&&!pp.relay&&!pp.must&&!pp.act&&!pp.dev){M.rem(pp);fxPaper(x,y,10);SND.play('thud',.7)}else return;if(!pass(u,x,y))return}
  await slide(u,x,y,80)}}
// ---------- толчок и столкновения: v — направление, n — клеток, dm — урон о преграду
async function push(t,v,n,a,dm){if(t.dead||t.down||T.over||t.npc)return;if((t.at=='lastik'||t.e&&t.e.boss)&&!(M.rule=='light'&&t.at=='lastik'))return;if(M.rule=='light')n+=2;dm=dm==null?6:dm;
 for(var i=0;i<n;i++){var X=t.x+v[0],Y=t.y+v[1],j=Y*M.w+X;if(!M.in(X,Y))return;
  if(M.pit&&M.pit[j]){await slide(t,X,Y,90);return fall(t,a)}
  var o=unitAt(X,Y),d=doorAt(X,Y),up=hAt(X,Y)-hAt(t.x,t.y);
  if(d&&!d.open&&!o){if(d.lock){}else{doorOpen(d);d.open=1}}
  if(o&&!o.npc){SND.play('thud',.7);shake(.25);bump(t,dm,a);bump(o,dm,a);return}
  if(up>.6||o||(!pass(t,X,Y)&&!M.er[j])||d&&!d.open){SND.play('thud',.7);shake(.25);bump(t,dm,a);if(window.PROPHIT)PROPHIT(X,Y,t,0,1);return}
  await slide(t,X,Y,75);if(t.plan)dgK='';
  if(up<-.6){L(un(t)+(t.hero?': вы срываетесь вниз.':' летит вниз.'),mine(t)?'bad':'good');SND.play('thud',.8);bump(t,10,a);return}
  if(t.team&&M.er[j]&&!(t.e&&t.e.boss))return fall(t,a)}
 if(mine(t)||mine(a))relight()}
function bump(t,n,a){if(t.dead)return;if(mine(t)&&as(t,function(){return gx('soft')}))n=Math.ceil(n/2);hurt(t,n,a);if(!t.dead&&!mine(t)&&!t.ally){dropPlan(t,'замах сорван')}else if(mine(t)&&!t.down)t.stun=Math.min(3,(t.stun||0)+1)}
function fall(t,a){if(mine(t)||t.ally){hurt(t,12,a,{});var p=freeNear(t.x,t.y,3);if(p&&!T.over){t.x=t.fx=p[0];t.y=t.fy=p[1];relight()}return}L(un(t)+': больше нет. Там не было пола.','good');t.rz=0;t.fadeP=1;hurt(t,999,a,{raw:1});t.gone=1;fxPaper(t.x,t.y,16)}
function canShove(t){return t&&t.team&&!t.dead&&!t.npc&&adj(H,t)&&meleeOk(H,t)&&Math.abs(hAt(H.x,H.y)-hAt(t.x,t.y))<.8&&!(t.e.boss||t.at=='lastik'&&M.rule!='light')}
function shoveTo(t){var v=DIRV[dirTo(H,t)],n=1+(M.rule=='light'?2:0)+(SH.perks.m2?1:0)+gx('push'),x=t.x,y=t.y,r={x:x,y:y,k:'go',v:v,n:n};for(var i=0;i<n;i++){var X=x+v[0],Y=y+v[1],j=Y*M.w+X;if(!M.in(X,Y))break;if(M.pit&&M.pit[j]||M.er[j]){r.k='fall';r.x=X;r.y=Y;return r}var o=unitAt(X,Y);if(o||!pass(t,X,Y)||doorAt(X,Y)&&!doorAt(X,Y).open||hAt(X,Y)-hAt(x,y)>.6){r.k='hit';r.o=o;return r}if(hAt(X,Y)-hAt(x,y)<-.6){r.k='drop';r.x=X;r.y=Y;return r}x=X;y=Y;r.x=x;r.y=y}return r}
async function shove(t){if(!heroCan()||!t||t.dead)return false;if(t.e&&(t.e.boss||t.at=='lastik'&&M.rule!='light')){UI.toast('Не сдвинуть: слишком тяжёлый','bad');SND.play('no');return false}
 if(!canShove(t)){UI.toast('Толкнуть можно только вплотную','bad');SND.play('no');return false}
 return act(2,async function(){if(T.mode!='c'){T.amb=1;tick(2)}var was=t.al;face(H,t);play(H,'punch');await wait(120);SND.play('swing',.6);if(t.fake){hurt(t,99,H);return}var v=DIRV[dirTo(H,t)];await push(t,v,1+(SH.perks.m2?1:0)+gx('push'),H,6);if(!t.dead&&!was)alert(t,'толчок');noise(H.x,H.y,4,'возня');if(T.mode!='c')T.want=foes().some(function(u){return u.al})?1:T.want;calcVis()})}
// ---------- мир ходит вместе с героем: обходы, проверка шума
function inCone(u,x,y){var v=DIRV[u.dir],dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy)||1;return (dx*v[0]+dy*v[1])/d/Math.hypot(v[0],v[1])>=.45}
function seesCell(u,x,y,s){var d=dist(u,{x:x,y:y});if(d>(s||sightOf(u)))return false;if(!inCone(u,x,y)&&d>1.2)return false;return los(u,{x:x,y:y})}
function lure(u,x,y,t){if(u.al||u.dead||u.npc||u.dummy)return;if(u.sleep){u.sleep=0;u.crouch=0;t=(t||5)-2;flt(u,'проснулся','#e7c27a')}else if(!u.inv)flt(u,'?','#ffd98a',1);u.inv={x:x,y:y,t:t||5};u.pp=null;if(u.seen)SND.play('ui',.3)}
function stepPath(u,x,y){if(!u.pp||!u.pp.length||u.ppk!=x+','+y||!adj(u,{x:u.pp[0][0],y:u.pp[0][1]})){var F=flood(u,90,1,1);u.ppk=x+','+y;var P=pathTo(F,x,y);if(!P){var b=null,m=1e9;for(var a=-2;a<3;a++)for(var c=-2;c<3;c++)if(M.in(x+a,y+c)){var q=F.d[(y+c)*M.w+x+a]+Math.hypot(a,c)*3;if(q<m){m=q;b=[x+a,y+c]}}if(b&&m<1e8)P=pathTo(F,b[0],b[1])}u.pp=P||[]}
 if(!u.pp.length)return 0;var n=u.pp[0],o=unitAt(n[0],n[1]);if(mine(o)&&!o.down)return -1;if(o){u.pp=null;return 0}u.pp.shift();u.stp=stepTo(u,n,0).then(function(){u.mv=0});return 1}
function worldStep(){if(!M||M.base||T.mode=='c'||T.over)return;foes().forEach(function(u){if(u.al||u.dummy||u.k=='x_dummy')return;if(u.stun>0){u.stun--;return}if(u.sleep)return;var r;
  if(u.inv){r=dist(u,u.inv)>1.4?stepPath(u,u.inv.x,u.inv.y):0;if(r==-1){alert(u,'столкнулись');return}if(!r){if(--u.inv.t<=0){u.inv=null;u.pp=null;if(u.seen)flt(u,'показалось','#b8c4c8')}else if(u.inv.t%2==0)u.dir=(u.dir+(u.id%2?2:6))%8}return}
  if(u.pat&&u.pat.length){var w=u.pat[u.pi||0];if(u.x==w[0]&&u.y==w[1]){if(u.pw>0){u.pw--;return}u.pi=((u.pi||0)+1)%u.pat.length;u.pw=1;w=u.pat[u.pi]}r=stepPath(u,w[0],w[1]);if(r==-1)alert(u,'столкнулись');else if(!r&&(u.pbad=(u.pbad||0)+1)>5){u.pbad=0;u.pi=((u.pi||0)+1)%u.pat.length}return}
  if(u.x!=u.home[0]||u.y!=u.home[1]){stepPath(u,u.home[0],u.home[1]);return}
  u.lk=(u.lk==null?u.id*3:u.lk)+1;if(u.lk%9==0){u.d0=u.d0==null?u.dir:u.d0;u.dir=(u.d0+[1,0,7,0][(u.lk/9|0)%4])%8}})}
function waitStep(){if(!M||M.base||T.mode=='c'||!heroCan())return;T.busy++;tick(1);if(T.over){T.busy--;return}worldStep();relight();detect();UI.hud();setTimeout(function(){T.busy=Math.max(0,T.busy-1);if(T.want&&T.mode!='c'&&!T.over)startCombat()},FAST?0:190)}
// нарисованное на полу поле зрения: 1 — видит, 2 — заметит сразу
var scK='',scV=null;
function sightCells(){if(!M||M.base||T.mode=='c'||T.over)return null;var U=foes().filter(function(u){return !u.al&&!u.sleep&&u.seen&&!u.dummy}),k=[H.x,H.y,H.crouch].join();U.forEach(function(u){k+='|'+u.x+','+u.y+','+u.dir});if(k===scK)return scV;scK=k;scV={};U.forEach(function(u){var s=sightOf(u),R=Math.ceil(s);for(var y=u.y-R;y<=u.y+R;y++)for(var x=u.x-R;x<=u.x+R;x++){if(!M.in(x,y))continue;var i=y*M.w+x;if(M.b[i]&&!M.hz||M.wl[i]||!M.f[i]||!M.seen[i]||scV[i]==2)continue;if(seesCell(u,x,y,s))scV[i]=dist(u,{x:x,y:y})<4&&!H.crouch?2:1}});return scV}
