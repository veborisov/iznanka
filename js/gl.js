// Отрисовка: WebGL2, пачки четырёхугольников, маска «карандаша», итоговый проход
'use strict';
var TW=64,TH=32,ZK=78.4;
var R=(function(){
  var cv,gl,prog,post,vao,vbo,ibo,MAXQ=9000,buf=new Float32Array(MAXQ*4*12),nq=0,units=[],tex={},arr=null,blank=null,layerN={},fbo,cTex,mTex,fw=0,fh=0,U={},P={};
  var T={W:0,H:0,cam:{x:0,y:0,z:1},paper:[.5,.55,.6],shake:0,glitch:0,flash:0,flashCol:[1,1,1],erase:0,time:0,vig:.55,inkworld:1,sat:1};
  var VS=`#version 300 es
  layout(location=0)in vec2 p;layout(location=1)in vec2 uv;layout(location=2)in vec2 t;layout(location=3)in vec3 l;layout(location=4)in vec3 e;
  uniform vec4 cam;uniform vec2 vp;out vec2 vuv;flat out ivec2 vt;out vec3 vl;out vec3 ve;
  void main(){vec2 s=(p-cam.xy)*cam.z/vp*2.;gl_Position=vec4(s.x,-s.y,0,1);vuv=uv;vt=ivec2(t+.5);vl=l;ve=e;}`;
  var FS=`#version 300 es
  precision highp float;precision highp sampler2DArray;
  uniform sampler2D s0,s1,s2,s3,s4,s5,s6;uniform sampler2DArray sa;uniform float wet;in vec2 vuv;flat in ivec2 vt;in vec3 vl;in vec3 ve;
  layout(location=0)out vec4 o;layout(location=1)out vec4 m;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return n(p)*.55+n(p*2.3+7.)*.28+n(p*5.1+3.)*.17;}
  const vec3 Y=vec3(.3,.5,.2);
  #ifdef LOW
  #define fb n
  #endif
  void main(){vec4 c;vec2 dx=dFdx(vuv),dy=dFdy(vuv);int t=vt.x;float al=ve.x;vec3 lt=vl,spec=vec3(0);
   if(t==9){float r=length(vuv);float g=max(0.,1.-r);g=g*g*(3.-2.*g);if(vt.y==1){o=vec4(vl*g*ve.x,0.);m=vec4(0);return;}c=vec4(vl,1.)*g*ve.x;o=c;m=vec4(ve.y*c.a,0,0,c.a);return;}
   if(t==10){c=vec4(1);}
   else if(t==8||t==11){float ly=float(vt.y);c=textureGrad(sa,vec3(vuv,ly),dx,dy);
     float H=0.;
  #ifndef LOW
     vec2 e=vec2(.0032,.0022);H=dot(textureGrad(sa,vec3(vuv-e,ly),dx,dy).rgb-textureGrad(sa,vec3(vuv+e,ly),dx,dy).rgb,Y);
  #endif
     float g0=dot(c.rgb,Y);c.rgb*=1.-clamp(H*1.15,-.30,.34);
     if(vt.y<12){vec2 w=vuv*4.;float d=fb(w*.55+11.),q=fb(w*1.7);
       if(t==11){al=smoothstep(.40,.62,ve.x+(q-.5)*.75+(g0-.35)*.35);if(al<.01)discard;c.rgb*=mix(.62,1.,smoothstep(.45,.95,al));}
       c.rgb*=mix(.76,1.08,smoothstep(.18,.76,d))*mix(.86,1.06,q);
       float p=smoothstep(.52,.74,fb(w*.42+31.)+(.42-g0)*.35)*wet;c.rgb*=1.-.36*p;
       spec=(vl*vl*.20+vl*.05)*p*(.55+.9*n(w*vec2(3.,3.)))*(1.-H*3.);}
     else{vec2 w=vec2(vuv.x*2.4,vuv.y*2.3);float st=n(vec2(w.x*7.,w.y*.7)),d=fb(w*1.3+5.);
       c.rgb*=mix(.80,1.05,smoothstep(.2,.7,d))*(1.-.20*st*smoothstep(.75,.1,vuv.y));
       c.rgb*=mix(1.,.42,smoothstep(.72,1.02,vuv.y+(d-.5)*.22));}}
   else if(t==0)c=textureGrad(s0,vuv,dx*.72,dy*.72);else if(t==1)c=textureGrad(s1,vuv,dx*.72,dy*.72);else if(t==2)c=textureGrad(s2,vuv,dx*.72,dy*.72);
   else if(t==3)c=textureGrad(s3,vuv,dx*.72,dy*.72);else if(t==4)c=textureGrad(s4,vuv,dx*.72,dy*.72);else if(t==5)c=textureGrad(s5,vuv,dx*.72,dy*.72);else c=textureGrad(s6,vuv,dx*.72,dy*.72);
  #ifdef LOW
   if(t<8&&(vt.y==0||vt.y==4)&&ve.z<.5){float g1=dot(c.rgb,Y);c.rgb=mix(vec3(g1),c.rgb,.80);}
  #else
   if(t<8&&c.a>.02&&(vt.y==0||vt.y==4)&&ve.z<.5){vec2 z=vec2(textureSize(s0,0));if(t==1)z=vec2(textureSize(s1,0));else if(t==2)z=vec2(textureSize(s2,0));else if(t==3)z=vec2(textureSize(s3,0));else if(t==4)z=vec2(textureSize(s4,0));else if(t==5)z=vec2(textureSize(s5,0));else if(t==6)z=vec2(textureSize(s6,0));
     vec2 e=vec2(1.1,1.4)/z;vec4 a,b;if(t==0){a=texture(s0,vuv-e);b=texture(s0,vuv+e);}else if(t==1){a=texture(s1,vuv-e);b=texture(s1,vuv+e);}else if(t==2){a=texture(s2,vuv-e);b=texture(s2,vuv+e);}else if(t==3){a=texture(s3,vuv-e);b=texture(s3,vuv+e);}else if(t==4){a=texture(s4,vuv-e);b=texture(s4,vuv+e);}else if(t==5){a=texture(s5,vuv-e);b=texture(s5,vuv+e);}else{a=texture(s6,vuv-e);b=texture(s6,vuv+e);}
     float g0=dot(c.rgb,Y),k=min(a.a,b.a),H=dot(c.rgb*2.-a.rgb-b.rgb,Y)*(vt.y==0?.62:.38)*k;c.rgb=max(vec3(0),c.rgb*(1.+clamp(H/(g0+.12),-.4,.5)));
     float g1=dot(c.rgb,Y);c.rgb=mix(vec3(g1),c.rgb,.80);
     if(vt.y==4){vec2 w=vuv*z/46.;float d=fb(w);c.rgb*=mix(.84,1.05,smoothstep(.22,.72,d));c.rgb=mix(c.rgb,c.a*vec3(.16,.13,.10),.14*smoothstep(.52,.75,fb(w*1.9+9.)));}}
  #endif
   if(vt.y==2&&t<8){float g=dot(c.rgb,vec3(.3,.5,.2));c.rgb=vec3(g*.55,g*.95,g*1.25);}
   if(vt.y==3&&t<8){float g=dot(c.rgb,vec3(.3,.5,.2));c.rgb=mix(vec3(g),c.rgb,.35)*vec3(1.15,.8,.75);}
   float gl0=dot(lt,Y);if(t!=10)lt=mix(vec3(gl0),lt,.74);float mx=max(lt.r,max(lt.g,lt.b));vec3 r=c.rgb*lt*(mx>1.05?(1.05+(mx-1.05)*.24)/mx:1.)*(t<8&&vt.y==0?mix(1.,.86,smoothstep(.55,1.15,mx)):1.);r=mix(r,vec3(c.a),clamp(ve.z,0.,1.));
   r+=spec*(1.-clamp(ve.z,0.,1.));o=vec4(r,c.a)*al;m=vec4(ve.y*o.a,0,0,o.a);}`;
  var PVS=`#version 300 es
  out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}`;
  var PFS=`#version 300 es
  precision highp float;uniform sampler2D c,k;uniform vec2 px;uniform vec4 cam;uniform vec3 paper;uniform float time,glitch,vig,flash,sat,ink0,ex;uniform vec3 fcol;in vec2 v;out vec4 o;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float L(vec2 u){return dot(texture(c,u).rgb,vec3(.3,.55,.15));}
  void main(){vec2 u=v;
   if(glitch>0.){float r=floor(v.y*48.);float a=step(1.-glitch*.55,h(vec2(r,floor(time*18.))));u.x+=a*(h(vec2(r,floor(time*18.)+3.))-.5)*.14*glitch;}
   vec4 col=texture(c,u);float s=texture(k,u).r;
   if(glitch>0.){col.r=texture(c,u+vec2(.006*glitch,0)).r;col.b=texture(c,u-vec2(.006*glitch,0)).b;}
   vec3 res=col.rgb;
  #ifndef LOW
   vec3 b1=(texture(c,u+px*vec2(1.2,.6)).rgb+texture(c,u-px*vec2(1.2,.6)).rgb+texture(c,u+px*vec2(-.6,1.2)).rgb+texture(c,u+px*vec2(.6,-1.2)).rgb)*.25;
   vec3 b2=(texture(c,u+px*vec2(7.,3.)).rgb+texture(c,u-px*vec2(7.,3.)).rgb+texture(c,u+px*vec2(-3.,7.)).rgb+texture(c,u+px*vec2(3.,-7.)).rgb)*.25;
   float ld=clamp(dot((col.rgb-b1)*.22+(b1-b2)*.24,vec3(.3,.5,.2)),-.10,.10)*(1.-s);res=max(vec3(0),col.rgb+ld);
  #endif
   if(s>.003){vec2 w=(vec2(u.x,1.-u.y)/px*1.-.5/px)/cam.z+cam.xy;
     vec2 j=vec2(n(w*.06+floor(time*3.)*7.)-.5,n(w*.06+40.+floor(time*3.)*5.)-.5)*px*2.2;
     float e=abs(L(u+j+vec2(px.x,0))-L(u+j-vec2(px.x,0)))+abs(L(u+j+vec2(0,px.y))-L(u+j-vec2(0,px.y)));
     float lum=dot(col.rgb,vec3(.3,.55,.15));
     float hs=sin((w.x*.9+w.y*1.8)*.55+n(w*.05)*5.),h2=sin((w.x*.9-w.y*1.8)*.6+n(w*.04)*5.);
     float g=.93+.10*n(w*.35)+.05*n(w*1.7);
     float ink=smoothstep(.05,.30,e)*.85+smoothstep(.42,.12,lum)*(.5+.5*hs)*.42+smoothstep(.22,.02,lum)*(.5+.5*h2)*.35;
     vec3 sk=paper*g*(1.-clamp(ink,0.,.92));
     float rr=max(0.,col.r-max(col.g,col.b)*1.35);sk=mix(sk,vec3(.80,.22,.14)*g,clamp(rr*2.2,0.,.75));
     if(ink0<.5){float gy=dot(col.rgb,vec3(.33)),f1=n(w*.012+time*.03),f2=n(w*.035-time*.02);float bg=1.-smoothstep(.0,.11,gy);vec3 fg=mix(vec3(.080,.092,.105),paper*vec3(.125,.135,.15),.45);float cl=n(w*vec2(.0042,.0085)+vec2(time*.021,-time*.012))*.62+n(w*vec2(.0105,.021)-vec2(time*.03,0.))*.38;sk=mix(fg+gy*vec3(.36,.40,.45),fg*(.78+1.15*smoothstep(.28,.85,cl)),bg)*(.75+.35*f1+.25*f2);}
     float m=smoothstep(.0,1.,s+(n(w*.09)-.5)*.5*(1.-abs(s*2.-1.)));res=mix(res,sk,clamp(m,0.,1.));}
   float gr=dot(res,vec3(.33));res=mix(vec3(gr),res,sat*.88);
   if(ink0<.5){res*=ex;res=res/(1.+.22*res*res);vec3 cs=clamp(res,0.,1.);res=mix(res,cs*cs*(3.-2.*cs),.42);float l2=dot(res,vec3(.3,.55,.15));res*=mix(vec3(.90,.98,1.07),vec3(1.035,1.,.94),smoothstep(.05,.55,l2));}
   res=mix(res,fcol,flash);
   vec2 q=v-.5;res*=1.-vig*smoothstep(.25,.95,dot(q,q)*2.2);
   res+=(h(v*917.+fract(time))-.5)*.022;o=vec4(res,1);}`;
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x}
  function pr(a,b){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,a));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,b));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
  // две пары программ: обычная и простая (QL.low), простая собирается при первой надобности
  var PR=[];function use(k){if(!PR[k]){var d=function(s){return k?s.replace('#version 300 es','#version 300 es\n#define LOW'):s},a=pr(VS,d(FS)),b=pr(PVS,d(PFS)),u={},p={};
    ['cam','vp','s0','s1','s2','s3','s4','s5','s6','sa','wet'].forEach(function(n){u[n]=gl.getUniformLocation(a,n)});
    ['c','k','px','cam','paper','time','glitch','vig','flash','fcol','sat','ink0','ex'].forEach(function(n){p[n]=gl.getUniformLocation(b,n)});PR[k]=[a,b,u,p]}prog=PR[k][0];post=PR[k][1];U=PR[k][2];P=PR[k][3]}
  T.init=function(c){cv=c;gl=c.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)return false;
    PR=[];QL.gl(gl);use(QL.low);T.max=gl.getParameter(gl.MAX_TEXTURE_SIZE);
    vao=gl.createVertexArray();gl.bindVertexArray(vao);vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);
    [[0,2,0],[1,2,2],[2,2,4],[3,3,6],[4,3,9]].forEach(function(a){gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,48,a[2]*4)});
    var ix=new Uint16Array(MAXQ*6);for(var i=0;i<MAXQ;i++){var o=i*4;ix.set([o,o+1,o+2,o,o+2,o+3],i*6)}
    ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);gl.bindVertexArray(null);
    blank=gl.createTexture();gl.activeTexture(gl.TEXTURE0+9);gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    T.gl=gl;return true};
  // картинка больше предела видеокарты или мало памяти: уменьшить, координаты считаются от исходного размера
  function fit(img){var k=Math.min(QL.tex(),T.max/Math.max(img.width,img.height));if(k>=1)return img;var c=document.createElement('canvas');c.width=Math.floor(img.width*k);c.height=Math.floor(img.height*k);var x=c.getContext('2d');if(!x)return img;x.imageSmoothingQuality='high';x.drawImage(img,0,0,c.width,c.height);return c}
  T.addTex=function(n,img,sz){if(tex[n])return;var im=fit(img);var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+9);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(im!==img)im.width=im.height=0;gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,2);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);tex[n]={t:t,w:sz?sz[0]:img.width,h:sz?sz[1]:img.height}};
  // видеокарта забыла всё: список того, что было, и чистый лист
  T.forget=function(){var L=Object.keys(tex);tex={};layerN={};cTex=mTex=fbo=null;nq=0;units=[];return L};
  T.hasTex=function(n){return !!tex[n]};
  T.dropTex=function(n){if(tex[n]){gl.deleteTexture(tex[n].t);delete tex[n]}};
  // телефон: место под все покрытия сразу (ровный цвет), сами картинки приходят по одной; уменьшенные копии считаются разом перед кадром
  var mip=0;T.texSlots=function(names,S){T.setArray(names.map(function(n){var c=document.createElement('canvas');c.width=c.height=S;var x=c.getContext('2d');x.fillStyle=n[0]=='f'?'#8a7f6c':'#7d8a86';x.fillRect(0,0,S,S);return[n,c]}),S)};
  T.putTex=function(n,c){if(layerN[n]==null)return;gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_2D_ARRAY,arr);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,layerN[n],c.width,c.height,1,gl.RGBA,gl.UNSIGNED_BYTE,c);mip=1};
  T.setArray=function(list,S){S=S||512;arr=gl.createTexture();gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_2D_ARRAY,arr);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,8,gl.RGBA8,S,S,list.length);
    list.forEach(function(a,i){layerN[a[0]]=i;gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,a[1])});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.REPEAT)};
  T.layer=function(n){return layerN[n]|0};
  T.resize=function(w,h){T.W=w;T.H=h;cv.width=w;cv.height=h;if(cTex){gl.deleteTexture(cTex);gl.deleteTexture(mTex);gl.deleteFramebuffer(fbo)}
    function mk(){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
    cTex=mk();mTex=mk();fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,cTex,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,mTex,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.bindFramebuffer(gl.FRAMEBUFFER,null)};
  T.begin=function(ink,voidc){use(QL.low);nq=0;units=[];gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,T.W,T.H);gl.clearBufferfv(gl.COLOR,0,ink?(T.ink0?[.8,.8,.8,1]:[0,0,0,1]):voidc.concat(1));gl.clearBufferfv(gl.COLOR,1,[ink?1:0,0,0,1]);
    gl.useProgram(prog);gl.uniform4f(U.cam,T.cam.x+T.sx|0,T.cam.y+T.sy|0,T.cam.z,0);gl.uniform2f(U.vp,T.W,T.H);for(var i=0;i<7;i++)gl.uniform1i(U['s'+i],i);gl.uniform1i(U.sa,8);gl.uniform1f(U.wet,T.wet||0);gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_2D_ARRAY,arr);if(mip){mip=0;gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}
    // в ячейках 0 и 1 после T.end лежит сам кадр: рисовать в него и читать его нельзя, Safari такой вызов отбрасывает
    for(i=0;i<2;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,blank)}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);T.quads=0;T.calls=0};
  function flush(){if(!nq)return;for(var i=0;i<units.length;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[units[i]].t)}
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,nq*48);gl.drawElements(gl.TRIANGLES,nq*6,gl.UNSIGNED_SHORT,0);T.quads+=nq;T.calls++;nq=0;units=[]}
  function unit(n){var i=units.indexOf(n);if(i<0){if(units.length>=7)flush();units.push(n);i=units.length-1}return i}
  // общий четырёхугольник: xy[8], uv[8], t, layer, light[12] или rgb, a, sk, fl
  T.quad=function(xy,uv,t,ly,l,a,sk,fl){if(nq>=MAXQ)flush();var o=nq*48,b=buf,m=l.length===12,ska=sk.length;for(var i=0;i<4;i++){b[o++]=xy[i*2];b[o++]=xy[i*2+1];b[o++]=uv[i*2];b[o++]=uv[i*2+1];b[o++]=t;b[o++]=ly;var k=m?i*3:0;b[o++]=l[k];b[o++]=l[k+1];b[o++]=l[k+2];b[o++]=a.length?a[i]:a;b[o++]=ska?sk[i]:sk;b[o++]=fl||0}nq++};
  var _x=new Array(8),_u=new Array(8);
  // спрайт из атласа: fr=[x,y,w,h,ox,oy]; X,Y — точка ног на экране мира
  // седьмой элемент -1: кадр боя, на телефоне он в отдельной картинке ИМЯ~ (js/load.js)
  T.spr=function(n,fr,X,Y,sc,l,a,sk,fl,flip,mode,sq){if(!fr)return;if(window.ATK&&ATK[n])sc/=ATK[n];if(fr[6]===-1)n+='~';var T0=tex[n];if(!T0)return;var u=unit(n),w=fr[2]*sc,h=fr[3]*sc*(sq||1),x0=X+(flip?-(fr[4]+fr[2])*sc:fr[4]*sc),y0=Y+fr[5]*sc*(sq||1),u0=fr[0]/T0.w,u1=(fr[0]+fr[2])/T0.w,v0=fr[1]/T0.h,v1=(fr[1]+fr[3])/T0.h;if(flip){var q=u0;u0=u1;u1=q}
    _x[0]=x0;_x[1]=y0;_x[2]=x0+w;_x[3]=y0;_x[4]=x0+w;_x[5]=y0+h;_x[6]=x0;_x[7]=y0+h;_u[0]=u0;_u[1]=v0;_u[2]=u1;_u[3]=v0;_u[4]=u1;_u[5]=v1;_u[6]=u0;_u[7]=v1;T.quad(_x,_u,u,mode||0,l,a,sk,fl)};
  T.tq=function(n,fr,xy,l,a,sk,mode){var T0=tex[n];if(!T0||!fr)return;var u0=fr[0]/T0.w,u1=(fr[0]+fr[2])/T0.w,v0=fr[1]/T0.h,v1=(fr[1]+fr[3])/T0.h;T.quad(xy,[u0,v0,u1,v0,u1,v1,u0,v1],unit(n),mode||0,l,a,sk||0,0)};
  T.shad=function(n,fr,X,Y,sc,dx,dy,a){if(window.ATK&&ATK[n])sc/=ATK[n];if(fr[6]===-1)n+='~';var x0=X+fr[4]*sc,x1=x0+fr[2]*sc,t=-fr[5]*sc,b=t-fr[3]*sc,yb=b<0?-b*.5:0,q=Math.max(0,b);T.tq(n,fr,[x0+t*dx,Y+t*dy,x1+t*dx,Y+t*dy,x1+q*dx,Y+q*dy+yb,x0+q*dx,Y+q*dy+yb],[0,0,0],a,0,1)};
  T.blob=function(X,Y,rx,ry,c,a,add,sk){_x[0]=X-rx;_x[1]=Y-ry;_x[2]=X+rx;_x[3]=Y-ry;_x[4]=X+rx;_x[5]=Y+ry;_x[6]=X-rx;_x[7]=Y+ry;T.quad(_x,[-1,-1,1,-1,1,1,-1,1],9,add?1:0,c,a,sk||0,0)};
  T.poly=function(xy,c,a,sk){T.quad(xy,[0,0,1,0,1,1,0,1],10,0,c,a,sk||0,0)};
  T.line=function(x0,y0,x1,y1,w,c,a){var dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy)||1,nx=-dy/d*w/2,ny=dx/d*w/2;T.poly([x0+nx,y0+ny,x1+nx,y1+ny,x1-nx,y1-ny,x0-nx,y0-ny],c,a)};
  T.end=function(){flush();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,T.W,T.H);gl.disable(gl.BLEND);gl.useProgram(post);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,cTex);gl.activeTexture(gl.TEXTURE0+1);gl.bindTexture(gl.TEXTURE_2D,mTex);
    gl.uniform1i(P.c,0);gl.uniform1i(P.k,1);gl.uniform2f(P.px,1/T.W,1/T.H);gl.uniform4f(P.cam,T.cam.x,T.cam.y,T.cam.z,0);gl.uniform3fv(P.paper,T.paper);gl.uniform1f(P.time,T.time%1000);gl.uniform1f(P.glitch,T.glitch);gl.uniform1f(P.vig,T.vig);gl.uniform1f(P.flash,T.flash);gl.uniform3fv(P.fcol,T.flashCol);gl.uniform1f(P.sat,T.sat);gl.uniform1f(P.ink0,T.ink0||0);gl.uniform1f(P.ex,T.ex||1.);
    gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLES,0,3)};
  T.sx=0;T.sy=0;return T})();
function iso(x,y,z){return [(x-y)*TW,(x+y)*TH-(z||0)*ZK]}
// то же, но с высотой клетки (крыши, лестницы, помосты)
function hzF(x,y){if(typeof M=='undefined'||!M||!M.hz)return 0;var a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;function g(p,q){return p<0||q<0||p>=M.w||q>=M.h?0:M.hz[q*M.w+p]}if(u<.01&&v<.01)return g(a,b);return (g(a,b)*(1-u)+g(a+1,b)*u)*(1-v)+(g(a,b+1)*(1-u)+g(a+1,b+1)*u)*v}
function isoH(x,y,z){return iso(x,y,(z||0)+hzF(x,y))}
function isoC(x,y,z){return iso(x,y,(z||0)+(typeof M!='undefined'&&M&&M.hz?hzF(Math.round(x),Math.round(y)):0))}
