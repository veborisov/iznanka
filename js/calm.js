'use strict';
// Спокойствие: места покоя (посидеть, камера отъезжает, возвращаются силы, запоминается вид), мягкий свет находок
(function(){
var SIT=null,TH={
 yard:['Окна гаснут по одному. Никто никуда не торопится.','Лавка помнит всех, кто ждал здесь друзей.','Дождь стучит по жести. Почти колыбельная.'],
 swing:['Качели скрипят на два голоса. Второй голос ничей.','Ноги достают до земли. Когда-то не доставали.'],
 roof:['Отсюда двор похож на настольную игру. Фишки давно разошлись.','Кто-то вынес сюда стул и ходил смотреть на закат.'],
 metro:['Поезда нет. Зато есть время.','Под сводами даже шёпот звучит важно.'],
 flat:['Кресло продавлено по чьей-то спине. Сидеть удобно.','За стеной тихо играет радио. Стены нет.'],
 hospital:['Лампа гудит ровно, как холодильник в детстве.','В расписании приёма ваша фамилия вписана карандашом.'],
 factory:['Станок остывает уже тридцать лет.','Обеденный перерыв. Можно не спешить.'],
 archive:['Пыль в луче лампы движется медленнее, чем положено.','Тысячи папок, и ни одна сейчас не нужна.'],
 pier:['Вода уносит всё, кроме берега.','Фонари отражаются там, где улицы нет.'],
 model:['Где-то наверху над этим городом кто-то дышит.','Картонные окна тёплые на ощупь.'],
 ortos:['Кресло для посетителей. Посетителей не бывает.','За стеклом слои лежат стопкой, как письма.'],
 street:['Улица пуста и потому вся ваша.','В луже перевёрнут весь квартал. Там он целый.'],
 any:['Можно никуда не идти. Хотя бы минуту.','Тишина тут обжитая.']};
var OF={xmetro:'metro',xcopy:'archive',xcold:'hospital',xlate:'factory',xthin:'flat',final:'flat'};
var SEAT={bench:1,swing:1,sofa:1,subbench:1,armchair:1,chair:1};
function ok(p){return !!p.rest&&!p.gone&&!p.hide&&T.mode!='c'&&!M.base}
var can0=can;can=function(p){return can0(p)||ok(p)};
var lbl0=lbl;lbl=function(p){return ok(p)&&!can0(p)?(p.lb?X(p.lb):p.rest=='swing'?'Покачаться':'Посидеть'):lbl0(p)};
var use0=use;use=async function(p){if(!ok(p)||can0(p))return use0(p);if(SIT||!await approach(p)||T.over||T.mode=='c')return;sit(p)};
function thought(p){var k=p.rest===1?(OF[M.c0.theme]||M.c0.theme):p.rest,L=TH[k]||TH.any,G0=G.flags.th||(G.flags.th={}),n=G0[k]=(G0[k]||0)+1;return L[(n-1)%L.length]}
function box(){var e=el('sit');if(!e){e=document.createElement('div');e.id='sit';document.body.appendChild(e)}return e}
function sit(p){M.sat=1;if(window.FAST){H.hp=H.max;return}
 var key=(M.c0.id=='r'?M.c0.theme:M.c0.id)+':'+(p.rest===1?p.n:p.rest),first=!(G.views||(G.views={}))[key];
 SIT={p:p,t:performance.now(),z:V.cam.z,x:H.x,y:H.y,h:H.hp};if(window.FREE)FREE.stop();H.dir=2;H.crouch=0;T.sit=1;
 document.body.classList.add('rest');SND.play('rest');var e=box();e.innerHTML='<p>'+thought(p)+'</p><small>'+(first?'Новый вид в журнале. ':'')+(MOB?'Коснитесь экрана, чтобы встать':'Любая клавиша, чтобы встать')+'</small>';e.className='on';
 if(first){G.views[key]=M.c0.n;gainXp(8)}V.cam.lock=1;var c=iso(p.cx,p.cy,.4);SIT.c=c;requestAnimationFrame(step)}
function up(){if(!SIT)return;var s=SIT;SIT=null;T.sit=0;document.body.classList.remove('rest');box().className='';V.cam.lock=0;var t0=performance.now(),a=V.cam.z;(function f(){var k=Math.min(1,(performance.now()-t0)/700);k=k*k*(3-2*k);V.cam.z=a+(s.z-a)*k;if(k<1&&!SIT)requestAnimationFrame(f)})();UI.hud()}
function step(){var s=SIT;if(!s)return;if(!M||T.over||T.mode=='c'||T.want){up();return}var t=(performance.now()-s.t)/1000,k=Math.min(1,t/7);k=k*k*(3-2*k);
 V.cam.z=s.z*(1-.42*k);V.cam.tx=s.c[0]+Math.sin(t/9)*90*k;V.cam.ty=s.c[1]-60*k+Math.sin(t/13)*36*k;
 if(H.hp<H.max){var h=Math.min(H.max,s.h+Math.floor(t*2.2));if(h>H.hp){H.hp=h;H.bleed=0;UI.hud()}}requestAnimationFrame(step)}
// сидящего не замечают
var dt0=detect;detect=function(){if(SIT&&T.mode!='c')return;return dt0.apply(this,arguments)};
window.CALM={sit:sit,up:up,on:function(){return !!SIT}};
function wake(e){if(!SIT||performance.now()-SIT.t<700)return;up();e.preventDefault();e.stopImmediatePropagation()}
['pointerdown','keydown','touchstart','mousedown'].forEach(function(n){addEventListener(n,wake,{capture:true,passive:false})});
// в случайных слоях мебель тоже годится для отдыха
var gm=genMap;genMap=function(c,seed){var M=gm(c,seed);if(c.id!='t0')M.props.forEach(function(p){if(SEAT[p.n]&&!p.loot&&!p.goal&&!p.dev&&!p.act&&!p.srch&&p.rest==null)p.rest=1});return M};
// журнал: виды
if(window.UI&&UI.W&&UI.W.log){var lg=UI.W.log;UI.W.log=function(){lg();var n=Object.keys(G.views||{}).length,d=document.querySelector('#wb .colz');if(!d||!n)return;var s={};Object.keys(G.views).forEach(function(k){s[G.views[k]]=(s[G.views[k]]||0)+1});var q=document.createElement('p');q.className='note';q.innerHTML='Места, где вы посидели: '+Object.keys(s).map(function(k){return X(k)+(s[k]>1?' ('+s[k]+')':'')}).join(', ')+'.';d.appendChild(q)}}
})();
