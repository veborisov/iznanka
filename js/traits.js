'use strict';
// По одному своему свойству тем врагам, у которых его не было. Подключать после ch2.js, до diff.js и touch.js.
(function(){
// ---------- мародёр: тяжело раненный бросает ружьё, срывает выстрел и уходит. Добыча и опыт как за победу
EN.marauder.d='Обычный человек. От этого не легче. Тяжело раненный бросит всё и уйдёт.';
var hu=hurt;hurt=function(t,n,a,o){var M0=M,r=hu.apply(this,arguments);
 if(M===M0&&t&&t.k=='marauder'&&t.team&&!t.npc&&!t.dead&&!t.quit&&!t.onDie&&T.mode=='c'&&t.hp<t.max*.3){t.quit=1;dropPlan(t);flt(t,'уходит','#a8e0a0',1)}return r};
async function quit(u){
 for(var i=0;i<5;i++){var b=null,bd=dist(u,H);for(var d=0;d<8;d++){var x=u.x+DIRV[d][0],y=u.y+DIRV[d][1];if(!pass(u,x,y)||unitAt(x,y)||!line(u.x,u.y,x,y))continue;var q=dist({x:x,y:y},H);if(q>bd+.2){bd=q;b=[x,y]}}if(!b)break;await eStep(u,b);if(u.dead||T.over||T.mode!='c')return}
 u.dead=1;u.gone=1;u.plan=null;fxPaper(u.x,u.y,8);G.stats.kills++;T.kills=(T.kills||0)+1;gainXp(u.e.xp);L(un(u)+' бросает вещи и уходит. +'+u.e.xp+' опыта','good');dropLoot(u);UI.hud()}
var et=enemyTurn;enemyTurn=async function(u){if(u.quit&&!u.dead&&!T.over&&!(u.stun>0))return quit(u);return et.apply(this,arguments)};
// ---------- образцовый жилец: толкает
EN.zhilec.kb=1;EN.zhilec.d='Живёт по образцу. Посторонних выталкивает на клетку назад.';
// ---------- инспектор: стоя в воде, не стреляет
EN.inspector.d='Сличает лица со списком. Сапог не носит: стоя в воде, не стреляет.';
function wet(u){return u.k=='inspector'&&M.pud&&M.pud[u.y*M.w+u.x]}
var mp=mkPlan;mkPlan=function(u){return wet(u)?null:mp.apply(this,arguments)};
var lt=layerTurn;layerTurn=async function(){var r=await lt.apply(this,arguments);if(M&&!T.over)foes().forEach(function(u){if(u.plan&&wet(u))dropPlan(u,'промок')});return r};
})();
