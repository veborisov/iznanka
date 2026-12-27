'use strict';
// Дом и привычки: чай перед дорогой, обустройство квартиры, подарки соседям, фотоаппарат, одно из трёх после вылазки
(function(){
var U=UI,W=U.W,A=U.A,K=U.k,b=K.b,esc=U.esc,img=K.img,ic=K.ic,GE=GEAR;
function low(s){return s[0].toLowerCase()+s.slice(1)}
function fxs(o){return Object.keys(o).map(function(k,n){var s=GE.fxt(k,o[k]);return n?low(s):s}).join(', ')}
function port(k){return img('img/'+X(CH[k].p)+'.webp','pf')}
function all(){return (G.inv||[]).concat(G.stash||[])}
function finds(){return all().filter(function(i){return IT[i.id].k=='l'}).sort(function(a,b){return IT[a.id].price-IT[b.id].price})}
function drop1(i){[G.inv,G.stash].some(function(L){var n=L.indexOf(i);if(n<0)return false;if(i.q>1)i.q--;else L.splice(n,1);return true})}
function partsN(){return all().reduce(function(s,i){return s+(i.id=='parts'?i.q:0)},0)}
function partsTake(n){[G.inv,G.stash].forEach(function(L){for(var k=L.length-1;k>=0&&n>0;k--)if(L[k].id=='parts'){var d=Math.min(n,L[k].q);L[k].q-=d;n-=d;if(!L[k].q)L.splice(k,1)}})}
function put1(i){if(!addItem(i))G.stash.push(i)}
function talker(k){return npcHere(k)?k:'lukich'}
function settled(){return G&&G.step!='t0'&&G.step!='c1'&&!G.flags.homeTalk}

// ---------- чай
var TEA={black:{n:'Чёрный, в подстаканнике',d:'Подстаканник помнит все поезда страны.',fx:{hp:12}},
 mint:{n:'Мята с подоконника',d:'После неё ступаешь мягче.',fx:{noise:-15,sight:-8}},
 ivan:{n:'Иван-чай',d:'Бодрит без спешки.',fx:{run:8,free:1}},
 rose:{n:'Шиповник',d:'Вера Штерн одобряет. Говорит, тут хотя бы есть состав.',fx:{heal:25}},
 clove:{n:'С гвоздикой и апельсиновой коркой',d:'Пахнет праздником, на котором всем что-нибудь досталось.',fx:{luck:14}}};
W.tea=function(){K.win('tea','Чай перед дорогой','<p class="note">Одна кружка на одну вылазку. Действует, пока не вернётесь домой.</p><div class="list">'+Object.keys(TEA).map(function(k){var t=TEA[k],on=G.tea&&G.tea.k==k;return '<div class="row'+(on?' on':'')+'"><div><b>'+t.n+'</b><small>'+t.d+'</small><small class="cfx">'+esc(fxs(t.fx))+'</small></div>'+(on?'<span class="dim">в кружке</span>':b('tea:'+k,G.tea?'Перелить':'Налить',0,'am'))+'</div>'}).join('')+'</div>','slim')};
A.tea=function(k){if(!TEA[k])return;G.tea={k:k};GE.dirty();SND.play('pour',.9);setTimeout(function(){SND.play('cup',.7)},2500);U.toast('Чай налит: '+low(fxs(TEA[k].fx)),'good')};

// ---------- обустройство
var HOME={
 garland:{n:'Гирлянда по комнатам',who:'lukich',d:'Лампочки на шнуре от вашей кровати до самой лавки. Возвращаться будет светлее.',rub:60,l:1,fx:{luck:8},say:'Ну вот. А я тридцать лет под одной лампой ходил и думал, что это у меня характер такой.'},
 carpet:{n:'Ковровая дорожка',who:'tikhon',d:'Красная, почти без моли. Тихон уверяет, что музейная.',rub:140,l:0,fx:{noise:-10},say:'Тот самый ковёр! Я же говорил, что продал. Ходи по нему и привыкай ступать тихо.'},
 chair:{n:'Кресло у кровати',who:'lukich',d:'Кресло, лампа и место, где можно подумать о прошедшем дне.',rub:90,parts:4,fx:{xp:8},say:'Садись, не жалей обивку. Человеку надо где-то сидеть и ничего не делать, иначе он ничего и не поймёт.'},
 shelf:{n:'Полка для дорожных вещей',who:'asya',d:'Всё лежит на своих местах, и в рюкзак влезает больше.',rub:60,parts:8,fx:{cap:3},say:'Я подписала каждый ящик! Кроме одного. В одном я сама не знаю что.'},
 table:{n:'Большой стол на кухне',who:'tikhon',d:'Стол, табуретки и лампа пониже. Ужин теперь общий.',rub:160,l:1,fx:{hp:8},say:'За таким столом и суп гуще. Только табуретку у окна не занимать, она моя.'},
 plants:{n:'Зелёный коридор',who:'vera',d:'Три кадки с подорожником и мятой. Перевязка держится лучше.',rub:80,l:1,fx:{heal:12},say:'Подорожник доказанной пользы не имеет. Поливать по вторникам и субботам. Я составила график.'},
 lathe:{n:'Станок в мастерской',who:'asya',d:'Ася собрала его из трёх чужих. Стволы и лезвия правятся сами.',rub:220,parts:12,l:1,fx:{acc:5,mdm:5},say:'Он гудит в ля-бемоль! Это не поломка, я специально так настроила.'},
 books:{n:'Читальня в коридоре',who:'lukich',d:'Два шкафа книг, которые соседи читали и не дочитали. Из каждой торчит закладка.',rub:340,l:1,fx:{xp:10},say:'Я сюда и свою поставил. На девяносто шестой странице там до сих пор трамвайный билет, не вытаскивай.'},
 swing:{n:'Качели из двора',who:'asya',d:'Старые дворовые качели прямо в коридоре. Ася смазала их, и они почти не скрипят.',rub:420,parts:16,fx:{run:6},say:'Мне все говорили, что качели в квартире не нужны. А теперь очередь, и Лука Ильич в ней первый!'},
 vend:{n:'Автомат с газировкой',who:'tikhon',d:'Наливает вишнёвую, а сдачу Тихон честно делит на двоих.',rub:600,parts:10,l:1,fx:{money:12},say:'Автомат мой, стена общая, доход пополам. Это называется деловая жилка, учись.'}};
var HK=Object.keys(HOME);
function hn(){return HK.filter(function(k){return G.home&&G.home[k]}).length}
W.home=function(){var F0=finds(),pn=partsN();K.win('home','Обустройство','<p class="note">Что сделать в квартире. Обновка появится в комнатах, а её польза останется с вами навсегда. Готово '+hn()+' из '+HK.length+'. У вас '+G.money+' ₽, деталей '+pn+', находок '+F0.length+'.</p><div class="list">'+HK.map(function(k){var h=HOME[k],on=G.home&&G.home[k],c=[h.rub+' ₽'];if(h.parts)c.push(h.parts+' '+pl(h.parts,'деталь','детали','деталей'));if(h.l)c.push(F0[0]?'находка: '+low(IT[F0[0].id].n):'любая находка из слоя');
 var no=G.money<h.rub||pn<(h.parts||0)||F0.length<(h.l||0);return '<div class="row'+(on?' on':'')+'"><div><b>'+h.n+'</b><small>'+esc(h.d)+'</small><small class="cfx">'+esc(fxs(h.fx))+'</small>'+(on?'':'<small class="cst">'+esc(c.join(' · '))+'</small>')+'</div>'+(on?'<span class="dim">готово</span>':b('home:'+k,'Сделать',no,'am'))+'</div>'}).join('')+'</div>','slim')};
A.home=function(k){var h=HOME[k],F0=finds();if(!h||G.home&&G.home[k]||T.busy||G.money<h.rub||partsN()<(h.parts||0)||F0.length<(h.l||0))return;
 G.money-=h.rub;if(h.parts)partsTake(h.parts);if(h.l)drop1(F0[0]);(G.home||(G.home={}))[k]=1;GE.dirty();build(k)};
// 200 ₽ за обжитую квартиру и памятка друга: выдаются до реплик, поэтому не теряются
function wrote(t){return G.log.some(function(l){return l[1]==t})}
function allDone(){var t='Квартира обжита целиком. Соседи скинулись и вернули мне 200 ₽.';if(hn()<HK.length||G.flags.homeAll&&wrote(t))return 0;G.flags.homeAll=1;G.money+=200;jrn(t);return 1}
function keepsake(k){var L=LOVE[k],t=CH[k].n+' и я теперь друзья. На память: '+low(IT[L.m].n)+'.';if(hrt(k)<6||wrote(t))return 0;put1(newItem(L.m));jrn(t);return 1}
function owed(){var r=[];Object.keys(LOVE).forEach(function(k){if(keepsake(k))r.push('Памятка: '+IT[LOVE[k].m].n)});if(allDone())r.push('Соседи вернули 200 ₽ за обжитую квартиру');if(r.length){save();r.forEach(function(t){U.toast(t,'good')})}}
async function build(k){var h=HOME[k];U.close();T.busy++;try{SND.play('nail',.9);var x=H.x,y=H.y;await toBase(1);T.busy=Math.max(1,T.busy);if(!M.b[y*M.w+x]&&!M.units.some(function(u){return u!==H&&u.x==x&&u.y==y})){H.x=H.fx=x;H.y=H.fy=y;relight(1);camTo(H,1)}
 U.toast(h.n+': готово. '+fxs(h.fx),'good');jrn('В квартире обновка: '+low(h.n)+'.');var al=allDone();save();await say(talker(h.who),talker(h.who)==h.who?h.say:'Хорошо стало. Прямо как у людей.');
 if(al)await say('lukich','Погоди, не уходи. Я тут сорок лет живу, а только сейчас заметил, что у нас дом.')}finally{T.busy=Math.max(0,T.busy-1)}U.hud();save()}
function jrn(t){G.log.push([G.day,t])}
function light(M,x,y,c,r,z){M.lights.push({x:x,y:y,c:c,r:r,z:z})}
var gb0=genBase;genBase=function(){var M=gb0(),h=G&&G.home||{},P=function(n,x,y,f,o){return M.put(n,x,y,f,o)};
 M.props.forEach(function(p){if(p.n=='stove'){p.act='tea';p.lb='Чайник: чай перед дорогой'}});
 P('schemeboard',17,7,0,{act:'home',lb:'Доска: обустройство квартиры'});
 if(h.chair){var bx=M.props.filter(function(p){return p.n=='boxes'&&p.x==1&&p.y==3})[0];if(bx)M.rem(bx);P('armchair',1,3,1);P('floorlamp',1,4);light(M,2,4,[1.1,.7,.34],3.5,1.4)}
 if(h.shelf)P('shelf',6,7,0);
 if(h.table){P('chair',3,13);P('chair',6,13);P('chair',5,14);light(M,4.5,13,[1.25,.85,.45],4.5,1.7)}
 if(h.plants){P('plant',8,9);P('plant',11,9);P('plant',16,9)}
 if(h.lathe){P('machine',15,3);light(M,15,3,[1,.62,.25],3.5,1.4)}
 if(h.books){var b2=M.props.filter(function(p){return p.n=='boxes'&&p.x==24&&p.y==7})[0];if(b2)M.rem(b2);P('books',21,7);P('books',23,7)}
 if(h.swing)P('swing',17,9);
 if(h.vend){P('vending',10,7);light(M,10,8,[.45,.8,.85],3,1.3)}
 if(h.carpet)for(var x=2;x<24;x++)M.f[M.i(x,8)]='f_carpet';
 if(h.garland){M.garl=1;for(x=3;x<25;x+=4)light(M,x,1,[1,.66,.3],3.2,1.9)}
 M.D=M.bfs(3,8);return M};
// лампочки на шнуре рисуются вместе со стеной, на которой висят
var BC=[[1,.72,.3],[1,.45,.3],[.45,.85,.8]],dw0=dWall;dWall=function(x,y,i){dw0(x,y,i);if(!M.garl||!M.base||y||x<1||x>25||M.hh[i]<1.6)return;var a=Math.min(1,M.sv[i]*1.5),sk=1-M.rv[i],p=null,n=8;for(var k=0;k<=n;k++){var u=k/n,z=2.02-.2*Math.sin(Math.PI*u),q=iso(x-.5+u,y+.2,z);if(p)R.line(p[0],p[1],q[0],q[1],1.6,[.06,.07,.06],.9*a);if(k%4==2){var c=BC[(x*2+(k>>2))%3],g=.8+.2*Math.sin(performance.now()/900+x*2+k);R.blob(q[0],q[1]+4,30,30,c,.5*a*g,1,sk);R.blob(q[0],q[1]+4,6,7.5,[Math.min(1,c[0]*1.2),Math.min(1,c[1]*1.2),Math.min(1,c[2]*1.2)],a,0,sk)}p=q}};

// ---------- подарки и памятки
function keep(id,n,ico,fx,d){IT[id]={id:id,n:n,k:'g',sl:'x',ic:ico,fx:fx,price:1,d:d,keep:1}}
keep('m_luk','Карточка с птицей','l_photo',{scout:2,luck:10},'На обороте рукой Луки Ильича: «Соседу. Чтобы было куда вернуться».');
keep('m_asya','Катушка на удачу','coil',{rdm:8,ap1:1},'Ася намотала её сама и просит не спрашивать, сколько там витков.');
keep('m_tikh','Первый рубль Тихона','x_gto',{money:20,cap:2},'С него началась лавка. Тихон отдал его и сразу пожалел, но виду не подал.');
keep('m_vera','Рецепт без подписи','patch',{heal:25,hp:8},'«Отдых, чай, соседи. Принимать ежедневно». Почерк Веры.');
keep('m_rita','Точильный камень Риты','l_stone',{mdm:12,amb:15},'Сточен с одного края за одиннадцать лет.');
keep('m_marta','Жетон без номера','l_key',{arm:1,sight:-12},'Номер Марта спилила сама. Говорит, без него легче дышать.');
var LOVE={
 lukich:{m:'m_luk',L:['l_photo','l_watch','l_ink'],y:['Ты смотри. Рамка кадра ровная, а смотреть хочется за край. Поставлю на полку, где раньше стояло пусто.','Это ж надо. Такая вещь, и мне. Я её протру и рядом с Олиной карточкой положу.','Балуешь старика. Я вечером под красной лампой ещё погляжу, при ней всё честнее.'],o:'Спасибо, сосед. Пристрою. В хозяйстве всё живое, если к нему с уважением.',g:'Вот, держи и ты. Я птицу тогда всё-таки снял, пока она пела. На карточке не слышно, а я слышу.'},
 asya:{m:'m_asya',L:['l_bulb','l_cube','l_chip','l_gear'],y:['Стой, не дыши. Оно работает! Я не знаю что делает, но работает!','Мне сегодня же нужны отвёртка, ночь и чтобы никто не звал ужинать.','Ты понимаешь, что так не бывает? Конечно понимаешь. Ты же это {принёс|принесла}.'],o:'О! Разберу. То есть спасибо! Но разберу.',g:'Я тоже кое-что сделала. Это катушка. Она ни для чего. Ну, для того, чтобы ты {вернулся|вернулась}.'},
 tikhon:{m:'m_tikh',L:['l_key','l_stone','l_ticket'],y:['Это мне? Без сдачи? Погоди, я сяду.','Продавать не буду. Нет, буду. Нет. Поставлю на витрину с табличкой «Не продаётся», пусть мучаются.','Ты мне репутацию испортишь. Скажут, Тихону вещи дарят.'],o:'Ценю. Сколько стоит, говорить не буду, чтоб не портить момент.',g:'Ладно. Только никому. Это мой первый рубль. Он приносит деньги, а я уже не бедствую.'},
 vera:{m:'m_vera',L:['l_heart','l_book','l_knot'],y:['Это не по протоколу. Я оформлю как личное.','Семь лет мне приносили только акты. Спасибо. Я не знаю, что в таких случаях говорят.','Поставлю в кабинете. Если спросят, скажу, что это прибор.'],o:'Благодарю. Когда пациент думает о враче, это хороший признак.',g:'Я выписала вам рецепт. Без печати и без подписи. Зато это первый, под которым мне не стыдно.',no:{l_chip:'Имплант со спиленным номером. Я этого не видела, вы этого не приносили. Уберите, пожалуйста.'}},
 rita:{m:'m_rita',L:['l_stone','l_heart','l_spoon','l_oar'],y:['Матвей такие таскал из каждой ходки. Полный подоконник был. Пусть и у меня будет.','Красиво. Бесполезно и красиво. Ты делаешь успехи.','Ну всё, теперь я обязана прикрывать тебя бесплатно.'],o:'В хозяйстве сгодится. Хотя бы дверь подпереть.',g:'На. Одиннадцать лет он со мной ходил. Нож у тебя тупой, смотреть больно.'},
 marta:{m:'m_marta',L:['l_disk','l_stamp','l_book'],y:['Раньше я такое изымала под расписку. А получать, оказывается, приятно.','Я не умею принимать подарки. Стою и жду, когда попросят расписаться.','Спасибо. Поставлю там, где раньше лежал табельный.'],o:'Принято. То есть спасибо.',g:'Мой жетон. Номера на нём больше нет. Патрули его узнают и не хотят связываться.'}};
function hrt(k){return Math.min(6,G.fr&&G.fr[k]||0)}
function hearts(k){var n=hrt(k),s='';for(var i=0;i<3;i++)s+='<i class="'+(n>=i*2+2?'f':n>i*2?'h':'')+'"></i>';return '<span class="hrt" role="img" aria-label="Дружба: '+n/2+' из 3">'+s+'</span>'}
function giftOk(k){return !!LOVE[k]&&hrt(k)<6&&(G.gd||{})[k]!==G.day&&finds().length>0}
var GK=null;
W.gift=function(k){if(k)GK=k;var s={},L=finds().filter(function(i){return s[i.id]?0:s[i.id]=1}),kn=(G.gk||{})[GK]||{};K.win('gift','Подарок: '+esc(CH[GK].n),'<div class="gfh">'+port(GK)+'<div>'+hearts(GK)+'<p class="note">Один подарок в день. Любимая вещь радует вдвое сильнее, вкусы придётся угадывать.</p></div></div><div class="list">'+L.map(function(i){var t=IT[i.id],r=kn[i.id];return '<div class="row"><div class="it" data-id="'+i.id+'">'+img(ic(i.id))+'</div><div><b>'+esc(t.n)+'</b><small>'+(r==2?'Любимое':r==1?'Понравилось':r==-1?'Не возьмёт':'Ещё не дарили')+' · продать можно за '+K.sp(i)+' ₽</small></div>'+b('gift:'+i.id,'Подарить',r==-1,'am')+'</div>'}).join('')+'</div>','slim')};
A.gift=function(id){var i=finds().filter(function(x){return x.id==id})[0];if(!i||!giftOk(GK)||T.busy)return;U.close();present(GK,i)};
async function present(k,i){var L=LOVE[k],id=i.id,kn=((G.gk||(G.gk={}))[k]||(G.gk[k]={}));T.busy++;try{if(L.no&&L.no[id]){kn[id]=-1;await say(k,L.no[id]);return}
 var lv=L.L.indexOf(id)>=0,h0=hrt(k),n=(G.gn||(G.gn={}))[k]||0;drop1(i);kn[id]=lv?2:1;(G.gd||(G.gd={}))[k]=G.day;(G.fr||(G.fr={}))[k]=Math.min(6,h0+(lv?2:1));SND.play(lv?'find':'cloth');if(lv)G.gn[k]=n+1;var ks=keepsake(k);save();await say(k,lv?L.y[n%L.y.length]:L.o);
 if(ks){await say(k,L.g);U.toast('Памятка: '+IT[L.m].n+'. '+fxs(IT[L.m].fx),'lvl')}
 else U.toast((lv?'Любимая вещь. ':'')+'Дружба: '+String(hrt(k)/2).replace('.',',')+' из 3','good')}finally{T.busy=Math.max(0,T.busy-1);save();U.hud()}}

// ---------- фотоаппарат
var AK='iznanka_album',MAX=24,AL=null,CAMO=null;
function album(){if(!AL){try{AL=JSON.parse(localStorage.getItem(AK))||[]}catch(e){AL=[]}}return AL}
function keepAl(){try{localStorage.setItem(AK,JSON.stringify(AL));return true}catch(e){return false}}
function props(S,n){return S.p.filter(function(p){return n.indexOf(p.n)>=0})}
function away(){return !M.base}
var ASK=[
 {id:'swing',who:'lukich',t:'качели, на которых никого',h:'Качели бывают во дворах.',ok:function(S){return away()&&props(S,['swing']).length},r:['fixage',2],say:'Качаются. Ветра нет, а они качаются. Хорошая карточка. Вот тебе фиксаж, проявляй своё.'},
 {id:'relay',who:'asya',t:'горящий ретранслятор',h:'Включите ретранслятор и снимите его.',ok:function(S){return away()&&S.p.some(function(p){return p.relay&&p.on})},r:['parts',8],say:'Смотри, какой у неё свет! Тёплый! Я в дипломе так и писала, а мне сказали, что «тёплый» не единица измерения.'},
 {id:'sleep',who:'vera',t:'обитателя слоя, который вас не заметил',h:'Не ближе и не дальше: шагов с шести, пока враг спокоен.',ok:function(S){return S.u.some(function(u){return u.team&&!u.al&&dist(u,H)<=7})},r:['stim',2],say:'Пульс ровный, поза спокойная. Они ведь просто живут там. В наших отчётах об этом ни строки.'},
 {id:'kiosk',who:'tikhon',t:'ларёк, кассу или автомат: хочет знать, почём у них',h:'Метро, мостки, дворы, институт.',ok:function(S){return away()&&props(S,['kiosk','booth','vending']).length},r:['₽',130],say:'Пирожок семь копеек! Семь! Я тут душу продаю по сто двадцать, а у них пирожок семь копеек.'},
 {id:'self',who:'lukich',t:'вас самих на скамейке, диване или у качелей',h:'Встаньте рядом и поймайте в кадр себя и скамейку.',ok:function(S){return away()&&S.h&&props(S,['bench','subbench','sofa','armchair','swing']).some(function(p){return Math.hypot(p.cx-H.fx,p.cy-H.fy)<2.6})},r:['medkit',2],say:'Вышел{|а}. Видишь? На моей плёнке стул пустой, а на твоей вот {он ты|она ты}, целиком. Я же говорил, дело в плёнке.'},
 {id:'two',who:'rita',t:'двоих противников в одном кадре, и чтобы оба вас не видели',h:'Найдите место повыше или подальше.',ok:function(S){return S.u.filter(function(u){return u.team&&!u.al}).length>1},r:['frag',2],say:'Двое, и ни один не обернулся. Матвей бы сказал: «Соколова, учись». Учусь.'},
 {id:'safe',who:'tikhon',t:'сейф, пока он закрыт',h:'Сначала снимок, потом содержимое.',ok:function(S){return S.p.some(function(p){return (p.safe||p.n=='safe')&&!p.done})},r:['₽',170],say:'Закрытый сейф. Самая красивая вещь на свете. Внутри может быть всё, что хочешь.'},
 {id:'sketch',who:'asya',t:'вещь, которую не дорисовали',h:'Серые наброски мебели стоят в комнатах, где слой ещё не решил, что тут будет.',ok:function(S){return away()&&props(S,['sketchcube','sketchtall']).length},r:['coil',1],say:'Видишь штриховку? Слой думает! Он набросал и думает, шкаф это или холодильник. Как я его понимаю.'},
 {id:'desk',who:'marta',t:'рабочий стол, за которым никого нет',h:'Кабинеты есть в институте, клинике и квартирах.',ok:function(S){return away()&&props(S,['desk']).length&&!S.u.length},r:['flash',2],say:'Мой был такой же. Я каждое утро ровняла стопку бумаг. Теперь пусть лежит криво.'},
 {id:'home',who:'lukich',t:'вас с кем-нибудь из соседей, дома',h:'В кадре должны быть вы и сосед.',ok:function(S){return M.base&&S.h&&S.u.some(function(u){return u.npc&&Math.hypot(u.fx-H.fx,u.fy-H.fy)<4})},need:6,r:['gear',3],say:'Вот эту я в рамку. Сорок лет снимал чужих людей, а тут, гляди, свои.'}];
function ph(){return G.ph||(G.ph={})}
function open3(){var d=ASK.filter(function(a){return ph()[a.id]==2}).length;return ASK.filter(function(a){return !ph()[a.id]&&npcHere(a.who)&&d>=(a.need||0)}).slice(0,3)}
function ready(k){return ASK.filter(function(a){return a.who==k&&ph()[a.id]==1})}
function shotNow(a){return a.r[0]=='₽'?a.r[1]+' ₽':a.r[0]=='gear'?'редкая вещь':IT[a.r[0]].n+(a.r[1]>1?' ×'+a.r[1]:'')}
var FILM=[['Цветная',null],['Тёплая',function(r,g,b){return [r*1.08+10,g*.98+4,b*.8]}],['Чёрно-белая',function(r,g,b){var l=r*.32+g*.56+b*.12;l=(l-110)*1.12+116;return [l+3,l,l-5]}]];
function canCam(){return G&&G.flags.cam&&M&&H&&!H.dead&&T.mode!='c'&&!T.busy&&!T.over&&!T.want&&!UI.busy()&&!V.cine&&!(window.CALM&&CALM.on())}
function camOpen(){if(CAMO)return;if(!G||!G.flags.cam)return;if(!canCam()){if(T.mode=='c')U.toast('В бою не до снимков','bad');return}
 if(window.FREE)FREE.stop();U.tipOff();var e=el('cam');if(!e){e=document.createElement('div');e.id='cam';document.body.appendChild(e);wire(e)}
 var q=open3();CAMO={z:V.cam.z,p:new Map(),t:performance.now()};document.body.classList.add('cam');e.hidden=false;
 e.innerHTML='<div class="vf"><i></i><i></i><i></i><i></i><u></u></div><div class="cq">'+(q.length?q.map(function(a){return '<p data-q="'+a.id+'"><b>'+esc(CH[a.who].n)+'</b> просит '+esc(a.t)+'</p>'}).join(''):'<p>Просьб нет. Снимайте для себя.</p>')+'</div><div class="cb"><button data-c="film">'+FILM[G.film||0][0]+'</button><button data-c="shot" class="am">Снять</button><button data-c="album">Альбом</button><button data-c="x">Убрать</button></div><small class="ch">'+(MOB?'Ведите пальцем, чтобы навести. Двумя — приблизить':'Ведите мышью, чтобы навести. Колесо — ближе и дальше. Пробел — снять. Просьба загорится, когда нужное в кадре')+'</small>';
 requestAnimationFrame(camTick)}
function camShut(){if(!CAMO)return;V.cam.z=CAMO.z;V.cam.free=0;CAMO=null;document.body.classList.remove('cam');el('cam').hidden=true;U.hud()}
function camTick(){if(!CAMO)return;if(!M||!H||T.mode=='c'||T.want||T.over||T.busy){camShut();return}if(performance.now()-(CAMO.s||0)>200){CAMO.s=performance.now();var S=scan();open3().forEach(function(a){var n=document.querySelector('#cam [data-q="'+a.id+'"]');if(n)n.className=a.ok(S)?'on':''})}requestAnimationFrame(camTick)}
function vf(){return document.querySelector('#cam .vf').getBoundingClientRect()}
function scan(){var r=vf(),S={u:[],p:[],h:0};function inn(x,y,z){var s=cell2scr(x,y,z);return s[0]>r.left+6&&s[0]<r.right-6&&s[1]>r.top+6&&s[1]<r.bottom-6}
 M.units.forEach(function(u){if(u.dead||u.gone)return;if(u===H){S.h=inn(u.fx,u.fy,.8)?1:0;return}if((u.seen||u.npc&&!u.evu)&&inn(u.fx,u.fy,.6))S.u.push(u)});
 M.props.forEach(function(p){if(p.gone||p.hide||!(p.sv>.3)||p.rvv!=null&&p.rvv<.3)return;if(inn(p.cx,p.cy,.3))S.p.push(p)});return S}
function pan(dx,dy){var c=V.cam;if(!c.free){c.free=1;c.tx=c.x;c.ty=c.y}var h=isoH(H.fx,H.fy,.7);c.tx=Math.max(h[0]-620,Math.min(h[0]+620,c.tx-dx/c.z));c.ty=Math.max(h[1]-420,Math.min(h[1]+420,c.ty-dy/c.z))}
function zoom(k){V.cam.z=Math.max(.5,Math.min(2.1,V.cam.z*k))}
function wire(e){
 e.addEventListener('pointerdown',function(v){if(!CAMO||v.target.closest('button'))return;CAMO.p.set(v.pointerId,[v.clientX,v.clientY]);try{e.setPointerCapture(v.pointerId)}catch(x){}});
 e.addEventListener('pointermove',function(v){if(!CAMO||!CAMO.p.has(v.pointerId))return;var P=CAMO.p,o=P.get(v.pointerId),n=[v.clientX,v.clientY];if(P.size==1)pan(n[0]-o[0],n[1]-o[1]);else{var q=null;P.forEach(function(a,k){if(k!=v.pointerId)q=a});var d0=Math.hypot(o[0]-q[0],o[1]-q[1])||1,d1=Math.hypot(n[0]-q[0],n[1]-q[1])||1;zoom(d1/d0)}P.set(v.pointerId,n)});
 ['pointerup','pointercancel'].forEach(function(t){e.addEventListener(t,function(v){if(CAMO)CAMO.p.delete(v.pointerId)})});
 e.addEventListener('wheel',function(v){zoom(v.deltaY>0?.92:1.09)},{passive:true});
 e.addEventListener('click',function(v){var c=v.target.closest('[data-c]');if(!c||!CAMO)return;c=c.dataset.c;if(c=='shot')shoot();else if(c=='x')camShut();else if(c=='album'){camShut();U.open('album')}else if(c=='film'){G.film=((G.film||0)+1)%FILM.length;v.target.textContent=FILM[G.film][0];SND.play('ui')}})}
function shoot(){if(!CAMO||CAMO.b&&performance.now()-CAMO.b<700)return;CAMO.b=performance.now();var L=album();var full=L.length>=MAX;
 var r=vf(),S=scan(),g=el('gl'),k=g.width/innerWidth,c=document.createElement('canvas');c.width=480;c.height=320;var x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(g,r.left*k,r.top*k,r.width*k,r.height*k,0,0,480,320);
 var f=FILM[G.film||0][1];if(f){var D=x.getImageData(0,0,480,320),d=D.data;for(var i=0;i<d.length;i+=4){var o=f(d[i],d[i+1],d[i+2]);d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2]}x.putImageData(D,0,0)}
 var done=open3().filter(function(a){return a.ok(S)}),nm=[];S.u.forEach(function(u){var n=u.npc&&CH[u.k]?X(CH[u.k].n):X(u.n||'');if(n&&nm.indexOf(n)<0)nm.push(n)});
 var P={i:c.toDataURL('image/jpeg',.8),n:X(M.base?'Дом':M.c0.n),d:G.day,c:done[0]?X(done[0].t):nm.slice(0,2).join(', ')||(S.h?X(CH.me.n):'')};
 if(full){if(!done.length){U.toast('Альбом полон: уберите лишние снимки','bad');return}U.toast('Альбом полон: снимок уйдёт соседу, в альбом не попал','bad')}else{L.unshift(P);if(!keepAl()){L.shift();U.toast('В браузере кончилось место для снимков','bad');return}}
 done.forEach(function(a){ph()[a.id]=1});if(done.length){if(M.base)save();else save('',0)}
 SND.play('shutter',.8);var e=el('cam'),fl=document.createElement('div');fl.className='fl';e.appendChild(fl);var pr=document.createElement('div');pr.className='pr';pr.innerHTML='<img alt="" src="'+P.i+'"><b>'+esc(P.n)+'</b><small>'+(done.length?'Снимок для просьбы: '+esc(CH[done[0].who].n)+'. Покажите дома':esc(P.c))+'</small>';e.appendChild(pr);setTimeout(function(){fl.remove()},500);setTimeout(function(){pr.remove()},done.length?3200:1900);
 var q=open3();if(done.length)document.querySelector('#cam .cq').innerHTML=q.map(function(a){return '<p data-q="'+a.id+'"><b>'+esc(CH[a.who].n)+'</b> просит '+esc(a.t)+'</p>'}).join('')||'<p>Все просьбы сняты.</p>';if(M.base){marks()}}
var BIG=null;
W.album=function(){if(U.win()!='album')BIG=null;var L=album(),q=open3(),rd=ASK.filter(function(a){return ph()[a.id]==1}),dn=ASK.filter(function(a){return ph()[a.id]==2}).length;
 if(BIG!=null&&L[BIG]){var p=L[BIG];K.win('album','Альбом','<div class="phb"><img alt="" src="'+p.i+'"><p><b>'+esc(p.n)+'</b> · день '+p.d+(p.c?'<br>'+esc(p.c):'')+'</p><div class="btns">'+b('phx','Назад')+b('phs:'+BIG,'Сохранить картинку')+b('phd:'+BIG,U._phd===BIG?'Точно убрать?':'Убрать из альбома')+'</div></div>','paper');return}BIG=null;
 K.win('album','Альбом','<div class="phq"><p class="note">Просьбы соседей: выполнено '+dn+' из '+ASK.length+'. Снимайте «Сменой»'+(MOB?', кнопка с фотоаппаратом':', клавиша P')+'.</p>'+rd.map(function(a){return '<p class="ok"><b>'+esc(CH[a.who].n)+'</b>: '+esc(a.t)+'. Снято, покажите дома.</p>'}).join('')+q.map(function(a){return '<p><b>'+esc(CH[a.who].n)+'</b>: '+esc(a.t)+'. <i>'+esc(a.h)+'</i> За снимок: '+esc(low(shotNow(a)))+'.</p>'}).join('')+'</div>'+(L.length?'<div class="phg">'+L.map(function(p,i){return '<button data-a="ph:'+i+'" style="--r:'+((i*37%5)-2)+'deg"><img alt="" src="'+p.i+'"><span>'+esc(p.n)+'</span></button>'}).join('')+'</div><p class="note">Снимков '+L.length+' из '+MAX+'.</p>':'<p class="note">Пока ни одного снимка.</p>'),'paper')};
A.ph=function(i){BIG=+i;U._phd=null};A.phx=function(){BIG=null;U._phd=null};A.phd=function(i){if(U._phd!==+i){U._phd=+i;return}album().splice(+i,1);keepAl();BIG=null;U._phd=null};
A.phs=function(i){var p=album()[+i];if(!p)return;var a=document.createElement('a');a.href=p.i;a.download='iznanka-'+p.d+'-'+(+i+1)+'.jpg';document.body.appendChild(a);a.click();a.remove()};
A.album=function(){BIG=null;U.open('album')};
var lg0=W.log;W.log=function(){lg0();if(!G.flags.cam)return;var d=document.createElement('div');d.className='btns wbt';d.innerHTML=b('album','Альбом · '+album().length,0,'am');el('wb').insertBefore(d,el('wb').firstChild)};
U.TUT.cozy=['Квартира ваша','Доска в коридоре подскажет, что здесь можно сделать. Чайник на кухне: одна кружка помогает всю вылазку. Находки из слоёв можно дарить соседям.'];
async function giveCam(){await say('lukich','Погоди, сосед. На моих карточках ты не выходишь, это мы проверили. А вот наоборот мы не пробовали.');await say(null,'Он снимает с гвоздя «Смену» в потёртом чехле и вешает её вам на шею.');await say('lukich','Снимай ты. Что увидишь, то и снимай. Я туда уже не дойду, а посмотреть хочется. Да и всем хочется, они просто стесняются просить.');
 G.flags.cam=1;jrn('Лука Ильич отдал мне «Смену». Соседи просят снимки из слоёв, список в альбоме.');U.toast(MOB?'Фотоаппарат: кнопка справа вверху':'Фотоаппарат: клавиша P','good');btns();save()}
async function deliver(k){var L=ready(k);for(var n=0;n<L.length;n++){var a=L[n];ph()[a.id]=2;if(a.r[0]=='₽')pay(a.r[1],CH[k].n);else if(a.r[0]=='gear'){var i=GE.mk(anyG(),a.r[1]);i.fixd=1;put1(i);U.toast('Получено: '+IT[i.id].n,'good')}else give(a.r[0],a.r[1]);await say(k,a.say)}save()}
function anyG(){var L=GE.GIDS.concat(GE.XIDS),h={};all().concat(GE.worn()).forEach(function(i){h[i.id]=1});var F=L.filter(function(i){return !h[i]});return pick(Math.random,F.length?F:L)}

// ---------- разговоры
function wantCam(){var f=G.flags;return !f.cam&&(f.photo||f.end||f.ch2)&&!f.homeTalk}
var mk0=marks;marks=function(){mk0();if(!M||!M.base)return;M.units.forEach(function(u){u.cz=0;if(u.npc&&!u.mark&&(u.k=='lukich'&&wantCam()||ready(u.k).length)){u.mark=1;u.cz=1}})};
var tk0=talk;talk=async function(k){if(!M||!M.base||window.FAST)return tk0.apply(this,arguments);var u=M.units.filter(function(q){return q.k==k&&q.npc})[0],quest=u&&u.mark&&!u.cz;
 if(k=='lukich'&&wantCam()&&(!quest||G.step=='end')){await giveCam();return}
 if(!quest&&ready(k).length){await deliver(k);return}
 var r=await tk0.apply(this,arguments);if(quest||!M||!M.base||M.over||!giftOk(k)||!settled())return r;
 if(await ask(['Подарить что-нибудь из слоя','До встречи'])==0){U.open('gift',k)}return r};
var tb0=toBase;toBase=async function(){if(G&&G.tea&&G.tea.r)G.tea=null;GE.dirty();var r=await tb0.apply(this,arguments);btns();if(G&&M&&M.base&&!T.busy)owed();if(G&&G.trio&&M&&M.base&&settled()&&!T.busy&&!window.FAST){await say(null,'Соседи ждали вас с вылазки и не разошлись. Возьмите одно.');await trioHome()}if(M&&M.base&&settled()&&!T.busy&&!window.FAST)U.tut('cozy');return r};
var sr0=startRun;startRun=async function(){if(!T.starting&&G&&G.tea)G.tea.r=1;var r=await sr0.apply(this,arguments);btns();if(G&&G.tea&&G.tea.r&&M&&!M.base)U.toast('Чай с собой: '+low(fxs(TEA[G.tea.k].fx)),'good');return r};
var bd0=W.board;W.board=function(){bd0();if(!settled())return;var p=document.createElement('p');p.className='note';p.innerHTML=G.tea?'Чай налит: '+esc(low(TEA[G.tea.k].n))+'. '+esc(fxs(TEA[G.tea.k].fx))+'.':'Чай ещё не налит. Чайник на кухне: кружка помогает всю вылазку.';el('wb').appendChild(p)};

// ---------- одно из трёх
function offers3(){var L=[['lukich','Капля на дорожку','fixage',2],['asya','Горсть деталей','parts',6],['tikhon','Вещь с прилавка','gear',2]];if(npcHere('vera'))L.push(['vera','Из шкафчика','medkit',1]);if(npcHere('rita'))L.push(['rita','Чтобы не скучали','frag',2]);if(npcHere('marta'))L.push(['marta','Со старой службы',pick(Math.random,GE.DIDS),1]);
 L=L.filter(function(x){return npcHere(x[0])}).sort(function(){return Math.random()-.5}).slice(0,3);return L.map(function(x){var i=x[2]=='gear'?GE.mk(anyG(),2):newItem(x[2],x[3]);if(x[2]=='gear')i.fixd=1;return {k:x[0],t:x[1],i:i}})}
var rs0=U.result;U.result=function(ok,why){var p=rs0.apply(this,arguments);if(window.FAST||!ok||why!='Вылазка удалась'||!settled())return p;var O=offers3(),rk=el('rok');if(!O.length||!rk)return p;G.trio=O;
 var d=document.createElement('div'),got=0,ask1=0;d.className='trio';d.innerHTML='<h3>Соседи встречают. Возьмите одно</h3><div>'+O.map(function(o,n){var t=IT[o.i.id];return '<button data-n="'+n+'">'+port(o.k)+'<span><b>'+esc(t.n)+(o.i.q>1?' ×'+o.i.q:'')+'</b><small>'+esc(t.fx?fxs(GE.own(o.i)):t.d)+'</small><em>'+esc(CH[o.k].n)+'</em></span>'+img(ic(o.i.id),'ti')+'</button>'}).join('')+'</div>';rk.before(d);U.soft(d);
 d.onclick=function(v){var c=v.target.closest('button');if(!c||got)return;got=1;var o=O[+c.dataset.n];G.trio=null;put1(o.i);SND.play('find');d.classList.add('done');c.classList.add('on');d.querySelector('h3').textContent='Ваше: '+X(IT[o.i.id].n);save('',1)};
 // дверь домой не закрывает выбор случайно: первое нажатие напоминает
 rk.addEventListener('click',function(e){if(got)return;if(ask1){G.trio=null;return}ask1=1;e.stopImmediatePropagation();d.classList.add('call');d.querySelector('h3').textContent='Сначала возьмите одно. Или уходите так, никто не обидится';d.scrollIntoView&&d.scrollIntoView({block:'nearest'})},true);return p};

// закрыли игру прямо на итогах: соседи предложат то же самое дома
async function trioHome(){var O=(G.trio||[]).filter(function(o){return o&&CH[o.k]&&o.i&&IT[o.i.id]});if(!O.length){G.trio=null;return}
 T.busy++;try{var a=await ask(O.map(function(o){return CH[o.k].n+': '+low(IT[o.i.id].n)+(o.i.q>1?' ×'+o.i.q:'')}).concat('Спасибо, ничего не нужно'));G.trio=null;if(O[a]){put1(O[a].i);SND.play('find');U.toast('Получено: '+IT[O[a].i.id].n,'good')}}finally{T.busy=Math.max(0,T.busy-1)}save()}

// ---------- кнопки и клавиши
function btns(){var on=!!(G&&G.flags&&G.flags.cam);['bcam','ncam'].forEach(function(i){var e=el(i);if(e)e.hidden=!on})}
(function(){var n=document.createElement('button');n.id='ncam';n.hidden=true;n.innerHTML=MOB?'Альбом':'<kbd>P</kbd>Снимок';n.onclick=function(e){e.stopPropagation();SND.play('ui');n.blur();if(MOB){if(!T.busy&&!UI.busy())U.open('album')}else camOpen()};el('nav').insertBefore(n,el('nav').lastElementChild)})();
var by0=U.busy;U.busy=function(){return !!CAMO||by0()};
addEventListener('keydown',function(e){if(CAMO){if(e.code=='KeyP'||e.code=='Escape')camShut();else if(e.code=='Space'||e.code=='Enter'){if(!e.repeat)shoot()}else if(!/^(F\d+|Arrow)/.test(e.code)&&!e.ctrlKey&&!e.metaKey){}else if(/^Arrow/.test(e.code)){var s=26;pan(e.code=='ArrowLeft'?s:e.code=='ArrowRight'?-s:0,e.code=='ArrowUp'?s:e.code=='ArrowDown'?-s:0)}else return;e.preventDefault();e.stopImmediatePropagation();return}
 if(e.code=='KeyP'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&canCam()){camOpen();e.preventDefault();e.stopImmediatePropagation()}},true);
window.COZY={TEA:TEA,HOME:HOME,LOVE:LOVE,ASK:ASK,cam:camOpen,shut:camShut,shoot:shoot,scan:scan,album:album,open3:open3,btns:btns,on:function(){return !!CAMO},
 // прибавка к свойствам снаряжения (зовёт gear.js)
 add:function(S){function p(o){for(var k in o)S[k]=(S[k]||0)+o[k]}if(!G)return;if(G.home)HK.forEach(function(k){if(G.home[k])p(HOME[k].fx)});if(G.tea&&TEA[G.tea.k])p(TEA[G.tea.k].fx)}};
})();
