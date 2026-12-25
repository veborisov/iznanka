// Реализм: тени от ламп, затенение у стен и под мебелью, стыки покрытий, мусор, трещины, потёки
'use strict';
var REAL=(function(){
 var T={on:1},LS=[],lm=null,cel=null,hs=function(a,b){var s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 var GR=['f_asphalt','f_dirt','f_grass'],WET={yard:1,factory:.45,archive:.35,metro:.5,hospital:.3,xmetro:.6,xcold:.7,xlate:.4};
 var SZ={leaves:.62,rubble:.55,trash:.6,glass:.34,planks:.62,papers:.42};
 var BAG={yard:['leaves','leaves','trash','glass','rubble','papers','planks'],factory:['rubble','trash','glass','planks'],archive:['papers','papers','trash','rubble'],hospital:['papers','glass','rubble','trash'],metro:['trash','papers','rubble','glass'],flat:[],final:['papers','papers']};
 function thn(){for(var k in THEME)if(THEME[k]===M.th)return k;return ''}
 function L(){return ATL.litter&&R.hasTex('litter')?ATL.litter:null}
 T.base=function(f){return M.th===THEME.yard&&GR.indexOf(f)>0?'f_asphalt':f};
 T.frame=function(){if(lm!==M){lm=M;T.th=thn();R.wet=M.base?0:(WET[T.th]||0);R.ex={yard:1.2,factory:1.55,archive:1.3,metro:1.3,hospital:1.15}[T.th]||(M.base?1.08:1.2);R.ink0=(M.th.paper[0]>.84)?1:0;scatter()}
  LS=M.lights.filter(function(l){return !M.er[Math.round(l.y)*M.w+Math.round(l.x)]})};
 // разброс мусора: постоянный для карты, у стен гуще; только картинка, проход не меняет
 function scatter(){cel=[];var B=BAG[T.th]||['papers','trash','rubble'],s=(M.seed||1)%997,yd=T.th=='yard';if(M.base)B=[];
  for(var y=1;y<M.h-1;y++)for(var x=1;x<M.w-1;x++){var i=y*M.w+x;if(!M.f[i]||M.f[i]=='void'||M.wl[i])continue;var w=0;[-1,1,-M.w,M.w].forEach(function(o){if(M.wl[i+o]||M.b[i+o])w++});
   var r=hs(i,s),q=hs(i,s+1),dx=hs(i,s+2)*.7-.35,dy=hs(i,s+3)*.7-.35;
   if(B.length&&r<(w?.12:.028)&&!M.b[i]){var n0=0,k0=Math.floor(q*B.length);/* один и тот же рисунок не ближе трёх клеток */for(var t=0;t<B.length&&!n0;t++){var c0=B[(k0+t)%B.length];if(!cel.some(function(o){return o.n==c0&&Math.abs(o.x-x-dx)<3&&Math.abs(o.y-y-dy)<3}))n0=c0}if(n0)cel.push({x:x+dx,y:y+dy,i:i,n:n0,s:SZ[n0]*(.8+hs(i,s+4)*.4),f:hs(i,s+5)<.5,a:.96})}
   else if(!M.base&&r>.90&&M.f[i]!='f_grass'&&M.f[i]!='f_dirt'&&M.f[i]!='f_carpet')cel.push({x:x+dx,y:y+dy,i:i,n:q<.4?'crack1':q<.62?'crack2':'stain1',k:1,s:1+hs(i,s+4)*.9,f:hs(i,s+5)<.5,a:q<.62?.5:.42})}}
 // стык асфальта, земли и травы по углам клеток, рваный край делает шейдер
 T.splat=function(x,y,i,xy,uv,lt,al,sk){if(M.wl[i]&&GR.indexOf(M.f[i])<0)return;if(GR.indexOf(M.f[i])<0)return;for(var g=1;g<3;g++){var a=[0,0,0,0],any=0;for(var q=0;q<4;q++){var cx=x+(q==1||q==2?1:0),cy=y+(q>1?1:0),n=0,m=0;for(var e=0;e<4;e++){var X=cx-(e&1),Y=cy-(e>>1);if(!M.in(X,Y))continue;var f=M.f[Y*M.w+X],k=GR.indexOf(f);if(k<0)continue;n++;if(k>=g)m++}a[q]=n?m/n*al[q]:0;any+=a[q]}if(any>.01)R.quad(xy,uv,11,R.layer(GR[g]),lt,a,sk,M.ev[i])}};
 function lightDir(x,y,z){var vx=0,vy=0,s=0,i=Math.round(y)*M.w+Math.round(x);for(var k=0;k<LS.length;k++){var l=LS[k],dx=x-l.x,dy=y-l.y,d=Math.hypot(dx,dy);if(d>l.r*1.15||d<.35||l.p&&l.p.gone)continue;if(!line(Math.round(l.x),Math.round(l.y),Math.round(x),Math.round(y)))continue;var w=(1-d/(l.r*1.15))*(l.c[0]*.3+l.c[1]*.5+l.c[2]*.2),q=Math.min(1.5,d*.55/Math.max(.7,l.z));vx+=dx/d*w*q;vy+=dy/d*w*q;s+=w}
  if(s>.04)return[vx/s,vy/s,Math.min(1,.30+s*1.5)];return[-.28,.42,.30]}
 function hull(P){P.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});function h(A){var r=[];A.forEach(function(p){while(r.length>1&&(r[r.length-1][0]-r[r.length-2][0])*(p[1]-r[r.length-2][1])-(r[r.length-1][1]-r[r.length-2][1])*(p[0]-r[r.length-2][0])<=0)r.pop();r.push(p)});r.pop();return r}return h(P).concat(h(P.slice().reverse()))}
 function fill(P,a){for(var k=1;k<P.length-1;k+=2){var p=P[0],q=P[k],r=P[k+1],s=P[Math.min(k+2,P.length-1)];R.poly([p[0],p[1],q[0],q[1],r[0],r[1],s[0],s[1]],[0,0,0],a)}}
 // выпуклое пятно с мягким краем: ядро и растушёвка наружу
 function soft(P,w,a){fill(P,a);var n=P.length,cx=0,cy=0;P.forEach(function(p){cx+=p[0]/n;cy+=p[1]/n});var O=P.map(function(p){var x=p[0]-cx,y=(p[1]-cy)*2,d=Math.hypot(x,y)||1;return[p[0]+x/d*w,p[1]+y/d*w*.5]});for(var i=0;i<n;i++){var j=(i+1)%n;R.poly([P[i][0],P[i][1],P[j][0],P[j][1],O[j][0],O[j][1],O[i][0],O[i][1]],[0,0,0],[a,a,0,0])}}
 function foot(p,e,dx,dy){var x0=p.x-.5-e,y0=p.y-.5-e,x1=p.x+p.w-.5+e,y1=p.y+p.d-.5+e;return[iso(x0+dx,y0+dy),iso(x1+dx,y0+dy),iso(x1+dx,y1+dy),iso(x0+dx,y1+dy)]}
 var THIN={tree:1,lamppost:1,floorlamp:1,chair:1,officechair:1,plant:1,swing:1};
 T.ground=function(on){if(!M)return;var W=M.w,l=[0,0,0],A=L();
  if(A)cel.forEach(function(c){var X=(c.x-c.y)*TW,Y=(c.x+c.y)*TH;if(!on(X,Y))return;var a=M.sv[c.i]*(1-M.ev[c.i])*c.a;if(a<.03)return;lightAt(Math.round(c.x),Math.round(c.y),l);var fr=A[c.n];if(!fr)return;var g=c.k?[0,0,0]:[l[0]*.85+.03,l[1]*.85+.03,l[2]*.85+.03];R.spr('litter',fr,X,Y,.5*c.s,g,a,1-M.rv[c.i],0,c.f,0,1)});
  // затенение пола у стен
  for(var y=0;y<M.h;y++)for(var x=0;x<W;x++){var i=y*W+x;if(!M.wl[i]||M.sv[i]<.05||!on((x-y)*TW,(x+y)*TH))continue;var k=.62*M.sv[i]*(1-M.ev[i]),t=.12,o=.62;
   for(var q=0;q<4;q++){var nx=x+[0,1,0,-1][q],ny=y+[-1,0,1,0][q];if(!M.in(nx,ny)||!M.f[ny*W+nx]||M.wl[ny*W+nx])continue;var a,b,c,d,u=isW(q%2?x:x-1,q%2?y-1:y)?.5:t,v=isW(q%2?x:x+1,q%2?y+1:y)?.5:t;
    // тень только вдоль самой стены: у торца она не шире стены, иначе на полу виден тёмный ромб
    if(q==0){a=iso(x-u,y-t);b=iso(x+v,y-t);c=iso(x+v,y-t-o);d=iso(x-u,y-t-o)}else if(q==1){a=iso(x+t,y-u);b=iso(x+t,y+v);c=iso(x+t+o,y+v);d=iso(x+t+o,y-u)}else if(q==2){a=iso(x+v,y+t);b=iso(x-u,y+t);c=iso(x-u,y+t+o);d=iso(x+v,y+t+o)}else{a=iso(x-t,y+v);b=iso(x-t,y-u);c=iso(x-t-o,y-u);d=iso(x-t-o,y+v)}
    R.poly([a[0],a[1],b[0],b[1],c[0],c[1],d[0],d[1]],[0,0,0],[k,k,0,0])}}
  // мебель: плотное пятно под дном и тень от ближайшей лампы
  M.props.forEach(function(p){if(p.flat||p.wall||!p.h||p.gone||p.fly)return;var X=(p.cx-p.cy)*TW,Y=(p.cx+p.cy)*TH;if(!on(X,Y))return;var j=Math.round(p.cy)*W+Math.round(p.cx),v=(p.sv||M.sv[j])*(1-M.ev[j])*(.3+.7*M.rv[j]);if(v<.05)return;var d=p.ld||(p.ld=null),D=lightDir(p.cx,p.cy),h=p.h==2?1.05:.5;
   if(THIN[p.n]){var fr=ATL.props[p.n],s=iso(p.cx,p.cy);if(p.n!='lamppost'&&p.n!='floorlamp'&&fr){var e=iso(D[0],D[1]);R.shad(fr[9]||'props',fr,s[0],s[1],.75,e[0]/ZK*.8,e[1]/ZK*.8,.42*D[2]*v)}R.blob(s[0],s[1]+2,26,13,[0,0,0],.55*v,0);return}
   soft(hull(foot(p,-.12,0,0).concat(foot(p,-.16,D[0]*h,D[1]*h))),26,.40*D[2]*v);soft(foot(p,-.06,0,0),20,.50*v)})};
 T.ushad=function(u,fr,g,sc,a){if(u.dead||u.fake||u.at=='lastik')return;var t=R.time;if(!u.ldt||t-u.ldt>.05){var D=lightDir(u.fx,u.fy);u.ldt=t;if(!u.ld)u.ld=D;else for(var i=0;i<3;i++)u.ld[i]+=(D[i]-u.ld[i])*.25}var e=iso(u.ld[0],u.ld[1]),k=.40*u.ld[2]*a;if(k<.03||window.FX&&FX.gh)return;R.shad(u.at,fr,g[0],g[1],sc,e[0]/ZK*.8,e[1]/ZK*.8,k*.6);R.shad(u.at,fr,g[0],g[1],sc,e[0]/ZK*.66,e[1]/ZK*.66,k*.5)};
 // прежние рисованные пятна
 T.decal=function(d,on){if(R.ink0||!L())return false;if(d.t=='line')return true;if(d.t=='ink'||d.t=='smudge'||d.t=='crack'||d.t=='page'){var X=(d.x-d.y)*TW,Y=(d.x+d.y)*TH;if(!on(X,Y))return true;var j=Math.round(d.y)*M.w+Math.round(d.x),a=M.sv[j]*(1-M.ev[j]);if(!(a>.02))return true;var fr=L()[{ink:'stain1',smudge:'stain1',crack:'crack1',page:'papers'}[d.t]];if(!fr)return true;var l=d.t=='page'?lightAt(Math.round(d.x),Math.round(d.y),[0,0,0]).map(function(v){return v*.8+.03}):[0,0,0];R.spr('litter',fr,X,Y,.5*(.6+d.s*.5),l,a*(d.t=='page'?.9:.5),1-M.rv[j],0,d.a>3,0,1);return true}return false};
 // стены: потёки и обвалившаяся штукатурка вместо чёрных штрихов
 T.wall=function(x,y,i,h,t,a,sk,LY,LX,fy,fx){if(R.ink0)return false;var A=L();if(!A)return true;var s=(M.seed||1)%997,q=hs(i,s+20);if(q>.30)return true;var Y=fy&&(!fx||q<.15);if(!Y&&!fx)return true;var l=(Y?LY:LX)||[.2,.2,.2];l=[l[0],l[1],l[2]];
  var pl=hs(i,s+21)<.22&&h>2&&T.pls(i),fr=A[pl?'plaster':'stain2'],w=pl?.30+hs(i,s+22)*.16:.42,z0=pl?.35+hs(i,s+23)*.8:.55,z1=z0+(pl?w*1.7:1.65);if(!fr)return true;z1=Math.min(z1,h);function P(u,z){return Y?iso(x+u,y+t,z):iso(x+t,y-u,z)}var p=P(-w,z1),b=P(w,z1),c=P(w,z0),d=P(-w,z0);R.tq('litter',fr,[p[0],p[1],b[0],b[1],c[0],c[1],d[0],d[1]],pl?l:[0,0,0],a*(pl?.92:.5),sk,1);return true};
 var _as=atlases;atlases=function(l,keep){return _as(window.NODRAW?l:l.concat('litter'),keep)};
 T.pls=function(i){return T.th!='yard'&&T.th!='metro'};
 return T})();

