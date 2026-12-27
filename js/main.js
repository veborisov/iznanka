'use strict';
if(!window.VH)window.VH=function(){return innerHeight};
// Загрузка, ввод, вылазки, дом
Object.keys(CON).forEach(function(k){CON[k].id=k});
var FLOORS=['f_parquet','f_lino','f_kitchen','f_asphalt','f_grass','f_dirt','f_concrete','f_metal','f_hosp','f_paving','f_marble','f_carpet'],WALLS=['w_paper','w_stair','w_brick','w_panel','w_archive','w_factory','w_hospital','w_metro','w_ortos','w_door','w_doorm'];
// ---------- загрузка: <script> вместо fetch, чтобы работало с file://
var _at={},_ab={};
function script(src,n){return script1(src).catch(function(e){n=n||0;if(n>=2||location.protocol=='file:'||navigator.onLine===false)throw e;return new Promise(function(r){setTimeout(r,900+n*2200)}).then(function(){return script(src,n+1)})})}
function script1(src){return new Promise(function(r,j){var s=document.createElement('script');s.src=src;s.onload=function(){s.remove();r()};s.onerror=function(){s.remove();j(Error('Не загрузился файл '+src))};document.head.appendChild(s)})}
function atlPut(n,j,im,sz,old){if(!old){if(n=='props')Object.assign(j,window.PROPS2||{});ATL[n]=j}window.NODRAW||R.addTex(n,im,sz);if(/^props/.test(n))propMask(im,sz,n)}
function ATLIN(n,j,uri,sz){if(n=='props2')j=ATL.props2||{};else if(n=='props')Object.assign(j,window.PROPS2||{});var im=new Image();ATL[n]=j;im.onload=function(){atlPut(n,j,im,sz,1);if(sz){im.onload=im.onerror=null;im.src='data:,'}_ab[n]&&_ab[n]();delete _ab[n]};im.onerror=function(){console.error('атлас '+n);_ab[n]&&_ab[n]()};im.src=uri}
// ПК по http: чёткие атласы файлами data/h (опись js/hq.js, сборка tools/n1/hq.py). Медленная сеть, экономия трафика, сбой — прежние data/a_*.js
// скорость меряем сами по tex.js (1 МБ): connection.downlink до первых замеров отдаёт заглушку 1,45
var HQ={off:0,slow:function(){if(HQ._s==null){var e=performance.getEntriesByType('resource').filter(function(e){return /data\/tex\.js/.test(e.name)})[0],t=e&&e.responseEnd-e.responseStart;if(!e||!t)return false;HQ._s=e.transferSize>3e5&&e.transferSize*8/t/1e3<5}return HQ._s},
 on:function(n){var c=navigator.connection||{};return !HQ.off&&!MOB&&!window.NODRAW&&window.HQA&&HQA[n]&&/^http/.test(location.protocol)&&!c.saveData&&!HQ.slow()},
 get:async function(n){var a=HQA[n],u=function(x){return 'data/h/'+n+x+'?'+a[1]},im=new Image(),p=new Promise(function(r,j){im.onload=r;im.onerror=function(){j(Error('нет картинки'))}});im.src=u('.avif');var z=await Promise.all([fetch(u('.json')).then(function(r){if(!r.ok)throw Error(r.status);return r.json()}),p]);(window.ATK=window.ATK||{})[n]=a[0];atlPut(n,z[0],im)}};
function atlas(n){if(NET.on())return NET.get(n);if(R.hasTex(n)||window.NODRAW&&ATL[n])return Promise.resolve();if(_at[n])return _at[n];if(HQ.on(n))return _at[n]=HQ.get(n).catch(function(e){console.warn('чёткий атлас '+n+': '+e.message);HQ.off=1;delete _at[n];return atlas(n)}).then(function(){delete _at[n]});return _at[n]=new Promise(function(r,j){_ab[n]=function(){delete _at[n];r()};script('data/a_'+n+'.js').catch(function(e){delete _at[n];delete _ab[n];console.error(e.message);r()})})}
// уменьшенный силуэт предметов: нажатие ловится по картинке, а не по рамке
var PM={};function propMask(im,sz,n){try{var w=sz?sz[0]:im.width,h=sz?sz[1]:im.height,c=document.createElement('canvas');c.width=Math.ceil(w/4);c.height=Math.ceil(h/4);var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w/4,h/4);var d=x.getImageData(0,0,c.width,c.height).data,a=new Uint8Array(c.width*c.height);for(var i=0;i<a.length;i++)a[i]=d[i*4+3];PM[n]={w:c.width,h:c.height,a:a};c.width=c.height=0}catch(e){console.error('силуэты: '+e.message)}}
// без картинки герой или враг невидим, поэтому пропажу не замалчиваем: сказать и дать повторить; quiet — вещь на ходу, можно и без неё
function lostTex(L){return window.NODRAW?[]:L.filter(function(n,i){return n&&L.indexOf(n)==i&&!(NET.on()?NET.has(n):n[0]==':'||R.hasTex(n))})}
async function atlases(L,keep,quiet){for(;;){await atlases1(L,keep);if(quiet||!lostTex(L).length||!await askNet())return}}
function askNet(){return new Promise(function(r){var B=el('boot'),E=el('berr'),P=el('bootb').parentNode,done=function(v){removeEventListener('online',on);B.hidden=true;P.hidden=el('bootp').hidden=false;E.textContent='';r(v)},on=function(){done(1)};
 P.hidden=el('bootp').hidden=true;E.innerHTML='Пропала связь: часть картинок не загрузилась.'+(load()?' Сохранение цело.':'')+' <button class="am">Попробовать ещё раз</button> <button>Играть без них</button>';var b=E.querySelectorAll('button');b[0].onclick=on;b[1].onclick=function(){done(0)};addEventListener('online',on);B.hidden=false})}
async function atlases1(L,keep){L=L.filter(function(n,i){return n&&L.indexOf(n)==i});if(keep)Object.keys(ATL).forEach(function(n){if(n!='props'&&n!='props1'&&L.indexOf(n)<0&&!(keep.indexOf&&keep.indexOf(n)>=0)){R.dropTex(n);R.dropTex(n+'~')}});if(NET.on())return NET.need(L).then(function(){if(M&&!M.base)NET.fight(L)});var k=0;if(MOB&&!window.NODRAW){L=L.filter(function(n){return !R.hasTex(n)});if(!L.length)return;UI.load(0);var i=0;await Promise.all([0,1].map(async function(){while(i<L.length){await atlas(L[i++]);UI.load(++k/L.length)}}));return}await Promise.all(L.map(function(n){return atlas(n).then(function(){UI.load(++k/L.length)})}))}
function heroAtl(){var p=G.sex=='f'?'v_':'w_',L=[heroLook()];G.eq.w.forEach(function(i){if(i&&IT[i.id].sp)L.push(p+IT[i.id].sp)});if(M&&!M.base)squad().forEach(function(u){if(u.sq)L=L.concat(SQ.atl(u.sq))});return L}
function needHero(){return atlases(heroAtl(),0,1)}
function im(src){return new Promise(function(r){var i=new Image();i.onload=function(){r(i)};i.onerror=function(){r(null)};i.src=src})}
async function boot(){
 var cv=el('gl');if(!R.init(cv)){el('berr').textContent='Браузер не дал игре WebGL 2. Включите аппаратное ускорение в настройках браузера или откройте игру в свежем Edge или Chrome.';return}
 document.title=GAME.title;document.querySelector('.logo').textContent=GAME.title;document.querySelector('.sub').textContent=GAME.subtitle;el('ver').textContent='Версия '+GAME.version+' · '+GAME.date;document.querySelector('#boot b').textContent=GAME.title;
 // меню открывается сразу; текстуры, предметы и звуки догружаются, пока игрок читает (core)
 resize();CORE=core1();CORE.catch(function(){CORE=null});
 // титул открывается целиком: шрифты и картина уже здесь
 var P2=['img/b/choice.webp','img/p/gleb.webp','img/p/kira.webp'],nt=NET.on();await Promise.race([Promise.all([UI.pics(['img/title.webp'].concat(nt?[]:P2))].concat(document.fonts?['Narrow','Hand','Rus','PTS'].map(function(f){return document.fonts.load('17px '+f,'Ая₽').catch(function(){})}):[])),wait(3000)]);
 // медленная сеть: не пускать в меню, пока не приехали все файлы игры
 if(document.readyState=='loading')await new Promise(function(r){document.addEventListener('DOMContentLoaded',r,{once:true})});if(window.NOJS)return;
 el('boot').hidden=true;requestAnimationFrame(loop);toTitle();if(nt)UI.pics(P2.concat('img/i/1.webp'));
 SFXP=core().catch(function(e){console.error('загрузка: '+e.message)}).then(function(){return script('data/'+SND.dir+'sfx.js')}).catch(function(){});await core();var hv=!M&&!LAUNCH&&load();if(hv&&!window.NODRAW)atlas(heroLook(hv));await SFXP;NET.calm=1;window.READY=1;if(nt&&!hv&&!M&&!LAUNCH)setTimeout(function(){if(!LAUNCH&&!M&&!(navigator.connection&&navigator.connection.saveData))NET.later(['litter','nabrosok'])},2500);
 // новая игра: враг и нож первой вылазки едут раньше портретов для остальных слоёв
 if(!nt&&MOB&&!hv&&!M&&!LAUNCH&&!window.NODRAW&&!(navigator.connection&&navigator.connection.saveData))await FIRSTA.reduce(function(p,n){return p.then(function(){return atlas(n)})},Promise.resolve());setTimeout(warm,400)}
var FIRSTA=['nabrosok','v_knife'];
var CORE=null,COREK=0,SFXP=null;
function core(){return CORE||(CORE=core1().catch(function(e){CORE=null;throw e}))}
async function texArr(pr){var L=[],S=MOB?384:512,TN=FLOORS.concat(WALLS),dn=0;window.TEX={};try{await Promise.all([script('data/tex.js'),window.HQA||MOB||!/^http/.test(location.protocol)?0:script1('data/h/list.js').catch(function(){})])}catch(e){}pr(.6);var TI=await Promise.all(TN.map(function(n){return TEX[n]?im(TEX[n]).then(function(i){pr(.6+.3*(++dn)/TN.length);return i}):null}));
 for(var k=0;k<TN.length;k++){var n=TN[k],i=TI[k],c=document.createElement('canvas');c.width=c.height=S;var x=c.getContext('2d');if(i)x.drawImage(i,0,0,S,S);else{x.fillStyle=n[0]=='f'?'#8a7f6c':'#7d8a86';x.fillRect(0,0,S,S)}L.push([n,c])}
 R.setArray(L,S);TEX=null;L.forEach(function(a){a[1].width=a[1].height=0})}
async function core1(){function pr(k){COREK=k;bar()}if(NET.on()){NET.slots();await NET.need(NET.core());if(!ATL.props)throw Error('нет предметов');return pr(1)}await Promise.all([atlas('props').then(function(){pr(Math.max(COREK,.3))}),window.NODRAW?0:texArr(pr)]);if(!ATL.props)throw Error('нет предметов');pr(1)}
function bar(){el('bootb').style.width=COREK*100+'%';var g=NET.on()&&COREK<1&&NET.prog();el('bootp').textContent='Загрузка '+(g&&g.all?NET.mb(g.got,g.all):Math.round(COREK*100)+' %')}
// перед самой игрой: если ещё не догрузилось — та же полоса; нет сети — объяснить и дать повторить
async function ready(){if(COREK>=1)return;var B=el('boot');el('berr').textContent='';bar();B.hidden=false;for(;;){try{await core();break}catch(e){await new Promise(function(r){el('berr').innerHTML='Не получилось загрузить игру: похоже, пропала связь. <button class="am">Попробовать ещё раз</button>';el('berr').querySelector('button').onclick=function(){el('berr').textContent='';r()}})}}B.hidden=true}
function dollPics(s){var L=['a0','a1','a2'];Object.keys(IT).forEach(function(k){var t=IT[k];if(t.set&&/^(head|hands|back|legs|feet)$/.test(t.sl))L.push(t.set+'_'+t.sl)});return L.map(function(n){return 'img/doll/'+s+'_'+n+'.webp'})}
function warm(){var I=function(d,L){return L.map(function(n){return 'img/'+d+'/'+n+'.webp'})},P=[],B=['choice'];Object.keys(CH).forEach(function(k){var p='';try{p=CH[k].p}catch(e){}if(p&&p.indexOf('{')<0)P.push(p)});Object.keys(CON).forEach(function(k){if(CON[k].bg)B.push(CON[k].bg)});
 var s=load()?(load().sex=='f'?'f':'m'):'';var D=s?dollPics(s):[];
 UI.warm(I('b',['choice']).concat(I('p',['gleb','kira']),['img/i/1.webp','img/i/2.webp','img/i/2_f.webp'],I('ic',['medkit','stim','flash','frag']),P.concat(B.slice(1)).map(function(n){return 'img/'+n+'.webp'}),I('ic',Object.keys(IT).filter(function(k){return k!='fists'}).map(function(k){return IT[k].ic||k})),D,I('pk',Object.keys(PERK))))}
var dprK=1,slow=0,fast=0;
function resize(){DPR=Math.min(2,Math.max(.6,(window.devicePixelRatio||1)*dprK));R.resize(Math.round(innerWidth*DPR),Math.round(VH()*DPR));V.cam.z=V.cam.z||1}
addEventListener('resize',resize);
// ---------- кадр
var ltF=0,hvK='';
function loop(now){requestAnimationFrame(loop);if(document.hidden||window.GLOST)return;var ms=now-ltF;ltF=now;if(M&&ms<200){slow=slow*.98+ms*.02;if(slow>30&&dprK>.6&&!FAST){dprK*=.8;slow=16;fast=0;resize()}else if(dprK<1&&slow<18.5&&T.mode!='c'){if(++fast>600){fast=-1800;dprK=Math.min(1,dprK*1.25);resize()}}else if(fast>0)fast=0}
 if(!M||!H||!el('title').hidden)return;
 var g=V.glT?1-(now-V.glT)/900:0;R.glitch=Math.max(0,g);
 R.flash=V.flashT?Math.max(0,1-(now-V.flashT)/500):0;R.sat=H.hp<H.max*.3?.55:1;
 if(KEYS.size&&!UI.busy()&&T.mode=='c'){var d=14/V.cam.z,cx=0,cy=0;if(KEYS.has('ArrowLeft')||KEYS.has('KeyA'))cx-=d;if(KEYS.has('ArrowRight')||KEYS.has('KeyD'))cx+=d;if(KEYS.has('ArrowUp')||KEYS.has('KeyW'))cy-=d;if(KEYS.has('ArrowDown')||KEYS.has('KeyS'))cy+=d;if(cx||cy){V.cam.free=1;V.cam.tx+=cx;V.cam.ty+=cy}}
 if(T.mode=='x'&&T.stepCd>0&&(T.cdT==null||T.clk>T.cdT+6)){T.stepCd--;T.cdT=T.clk;UI.hud()}
 if(!FAST){FREE.frame(ms/1000);FREE.button(now)}
 if(!window.NODRAW){hover();draw(now)}if(!M.base&&!T.busy&&!T.over)watch()}
// сюжетные встречи по расстоянию
function watch(){if(T.mode=='c'||UI.busy())return;for(var i=0;i<M.units.length;i++){var u=M.units[i];if(u.meetF&&!u.dead&&u.seen&&dist(u,H)<=u.meetR){var f=u.meetF;u.meetF=null;u.mark=0;FREE.stop();f(u);return}}(M.spots||[]).forEach(function(s,i){if(M.vis[s.y*M.w+s.x]&&dist(s,H)<=2){M.spots.splice(i,1);FREE.stop();s.f(null)}})}
// ---------- мышь
var MS={x:-1,y:-1,in:0},KEYS=new Set(),drag=null;
function can(p){if(p.gone||p.done||p.hide)return false;return M.base?!!p.act:!!(p.goal||p.loot||p.srch||p.relay||p.exit&&!p.warp)}
function lbl(p){if(p.lb)return X(p.lb);if(p.exit)return 'Выход';if(p.goal)return M.c0.id=='t0'?'Оставить посылку':'Взять: '+IT[p.goal].n;if(p.relay)return p.on?'Уйти через ретранслятор':'Ретранслятор: включить';if(p.loot)return p.safe?'Сейф: вскрыть':'Тайник';if(p.srch)return 'Обыскать';return ''}
// ---------- что под указателем: сначала точно по картинке (кто ближе к зрителю), потом с запасом
function propIn(p,sx,sy,m){var A=ATL.props[p.n];if(!A)return false;var s=cell2scr(p.cx,p.cy,p.z||0),z=V.cam.z*.75/(window.ATK&&ATK.props||1),u=(sx-s[0])/z,v=(sy-s[1])/z-A[5];u=(p.fl?-u:u)-A[4];m=(m||0)/z;if(u<-m||v<-m||u>A[2]+m||v>A[3]+m)return false;if(m)return true;
 var pm=PM[A[9]||'props'];if(!pm||p.n=='doorexit')return u>A[2]*.06&&u<A[2]*.94&&v>A[3]*.02;return pm.a[Math.min(pm.h-1,(A[1]+v)/4|0)*pm.w+Math.min(pm.w-1,(A[0]+u)/4|0)]>50}
function quadIn(q,x,y){for(var i=0,s=0;i<4;i++){var a=q[i],b=q[(i+1)%4],k=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(!k)continue;if(s&&k>0!=s>0)return false;s=k}return !!s}
function touchable(p){return can(p)||!!(p.warp&&!p.gone&&!p.hide)}
// at.p — предмет, at.d — дверь: к ней просто идут, она открывается сама
function pickAt(sx,sy,exact){var m=MOB?15:5,c=scr2cell(sx,sy),k,r,h,L=[],here=function(d){return d.x==H.x&&d.y==H.y};
 M.props.forEach(function(p){if(p.sv>.3&&touchable(p)&&!(p.warp&&here(p))&&propIn(p,sx,sy,m))L.push({k:p.cx+p.cy-(p.flat?.4:0),p:p})});
 M.doors.forEach(function(d){if(M.sv[d.y*M.w+d.x]>.3&&!here(d)&&Math.abs(d.x-c.fx)+Math.abs(d.y-c.fy)<8)L.push({k:d.x+d.y,d:d,q:doorQuad(d)})});if(!L.length)return null;L.sort(function(a,b){return b.k-a.k});
 function out(e){return e.p&&e.p.warp?{d:e.p}:{p:e.p,d:e.d}}
 function hit(x,y,fz){var w=scr2cell(x,y);for(var i=0;i<L.length;i++){var e=L[i];if(e.p?propIn(e.p,x,y):!(fz&&(e.d.t>.5||flr&&c.x+c.y>e.k))&&quadIn(e.q,w.wx,w.wy))return out(e)}return null}
 var i0=c.y*M.w+c.x,flr=M.in(c.x,c.y)&&M.seen[i0]&&M.f[i0]&&!M.wl[i0]&&!M.b[i0];
 if(h=hit(sx,sy))return h;if(exact)return null;
 for(r=1;r<3;r++)for(k=0;k<8;k++)if(h=hit(sx+Math.cos(k*.785)*m*r/2,sy+Math.sin(k*.785)*m*r/2,1))return h;
 // проём открытой двери, за которым стена или темнота
 if(!flr)for(k=0;k<L.length;k++)if(L[k].d&&quadIn(doorQuad(L[k].d,1),c.wx,c.wy))return out(L[k]);return null}
function pickProp(sx,sy){var a=pickAt(sx,sy);return a&&a.p||null}
function dirtyHover(){hvK=''}
// вне боя герой идёт по первому нажатию, без переспросов
function askWay(){return false}
// отклик в точке нажатия
function tapFx(x,y){if(!M||UI.busy())return;var c=scr2cell(x,y);V.tap={x:c.wx,y:c.wy,s:performance.now()}}

function hover(){var live=MS.in&&!UI.busy()&&!T.busy&&!drag&&(T.mode!='c'||HT)&&!T.over;if(!live){V.hover=null;V.hovU=null;V.hov=null;V.hovD=null;V.path=null;V.hit=null;V.aoe=null;V.cone=null;hvK='';return}
 var c=scr2cell(MS.x,MS.y),u=pickUnit(MS.x,MS.y);V.hovM=u&&u!==H&&mine(u)&&!V.aim?u:null;if(u===H||u&&u.ally)u=null;var at=u&&(u.team||u.npc)?null:pickAt(MS.x,MS.y),p=at&&at.p||null,dr=!V.aim&&at&&at.d||null;if(V.hovM&&T.mode!='c'&&!V.hovM.down&&(dr&&!dr.open||p&&p.exit))V.hovM=null;/* напарник у закрытой двери её не заслоняет */if(dr)c={x:dr.x,y:dr.y};var key=[c.x,c.y,dr?1:0,u&&u.id,V.hovM&&V.hovM.id,H.id,p&&M.props.indexOf(p),H.x,H.y,H.ap|0,H.crouch,T.mode,SH.eq.cur,u&&u.hp,V.aim&&(V.aim.id||(V.aim.ow?'o':'s')),H.fm].join();if(key==hvK)return;hvK=key;
 V.hover={x:c.x,y:c.y};if(V.pend&&performance.now()-V.pend.t>9000)V.pend=null;V.hovU=u;V.hov=p;V.hovD=dr;V.path=null;V.hit=null;V.aoe=null;V.cone=null;var cost=0,cur='default';
 if(p)p.lb0=lbl(p);
 if(V.hovM)cur='pointer';else if(V.aim){cur='crosshair';if(V.aim.ow)V.aoe={x:c.x,y:c.y,r:-1,ok:c.x!=H.x||c.y!=H.y};else if(V.aim.step)V.aoe={x:c.x,y:c.y,r:0,ok:Math.max(Math.abs(c.x-H.x),Math.abs(c.y-H.y))<=5&&M.in(c.x,c.y)&&pass(H,c.x,c.y)};else{var t=IT[V.aim.id];V.aoe=t.use=='patch'?{x:c.x,y:c.y,r:0,ok:Math.max(Math.abs(c.x-H.x),Math.abs(c.y-H.y))==1}:{x:c.x,y:c.y,r:2+(SH.perks.t3?1:0),ok:dist(H,c)<=(M.rule=='light'?11:8)&&M.in(c.x,c.y)&&line(H.x,H.y,c.x,c.y),sc:scat(dist(H,c)),arc:1}}}
 else if(u&&u.team&&!u.npc){cur='crosshair';var w=wdef(H),fo=fireO(),h=hitCh(H,u,fo),bm;cost=apCost(H,fo);if(reach(H,u)){if(fo.burst){V.cone={C:burstCells(H,u),L:burstHits(H,u)};bm=V.cone.L.filter(function(q){return !q.u.team})}V.hit={p:h.p,d:volley(H,u,fo),bad:bm&&bm.length?1:0,no:'не достать',t:(T.mode=='c'?cost+' ОД':'удар')+(!w.melee&&coverOf(H,u)?coverOf(H,u)>1?' · за стеной':' · в укрытии':'')+(bm&&bm.length?' · заденет '+bm.map(function(q){return un(q.u).split(' ')[0]+' −'+q.d}).join(', '):'')}}else{V.hit={p:h.p,d:w.melee?volley(H,u):0,no:'—',t:w.melee?'подойти и ударить':'нет линии огня'};if(!w.melee)V.hit.p=0}}
 else if(p||u){cur='pointer';if(V.pend&&V.pend.k===(p||u))V.path=V.pend.P}
 else if(M.in(c.x,c.y)&&M.seen[c.y*M.w+c.x]){var F=flood(H,T.mode=='c'?H.ap+(H.free||0)+6:600),P=pathTo(F,c.x,c.y);V.blk=null;if(!P&&T.mode!='c'){var pb=pathBlk(flood(H,600,0,1),c.x,c.y);if(pb&&pb.u){P=pb.p;V.blk=pb.u}}if(P&&P.length&&!unitAt(c.x,c.y)){P.forEach(function(q){q[2]=Math.max(0,F.d[q[1]*M.w+q[0]]-(T.mode=='c'?H.free||0:0))});V.path=P;cost=P[P.length-1][2];cur='pointer'}}
 el('gl').style.cursor=cur;var pv=T.mode=='c'?Math.min(Math.floor(H.ap),Math.ceil(cost)):0;if(pv!=T.pv){T.pv=pv;UI.hud()}}
el('gl').addEventListener('mousemove',function(e){MS.x=e.clientX;MS.y=e.clientY;MS.in=1;if(drag){var z=V.cam.z;V.cam.free=1;V.cam.tx=drag.cx-(e.clientX-drag.x)/z;V.cam.ty=drag.cy-(e.clientY-drag.y)/z}});
el('gl').addEventListener('mouseleave',function(){MS.in=0});
el('gl').addEventListener('mousedown',function(e){SND.un();MS.x=e.clientX;MS.y=e.clientY;MS.in=1;if(e.button==1){drag={x:e.clientX,y:e.clientY,cx:V.cam.x,cy:V.cam.y};e.preventDefault();return}if(!M||UI.busy())return;if(e.button==2)rclick();else if(e.button==0){tapFx(e.clientX,e.clientY);FREE.press(click())}});
addEventListener('mouseup',function(e){if(e.button==1)drag=null});addEventListener('contextmenu',function(e){e.preventDefault()});
el('gl').addEventListener('wheel',function(e){V.cam.z=Math.max(.55,Math.min(1.9,V.cam.z*(e.deltaY>0?.9:1.11)));dirtyHover()},{passive:true});
// кого толкнём: под курсором, иначе ближайший вплотную
function shoveAim(){if(canShove(V.hovU))return V.hovU;return foes().filter(function(u){return canShove(u)&&(u.seen||u.al)}).sort(function(a,b){return(b.plan?1:0)-(a.plan?1:0)||(shoveTo(b).k!='go')-(shoveTo(a).k!='go')})[0]||null}
function rclick(){if(V.aim){V.aim=null;V.aoe=null;dirtyHover();return}hvK='';hover();var u=V.hovU;if(u&&u.team&&!u.npc&&heroCan())UI.open('parts',u)}
function click(){el('ban').className='';if(T.busy){if(T.mode!='c'&&H.mv)T.stop=1;return}if(T.mode=='c'&&!HT)return;if(!MOB&&!V.aim&&UI.gTap&&UI.gTap(MS.x,MS.y))return 1;hvK='';hover();var c=V.hover;if(!c)return;
 if(V.aim){var a=V.aim;if(a.ow){if(c.x!=H.x||c.y!=H.y)overwatch([c.x-H.x,c.y-H.y])}else if(a.step)impStep(c.x,c.y);else throwAt(c.x,c.y);dirtyHover();return}
 if(V.hovM)return void hitMate(V.hovM);var u=V.hovU,p=V.hov,dr=V.hovD;V.cam.free=0;if(u&&u.npc)return askWay(wayTo(u),u)?0:goTalk(u);if(u&&u.team)return heroAttack(u,fireO());if(p)return askWay(wayTo(p),p)?0:use(p);if(V.path){var P=V.path;if(askWay(P,dr?[dr.x,dr.y]:[c.x,c.y]))return;if(T.mode=='c'){var fr=H.free||0;P=P.filter(function(q){return q[2]<=H.ap+1e-6});while(P.length&&M.b[P[P.length-1][1]*M.w+P[P.length-1][0]])P.pop();if(!P.length){UI.toast('Не хватает ОД','bad');SND.play('no');return}}if(dr){var g=V.tg={o:dr,s:performance.now()};go(P).then(function(){g.e=performance.now()})}else go(P)}else if(dr){UI.toast(T.mode=='c'?'Далеко: не хватает ОД':V.blk?'Проход занят: '+un(V.blk):'Туда не пройти','bad');SND.play('no')}}
function hitMate(u){if(u.down)aidUp(u);else select(u)}
async function go(P,o){T.stop=0;var z=P&&P[P.length-1],m=V.dst=z?{x:z[0],y:z[1],s:performance.now()}:null,r=await moveHero(P,o);if(m)m.e=performance.now();T.busy||refreshRange();if(T.mode=='c')maybeEnd();dirtyHover();return r}
function near(p){var w=p.w||1,d=p.d||1;return H.x>=p.x-1&&H.x<=p.x+w&&H.y>=p.y-1&&H.y<=p.y+d}
async function approach(p){var g=V.tg={o:p,s:performance.now()};try{return await approach0(p)}finally{g.e=performance.now()}}
// дорога к вещи или человеку: пустая, если уже рядом; null — не пройти
function wayTo(p){if(near(p))return[];var F=flood(H,600),b=null,m=1e9,w=p.w||1,d=p.d||1;for(var y=p.y-1;y<=p.y+d;y++)for(var x=p.x-1;x<=p.x+w;x++){if(!M.in(x,y)||M.b[y*M.w+x]||unitAt(x,y))continue;var q=F.d[y*M.w+x]+((x<p.x||x>=p.x+w)&&(y<p.y||y>=p.y+d)?.4:0);if(q<m){m=q;b=[x,y]}}return b&&m<1e8?pathTo(F,b[0],b[1]):null}
async function approach0(p){if(near(p))return true;var F=flood(H,T.mode=='c'?H.ap+(H.free||0):600),b=null,m=1e9,w=p.w||1,d=p.d||1;for(var y=p.y-1;y<=p.y+d;y++)for(var x=p.x-1;x<=p.x+w;x++){if(!M.in(x,y)||M.b[y*M.w+x]||unitAt(x,y))continue;var c=(x<p.x||x>=p.x+w)&&(y<p.y||y>=p.y+d);var q=F.d[y*M.w+x]+(c?.4:0);if(q<m){m=q;b=[x,y]}}if((!b||m>=1e8)&&T.mode!='c'){var F2=flood(H,600,0,1),bk=null,m2=1e9;for(var y=p.y-1;y<=p.y+d;y++)for(var x=p.x-1;x<=p.x+w;x++)if(M.in(x,y)&&!M.b[y*M.w+x]&&F2.d[y*M.w+x]<m2){m2=F2.d[y*M.w+x];bk=[x,y]}var B=bk&&m2<1e8&&pathBlk(F2,bk[0],bk[1]);if(B){UI.toast('Проход занят: '+(B.u?un(B.u):'кто-то'),'bad');SND.play('no');if(B.p.length)await go(B.p);return near(p)&&!T.over}}
 if(!b||m>=1e8){UI.toast(T.mode=='c'?'Далеко: не хватает ОД':'Туда не пройти','bad');SND.play('no');return false}await go(pathTo(F,b[0],b[1]));return near(p)&&!T.over}
async function goTalk(u){if(u.evu){var ef=u.meetF;if(!ef||T.mode=='c')return;if(await approach(u)&&u.meetF){u.meetF=null;u.mark=0;await ef(u)}return}if(await approach(u)){face(H,u);if(u.k!='rita0')face(u,H);u.talkT=1;await talk(u.k);u.talkT=0;marks();UI.hud()}}
// ---------- взаимодействие
async function use(p){if(!await approach(p)||T.over||!can(p))return;H.dir=dirOf(Math.sign(Math.round(p.cx-H.x))||0,Math.sign(Math.round(p.cy-H.y))||(p.cx==H.x?1:0))||H.dir;
 if(M.base)return useBase(p);
 if(p.exit)return leave(0);if(p.relay)return p.on?leave(1):relayOn(p);
 var c=T.mode=='c',n=p.goal?3:p.safe?4:2;await act(c?Math.min(4,n):0,async function(){play(H,'use');SND.play(p.safe?'drawer':p.goal?'cloth':'drawer',.7);await wait(p.safe?460:240);if(!c)tick(n);if(T.over)return;
  if(p.goal){p.done=1;p.hl=0;SND.play('goal');if(M.c0.id=='t0'){takeItem('l_parcel');G.inv=G.inv.filter(function(i){return i.id!='l_parcel'})}else{addItem(newItem(p.goal));if(p.n=='chest')p.n='chest_open';flt(H,'+ '+IT[p.goal].n,'#f0c060',1);L('Найдено: '+IT[p.goal].n+'.','good');if(M.relays&&M.relays.length&&M.c0&&!M.c0.story)L('Назад можно и через ретранслятор: включённый тоже выпускает.','dim')}return}
  if(p.safe&&!SH.perks.t1)noise(p.x,p.y,7,'сейф');
  if(!p.items)p.items=p.loot?lootFor(p):searchFor();var left=[],got=[],gi=[];p.items.forEach(function(i){if(window.GEAR){if(GEAR.auto(i)){got.push(IT[i.id].n);gi.push([i,1]);return}}if(typeof i=='number'){G.money+=i;got.push(i+' ₽');SND.play('coin',.5);return}if(IT[i.id].k=='w'){var k=SH.eq.w.indexOf(null);if(k>=0){SH.eq.w[k]=i;got.push(IT[i.id].n);gi.push([i,1]);needHero().then(heroSprite);return}}if(addItem(i)){got.push(IT[i.id].n+(i.q>1?' ×'+i.q:''));gi.push([i,0])}else left.push(i)});p.items=left;
  if(got.length){if(UI.picks)UI.picks(gi,got);L('Найдено: '+X(got.join(', '))+'.','good');SND.play('pick')}if(left.length){UI.toast('Рюкзак полон (I)','bad');return}if(!got.length)L('Пусто.','dim');p.done=1;p.hl=0;if(p.n=='chest')p.n='chest_open'});
 UI.hud();dirtyHover();if(p.goal&&p.done&&!T.over&&!p.told){p.told=1;T.busy++;try{var f=STORY.goal[M.c0.id];if(f)await f();else L('Заказ у вас. Возвращайтесь к двери.','good')}finally{T.busy--}detect();if(T.want&&T.mode!='c')startCombat();refreshRange();UI.hud()}else if(T.want&&T.mode!='c'&&!T.over)startCombat()}
function ammoFor(){var a=[];SH.eq.w.concat(SH.inv).forEach(function(i){if(i&&IT[i.id].ammo)a.push(IT[i.id].ammo)});return a.length?pick(Math.random,a):'ammo_p'}
var AQ={ammo_p:[6,14],ammo_s:[3,6],ammo_r:[3,6],battery:[2,4]};
function lootFor(p){if(M.c0.id=='t0')return[newItem('pistol'),newItem('ammo_p',18),newItem('medkit',1)];var r=[newItem(pick(Math.random,LOOT))],a=ammoFor(),t=p.loot+(p.safe?1:0)+(M.c0.lvl>2?1:0);r.push(newItem(a,ri(AQ[a][0],AQ[a][1])));if(chance(55))r.push(newItem('parts',ri(2,5)));if(chance(30+t*12))r.push(newItem(pick(Math.random,['medkit','stim','flash','frag','coil','patch','fixage'])));if(t>1&&chance(55))r.push(newItem(pick(Math.random,LOOT)));if(t>2&&chance(22))r.push(newItem(pick(Math.random,['blade','smg','shotgun','rifle','taser','baton','eraser']),1,{dur:ri(55,95)}));if(p.safe)r.push(ri(20,55));if(M.rule=='hunger'){r.push(newItem(pick(Math.random,LOOT)));if(chance(40))r.push(newItem(pick(Math.random,['medkit','fixage','parts']),1))}return r}
function searchFor(){if(chance(22-gx('luck')*.6))return[];var r=[],a=ammoFor();if(chance(50))r.push(newItem('parts',ri(1,4)));else if(chance(55))r.push(newItem(a,ri(2,Math.ceil(AQ[a][1]/2))));else if(chance(35))r.push(newItem(pick(Math.random,['medkit','stim','patch'])));else r.push(ri(5,22));return r}
function relayOn(p){return act(T.mode=='c'?4:0,async function(){play(H,'use');await wait(500);if(T.mode!='c')tick(3);if(T.over)return;p.on=1;p.n='relay_on';p.hl=0;M.lights.push({x:p.cx,y:p.cy,c:LAMP.relay_on[0],r:LAMP.relay_on[1],z:1.3,p:p,fk:1});M.sl=null;SND.play('relay');V.fx.push({k:'ring',x:p.x,y:p.y,z:.6,s:performance.now(),d:1100,r:700,c:[1.2,.7,.2]});
  for(var y=0;y<M.h;y++)for(var x=0;x<M.w;x++)if(Math.hypot(x-p.x,y-p.y)<13&&M.f[y*M.w+x])M.seen[y*M.w+x]=1;
  var add=12+(SH.perks.t5?18:0)+(F('file')=='asya'?12:0);H.hp=Math.min(H.max,H.hp+add);H.bleed=0;flt(H,'+'+add,'#a8e0a0',1);if(SH.perks.t5)M.props.forEach(function(q){if((q.loot||q.goal)&&!q.done)M.seen[q.y*M.w+q.x]=1});
  if(M.rule=='lie'&&!M.truth){M.truth=1;V.glT=performance.now();M.units.forEach(function(u){if(u.fake&&!u.dead){u.dead=1;u.gone=1;if(u.seen)fxPaper(u.x,u.y,14)}});if(M.warps)M.props=M.props.filter(function(q){return !q.warp});M.warps=null;L('Ретранслятор показал правду: ложные враги и двери рассыпались.','good')}
  gainXp(15);noise(p.x,p.y,6,'ретранслятор');relight(1);UI.tut('relay')}).then(function(){UI.hud();dirtyHover();if(T.want&&T.mode!='c'&&!T.over)startCombat()})}
// ---------- вылазка
function boardList(){var s=G.step,L=[];if(s=='t0')return[CON.t0];if(/^c\d$/.test(s)&&G.flags[s+'talk'])L.push(CON[s]);if(s=='fin'&&G.flags.finTalk)L.push(CON.fin);if(/^d\d$/.test(s)&&G.flags[s+'talk'])L.push(CON[s]);if(s=='dfin'&&G.flags.dfTalk)L.push(CON.dfin);if(G.runs>0||s!='c1'){if(!G.offers)mkOffers();L=L.concat(G.offers.map(mkCon))}return L}
function mkOffers(){var th=Object.keys(RNDN).sort(function(){return Math.random()-.5}),ru=['noise','dark','light','lie','none','wind','hunger','rise'].sort(function(){return Math.random()-.5}),b=Math.min(5,Math.max({t0:0,c1:0,c1b:0,c2:1,c2b:1,c3:2,c3b:2,c4:3,c4b:3}[G.step]||(/^(fin|end|d)/.test(G.step)?4:0),(G.stats.ok||0)/3|0));G.offers=[0,1].map(function(i){return{t:th[i],r:ru[i],n:ri(0,2),l:i?Math.max(1,Math.min(5,b+1)):Math.max(1,b-1),k:pick(Math.random,['goal','pick','relay']),g:pick(Math.random,LOOT),s:ri(1,1e8),av:G.lastk}})}
function mkCon(o){var e=['nabrosok','skrepka','nabrosok','klyaksa','nabrosok','skrepka','klyaksa'].slice(0,o.l<3?2:3);if(o.l>1)e.push(o.t=='archive'||o.t=='hospital'?'korrektor':'marauder');if(o.l>4)e.push(o.t=='factory'?'lastik':'collector');
 var c={id:'r',o:o,n:RNDN[o.t][o.n],theme:o.t,rule:o.r,lvl:o.l,time:(o.t=='flat'?210:o.l>2?300:230)+(o.r=='lie'?20:0),bg:THEMEBG[o.t],pay:80+o.l*45,en:e,relays:2,loot:7,fakes:o.r=='lie'?4:0,seed:o.s,av:o.av};
 // первый уровень мягче: новичок приходит без умений (docs/BALANCE.md, «Первый бой»)
 if(o.l==1){c.en=e=e.slice(0,2);c.weak=.75;if(o.t=='hospital'||o.t=='archive')c.time+=40}
 if(o.k=='goal'){c.goal=o.g;c.txt='Скупщик ждёт вещь: '+IT[o.g].n.toLowerCase()+'.'}else if(o.k=='pick'||o.k=='kills'){c.pick=o.l==1?4:o.l<4?5:6;c.txt='Собрать '+c.pick+' негативов: Лука Ильич клеит из них карту города.'}else{c.needRelay=2;c.txt='Поставить на связь два ретранслятора.'}return c}
function reset(){Object.assign(T,{mode:'x',busy:0,time:1,max:1,clk:0,round:0,phase:'',stop:0,free:0,killAp:0,second:0,over:0,want:0,er:0,kills:0,carry:0,saved:0,inter:0,stepCd:0,faint:0,cdT:null,bd:0,pv:0,dlg:0,'w0.5':0,'w0.25':0,'w0.1':0});HT=null;UI.order&&UI.order();['toasts','picks'].forEach(function(i){var e=el(i);if(e)e.innerHTML=''});el('ban').className='';el('ban').textContent='';el('tut').hidden=true;UI.tipOff&&UI.tipOff();V.fx=[];V.parts=[];V.fl=[];V.bub=[];V.aim=null;V.aoe=null;V.range=null;V.path=null;V.hov=V.hovU=V.hovD=V.hover=V.tg=V.dst=V.tap=null;V.glT=0;V.flashT=0;V.trauma=0;V.cam.free=0;V.cam.lock=0;document.body.classList.remove('fight','off')}
async function startRun(c){if(T.starting)return;T.starting=1;try{return await startRun0(c)}catch(e){(window.ERR=window.ERR||[]).push('startRun '+(e&&e.stack||e));UI.cardOff();T.busy=0;if(c.id=='t0')toTitle();else await toBase(1);UI.toast('Слой не открылся. Попробуйте ещё раз','bad');await UI.fade(0)}finally{T.starting=0}}
async function startRun0(c){SND.play('door47');V.glT=performance.now();await Promise.all([UI.fade(1,1),FAST?0:UI.pics(['img/'+c.bg+'.webp'],2500)]);UI.card(c);await UI.fade(0,1);var t0=performance.now(),Q;
 var seed=c.seed||(Math.random()*1e9|0);Q=genMap(c,seed);if(Q.names)G.lastk=Q.names.filter(function(k,i,a){return a.indexOf(k)==i}).slice(0,7);
 var ks=Q.units.map(function(u){return EN[u.k].at}),wants=['props'].concat(heroAtl(),ks);wants=wants.concat(SQ.wants(c));if(c.id=='c3'||c.id=='c4')wants.push('collector');if(c.id=='c4')wants.push('marta');if(c.id=='fin')wants.push(G.sex=='f'?'first_f':'first');if(c.wants)wants=wants.concat(c.wants);var nt=NET.on(),v0=G.sex=='f'?'v_':'w_';wants=wants.concat(NET.place(c,Q));if(c.id=='t0'&&!nt)wants.push('nabrosok');if(Q.props.some(function(p){return (ATL.props[p.n]||[])[9]=='props2'}))wants.push('props2');var evL=evFor(c);evL.forEach(function(k){if(EVENTS[k].at)wants.push(EVENTS[k].at)});
 await atlases(wants,c.id=='t0'?['nabrosok']:1);if(nt){NET.clear();if(c.id=='t0')NET.later(['nabrosok',v0+'pistol']);NET.fight(c.id=='t0'?[heroLook(),'nabrosok']:wants);NET.rest()}reset();M=Q;initMapArrays();var P=M.units;M.units=[];H=mkHero(M.start.x,M.start.y);H.hp=Math.max(12,Math.min(H.max,G.hp));M.units.push(H);heroSprite();
 P.forEach(function(p){var u=mkUnit(p.k,p.x,p.y);u.al=0;u.guard=p.guard;['pat','sleep','dir','boss','tag','hold','ver'].forEach(function(q){if(p[q]!=null)u[q]=p[q]});if(u.sleep)u.crouch=1;if(c.weak)u.hp=u.max=Math.round(u.max*c.weak);if(p.fake){u.fake=1;u.hp=u.max=1}else if(c.id=='r'&&chance(6+c.lvl*8)||(c.id=='c3'||c.id=='c4'||c.id=='fin')&&!u.guard&&chance(12))affix(u,pick(Math.random,Object.keys(AFF)));M.units.push(u)});
 T.max=T.time=1;T.clk=0;
 M.warps=null;M.props.forEach(function(p){if(p.warp){M.warps=M.warps||{};M.warps[p.y*M.w+p.x]=p.warp}});
 SQ.party(c).forEach(function(k){var fr=beside();if(fr)SQ.join(k,fr[0],fr[1])});var r,fr;
 if(c.id=='c2'&&M.ritaAt&&!F('rita')){r=mkUnit('rita',M.ritaAt[0],M.ritaAt[1]);r.team=0;r.npc=1;r.meetR=6;r.meetF=ritaJoin;M.units.push(r)}
 if(c.id=='fin'){var q=M.free(M.goalRoom,3)||M.goalRoom.p,bo=mkUnit('first',q[0],q[1]);bo.npc=1;bo.al=0;bo.meetR=9;bo.meetF=function(u){u.npc=0;if(!F('bossMet'))return bossScene(u);say('first','Опять ты. Ну входи.').then(function(){alert(u);u.al=1;startCombat()})};M.units.push(bo)}T.bossDown=bossDown;
 T.coll=0;M.units.forEach(function(u){u.hx=u.x;u.hy=u.y;u.hd=u.dir;u.hs=u.sleep});
 if(c.id=='t0'){G.inv=[newItem('l_parcel')]}
 evPlace(evL);
 if(M.lv&&M.lv.start)M.lv.start(M);if(window.placeFinds)placeFinds();T.inv0=G.inv.length;H.dir=4;M.fresh=1;relight(1);camTo(H,1);V.last=performance.now();G.log0=0;
 var need=FAST?0:1700-(performance.now()-t0);if(need>0)await wait(need);await UI.fade(1,1);UI.cardOff();SND.music(/fin$/.test(c.id)?'final':'layer');SND.scene();el('log').innerHTML='';UI.hud();await UI.fade(0,1);T.starting=0;
 L(c.n+'. '+RULE[c.rule].n+'.','dim');
 T.busy++;try{var f=STORY.start[c.id];if(f&&!F('st_'+c.id)){F('st_'+c.id,1);await f()}else if(c.id=='r')UI.tut({noise:'noise',light:'jump',lie:'lie',wind:'wind',hunger:'hunger',rise:'rise'}[c.rule]||'move')}finally{T.busy--}UI.hud();window.INRUN=1}
// напарница встаёт сбоку на экране, а не за спиной
function beside(){var L=[[1,-1],[-1,1],[1,0],[0,1],[2,-1],[-1,2]];for(var i=0;i<L.length;i++){var x=H.x+L[i][0],y=H.y+L[i][1];if(M.in(x,y)&&pass(H,x,y)&&!unitAt(x,y)&&!doorAt(x,y)&&M.D[M.i(x,y)]>=0&&M.D[M.i(x,y)]<6)return[x,y]}return freeNear(H.x,H.y,2)}
function okRun(){var c=M.c0;if(c.id=='fin'||c.id=='dfin')return false;if(c.goal&&!(M.goal&&M.goal.done))return false;if(c.needRelay&&M.relays.filter(function(p){return p.on}).length<c.needRelay)return false;if(c.kills&&(T.kills||0)<c.kills)return false;if(c.pick&&(T.picked||0)<c.pick)return false;return true}
async function leave(rel){if(!heroCan())return;if(T.mode=='c'&&foes().some(function(u){return u.al&&adj(u,H)})){UI.toast('Враг вплотную: дверь не открыть','bad');return}
 var ok=okRun(),id=M.c0.id;if(!ok){if(id=='t0'){UI.toast('Сначала оставьте посылку','bad');return}T.busy++;await say(null,'Заказ не выполнен. Если уйти сейчас, найденное останется у вас, заказ подождёт.');var a=await ask(['Остаться','Уйти без заказа']);T.busy--;if(a==0){refreshRange();return}}
 if(ok&&id=='c2'&&!F('rita')){var ru=M.units.filter(function(u){return u.k=='rita'})[0];if(!ru){ru=mkUnit('rita',H.x,H.y);ru.team=0;M.units.push(ru)}var rp=freeNear(H.x,H.y,2);if(rp){ru.x=ru.fx=rp[0];ru.y=ru.fy=rp[1]}ru.meetF=null;ru.seen=1;face(ru,H);face(H,ru);await ritaJoin(ru)}
 T.over=1;T.busy++;SND.play('door');V.glT=performance.now();if(HT){var r=HT;HT=null;r()}var rs=[];SQ.home(rs);G.hp=Math.max(1,Math.round(H.hp));var c=M.c0,rows=[],n0=G.stats.runs;
 if(!ok&&M.c0.goal)G.inv=G.inv.filter(function(i){return i.id!=M.c0.goal||IT[i.id].k!='q'});
 if(c.story){if(ok&&id!='t0'){G.done[id]=1;G.step=id+'b'}rows.push(['Заказ',ok?'выполнен':'не выполнен'])}
 else if(ok){if(c.goal)takeItem(c.goal);G.money+=c.pay;rows.push(['Заказ выполнен','+'+c.pay+' ₽'])}else rows.push(['Заказ','не выполнен']);
 if(ok&&M.opts)M.opts.forEach(function(q){if(q.done()){G.money+=q.rw||0;rows.push([X(q.t[0].toUpperCase()+q.t.slice(1)),'+'+q.rw+' ₽'])}});rows.push(['Стёрто врагов',T.kills||0]);if(T.kills===0)rows[rows.length-1]=['Никого не тронули','тихая вылазка'];
 if(ok){G.stats.ok=(G.stats.ok||0)+1;var xp=c.story?40:20+c.lvl*8;gainXp(xp);rows.push(['Опыт','+'+xp])}rows=rows.concat(rs);
 if(id!='t0')week(rows);G.hp=Math.min(hpMax(),Math.max(G.hp,1)+Math.round(hpMax()*.25));
 if(id!='t0')save('',1);await UI.fade(1,1);if(id=='t0'){return first()}UI.fade(0,1);await UI.result(true,ok?'Вылазка удалась':'Вы вернулись',rows);toBase()}
async function first(){M=null;document.body.classList.add('off');G.hp=hpMax();G.stats.runs++;G.step='c1';G.flags.homeTalk=1;save();await home1()}
// первый разговор дома; если его прервали, «Продолжить» начинает его заново
async function home1(){await toBase(1);await homeFirst();marks();UI.hud()}
// день прошёл: новые двери на доске; ничего не тает и не дорожает
function week(rows){G.stats.runs++;G.day++;G.runs++;G.offers=null}
// соседи не дадут пропасть: минимум патронов, аптечка и целый нож
function aid(rows){var g=[],a=0;G.eq.w.forEach(function(i){if(!i)return;var t=IT[i.id];i.dur=100;if(t.ammo)a=t.ammo});
 if(G.money<60){var an={ammo_p:24,ammo_s:10,ammo_r:10,battery:8}[a]||0;if(a&&count(a)<an){addItem(a,an-count(a));g.push('патроны')}if(!count('medkit')){addItem('medkit',2);g.push('аптечки ×2')}G.money=60;g.push('скинулись до 60 ₽')}else{var a1={ammo_p:12,ammo_s:6,ammo_r:5,battery:4}[a]||0;if(a&&count(a)<a1){addItem(a,a1-count(a));g.push('патроны')}if(!count('medkit')){addItem('medkit',1);g.push('аптечка')}}if(g.length)rows.push(['Соседи помогли',g.join(', ')])}
// упасть не страшно: герой приходит в себя у двери, всё найденное при нём, враги расходятся по местам
async function fail(why){if(T.over)return;T.over=1;T.busy++;var MM=M;if(why=='dead')SQ.lead(SQ.h);
 if(why!='dead'){if(HT){var r0=HT;HT=null;r0()}SQ.home();G.hp=Math.max(1,Math.round(H.hp));G.stats.fails++;var rw=[['Вещи','все при вас']];week(rw);aid(rw);save('',1);await UI.fade(1,1);UI.fade(0,1);await UI.result(false,'Вы вернулись',rw);return toBase()}
 H.dead=1;H.dt=performance.now();SND.play('page');if(HT){var r=HT;HT=null;r()}await wait(1300);await UI.fade(1,1);await Promise.race([Promise.resolve(T.cp),new Promise(function(ok){setTimeout(ok,FAST?50:4000)})]);if(M!==MM)return;
 wakeUp();UI.fade(0,1);await wait(500);T.busy=0;UI.toast('Вы пришли в себя у двери. Всё найденное при вас');if(!G.tut.wake){G.tut.wake=1;L('Слой отпускает. Те, кого вы ранили, слабее, чем были.','dim')}UI.hud()}
function wakeUp(){T.faint=(T.faint||0)+1;G.stats.fails++;T.over=0;T.mode='x';T.want=0;T.phase='';T.act=null;T.inter=0;T.carry=0;V.range=null;V.path=null;V.aim=null;UI.combat&&UI.combat(0);SND.mood&&SND.mood(0);
 var s=M.start;['bleed','supp','arms','legs','stun','crouch','ow','free','z','mv'].forEach(function(k){H[k]=0});H.dead=0;H.down=0;H.hold=0;H.dt=0;H.an='idle';H.hp=Math.round(H.max*.6);var bu=unitAt(s.x,s.y);H.x=H.fx=-9;H.y=H.fy=-9;var p=!bu&&pass(H,s.x,s.y)?[s.x,s.y]:freeNear(s.x,s.y,4)||[s.x,s.y];H.x=H.fx=p[0];H.y=H.fy=p[1];
 M.units.forEach(function(u){if(u===H||u.dead||u.npc)return;if(u.team){u.al=0;u.sus=0;u.plan=null;u.pp=null;u.inv=null;u.open=0;u.stun=0;u.lost=0;u.bleed=0;if(u.hs){u.sleep=1;u.crouch=1}
   var far=u.hx!=null&&(!unitAt(u.hx,u.hy)||unitAt(u.hx,u.hy)===u)&&pass(u,u.hx,u.hy);if(far){u.x=u.fx=u.hx;u.y=u.fy=u.hy;if(u.hd!=null)u.dir=u.hd}else if(dist(u,H)<9){var q=M.spot(M.far.length>>1,8);if(q){u.x=u.fx=q[0];u.y=u.fy=q[1]}}
   if(u.e.boss)u.hp=Math.max(u.hp,Math.round(u.max*.5));else if(u.max>1){u.max=Math.max(1,Math.round(u.max*.88));u.hp=Math.min(u.max,Math.max(u.hp,Math.round(u.max*.6)))}u.wd=Object.assign({},u.wd,{dmg:u.wd.dmg.map(function(d){return Math.max(1,Math.round(d*.92))})})}
  else if(u.ally){u.down=0;u.hold=0;u.bleed=u.supp=u.stun=u.crouch=u.ow=0;u.an='idle';u.dead=0;u.hp=Math.max(u.hp,Math.round(u.max*.6));var a=freeNear(H.x,H.y,3);if(a){u.x=u.fx=a[0];u.y=u.fy=a[1]}}});
 M.fresh=1;relight(1);camTo(H,1);if(window.FREE)FREE.stop()}
function pl(n,a,b,c){n=n%100;if(n>10&&n<20)return c;n%=10;return n==1?a:n>1&&n<5?b:c}
// ---------- дом
function marks(){var m=markOf();M.units.forEach(function(u){if(u.npc)u.mark=u.k==m?1:0})}
async function toBase(q){await UI.fade(1);var Q=genBase(),L=['props'].concat(heroAtl());Object.keys(NPCS).forEach(function(k){if(npcHere(k))L.push(NPCS[k].at)});if(L.indexOf('vera')<0)L.push('vera');NET.clear();await atlases(L.concat(NET.place()),1);NET.fight([heroLook()]);reset();M=Q;initMapArrays();H=mkHero(M.start.x,M.start.y);M.units=[H];heroSprite();H.dir=1;
 Object.keys(NPCS).forEach(function(k,i){if(!npcHere(k)&&!(k=='vera'&&G.step=='t0'))return;var n=NPCS[k];M.units.push({id:900+i,k:k,npc:1,e:{},at:n.at,job:n.job,sc:1,x:n.x,y:n.y,fx:n.x,fy:n.y,z:0,dir:n.d==null?0:n.d,hp:1,max:1,an:'idle',at0:0,ft:i*1.7,n:CH[k].n,al:1,team:0,seen:1})});
 marks();M.fresh=1;relight(1);camTo(H,1);el('log').innerHTML='';SND.music('base');SND.scene();if(!q)save();UI.title(false);UI.hud();window.INRUN=0;await UI.fade(0);}
async function useBase(p){var a=p.act;if(a=='board'){if(!boardList().length){await say('me','Дверь 47. Сначала надо понять, что вообще происходит. Старик с фотоаппаратом выглядит разговорчивым.');return}UI.open('board');return}
 if(a=='sleep'){if(G.hp>=hpMax()&&!SQ.list({}).some(function(k){return SQ.sheet(k).hp<SQ.hpMax(k)*.95})){UI.toast('Вы и так полны сил');return}if(T.busy)return;T.busy++;SND.play('bed',.7);try{await UI.fade(1);G.hp=H.hp=hpMax();H.max=hpMax();for(var sk in G.sq||{})G.sq[sk].hp=SQ.hpMax(sk);G.day++;save();await wait(500);await UI.fade(0)}finally{T.busy=Math.max(0,T.busy-1)}UI.toast('Вы выспались','good');UI.hud();return}
 UI.open(a)}
// ---------- титул
function toTitle(){if(M&&(!M.base||T.busy||T.dlg)){location.reload();return}if(M&&G&&G.step!='t0')save();T.over=1;HT=null;M=null;document.body.classList.add('off');document.body.classList.remove('fight','base','talk');UI.title(true);SND.music('title');SND.loop({})}
el('bnew').onclick=function(){SND.un();SND.play('click');UI.lock(350);el('tmain').hidden=true;el('choice').hidden=false;el('wipe').hidden=!load()};el('cback').onclick=function(){UI.lock(350);el('choice').hidden=true;el('tmain').hidden=false};
el('bset').onclick=function(){SND.un();if(!G)G=newGame();UI.opt=false;UI.open('help')};el('bopt').onclick=function(){SND.un();if(!G)G=newGame();UI.open('menu')};
var LAUNCH=0;async function once(f){if(LAUNCH)return;LAUNCH=1;try{await f()}finally{LAUNCH=0}}
el('bcont').onclick=function(){SND.un();once(async function(){SND.play('click');G=load();warm();await ready();return cont()})};
async function cont(){if(G.step=='t0')return begin();G.hp=G.hp||hpMax();await UI.fade(1);if(G.flags.homeTalk)return home1();toBase()}
document.querySelectorAll('[data-sex]').forEach(function(b){b.onclick=function(){SND.un();once(function(){SND.play('click');return newRun(b.dataset.sex)})}});
function newRun(s){G=newGame();G.sex=s;UI.warm(dollPics(s));return begin()}
// пока идёт вступление, канал отдан героине или герою: портреты следующих слоёв и новая музыка ждут (UI.hold)
async function begin(){UI.hold=1;try{await UI.fade(1);UI.title(false);if(COREK<1)SND.music('');/* медленная сеть: титульная дорожка дальше не качается */var pre=heroLook();if(NET.on())NET.need(NET.t0(heroAtl()));else core().then(function(){return atlas(pre)}).then(function(){return Promise.all(FIRSTA.map(atlas))}).then(function(){if(el('title').hidden)SND.music('layer')}).catch(function(){});var p=UI.cine(INTRO);await UI.fade(0);await p;await ready();await startRun(CON.t0)}finally{UI.hold=0}}
// ---------- клавиши и кнопки
function key(k){if(k=='Escape'){if(V.aim){V.aim=null;V.aoe=null;return}if(UI.win())UI.close();else if(M&&!UI.busy())UI.open('menu');return}
 if(UI.win()){if({KeyI:'inv',KeyK:'perks',KeyJ:'log',KeyM:'map'}[k]==UI.win())UI.close();return}if(!M||UI.busy())return;
 if(k=='KeyI'){if(!T.busy)UI.open('inv')}else if(k=='KeyK'){if(!T.busy)UI.open('perks')}else if(k=='KeyJ')UI.open('log');else if(k=='KeyM')UI.open('map');else if(M.base)return;
 else if(k=='Space'){if(T.mode=='c')askEnd();else FREE.act()}else if(k=='KeyE')FREE.act();else if(k=='KeyC')crouch().then(after);else if(k=='KeyX')prone().then(after);else if(k=='Stance')stanceNext().then(after);else if(k=='KeyR'){var r=reload();r&&r.then&&r.then(after)}else if(k=='KeyO'||k=='KeyV')owAim();else if(k=='KeyT'){var z=shoveAim();if(z)shove(z).then(after);else UI.toast('Толкать некого: подойдите вплотную','bad')}
 else if(k=='KeyF'){if(!impOn('step'))impStep(0,0);else{V.aim={step:1};UI.toast('Куда шагнуть?');dirtyHover()}}
 else if(k=='KeyB')setMode();
 else if(/^Digit[1-3]$/.test(k)){var f=squad()[k.slice(5)-1];if(f)f.down?aidUp(f):select(f)}else if(k=='KeyQ')key('W'+(1-SH.eq.cur));else if(k=='KeyG')SQ.hold();else if(/^W[01]$/.test(k)){var s=swap(+k[1]);s&&s.then&&s.then(after)}else if(/^Digit[4-7]$/.test(k)){var h=useItem(SH.quick[k.slice(5)-4]);h&&h.then&&h.then(after)}}
function after(){refreshRange();dirtyHover();UI.hud()}
addEventListener('keydown',function(e){SND.un();if(e.code=='Tab'){e.preventDefault();V.hl=1;return}if(/^(Space|Arrow)/.test(e.code))e.preventDefault();if(e.repeat){KEYS.add(e.code);return}KEYS.add(e.code);if(/^(Space|Enter)$/.test(e.code)&&UI.cineNext())return;if(/^(Space|Enter)$/.test(e.code)&&!el('res').hidden&&el('res').className!='end'){e.preventDefault();if(!e.repeat&&performance.now()-UI.resT>600)el('rok').click();return}if(UI.inDlg()){var m=e.code.match(/^(?:Digit|Numpad)([1-9])$/);if(m)UI.next(m[1]-1);else if(/^(Space|Enter)$/.test(e.code))UI.next();return}if(e.target.tagName=='INPUT')return;if(e.target.tagName=='BUTTON'&&/^(Space|Enter)$/.test(e.code)){if(!UI.win()&&el('res').hidden&&el('title').hidden)e.target.blur();else{if(e.code=='Space')e.target.click();return}}key(e.code)});
addEventListener('keyup',function(e){KEYS.delete(e.code);if(e.code=='Tab')V.hl=0});addEventListener('blur',function(){KEYS.clear();V.hl=0;drag=null});
el('dlg').addEventListener('click',function(e){SND.un();var b=e.target.closest('[data-i]');if(b)UI.next(+b.dataset.i);else UI.next()});el('cine').addEventListener('click',function(e){SND.un();if(e.target.id=='cskip')UI.cineSkip();else UI.cineNext()});el('tut').addEventListener('click',function(){el('tut').hidden=true});
el('hud').addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(b){SND.play('ui');b.blur&&b.blur();key(b.dataset.k);return}var s=e.target.closest('.slot');if(s){var n=+s.id[1];key(s.id[0]=='w'?'W'+n:'Digit'+(n+4))}});
addEventListener('beforeunload',function(){if(G&&M&&M.base&&G.step!='t0'&&!window.TALKING)save()});
addEventListener('error',function(e){(window.ERR=window.ERR||[]).push(String(e.message)+' '+(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno)});addEventListener('unhandledrejection',function(e){(window.ERR=window.ERR||[]).push('promise '+(e.reason&&e.reason.stack||e.reason))});
boot().catch(function(e){console.error('загрузка: '+e.message)});

addEventListener('error',function(e){var t=e.target;if(t&&t.tagName=='IMG'&&t.getAttribute('src'))t.style.visibility='hidden'},true);addEventListener('load',function(e){var t=e.target;if(t&&t.tagName=='IMG')t.style.visibility=''},true);
