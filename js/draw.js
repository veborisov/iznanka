'use strict';
// Сцена: пол, тонкие стены, предметы, люди, частицы. Всё сортируется по глубине.
var V={hover:null,path:null,range:null,hit:null,fx:[],parts:[],fl:[],bub:[],cam:{x:0,y:0,z:1,tx:0,ty:0,free:0},last:0,trans:0,trauma:0,hl:0,aoe:null,cone:null};
var FPS={idle:5,walk:11,run:15,shoot:16,melee:16,punch:13,hit:12,die:11,sneak:9,crawl:7,prone:1,cshoot:14,pshoot:14,use:6,talk:7,fix:5,cast:10};
var LOOP={idle:1,walk:1,run:1,sneak:1,crawl:1,prone:1,talk:1,fix:1};
// большие: не шатаются от попаданий, их не сносит ветром
function isBig(u){return u.at=='lastik'||!!(u.e&&u.e.big)}
function sprName(u){return u.at}
// NPC с делом: 12 с стоит, 6 с возится на корточках
function jobT(u,t){return (t/1000+(u.ft||0)*7)%18-12}
function baseAnim(u,t){var A=ATL[u.at];if(!A)return 'idle';if(A.prone&&prn(u))return u.mv?'crawl':u.an=='pshoot'?'pshoot':'prone';if(u.an=='pshoot')return A.cshoot?'cshoot':'shoot';
 if(u.mv)return u.crouch&&A.sneak?'sneak':(u.mv>1&&A.run?'run':(A.walk?'walk':'idle'));
 if(u.dead||u.down&&u.sh||u.down&&u.hero)return 'die';if(u.an!='idle')return u.an;
 if(u.crouch&&A.crouch)return 'crouch';
 if(u.aimT&&A.aim&&(u.gun||(u.wsp&&!IT[u.wsp].melee)))return 'aim';if(u.aimT&&A.sword&&u.wsp&&IT[u.wsp].melee)return 'sword';
 if(u.npc&&u.talkT&&A.talk)return 'talk';if(u.npc&&u.job&&A[u.job]&&(u.job!='fix'||jobT(u,t)>=0))return u.job;return 'idle'}
function frameOf(u,now){var A=ATL[u.at],an=baseAnim(u,now),d=A[an]||A.idle;if(!A[an])an='idle';var L=d[u.dir]||d[0],n=L.length,k;
 if(u.dead||u.down&&mine(u))k=Math.min(n-1,Math.floor((now-(u.dt||0))/1000*FPS.die));
 else if(LOOP[an]||n==1)k=Math.floor((now/1000+u.ft)*(FPS[an]||6))%n;else k=Math.min(n-1,Math.floor((now-u.at0)/1000*(FPS[an]||10)));
 return {an:an,k:k,fr:L[k]}}
function play(u,an,hold){u.an=an;u.at0=performance.now();var A=ATL[u.at],n=A&&A[an]?A[an][0].length:4,ms=n/(FPS[an]||10)*1000+(hold||0);return wait(ms).then(function(){if(u.an==an&&!u.dead)u.an='idle'})}
function wpnTex(u){return (u.at.slice(0,4)=='hera'||u.k=='rita'||u.k=='marta'?'v_':'w_')+u.wsp+(prn(u)&&ATL[u.at]&&ATL[u.at].prone?'_p':'')}
// ---------- всплывающие цифры, частицы
function flt(u,t,c,big){V.fl.push({x:u.fx!=null?u.fx:u.x,y:u.fy!=null?u.fy:u.y,z:1.9,t:t,c:c||'#fff',b:big?1:0,s:performance.now(),o:V.fl.length%3*10})}
function bubble(u,t,ms){V.bub=V.bub.filter(function(b){return b.u!==u});V.bub.push({u:u,t:X(t),s:performance.now(),d:ms||2600+t.length*35})}
function part(x,y,z,o){if(V.parts.length>420)V.parts.shift();var p={x:x,y:y,z:z,vx:0,vy:0,vz:0,g:0,l:.6,t:0,s:3,c:[1,1,1],a:1,k:0};for(var q in o)p[q]=o[q];V.parts.push(p)}
function burst(x,y,z,n,f){for(var i=0;i<n;i++)part(x,y,z,f(i))}
function fxBlood(u,sn){var c=sn=='human'?[.55,.05,.04]:sn=='metal'?[1,.75,.3]:sn=='paper'?[.92,.9,.82]:[.04,.04,.07];burst(u.x,u.y,1.1,sn=='metal'?12:14,function(){return{vx:rnd(-1.8,1.8),vy:rnd(-1.8,1.8),vz:rnd(.5,3),g:7,l:rnd(.4,.9),s:rnd(2,5),c:c,k:sn=='metal'?1:(sn=='paper'?2:0)}});
 if(sn!='metal'&&M.decals.length<260)M.decals.push({x:u.x+rnd(-.3,.3),y:u.y+rnd(-.3,.3),t:sn=='human'?'blood':'ink',s:rnd(.3,.7),a:rnd(0,6)})}
function shake(n){V.trauma=Math.min(1,V.trauma+n)}
function fxTracer(a,b,kind,hit){var m=.35,A=[a.x+(b.x-a.x)*.08,a.y+(b.y-a.y)*.08],B=hit?[b.x,b.y]:[b.x+rnd(-.9,.9)+(b.x-a.x)*.25,b.y+rnd(-.9,.9)+(b.y-a.y)*.25];V.fx.push({k:'tr',a:A,b:B,za:prn(a)?.3:a.crouch?.8:1.25,zb:hit?1.1:rnd(.2,1.9),s:performance.now(),d:kind=='eraser'?260:kind=='spit'?300:130,q:kind});
 V.fx.push({k:'fl',x:A[0]+(b.x-a.x)/(dist(a,b)||1)*.4,y:A[1]+(b.y-a.y)/(dist(a,b)||1)*.4,z:prn(a)?.3:a.crouch?.8:1.25,s:performance.now(),d:90,c:kind=='taser'?[.5,.9,1.3]:kind=='eraser'?[1.3,.4,.35]:[1.4,1,.5],r:46});
 if(kind=='eraser'||kind=='spit')return;if(!hit)burst(B[0],B[1],.8,5,function(){return{vx:rnd(-1,1),vy:rnd(-1,1),vz:rnd(0,2),g:6,l:.35,s:2.5,c:[1,.8,.45],k:1}})}
function fxBoom(x,y,r,fl){V.fx.push({k:'boom',x:x,y:y,z:.5,s:performance.now(),d:fl?420:520,r:r,c:fl?[1.4,1.4,1.5]:[1.5,.8,.3]});shake(fl?.4:.8);burst(x,y,.4,fl?20:46,function(){return{vx:rnd(-4,4),vy:rnd(-4,4),vz:rnd(1,5),g:8,l:rnd(.4,1.1),s:rnd(2,6),c:fl?[1,1,1]:pick(Math.random,[[1,.7,.25],[.25,.22,.2],[1,.45,.12]]),k:fl?1:0}})}
function fxPaper(x,y,n){burst(x,y,.1,n,function(){return{vx:rnd(-.4,.4),vy:rnd(-.4,.4),vz:rnd(.5,1.8),g:-.4,l:rnd(.7,1.6),s:rnd(3,8),c:[.95,.93,.86],k:2}})}
// ---------- камера
function camTo(u,snap){var p=iso(u.fx!=null?u.fx:u.x,u.fy!=null?u.fy:u.y,.7);V.cam.tx=p[0];V.cam.ty=p[1];V.cam.free=0;if(snap){V.cam.x=p[0];V.cam.y=p[1]}}
function scr2cell(sx,sy){var c=scr2c0(sx,sy);if(M&&M.hz&&!M.base)for(var k=0;k<M.hzs.length;k++){var h=M.hzs[k],Y=c.wy+h*ZK,a=c.wx/TW,b=Y/TH,x=Math.round((a+b)/2),y=Math.round((b-a)/2);if(M.in(x,y)&&Math.abs(M.hz[y*M.w+x]-h)<.01)return{x:x,y:y,fx:(a+b)/2,fy:(b-a)/2,wx:c.wx,wy:c.wy}}return c}
function scr2c0(sx,sy){var z=V.cam.z*DPR,X=(sx*DPR-R.W/2)/z+R.cam.x,Y=(sy*DPR-R.H/2)/z+R.cam.y,a=X/TW,b=Y/TH;return{x:Math.round((a+b)/2),y:Math.round((b-a)/2),fx:(a+b)/2,fy:(b-a)/2,wx:X,wy:Y}}
function cell2scr(x,y,z){var p=isoH(x,y,z||0),k=V.cam.z*DPR;return[((p[0]-R.cam.x)*k+R.W/2)/DPR,((p[1]-R.cam.y)*k+R.H/2)/DPR]}
function pickUnit(sx,sy){var best=null,bk=-1;M.units.forEach(function(u){if(u.dead||(!u.seen&&u!==H&&!u.ally&&(!u.npc||u.evu)))return;var p=cell2scr(u.fx,u.fy,0),z=V.cam.z,h=(prn(u)?55:u.crouch?95:135)*(u.sc>1.2?.6:1)*z;if(Math.abs(sx-p[0])<30*z&&sy<p[1]+12*z&&sy>p[1]-h){var k=u.fx+u.fy;if(k>bk){bk=k;best=u}}});return best}
var DPR=1;
// ---------- кадр
var cL=null,cR=null,LG=[1,1,1,1,1,1,1,1,1,1,1,1],ONE=[1,1,1];
function lightAt(x,y,o){x=Math.max(0,Math.min(M.w-1,x));y=Math.max(0,Math.min(M.h-1,y));var i=(y*M.w+x)*3;o[0]=M.cl[i];o[1]=M.cl[i+1];o[2]=M.cl[i+2];return o}
function unitLight(u){var x0=Math.floor(u.fx),y0=Math.floor(u.fy),a=u.fx-x0,b=u.fy-y0,r=[0,0,0],q=[0,0,0];[[0,0,(1-a)*(1-b)],[1,0,a*(1-b)],[0,1,(1-a)*b],[1,1,a*b]].forEach(function(k){if(k[2]<=0)return;lightAt(x0+k[0],y0+k[1],q);r[0]+=q[0]*k[2];r[1]+=q[1]*k[2];r[2]+=q[2]*k[2]});var f=u===H||u.ally?.24:.17;return[Math.min(1.25,r[0]*1.05+f),Math.min(1.25,r[1]*1.05+f),Math.min(1.25,r[2]*1.05+f)]}
function lerpArr(d,s,k){for(var i=0;i<d.length;i++)d[i]+=(s[i]-d[i])*k}
function draw(now){
 if(!M||!H||!R.gl)return;var dt=Math.min(.05,(now-V.last)/1000||.016);V.last=now;var W=M.w,HH=M.h,n=W*HH,x,y,i,k,q;
 var inst=M.fresh;M.fresh=0;
 // плавные поля
 lerpArr(M.cl,M.tl,inst?1:1-Math.exp(-dt*9));var kv=inst?1:1-Math.exp(-dt*7);
 for(i=0;i<n;i++){M.rv[i]+=((M.vis[i]?1:0)-M.rv[i])*kv;M.sv[i]+=((M.seen[i]?1:0)-M.sv[i])*kv;M.ev[i]+=((M.er[i]?1:0)-M.ev[i])*(1-Math.exp(-dt*4))}
 // какие стены опустить
 var hr=M.room[H.y*W+H.x];
 for(y=0;y<HH;y++)for(x=0;x<W;x++){i=y*W+x;if(!M.o[i]&&!M.wl[i]&&!M.wins[i]&&!doorAt(x,y))continue;var low=0,mx=M.wl[i]=='w_panel'&&M.th===THEME.yard?4.6:2.3;
  if(M.seen[i])for(q=0;q<3&&!low;q++){var X=x-(q!=1?1:0),Y=y-(q!=0?1:0);if(X<0||Y<0)continue;var j=Y*W+X;if(!M.wl[j]&&!M.o[j]&&M.f[j]&&M.vis[j]&&M.f[j]!='void')low=1}
  if(!low&&M.seen[i]&&x>=H.x-1&&y>=H.y-1&&(x-H.x)+(y-H.y)<6&&Math.abs((x-H.x)-(y-H.y))<4&&(x>H.x||y>H.y))low=1;
  if(M.lv&&!M.lv.tall&&(y==HH-1||x==W-1||!M.f[i+W]||!M.f[i+1]||!M.f[i+W+1]))low=1;var tg=low?.32:mx;if(M.gatew&&M.gatew[i])tg=2.05;M.hh[i]=inst?tg:M.hh[i]+(tg-M.hh[i])*(1-Math.exp(-dt*8))}
 M.doors.forEach(function(d){d.t+=(d.open-d.t)*(inst?1:1-Math.exp(-dt*10))});
 // камера
 var c=V.cam;if(!c.free&&!c.lock){var hp=isoH(c.fol?c.fol.fx:H.fx,c.fol?c.fol.fy:H.fy,.7);c.tx=hp[0];c.ty=hp[1]}var ks=1-Math.exp(-dt*(c.free?14:5));c.x+=(c.tx-c.x)*ks;c.y+=(c.ty-c.y)*ks;
 V.trauma=Math.max(0,V.trauma-dt*1.7);var sh=G&&G.noshake?0:V.trauma*V.trauma*16;R.cam.z=c.z*DPR;R.cam.x=c.x;R.cam.y=c.y+(V.oy||0)/c.z;R.sx=rnd(-sh,sh);R.sy=rnd(-sh,sh);R.time=now/1000;
 R.paper=M.th.paper;REAL.frame(now);R.begin(1,[0,0,0]);
 var L=R.cam.x-R.W/2/R.cam.z-140,Rr=R.cam.x+R.W/2/R.cam.z+140,Tp=R.cam.y-R.H/2/R.cam.z-120,Bt=R.cam.y+R.H/2/R.cam.z+400;
 function on(X,Y){return X>L&&X<Rr&&Y>Tp&&Y<Bt}
 // углы
 var CW=W+1,CN=CW*(HH+1);if(!cL||cL.length!=CN*3){cL=new Float32Array(CN*3);cR=new Float32Array(CN*2)}
 for(y=0;y<=HH;y++)for(x=0;x<=W;x++){var r=0,g=0,b=0,m=0,v=0,s=0,vn=0;for(q=0;q<4;q++){X=x-(q&1);Y=y-(q>>1);if(X<0||Y<0||X>=W||Y>=HH)continue;j=Y*W+X;if(!M.f[j])continue;vn++;v+=M.rv[j];s+=M.sv[j];if(M.o[j]&&!M.wins[j])continue;r+=M.cl[j*3];g+=M.cl[j*3+1];b+=M.cl[j*3+2];m++}
  k=y*CW+x;m=m||1;cL[k*3]=r/m;cL[k*3+1]=g/m;cL[k*3+2]=b/m;cR[k*2]=vn?v/vn:0;cR[k*2+1]=vn?s/vn:0}
 var xy=new Array(8),uv=new Array(8),lt=new Array(12),sk=[0,0,0,0],al=[0,0,0,0];
 for(y=0;y<HH;y++)for(x=0;x<W;x++){i=y*W+x;if(!M.f[i]||M.f[i]=='void'||M.hz&&M.hz[i]>.1)continue;var sx=(x-y)*TW,sy=(x+y)*TH;if(!on(sx,sy))continue;var cs=[y*CW+x,y*CW+x+1,(y+1)*CW+x+1,(y+1)*CW+x];if(cR[cs[0]*2+1]+cR[cs[1]*2+1]+cR[cs[2]*2+1]+cR[cs[3]*2+1]<.01)continue;
  xy[0]=sx;xy[1]=sy-TH;xy[2]=sx+TW;xy[3]=sy;xy[4]=sx;xy[5]=sy+TH;xy[6]=sx-TW;xy[7]=sy;var u0=x/4,v0=y/4;uv[0]=u0;uv[1]=v0;uv[2]=u0+.25;uv[3]=v0;uv[4]=u0+.25;uv[5]=v0+.25;uv[6]=u0;uv[7]=v0+.25;
  for(q=0;q<4;q++){lt[q*3]=cL[cs[q]*3];lt[q*3+1]=cL[cs[q]*3+1];lt[q*3+2]=cL[cs[q]*3+2];sk[q]=1-cR[cs[q]*2];al[q]=cR[cs[q]*2+1]}
  R.quad(xy,uv,8,R.layer(REAL.base(M.f[i])),lt,al,sk,M.ev[i]);
  if(M.th===THEME.yard&&!M.base)REAL.splat(x,y,i,xy,uv,lt,al,sk);var nx,ny;
  if(M.pud[i]==1){R.blob(sx,sy,TW*.8,TH*.8,[.02,.02,.05],.85*M.sv[i],0,1-M.rv[i])}}
 if(!M.base&&M.lv&&M.lv.open)outer(on);
 // пятна на полу
 REAL.ground(on);
 M.decals.forEach(function(d){if(REAL.decal(d,on))return;var X=(d.x-d.y)*TW,Y=(d.x+d.y)*TH;if(!on(X,Y))return;var j=Math.round(d.y)*W+Math.round(d.x),a=M.sv[j]*(1-M.ev[j]);if(!(a>.02))return;var sk=1-M.rv[j];
  if(d.t=='ink'||d.t=='blood')for(var q=0;q<4;q++)R.blob(X+Math.cos(d.a+q*2)*14*d.s*q,Y+Math.sin(d.a+q*2)*7*d.s*q,30*d.s/(1+q*.6),15*d.s/(1+q*.6),d.t=='ink'?[.02,.02,.04]:[.22,.01,.01],a*.8,0,sk);
  else if(d.t=='line')R.line(X-Math.cos(d.a)*70*d.s,Y-Math.sin(d.a)*35*d.s,X+Math.cos(d.a)*70*d.s,Y+Math.sin(d.a)*35*d.s,1.3,[.08,.08,.1],a*.45);
  else if(d.t=='page'){var e=Math.cos(d.a)*11,f=Math.sin(d.a)*11;var l=lightAt(Math.round(d.x),Math.round(d.y),[0,0,0]);R.poly([X-e,Y-f*.5,X+f*1.3,Y-e*.65,X+f*1.3+e*2,Y-e*.65+f,X+e,Y+f*.5].map(function(z){return z}),[l[0]*.9,l[1]*.88,l[2]*.8],a*.85,sk)}
  else R.blob(X,Y,34*d.s,15*d.s,[.05,.045,.04],a*.35,0,sk)});
 // поле зрения тех, кто ещё не заметил
 fmarks(now,0);
 // разметка хода
 if(V.range&&!T.busy){var F=V.range,pul=.10+.03*Math.sin(now/300);for(i=0;i<n;i++){if(F.d[i]>F.max||F.d[i]<=0||M.b[i]||!M.seen[i]||mkOn(i))continue;x=i%W;y=i/W|0;var near=F.d[i]<=F.max-F.atk;dia(x,y,.93,near?[.35,.85,.8]:[.95,.68,.25],pul)
   ;for(q=0;q<4;q++){nx=x+[0,1,0,-1][q];ny=y+[-1,0,1,0][q];j=ny*W+nx;if(!M.in(nx,ny)||F.d[j]>F.max||M.b[j]){var A=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],p=A[q],p2=A[(q+1)%4],a=iso(x+p[0],y+p[1]),b2=iso(x+p2[0],y+p2[1]);R.line(a[0],a[1],b2[0],b2[1],2,[.95,.7,.3],.6)}}}}
 if(V.aoe)for(y=0;y<HH;y++)for(x=0;x<W;x++)if(Math.hypot(x-V.aoe.x,y-V.aoe.y)<=V.aoe.r+.3&&M.f[y*W+x])dia(x,y,.96,V.aoe.ok?[1,.4,.2]:[.4,.4,.4],.28);
 if(V.path&&V.path.length&&T.mode=='c'){var pv=[H.x,H.y];V.path.forEach(function(p,k){var a=isoC(pv[0],pv[1]),b=isoC(p[0],p[1]),ok=T.mode!='c'||p[2]<=H.ap;R.line(a[0],a[1],b[0],b[1],3,ok?[.97,.72,.3]:[.8,.25,.18],.8);if(k==V.path.length-1)dia(p[0],p[1],.8,ok?[.97,.72,.3]:[.8,.25,.18],.4);pv=p})}
 if(V.hover&&M.in(V.hover.x,V.hover.y)&&M.seen[V.hover.y*W+V.hover.x]&&!M.wl[V.hover.y*W+V.hover.x])ring(V.hover.x,V.hover.y,.96,[.95,.93,.85],.55);
 function dia(x,y,s,c,a){var p=isoC(x,y);R.poly([p[0],p[1]-TH*s,p[0]+TW*s,p[1],p[0],p[1]+TH*s,p[0]-TW*s,p[1]],c,a)}
 function ring(x,y,s,c,a){var p=isoC(x,y),P=[[0,-TH*s],[TW*s,0],[0,TH*s],[-TW*s,0]];for(var q=0;q<4;q++)R.line(p[0]+P[q][0],p[1]+P[q][1],p[0]+P[(q+1)%4][0],p[1]+P[(q+1)%4][1],1.6,c,a)}
 fmarks(now,1);
 // список по глубине
 var Z=[];if(M.hz)for(i=0;i<n;i++)if(M.hz[i]>.1&&M.sv[i]>.01){x=i%W;y=i/W|0;if(on((x-y)*TW,(x+y)*TH))Z.push([x+y-.5,6,x,y,i])}
 for(y=0;y<HH;y++)for(x=0;x<W;x++){i=y*W+x;if(M.wl[i]&&M.sv[i]>.01&&on((x-y)*TW,(x+y)*TH))Z.push([x+y,0,x,y,i])}
 M.doors.forEach(function(d){i=d.y*W+d.x;if(M.sv[i]>.01&&on((d.x-d.y)*TW,(d.x+d.y)*TH))Z.push([d.x+d.y,1,d])});
 M.props.forEach(function(p){i=Math.round(p.cy)*W+Math.round(p.cx);p.sv=0;p.rvv=0;for(var a=0;a<p.w;a++)for(var b=0;b<p.d;b++){j=(p.y+b)*W+p.x+a;p.sv=Math.max(p.sv,M.sv[j]);p.rvv=Math.max(p.rvv,M.rv[j])}var hq=p.hide&&(!p.wet||p.lock)?0:1;p.ha=p.ha==null||M.base?hq:p.ha+Math.max(-.06,Math.min(.06,hq-p.ha));if(p.gone||p.sv<.01||p.ha<.02||!on((p.cx-p.cy)*TW,(p.cx+p.cy)*TH))return;Z.push([p.cx+p.cy+(p.flat?-.4:0)+(p.wall?-.3:0),2,p])});
 M.units.forEach(function(u){var j=Math.round(u.fy)*W+Math.round(u.fx),tg=u===H||u.ally||u.npc&&!u.evu?1:(u.dead?(M.sv[j]):(u.seen?1:0));u.av=u.av==null||inst?tg:u.av+(tg-u.av)*(1-Math.exp(-dt*8));if(u.av<.02||u.gone)return;Z.push([u.fx+u.fy+(u.dead?-.35:.02),3,u])});
 V.parts=V.parts.filter(function(p){p.t+=dt;if(p.t>p.l)return false;p.vz-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.z<0){p.z=0;p.vx*=.5;p.vy*=.5;p.vz*=-.3}Z.push([p.x+p.y+.03,4,p]);return true});
 V.fx=V.fx.filter(function(f){if(now-f.s>f.d)return false;Z.push([f.k=='tr'?1e4:f.x+f.y+.3,5,f]);return true});
 Z.sort(function(a,b){return a[0]-b[0]});
 for(k=0;k<Z.length;k++){var z=Z[k];if(z[1]==0)dWall(z[2],z[3],z[4]);else if(z[1]==1)dDoor(z[2]);else if(z[1]==2)dProp(z[2],now);else if(z[1]==3)dUnit(z[2],now);else if(z[1]==4)dPart(z[2]);else if(z[1]==6)dBlock(z[2],z[3],z[4],now);else dFx(z[2],now)}
 // ореолы ламп
 M.lights.forEach(function(l){var j=Math.round(l.y)*W+Math.round(l.x);if(!(M.rv[j]>.05)||M.er[j])return;var p=iso(l.x,l.y,l.z),f=l.fk?(.85+.15*Math.sin(now/90+l.x*9)*Math.sin(now/37)):1;if(!on(p[0],p[1]))return;R.blob(p[0],p[1],l.r*26,l.r*24,l.c,.13*M.rv[j]*f,1);R.blob(p[0],p[1],l.r*7,l.r*7,l.c,.30*M.rv[j]*f,1)});
 // пылинки-графит
 for(i=0;i<34;i++){var tt=now/1000,X=((i*379.7+tt*(6+i%5*3))%1600)-800+c.x+(Math.sin(tt*.5+i)*30),Y=((i*211.3+tt*(4+i%7*2)*(M.rule=='light'?-3:1))%1000+1000)%1000-500+c.y;R.blob(X,Y,1.6+i%3*.7,1.6+i%3*.7,i%3?[1,.95,.8]:[.1,.1,.12],.33,0)}
 if(M.goal&&!M.goal.done&&M.sv[M.goal.y*W+M.goal.x]>.5){var gp=iso(M.goal.cx,M.goal.cy,1.5+Math.sin(now/300)*.08);R.poly([gp[0]-9,gp[1]-14,gp[0]+9,gp[1]-14,gp[0],gp[1],gp[0],gp[1]],[1,.7,.25],.95)}
 R.end();ovl(now)}
var WT={};
// отметки на полу: поле зрения (0) и удары врагов (1). На поднятых клетках их рисует dBlock
function mkOn(i){return M.hz&&M.hz[i]>.1}
function sgt(x,y,k){var p=isoC(x,y),s=.97;R.poly([p[0],p[1]-TH*s,p[0]+TW*s,p[1],p[0],p[1]+TH*s,p[0]-TW*s,p[1]],[.98,.66,.24],k==2?.34:.17)}
function dng(x,y,i,L,now){var p=isoC(x,y),hot=dangerAt(x,y),q,W=M.w,A=[[0,-TH],[TW,0],[0,TH],[-TW,0]],pu=.5+.5*Math.sin(now/260),s=.97;
 R.poly([p[0],p[1]-TH*s,p[0]+TW*s,p[1],p[0],p[1]+TH*s,p[0]-TW*s,p[1]],[.78,.10,.05],(hot?.30:.16)+.08*pu);
 var on=dangers();[[0,-1],[1,0],[0,1],[-1,0]].forEach(function(d,q){var j=(y+d[1])*W+x+d[0];if(M.in(x+d[0],y+d[1])&&on[j])return;var a=A[q],b=A[(q+1)%4];R.line(p[0]+a[0]*.95,p[1]+a[1]*.95,p[0]+b[0]*.95,p[1]+b[1]*.95,5,[.04,.02,.02],.5);R.line(p[0]+a[0]*.95,p[1]+a[1]*.95,p[0]+b[0]*.95,p[1]+b[1]*.95,2.6,[1,.33,.2],.9)});
 if(L.length>1)for(q=-1;q<2;q++)R.line(p[0]-22+q*14,p[1]+11+q*7,p[0]+22+q*14,p[1]-11+q*7,2,[1,.4,.25],.6)}
function fmarks(now,k){if(!H||M.base||V.cine||T.over||window.COZY&&COZY.on())return;var W=M.w,i;if(!k){var S=sightCells();if(S)for(i in S)if(!mkOn(+i)&&M.sv[i]>.3)sgt(i%W,i/W|0,S[i]);return}
 if(T.mode!='c')return;var D=dangers();for(i in D)if(!mkOn(+i)&&M.seen[i])dng(i%W,i/W|0,+i,D[i],now);
 // чей это удар
 var u=V.hovU;if(u&&u.plan&&u.seen){var a=isoH(u.fx,u.fy);planCells(u).forEach(function(c){var b=isoC(c[0],c[1]);R.line(a[0],a[1],b[0],b[1],2,[1,.55,.35],.35)})}}
function dBlock(x,y,i,now){var h=M.hz[i],a=Math.min(1,M.sv[i]*1.5),sk=1-M.rv[i],W=M.w;if(H&&x+y>H.x+H.y&&x+y<H.x+H.y+4&&Math.abs((x-H.x)-(y-H.y))<3&&hAt(H.x,H.y)<.4)a*=.55;
 var ly=R.layer(h<.8?'w_stair':M.hw||'w_brick'),LY=fl2(x,y+1,.9,x-1,y+1,x+1,y+1),LX=fl2(x+1,y,.62,x+1,y+1,x+1,y-1),fy=!M.in(x,y+1)||M.hz[i+W]<h-.05,fx=!M.in(x+1,y)||M.hz[i+1]<h-.05,z0=0;
 box(x-.5,y-.5,x+.5,y+.5,0,h,ly,LY,LX,a,sk,M.ev[i],null,fy,fx);
 var X=(x-y)*TW,Y=(x+y)*TH-h*ZK,l=lightAt(x,y,[0,0,0]),q,lt=[];for(q=0;q<4;q++)lt.push(l[0]*1.12+.03,l[1]*1.12+.03,l[2]*1.12+.03);var u0=x/4,v0=y/4;
 R.quad([X,Y-TH,X+TW,Y,X,Y+TH,X-TW,Y],[u0,v0,u0+.25,v0,u0+.25,v0+.25,u0,v0+.25],8,R.layer(REAL.base(M.f[i])),lt,a,sk,M.ev[i]);
 if(h<.8)for(q=1;q<4;q++){var t=q/4;R.line(X-TW*(1-t),Y+TH*t-TH*0,X+TW*t,Y-TH*(1-t),2,[.05,.05,.05],.5*a)}
 // кромка крыши
 [[0,-1],[1,0],[0,1],[-1,0]].forEach(function(d,k){var j=(y+d[1])*W+x+d[0];if(M.in(x+d[0],y+d[1])&&M.hz[j]>=h-.05)return;var A=[[0,-TH],[TW,0],[0,TH],[-TW,0]],p=A[k],b=A[(k+1)%4];R.line(X+p[0],Y+p[1],X+b[0],Y+b[1],3,h<.8?[.2,.19,.17]:[.42,.38,.31],.8*a)});
 if(V.range&&!T.busy&&V.range.d[i]<=V.range.max&&V.range.d[i]>0)R.poly([X,Y-TH*.93,X+TW*.93,Y,X,Y+TH*.93,X-TW*.93,Y],V.range.d[i]<=V.range.max-V.range.atk?[.35,.85,.8]:[.95,.68,.25],.12);
 var S=window.COZY&&COZY.on()?null:sightCells();if(S&&S[i])sgt(x,y,S[i]);if(T.mode=='c'&&!M.base){var D=dangers();if(D[i])dng(x,y,i,D[i],now)}
 if(V.hover&&V.hover.x==x&&V.hover.y==y)R.poly([X,Y-TH*.9,X+TW*.9,Y,X,Y+TH*.9,X-TW*.9,Y],[1,.9,.7],.16)}
// коробка: видны грани +y (левая), +x (правая), верх
function box(x0,y0,x1,y1,z0,z1,ly,Ly,Lx,a,sk,fl,Lt,fy,fx,uo){var A;
 var v0=1-z1/2.3,v1=1-z0/2.3;
 if(fy){var p=iso(x0,y1,z1),q=iso(x1,y1,z1),p2=iso(x0,y1,z0),q2=iso(x1,y1,z0);R.quad([p[0],p[1],q[0],q[1],q2[0],q2[1],p2[0],p2[1]],[x0/2.4,v0,x1/2.4,v0,x1/2.4,v1,x0/2.4,v1],8,ly,Ly,a,sk,fl)}
 if(fx){p=iso(x1,y1,z1);q=iso(x1,y0,z1);p2=iso(x1,y1,z0);q2=iso(x1,y0,z0);R.quad([p[0],p[1],q[0],q[1],q2[0],q2[1],p2[0],p2[1]],[y1/2.4,v0,y0/2.4,v0,y0/2.4,v1,y1/2.4,v1],8,ly,Lx,a,sk,fl)}
 if(Lt){p=iso(x0,y0,z1);q=iso(x1,y0,z1);q2=iso(x1,y1,z1);p2=iso(x0,y1,z1);R.poly([p[0],p[1],q[0],q[1],q2[0],q2[1],p2[0],p2[1]],fl>.5?[1,1,1]:Lt,a,sk)}}
function isW(x,y){return M.in(x,y)&&(M.wl[y*M.w+x]||doorAt(x,y)||M.gatex===y*M.w+x)}
var _q=[0,0,0];
function fl2(x,y,k,x2,y2,x3,y3){ // свет грани с плавным переходом к соседям
 function g(a,b){var i;if(!M.in(a,b)||M.wl[i=b*M.w+a]&&!M.wins[i])return null;return[M.cl[i*3],M.cl[i*3+1],M.cl[i*3+2]]}
 var c=g(x,y),l=g(x2,y2),r=g(x3,y3);if(!c)c=l||r||[.12,.12,.13];l=l||c;r=r||c;var o=[];for(var q=0;q<4;q++){var s=q==0||q==3?l:r;for(var e=0;e<3;e++)o.push(((c[e]+s[e])/2+.05)*k)}return o}
function sg(L,a,b){var o=[];for(var q=0;q<4;q++){var f=q==0||q==3?a:b;for(var e=0;e<3;e++)o.push(L[e]+(L[3+e]-L[e])*f)}return o}
function dWall(x,y,i){var h=M.hh[i],t=.13,ly=R.layer(M.wl[i]),a=Math.min(1,M.sv[i]*1.5),sk=1-M.rv[i],fl=M.ev[i],N=isW(x,y-1),S=isW(x,y+1),Wt=isW(x-1,y),E=isW(x+1,y);
 var LY0=fl2(x,y+1,1,x-1,y+1,x+1,y+1),LX0=fl2(x+1,y,.72,x+1,y+1,x+1,y-1),lt=[.10,.105,.11];if(h<1)lt=[.17,.165,.155];
 var win=M.wins[i];
 function seg(x0,y0,x1,y1,fy,fx){var LY=sg(LY0,x0-x+.5,x1-x+.5),LX=sg(LX0,y+.5-y1,y+.5-y0);if(win&&h>1){box(x0,y0,x1,y1,0,Math.min(h,.9),ly,LY,LX,a,sk,fl,h>.9?[.2,.2,.19]:lt,fy,fx);
   if(h>.95){var zt=Math.min(h,1.8),g=[.35,.62,.68];function gl(p,q,p2,q2){R.poly([p[0],p[1],q[0],q[1],q2[0],q2[1],p2[0],p2[1]],g,a*.22,sk);R.line(p[0],p[1],p2[0],p2[1],2,[.2,.17,.14],a);R.line(q[0],q[1],q2[0],q2[1],2,[.2,.17,.14],a);var o1=[(p[0]*2+q[0])/3,(p[1]*2+q[1])/3],o2=[(p2[0]*2+q2[0])/3,(p2[1]*2+q2[1])/3];R.line(o1[0],o1[1],o2[0],o2[1],1,[.2,.17,.14],a*.8)}
    if(win=='x'&&fy)gl(iso(x0,y1-t,zt),iso(x1,y1-t,zt),iso(x0,y1-t,.9),iso(x1,y1-t,.9));if(win=='y'&&fx)gl(iso(x1-t,y1,zt),iso(x1-t,y0,zt),iso(x1-t,y1,.9),iso(x1-t,y0,.9))}
   if(h>1.8)box(x0,y0,x1,y1,1.8,h,ly,LY,LX,a,sk,fl,lt,fy,fx)}
  else if(h>2.4){box(x0,y0,x1,y1,0,2.3,ly,LY,LX,a,sk,fl,null,fy,fx);box(x0,y0,x1,y1,2.3,h,ly,LY.map(function(v){return v*.8}),LX.map(function(v){return v*.8}),a,sk,fl,lt,fy,fx)}
  else box(x0,y0,x1,y1,0,h,ly,LY,LX,a,sk,fl,lt,fy,fx)}
 if(N)seg(x-t,y-.5,x+t,y-t,0,1);if(Wt)seg(x-.5,y-t,x-t,y+t,1,0);
 seg(x-t,y-t,x+t,y+t,!S,!E);
 if(E)seg(x+t,y-t,x+.5,y+t,1,0);if(S)seg(x-t,y+t,x+t,y+.5,0,1);if(!M.base&&h>1.6&&!win&&!REAL.wall(x,y,i,h,t,a,sk,LY0,LX0,!S,!E))marks2(x,y,i,h,t,a,sk,LY0,LX0,!S,!E)
 // две стены вплотную: сверху общая крышка, иначе между рядами видны перемычки
 if(N&&Wt&&isW(x-1,y-1)){var W=M.w,z=Math.min(h,M.hh[i-1]||h,M.hh[i-W]||h,M.hh[i-W-1]||h);if(h-z<.1&&!doorAt(x,y)&&!doorAt(x-1,y)&&!doorAt(x,y-1)&&!doorAt(x-1,y-1)){var p=iso(x-1-t,y-1-t,z),q=iso(x+t,y-1-t,z),q2=iso(x+t,y+t,z),p2=iso(x-1-t,y+t,z);R.poly([p[0],p[1],q[0],q[1],q2[0],q2[1],p2[0],p2[1]],fl>.5?[1,1,1]:lt,Math.min(a,M.sv[i-1]*1.5,M.sv[i-W]*1.5,M.sv[i-W-1]*1.5),sk)}}}
// следы на стенах: потёки туши, штриховка, листки
function hs2(a,b){var s=Math.sin(a*91.7+b*47.3)*9631.7;return s-Math.floor(s)}
function marks2(x,y,i,h,t,a,sk,LY,LX,fy,fx){var d=(M.seed||1)%997,q=hs2(i,d);if(q>.34)return;var Y=fy&&(!fx||q<.17);if(!Y&&!fx)return;var l=Y?LY:LX;if(!l)return;function P(u,z){return Y?iso(x+u,y+t,z):iso(x+t,y-u,z)}function ln(u,z,u2,z2,w,c,al){var p=P(u,z),r=P(u2,z2);R.line(p[0],p[1],r[0],r[1],w,c,al*a)}
 var k=Math.floor(hs2(i,d+1)*3),n,u,z,ink=[.03,.03,.06];z=.9+hs2(i,3)*.5;
 if(k==0)for(n=0;n<5;n++){u=-.3+n*.14;var len=.25+hs2(i,n+9)*.75;ln(u,z+.35,u,z+.35-len,1.2+hs2(i,n+20)*2.6,ink,.75)}
 else if(k==1)for(n=0;n<9;n++){u=-.42+n*.09;ln(u,z-.25+hs2(i,n)*.1,u+.16,z+.4+hs2(i,n+5)*.16,1.1,ink,.5)}
 else{var w=.17,e=.24,o=hs2(i,7)*.3-.15,A=P(o-w,z+e),B=P(o+w,z+e+.03),C=P(o+w,z-e+.03),D=P(o-w,z-e);R.poly([A[0],A[1],B[0],B[1],C[0],C[1],D[0],D[1]],[l[0]*.95+.04,l[1]*.92+.04,l[2]*.82+.04],.95*a,sk);for(n=0;n<4;n++)ln(o-w*.7,z+e*.6-n*.1,o+w*(n==3?.1:.7),z+e*.6-n*.1+.02,1,ink,.6)}}
// полотно двери, как оно нарисовано: верх у петель, верх у края, низ у края, низ у петель; gap — закрытый проём
function doorQuad(d,gap){var h=Math.min(2.0,M.hh[d.y*M.w+d.x]),t=gap?0:d.t,x=d.x,y=d.y,an=t*Math.PI/2*.96,of=.125*(1-t),hx,hy,ex,ey;if(d.ax=='x'){hx=x-.5;hy=y+of;ex=hx+Math.cos(an);ey=hy+Math.sin(an)}else{hx=x+of;hy=y-.5;ex=hx+Math.sin(an);ey=hy+Math.cos(an)}return[iso(hx,hy,h),iso(ex,ey,h),iso(ex,ey),iso(hx,hy)]}
// насколько подсвечен выбранный предмет, дверь или человек: 1, пока герой идёт, потом гаснет
function hot(o){if(V.hov===o||V.hovD===o||V.hovU===o)return 1;var g=V.tg;return g&&g.o===o?lit(g,300):0}
function lit(g,min){return g.e?Math.max(0,Math.min(1,1-(performance.now()-Math.max(g.e,g.s+min))/260)):1}
function dDoor(d){var i=d.y*M.w+d.x,h=Math.min(2.0,M.hh[i]),a=Math.min(1,M.sv[i]*1.5),sk=1-M.rv[i],fl=M.ev[i],x=d.x,y=d.y,Q=doorQuad(d),ho=hot(d);
 var l=d.ax=='x'?lightAt(x,y+1,[0,0,0]):lightAt(x+1,y,[0,0,0]),k=(d.ax=='x')!=(d.t>.5)?1:.75;l=[l[0]*k+.05,l[1]*k+.05,l[2]*k+.05];if(ho)l=[l[0]*(1+.2*ho)+.16*ho,l[1]*(1+.2*ho)+.12*ho,l[2]*(1+.2*ho)+.06*ho];
 var p=Q[0],q=Q[1],p2=Q[3],q2=Q[2],v=1-h/2.0;
 function lint(){if(M.hh[i]>2.02){var t=.13,LY=[l[0],l[1],l[2]];if(d.ax=='x')box(x-.5,y-t,x+.5,y+t,2.0,M.hh[i],R.layer(d.wall),LY,LY,a,sk,fl,[.1,.105,.11],1,0);else box(x-t,y-.5,x+t,y+.5,2.0,M.hh[i],R.layer(d.wall),LY,LY,a,sk,fl,[.1,.105,.11],0,1)}}
 if(d.t>.4)lint();
 R.quad([p[0],p[1],q[0],q[1],q2[0],q2[1],p2[0],p2[1]],[0,v,1,v,1,1,0,1],8,R.layer(d.metal||M.th!==THEME.flat&&M.th!==THEME.final&&M.th!==THEME.yard?'w_doorm':'w_door'),l,a,sk,fl);
 R.line(p[0],p[1],q[0],q[1],3,[.09,.08,.07],a);if(d.t<=.4)lint();if(ho)for(var e=0;e<4;e++){var A=Q[e],B=Q[(e+1)%4];R.line(A[0],A[1],B[0],B[1],5,[.03,.03,.03],.35*ho*a);R.line(A[0],A[1],B[0],B[1],2.2,[1,.84,.55],.9*ho*a)}}
// за краем открытого уровня и в вырезанных углах пол продолжается и тает в тумане. Список клеток считается один раз на карту
function outCells(){var W=M.w,HH=M.h,N=8,L=[],K={},x,y;
 function dc(cx,cy){var k=cx+','+cy;if(K[k]!=null)return K[k];var m=N*N;for(var y=Math.max(0,cy-N);y<Math.min(HH,cy+N);y++)for(var x=Math.max(0,cx-N);x<Math.min(W,cx+N);x++)if(M.f[y*W+x]){var a=Math.max(0,x-cx,cx-x-1),b=Math.max(0,y-cy,cy-y-1),d=a*a+b*b;if(d<m)m=d}return K[k]=.8*Math.pow(1-Math.sqrt(m)/N,1.4)}
 for(y=-N;y<HH+N;y++)for(x=-N;x<W+N;x++){var i=y*W+x,q=M.in(x,y);if(q&&M.f[i])continue;var l=[dc(x,y),dc(x+1,y),dc(x+1,y+1),dc(x,y+1)];if(l[0]+l[1]+l[2]+l[3]<.02)continue;
  var b=-1,m=1e9,r=N+2;for(var Y=Math.max(0,y-r);Y<=Math.min(HH-1,y+r);Y++)for(var X=Math.max(0,x-r);X<=Math.min(W-1,x+r);X++){var j=Y*W+X,d=(X-x)*(X-x)+(Y-y)*(Y-y);if(d<m&&M.f[j]&&M.f[j]!='void'&&!M.wl[j]){m=d;b=j}}if(b>=0)L.push([x,y,b,l])}
 return L}
function outer(on){var xy=new Array(8),uv=new Array(8),lt=new Array(12),sk=[1,1,1,1],q;if(!M.outc)M.outc=outCells();
 M.outc.forEach(function(c){var x=c[0],y=c[1],sx=(x-y)*TW,sy=(x+y)*TH;if(!on(sx,sy))return;var a=M.sv[c[2]];if(a<.03)return;var f=M.f[c[2]];if(!f||f=='void')return;
  for(q=0;q<4;q++)lt[q*3]=lt[q*3+1]=lt[q*3+2]=c[3][q];uv[0]=uv[6]=x/4;uv[2]=uv[4]=(x+1)/4;uv[1]=uv[3]=y/4;uv[5]=uv[7]=(y+1)/4;
  xy[0]=sx;xy[1]=sy-TH;xy[2]=sx+TW;xy[3]=sy;xy[4]=sx;xy[5]=sy+TH;xy[6]=sx-TW;xy[7]=sy;R.quad(xy,uv,8,R.layer(REAL.base(f)),lt,a,sk,0)})}
// вода по клетке: 0 сухо, 1 затоплено (мель и русло; остальное стоит на своём месте)
function sunk(p,now){if(!M.wet||p.flat||p.h==2||p.fly||p.load)return 0;var t=M.wet[Math.round(p.cy)*M.w+Math.round(p.cx)];if(!t||t==4)return 0;if(t>2)return .85;var k=Math.min(1,(now-(M.tT||0))/2200);return (M.tide?k:1-k)*(t==1?.55:1)}
function dProp(p,now){var A=ATL.props[p.n];if(!A)return;var s=isoC(p.cx,p.cy,p.z||0),j=Math.min(M.h-1,p.y+p.d-1)*M.w+Math.min(M.w-1,p.x+p.w-1),l=lightAt(p.x+p.w-1,p.y+p.d-1,[0,0,0]),l2=lightAt(p.x,p.y+p.d-1,[0,0,0]),f=p.act?.16:.07;l=[Math.max(l[0],l2[0])+f,Math.max(l[1],l2[1])+f,Math.max(l[2],l2[2])+f];
 var a=Math.min(1,p.sv*1.4)*(p.ha==null?1:p.ha),near=false;
 if(p.h==2||p.n=='lamppost'||p.n=='tree'||p.n=='tree2')M.units.forEach(function(u){if(u.dead||!(u===H||u.seen||u.ally))return;var dx=p.cx-u.fx,dy=p.cy-u.fy;if(dx+dy>.4&&dx+dy<4.2&&Math.abs(dx-dy)<1.3)near=true});p.fa=p.fa==null?1:p.fa+((near?.38:1)-p.fa)*.12;a*=p.fa;
 var hl=(p.hl&&!p.done||V.hl&&(p.act||p.srch||p.loot||p.relay||p.goal))?1:0;var ho=hot(p);if(ho)hl=ho;if(hl){var g=(.18+.10*Math.sin(now/250))*hl;l=[l[0]+g*1.6,l[1]+g*1.2,l[2]+g*.6]}
 if(!p.flat&&p.h>0&&!REAL.on)R.blob(s[0],s[1]+4,(p.w+p.d)*TW*.62,(p.w+p.d)*TH*.62,[0,0,0],.34*a,0,1-p.rvv);
 if(p.n=='core'||p.fly){s[1]-=10+Math.sin(now/600)*6}
 if(p.load){var ft=Math.min(1,(now-(p.flyT||0))/(p.fly?900:220));s[1]-=(p.fly?ft:1-ft*ft)*104+(p.fly?Math.sin(now/900+p.x)*4:0)}else if(M.rule=='light'&&p.h==1&&!p.flat&&p.w==1&&p.d==1&&(p.x*7+p.y*3)%3==0)s[1]-=8+Math.sin(now/900+p.x)*5;
 if(p.n=='doorexit'){R.blob(s[0],s[1]-60,62,90,[1.1,1,.85],.16*p.rvv*(p.ha==null?1:p.ha),1)}
 if(ho){var ow=1.5/Math.max(.6,V.cam.z);[[-ow,0],[ow,0],[0,-ow],[0,ow]].forEach(function(o){R.spr(A[9]||'props',A,s[0]+o[0],s[1]+o[1],.75,l,a*.55*ho,0,1,p.fl,4)})}
 var wt=sunk(p,now);if(wt>.04){var hc=Math.min(A[3]*.62,A[3]*(p.wet?.6:.42)*wt),U=[A[0],A[1],A[2],A[3]-hc,A[4],A[5]],D=[A[0],A[1]+A[3]-hc,A[2],hc,A[4],A[5]+A[3]-hc],dy=(p.wet?13:7)*wt,wl=[l[0]*.42,l[1]*.6,l[2]*.66];if(p.wet)a*=1-.35*wt;R.spr(A[9]||'props',D,s[0],s[1]+dy,.75,wl,a*(1-.72*wt),1-p.rvv,M.ev[j],p.fl,4);R.spr(A[9]||'props',U,s[0],s[1]+dy,.75,p.wet?[l[0]*.75,l[1]*.85,l[2]*.88]:l,a,1-p.rvv,M.ev[j],p.fl,4)}else
 R.spr(A[9]||'props',A,s[0],s[1],.75,l,a,1-p.rvv,M.ev[j],p.fl,4);
 if(p.relay&&p.on){var k=(now/1400)%1;R.blob(s[0],s[1]-70,16,16,[1.4,.8,.25],.9,1);for(var q=0;q<2;q++){var rr=((k+q*.5)%1);R.blob(s[0],s[1]-70,20+rr*90,20+rr*90,[1.2,.7,.2],.12*(1-rr),1)}}}
function dUnit(u,now){var at0=u.at;if(prn(u)&&ATL[at0+'_p']&&R.hasTex(at0+'_p'))u.at=at0+'_p';try{dUnit1(u,now)}finally{u.at=at0}}
function dUnit1(u,now){var A=ATL[u.at];if(!A||!R.hasTex(u.at))return;var f=frameOf(u,now);if(!f.fr)return;/* кадры боя ещё едут: стоит на месте, упавшего не рисуем */if(f.fr[6]===-1&&!R.hasTex(u.at+'~')){if(u.dead)return;f={an:'idle',k:0,fr:(A.idle[u.dir]||A.idle[0])[0]}}var s=isoH(u.fx,u.fy,u.z||0),g=isoH(u.fx,u.fy),l=unitLight(u),a=u.av,sc=u.sc||1,j=Math.round(u.fy)*M.w+Math.round(u.fx),md=u.tint||(u.fake&&u.fl2?3:0),sk=u.dead?1-M.rv[j]:u.pn||0;
 if(u.hitT&&now-u.hitT<110)l=[2.4,2.2,2];if(u.fake){a*=.72+.2*Math.sin(now/130+u.id)*Math.sin(now/71)}
 if(u!==H&&!u.dead){var hx=u.fx-H.fx,hy=u.fy-H.fy;u.cv=(u.cv||0)+(((hx+hy>.4&&hx+hy<3.2&&Math.abs(hx-hy)<1.2)?1:0)-(u.cv||0))*.15;a*=1-(mine(u)?.15:.5)*u.cv}
 if(!u.dead){R.blob(g[0],g[1],34*sc*(u.at=='lastik'?1.6:u.e&&u.e.tall?1.4:1),17*sc*(u.at=='lastik'?1.6:u.e&&u.e.tall?1.4:1),[0,0,0],.5*a);
  if(u===H||u.ally||u.npc&&hot(u)>.3){ringC(g,u===H?[.97,.72,.3]:[.4,.85,.8],.75*a)}else if(u.al&&!u.npc&&u.team){ringC(g,[.85,.25,.18],(V.hovU===u?.95:.5)*a);if(u.aff)ringC([g[0],g[1]-3],[1,.75,.2],.55*a)}}else if(u.rz>0)ringC(g,[.75,.5,.9],.6+.3*Math.sin(now/160));
 var fr=f.fr;if(!fr||!fr.length)return;REAL.ushad(u,fr,g,sc,a);R.spr(u.at,fr,s[0],s[1],sc,l,a,sk,u.dead?M.ev[j]:0,0,md);
 if(u.wsp&&u.hero2!==0&&(mine(u)||u.k=='echo'||u.k=='marta'&&u.team)&&!u.dead&&!u.down){var w=wpnTex(u),B=ATL[w];if(B&&R.hasTex(w)&&B[f.an]&&B[f.an][u.dir]){var wf=B[f.an][u.dir],wk=wf[f.q!=null?Math.floor(f.q*wf.length):Math.min(f.k,wf.length-1)];if(wk)R.spr(w,wk,s[0],s[1],sc,l,a,sk,0,0,md)}}
 if(u.tint==2&&Math.random()<.1&&!u.dead)part(u.fx+rnd(-.3,.3),u.fy+rnd(-.3,.3),rnd(.2,1.7),{vz:.5,l:.5,s:3,c:[.4,.8,1.2],k:1});
 if(u.stun&&!u.dead)for(var q=0;q<3;q++){var an=now/250+q*2.1;R.blob(s[0]+Math.cos(an)*16,s[1]-142*sc+Math.sin(an)*5,4,4,[1.3,1.1,.4],.9,1)}}
function ringC(g,c,a){if(window.COZY&&COZY.on())return;var n=20,p=null;for(var i=0;i<=n;i++){var t=i/n*6.283,q=[g[0]+Math.cos(t)*36,g[1]+Math.sin(t)*18];if(p)R.line(p[0],p[1],q[0],q[1],2,c,a);p=q}}
function dPart(p){var s=iso(p.x,p.y,p.z),a=Math.min(1,(p.l-p.t)/p.l*1.6);if(p.k==1)R.blob(s[0],s[1],p.s*2,p.s*2,p.c,a,1);else if(p.k==2){var t=p.t*5+p.x*9,e=Math.cos(t)*p.s,f=Math.sin(t)*p.s*.7;R.poly([s[0]-e,s[1]-f,s[0]+f,s[1]-e*.5,s[0]+e,s[1]+f,s[0]-f,s[1]+e*.5],p.c,a)}else R.blob(s[0],s[1],p.s*1.5,p.s*1.5,p.c,a)}
function dFx(f,now){var t=(now-f.s)/f.d;if(f.k=='tr'){var a=iso(f.a[0],f.a[1],f.za),b=iso(f.b[0],f.b[1],f.zb);
  if(f.q=='eraser'){R.line(a[0],a[1],b[0],b[1],9*(1-t),[1,1,1],.95);R.line(a[0],a[1],b[0],b[1],2.5,[1,.3,.25],1-t)}
  else if(f.q=='taser'){var p=a;for(var i=1;i<=9;i++){var k=i/9,q=[a[0]+(b[0]-a[0])*k+rnd(-9,9)*(i<9),a[1]+(b[1]-a[1])*k+rnd(-9,9)*(i<9)];R.line(p[0],p[1],q[0],q[1],2.5,[.6,.95,1],1-t);p=q}}
  else if(f.q=='spit'){var x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t-Math.sin(t*3.14)*50;R.blob(x,y,13,11,[.02,.02,.06],1);R.blob(x-(b[0]-a[0])*.04,y,8,7,[.02,.02,.06],.8)}
  else if(f.q=='throw'){x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t-Math.sin(t*3.14)*120;R.blob(x,y,8,8,[.15,.17,.12],1);R.blob(x,y,5,5,[.9,.5,.2],1)}
  else{var k0=Math.max(0,t*1.3-.35),k1=Math.min(1,t*1.3);R.line(a[0]+(b[0]-a[0])*k0,a[1]+(b[1]-a[1])*k0,a[0]+(b[0]-a[0])*k1,a[1]+(b[1]-a[1])*k1,2.6,[1,.88,.55],.95)}return}
 var s=iso(f.x,f.y,f.z);if(f.k=='fl')R.blob(s[0],s[1],f.r,f.r,f.c,1-t,1);
 if(f.k=='boom'){var r=f.r*TW*1.5*(.4+.6*Math.sqrt(t));R.blob(s[0],s[1],r,r*.7,f.c,(1-t)*1.2,1);R.blob(s[0],s[1],r*.5,r*.4,[1,1,1],(1-t),1)}
 if(f.k=='ring'){r=20+t*f.r;R.blob(s[0],s[1],r,r*.55,f.c,(1-t)*.6,1)}}
// ---------- плоский слой: цифры, полоски, пузыри
var oc=null,ox=null;
function txt(t,x,y,c,sz,f){ox.font=(f||'700 ')+sz+'px Narrow';ox.textAlign='center';ox.lineWidth=4;ox.strokeStyle='rgba(8,12,14,.9)';ox.lineJoin='round';ox.strokeText(t,x,y);ox.fillStyle=c;ox.fillText(t,x,y)}
function ovl(now){if(!oc){oc=el('ovl');ox=oc.getContext('2d')}var W=innerWidth,Hh=VH();var ow=Math.round(W*DPR),oh=Math.round(Hh*DPR);if(oc.width!=ow||oc.height!=oh){oc.width=ow;oc.height=oh}ox.setTransform(DPR,0,0,DPR,0,0);ox.clearRect(0,0,W,Hh);if(V.cine)return;var z=V.cam.z;
 M.units.forEach(function(u){if(u.dead||u.av<.4)return;var hh=u.e&&u.e.tall||u.sc>1.2&&1.05||(u.at=='lastik'?2.5:prn(u)?.75:u.crouch?1.45:1.95),p=cell2scr(u.fx,u.fy,(u.z||0)+hh);
  if(u.npc){if(u.evu&&!u.seen)return;if(V.hovU===u||V.hl)txt(X(u.n),p[0],p[1]-6,'#f0a23a',15);if(u.mark)txt('!',p[0],p[1]-24-Math.sin(now/250)*4,'#f0a23a',30);return}
  if(u===H&&T.mode!='c')return;if(!u.team&&T.mode!='c')return;if(T.mode!='c'&&!u.al&&u.seen&&!u.dummy&&V.hovU!==u){txt(u.sleep?'спит':u.inv?'ищет':u.sus>.1?'?!':'',p[0],p[1]-6,u.inv||u.sus>.1?'#ffc95e':'#9fc0cf',14);return}
  var w=46,k=Math.max(0,u.hp/u.max);u.hb=u.hb==null?k:u.hb+(k-u.hb)*.07;ox.fillStyle='rgba(8,12,14,.8)';ox.fillRect(p[0]-w/2-1,p[1]-1,w+2,7);ox.fillStyle='#e9e2d0';ox.fillRect(p[0]-w/2,p[1],w*u.hb,5);ox.fillStyle=u.team?'#d8432f':'#58b7b0';ox.fillRect(p[0]-w/2,p[1],w*k,5);
  if(u.team&&!u.al)txt(u.sleep?'спит':u.inv?'ищет':'не видит',p[0],p[1]-6,'#9fc0cf',14);if(u.ow)eye(p[0]+w/2+10,p[1]+2);if(u.supp)txt('прижат',p[0],p[1]-6,'#e7c27a',12);
  if(V.hovU===u&&u.team&&V.hit){var b=V.hit;txt(b.d?'−'+b.d:b.no||'0',p[0],p[1]-22,b.p>=65?'#a8e0a0':b.p>=40?'#f0c060':'#f07860',24);txt(b.t,p[0],p[1]-6,'#e9e2d0',13)}});
 function eye(x,y){ox.strokeStyle='#f0a23a';ox.lineWidth=1.6;ox.beginPath();ox.ellipse(x,y,7,4,0,0,7);ox.stroke();ox.beginPath();ox.arc(x,y,1.8,0,7);ox.stroke()}
 if(V.path&&V.path.length&&!T.busy&&T.mode=='c'){var e=V.path[V.path.length-1],p=cell2scr(e[0],e[1],.15),ok=T.mode!='c'||e[2]<=H.ap;if(T.mode=='c'){txt((ok?'':'мало: ')+Math.ceil(e[2])+' ОД',p[0],p[1],ok?'#f0c060':'#f07860',15);var dn=dangerAt(e[0],e[1]);if(dn)txt('ударят: −'+dn,p[0],p[1]+18,'#ff8268',15)}cov(e[0],e[1])}
 function cov(x,y){if(M.base)return;for(var q=0;q<4;q++){var X=x+[0,1,0,-1][q],Y=y+[-1,0,1,0][q],c=M.in(X,Y)?M.c[Y*M.w+X]:0;if(!c)continue;var p=cell2scr(x+[0,.42,0,-.42][q],y+[-.42,0,.42,0][q],.55);ox.fillStyle='rgba(10,16,18,.75)';ox.strokeStyle=c==2?'#58d0c4':'#f0c060';ox.lineWidth=1.6;ox.beginPath();ox.moveTo(p[0]-7,p[1]-8);ox.lineTo(p[0]+7,p[1]-8);ox.lineTo(p[0]+7,p[1]+1);ox.lineTo(p[0],p[1]+9);ox.lineTo(p[0]-7,p[1]+1);ox.closePath();ox.fill();if(c==2){ox.fillStyle='#58d0c4';ox.fill()}else{ox.save();ox.clip();ox.fillStyle='#f0c060';ox.fillRect(p[0]-8,p[1],16,10);ox.restore()}ox.stroke()}}
 if(V.hl&&M.base){var lp=[];M.props.forEach(function(p){var n=p.act&&!p.hide&&!p.gone&&lbl(p);if(!n)return;n=n.split(':')[0];var s=cell2scr(p.cx,p.cy,p.h==2?2.1:1.3);if(s[0]<-30||s[0]>W+30||s[1]<0||s[1]>Hh)return;s[0]=Math.max(n.length*4+6,Math.min(W-n.length*4-6,s[0]));while(lp.some(function(q){return Math.abs(q[0]-s[0])<(q[2]+n.length)*4&&Math.abs(q[1]-s[1])<16}))s[1]-=17;lp.push([s[0],s[1],n.length]);txt(n,s[0],s[1],'#f0a23a',15)})}
 if(V.hov&&!T.busy&&V.hov.lb0){var pp=V.hov,s=cell2scr(pp.cx,pp.cy,pp.h==2?2.1:1.3);txt(pp.lb0,s[0],s[1],'#f0a23a',16)}
 if(V.tap){var tk=(now-V.tap.s)/480;if(tk>=1)V.tap=null;else{tk=Math.max(0,tk);var tx=((V.tap.x-R.cam.x)*z*DPR+R.W/2)/DPR,ty=((V.tap.y-R.cam.y)*z*DPR+R.H/2)/DPR,te=1-(1-tk)*(1-tk),tr=MOB?14+te*18:6+te*13;[[4.5,'8,12,14',.5],[2,'240,226,192',.95]].forEach(function(q){ox.strokeStyle='rgba('+q[1]+','+q[2]*Math.min(1,1.6*(1-tk))+')';ox.lineWidth=q[0];ox.beginPath();ox.arc(tx,ty,tr,0,7);ox.stroke()});ox.fillStyle='rgba(240,226,192,'+.8*Math.max(0,1-tk*2)+')';ox.beginPath();ox.arc(tx,ty,3,0,7);ox.fill()}}
 V.fl=V.fl.filter(function(f){var t=(now-f.s)/1300;if(t>1)return false;var p=cell2scr(f.x,f.y,f.z);ox.globalAlpha=t>.7?(1-t)/.3:1;var k=t<.12?1.5-t*4:1;txt(f.t,p[0]+f.o,p[1]-t*46-f.o,f.c,(f.b?28:18)*k);ox.globalAlpha=1;return true});
 V.bub=V.bub.filter(function(b){if(now-b.s>b.d||b.u.dead||b.u.gone)return false;var p=cell2scr(b.u.fx,b.u.fy,Math.max(2.25,(b.u.e&&b.u.e.tall||0)+.3)),w=250;ox.font='16px Narrow';var L=[],l='';b.t.split(' ').forEach(function(a){if(ox.measureText(l+' '+a).width>w&&l){L.push(l);l=a}else l=l?l+' '+a:a});L.push(l);var mw=Math.max.apply(0,L.map(function(q){return ox.measureText(q).width}))+20,h=L.length*19+12,y=Math.max(p[1]-h-8,T.mode=='c'?(MOB?86:176):MOB&&!M.base&&innerWidth>innerHeight?Math.max(66,el('goal').getBoundingClientRect().bottom+6):6);p[0]=Math.max(mw/2+6,Math.min(innerWidth-mw/2-6,p[0]));if(MOB)['side','bend'].forEach(function(i){var r=el(i).getBoundingClientRect();if(r.width&&p[0]+mw/2>r.left-6&&y<r.bottom&&y+h>r.top)p[0]=Math.max(mw/2+6,r.left-6-mw/2)});V.bb=[p[0]-mw/2,y,mw,h+8,now];var a=Math.min(1,(now-b.s)/150,(b.d-(now-b.s))/250);ox.globalAlpha=a;ox.fillStyle='#e9e2d0';ox.beginPath();ox.roundRect(p[0]-mw/2,y,mw,h,3);ox.fill();ox.beginPath();ox.moveTo(p[0]-6,y+h-1);ox.lineTo(p[0]+6,y+h-1);ox.lineTo(p[0],y+h+8);ox.fill();ox.fillStyle='#1a2226';ox.textAlign='center';L.forEach(function(q,i){ox.fillText(q,p[0],y+20+i*19)});ox.globalAlpha=1;return true})}
