'use strict';
// Последствия прицельных ударов словами, подсказка выстрела поверх всего и первая вылазка без карточек. Подключать после notes.js, до touch.js.
// ---------- что будет с этим врагом, если попасть сюда
function legsStop(u){if(!wdef(u).melee||!u.al||T.mode!='c')return 0;var l=u.legs,r=function(v){u.legs=v;var F=flood(u,Math.max(1,u.apMax-1),1);for(var d=0;d<8;d++){var x=H.x+DIRV[d][0],y=H.y+DIRV[d][1];if(M.in(x,y)&&(F.d[y*M.w+x]<1e8||x==u.x&&y==u.y))return 1}return 0},a=r(l),b=r(3);u.legs=l;return a&&!b?1:0}
function partFx(u,p,ch){if(u.fake)return '';if(!reach(H,u))return '';if(volley(H,u,{part:p})<=0)return 'не попасть отсюда';
 if(p=='head')return ch<60?'не оглушит: точность '+Math.round(ch)+' %, нужна 60':u.e.boss?'оглушит ненадолго':u.plan?'оглушит и сорвёт удар':'оглушит';
 if(p=='arms'){var g=gunOf(u);return g&&u.drop?'оружие уже на полу':g&&!(u.nodrop>0)?'выронит '+g+' и пропустит ход':g?'держит крепко, но ударит слабее':'ударит на четверть слабее'}
 if(p=='legs')return u.plan&&u.plan.k=='lunge'?'сорвёт рывок, будет хромать':legsStop(u)?'захромает и не дойдёт до вас':'захромает: шаг вдвое дороже';
 return 'самый большой шанс и ровный урон'}
(function(){
if(window.NODRAW)return;
// ---------- подсказка выстрела: поверх полосок соседей, на подложке
function hint(){var h=window.FX&&FX.hvt;if(!h||!ox||T.mode!='c'&&!V.hovU)return;ox.font='700 15px Narrow';var w=Math.max(ox.measureText(h[0]).width+16,64),x=Math.max(w/2+4,Math.min(innerWidth-w/2-4,h[3])),y=h[4];ox.fillStyle='rgba(8,13,16,.86)';ox.beginPath();ox.roundRect(x-w/2,y-17-h[5]*.86,w,h[5]*.86+24,3);ox.fill();txt(h[0],x,y,'#f4ecd8',15);txt(h[1],x,y-17,h[2],h[5],'')}
// ---------- журнал: кнопки одной строкой
var lg=UI.W.log;UI.W.log=function(){lg.apply(this,arguments);var L=[].slice.call(el('wb').children).filter(function(e){return e.classList.contains('wbt')});L.slice(1).forEach(function(d){while(d.firstChild)L[0].appendChild(d.firstChild);d.remove()})};
// ---------- первая вылазка: герой говорит, подпись стоит у нужного места
var C=function(a,b){return MOB?b:a},ST=null,MV=0,mvK='';
function first(){return M&&M.c0&&M.c0.id=='t0'&&!G.notut}
var SAY={move:'Стол где-то в доме. Дойду, оставлю, уйду.',parcel:'Вот этот стол.',erase:'Пол стирается. Назад, к двери!',sneak:'Оно меня не видит.',combat:1,after:'Тихо. Можно осмотреться.',low:'Плохо дело. Аптечка на поясе.',dev:'Шкаф еле стоит. Толкнуть бы его на кого-нибудь.'};
var t0=UI.tut;UI.tut=function(k){if(!first())return t0.apply(this,arguments);if(!SAY[k]||G.tut[k])return;G.tut[k]=1;if(k=='move')ST={x:H.x,y:H.y};if(window.FAST)return;
 if(k!='combat')bubble(H,SAY[k],3600);if(k=='low')UI.toast(C('Аптечка: клавиша 4','Аптечка на поясе внизу'));if(k=='after')UI.toast(C('Tab подсветит вещи','Кнопка с лупой подсветит вещи'))};
function ring(x,y,c,n){var g=cell2scr(x,y,0),z=V.cam.z,q=1+.09*Math.sin(n/170);ox.save();ox.lineWidth=3;ox.strokeStyle=c;ox.fillStyle=c;ox.beginPath();ox.ellipse(g[0],g[1],42*z*q,21*z*q,0,0,7);ox.globalAlpha=.2;ox.fill();ox.globalAlpha=1;ox.stroke();ox.restore();return g}
function tag(t,x,y,c){var s=MOB?15:17;ox.font='700 '+s+'px Narrow';var w=ox.measureText(t).width+20,h=s+13;x=Math.max(w/2+6,Math.min(innerWidth-w/2-6,x));y=Math.max(h/2+60,Math.min(VH()-h/2-6,y));ox.fillStyle='rgba(11,17,20,.92)';ox.strokeStyle=c;ox.lineWidth=1.5;ox.beginPath();ox.roundRect(x-w/2,y-h/2,w,h,3);ox.fill();ox.stroke();ox.fillStyle='#f4ecd8';ox.textAlign='center';ox.fillText(t,x,y+s*.35)}
var sfK='',sfV=null;function safe(){var k=[T.round,H.x,H.y,H.ap,foes().map(function(u){return u.x+'.'+u.y+(u.plan?1:0)})].join();if(k==sfK)return sfV;sfK=k;sfV=null;var F=flood(H,H.ap+(H.free||0)),D=dangers(),b=1e9;for(var i=0;i<F.d.length;i++){if(F.d[i]>1e8||D[i]||M.b[i]||M.er[i])continue;var x=i%M.w,y=i/M.w|0;if(x==H.x&&y==H.y||unitAt(x,y)||doorAt(x,y))continue;if(F.d[i]<b){b=F.d[i];sfV=[x,y]}}return sfV}
function lesson(n){if(!first()||V.cine||UI.busy()||T.busy||T.over||!el('res').hidden)return;var g,c;
 if(T.mode!='c'){
  if(ST&&!(M.goal&&M.goal.done)){if(Math.max(Math.abs(H.x-ST.x),Math.abs(H.y-ST.y))>3){ST=null;return}var k=H.x+','+H.y;if(k!=mvK){mvK=k;var P=M.goal&&wayTo(M.goal);MV=P&&P[Math.min(3,P.length-1)]}if(MV){g=ring(MV[0],MV[1],'#ffc14a',n);tag(C('Щёлкните по полу или WASD','Нажмите на пол или ведите пальцем'),g[0],g[1]+44*V.cam.z,'#ffc14a')}return}
  if(G.tut.sneak&&!G.tut.combat){var u=foes().filter(function(q){return q.seen&&!q.al&&!q.dead}).sort(function(a,b){return dist(a,H)-dist(b,H)})[0];if(u&&V.hovU!==u){g=ring(u.fx,u.fy,'#ffc14a',n);tag(H.crouch?C('Щёлкните: первый удар ваш','Нажмите: первый удар ваш'):C('C — подкрасться присев','Присядьте и подкрадитесь'),g[0],g[1]+40*V.cam.z,'#ffc14a')}}
  return}
 if(T.phase!='h'||T.round>4)return;var D=dangers(),L0=D[H.y*M.w+H.x];
 if(L0&&L0.length){var s=safe();if(s){g=ring(s[0],s[1],'#7fe0a0',n);c=cell2scr(H.x,H.y,0);tag('Сюда ударят. Встаньте в круг',c[0],Math.max(c[1],g[1])+44*V.cam.z,'#ff8268');return}}
 var e=foes().filter(function(q){return q.al&&q.seen&&!q.dead&&reach(H,q)&&volley(H,q,fireO())>0}).sort(function(a,b){return (b.open||0)-(a.open||0)||a.hp-b.hp})[0];
 if(e&&H.ap>=apCost(H,fireO())){if(V.hovU===e)return;g=ring(e.fx,e.fy,'#ffc14a',n);tag(e.open?'Раскрылся! Бейте сейчас: ×1,5':C('Щёлкните по врагу','Нажмите на врага'),g[0],g[1]+40*V.cam.z,'#ffc14a');return}
 var o=SH.eq.w[1-SH.eq.cur],gw=o&&IT[o.id];g=cell2scr(H.x,H.y,0);if(!e&&wdef(H).melee&&gw&&gw.mag&&o.am>0&&H.ap>=6&&foes().some(function(q){return q.al&&q.seen&&!q.dead})){tag(C('Q — взять пистолет','Возьмите пистолет'),g[0],g[1]+44*V.cam.z,'#ffc14a');return}
 tag(foes().some(function(q){return q.plan})?C('Пробел — конец хода: ударят мимо','Кончайте ход: ударят мимо'):C('Пробел — конец хода','Кончайте ход'),g[0],g[1]+44*V.cam.z,'#7fe0a0')}
var ov=ovl;ovl=function(n){ov(n);if(!ox||!M||!H)return;hint();if(T.max)lesson(n)};
})();
