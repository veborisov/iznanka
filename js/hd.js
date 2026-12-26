// Фигурки высокой чёткости: масштаб атласа (ATK) и удвоенные кадры. Скорость шага прежняя, ноги не скользят; старые атласы работают как раньше
'use strict';
var HD={BF:{idle:6,walk:8,run:8,sneak:8,shoot:4,melee:7,punch:5,hit:3,die:8,cshoot:3,prone:1,pshoot:3,crawl:6,use:4,talk:8,fix:6,cast:4}};
HD.m=function(at,an){var A=ATL[at]&&ATL[at][an],b=HD.BF[an];return A&&b&&window.ATK&&ATK[at]?Math.max(1,(A[0]||[]).length/b):1};
FPS.idle=3.6;
(function(){var _f=frameOf,GP={walk:1,run:1,sneak:1,crawl:1};
 frameOf=function(u,t){var f=_f(u,t),m=HD.m(u.at,f.an);
  // «чинит»: вставание по кругу не крутим — присел, повозился, встал
  if(f.an=='fix'&&u.npc){var F=ATL[u.at].fix,R0=F[u.dir]||F[0],c=R0.length,s=jobT(u,t),j=s<.2?0:s>5.75?c-1:1+Math.floor((s-.2)*3)%(c-2);return{an:'fix',k:j,fr:R0[j]}}
  if(m==1)return f;var A=ATL[u.at][f.an],L=A[u.dir]||A[0],n=L.length,b=n/m,p;
  if(u.dead)p=Math.min(b-.01,Math.max(0,(t-(u.dt||0))/1000*FPS.die));
  else if(GP[f.an]&&u.gp!=null&&window.FX&&FX.lt&&!FAST)p=u.gp%b;
  else if(LOOP[f.an])p=(t/1000+(u.ft||0))*(FPS[f.an]||6)%b;
  else p=Math.min(b-.01,Math.max(0,(t-(u.at0||0))/1000*(FPS[f.an]||10)));
  var k=Math.max(0,Math.min(n-1,Math.floor(p*m)));return{an:f.an,k:Math.min(Math.ceil(b)-1,Math.floor(k/m)),fr:L[k],q:(k+.5)/n}};
 var _p=play;play=function(u,an,hold){var m=HD.m(u.at,an);if(m==1)return _p(u,an,hold);u.an=an;u.at0=performance.now();return wait(ATL[u.at][an][0].length/m/(FPS[an]||10)*1000+(hold||0)).then(function(){if(u.an==an&&!u.dead)u.an='idle'})}})();
