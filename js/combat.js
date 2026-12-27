'use strict';
// Вылазка: время слоя, шум, бой, враги, напарница
var T={mode:'x',busy:0,time:0,max:1,round:0,phase:'',stop:0,free:0,jump:0,killAp:0,second:0,end:null,over:0};
// обморок посреди чужого действия обнуляет счётчик, а действие потом ещё раз его уменьшает: ниже нуля ввод запирался навсегда
(function(){var n=0;Object.defineProperty(T,'busy',{enumerable:true,get:function(){return n},set:function(v){n=Math.max(0,v)}})})();SQ.bind(T);
function X(s){return String(s==null?'':s).replace(/\{([^{}|]*)\|([^{}|]*)\}/g,function(_,a,b){return G&&G.sex=='f'?b:a})}
function L(m,c){UI.log&&UI.log(X(m),c)}
// сила слоя: 0 — «Сюжет», как раньше; считает diff.js на входе в слой
function dfOn(n){return !!M&&(M.df||0)>=(n||.4)}
function foes(){return !M?[]:M.units.filter(function(u){return u.team&&!u.dead&&!u.npc})}
function allies(){return !M?[]:M.units.filter(function(u){return u.ally&&!u.dead})}
function ownerSide(u){return u===H||u.ally||mine(u)}
function face(u,t){var dx=Math.round((t.fx!=null?t.fx:t.x)-u.x),dy=Math.round((t.fy!=null?t.fy:t.y)-u.y);if(!dx&&!dy)return;u.dir=dirOf(dx,dy)}
function un(u){return X(u.n)}
// ---------- время слоя
function tick(n){if(M.base||T.over)return;T.clk=(T.clk||0)+n;
 if(T.mode=='c')ups().forEach(function(u){if(M.er[u.y*M.w+u.x]&&!T.over)hurt(u,3,null,{raw:1,why:'floor'})});
 else squad().forEach(function(u){if(u.down){if((u.dn+=n)>7)riseUp(u,.25);return}as(u,function(){if(H.bleed>0)H.bleed=0;var rg=gx('regen'),mr=H.max*(rg?1:dfOn()?.4:.6);H.rg=(H.rg||0)+n*(1+rg);if(H.rg>=(dfOn()?4:3)){H.rg=0;if(H.hp<mr)H.hp=Math.min(mr,H.hp+1)}})});
 UI.hud&&UI.hud()}
function freeNear(x,y,r){for(var d=1;d<=r;d++)for(var a=-d;a<=d;a++)for(var b=-d;b<=d;b++){if(Math.max(Math.abs(a),Math.abs(b))!=d)continue;var X=x+a,Y=y+b;if(M.in(X,Y)&&pass(H,X,Y)&&!unitAt(X,Y)&&!M.er[Y*M.w+X]&&!doorAt(X,Y))return[X,Y]}return null}
// ---------- шум и тревога
function noise(x,y,r,why){if(M.base)return;if(M.rule=='noise')r*=1.25;if(T.mask>0)r*=.25;var p=iso(x,y);V.fx.push({k:'ring',x:x,y:y,z:0,s:performance.now(),d:600,r:r*50,c:[.35,.5,.6]});
 foes().forEach(function(u){if(u.al||u.dummy)return;var d=dist(u,{x:x,y:y});if(!line(x,y,u.x,u.y))d*=1.35;if(d>r)return;if(/выстрел|взрыв|сход|ретр/.test(why||'')&&d<=r*.62)alert(u,why);else lure(u,x,y,why=='приманка'?9:5)})}
// тишина: все, кто искал героя, теряют его; бой прекращается
function hush(k){foes().forEach(function(u){if(u.e.boss||u.e.mini&&k<2)return;u.al=0;u.sus=0;u.plan=null;u.inv=null;u.lost=0;u.hush=k*14;if(gx('lull')&&!u.dummy){u.sleep=1;u.crouch=1}if(u.seen)flt(u,'…','#9fd8c8',1)});L('Стало тихо. Вас больше не ищут.','good');SND.play('coil');fxCalm(H.x,H.y);if(T.mode=='c'){checkEnd()}}
function fxCalm(x,y){V.fx.push({k:'ring',x:x,y:y,z:.3,s:performance.now(),d:1600,r:620,c:[.35,.75,.6]})}
function alert(u,why){if(u.al||u.dead)return;u.al=1;u.inv=null;u.pp=null;M.woke=1;if(u.sleep){u.sleep=0;u.crouch=0}face(u,nearMine(u));if(u.seen){flt(u,'!','#f07860',1);SND.play('alert',.5)}
 foes().forEach(function(v){if(!v.al&&v!==u&&dist(v,u)<=(M.rule=='noise'?3:dfOn()?7:5)&&los(u,v)){v.al=1;v.inv=null;if(v.sleep){v.sleep=0;v.crouch=0}face(v,nearMine(v))}})}
function sightOf(u){var s=u.e.sight;if(M.rule=='noise')s*=M.lv?.8:.45;if(H.crouch)s*=H.crouch>1?.45:.62;if(impOn('quiet'))s*=.8;if(M.rule=='dark')s*=lum(H.x,H.y)>.6?.8:.6;if(SH.perks.p2)s*=.8;if(SH.eq.a&&IT[SH.eq.a.id].tm)s*=.85;return s*Math.max(.45,1+gx('sight')/100)}
// замечают того, кто заметнее всех; ведомые держатся в тени и видны хуже
function detect(){if(M.base)return;var Q=ups(),L0=H;foes().forEach(function(u){if(u.al)return;var b=null,m=0;Q.forEach(function(h){as(h,function(){var far=h===L0||h.hold||T.mode=='c'?1:.75,d=dist(u,h);if(d>sightOf(u)*far||!los(u,h))return;if(!u.sleep&&!inCone(u,h.x,h.y)&&d>1.2)return;var w=T.mode=='c'?(d<4?1:.5)*(h.crouch>1?.4:h.crouch?.6:1):(d<2?.6:d<4?.28:.13)*(h.crouch>1?.35:h.crouch?.55:1)*(far<1?.8:1);if(w>m){m=w;b=h}})});
  if(!b)return;if(u.hush>0){u.hush--;return}if(u.sleep)return;if(T.mode=='c')u.sus=(u.sus||0)+m;else{if(!u.sus){flt(u,'?','#ffd98a',1);SND.play('ui',.25)}u.sus=(u.sus||0)+m;u.sst0=2;if(u.sus>.45)u.dir=dirTo(u,b)}if(u.sus>=1)alert(u,'увидел')});
 foes().forEach(function(u){if(u.al||T.mode=='c'||!u.sus)return;if(u.sst0>0)u.sst0--;else u.sus=Math.max(0,u.sus-.12)});
 if(T.mode!='c'&&foes().some(function(u){return u.al&&(u.seen||dMine(u)<14)}))T.want=1}
// ---------- шансы
function coverOf(a,t){if(dist(a,t)<1.6)return 0;var dx=a.x-t.x,dy=a.y-t.y,m=Math.max(Math.abs(dx),Math.abs(dy)),c=0;if(Math.abs(dx)>=m*.45){var X=t.x+Math.sign(dx);if(M.in(X,t.y))c=Math.max(c,M.c[t.y*M.w+X])}if(Math.abs(dy)>=m*.45){var Y=t.y+Math.sign(dy);if(M.in(t.x,Y))c=Math.max(c,M.c[Y*M.w+t.x])}return c}
function band(d){return d<=3.2?0:d<=7.5?1:2}
function hitCh(a,t,o){o=o||{};var w=wdef(a),d=dist(a,t),p=w.acc,N=[];function ad(v,n){if(v){p+=v;N.push([n,Math.round(v)])}}
 if(a===H){if(!w.melee&&SH.perks.s1)ad(10,'Твёрдая рука');if(impOn('visor')&&!w.melee)ad(12,'«Визир»');ad((SH.lvl-1)*1.5,'опыт');ad(gx('acc'),'снаряжение')}
 if(!w.melee){ad((w.mod||[0,0,0])[band(d)],'дистанция');if(a!==H&&w.rng&&d>w.rng)ad(-(d-w.rng)*8,'далеко');if(d>13)ad(-(d-13)*5,'очень далеко');
  var hh=hAt(a.x,a.y)-hAt(t.x,t.y),c=t.e&&t.e.nocov?0:coverOf(a,t);if(hh>.7){ad(15,'сверху');if(c==1)c=0}else if(hh<-.7)ad(-12,'снизу вверх');if(c)ad(c==2?-40:prn(t)?-52:t.crouch?-35:-20,c==2?'полное укрытие':'низкое укрытие');else if(prn(t))ad(d>3?-25:-5,'цель лежит');else if(t.crouch)ad(-8,'цель присела');if(prn(a)){ad(16,'упор лёжа');if(hh<=.7&&coverOf(t,a)==1)ad(-45,'лёжа мешает укрытие')}else if(a.crouch)ad(8,'упор с колена');
  if(lum(t.x,t.y)<.25&&!(a===H&&impOn('visor')))ad(-18,'темно');if(o.burst)ad(-8,'очередь')}
 else if(t.crouch)ad(prn(t)?20:8,prn(t)?'цель лежит':'цель присела');
 if(o.part&&o.part!='torso')ad(PARTS[o.part].acc+(a===H&&SH.perks.s3?10:0),PARTS[o.part].n.toLowerCase());
 if(a.supp)ad(-15*Math.min(2,a.supp),'подавление');if(a.arms)ad(-15,'раненые руки');if(a.blind)ad(-30,'ослеплён');if(t.e&&t.e.dodge)ad(-t.e.dodge,'юркий');if(!t.al&&t.team)ad(25,'не ждёт');if(t.stun)ad(12,'оглушён');if(o.ow&&o.ow<2)ad(-10,'навскидку');
 if(shadow(a,t))return{p:100,n:[['из тени',100]]};return{p:Math.max(4,Math.min(100,Math.round(p))),n:N}}
// удар из тени: присевший герой бьёт того, кто его не ждёт, без промаха, хоть в голову (урон по неготовому и так выше)
function shadow(a,t){return a===H&&H.crouch&&t.team&&!t.al&&!t.npc&&dist(a,t)<=9}
function apCost(a,o){var w=wdef(a),c=o&&o.burst&&w.bap?w.bap:w.ap;if(a===H){if(o&&o.part&&o.part!='torso')c+=SH.perks.s3?0:1;if(w.melee&&SH.perks.m3&&!(H.m3u&&T.mode=='c'))c-=1;if(w.melee&&prn(a))c+=1}else if(o&&o.part&&o.part!='torso')c+=1;return Math.max(2,c)}
function reach(a,t){var w=wdef(a);return w.melee?adj(a,t)&&meleeOk(a,t):los(a,t)}
function meleeOk(a,t){if(M.hz&&Math.abs(hAt(a.x,a.y)-hAt(t.x,t.y))>.8)return false;if(a.x!=t.x&&a.y!=t.y){var A=a.y*M.w+t.x,B=t.y*M.w+a.x;return !(M.wl[A]&&M.wl[B])}return true}
function behind(a,t){var v=DIRV[t.dir],x=a.x-t.x,y=a.y-t.y;return (x*v[0]+y*v[1])/(Math.hypot(x,y)||1)/Math.hypot(v[0],v[1])<-.6}
function dmgRange(a,t,o){var w=wdef(a),m=1,arm=armOf(t);if(a===H){if(w.melee&&SH.perks.m1)m*=1.3;if(w.el&&SH.perks.t2)m*=1.4;if(SH.perks.p4&&(!t.al||behind(a,t)))m*=1.25;m*=1+gx(w.melee?'mdm':'rdm')/100;if(!t.al&&t.team)m*=1+gx('amb')/100}if(a.arms)m*=.75;if(a.team&&!a.ally&&M.c0&&M.c0.hard)m*=M.c0.hard;if(o&&o.part)m*=PARTS[o.part].mul;if(!t.al&&t.team)m*=w.sp=='knife'?2:1.4;else if(a===H&&w.sp=='knife'&&behind(a,t))m*=1.6;if(w.el&&M.rule=='dark'&&w.melee)m*=.6;if(w.pierce)arm=0;return[Math.max(1,Math.round(w.dmg[0]*m-arm)),Math.max(1,Math.round(w.dmg[1]*m-arm)),m]}
// ---------- урон
function hurt(t,n,a,o){o=o||{};if(t.dead||T.over)return;n=Math.max(0,Math.round(n));if(mine(t)&&G.god)n=0;t.hp-=n;t.hitT=performance.now();if(!o.raw||n>1)flt(t,'−'+n,o.crit?'#ffd070':(t.team?'#ffe9c0':'#ff7a60'),o.crit);
 if(mine(t)){if(n>0){if(UI.hurt)UI.hurt(n);shake(.18+n/50)}if(SH.perks.m5&&!T.second&&T.mode=='c'&&t.hp<t.max*.3){T.second=1;t.hp=Math.max(0,t.hp)+18;giveAp(4);flt(t,'+18','#a8e0a0',1);L('Второе дыхание: +18 здоровья, +4 ОД.','good')}}
 if(t.hp<=0)die(t,a);UI.hud&&UI.hud()}
function die(t,a){if(t.dead)return;
 if(mine(t)){goDown(t);return}
 if(t.ally){t.hp=1;t.down=1;t.crouch=1;t.ap=0;L(un(t)+' падает на колено. Больше не боец в этом слое, но идёт рядом.','bad');bubble(t,'Я… ещё иду. Не смотри так.');return}
 if(t.e&&t.e.boss&&T.bossDown){t.hp=1;T.bossDown(t);return}
 t.dead=1;t.dt=performance.now();t.an='die';if(t.sn)0;SND.play('die_'+(t.e?t.e.sn:'human'),.7);
 if(t.fake){t.gone=1;fxPaper(t.x,t.y,16);L('Это было ложное воспоминание.','dim');return}
 if(t.e.sn=='paper'){fxPaper(t.x,t.y,22);t.fadeP=1}if(t.k=='klyaksa')M.pud[t.y*M.w+t.x]=1;
 
 if(M.rule=='rise'&&T.mode=='c'&&!t.e.human&&!t.risen&&t.lp!='head'){t.rz=2;t.fadeP=0}
 if(t.aff=='ink'){for(var ix=-1;ix<2;ix++)for(var iy=-1;iy<2;iy++)if(M.in(t.x+ix,t.y+iy)&&!M.wl[(t.y+iy)*M.w+t.x+ix])M.pud[(t.y+iy)*M.w+t.x+ix]=1;fxPaper(t.x,t.y,18);shake(.3);SND.play('hit_ink');M.units.slice().forEach(function(v){if(v!==t&&!v.dead&&!v.npc&&dist(v,t)<1.6)hurt(v,9,null)});if(T.over)return}
 G.stats.kills++;T.kills=(T.kills||0)+1;var by=!a||ownerSide(a);if(by){gainXp(t.e.xp);if(mine(a)&&!a.down&&wdef(a).kheal){a.hp=Math.min(a.max,a.hp+wdef(a).kheal);flt(a,'+'+wdef(a).kheal,'#a8e0a0')}if(a===H&&SH.perks.s5&&!T.killAp&&T.mode=='c'){T.killAp=1;giveAp(3);flt(H,'+3 ОД','#f0c060')}}
 L(un(t)+': '+(t.e.human?'готов.':'стёрт.')+(by?' +'+t.e.xp+' опыта':''),'good');if(!t.risen)dropLoot(t);if(t.aff)M.props.push({n:'bagdrop',x:t.x,y:t.y,w:1,d:1,h:0,cx:t.x,cy:t.y,flat:1,bag:[newItem('parts',ri(2,4)),newItem(pick(Math.random,['medkit','stim','frag','battery','fixage']))]});if(t.onDie)t.onDie(t)}
function dropLoot(u){var it=[];if(u.items)it=u.items;else if(u.k=='marauder'){it.push(newItem('ammo_s',ri(2,4)));if(chance(35))it.push(newItem('medkit'));if(chance(35))it.push(newItem('shotgun',1,{dur:ri(35,65),am:2}))}
 else if(u.k=='collector'){it.push(newItem('ammo_p',ri(8,16)));if(chance(30))it.push(newItem('stim'));if(chance(35))it.push(newItem('smg',1,{dur:ri(35,65),am:12}))}
 else if(u.k=='korrektor'){it.push(newItem('ammo_r',ri(2,5)));if(chance(35))it.push(newItem('rifle',1,{dur:ri(35,60),am:2}))}
 else if(u.k=='lastik'){it.push(newItem('coil'));it.push(newItem('eraser',1,{dur:80,am:3}))}
 else if(u.k=='skrepka'){if(chance(55))it.push(newItem('parts',ri(1,3)))}else if(u.k=='klyaksa'){if(chance(45))it.push(newItem('l_ink'))}else if(chance(28))it.push(newItem(pick(Math.random,['ammo_p','parts','ammo_p','battery']),ri(1,4)));
 if(it.length){var q={n:'bagdrop',x:u.x,y:u.y,w:1,d:1,h:0,cx:u.x,cy:u.y,flat:1,bag:it};M.props.push(q)}}
// ---------- удар и выстрел
async function attack(a,t,o){o=o||{};var w=wdef(a),A=ATL[a.at],gun=!w.melee,it=mine(a)?as(a,curW):null,sur=!t.al&&t.team,s=o.part||'torso',n=1;
 a.fx=a.x;a.fy=a.y;face(a,t);if(!gun&&a.crouch===2)a.crouch=1;var side=gun&&o.burst&&mine(a)?burstHits(a,t):[];
 if(gun&&mine(a)){n=o.burst?w.burst+(hasPk(a,'s4')?1:0):1;n=Math.min(n,it?it.am:1);if(it)it.am-=n}else if(gun)n=w.burst||1;
 if(w.id=='eraser'||a.k=='first')if(a===H)tick(w.tick||0);
 var snd=w.snd||'pistol',an=gun?(prn(a)&&window.PRONE&&PRONE[a.at]?'pshoot':a.crouch&&A.cshoot?'cshoot':'shoot'):(a.k=='skrepka'?'melee':w.anim||(A.melee?'melee':'punch'));if(!A[an]&&an!='pshoot')an=A.punch?'punch':'melee';
 a.aimT=1;if(gun)await wait(130);var hits=0,done=[];
 if(!gun){var pr=play(a,an);await wait(230);SND.play('swing',.5);done.push(pr)}
 for(var i=0;i<n;i++){if(t.dead||T.over)break;if(gun){done=[play(a,an)];SND.play(snd,.75);shake(w.dmg[1]>20?.3:.14)}
  var d=t.fake?99:exact(a,t,o),c=hitCh(a,t,o).p;
  if(gun)fxTracer(a,t,snd=='eraser'?'eraser':snd=='taser'?'taser':snd=='spit'?'spit':'b',d>0);
  if(gun)await wait(snd=='spit'?280:70);
  if(d>0){hits++;if(t.fake){hurt(t,99,a);break}
   SND.play('hit_'+(t.e?t.e.sn:'human'),.8);fxBlood(t,t.e?t.e.sn:'human');if(!t.dead&&!isBig(t))play(t,'hit');
   t.lp=a===H&&!sur&&behind(a,t)?'head':s;hurt(t,d,a,{});if(!t.dead){if(s=='head'&&c>=60&&i==n-1){stun(t,3)}if(s=='arms'||s=='legs')hitPart(t,s);if(w.stun&&!(w.el&&M.rule=='dark'))stun(t,w.stun);if(w.bleed)t.bleed=Math.max(t.bleed,3);
    if(w.kb&&i==n-1)await knock(a,t,1)}}
  else{flt(t,'не достать','#b8c4c8');SND.play(gun?'ric':'whiff',.4)}
  if(n>1)await wait(75)}
 side.forEach(function(q){var u=q.u;if(u.dead||u.down||T.over)return;hits++;fxBlood(u,u.e?u.e.sn:'human');SND.play('hit_'+(u.e?u.e.sn:'human'),.6);if(!isBig(u))play(u,'hit');L('Очередь задела: '+un(u)+', −'+q.d+'.',u.team?'dim':'bad');var was=u.al;hurt(u,q.d,a,{});if(!u.dead&&u.team&&!was)alert(u)});
 if(gun&&(n>1||w.supp)&&!t.dead&&!(t.e&&t.e.boss)){if(!t.supp)L(un(t)+': '+(t===H&&t.hero?'вас прижали огнём.':isF(t)?'прижата огнём.':'прижат огнём.'),'dim');t.supp=Math.min(3,(t.supp||0)+(hasPk(a,'s4')?2:1));}
 noise(a.x,a.y,w.noise||4,'выстрел');if(sur&&!t.dead)alert(t);if(!t.dead&&t.team&&!t.al)t.al=1;
 await Promise.all(done);if(!gun)await wait(120);a.aimT=T.mode=='c'&&gun?1:0;if(a===H)UI.hud()}
// ---------- удар в руку или ногу: последствие сразу, видно над врагом. Стрелок роняет оружие и тратит ход на то, чтобы поднять
var WPA={rifle:'винтовку',shotgun:'дробовик',smg:'автомат',pistol:'пистолет',taser:'искровик'};
function gunOf(u){return u.e&&!u.e.boss&&!u.e.mini&&!u.fake&&u.k!='marta'&&!wdef(u).melee&&WPA[u.e.wp]||''}
function hitPart(t,s){if(s=='legs'){t.legs=3;if(t.plan&&t.plan.k=='lunge')t.plan=null;flt(t,'хромает','#ffd98a',1);return}
 t.arms=3;var g=gunOf(t);if(g&&!t.drop&&!(t.nodrop>0)){t.drop=1;t.plan=null;t.ow=0;t.aimT=0;flt(t,'оружие выбито','#ffd98a',1);L(un(t)+' роняет '+g+': следующий ход уйдёт на то, чтобы поднять.','good');SND.play('hit_metal',.6)}else flt(t,'бьёт слабее','#ffd98a',1)}
async function pickGun(u){u.drop=0;u.nodrop=3;u.plan=null;u.aimT=0;if(u.seen){flt(u,'поднимает оружие','#b8c4c8');SND.play('reload',.4);await wait(420*foeK())}}
function stun(t,n){if(t.e&&t.e.boss)n=Math.ceil(n/2);t.stun=Math.max(t.stun||0,n);t.ow=0;if(n>=3&&t.plan)t.plan=null;flt(t,'оглушён','#ffe070')}
async function knock(a,t,n){return push(t,DIRV[dirTo(a,t)],n,a,5)}
// ход по клетке идёт по часам кадра; остаток времени переносится на следующую клетку, поэтому путь не дёргается на стыках
function slide(u,X,Y,ms){var x0=u.fx!=null&&Math.abs(u.fx-u.x)<.6?u.fx:u.x,y0=u.fy!=null&&Math.abs(u.fy-u.y)<.6?u.fy:u.y,n=performance.now(),on=u.slT&&n-u.slT<30,s=on?u.slE:n;u.x=X;u.y=Y;if(FAST){u.fx=X;u.fy=Y;return Promise.resolve()}var v0=on?1:.3;return new Promise(function(r){(function f(t){var k=Math.max(0,Math.min(1,(t-s)/ms)),q=((v0-1)*k+(2-2*v0))*k*k+v0*k;u.fx=x0+(X-x0)*q;u.fy=y0+(Y-y0)*q;if(u.hop)u.z=Math.sin(k*Math.PI)*u.hop;if(k<1)requestAnimationFrame(f);else{u.fx=X;u.fy=Y;u.z=0;u.slT=performance.now();u.slE=Math.max(s+ms,t-34);r()}})(on?Math.max(n,s):s)})}
// ---------- ходьба
function doorOpen(d,q){if(d.open)return;d.open=1;M.o[d.y*M.w+d.x]=0;SND.play('door',.5);M.sl=null;if(!M.base&&!q)noise(d.x,d.y,H.crouch?2:4,'дверь')}
async function stepTo(u,p,run){var X=p[0],Y=p[1],d=doorAt(X,Y),i=u.y*M.w+u.x,j=Y*M.w+X;u.dir=dirOf(X-u.x,Y-u.y);if(d&&!d.open)doorOpen(d,u!==H);
 u.mv=run?2:1;u.hop=M.b[j]||M.b[i]?.7:0;var ms=u.crouch>1?520:u.crouch?300:(run?165:250);if(X!=u.x&&Y!=u.y)ms*=1.3;if(M.rule=='light'){ms*=1.05;u.hop=u.hop||.12}await slide(u,X,Y,ms*foeK());
 if((u===H||u.seen)&&stepSnd(u))SND.play(SND.surf(j),u===H?(u.crouch>1?.18:u.crouch?.35:.9):.35)}
// шаг слышен не чаще раза в ~330 мс на человека; чужие шаги молчат, пока идёт герой, и не накладываются друг на друга
var stepT=-1e4;function stepSnd(u){var n=performance.now();if(n-(u.stT||-1e4)<320||u!==H&&(H.mv||n-stepT<320))return false;u.stT=stepT=n;return true}
function bagAt(x,y){for(var i=0;i<M.props.length;i++){var p=M.props[i];if(p.bag&&p.x==x&&p.y==y)return p}return null}
async function moveHero(path,o){o=o||{};if(!path||!path.length)return true;T.busy++;V.path=null;V.pend=null;V.cam.free=0;T.stop=0;var run=T.mode!='c'?!H.crouch&&!o.walk&&(!MOB||M.base):!H.crouch&&path.length>3,sees=function(){return foes().filter(function(u){return u.seen})},heard=function(){return foes().filter(function(u){return u.al}).length},known=sees(),al0=heard(),ok=true;
 for(var k=0;k<path.length;k++){if(T.over)break;var p=path[k],c=0;var al=unitAt(p[0],p[1]);if(al&&!al.ally){ok=false;if(al.team&&!al.npc){al.seen=1;if(!al.al){alert(al,'столкнулись');al.al=1}if(T.mode!='c')T.want=1;L('В проходе: '+un(al)+'!','bad')}break}
  if(T.mode=='c'){c=stepCost(H,p[0],p[1]);if(M.b[p[1]*M.w+p[0]])c+=1;if(H.ap+(H.free||0)+1e-6<c){ok=false;break}var fr=Math.min(H.free||0,c);H.free-=fr;H.ap-=c-fr}
  if(al){al.x=H.x;al.y=H.y;al.fx=H.x;al.fy=H.y}
  var bump=M.b[p[1]*M.w+p[0]],hp0=H.hp,late=!!T['w0.25']+!!T['w0.1'];await stepTo(H,p,run);
  if(!M.base){if(T.mode!='c')tick(H.crouch>1?2:H.crouch?1.3:1);if(T.mask>0)T.mask--;var q=(H.crouch>1?.6:H.crouch?1.1:run?4.4:3)*(SH.perks.p1?.5:1)*(impOn('quiet')?.5:1)*(SH.eq.a&&IT[SH.eq.a.id].loud&&!H.crouch?1.35:1);if(window.gearNoise)q=gearNoise(q);if(M.rule=='noise'||T.mode!='c')noiseQ(H.x,H.y,q)}
  if(T.mode!='c'&&!M.base){worldStep()}relight();if(T.over||H.down)break;var b=bagAt(H.x,H.y);if(b)takeBag(b);if(window.onHeroCell)onHeroCell(H.x,H.y);detect();UI.hud();allies().forEach(follow);
  if(T.mode=='c'){await reacts(H);if(H.dead||H.down||T.over)break}
  var now=sees(),fresh=now.some(function(u){return known.indexOf(u)<0});if(!bump&&(T.want&&T.mode!='c'||fresh)){ok=false;if(T.mode!='c'&&!T.want){UI.toast('Враг! Вы остановились','bad');L('Впереди кто-то есть. Можно подкрасться (C) или ударить первым.','dim');UI.tut&&UI.tut('sneak')}if(!M.b[H.y*M.w+H.x])break}known=now;
  if(T.mode!='c'&&!M.base){var hd=heard(),why='';if(!!T['w0.25']+!!T['w0.1']>late)why=' ';else if(hd>al0)why='Вас услышали. Вы остановились';else if(H.hp<hp0&&performance.now()-(T.hurtT||-1e5)>6000){T.hurtT=performance.now();why='Вас ранило. Вы остановились'}al0=hd;if(why){T.stop=1;if(why!=' ')UI.toast(why,'bad')}}
  if(T.stop){T.stop=0;if(!M.b[H.y*M.w+H.x]){ok=false;break}}
  if(M.warps){var w=M.warps[H.y*M.w+H.x];if(w&&k==path.length-1){await warp(w);ok=false;break}}}
 H.mv=0;T.busy--;SQ.fix();UI.hud();if(T.want&&T.mode!='c'&&!T.over)startCombat();return ok}
function noiseQ(x,y,r){if(M.rule=='noise')r*=1.25;if(M.f[y*M.w+x]=='f_grass'&&!M.base)r*=.6;if(M.loud&&M.loud[y*M.w+x]){r=Math.max(r*2,H.crouch?2.4:6);SND.play('hit_metal',.25)}if(T.mask>0)r*=.2;foes().forEach(function(u){if(!u.al&&dist(u,{x:x,y:y})<=r)lure(u,x,y,4)})}
async function warp(w){V.glT=performance.now();SND.play('warp');await wait(220);H.x=H.fx=w[0];H.y=H.fy=w[1];allies().forEach(function(a){if(a.hold)return;var p=freeNear(H.x,H.y,2);if(p){a.x=a.fx=p[0];a.y=a.fy=p[1]}});M.fresh=1;relight();camTo(H,1);L('Дверь вела не туда. Память врёт.','bad');detect()}
function follow(a){if(a.mvg||T.mode=='c'||a.hold||a.down&&a.sh)return;if(dist(a,H)<2.4)return;a.mvg=1;(async function(){while(a!==H&&!a.hold&&!(a.down&&a.sh)&&dist(a,H)>1.9&&!T.over&&T.mode!='c'&&M.units.indexOf(a)>=0){var F=flood(a,24,1),best=null,bd=1e9;for(var d=0;d<8;d++){var x=H.x+DIRV[d][0],y=H.y+DIRV[d][1];if(!M.in(x,y))continue;var i=y*M.w+x;if(F.d[i]<bd&&!unitAt(x,y)){bd=F.d[i];best=[x,y]}}if(!best){var p=freeNear(H.x,H.y,2);if(p&&dist(a,H)>9){a.x=a.fx=p[0];a.y=a.fy=p[1]}break}var P=pathTo(F,best[0],best[1]);if(!P||!P.length)break;pose(a,a.down?1:H.crouch);var o=unitAt(P[0][0],P[0][1]);if(o){if(!mine(o)||!o.hold&&!o.down||o.mv)break;o.x=o.fx=a.x;o.y=o.fy=a.y}await stepTo(a,P[0],dist(a,H)>4&&!a.crouch)}a.mvg=0;if(a===H)return;a.mv=0;if(!a.down)pose(a,a.sh?H.crouch:0)})()}
function takeBag(b){if(M.props.indexOf(b)<0)return;var left=[],got=[];var gi=[];b.bag.forEach(function(i){var c={id:i.id,q:i.q,rr:i.rr},w=GEAR.auto(i);if(w||addItem(i)){got.push(IT[i.id].n+(c.q>1?' ×'+c.q:''));gi.push([w?i:SH.inv.indexOf(i)>=0?i:c,w])}else left.push(i)});if(got.length){L('Подобрано: '+X(got.join(', '))+'.','good');var ks=gi.map(function(x){return IT[x[0].id].k}).join('');SND.play('pick');if(/w/.test(ks))SND.play('reload',.45);else if(/[ga]/.test(ks))SND.play('cloth',.6);else if(/d/.test(ks))SND.play('page',.4);UI.picks(gi,got)}if(left.length){b.bag=left;L('Рюкзак полон.','bad')}else M.props.splice(M.props.indexOf(b),1);UI.hud()}
// реакция на движение: перехваты
async function reacts(m){var L0=(mine(m)||m.ally)?foes():allies().concat([H]);for(var k=0;k<L0.length;k++){var u=L0[k];if(u.dead||u.down||!u.ow||u.fake)continue;var w=wdef(u);if(!los(u,m)||(!w.melee&&dist(u,m)>(w.rng||11)))continue;if(w.melee&&!adj(u,m)||!inSect(u,m))continue;if(mine(u)&&w.mag&&!((as(u,curW)||{}).am>0))continue;if(mine(u)&&w.el&&!w.melee&&M.rule=='dark')continue;if(mine(m)&&m.crouch&&dist(u,m)>8&&chance(50))continue;u.ow--;L(un(u)+': перехват!',u.team?'bad':'good');await attack(u,m,{ow:u.owv?2:1});if(m.dead||m.down||T.over)return}}
// ---------- бой
// ОД, полученные в чужой ход, ждут начала своего
function giveAp(n){if(T.phase=='h'||T.mode!='c')H.ap+=n;else T.carry=(T.carry||0)+n}
async function startCombat(){if(!M||M.base||T.over)return;if(T.mode=='c'||T.over||M.base)return;T.mode='c';T.phase='e';T.want=0;T.round=0;V.range=null;squad().forEach(function(u){u._carry=u._second=u._saved=0;u.ow=0;u.free=0;u.mvg=0});UI.combat&&UI.combat(1);SND.play('combat',.7);SND.mood&&SND.mood(1);L('— Бой —','bad');el('tut').hidden=true;UI.tut&&UI.tut('combat');
 M.units.forEach(function(u){u.mv=0;u.lost=0;u.ow=0;u.plan=null;u.pp=null;u.inv=null});
 if(!T.amb){var e0=foes().filter(function(u){return u.al});for(var z=0;z<e0.length;z++)if(!T.over&&!e0[z].dead){e0[z].half=1;await enemyTurn(e0[z])}}T.amb=0;if(T.over)return;
 while(T.mode=='c'&&!T.over){T.round++;T.phase='h';T.asked=0;SQ.round();
  await layerTurn();if(T.over)break;SQ.bleed();if(T.over)break;
  UI.hud();await heroTurn();if(T.over||T.mode!='c')break;squad().forEach(function(u){u.supp=0;u.arms=Math.max(0,u.arms-1);u.legs=Math.max(0,u.legs-1)});
  T.phase='a';var al=allies();for(var i=0;i<al.length;i++)if(!T.over&&!al[i].down&&!mine(al[i]))await allyTurn(al[i]);
  T.phase='e';UI.hud();var es=foes().filter(function(u){return u.al});es.sort(function(a,b){return dMine(a)-dMine(b)});
  es.forEach(function(u){u.open=0});  if(window.lvRound){await lvRound();if(T.over)break}
  for(i=0;i<es.length;i++){if(T.over)break;if(!es[i].dead&&es[i].plan)await strike(es[i])}
  for(i=0;i<es.length;i++){if(T.over)break;if(!es[i].dead)await enemyTurn(es[i])}
  SQ.fix();if(T.over||T.mode!='c')break;detect();tick(6);if(T.over)break;checkEnd()}
 V.range=null;UI.combat&&UI.combat(0);SND.mood&&SND.mood(0);squad().forEach(function(u){u.aimT=0});UI.hud()}
// правила «Сквозняк» и «Черновики встают»
var WDIR=[[1,0,'↘'],[0,1,'↙'],[-1,0,'↖'],[0,-1,'↗']];
function pend(){return M.rule=='rise'&&M.units.some(function(u){return u.rz>0})}
async function layerTurn(){
 if(M.rule=='rise')M.units.forEach(function(u){if(!(u.rz>0)||--u.rz>0)return;var p=unitAt(u.x,u.y)?freeNear(u.x,u.y,2):[u.x,u.y];if(!p||M.er[p[1]*M.w+p[0]])return;u.x=u.fx=p[0];u.y=u.fy=p[1];u.dead=0;u.risen=1;u.hp=Math.ceil(u.max*.5);u.max=u.hp;u.an='idle';u.at0=performance.now();u.al=1;u.stun=u.bleed=0;u.hb=null;u.lost=0;u.tint=0;fxPaper(u.x,u.y,20);SND.play('rip');L(un(u)+' встаёт. Второй раз не поднимется.','bad')});
 if(M.rule=='wind'&&T.round>1){var w=M.wdir,U=M.units.filter(function(u){return !u.dead&&!u.npc&&!u.down&&!u.crouch&&!isBig(u)&&!(u.e&&u.e.boss)}).sort(function(a,b){return (b.x-a.x)*w[0]+(b.y-a.y)*w[1]}),J=[];
  for(var k=0;k<16;k++)part(H.fx+rnd(-6,6)-w[0]*3,H.fy+rnd(-6,6)-w[1]*3,rnd(.2,1.8),{vx:w[0]*rnd(5,9),vy:w[1]*rnd(5,9),vz:rnd(0,1),g:.6,l:rnd(.7,1.2),s:rnd(3,6),c:[.85,.82,.74],k:2});SND.play('swing',.7);SND.play('page',.6);
  U.forEach(function(u){var X=u.x+w[0],Y=u.y+w[1],d=M.in(X,Y)&&doorAt(X,Y);if(!M.in(X,Y)||!pass(u,X,Y)||unitAt(X,Y)||M.b[Y*M.w+X]||d&&!d.open||M.er[Y*M.w+X])return;J.push(slide(u,X,Y,260))});
  if(J.length){await Promise.all(J);relight();if(J.length)L('Сквозняк '+w[2]+' сдвинул всех, кто стоял.','dim')}}}
function checkEnd(){if(pend())return;var A=foes().filter(function(u){return u.al});A.forEach(function(u){if(u.seen||ups().some(function(h){return los(u,h)}))u.lost=0;else u.lost=(u.lost||0)+1});
 // пять ходов никто никого не задел: расходимся
 var hs=0;squad().forEach(function(u){hs+=u.hp});A.forEach(function(u){hs+=u.hp});hs=A.length+':'+hs;if(T.hs!==hs||T.hsR>T.round){T.hs=hs;T.hsR=T.round}
 if(T.round-T.hsR>=5||!A.some(function(u){return u.e.boss?u.lost<3:u.lost<(dMine(u)>7?1:2)&&dMine(u)<18})){T.mode='x';T.hs=null;A.forEach(function(u){u.al=0;u.sus=0;u.plan=null;if(gx('lull')){u.sleep=1;u.crouch=1}});SQ.calm();L('— Тихо. Бой окончен. —','good');SND.play('calm',.6);UI.tut&&UI.tut('after')}}
var HT=null;
function heroTurn(ap){return new Promise(function(r){SQ.fix();if(H.ap<1&&SQ.next())SQ.lead(SQ.next());HT=r;T.phase='h';T.busy=0;H.crouch0=H.crouch;UI.turn&&UI.turn(1);refreshRange();if(UI.auto)UI.auto()})}
function endTurn(){if(!HT||T.busy)return;if(T.round>=1)el('tut').hidden=true;if(T.mode=='c'&&!T.inter)ups().forEach(function(u){u._saved=Math.floor(u.ap);if(u.ap>=2&&!u.ow)u._carry=Math.min(2,Math.floor(u.ap/2))});var r=HT;HT=null;V.range=null;V.path=null;V.hit=null;UI.turn&&UI.turn(0);r()}
function maybeEnd(){if(T.mode=='c'&&HT&&!pend()&&!foes().some(function(u){return u.al})){T.mode='x';SQ.calm();var r=HT;HT=null;V.range=null;L('— Тихо. Бой окончен. —','good');SND.play('calm',.6);UI.tut&&UI.tut('after');r();return}refreshRange()}
function refreshRange(){if(T.mode!='c'||!HT||T.busy){V.range=null;return}var F=flood(H,H.ap+(H.free||0));F.max=H.ap+(H.free||0);F.atk=apCost(H,fireO());V.range=F}
// ---------- противники
function wantsInterrupt(e){return T.inter?null:ups().filter(function(u){return u._saved>=3&&!u.ow&&los(u,e)}).sort(function(a,b){return b._saved-a._saved})[0]}
async function eStep(u,p){var was=u.seen,w=null;await stepTo(u,p,u.e.run||u.e.ai=='melee');calcVis();if(M.pud&&u.e.puddle)M.pud[u.y*M.w+u.x]=1;await reacts(u);
 if(u.team&&!was&&u.seen&&!u.dead&&(w=wantsInterrupt(u))&&chance(40+(as(w,function(){return impOn('reflex')})?15:0))){T.inter=1;squad().forEach(function(q){q.ap=0});w.ap=w._saved;w._saved=0;SQ.lead(w);u.mv=0;L((w.hero?'':un(w)+': ')+'Перехват хода! Есть '+H.ap+' ОД.','good');UI.toast('Перехват хода: '+H.ap+' ОД','good');SND.play('inter');var ph=T.phase;UI.hud();await heroTurn();T.inter=0;T.phase=ph;UI.hud()}}
function targets(u){var L=[H].concat(allies()).filter(function(t){return !t.dead&&!t.down});return L.length?L:[H]}
async function goWhere(u,score,lim){var F=flood(u,lim!=null?lim:u.ap),best=null,bs=-1e9;for(var i=0;i<F.d.length;i++){if(F.d[i]>1e8)continue;var x=i%M.w,y=i/M.w|0;if(M.b[i]||(unitAt(x,y)&&unitAt(x,y)!==u)||doorAt(x,y))continue;if(i==u.y*M.w+u.x&&0)continue;var s=score(x,y,F.d[i]);if(s>bs){bs=s;best=[x,y]}}
 if(!best||(best[0]==u.x&&best[1]==u.y))return false;var P=pathTo(F,best[0],best[1]);if(!P)return false;for(var k=0;k<P.length;k++){var c=stepCost(u,P[k][0],P[k][1]);if(u.ap<c)break;if(unitAt(P[k][0],P[k][1]))break;u.ap-=c;await eStep(u,P[k]);if(u.dead||T.over)return true}u.mv=0;return true}
async function chase(u,t){var F=flood(u,70,1),bi=null,bd=1e9;for(var d=0;d<8;d++){var x=t.x+DIRV[d][0],y=t.y+DIRV[d][1];if(!M.in(x,y))continue;var i=y*M.w+x,o=unitAt(x,y);var fd=F.d[i]+(dangers()[i]?4:0)-(u.team&&dfOn()&&behind({x:x,y:y},t)?1.6:0);if(fd<bd&&(!o||o===u)&&meleeOk({x:x,y:y},t)){bd=fd;bi=[x,y]}}if(!bi)return false;var P=pathTo(F,bi[0],bi[1]);if(!P||!P.length)return false;var mvd=false;for(var k=0;k<P.length;k++){var c=stepCost(u,P[k][0],P[k][1]);if(u.ap<c)break;if(unitAt(P[k][0],P[k][1]))break;u.ap-=c;mvd=true;await eStep(u,P[k]);if(u.dead||T.over)return true;if(wdef(u).melee&&adj(u,t)&&meleeOk(u,t))break}u.mv=0;return mvd}
async function enemyTurn(u){u.ap=Math.max(1,u.apMax-Math.min(2,u.supp||0)*2-(u.stun||0));if(u.stun)u.stun=0;u.ow=0;if(u.bleed>0){u.bleed--;hurt(u,4,null,{raw:1});if(u.dead)return}
 var ts=targets(u),t=ts.map(function(q){return[q,dist(u,q)+(los(u,q)?0:6)+(mine(q)?0:1.5)-(dfOn()?DIF.want(u,q):0)]}).sort(function(a,b){return a[1]-b[1]})[0][0],vis=los(u,t),ai=u.e.ai;
 if(u.seen&&!FAST){V.cam.fol=u;await wait(180*foeK())}
 if(u.nodrop>0)u.nodrop--;
 if(u.drop){await pickGun(u);u.half=0;u.supp=Math.max(0,(u.supp||0)-1);u.arms=Math.max(0,u.arms-1);u.legs=Math.max(0,u.legs-1);u.blind=Math.max(0,(u.blind||0)-1);V.cam.fol=null;return}
 u.plan=null;var g=0,hf=u.half;u.half=0;if(hf)u.ap=Math.ceil(u.ap/2);else u.ap=Math.max(1,u.ap-1);
 if(u.k=='marta'&&u.hp<u.max*.35&&u.onLow&&!u.lowed){u.lowed=1;await u.onLow(u);if(u.dead||u.gone||T.mode!='c')return}
 if(ai=='boss'){if(!u.ph2&&u.hp<u.max*.55){u.ph2=1;L(un(u)+' рвёт бумагу под ногами.','bad');bubble(u,u.k=='first'?'Это МОЯ квартира!':'Хватит. Теперь по-моему.');if(ATL[u.at].cast)await play(u,'cast');SND.play('warp');V.glT=performance.now();for(var k=0;k<2;k++){var p=freeNear(u.x,u.y,3);if(p){var nu=mkUnit(k?'klyaksa':'nabrosok',p[0],p[1]);nu.al=1;M.units.push(nu);fxPaper(p[0],p[1],14)}}tick(8);u.ap-=2}
  else if(vis&&coverOf(u,t)==2){var q=freeNear(t.x,t.y,3);if(q&&los({x:q[0],y:q[1]},t)){fxPaper(u.x,u.y,16);SND.play('warp',.7);u.x=u.fx=q[0];u.y=u.fy=q[1];fxPaper(u.x,u.y,16);u.ap-=3;calcVis();await wait(250)}}}
 if(dfOn()&&ai!='boss'&&await DIF.patch(u,t))return;
 if(ai=='melee'||ai=='hitrun'){while(g++<3&&!u.dead&&!T.over){u.plan=mkPlan(u,t);if(u.plan)break;if(adj(u,t)&&meleeOk(u,t)||!(await chase(u,t)))break}if(!u.dead&&!u.plan)u.plan=mkPlan(u,t)}
 else{var sc=function(x,y,d){var P={x:x,y:y,crouch:0},v=los(P,t),D=dist(P,t),s=-d*.35;if(v){s+=30;var cc=0,sv=[u.x,u.y];u.x=x;u.y=y;cc=coverOf(t,u);s+=hitCh(u,t).p*.4+cc*(dfOn()?14:9);if(!mkPlan(u,t))s-=26;u.x=sv[0];u.y=sv[1];if(D<2.5)s-=14;if(ai=='sniper')s+=D*.8}else s-=D*1.4;if(M.er[y*M.w+x])s-=30;if(dangers()[y*M.w+x])s-=14;return s};
  var bt=u.bt,mv=await goWhere(u,sc,u.ap);u.bt=bt;if(!mv&&!vis)await chase(u,t);if(!u.dead&&!T.over)u.plan=mkPlan(u,t);if(dfOn()&&!u.dead&&!T.over){if(!hf)await DIF.snap(u,t);if(!u.dead&&!T.over)DIF.trick(u,t)}}
 if(u.dead||T.over)return;if(u.plan){face(u,t);if(!u.wd.melee)u.aimT=1}else u.aimT=0;
 u.crouch=!u.wd.melee&&ATL[u.at]&&ATL[u.at].crouch&&coverOf(t,u)==1?1:0;u.mv=0;u.supp=Math.max(0,(u.supp||0)-1);u.arms=Math.max(0,u.arms-1);u.legs=Math.max(0,u.legs-1);u.blind=Math.max(0,(u.blind||0)-1);V.cam.fol=null;if(u.seen)await wait(90*foeK())}
async function flee(u,t){await goWhere(u,function(x,y,d){return dist({x:x,y:y},t)*2-d*.2-(los({x:x,y:y},t)?4:0)})}
async function allyTurn(a){a.ap=a.apMax=8;a.ow=0;a.crouch=0;var g=0;if(dangers()[a.y*M.w+a.x])await goWhere(a,function(x,y,d){return -d-(dangers()[y*M.w+x]?40:0)-(M.er[y*M.w+x]?40:0)},4);if(wdef(a).melee){while(g++<4&&!T.over){var m=foes().filter(function(u){return u.al&&!u.dead&&!u.fake}).sort(function(p,q){return dist(p,a)-dist(q,a)})[0];if(!m)break;if(adj(a,m)&&meleeOk(a,m)){if(a.ap<apCost(a))break;V.cam.fol=a;a.ap-=apCost(a);await attack(a,m)}else if(!await chase(a,m))break}a.mv=0;a.supp=0;V.cam.fol=null;return}while(g++<4&&!T.over){var es=foes().filter(function(u){return u.al&&(u.seen||los(a,u))&&!u.dead});if(!es.length)break;var b=null,bs=-1;es.forEach(function(e){if(!los(a,e))return;var p=hitCh(a,e).p+(e.hp<12?15:0)-(e.fake?20:0);if(p>bs){bs=p;b=e}});var c=apCost(a);
  if(b&&bs>=38&&a.ap>=c){V.cam.fol=a;if(chance(18))bubble(a,pick(Math.random,['Держу!','Левее возьми.','Не высовывайся.','Этот мой.','Дыши. Стреляй на выдохе.']));await attack(a,b);a.ap-=c;continue}
  if(a.mvd||a.ap<2)break;a.mvd=1;var e0=es[0];await goWhere(a,function(x,y,d){var P={x:x,y:y},s=-d*.3-dist(P,H)*.8;if(los(P,e0)){s+=22;var sv=[a.x,a.y];a.x=x;a.y=y;s+=hitCh(a,e0).p*.3+coverOf(e0,a)*8;a.x=sv[0];a.y=sv[1]}if(M.er[y*M.w+x])s-=40;if(dangers()[y*M.w+x])s-=30;return s},Math.max(2,a.ap-c))}
 if(a.ap>=4)a.ow=1;a.mvd=0;a.mv=0;a.supp=0;a.aimT=0;V.cam.fol=null}
// ---------- действия героя
function need(n){if(T.mode=='c'&&H.ap+1e-6<n){UI.toast('Не хватает ОД: нужно '+n,'bad');SND.play('no');return false}return true}
function heroCan(){if(H.down&&!T.busy)SQ.fix();return !T.busy&&!T.over&&!H.dead&&!H.down&&(T.mode!='c'||HT)}
async function act(n,fn){if(!heroCan())return false;if(n&&!need(n))return false;T.busy++;V.range=null;V.path=null;if(T.mode=='c'){H.ap-=n;if(n)el('tut').hidden=true}try{await fn()}finally{T.busy=Math.max(0,T.busy-1)}SQ.fix();UI.hud();if(T.over)return true;if(T.mode=='c')maybeEnd();else if(T.want)startCombat();return true}
async function heroAttack(t,o){o=o||{};if(!heroCan()||!t||t.dead)return false;var w=wdef(H),it=curW();if(w.mag&&it.am<=0){UI.toast('Пусто. Перезарядка — R','bad');SND.play('empty');return false}if(w.el&&!w.melee&&M.rule=='dark'){UI.toast('Электричества нет: искровик молчит','bad');SND.play('empty');return false}
 if(w.melee&&!reach(H,t)){var F=flood(H,T.mode=='c'?H.ap:200),bi=null,bd=1e9;for(var d=0;d<8;d++){var x=t.x+DIRV[d][0],y=t.y+DIRV[d][1];if(!M.in(x,y))continue;var i=y*M.w+x;if(F.d[i]<bd&&!unitAt(x,y)&&!M.b[i]&&meleeOk({x:x,y:y},t)){bd=F.d[i];bi=[x,y]}}if(!bi||(T.mode=='c'&&bd+apCost(H,o)>H.ap+(H.free||0))){UI.toast('Не дотянуться','bad');SND.play('no');return false}await moveHero(pathTo(F,bi[0],bi[1]));if(!heroCan()||!adj(H,t))return false}
 if(!reach(H,t)){UI.toast('Нет линии огня','bad');SND.play('no');return false}if(o.burst&&(!w.burst||it.am<2))o.burst=0;
 if(!t.fake&&exact(H,t,o)<=0){UI.toast('Не достать: подойдите ближе или обойдите укрытие','bad');SND.play('no');return false}
 return act(apCost(H,o),async function(){H.ow=0;if(T.mode!='c'){tick(2);T.amb=1}await attack(H,t,o);if(T.mode!='c'&&!T.over){detect();if(foes().some(function(u){return u.al&&dMine(u)<16}))T.want=1}})}
function reload(){var i=curW(),w=i&&IT[i.id];if(!w||!w.mag)return;if(i.am>=w.mag){UI.toast('Магазин полон');SND.play('no');return}var n=Math.min(w.mag-i.am,count(w.ammo));if(!n){UI.toast('Нет патронов: '+IT[w.ammo].n.toLowerCase(),'bad');SND.play('no');return}return act(SH.perks.s2?1:3,async function(){takeItem(w.ammo,n);i.am+=n;SND.play('reload');if(T.mode!='c')tick(1);await wait(350)})}
function crouch(){return act(1,async function(){H.crouch=H.crouch===1?0:1;if(T.mode!='c')squad().forEach(function(u){if(!u.hold&&!u.down)u.crouch=H.crouch});SND.play('cloth',.3);if(!M.base)relight()})}
function overwatch(v){if(T.mode!='c')return;V.aim=null;V.aoe=null;var w=wdef(H),i=curW();if(w.mag&&i.am<=0){UI.toast('Сначала перезарядите','bad');SND.play('no');return}var c=apCost(H);if(!need(c))return;H.ow=Math.max(1,Math.floor(H.ap/c));H.ap=0;H.aimT=1;H.owv=v||null;if(v)H.dir=dirTo(H,{x:H.x+v[0],y:H.y+v[1]});L((H.hero?'Вы держите':un(H)+' держит')+' сектор: выстрелов — '+H.ow+'.','good');SND.play('ow');var n=SQ.next();if(n&&!T.inter)select(n,1);else endTurn()}
function swap(k){if(SH.eq.cur==k)return;return act(T.mode=='c'?1:0,async function(){SH.eq.cur=k;heroSprite();SND.play('cloth',.4);UI.hud()})}
async function useItem(id){var t=IT[id];if(!count(id)){UI.toast('Нет: '+t.n,'bad');SND.play('no');return}if(t.use=='throw'||t.use=='patch'){V.aim={id:id};UI.toast(t.use=='patch'?'Выберите соседнюю клетку':'Куда бросить? Правая кнопка — отмена');return}if(t.use=='fix'){UI.open&&UI.open('inv');return}
 if(t.use=='coil'&&M.base){UI.toast('Катушка нужна в слое');SND.play('no');return}if(t.use=='stim'&&T.mode!='c'){UI.toast('Стимулятор нужен в бою');SND.play('no');return}var m=H;if(t.use=='heal'&&H.hp>=H.max&&!H.bleed)m=ups().filter(function(u){return u!==H&&adj(u,H)&&(u.hp<u.max*.8||u.bleed)})[0];if(!m){UI.toast('Здоровье полное');SND.play('no');return}
 return act(t.use=='heal'&&SH.perks.t4?1:t.ap,async function(){takeItem(id);if(t.use=='heal'){var v=Math.round(t.v*(SH.perks.t4?1.5:1)*(1+gx('heal')/100));if(m!==H)face(H,m);await play(H,'use');m.hp=Math.min(m.max,m.hp+v);m.bleed=0;if(M.base){G.hp=H.hp;save()}flt(m,'+'+v,'#a8e0a0',1);SND.play('bandage',.8);SND.play('heal',.5)}if(t.use=='stim'){H.ap+=t.v;flt(H,'+'+t.v+' ОД','#f0c060',1);SND.play('heal')}if(t.use=='coil'){hush(t.v>30?2:1);SND.play('coil');V.glT=performance.now()}})}
async function throwAt(x,y){var id=V.aim&&V.aim.id;V.aim=null;V.aoe=null;if(!id)return;var t=IT[id],mx=(M.rule=='light'?11:8)+gx('throw')*2;
 if(t.use=='patch'){if(Math.max(Math.abs(x-H.x),Math.abs(y-H.y))!=1||!pass(H,x,y)||unitAt(x,y)||doorAt(x,y)){UI.toast('Нужна свободная соседняя клетка','bad');return}return act(t.ap,async function(){takeItem(id);await play(H,'use');M.put('sketchcube',x,y);SND.play('erase');fxPaper(x,y,12);relight(1)})}
 if(dist(H,{x:x,y:y})>mx||!M.in(x,y)||!line(H.x,H.y,x,y)){UI.toast('Не добросить','bad');SND.play('no');return}
 return act(t.ap,async function(){takeItem(id);face(H,{x:x,y:y});play(H,'punch');SND.play('swing');var z=scatter(x,y);if(z[0]!=x||z[1]!=y){x=z[0];y=z[1];T.off=1}else T.off=0;await wait(180);V.fx.push({k:'tr',q:'throw',a:[H.x,H.y],b:[x,y],za:1.3,zb:.1,s:performance.now(),d:480});await wait(480);if(T.off)L('Бросок снесло на клетку в сторону.','dim');await explode(x,y,2+(SH.perks.t3?1:0),t.gr=='flash')})}
async function explode(x,y,r,fl){fxBoom(x,y,r,fl);SND.play(fl?'flash':'boom');if(fl)V.flashT=performance.now();noise(x,y,fl?12:18,'взрыв');M.units.slice().forEach(function(u){if(u.dead||u.npc||Math.hypot(u.x-x,u.y-y)>r+.3||!line(x,y,u.x,u.y))return;if(fl){stun(u,5);u.blind=2}else hurt(u,rnd(16,24)*(SH.perks.t3?1.3:1)*(u.crouch>1?.5:u.crouch?.7:1)-armOf(u)*.5,H)});
 if(!fl)M.props.slice().forEach(function(p){if(p.h==1&&!p.goal&&!p.dev&&!p.exit&&!p.hl&&!p.gear&&!p.rest&&!p.srch&&!p.relay&&!p.loot&&!p.act&&!p.must&&Math.hypot(p.cx-x,p.cy-y)<=r-.4){M.rem(p);burst(p.cx,p.cy,.5,14,function(){return{vx:rnd(-3,3),vy:rnd(-3,3),vz:rnd(1,4),g:8,l:1,s:5,c:[.4,.28,.16]}});if(M.decals.length<260)M.decals.push({x:p.cx,y:p.cy,t:'smudge',s:1.6,a:1})}});relight(1);await wait(350)}
async function impStep(x,y){V.aim=null;if(!impOn('step')){UI.toast(SH.imps.step?'Имплант молчит':'Нет импланта «Шаг»','bad');return}if(T.stepCd>0){UI.toast('«Шаг» остывает: '+T.stepCd,'bad');return}if(Math.max(Math.abs(x-H.x),Math.abs(y-H.y))>5||!pass(H,x,y)||unitAt(x,y)||!M.seen[y*M.w+x]){UI.toast('Туда не шагнуть','bad');return}
 return act(3,async function(){T.stepCd=3;T.cdT=T.clk;fxPaper(H.x,H.y,14);SND.play('warp',.7);V.glT=performance.now()-200;await wait(90);H.x=H.fx=x;H.y=H.fy=y;fxPaper(x,y,14);relight();detect();if(T.mode!='c')tick(2);await reacts(H)})}
// обещание текущего боя: пробуждение у входа ждёт, пока его цикл закончится
var cp0=startCombat;startCombat=function(){if(T.mode=='c'||T.over)return Promise.resolve();return T.cp=cp0.apply(this,arguments)};

// конец хода с подсказкой: если кто-то из отряда ещё не ходил, первый раз переключаемся на него
function askEnd(){if(!HT||T.busy)return;var n=!T.inter&&ups().filter(function(u){return u!==H&&!u.ow&&u.ap>=u.apMax-1})[0];if(n&&T.asked!=T.round){T.asked=T.round;select(n);UI.toast(un(n)+' ещё не '+(isF(n)?'ходила':'ходил')+'. Ещё раз «Конец хода» — закончить');return}endTurn()}
