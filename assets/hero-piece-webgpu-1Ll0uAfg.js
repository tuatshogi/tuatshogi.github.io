var e=``+new URL(`hero-glyphs-Cl0cK6GL.bin`,import.meta.url).href,t=[[256,32],[385.4,103.7],[435.5,480],[76.5,480],[126.6,103.7]],n=[256,281.6],r=[58,100],i=1100,a=[.965,.973,.961],o=[.043,.102,.165],s=660,c=1/650,l=820,u=1800,d=9,f=1.8,p=256,m=900,h=[.22,1,.36,1],g=[93,31,2900],_=[.6,0,.95,.55],v=[.2,.8,.4,1],y={scale:[[0,2.6,_],[.6,1,null],[.67,1,v],[.8,1.025,[.5,0,.5,1]],[.91,1,null],[1,1,null]],squash:[[0,1,null],[.6,1,v],[.635,.72,[.4,0,.3,1]],[.72,1.04,null],[.82,1,null],[1,1,null]],turn:[[0,-26,_],[.6,-15,null],[1,-15,null]],tiltX:[[0,24,_],[.6,0,v],[.8,3,[.5,0,.5,1]],[.91,0,null],[1,0,null]],tiltY:[[0,-18,_],[.6,0,null],[1,0,null]],alpha:[[0,0,null],[.1,1,null],[1,1,null]]};function b([e,t,n,r],i){let a=(e,t,n)=>3*e*n*(1-n)**2+3*t*n*n*(1-n)+n**3,o=0,s=1,c=i;for(let t=0;t<24;t+=1)c=(o+s)/2,a(e,n,c)<i?o=c:s=c;return a(t,r,c)}function x(e,t){for(let n=0;n<e.length-1;n+=1){let[r,i,a]=e[n],[o,s]=e[n+1];if(t<=o){let e=(t-r)/(o-r||1);return i+(s-i)*(a?b(a,e):e)}}return e[e.length-1][1]}function S(){let e=e=>r[0]+(r[1]-r[0])*((e-32)/448),i=(r[1]-r[0])/448,a=[0,-i,1].map(e=>e/Math.hypot(i,1)),o=t.reduce((e,t)=>e+t[0],0)/5,s=t.reduce((e,t)=>e+t[1],0)/5,c=[],l=(e,t,r,i,a)=>c.push(e-n[0],t-n[1],r,...i,e/512,t/512,a);for(let n of[!0,!1])for(let r=1;r<4;r+=1)for(let i of[0,r,r+1]){let[r,o]=t[i];n?l(r,o,e(o),a,1):l(r,o,0,[0,0,-1],0)}return t.forEach(([n,r],i)=>{let[a,c]=t[(i+1)%5],u=[c-r,n-a,0];u[0]*((n+a)/2-o)+u[1]*((r+c)/2-s)<0&&(u=u.map(e=>-e));let d=Math.hypot(u[0],u[1]);u=[u[0]/d,u[1]/d,0];let f=[[n,r,0],[a,c,0],[a,c,1],[n,r,0],[a,c,1],[n,r,1]];for(let[t,n,r]of f)l(t,n,r?e(n):0,u,0)}),new Float32Array(c)}var C=`
struct U { model: mat4x4f, view: vec4f, misc: vec4f, wave: vec4f, chars: array<vec4f, ${d}> };
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var tex: texture_2d<f32>;
struct V { @builtin(position) pos: vec4f, @location(0) n: vec3f, @location(1) uv: vec2f, @location(2) flag: f32, @location(3) grow: f32 };
// flag: 0 plain wall, 1 textured top face, 2 ink glyph (uv.x = when it starts to rise, against misc.w).
@vertex fn vs(@location(0) p0: vec3f, @location(1) n: vec3f, @location(2) uv: vec2f, @location(3) flag: f32) -> V {
  var grow = 1.0;
  if (flag > 1.5) {
    let x = clamp((u.misc.w - uv.x) / 0.32, 0.0, 1.0);
    grow = 1.0 - pow(1.0 - x, 3.0);
  }
  // wave.z: how much thicker the lettering is drawn than its mesh (0 = as built).
  let thick = select(1.0, u.wave.z, flag > 1.5 && u.wave.z > 0.0);
  var p = vec3f(p0.xy, p0.z * grow * thick);
  var nl = normalize(vec3f(n.xy * thick, n.z));
  var lifted = 0.0;
  // Hopping characters (wave.w = 1 for the lettering; wave.xy: where the piece lands, in glyph units). chars[i] holds the centre
  // of character uv.y, how high it is off the board and how far it has flipped away from the impact (radians), in glyph units.
  if (flag > 1.5 && u.wave.w > 0.5) {
    let index = min(u32(uv.y + 0.5), 8u);
    let c = u.chars[index];
    let away = c.xy - u.wave.xy;
    let dir = away / max(length(away), 1.0);
    let axis = vec3f(-dir.y, dir.x, 0.0);
    // A quarter turn of twist per flip, alternating in direction, so the flight is not flat.
    let yaw = c.w * 0.25 * select(1.0, -1.0, (index & 1u) == 1u);
    let cy = cos(yaw);
    let sy = sin(yaw);
    var q = p - vec3f(c.xy, 0.0);
    q = vec3f(q.x * cy - q.y * sy, q.x * sy + q.y * cy, q.z);
    let m = vec3f(nl.x * cy - nl.y * sy, nl.x * sy + nl.y * cy, nl.z);
    let cs = cos(c.w);
    let sn = sin(c.w);
    // Rodrigues' rotation about the horizontal axis through the character's foot; thrown outwards in proportion to the height,
    // back in place on landing.
    p = q * cs + cross(axis, q) * sn + axis * dot(axis, q) * (1.0 - cs) + vec3f(c.xy + dir * c.z * 0.3, c.z);
    nl = m * cs + cross(axis, m) * sn + axis * dot(axis, m) * (1.0 - cs);
    lifted = c.z;
  }
  var w = u.model * vec4f(p, 1.0);
  let nw = (u.model * vec4f(nl, 0.0)).xyz;
  var shade = grow;
  // view.w = 1: the shadow pass. The top faces fall onto the board along the light (the same light as the shading), darker the
  // closer the character is to the board; walls are dropped so the shadow does not pile up.
  if (u.view.w > 0.5) {
    let k = length(u.model[0].xyz);
    let h = lifted * k / u.view.z;
    shade = grow * select(0.0, 1.0, n.z > 0.5) * clamp(h * 30.0, 0.0, 1.0) * (1.0 - 0.6 * clamp(h * 2.5, 0.0, 1.0));
    w = vec4f(w.xy + vec2f(0.6, 0.8) * w.z, 0.3, 1.0);
  }
  let d = u.view.z;
  let depth = d - w.z;
  var o: V;
  // Perspective from the camera point (view.xy, height view.z) onto the canvas, whose centre is misc.xy.
  let sx = (u.view.x - u.misc.x) * depth + (w.x - u.view.x) * d;
  let sy = (u.view.y - u.misc.y) * depth + (w.y - u.view.y) * d;
  o.pos = vec4f(sx / u.misc.x, -sy / u.misc.y, (0.5 - w.z / (4.0 * d)) * depth, depth);
  o.n = nw;
  o.uv = uv;
  o.flag = select(flag, 3.0, u.view.w > 0.5);
  o.grow = shade;
  return o;
}
@fragment fn fs(i: V) -> @location(0) vec4f {
  let t = textureSample(tex, samp, i.uv);
  let face = vec3f(${a.join(`, `)});
  if (i.grow <= 0.001) { discard; }
  if (i.flag > 2.5) { return vec4f(0.0, 0.0, 0.0, 0.26 * i.grow); }
  let painted = mix(face * 0.93, mix(face, t.rgb, t.a), min(i.flag, 1.0));
  let n = normalize(i.n);
  // Ink glyph walls are lighter than their tops (like lacquer catching the light), so the depth reads against the dark faces.
  let ink = mix(vec3f(${o.join(`, `)}), vec3f(0.3, 0.37, 0.46), clamp(1.0 - abs(n.z), 0.0, 1.0));
  let base = select(painted, ink, i.flag > 1.5);
  let l = normalize(vec3f(-0.45, -0.6, 0.75));
  let light = 0.52 + 0.55 * max(dot(n, l), 0.0) + 0.12 * pow(max(dot(reflect(-l, n), vec3f(0.0, 0.0, 1.0)), 0.0), 24.0);
  let a = u.misc.z * i.grow;
  return vec4f(min(base * light, vec3f(1.0)) * a, a);
}`;function w(e,t,n,r,i,a,o,s){let c=Math.PI/180,[l,u,d,f,p,m]=[Math.cos(r*c),Math.sin(r*c),Math.cos(i*c),Math.sin(i*c),Math.cos(a*c),Math.sin(a*c)],h=(e,t)=>e.map((n,r)=>[0,1,2].reduce((n,i)=>n+e[r%3+i*3]*t[i+Math.floor(r/3)*3],0)),g=[l,u,0,-u,l,0,0,0,1],_=[1,0,0,0,d,f,0,-f,d],v=[p,0,-m,0,1,0,m,0,p],y=h(h(g,_),v),b=[o,o,o*s];return new Float32Array([y[0]*b[0],y[1]*b[0],y[2]*b[0],0,y[3]*b[1],y[4]*b[1],y[5]*b[1],0,y[6]*b[2],y[7]*b[2],y[8]*b[2],0,e,t,n,1])}async function T(){let t=await(await fetch(e)).arrayBuffer(),[n,r,i,a]=new Uint32Array(t,0,4),o=new DataView(t),s=(e,t)=>{let n=new Float32Array(t*9),r=[],i=[];for(let a=0;a<t;a+=1){let t=16+(e+a)*24,s=[0,1,2].map(e=>o.getInt8(t+12+e)/127),[c,l,u,d]=[0,4,8,16].map(e=>o.getFloat32(t+e,!0)),f=r.indexOf(d);f<0&&(f=r.push(d)-1,i.push([c,l,c,l]));let p=i[f];i[f]=[Math.min(p[0],c),Math.min(p[1],l),Math.max(p[2],c),Math.max(p[3],l)],n.set([c,l,u,...s,d,f,2],a*9)}return n.centres=i.map(([e,t,n,r])=>[(e+n)/2,(t+r)/2,Math.max(n-e,r-t)]),n},c=s(0,n),l=16+(n+i)*24;return{text:{vertices:c,centres:c.centres.slice(0,d),indices:new Uint32Array(t.slice(l,l+r*4))},piece:{vertices:s(n,i),indices:new Uint32Array(t.slice(l+r*4,l+(r+a)*4))}}}async function E(e){let t=e.querySelector(`.home-hero-stage`),n=t?.querySelector(`.home-hero-emblem`),r=e.querySelector(`.home-hero-brush`),o=n&&r&&await navigator.gpu.requestAdapter();if(!o)return;let d=await T(),_=await o.requestDevice(),v=navigator.gpu.getPreferredCanvasFormat();if(await n.decode().catch(()=>{}),!n.naturalWidth)return;let E=2048,D=document.createElement(`canvas`);D.width=D.height=E;let O=D.getContext(`2d`);O.fillStyle=`rgb(${a.map(e=>Math.round(e*255)).join(`,`)})`,O.fillRect(0,0,E,E),O.drawImage(n,0,0,E,E);let k=_.createTexture({size:[E,E],format:`rgba8unorm`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});_.queue.copyExternalImageToTexture({source:D},{texture:k},[E,E]);let A=(e,t)=>{let n=_.createBuffer({size:e.byteLength,usage:t|GPUBufferUsage.COPY_DST});return _.queue.writeBuffer(n,0,e),n},j=S(),M={piece:{buffer:A(j,GPUBufferUsage.VERTEX),count:j.length/9},pieceLetters:{buffer:A(d.piece.vertices,GPUBufferUsage.VERTEX),index:A(d.piece.indices,GPUBufferUsage.INDEX),count:d.piece.indices.length},text:{buffer:A(d.text.vertices,GPUBufferUsage.VERTEX),index:A(d.text.indices,GPUBufferUsage.INDEX),count:d.text.indices.length}},ee=_.createBuffer({size:p,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),N=_.createBuffer({size:p,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),P=_.createShaderModule({code:C}),te=e=>_.createRenderPipeline({layout:`auto`,vertex:{module:P,entryPoint:`vs`,buffers:[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32x3`},{shaderLocation:2,offset:24,format:`float32x2`},{shaderLocation:3,offset:32,format:`float32`}]}]},fragment:{module:P,entryPoint:`fs`,targets:[e?{format:v,blend:{color:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`}}}:{format:v}]},primitive:{topology:`triangle-list`},depthStencil:{format:`depth24plus`,depthWriteEnabled:!e,depthCompare:`less`},multisample:{count:4}}),F=te(!1),I=te(!0),ne=_.createSampler({magFilter:`linear`,minFilter:`linear`}),L=(e,t=F)=>_.createBindGroup({layout:t.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e}},{binding:1,resource:ne},{binding:2,resource:k.createView()}]}),re=L(ee),ie=L(N),R=_.createBuffer({size:p,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ae=L(R,I),z=document.createElement(`canvas`);z.className=`home-hero-piece3d`,z.setAttribute(`aria-hidden`,`true`);let B=z.getContext(`webgpu`);B.configure({device:_,format:v,alphaMode:`premultiplied`}),e.append(z);let V=z.getAnimations()[0],H=n.getAnimations().find(e=>e.animationName===`home-hero-place`);V&&H?.currentTime!=null&&(V.currentTime=H.currentTime);let U=[0,0],W=null,oe=()=>{let t=_.limits.maxTextureDimension2D,n=Math.min(window.devicePixelRatio||1,2,t/Math.max(1,e.clientWidth),t/Math.max(1,e.clientHeight)),r=Math.max(1,Math.round(e.clientWidth*n)),i=Math.max(1,Math.round(e.clientHeight*n));(r!==U[0]||i!==U[1]||!W)&&(U=[r,i],z.width=r,z.height=i,W?.forEach(e=>e.destroy()),W=[_.createTexture({size:U,sampleCount:4,format:v,usage:GPUTextureUsage.RENDER_ATTACHMENT}),_.createTexture({size:U,sampleCount:4,format:`depth24plus`,usage:GPUTextureUsage.RENDER_ATTACHMENT})])},G=t=>{let n=0,r=0;for(let i=t;i&&i!==e;i=i.offsetParent)n+=i.offsetLeft,r+=i.offsetTop;return[n,r]},se=()=>{let[e,n]=G(t),r=t.offsetWidth;return{x:e+r*.5,y:n+r*.55,k:r/512,side:r}},ce=window.matchMedia(`(prefers-reduced-motion: reduce)`),K=()=>{if(ce.matches)return 0;let t=Math.min(1,Math.max(0,-e.getBoundingClientRect().top/Math.max(1,e.offsetHeight)));return t*t*(3-2*t)},le=d.text.centres.reduce((e,t)=>e+t[2],0)/d.text.centres.length,ue=(t,n,r,i,a,o)=>{let s=[(n.x-r)/a,(n.y-i)/a,f,t===null?0:1];if(t===null)return s;let u=Math.hypot(e.clientWidth,e.clientHeight);for(let[e,f,p]of d.text.centres){let d=Math.hypot(r+e*a-n.x,i+f*a-n.y),m=(t-d/(u*c))/l,h=o*.3*Math.min(1.7,Math.max(.5,le/p))*(1-.35*Math.min(1,d/u))/a,g=0,_=0;if(m>0&&m<1)g=h*4*m*(1-m),_=2*Math.PI*m*m*(3-2*m);else if(m>=1&&m<1.4){let e=(m-1)/.4;g=h*.12*4*e*(1-e),_=.25*Math.sin(Math.PI*e)}s.push(e,f,g,_)}return s},q=!1,de=(t,n,i)=>{if(q)return;oe();let a=se(),o=K(),s=a.x-a.side*(.7+.9*o),c=a.y+a.side*(.9+.5*o),l=a.side*(1.6-.55*o),u=l*(1-1/x(y.scale,t)),d=(l-u)/l,f=w(s+(a.x-s)*d,c+(a.y-c)*d,u,x(y.turn,t),x(y.tiltX,t),x(y.tiltY,t),a.k,x(y.squash,t)),m=(t,n,r,i,a,o=0)=>{let u=new Float32Array(p/4);u.set(n,0),u.set([s,c,l,o,e.clientWidth/2,e.clientHeight/2,r,i],16),a&&u.set(a,24),_.queue.writeBuffer(t,0,u)};m(ee,f,x(y.alpha,t),1);let[h,v]=G(r),b=r.offsetWidth/g[2],S=h-g[0]*b,C=v-g[1]*b,T=w(S,C,0,0,0,0,b,1),E=ue(i,a,S,C,b,l);m(N,T,1,n*1.32,E),i!==null&&m(R,T,1,n*1.32,E,1);let D=_.createCommandEncoder(),O=D.beginRenderPass({colorAttachments:[{view:W[0].createView(),resolveTarget:B.getCurrentTexture().createView(),clearValue:[0,0,0,0],loadOp:`clear`,storeOp:`discard`}],depthStencilAttachment:{view:W[1].createView(),depthClearValue:1,depthLoadOp:`clear`,depthStoreOp:`discard`}});O.setPipeline(F),O.setBindGroup(0,ie),O.setVertexBuffer(0,M.text.buffer),O.setIndexBuffer(M.text.index,`uint32`),O.drawIndexed(M.text.count),O.setBindGroup(0,re),O.setVertexBuffer(0,M.piece.buffer),O.draw(M.piece.count),O.setVertexBuffer(0,M.pieceLetters.buffer),O.setIndexBuffer(M.pieceLetters.index,`uint32`),O.drawIndexed(M.pieceLetters.count),i!==null&&(O.setPipeline(I),O.setBindGroup(0,ae),O.setVertexBuffer(0,M.text.buffer),O.setIndexBuffer(M.text.index,`uint32`),O.drawIndexed(M.text.count)),O.end(),_.queue.submit([D.finish()])},J=[[n,`home-hero-place`,i,null],[r,`home-hero-ink`,m,h]],Y=(e,t)=>e.getAnimations().find(e=>e.animationName===t&&e.playState!==`finished`),X=e.querySelector(`.home-hero-ripple + .home-hero-ripple`),fe=()=>{let e=X&&Y(X,`home-hero-ripple`),t=e?(Number(e.currentTime)||0)-s:1/0;return t>=0&&t<u?t:null},pe=()=>[...J.map(([e,t,n,r])=>{let i=Y(e,t);if(!i)return 1;let a=Math.min(1,Math.max(0,(Number(i.currentTime)||0)/n));return r?b(r,a):a}),fe()],Z=0,me=``,Q=()=>{if(q)return;let e=pe(),t=[...e,K()].join();t!==me&&_e(e),me=t,Z=J.some(([e,t])=>Y(e,t))||X&&Y(X,`home-hero-ripple`)?requestAnimationFrame(Q):0},he=()=>{Z||=requestAnimationFrame(Q)},ge=new ResizeObserver(()=>_e(pe())),$=()=>{q||(q=!0,cancelAnimationFrame(Z),ge.disconnect(),window.removeEventListener(`scroll`,he),e.classList.remove(`hero-webgpu`),z.remove(),_.destroy())},_e=e=>{try{de(...e)}catch{$()}};_.addEventListener(`uncapturederror`,$),_.lost.then($),Q(),!q&&(window.addEventListener(`scroll`,he,{passive:!0}),e.classList.add(`hero-webgpu`),ge.observe(e))}export{E as mountHeroPiece};