'use strict';
// Стойки (стоя, присев, лёжа), очередь конусом, разброс броска, перехват в секторе
function prn(u){return !!u&&u.crouch===2&&!u.down&&!u.dead}
// режим огня выбранного бойца
function fireO(u){u=u||H;var w=u&&wdef(u);return u&&u.fm&&w.burst?{burst:1}:{}}
function setMode(){var w=wdef(H);if(!w.burst){UI.toast('Это оружие бьёт только одиночными','bad');SND.play('no');return}H.fm=H.fm?0:1;SND.play('reload',.35);dirtyHover();refreshRange();UI.hud();if(H.fm)UI.tut&&UI.tut('burst')}
function angTo(vx,vy,dx,dy){var l=Math.hypot(vx,vy)*Math.hypot(dx,dy)||1;return Math.acos(Math.max(-1,Math.min(1,(vx*dx+vy*dy)/l)))}
// клетки, куда разлетается очередь: полоса у стрелка, дальше расходится. half — половина угла, r — дальность
function fan(a,vx,vy,half,r,slim){var C=[],R=Math.ceil(r);for(var y=a.y-R;y<=a.y+R;y++)for(var x=a.x-R;x<=a.x+R;x++){if(!M.in(x,y)||x==a.x&&y==a.y)continue;var i=y*M.w+x,dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy);if(d>r||M.wl[i]||!M.f[i])continue;var g=angTo(vx,vy,dx,dy);if(g>1.4||g>half&&(!slim||Math.sin(g)*d>.55))continue;if(line(a.x,a.y,x,y))C.push([x,y])}return C}
var CONE=.23,cnK='',cnV=null;
function burstCells(a,t){return fan(a,t.x-a.x,t.y-a.y,CONE,Math.min(12,dist(a,t)+4),1)}
// кого заденет очередь кроме самой цели: каждый третий патрон уходит в сторону
function burstHits(a,t){var n=Math.max(1,Math.round(shots(a,{burst:1})/3)),L=[];burstCells(a,t).forEach(function(c){var u=unitAt(c[0],c[1]);if(!u||u===t||u===a||u.npc||u.gone||u.down)return;L.push({u:u,d:u.fake?99:exact(a,u,{burst:1})*n})});return L.filter(function(q){return q.d>0})}
function matesIn(a,t){return burstHits(a,t).filter(function(q){return !q.u.team})}
// сектор перехвата: 90 градусов в выбранную сторону; owv пуст — смотрит кругом, но навскидку
var SECT=.79;
function inSect(u,m){return !u.owv||angTo(u.owv[0],u.owv[1],m.x-u.x,m.y-u.y)<=SECT+.01}
function owR(u){return wdef(u).melee?1.5:wdef(u).rng||11}
function sectCells(u,v){return v?fan(u,v[0],v[1],SECT,owR(u)):fan(u,1,0,9,owR(u))}
function owAim(){if(T.mode!='c'||!heroCan())return;var w=wdef(H),i=curW();if(w.mag&&i.am<=0){UI.toast('Сначала перезарядите','bad');SND.play('no');return}if(!need(apCost(H)))return;
 if(V.aim&&V.aim.ow){V.aim=null;V.aoe=null;return overwatch()}V.aim={ow:1};UI.toast(MOB?'Куда смотреть? Коснитесь клетки':'Куда смотреть? Щелчок — сектор, ещё раз O — кругом');dirtyHover()}
// бросок: вблизи точно, дальше трёх клеток может снести на соседнюю
function scat(d){return Math.max(0,Math.min(48,Math.round((d-3)*9-(SH.perks.t3?15:0)-(H.crouch===2?-10:0))))}
function scatter(x,y){var d=dist(H,{x:x,y:y});if(!chance(scat(d)))return[x,y];var L=[];for(var k=0;k<8;k++){var X=x+DIRV[k][0],Y=y+DIRV[k][1];if((X!=H.x||Y!=H.y)&&M.in(X,Y)&&!M.wl[Y*M.w+X]&&M.f[Y*M.w+X]&&line(x,y,X,Y))L.push([X,Y])}return L.length?L[Math.floor(Math.random()*L.length)]:[x,y]}
// кадры «лёжа» лежат в отдельных атласах и грузятся, когда кто-то лёг
function layAtl(u){if(window.NODRAW||!window.PRONE)return;[u.at,u.wsp?wpnTex(u).replace(/_p$/,''):''].forEach(function(n){if(n&&PRONE[n]&&!ATL[n+'_p'])atlas(n+'_p')})}
function pose(u,v){u.crouch=v;if(v===2)layAtl(u)}
function prone(){var c=H.crouch===2?2:1;return act(c,async function(){pose(H,H.crouch===2?0:2);if(T.mode!='c')squad().forEach(function(u){if(!u.hold&&!u.down)pose(u,H.crouch)});SND.play('cloth',.4);if(H.crouch===2)UI.tut&&UI.tut('prone');if(!M.base)relight()})}
// одна кнопка на телефоне: стоя, присев, лёжа, снова стоя
function stanceNext(){return H.crouch===1?prone():H.crouch===2?prone():crouch()}
window.PRONE={hero:1,hero1:1,hero2:1,hera:1,hera1:1,hera2:1};['baton','blade','eraser','knife','pipe','pistol','rifle','shotgun','smg','taser'].forEach(function(w){PRONE['w_'+w]=PRONE['v_'+w]=1});
// ---------- разметка на полу
if(window.FX&&FX.edge)(function(){
var sV={},dia=FX.dia,edge=FX.edge,DX=[0,1,0,-1],DY=[-1,0,1,0];
function edges(C,c,a,fill){var Z={};C.forEach(function(p){Z[p[1]*M.w+p[0]]=1});C.forEach(function(p){var x=p[0],y=p[1];if(!M.seen[y*M.w+x])return;dia(x,y,.96,c,fill);for(var q=0;q<4;q++)if(!Z[(y+DY[q])*M.w+x+DX[q]])edge(x,y,q,2.6,c,a)})}
function cells(u,v){var k=[u.x,u.y,v?v[0]+':'+v[1]:0,u.wsp].join(),s=sV[u.id];if(!s||s.k!=k||s.m!==M)s=sV[u.id]={k:k,m:M,C:sectCells(u,v)};return s.C}
FX.more=function(t){if(!M||M.base)return;
 if(T.mode=='c')squad().forEach(function(u){if(u.ow&&!u.down)edges(cells(u,u.owv),[.45,.85,.95],.5,.07)});
 if(T.mode=='c')foes().forEach(function(u){if(u.ow&&u.seen&&u.owv)edges(cells(u,u.owv),[1,.62,.2],.6,.06)});
 if(V.aim&&V.aim.ow&&V.hover&&V.aoe&&V.aoe.ok)edges(sectCells(H,[V.hover.x-H.x,V.hover.y-H.y]),[.45,.9,1],.9,.16);
 if(V.cone&&V.hovU&&!T.busy){edges(V.cone.C,[1,.55,.2],.75,.14);V.cone.L.forEach(function(q){dia(q.u.x,q.u.y,.9,q.u.team?[1,.6,.2]:[1,.12,.08],.45+.15*Math.sin(t/120))})}
 if(V.aoe&&V.aoe.arc&&V.aoe.ok){var A=isoH(H.fx,H.fy,prn(H)?.4:1.3),B=isoH(V.aoe.x,V.aoe.y,.1),n=18,P=A;for(var i=1;i<=n;i++){var k=i/n,q=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k-Math.sin(k*3.14)*120];if(i%2)R.line(P[0],P[1],q[0],q[1],3,[1,.85,.5],.85);P=q}
  if(V.aoe.sc)for(q=0;q<8;q++){var x=V.aoe.x+DIRV[q][0],y=V.aoe.y+DIRV[q][1];if(M.in(x,y)&&M.f[y*M.w+x]&&!M.wl[y*M.w+x])dia(x,y,.34,[1,.8,.4],.4)}}};
var ov=ovl;ovl=function(t){ov(t);if(V.aim&&V.aoe&&V.aoe.arc&&V.hover&&!MOB){var p=cell2scr(V.aoe.x,V.aoe.y,0);txt(!V.aoe.ok?'не добросить':V.aoe.sc?'может снести: '+V.aoe.sc+' %':'точный бросок',p[0],p[1]+34,V.aoe.ok?'#ffe0a0':'#ff8268',15)}};
})();
