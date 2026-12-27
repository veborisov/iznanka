'use strict';
// Сложность. «Сюжет» — бои как в версиях до 1.20. «Обычная» и «Тяжёлая» меняют поведение врагов, их число и цену ошибки.
// M.df считается один раз на входе в слой: 0 — сюжет, .5 — вторая посылка и лёгкие заказы, 1 — обычная, 1.7 — тяжёлая. Подключать до squad2.js.
(function(){
var N=[['Сюжет','Для тех, кому важнее история: врагов меньше, они прощают ошибки.'],['Обычная','Враги отрезают отход, бросают гранаты и ловят на бегу. Упавший боец ранен до возвращения домой.'],['Тяжёлая','Врагов больше, бьют больнее. Берите аптечки и не ходите в одиночку.']];
function dif(){return G&&G.dif!=null?G.dif:1}
function power(c){var d=dif(),id=c&&c.id||'';if(!d||/^(t0|home)$/.test(id))return 0;if(id=='c1')return d>1?.5:0;var easy=id=='c2'||(c.lvl||1)<2;return easy?d>1?1:.5:d>1?1.7:1}
var D=window.DIF={N:N,get:dif,power:power,
 // кого бить: раненого, открытого, того, кого уже держат на прицеле
 want:function(u,t){var s=0;if(t.hp<t.max*.45)s+=3;if(!u.wd.melee&&!coverOf(u,t))s+=2.5;if((dangers()[t.y*M.w+t.x]||[]).length)s+=1.5;return s},
 // урон гранаты
 boom:function(t){return Math.max(1,Math.round(13*(M.dfd||1)*(t.crouch>1?.6:t.crouch?.85:1)-armOf(t)*.4))},
 // раненый стрелок один раз уходит из-под огня и перевязывается
 patch:async function(u,t){if(u.wd.melee||!u.e.human||u.fake||u.hl||u.guard||u.e.mini||u.hp>=u.max*.4)return false;u.hl=1;u.plan=null;await flee(u,t);if(u.dead||T.over)return true;if(ups().some(function(h){return dist(h,u)<2}))return false;var n=Math.round(u.max*.3);u.hp=Math.min(u.max,u.hp+n);u.mv=0;u.crouch=ATL[u.at]&&ATL[u.at].crouch?1:0;if(u.seen){flt(u,'перевязка +'+n,'#a8e0a0',1);L(un(u)+' отходит и перевязывается. Догоните, пока слаб.','bad');SND.play('bandage',.5)}return true},
 // стоишь без укрытия — стреляют сразу, вполсилы, не дожидаясь замаха
 snap:async function(u,t){var w=u.wd;if(w.melee||u.fake||!u.seen||u.e.boss||T.round<2||M.df<.9||t.down||!los(u,t)||dist(u,t)>(w.rng||10)||coverOf(u,t)||t.crouch>1||w.el&&M.rule=='dark'||hitCh(u,t).p<40)return;
  // одиночке — не больше одного такого выстрела за раунд, отряду — двух
  if(T.snR!=T.round){T.snR=T.round;T.snN=0}if(T.snN>=(squad().length>1?2:1)+(M.df>1.5?1:0))return;T.snN++;
  u.snap=1;flt(u,'навскидку','#ffb070',1);L(un(u)+' стреляет навскидку: '+(t.hero?'вы':un(t))+' без укрытия.','bad');UI.tut&&UI.tut('snap');var pl=u.plan;u.plan=null;try{await attack(u,t,{ow:1})}finally{u.snap=0}if(!u.dead&&!T.over)u.plan=pl&&!t.down?mkPlan(u,t):null},
 // приёмы стрелка после выбора места: граната, отрезать отход, засада
 trick:function(u,t){var w=u.wd,c;if(w.melee||u.fake||u.e.boss||u.k=='x_dummy')return;
  var d=dist(u,t),near=squad().filter(function(h){return h!==t&&!h.down&&dist(h,t)<1.7}).length,cap=M.df>1.5?2:1;
  if(u.e.human&&!u.gr&&T.round>1&&d>=3&&d<=8&&(near||(t.still||0)>0&&coverOf(u,t))&&line(u.x,u.y,t.x,t.y)&&foes().filter(function(v){return v.plan&&v.plan.gr}).length<cap){
   var old=u.plan;u.plan={k:'blob',x:t.x-u.x,y:t.y-u.y,gr:1};c=planCells(u);if(c.some(function(q){return q[0]==t.x&&q[1]==t.y})&&!c.some(function(q){var o=unitAt(q[0],q[1]);return o&&o.team&&!o.fake})){u.gr=1;if(u.seen){flt(u,'граната!','#ff9a50',1);L(un(u)+' замахивается гранатой: уходите с отметки.','bad');UI.tut&&UI.tut('foegr')}return}u.plan=old}
  // цель уже держит другой: закрываем клетку, куда она отступит
  if(u.plan&&u.plan.k=='ray'&&!u.plan.p){u.sv=u.plan;u.plan=null;dgK='';var held=(dangers()[t.y*M.w+t.x]||[]).length,b=null,bs=-1e9;
   if(held){for(var x=t.x-2;x<=t.x+2;x++)for(var y=t.y-2;y<=t.y+2;y++){if(!M.in(x,y)||x==t.x&&y==t.y||!pass(t,x,y)||unitAt(x,y)||M.b[y*M.w+x]||M.er[y*M.w+x]||dangers()[y*M.w+x])continue;var q={x:x,y:y,crouch:0},r=rayFrom(u,q);if(!r||dist(u,q)>(w.rng||10)+2)continue;var s=-dist(q,t)*3+coverOf(u,q)*2;foes().forEach(function(v){if(v!==u&&v.al&&v.plan&&!v.wd.melee)s+=coverOf(v,q)*3});if(s>bs){bs=s;b=[r,q]}}
    if(b){var p=Object.assign({},u.sv,{s:b[0],x:b[1].x-u.x-b[0][0],y:b[1].y-u.y-b[0][1],w:1,cut:1});u.plan=p;var C=planCells(u);if(C.some(function(z){var o=unitAt(z[0],z[1]);return o&&o.team&&!o.fake})||!C.some(function(z){return z[0]==b[1].x&&z[1]==b[1].y}))u.plan=null;else if(u.seen){flt(u,'отрезает отход','#ffb070',1);UI.tut&&UI.tut('foecut')}}}
   if(!u.plan)u.plan=u.sv;u.sv=null;dgK=''}
  // цели не видно: держит сектор, откуда она выйдет
  if(!u.plan&&u.seen&&d<=(w.rng||10)+1&&!(w.el&&M.rule=='dark')){u.ow=1;u.owv=[t.x-u.x,t.y-u.y];u.dir=dirTo(u,t);L(un(u)+' ждёт движения в секторе.','bad');UI.tut&&UI.tut('foeow')}},
 // упал — ранен до конца вылазки
 wound:function(u){if(!dfOn(.9))return;var b=u.max0||(u.max0=u.max);u.max=Math.max(Math.ceil(b*.5),Math.round(u.max*.8));u.wn=(u.wn||0)+1;L(un(u)+': рана. До возвращения здоровье не выше '+u.max+'.','bad')}
};
var s0=startRun0;startRun0=async function(){var r=await s0.apply(this,arguments);if(!M||M.base||M.dfs)return r;M.dfs=1;var k=M.df=power(M.c0);if(!k)return r;
 M.dfd=1+.3*k;M.units.forEach(function(u){if(u.team&&!u.npc&&!u.dead&&!u.ally&&!u.dummy&&!u.fake){u.max=Math.round(u.max*(1+.18*k));u.hp=u.max;if(k>=.9&&u.wd&&u.wd.melee&&!u.e.boss)u.apMax+=1}});return r};
var dr=dmgRange;dmgRange=function(a,t,o){var r=dr(a,t,o),k=M&&M.dfd;if(!k||!a.team||a.ally||mine(a))return r;r=r.slice();if(a.snap)k*=M.df>1.5?.7:.55;r[0]=Math.round(r[0]*k);r[1]=Math.round(r[1]*k);return r};
var ro=SQ.round;SQ.round=function(){squad().forEach(function(u){var p=u.x+','+u.y;u.still=u.stp0==p?(u.still||0)+1:0;u.stp0=p});return ro.apply(this,arguments)};
if(window.NODRAW)return;
// ---------- выбор: перед новой игрой и в настройках
var U=UI,W=U.W,pickD=1;
if(U.TUT){U.TUT.foegr=['Граната','Отмеченные клетки взорвутся в начале хода врага. Выйдите из них: укрытие от взрыва не спасает.'];
 U.TUT.snap=['Без укрытия','Кто стоит на открытом месте, в того стреляют сразу, вполсилы. Встаньте за шкаф, стол или угол: тогда у вас снова есть ход, чтобы уйти с отметки.'];
 U.TUT.foecut=['Отрезают отход','Один целится в вас, второй — туда, куда вы отступите. Смотрите на отметки и ищите третью клетку, а лучше собьте замах толчком или уберите одного.'];
 U.TUT.foeow=['Вас ждут','Глаз над врагом: он выстрелит, как только кто-то двинется в оранжевом секторе. Обойдите, бросьте гранату или идите присев издалека.']}
function row(cur){return '<div class="difs">'+N.map(function(n,i){return '<button type="button" data-dif="'+i+'" aria-pressed="'+(i==cur)+'"'+(i==cur?' class="on"':'')+'>'+n[0]+'</button>'}).join('')+'</div><p class="difd">'+N[cur][1]+'</p>'}
function ch(){var e=el('difs');if(e)e.innerHTML='<small>Сложность боёв. Поменять можно в любой день, в меню</small>'+row(pickD)}ch();
function mrow(){return '<small>Сложность боёв'+(M&&!M.base?'. Подействует со следующей вылазки':'')+'</small>'+row(dif())}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-dif]');if(!b)return;var i=+b.dataset.dif;SND.play('ui');if(b.closest('#difs')){pickD=i;ch();return}if(!G)return;G.dif=i;if(M&&M.base)save();var h=b.closest('.dfm');if(h)h.innerHTML=mrow()});
var nr=newRun;newRun=function(s){window.DIF0=pickD;return nr(s)};
var mn=W.menu;W.menu=function(){mn();if(!el('title').hidden)return;var m=document.querySelector('#wb .menu'),h=m&&m.querySelector('[data-a="help"]');if(h)h.insertAdjacentHTML('beforebegin','<div class="dfm">'+mrow()+'</div>')};
})();
