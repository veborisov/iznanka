'use strict';
// ================= ГЛАВА 2 «СВЕРКА»: подключение, правила слоёв, противники =================
// Тексты и ветвление в ch2_talk.js (window.CH2). Уровни в конце файла.
(function(){
var S2=CH2.state;function on2(){return !!(G&&G.flags.ch2)}
// ---------- новые места, вещи, лица
THEME.pier={wall:'w_metro',in:'w_panel',fl:['f_paving','f_lino','f_metal'],cor:'f_asphalt',amb:[.27,.36,.47],lamp:[1.1,.76,.4],paper:[.42,.5,.57],rooms:['kassa','store','platform','living']};
THEME.model={wall:'w_paper',in:'w_paper',fl:['f_parquet','f_lino','f_carpet'],cor:'f_paving',amb:[.55,.52,.5],lamp:[1.05,.84,.55],paper:[.84,.8,.72],rooms:['living','bed','kitchen','study']};
THEME.ortos={wall:'w_ortos',in:'w_ortos',fl:['f_marble','f_carpet','f_marble'],cor:'f_marble',amb:[.4,.43,.46],lamp:[.95,.92,.85],paper:[.6,.63,.64],rooms:['office','office','study','server']};
if(window.CSET||typeof CSET!='undefined'){CSET.pier=[['crate','trash','barrels'],['concblock','subbench','dumpster'],['lamppost','tree'],.8];CSET.model=[['armchair','plant','boxes'],['sofa','desk','bench'],['column','tree'],.5];CSET.ortos=[['plant','cabinet','cooler'],['desk','shelf','sofa'],['column'],.35]}
[['pier',['Причал без реки','Лодочная станция','Набережная, четвёртое июня'],'b/random'],['model',['Подъезд-витрина','Квартира для экскурсий','Двор по линейке'],'b/final']].forEach(function(q){Object.defineProperty(RNDN,q[0],{value:q[1]});THEMEBG[q[0]]=q[2]});
Object.assign(CH,CH2.FACES);CH.dvoynik={get n(){return S2.dv()=='first'?CH.first.n:CH.paper.n},get p(){return S2.dv()=='first'?CH.first.p:CH.paper.p}};
Object.keys(CH2.ITEMS).forEach(function(k){IT[k]=Object.assign({id:k},CH2.ITEMS[k])});Object.assign(RULE,CH2.RULES);
Object.keys(CH2.CONS).forEach(function(k){CON[k]=Object.assign({id:k,lvl:4},CH2.CONS[k])});CON.d3.hold=0;CON.d1.guard=CON.d2.guard=null;
Object.assign(STORY.start,CH2.STORY.start);Object.assign(STORY.goal,CH2.STORY.goal);
Object.assign(EVENTS,CH2.EV);
if(window.CX){[].push.apply(CX.NOTES,CH2.NOTES);Object.assign(CX.SHOUT,CH2.SHOUT);Object.assign(CX.HURT,CH2.HURT);CH2.Q.forEach(CX.addQ);var ID1=Object.assign({},CX.IDLE);CH2.IDLE&&Object.keys(CH2.IDLE).forEach(function(k){Object.defineProperty(CX.IDLE,k,{get:function(){return on2()?CH2.IDLE[k]:ID1[k]}})})}

// ---------- противники (рисунки прежние, перекрашены)
var E2={
 promok:{n:'Промокашка',at:'klyaksa',sc:1.45,hp:24,ap:7,arm:0,acc:72,dmg:[6,10],melee:1,cost:3,ai:'melee',sight:8,xp:22,run:1,sn:'paper',nl:1,tint:[.62,.85,1.15],d:'Впитывает всё, до чего дотянется. В воде лечится, на сухом вянет.'},
 zhilec:{n:'Образцовый жилец',at:'nabrosok',hp:27,ap:8,arm:0,acc:76,dmg:[7,11],melee:1,cost:3,ai:'melee',sight:8,xp:22,run:1,sn:'paper',tint:[1.12,1.02,.82],d:'Живёт по образцу. Посторонних возвращает на место.'},
 shtamp:{n:'Штамп',at:'lastik',hp:50,ap:7,arm:2,acc:74,dmg:[11,16],melee:1,cost:4,ai:'melee',kb:1,sight:8,xp:46,sn:'heavy',tint:[1.25,.72,.68],d:'Ставит отметку «дубликат»: следующий удар по вам в полтора раза сильнее.'},
 inspector:{n:'Инспектор',at:'collector',hp:36,ap:9,arm:1,acc:74,dmg:[8,12],rng:11,wp:'pistol',snd:'pistol',cost:5,ai:'range',sight:11,xp:34,human:1,sn:'human',tint:[.86,.9,.95],d:'Сличает лица со списком. Сапог не носит, поэтому воды не любит.'},
 parom:{n:'Паромщик',at:'marauder',hp:56,ap:8,arm:1,acc:78,dmg:[12,17],melee:1,cost:4,ai:'melee',kb:1,sight:9,xp:60,human:1,sn:'human',tint:[.72,1,.82],d:'Человек простой. Без билета отправляет багром.'},
 lapin:{n:'Инспектор Лапин',at:'collector',hp:46,ap:8,arm:1,acc:66,dmg:[8,12],rng:10,wp:'pistol',snd:'pistol',cost:5,ai:'range',sight:10,xp:50,human:1,sn:'human',tint:[1,.96,.8],d:'Стреляет, зажмурившись. Смена до шести.'},
 demin2:{n:'Капитан Дёмин',at:'collector',hp:62,ap:9,arm:2,acc:76,dmg:[4,7],rng:11,burst:3,wp:'smg',snd:'smg',cost:5,ai:'range',sight:12,xp:80,human:1,sn:'human',tint:[.78,.88,1.1],d:'Хранит чужую кружку. Приказы больше не читает вслух.'},
 col_l:{n:'Левая колонка',at:'first',hp:52,ap:9,arm:1,acc:78,dmg:[11,16],melee:1,cost:4,ai:'melee',sight:20,xp:110,run:1,sn:'human',tint:[1.35,.62,.6],pair:'col_r',d:'Пока правая рядом, урон делится пополам. Разведите их дальше чем на пять клеток.'},
 col_r:{n:'Правая колонка',at:'first',hp:52,ap:8,arm:1,acc:78,dmg:[9,14],rng:11,wp:'pistol',snd:'pistol',cost:5,ai:'range',sight:20,xp:110,sn:'human',tint:[.62,.75,1.4],pair:'col_l',d:'Пока левая рядом, урон делится пополам. Разведите их дальше чем на пять клеток.'}
};Object.keys(E2).forEach(function(k){E2[k].pic=E2[k].at});Object.assign(EN,E2);
var ul2=unitLight;unitLight=function(u){var l=ul2(u),c=u.tn||u.e&&u.e.tint;return c?[l[0]*c[0],l[1]*c[1],l[2]*c[2]]:l};

// ---------- вода: 1 мель, 2 русло, 3 вода всегда, 4 понтон
function WET(t){return function(M,x,y){var i=M.i(x,y);M.wet=M.wet||{};M.wet[i]=t;M.f[i]=t==4?'f_metal':'f_dirt';if(t>=3){M.b[i]=1;M.c[i]=0;M.o[i]=0}}}
function wetDry(t,h){return t==1||t==2&&!h||t==4&&!!h}
function shore(u){for(var r=1;r<12;r++){var L=[];for(var y=u.y-r;y<=u.y+r;y++)for(var x=u.x-r;x<=u.x+r;x++){if(!M.in(x,y)||Math.max(Math.abs(x-u.x),Math.abs(y-u.y))!=r)continue;var i=M.i(x,y);if(pass(u,x,y)&&!unitAt(x,y)&&!M.wet[i]&&!doorAt(x,y))L.push([x,y])}if(L.length){L.sort(function(a,b){return Math.hypot(a[0]-u.x,a[1]-u.y)-Math.hypot(b[0]-u.x,b[1]-u.y)});return L[0]}}return null}
function tide(h,q){var i,k,t,mv=[];h=h?1:0;if(!M.wet)return;M.tide=h;M.tT=q?-9999:performance.now();M.pit=M.pit||{};
 for(k in M.wet){i=+k;t=M.wet[i];var d=wetDry(t,h);M.b[i]=d&&!M.wprop[i]?0:1;if(d)delete M.pit[i];else M.pit[i]=1;if(t==1){if(h)M.pud[i]=2;else if(M.pud[i]==2)M.pud[i]=0}}
 M.props.forEach(function(p){if(p.wet)p.hide=p.lock||h&&!p.done?1:0});
 M.units.forEach(function(u){if(!u.dead&&M.wet[M.i(u.x,u.y)]&&M.b[M.i(u.x,u.y)])mv.push(u)});
 mv.forEach(function(u){var p=shore(u);if(!p)return;u.x=p[0];u.y=p[1];u.fx=p[0];u.fy=p[1];if(u===H){if(window.FREE)FREE.stop();if(!q)UI.toast('Вода вынесла вас на берег')}else if(u.team){dropPlan(u);if(T.mode=='c')u.stun=(u.stun||0)+2}});
 if(!q&&M.lv&&M.lv.onTide)M.lv.onTide(M,h);M.tideN=(M.tideN||0)+(q?0:1);if(q){M.D=M.bfs(H.x,H.y);M.dirty=1}else remap()}
function tideInit(h){M.wprop={};M.props.forEach(function(p){if(p.flat&&!p.wet||p.n=='bagdrop')return;for(var a=0;a<(p.w||1);a++)for(var b=0;b<(p.d||1);b++){var i=M.i(p.x+a,p.y+b);if(M.wet&&M.wet[i])M.wprop[i]=1}});tide(h,1)}
DEV.valve={ap:2,s:'relay',t:function(){return M.tide?'Вентиль: отпустить воду':'Вентиль: пустить воду'},f:function(){tide(!M.tide);SND.play('water',.8);noise(H.x,H.y,5,'плеск');L(M.tide?'Вода пришла. Понтоны всплыли, по ним можно пройти. Дно скрылось.':'Вода ушла. Можно ходить по дну и смотреть, что она оставила.','good');UI.tut('flood')}};
window.TIDE={set:tide,init:tideInit,WET:WET};
// рисунок воды: берег ползёт, а не щёлкает
var fm2=fmarks;fmarks=function(now,k){if(k==0&&M&&!M.base&&M.wet&&M.tT!=null)water(now);if(k==0&&M&&!M.base&&T.mode=='c')pairLine(now);return fm2(now,k)};
function hsh(i){var s=Math.sin(i*12.9898)*43758.5453;return s-Math.floor(s)}
function water(now){var W=M.w,p=Math.min(1,(now-M.tT)/2200),lv=M.tide?p:1-p,C=V.cam,i,k,A={},c0=[C.x,C.y],rx=innerWidth*.62/C.z+90,ry=VH()*.62/C.z+90;
 function on(i){var t=M.wet[i];if(!t)return 0;if(t>2)return 1;var h=hsh(i);return Math.max(0,Math.min(1,(lv-(t==1?.55+.35*h:.05+.4*h))*4+(p>=1&&M.tide?1:0)))}
 for(k in M.wet){i=+k;var t=M.wet[i],a=M.sv[i];if(a<.04)continue;var x=i%W,y=i/W|0,q=iso(x,y);if(Math.abs(q[0]-c0[0])>rx||Math.abs(q[1]-c0[1])>ry)continue;var o=on(i),h=hsh(i);if(o<=0)continue;
  var B=.55+.75*M.rv[i],sw=.5+.5*Math.sin(now/2300+x*.55-y*.8),cc=t==1?[.12+.03*sw,.2+.04*sw,.22+.04*sw]:[.035+.02*sw,.085+.035*sw,.105+.04*sw];wq(x,y,.505,[cc[0]*B,cc[1]*B,cc[2]*B],a*o*(t==1?.55:t==2?.84:.93));
  // кромка: светлая тонкая пена у берега
  [[-1,0],[0,-1],[1,0],[0,1]].forEach(function(d){var j=i+d[0]+d[1]*W,n=on(j);if(o-n<.35||M.wl[j])return;var e=.47+.03*Math.sin(now/900+h*9),u=iso(x+d[0]*e-d[1]*.5,y+d[1]*e-d[0]*.5),v=iso(x+d[0]*e+d[1]*.5,y+d[1]*e+d[0]*.5);R.line(u[0],u[1],v[0],v[1],2.2,[.55*B,.66*B,.68*B],a*o*.34)});
  if(h>.38&&t!=4){var g=Math.sin(now/1300+x*.9+y*1.7+h*2),r=iso(x+Math.sin(now/2600+h*9)*.2,y+(h-.5)*.6),w=(10+h*24)*(.7+.3*g);R.line(r[0]-w,r[1],r[0]+w,r[1]+2*g,1.3,[.55*B,.7*B,.74*B],a*o*(.13+.13*g))}
  if(t==4&&lv>.02){var bob=Math.sin(now/900+x*.7+y)*.03,c=.35+.8*M.rv[i],Q=function(s,z,col,al){R.poly([].concat(iso(x-s,y-s,z),iso(x+s,y-s,z),iso(x+s,y+s,z),iso(x-s,y+s,z)),col,al)};Q(.5,.02,[.02,.04,.05],a*.7*lv);Q(.47,.09+bob,[.3*c,.25*c,.19*c],a*lv);for(var s=-2;s<3;s++){var e=iso(x+s*.19,y-.47,.095+bob),f=iso(x+s*.19,y+.47,.095+bob);R.line(e[0],e[1],f[0],f[1],1.2,[.1,.08,.06],a*.8*lv)}}}}
function wq(x,y,s,c,a){R.poly([].concat(iso(x-s,y-s),iso(x+s,y-s),iso(x+s,y+s),iso(x-s,y+s)),c,a)}

var gm2=genMap;genMap=function(c,seed){var Q=gm2(c,seed);if(c.rule=='flood'&&!LV[c.id])pond(Q,Rng(seed^77));return Q};
function pond(M,r){var C=[],n=0,i;for(i=0;i<M.w*M.h;i++)if(M.f[i]&&M.f[i]!='void'&&!M.b[i]&&!M.wl[i]&&!M.keep[i]&&M.D[i]>6)C.push(i);if(!C.length)return;
 for(var z=0;z<3;z++){var q=C[r()*C.length|0],cx=q%M.w,cy=q/M.w|0,R=2.2+r()*1.4,last=null;C.forEach(function(j){var x=j%M.w,y=j/M.w|0;if(Math.hypot(x-cx,y-cy)<R+Math.sin(x*2.1+y)*.5&&!M.occ(x,y)){WET(1)(M,x,y);last=[x,y];n++}});if(last&&!z&&!M.occ(cx,cy))M.put('bagdrop',cx,cy,0,{loot:2,wet:1})}
 for(z=0;z<60;z++){q=C[r()*C.length|0];var x=q%M.w,y=q/M.w|0;if(M.wet&&M.wet[q]||M.occ(x,y)||M.units.some(function(u){return u.x==x&&u.y==y}))continue;if(M.b[q-1]+M.b[q+1]+M.b[q-M.w]+M.b[q+M.w]>1)continue;M.put('hydrant',x,y,0,{dev:'valve',hl:1});break}}
var pf2=window.placeFinds;window.placeFinds=function(){if(M.wet&&!LV[M.c0.id])tideInit(0);return pf2&&pf2.apply(this,arguments)};
// ---------- без повторов: помним последний удар по каждой цели
var PT='',alt=0;function rk(a,part){var w=wdef(a);if(!w)return null;return(a===H||a.ally?'h':a.k)+':'+(w.id||a.k)+':'+(part||'body')+(w.alt?':'+(alt%2):'')}
function rep(a,t,o){return M&&M.rule=='norep'&&a&&t&&t.lastH&&t.lastH==rk(a,o&&o.part)}
var dr2=dmgRange;dmgRange=function(a,t,o){var r=dr2(a,t,o);if(rep(a,t,o))return[Math.max(1,Math.round(r[0]/2)),Math.max(1,Math.round(r[1]/2)),r[2]/2];return r};
var at2=attack;attack=async function(a,t,o){if(a===H){PT=o&&o.part||'';if(rep(a,t,o)){flt(t,'повтор: вполовину','#c9b2d6');UI.tut('norep')}}try{return await at2.apply(this,arguments)}finally{if(a===H){alt++;PT=''}}};
var pd2=planDmg;planDmg=function(u,t){var d=pd2(u,t);return t&&t.dupl&&d?Math.round(d*1.5):d};
var hu2=hurt;hurt=function(t,n,a,o){var M0=M;
 if(a&&t&&t.e&&t.e.pair&&!(o&&o.raw)&&n<900){var b=mate(t);if(b&&near2(t,b)){n=Math.max(1,Math.ceil(n/2));flt(t,'сошлось','#e0d0c0');if(!T.tipP){T.tipP=1;L('Колонки стоят рядом, и удар делится пополам. Толкните одну или разойдитесь с ними так, чтобы между ними стало больше пяти клеток.','dim')}}}
 var r=hu2.apply(this,[t,n,a,o]);if(M!==M0||!a||!t)return r;
 if(M.rule=='norep'&&!(o&&o.raw))t.lastH=rk(a,a===H?PT:'');
 if(t.dupl&&a.team)t.dupl=0;if(a.k=='shtamp'&&!t.dead&&(t===H||t.ally)){t.dupl=1;flt(t,'«дубликат»','#e08a80',1)}return r};
// ---------- колонки
function mate(u){return M.units.filter(function(v){return v.k==u.e.pair&&!v.dead&&!v.gone})[0]}
function near2(a,b){return Math.hypot(a.x-b.x,a.y-b.y)<=5}
function pairLine(now){M.units.forEach(function(u){if(u.k!='col_l'||u.dead||!u.seen)return;var b=mate(u);if(!b||!near2(u,b))return;var p=iso(u.fx,u.fy,.5),q=iso(b.fx,b.fy,.5);for(var i=-1;i<2;i++)R.line(p[0],p[1]+i*7,q[0],q[1]+i*7,1.6,i<0?[.8,.3,.3]:i?[.3,.4,.85]:[.75,.72,.68],.4+.15*Math.sin(now/400+i))})}
// ---------- ход слоя
var lt2=layerTurn;layerTurn=async function(){await lt2();if(!M||T.over)return;
 M.units.forEach(function(u){if(u.k!='promok'||u.dead)return;if(M.pud[u.y*M.w+u.x]){if(u.hp<u.max){u.hp=Math.min(u.max,u.hp+5);flt(u,'+5','#9ad0e0')}}else u.supp=Math.max(u.supp||0,1)});
 if(M.rule=='flood'&&M.wet&&T.mode=='c'){var n=T.round%4;if(n==3&&!M.said){M.said=1;L('Вода шевелится. На следующем ходу '+(M.tide?'уйдёт.':'придёт.'),'dim')}if(n==0&&T.round>0){M.said=0;tide(!M.tide);SND.play('water',.6);L(M.tide?'Вода пришла.':'Вода ушла.','dim')}}};

// ---------- связь с текстами: бой, напарник, подарки
CH2.fight=function(k){var u=M.units.filter(function(v){return v.k==k&&!v.dead})[0];if(!u){var p=freeNear(H.x,H.y,4)||[H.x+1,H.y];u=mkUnit(k,p[0],p[1]);M.units.push(u)}u.npc=0;u.meetF=null;u.mark=0;u.team=1;u.seen=1;u.al=1;if(u.max>1&&!u.cut2){u.cut2=1}T.want=1;alert(u);setTimeout(function(){if(T.mode!='c'&&!T.over&&!u.dead)startCombat()},0)};
CH2.ally=function(k){if(SQD[k]){SQ.join(k);return}var u=M.units.filter(function(v){return v.k==k})[0];if(!u){var p=beside();if(!p)return;u=mkUnit(k,p[0],p[1]);M.units.push(u)}u.npc=0;u.meetF=null;u.mark=0;u.team=0;u.ally=1;u.al=1;u.seen=1;UI.hud()};
CH2.fx=function(k,n){if(k=='heal'){var h=Math.round(H.max*n);H.hp=Math.min(H.max,H.hp+h);flt(H,'+'+h,'#a8e0a0',1)}else if(k=='xp')gainXp(n);else if(k=='time'&&n>0){M.props.forEach(function(q){if((q.loot||q.gear)&&!q.done)M.seen[q.y*M.w+q.x]=1});L('Теперь понятно, где здесь что лежит.','good')}UI.hud()};
function mid(k){var f=CH2.STORY.mid[k];if(!f||F('m_'+k))return Promise.resolve();F('m_'+k,1);T.busy++;return Promise.resolve(f()).finally(function(){T.busy--;UI.hud();refreshRange()})}
window.CH2mid=mid;

// ---------- дом
UI.TUT.flood=['Половодье','Вентиль пускает и отпускает воду. Ушла: ходите по дну, там остаются вещи. Пришла: по понтонам можно дойти туда, куда посуху не попасть.'];
UI.TUT.norep=['Без повторов','Если второй раз подряд ударить тем же оружием в то же место, урон будет вполовину. Переключите оружие или выберите другую часть тела.'];
UI.TUT.escort=['Садовая','Тут живут тихо. Можно пройти весь двор, никого не разбудив: идите пригнувшись или обходите спящих стороной.'];
UI.TUT.hand=['Оля','Она идёт за вами, и рядом с ней наброски спят спокойно. У стен, где нарисован мел, она откроет дверь туда, где её нет.'];
UI.TUT.columns=['Две колонки','Пока они ближе пяти клеток друг к другу, любой удар делится пополам. Толкайте, уводите одну за собой, прячьтесь за переплётом.'];
Object.defineProperty(NPCS,'dvoynik',{enumerable:true,value:{x:9,y:8,get at(){return G.sex=='f'?'first_f':'first'}}});
var nh2=npcHere;npcHere=function(k){if(k=='dvoynik')return on2()&&!!S2.dv();if(on2()){if(k=='rita')return S2.ritaHome();if(k=='asya')return S2.asyaHome();if(k=='marta')return S2.marta()=='free'}return nh2(k)};
var mo2=markOf;markOf=function(){if(G.step=='end'&&!on2())return'lukich';return on2()?CH2.markOf():mo2()};
var gt2=goalText;goalText=function(){if(G.step=='end'&&!on2())return'Глава 2. Поговорить с Лукой Ильичом о письме «Ортоса»';return on2()?CH2.goalText():gt2()};
var mk2=marks;marks=function(){mk2();if(on2())M.units.forEach(function(u){if(u.npc&&!u.mark&&CH2.lineFor(u.k))u.mark=1})};
async function begin2(){T.busy++;try{if(!F('end'))await CH2.recall();await CH2.homeSecond()}finally{T.busy--}save();await toBase(1)}
async function offer2(){T.busy++;try{await say(null,'Прошло три месяца. В почтовых ящиках лежат одинаковые конверты с печатью «Ортоса».');var a=await ask(['Открыть конверт: глава вторая, «Сверка»','Пусть пока полежит'])}finally{T.busy--}F('of2',1);if(a==0)return begin2();UI.toast('Конверт у Луки Ильича. Он напомнит')}
var tk2=talk;talk=async function(k){if(G.step=='end'&&!on2()&&k=='lukich')return offer2();
 if(on2()){if(await CH2.talk(k)){marks();UI.hud();return}if(CH2.lineFor(k)){await CH2.runLine(k);marks();UI.hud();return}}var u=!M.base&&M.units.filter(function(v){return v.k==k&&v.chat})[0];if(u){await u.chat();return}return tk2(k)};
var tb2=toBase;toBase=async function(){var r=await tb2.apply(this,arguments);if(!G||!M||!M.base)return r;
 if(G.step=='end'&&!on2()&&!F('of2')&&!window.FAST){await offer2();return r}
 if(on2()&&G.step=='d3b'&&F('martaDead')&&!F('anya')){T.busy++;try{await CH2.anyaScene()}finally{T.busy--}F('m_anya',1);save()}return r};
var ok2=okRun;okRun=function(){if(M.c0.escort&&!M.escOk)return false;return ok2()};
var mo3=mkOffers;mkOffers=function(){mo3();if(on2()){var o=G.offers[Math.random()*2|0],p=Math.random()<.5;o.t=p?'pier':'model';o.r=p?'none':'norep';o.n=ri(0,2)}};
var mc2=mkCon;mkCon=function(o){var c=mc2(o);if(o.t=='pier')c.en=['promok','marauder','promok','inspector'].slice(0,c.en.length);if(o.t=='model')c.en=['zhilec','shtamp','zhilec','inspector'].slice(0,c.en.length);return c};
var es2=UI.endScreen,E2N={right:'Правый берег',left:'Левый берег',gap:'Два города',state:'Заявления'};UI.endScreen=function(e){if(!E2N[e])return es2.apply(this,arguments);if(FAST)return Promise.resolve();var p=es2.call(this,'both');var d=el('res'),h=d.querySelector('h1'),q=d.querySelector('p');if(h)h.textContent=E2N[e];if(q)q.textContent='Глава вторая, финал '+({right:1,left:2,gap:3,state:4}[e])+' из 4';return p};
window.CH2b={mate:mate,near2:near2,mid:mid,begin2:begin2,offer2:offer2};
})();
