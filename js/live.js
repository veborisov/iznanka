'use strict';
// Намерения врагов, чей сейчас ход, реплики Риты, голоса умений, опись вынесенного. Подключать после fx_extra.js.
(function(){
function quiet(){return FAST||window.NODRAW||!M||!H||M.base||T.over}
function pk(a){return a[Math.floor(Math.random()*a.length)]}
// ---------- чей ход
['enemyTurn','allyTurn'].forEach(function(n){var f=window[n];window[n]=async function(u){T.act=u;if(!FAST&&u.seen!==false)UI.order();try{return await f(u)}finally{T.act=null}}});
// ---------- намерение: что враг сделает, если герой останется на месте
function intent(u){var key=[H.x,H.y,H.crouch,u.x,u.y,u.stun,u.supp,u.arms,T.round].join();if(u.inK===key)return u.inV;u.inK=key;
 var ap=Math.max(1,u.apMax-Math.min(2,u.supp||0)*2-(u.stun||0)),t=[H].concat(allies().filter(function(a){return !a.down})).map(function(q){return[q,dist(u,q)+(los(u,q)?0:6)+(q===H?0:1.5)]}).sort(function(a,b){return a[1]-b[1]})[0][0],w=wdef(u),c=apCost(u),r=dmgRange(u,t),v={k:'go',t:t};
 if(ap<c)v.k='stun';
 else if(w.melee){if(adj(u,t)&&meleeOk(u,t))v.k='hit';else{var F=flood(u,ap,1),D=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];for(var i=0;i<8;i++){var x=t.x+D[i][0],y=t.y+D[i][1];if(M.in(x,y)&&F.d[y*M.w+x]<=ap-c&&meleeOk({x:x,y:y},t)&&(!unitAt(x,y)||unitAt(x,y)===u)){v.k='hit';break}}}}
 else if(los(u,t)&&dist(u,t)<=(w.rng||10)+2){var p=hitCh(u,t).p;if(p>=34){v.k='shot';v.p=p}}
 if(v.k=='hit'||v.k=='shot')v.d=r[0]+'–'+r[1];return u.inV=v}
window.intentOf=intent;
function badge(x,y,v){var c=v.k=='stun'?'#ffe070':v.k=='go'?'#b8c4c8':v.t===H?'#ff6a4c':'#58c4bb';ox.save();ox.translate(x,y);ox.fillStyle='rgba(6,10,12,.9)';ox.beginPath();ox.arc(0,0,11,0,7);ox.fill();ox.strokeStyle=c;ox.lineWidth=1.6;ox.stroke();ox.lineWidth=2.2;ox.lineCap='round';ox.beginPath();
 if(v.k=='hit'){ox.moveTo(-5,5);ox.lineTo(5,-5);ox.moveTo(-5,-5);ox.lineTo(5,5)}else if(v.k=='shot'){ox.arc(0,0,4,0,7);[[0,-1],[1,0],[0,1],[-1,0]].forEach(function(d){ox.moveTo(d[0]*4,d[1]*4);ox.lineTo(d[0]*7.5,d[1]*7.5)})}else if(v.k=='go'){ox.moveTo(-5,0);ox.lineTo(5,0);ox.moveTo(1,-4);ox.lineTo(5,0);ox.lineTo(1,4)}else{ox.moveTo(1,-6);ox.lineTo(-3,1);ox.lineTo(3,-1);ox.lineTo(-1,6)}ox.stroke();
 if(v.d){ox.font='15px Narrow';ox.textAlign='right';ox.lineWidth=4;ox.strokeStyle='rgba(6,10,12,.9)';ox.strokeText(v.d,-15,5);ox.fillStyle=c;ox.fillText(v.d,-15,5)}ox.restore()}
var ovl0=ovl;ovl=function(t){ovl0(t);if(quiet()||T.mode!='c'||V.cine||!ox||!window.FX||!FX.pl)return;
 var a=!T.inter&&T.act||T.phase=='h'&&!T.busy&&H;if(a&&!a.dead&&a.av>=.4){var g=cell2scr(a.fx,a.fy,0),z=V.cam.z,q=1+.06*Math.sin(performance.now()/180);ox.save();ox.strokeStyle=a.team?'#ff6a4c':'#ffc95e';ox.lineWidth=3;ox.setLineDash([12,7]);ox.lineDashOffset=-performance.now()/50;ox.beginPath();ox.ellipse(g[0],g[1],46*z*q,23*z*q,0,-.35,3.5);ox.stroke();ox.restore()}
 if(T.phase!='h'||T.busy)return;var L=M.units.filter(function(u){return !u.dead&&!u.npc&&u.av>=.4});L.sort(function(a,b){return(V.hovU===b)-(V.hovU===a)||(b.fx+b.fy)-(a.fx+a.fy)});L.forEach(function(u,i){var p=FX.pl[i];if(!p||!u.team||!u.al||!u.seen||u.ow)return;badge(p[0]-p[2]/2-15,p[1]+3,intent(u))})};
// ---------- Рита видит, что происходит
var RT={first:['Гости. Я слева.','Вижу. Не геройствуй.','Опять рисованные. Ну, поехали.'],crit:['Вот это я запомню.','Чисто.','Ого. Научишь?'],miss:['Дыши. Потом стреляй.','Стена теперь точно не встанет.','Бывает. Ещё раз.'],low:['Ты в крови. Лечись, потом споры.','Назад! За угол, быстро!','Не вздумай тут остаться.'],time:['Края белеют. Уходим?','Слой сыпется. Хватит собирать хлам.','Я слышу, как стирают. Пора.'],mine:['Мой.','Минус один.','Этого можешь не считать.'],many:['Их много. Держи дверь узкой.','Спиной к стене, {курьер|курьер}.']};
var last=-99,said={};
function rita(k,ch){if(quiet()||Math.random()>(ch||1))return;var N=performance.now(),r=allies().filter(function(a){return a.k=='rita'&&!a.down&&a.av>.3})[0];if(!r||N-last<9000||said[k]>=3)return;last=N;said[k]=(said[k]||0)+1;bubble(r,pk(RT[k]))}
// ---------- голоса умений: ветка с очками вмешивается в журнал
var VO={s:['СТРЕЛОК',{cover:'За укрытием одно плечо. Обойди или бей по ногам.',far:'Далеко. Пуля долетит, уверенность — нет.',ammo:'Считай патроны. Я уже посчитал{|а}: мало.'}],
 m:['БЛИЖНИЙ БОЙ',{near:'Он в шаге. Не думай, бей.',back:'Стоит спиной. Такое не упускают.',bleed:'Кровь тёплая. Значит, ещё наша.'}],
 t:['ТЕХНИК',{dark:'Тока нет. Дубинка сейчас просто палка.',relay:'Маяк гудит на полтона ниже. Живой.',arm:'Три слоя брони. Электричеству всё равно.'}],
 p:['ПРОХОДЧИК',{half:'Половина слоя уже чужая память. Запоминай дверь.',ow:'Кто-то держит проход. Сядь и ползи.',thin:'Бумага тут тонкая. Не задерживайся.'}]},vs={},vr=-9;
function voice(b,k){if(quiet()||vs[k])return;var n=0;for(var q in G.perks)if(q[0]==b&&G.perks[q])n++;if(!n||T.mode=='c'&&T.round-vr<2)return;vr=T.round||0;vs[k]=1;UI.log(VO[b][0]+': '+X(VO[b][1][k]),'voice v'+b)}
var sc0=startCombat;startCombat=function(){if(T.mode!='c'&&!T.over&&!M.base){vr=-9;var n=foes().filter(function(u){return u.seen}).length;rita(n>3?'many':'first',.7)}return sc0.apply(this,arguments)};
var ht0=heroTurn;heroTurn=function(){if(!quiet()&&T.mode=='c'){var E=foes().filter(function(u){return u.seen&&!u.dead}),w=wdef(H),cw=curW();
 if(H.bleed>0)voice('m','bleed');if(E.some(function(u){return u.ow}))voice('p','ow');if(E.some(function(u){return adj(u,H)}))voice('m','near');if(E.some(function(u){return !u.al&&behind(H,u)}))voice('m','back');
 if(!w.melee){if(E.some(function(u){return u.al&&coverOf(H,u)==2}))voice('s','cover');if(E.length&&E.every(function(u){return dist(u,H)>9}))voice('s','far');if(w.ammo&&cw&&cw.am+count(w.ammo)<6)voice('s','ammo')}
 if(M.rule=='dark'&&w.el)voice('t','dark');if(E.some(function(u){return (u.arm||0)>=3}))voice('t','arm');if(H.hp<H.max*.3)rita('low')}return ht0.apply(this,arguments)};
var tk0=tick;tick=function(n){tk0(n);if(quiet())return;var k=T.time/T.max;if(k<.25)rita('time');if(k<.5)voice('p','half');if(k<.8&&T.mode!='c'&&M.relays&&M.relays.some(function(p){return !p.on&&dist(p,H)<5}))voice('t','relay')};
var hu0=hurt;hurt=function(t,n,a,o){var was=t.dead;hu0.apply(this,arguments);if(quiet())return;if(a===H&&o&&o.crit)rita('crit',.6);if(!was&&t.dead&&a&&a.k=='rita')rita('mine',.6)};
var at0=attack;attack=async function(a,t){var h=t.hp,r=await at0.apply(this,arguments);if(a===H&&!t.dead&&t.hp>=h&&t.team)rita('miss',.4);return r};
// ---------- опись вынесенного
function tally(){var o={};G.inv.concat(G.eq.w.filter(Boolean)).concat(G.eq.a?[G.eq.a]:[]).forEach(function(i){if(IT[i.id].k!='q')o[i.id]=(o[i.id]||0)+(i.q||1)});return o}
var be0=startRun;startRun=async function(){last=-99;said={};vs={};T.tl0=T.got=null;T.greedy=0;var r=await be0.apply(this,arguments);T.tl0=G&&G.inv?tally():null;return r};
var lv0=leave;leave=function(){if(M&&!M.base&&T.tl0){var a=tally(),L=[];for(var k in a){var d=a[k]-(T.tl0[k]||0);if(d>0)L.push([k,d])}T.got=L}return lv0.apply(this,arguments)};
var fl0=fail;fail=function(){if(M&&!M.base)T.got=G.inv.filter(function(i){return IT[i.id].k!='q'&&!(i.melt&&i.fixd)}).map(function(i){return[i.id,i.q||1]});return fl0.apply(this,arguments)};
var rs0=UI.result;UI.result=function(ok,why,rows){var p=rs0(ok,why,rows),L=(T.got||[]).slice().sort(function(a,b){return (IT[b[0]].price||0)*b[1]-(IT[a[0]].price||0)*a[1]});if(FAST||!L.length)return p;var sum=L.reduce(function(s,i){return s+(IT[i[0]].price||0)*i[1]},0),d=document.createElement('div');d.className='haul';
 d.innerHTML='<h3>'+(ok?'Вынесено на '+sum+' ₽':'Осталось в слое на '+sum+' ₽')+'</h3><div>'+L.slice(0,10).map(function(i,n){return '<span title="'+IT[i[0]].n+'" style="animation-delay:'+(n*70+250)+'ms;--r:'+((n*37%7)-3)+'deg"><img src="'+'img/ic/'+(IT[i[0]].ic||i[0])+'.webp'+'" alt="">'+(i[1]>1?'<em>'+i[1]+'</em>':'')+'</span>'}).join('')+(L.length>10?'<b>+'+(L.length-10)+'</b>':'')+'</div>';
 el('rok').before(d);return p};
// ---------- ещё одна комната: под конец времени тайники богаче, если заказ уже выполнен
function greed(){return M&&!M.base&&M.c0.id!='t0'&&T.max&&T.time/T.max<.3&&okRun()}
var lf0=lootFor;lootFor=function(p){var r=lf0(p);if(!greed())return r;r.push(newItem(pk(LOOT)));r.push(newItem(pk(LOOT)));if(chance(40))r.push(newItem(pk(['medkit','stim','coil','fixage'])));flt(H,X('успел{|а}!'),'#ffd070',1);return r};
var tk1=tick;tick=function(n){var g=greed();tk1(n);if(!FAST&&!g&&greed()&&!T.greedy){T.greedy=1;var c=M.props.filter(function(p){return p.loot&&can(p)}).length;if(c)UI.toast('Слой редеет: в тайниках проступило лишнее. Ещё одна комната?')}};
// ---------- соседи говорят о последней вылазке: по одной реплике на человека
var SAY={
 lukich:{dead:['Принесли тебя, как снимок недопроявленный. Лежи. Я чайник поставил, он у нас тоже контуженый.','Соседи сверху спрашивали, кто стонет. Я сказал: трубы.'],erase:['Опоздал{|а}, значит. Слой с дальнего края тает, я же говорил. Ничего, рюкзак новый сошьём.'],rich:['Ого, сколько принёс{|ла}. Половина ведь растает к утру. Неси под увеличитель, пока не поплыло.'],ok:['Целиком вернул{ся|ась}? Дай-ка на свет посмотрю… Целиком.','Дверь за собой закрыл{|а}? Вот и умница. Дует оттуда, знаешь, старостью.'],empty:['С пустыми руками тоже возвращаются. Главное слово тут «возвращаются».']},
 asya:{dead:['Я слышала по рации, как ты молчишь. Больше так не делай, мне потом паять нечем, руки трясутся.'],erase:['Сигнал оборвался на полуслове. Я три минуты разговаривала с пустотой. Она, кстати, неплохой слушатель.'],rich:['Это всё оттуда? Не ставь на паяльник. И на кота. Кота у нас нет, но всё равно не ставь.'],ok:['Телеметрия чистая, пульс как у телефонного справочника. Как ты это делаешь?','Маяк тебя вёл до самой двери. Потом сказал «ой». Не знаю, что это значит.'],empty:['Ничего не вынес{|ла}? Ну и ладно. Слой не супермаркет, хотя «Ортос» считает иначе.']},
 tikhon:{dead:['Живой товар вернулся в виде лома. Шучу. Бинты со скидкой, для своих.'],erase:['Рюкзак стёрло? Соболезную рюкзаку. Он был надёжнее многих моих знакомых.'],rich:['Вот это я понимаю, рейс! Показывай. Нет, сначала дверь закрой, потом показывай.'],ok:['Ходят слухи, что ты возвращаешься. Для бизнеса это непривычно, но приятно.'],empty:['Пусто? Бывает. Я однажды из слоя принёс только насморк. Продал.']},
 vera:{dead:['В отчёте я написала «плановая эвакуация». Не благодарите. И выспитесь.'],erase:['Слой закрылся раньше вас. По документам вас там и не было. Удобно, правда?'],rich:['Опись вынесенного я не видела. Уберите, пока я её действительно не увидела.'],ok:['Вы вышли с тем же весом, с каким вошли. Я проверяю это у всех. Теперь и у вас.'],empty:['Нулевой акт. Самый честный документ в моей папке.']},
 rita:{dead:['Не геройствуй без меня. Со мной тоже не геройствуй.'],erase:['Дверь важнее рюкзака. Один мой напарник выбрал рюкзак.'],rich:['Тащишь, как в последний раз. Оставляй себе свободную руку. Для двери.'],ok:['Чисто сработали. Запиши куда-нибудь, такое надолго не запоминается.'],empty:['Вышли пустыми. Но вышли.']}};
function outcome(o,why){var v=0;(T.got||[]).forEach(function(i){v+=(IT[i[0]].price||0)*i[1]});G.last={r:!o?(why=='dead'?'dead':'erase'):v>=180?'rich':v>0?'ok':'empty',who:{}}}
var rs1=UI.result;UI.result=function(ok){if(!FAST&&G)outcome(ok,H&&H.dead?'dead':'erase');return rs1.apply(this,arguments)};
var tkk=talk;talk=async function(k){var c=k=='rita0'?'rita':k,l=G.last,u=M.units.filter(function(q){return q.k==k})[0];
 if(l&&l.who&&!l.who[c]&&SAY[c]&&markOf()!=k&&!(u&&u.mark)){l.who[c]=1;save();await say(c,pk(SAY[c][l.r]));return}return tkk(k)};
// ---------- пометки на полях: риск за деньги, только для случайных слоёв
var MK={t:['Срочно','на четверть меньше тактов',.25],h:['Жирный грифель','враги на 35 % крепче',.3],n:['Лишние строки','на двух врагов больше',.3]};
function mkSum(){var k,r=1;for(k in MK)if(G.mk&&G.mk[k])r+=MK[k][2];return r}
function marked(c){if(!c||c.id!='r'||!G.mk||c.mkd)return c;var d=Object.assign({},c),r=mkSum();if(r==1)return c;d.mkd=1;d.pay=Math.round(c.pay*r/5)*5;if(G.mk.t)d.time=Math.round(c.time*.75);if(G.mk.h)d.weak=(c.weak||1)*1.35;if(G.mk.n)d.en=(c.en||[]).concat(['nabrosok',c.lvl>2?'korrektor':'skrepka']);return d}
var op1=UI.open;UI.open=function(id,a){op1(id,a);if(id!='board'||!UI._bl||!UI._bl.some(function(c){return c.id=='r'}))return;var B=document.querySelector('#wb .cons');if(!B)return;
 var d=document.createElement('div');d.className='marks';d.innerHTML='<b>Пометки на полях</b>'+Object.keys(MK).map(function(k){return '<label><input type="checkbox" data-mk="'+k+'"'+(G.mk&&G.mk[k]?' checked':'')+'><span>'+MK[k][0]+'<i>'+MK[k][1]+', +'+Math.round(MK[k][2]*100)+' % оплаты</i></span></label>'}).join('')+'<small>Действуют на случайные слои</small>';B.parentNode.insertBefore(d,B.nextSibling);
 function show(){document.querySelectorAll('#wb .cc').forEach(function(e,i){var c=UI._bl[i];if(!c||c.id!='r')return;var m=marked(c),em=e.querySelector('em');if(em)em.innerHTML=m.pay+' ₽<span>'+Math.round(m.time*(G.perks.p2?1.2:1))+' тактов</span>'})}
 d.onchange=function(e){var k=e.target.dataset.mk;if(!k)return;G.mk=G.mk||{};G.mk[k]=e.target.checked?1:0;SND.play('click');save();show()};show()};
var sr1=startRun;startRun=function(c){return sr1.call(this,marked(c))};
// ---------- разряд по луже: «Искровик» бьёт всех, кто стоит в той же туши
var at1=attack;attack=async function(a,t){var W=wdef(a),h=t.hp,r=await at1.apply(this,arguments);if(!W.el||T.over||!M.pud||!(t.dead||t.hp<h)||!M.pud[t.y*M.w+t.x])return r;
 var Q=[[t.x,t.y]],Z={},k;Z[t.y*M.w+t.x]=1;for(k=0;k<Q.length&&k<60;k++)for(var i=-1;i<2;i++)for(var j=-1;j<2;j++){var x=Q[k][0]+i,y=Q[k][1]+j,q=y*M.w+x;if(M.in(x,y)&&!Z[q]&&M.pud[q]){Z[q]=1;Q.push([x,y])}}
 var V0=M.units.filter(function(u){return u!==t&&!u.dead&&!u.npc&&!u.fake&&Z[u.y*M.w+u.x]});if(!V0.length)return r;L('Разряд пошёл по туши.','good');V0.forEach(function(u){u.stun=(u.stun||0)+2;hurt(u,ri(7,11),a,{raw:1})});SND.play('taser',.5);return r};
IT.taser.d+=' По луже туши бьёт всех, кто в ней стоит.';
})();
