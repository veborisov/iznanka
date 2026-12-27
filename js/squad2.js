'use strict';
// Внешние обёртки: любое правило, написанное про героя (H), работает и для бойца, который сейчас не выбран. Подключать после всех правил.
(function(){
['hitCh','dmgRange','exact'].forEach(function(n){var f=window[n];window[n]=function(a,t,o){if(a!==H&&mine(a))return as(a,function(){return f(a,t,o)});if(t!==H&&mine(t)&&!mine(a))return as(t,function(){return f(a,t,o)});return f(a,t,o)}});
['shots','apCost'].forEach(function(n){var f=window[n];window[n]=function(a,o){return a!==H&&mine(a)?as(a,function(){return f(a,o)}):f(a,o)}});
var sh0=shadow;shadow=function(a,t){return a!==H&&mine(a)?as(a,function(){return sh0(a,t)}):sh0(a,t)};
var hu0=hurt;hurt=function(t,n,a,o){var u=mine(t)?t:mine(a)?a:H,r=u!==H&&u?as(u,function(){return hu0(t,n,a,o)}):hu0(t,n,a,o);if(H&&H.down&&!T.busy&&!HT)SQ.fix();return r};
var at0=attack;attack=function(a,t,o){return a!==H&&mine(a)?as(a,function(){return at0(a,t,o)}):at0(a,t,o)};
})();

// Слой отвечает на отряд: на каждого спутника приходит ещё один враг из тех, что здесь водятся, и все чуть крепче. Одиночке — как раньше.
(function(){
SQ.foeHp=.18;SQ.foeDm=.12;SQ.foeAdd=1;var RARE={lastik:1,parom:1};
var sr=startRun0;startRun0=async function(){var r=await sr.apply(this,arguments);if(!M||M.base||M.sqf||!M.c0||/^(t0|c1|fin)$/.test(M.c0.id||''))return r;M.sqf=1;
 var n=squad().length-1,df=M.df||0,add=n*SQ.foeAdd+(M.c0.boss?0:df>=1.5?2:df>=.9?1:0)+(df>=.9&&n>1?1:0);if(n<1&&!df)return r;M.sqd=1+SQ.foeDm*n;var E=M.units.filter(function(u){return u.team&&!u.npc&&!u.dead&&!u.dummy&&!u.ally}),C=E.filter(function(u){return !RARE[u.k]&&!u.boss&&!u.fake&&!u.guard&&!u.meetR&&!EN[u.k].pair&&M.c0.boss!=u.k});
 E.forEach(function(u){u.max=Math.round(u.max*(1+SQ.foeHp*n));u.hp=u.max});
 var D=M.bfs(H.x,H.y);
 for(var q=0;q<add&&C.length;q++){var s=C.splice(M.c0.s?(M.c0.s+q*7)%C.length:q%C.length,1)[0],b=null,m=1e9;
  for(var y=Math.max(1,s.y-8);y<Math.min(M.h-1,s.y+9);y++)for(var x=Math.max(1,s.x-8);x<Math.min(M.w-1,s.x+9);x++){var d=Math.hypot(x-s.x,y-s.y),i=M.i(x,y);if(d<3||d>=m||D[i]<0||Math.abs(D[i]-D[M.i(s.x,s.y)])>14||Math.hypot(x-H.x,y-H.y)<10.5||!pass(s,x,y)||unitAt(x,y)||doorAt(x,y)||M.hz&&M.hz[i])continue;m=d;b=[x,y]}
  if(!b)continue;var u=mkUnit(s.k,b[0],b[1]);['team','al','sleep','crouch','hs','ver','wsp','arm','hd','seen'].forEach(function(k){if(s[k]!=null)u[k]=s[k]});u.dir=(s.dir+3)%8;u.hx=b[0];u.hy=b[1];u.max=s.max;u.hp=s.max;u.extra=1;M.units.push(u)}
 relight();return r};
var dr=dmgRange;dmgRange=function(a,t,o){var r=dr(a,t,o),k=M&&M.sqd;if(!k||!a.team||a.ally||mine(a))return r;r=r.slice();r[0]=Math.round(r[0]*k);r[1]=Math.round(r[1]*k);return r};
})();
