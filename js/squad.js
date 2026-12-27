'use strict';
// Отряд: до трёх бойцов под рукой игрока. H — выбранный боец, SQ.h — герой, SH — лист (вещи, умения, уровень) того, кто сейчас в деле.
// Лист героя — само сохранение G, листы соседей лежат в G.sq и создаются на лету: старые сохранения не меняются.
var SQ={h:null,view:null,n:0,MAX:3};
var SQD={
 rita:{hp:54,a:'jacket',w:['knife','pistol'],sex:'f',pk:['s1','p2','s2','s3','p1','s5','m2'],d:'Метко стреляет и тихо ходит.'},
 marta:{hp:64,a:'vest',w:['baton','smg'],sex:'f',pk:['s2','s4','m2','s1','s3','m5','s5'],d:'Прижимает очередями.'},
 tikhon:{hp:68,a:'jacket',w:['pipe','shotgun'],sex:'m',pk:['m2','m1','s2','t3','m5','m4','t4'],d:'Дробовик в упор и тяжёлая рука.'}};
Object.defineProperty(window,'SH',{configurable:true,get:function(){return SQ.view||(H&&H.sh&&G&&G.sq&&G.sq[H.sq]===H.sh?H.sh:G)}});
function mine(u){return !!(u&&(u.hero||u.sh))}
function sheet(u){return u&&u.sh||G}
function hasPk(u,k){return mine(u)&&!!sheet(u).perks[k]}
function squad(){return M&&M.units?M.units.filter(mine):[]}
function ups(){return squad().filter(function(u){return !u.down&&!u.dead})}
// сделать что-то от лица другого бойца: на это время H — он. Только для кода без await
function as(u,f){if(!u||u===H&&!SQ.view)return f();var h=H,v=SQ.view,n=SQ.n;if(!SQ.d)SQ.top=h;SQ.d=(SQ.d||0)+1;H=u;SQ.view=null;try{return f()}finally{SQ.d--;if(SQ.n===n)H=h;SQ.view=v}}
function nearMine(p){var b=null,m=1e9;ups().forEach(function(u){var d=dist(u,p);if(d<m){m=d;b=u}});return b||H}
function dMine(p){return dist(nearMine(p),p)}
// глаза отряда: ведомые, которые идут след в след, видят то же самое
function eyes(){return ups().filter(function(u){return u===H||T.mode=='c'||dist(u,H)>3}).map(function(u){return{x:u.x,y:u.y,see:as(u,function(){return impOn('visor')})}})}
// личные счётчики боя: у каждого свои
['carry','second','saved','killAp','stepCd','cdT'].forEach(function(k){SQ['_'+k]=1});
SQ.bind=function(T){['carry','second','saved','killAp','stepCd','cdT'].forEach(function(k){Object.defineProperty(T,k,{enumerable:true,configurable:true,get:function(){return H?H['_'+k]||0:0},set:function(v){if(H)H['_'+k]=v}})})};
// ---------- листы
SQ.sheet=function(k){var d=SQD[k];if(!d||!G)return null;if(!G.sq)G.sq={};var s=G.sq[k];
 if(!s)s=G.sq[k]={eq:{a:newItem(d.a),w:d.w.map(function(id){return id?newItem(id):null}),cur:1},inv:[newItem('medkit')],perks:{},imps:{},lvl:1,xp:0,pts:0,hp0:d.hp,quick:['medkit','stim','flash','frag']};
 var g=0;while(s.lvl<G.lvl-1){s.lvl++;s.pts++;g++}while(g-->0)SQ.auto(k);
 var m=SQ.hpMax(k);if(s.hp==null||s.hp>m)s.hp=m;return s};
SQ.hpMax=function(k){var v=SQ.view;SQ.view=G.sq[k];try{return hpMax()}finally{SQ.view=v}};
SQ.auto=function(k){var s=G.sq[k];if(!s.pts)return;var tk=function(p){return Object.keys(s.perks).filter(function(q){return q[0]==p}).length},id=SQD[k].pk.concat(Object.keys(PERK)).filter(function(p){return !s.perks[p]&&(+p[1]<3||tk(p[0])>=p[1]-2)})[0];if(id){s.perks[id]=1;s.pts--}};
// кто из соседей может пойти
SQ.can=function(k,c){var id=c&&c.id||'';if(id=='t0'||id=='fin'||id=='c1')return false;var two=F('ch2')&&window.CH2&&CH2.state;
 if(k=='rita')return !!F('rita')&&(!two||CH2.state.ritaHome());
 if(k=='marta')return two?CH2.state.marta()=='free':!!F('martaFree')&&!F('martaDead')&&id!='c4';
 if(k=='tikhon')return !!(G.done&&G.done.c1);return false};
SQ.list=function(c){return Object.keys(SQD).filter(function(k){return SQ.can(k,c)})};
// в «Картотеке» Рита присоединится сама: место для неё свободно
SQ.room=function(c){return SQ.MAX-1-(c&&c.id=='c2'&&!F('rita')?1:0)};
// без кого этот заказ не имеет смысла: идёт всегда, в сборах подписано почему (con.must)
SQ.must=function(c){var k=c&&c.must;return k&&SQ.can(k,c)?k:null};
SQ.party=function(c){var A=SQ.list(c),m=SQ.must(c),p=Array.isArray(G.party)?G.party.filter(function(k){return A.indexOf(k)>=0}):A;if(m)p=[m].concat(p.filter(function(k){return k!=m}));return p.slice(0,SQ.room(c))};
// сосед действительно здесь: дома — живёт в квартире, на вылазке — стоит на карте. Любая сцена спрашивает это, а не «знакомы ли мы»
function withMe(k){return !!(M&&M.units&&M.units.some(function(u){return u.k==k&&!u.dead&&!u.gone}))}
SQ.atl=function(k){var d=SQD[k],s=SQ.sheet(k),L=[EN[k].at];s.eq.w.forEach(function(i){if(i&&IT[i.id].sp)L.push((d.sex=='f'?'v_':'w_')+IT[i.id].sp)});return L};
SQ.wants=function(c){var L=SQ.party(c);if(c.id=='c2'&&!F('rita'))L=L.concat('rita');return [].concat.apply([],L.map(SQ.atl))};
// патроны под своё оружие боец приносит из дома
var KIT={ammo_p:24,ammo_s:10,ammo_r:8,battery:8};
SQ.kit=function(s){s.eq.w.forEach(function(i){var t=i&&IT[i.id];if(!t||!t.mag)return;i.am=t.mag;var n=0,q=null;s.inv.forEach(function(x){if(x.id==t.ammo){n+=x.q;q=x}});var need=KIT[t.ammo]||8;if(n<need){if(q)q.q+=need-n;else s.inv.push(newItem(t.ammo,need))}});if(!s.inv.some(function(x){return x.id=='medkit'}))s.inv.push(newItem('medkit'))};
SQ.join=function(k,x,y){var u=M.units.filter(function(v){return v.k==k&&!v.dead})[0],nu=!u;if(!u){if(x==null){var p=beside();if(!p)return null;x=p[0];y=p[1]}u=mkUnit(k,x,y);M.units.push(u)}
 u.npc=0;u.meetF=null;u.mark=0;u.team=0;u.ally=1;u.al=1;u.seen=1;u.job=null;u.crouch=0;
 if(SQD[k]&&squad().length<SQ.MAX&&!u.sh){var s=SQ.sheet(k);SQ.kit(s);u.sh=s;u.sq=k;u.ap=u.apMax=8;u.arm=0;as(u,function(){u.max=hpMax();u.hp=Math.max(Math.round(u.max*.4),Math.min(u.max,s.hp||u.max))});if(!FAST)atlases(SQ.atl(k),0,1).then(heroSprite);heroSprite()}
 if(!nu)relight();UI.hud&&UI.hud();return u};
// ---------- выбор
SQ.lead=function(u){if(!u||u===H)return;SQ.n++;SQ.view=null;if(H&&mine(H))H.ally=1;if(SQ.d&&SQ.top)SQ.top.ally=1;H=SQ.top=u;H.ally=0;H.hold=0;V.path=null;V.range=null;V.aim=null;V.aoe=null;V.hit=null;V.hovU=null};
function select(u,q){if(!mine(u)||!M||M.base||T.over)return false;if(u===H){if(!q)V.cam.free=0;return true}
 if(u.down){UI.toast(un(u)+' не встанет без помощи. Подойдите вплотную','bad');return false}
 if(T.busy||T.mode=='c'&&!HT)return false;if(window.FREE&&FREE.stop)FREE.stop();SQ.lead(u);u.mvg=0;V.cam.free=0;if(!q)SND.play('ui',.6);
 if(T.mode=='c')refreshRange();else{scK='';relight()}window.hvK!==undefined&&(hvK='');UI.hud();UI.order&&UI.order();if(UI.onSel)UI.onSel();return true}
SQ.next=function(){var L=ups(),i=L.indexOf(H);for(var k=1;k<L.length;k++){var u=L[(i+k)%L.length];if(u.ap>=2&&!u.ow)return u}return null};
SQ.fix=function(){if(H&&(H.down||H.dead)&&!T.over){var n=ups().sort(function(a,b){return b.ap-a.ap})[0];if(n){SQ.lead(n);UI.hud&&UI.hud();UI.order&&UI.order()}}};
SQ.hold=function(){if(squad().length<2||T.mode=='c'||M.base)return;var on=!squad().some(function(u){return u!==H&&u.hold});squad().forEach(function(u){if(u!==H)u.hold=on?1:0});UI.toast(on?'Отряд ждёт здесь. Дальше идёт только выбранный боец':'Отряд идёт за вами',on?'':'good');SND.play('ui');if(!on)allies().forEach(follow);UI.hud()};
// ---------- упал и поднялся
var DOWN_R=3;
function goDown(t){t.hp=1;t.bleed=0;t.ow=0;t.ap=0;t.mv=0;t.aimT=0;t._saved=t._carry=0;
 if(!squad().some(function(u){return u!==t&&!u.down&&!u.dead})){fail('dead');return}
 t.down=1;t.dn=0;t.crouch=0;t.dt=performance.now();t.an='idle';SND.play('die_human',.6);flt(t,'упал'+(isF(t)?'а':''),'#ff9a78',1);
 L(un(t)+(isF(t)?' упала':' упал')+'. Подойдите вплотную и поднимите: 4 ОД.','bad');UI.order&&UI.order();UI.tut&&UI.tut('down')}
function isF(u){return u.hero?G.sex=='f':u.sq?SQD[u.sq].sex=='f':u.k=='rita'||u.k=='marta'}
function riseUp(u,k){if(window.DIF)DIF.wound(u);u.down=0;u.dn=0;u.dt=0;u.an='idle';u.at0=performance.now();u.hp=Math.max(1,Math.round(u.max*k));flt(u,'+'+u.hp,'#a8e0a0',1);UI.hud&&UI.hud();UI.order&&UI.order()}
async function aidUp(u){if(!heroCan()||!u||!u.down)return false;if(!adj(H,u)&&!await approach(u)||!heroCan()||!u.down)return false;
 return act(T.mode=='c'?4:0,async function(){var kit=count('medkit')>0;face(H,u);await play(H,'use');if(kit)takeItem('medkit');SND.play('bandage',.8);riseUp(u,kit?.5:.25);u.ap=0;L(un(u)+(isF(u)?' снова на ногах.':' снова на ногах.')+(kit?' Ушла одна аптечка.':''),'good');relight()})}
// бой кончился: все переводят дух, упавшие встают
SQ.calm=function(){squad().forEach(function(u){u.ap=u.apMax;u.ow=0;u.supp=0;u.bleed=0;u.aimT=0;u._saved=u._carry=0;if(u.down)riseUp(u,.25)});SQ.fix()};
// ---------- начало хода каждого бойца
SQ.round=function(){squad().forEach(function(u){as(u,function(){H.m3u=0;T.killAp=0;H.apMax=8+(impOn('reflex')?2:0)+gx('ap')+(T.round==1?gx('ap1'):0);H.ow=0;H.aimT=0;if(T.stepCd>0)T.stepCd--;
  if(H.down){H.ap=0;H.free=0;return}H.ap=H.apMax+(T.carry||0);T.carry=0;H.ap=Math.max(2,H.ap-(H.supp?2:0)-H.stun);if(H.stun)L(H.hero?'Вы оглушены: меньше ОД.':un(H)+': голова кругом, меньше ОД.','bad');H.stun=0;H.free=(SH.perks.m4?3:0)+gx('free')})})};
SQ.bleed=function(){squad().forEach(function(u){if(T.over)return;if(u.down){u.dn++;if(u.hero&&u.dn>DOWN_R){fail('dead');return}if(u.hero)L(un(u)+' лежит. Осталось ходов: '+(DOWN_R+1-u.dn)+'.','bad');return}
  if(u.bleed>0){u.bleed--;as(u,function(){hurt(u,3,null,{raw:1,why:'bleed'})});L(u.hero?'Вы истекаете кровью.':un(u)+' истекает кровью.','bad')}});SQ.fix()};
// домой: ведёт снова герой, раны и вещи соседей остаются при них, находки — в общий шкаф
SQ.home=function(rows){var S=squad();S.forEach(function(u){if(!u.sh)return;var s=u.sh,own={};s.hp=Math.max(1,Math.min(u.max,Math.round((u.down?u.max*.25:u.hp)+u.max*.25)));s.eq.w.forEach(function(i){var t=i&&IT[i.id];if(t&&t.ammo)own[t.ammo]=1});
  var n=0;s.inv=s.inv.filter(function(i){var t=IT[i.id];if(!t)return false;if(t.k=='c'||own[i.id]||u.keep&&u.keep.indexOf(i)>=0)return true;n++;var m=t.st&&G.stash.filter(function(x){return x.id==i.id})[0];if(m)m.q+=i.q;else G.stash.push(i);return false});
  if(n&&rows)rows.push([un(u)+(isF(u)?' сложила':' сложил')+' в шкаф','вещей: '+n])});SQ.lead(SQ.h)};
SQ.clean=function(s){if(!s.sq)return;for(var k in s.sq){var q=s.sq[k],ok=function(i){return i&&IT[i.id]};if(!SQD[k]||!q||!q.eq){delete s.sq[k];continue}q.inv=(q.inv||[]).filter(ok);q.eq.w=[0,1].map(function(j){return ok(q.eq.w[j])?q.eq.w[j]:null});if(!ok(q.eq.a))q.eq.a=null;if(q.eq.g)for(var g in q.eq.g)if(!ok(q.eq.g[g]))q.eq.g[g]=null}};
