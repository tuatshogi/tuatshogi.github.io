var e=``+new URL(`hero-glyphs-Cl0cK6GL.bin`,import.meta.url).href,t=[[256,32],[385.4,103.7],[435.5,480],[76.5,480],[126.6,103.7]],n=[256,281.6],r=[58,100],i=1100,a=[.965,.973,.961],o=[.043,.102,.165],s=660,c=1/650,l=820,u=4740,d=[[1,1],[.3,.55],[.1,.32],[.035,.19]],f=1e3,p=[1.5,.95,.6],m=9,h=1.8,g=256,_=900,v=[.22,1,.36,1],y=[93,31,2900],b=[.6,0,.95,.55],x=[.2,.8,.4,1],S={scale:[[0,2.6,b],[.6,1,null],[.67,1,x],[.8,1.025,[.5,0,.5,1]],[.91,1,null],[1,1,null]],squash:[[0,1,null],[.6,1,x],[.635,.72,[.4,0,.3,1]],[.72,1.04,null],[.82,1,null],[1,1,null]],turn:[[0,-26,b],[.6,-15,null],[1,-15,null]],tiltX:[[0,24,b],[.6,0,x],[.8,3,[.5,0,.5,1]],[.91,0,null],[1,0,null]],tiltY:[[0,-18,b],[.6,0,null],[1,0,null]],alpha:[[0,0,null],[.1,1,null],[1,1,null]]};function C([e,t,n,r],i){let a=(e,t,n)=>3*e*n*(1-n)**2+3*t*n*n*(1-n)+n**3,o=0,s=1,c=i;for(let t=0;t<24;t+=1)c=(o+s)/2,a(e,n,c)<i?o=c:s=c;return a(t,r,c)}function w(e,t){for(let n=0;n<e.length-1;n+=1){let[r,i,a]=e[n],[o,s]=e[n+1];if(t<=o){let e=(t-r)/(o-r||1);return i+(s-i)*(a?C(a,e):e)}}return e[e.length-1][1]}function T(){let e=e=>r[0]+(r[1]-r[0])*((e-32)/448),i=(r[1]-r[0])/448,a=[0,-i,1].map(e=>e/Math.hypot(i,1)),o=t.reduce((e,t)=>e+t[0],0)/5,s=t.reduce((e,t)=>e+t[1],0)/5,c=[],l=(e,t,r,i,a)=>c.push(e-n[0],t-n[1],r,...i,e/512,t/512,a);for(let n of[!0,!1])for(let r=1;r<4;r+=1)for(let i of[0,r,r+1]){let[r,o]=t[i];n?l(r,o,e(o),a,1):l(r,o,0,[0,0,-1],0)}return t.forEach(([n,r],i)=>{let[a,c]=t[(i+1)%5],u=[c-r,n-a,0];u[0]*((n+a)/2-o)+u[1]*((r+c)/2-s)<0&&(u=u.map(e=>-e));let d=Math.hypot(u[0],u[1]);u=[u[0]/d,u[1]/d,0];let f=[[n,r,0],[a,c,0],[a,c,1],[n,r,0],[a,c,1],[n,r,1]];for(let[t,n,r]of f)l(t,n,r?e(n):0,u,0)}),new Float32Array(c)}var E=`
struct U { model: mat4x4f, view: vec4f, misc: vec4f, wave: vec4f, chars: array<vec4f, ${m}> };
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
}`;function ee(e,t,n,r,i,a,o,s){let c=Math.PI/180,[l,u,d,f,p,m]=[Math.cos(r*c),Math.sin(r*c),Math.cos(i*c),Math.sin(i*c),Math.cos(a*c),Math.sin(a*c)],h=(e,t)=>e.map((n,r)=>[0,1,2].reduce((n,i)=>n+e[r%3+i*3]*t[i+Math.floor(r/3)*3],0)),g=[l,u,0,-u,l,0,0,0,1],_=[1,0,0,0,d,f,0,-f,d],v=[p,0,-m,0,1,0,m,0,p],y=h(h(g,_),v),b=[o,o,o*s];return new Float32Array([y[0]*b[0],y[1]*b[0],y[2]*b[0],0,y[3]*b[1],y[4]*b[1],y[5]*b[1],0,y[6]*b[2],y[7]*b[2],y[8]*b[2],0,e,t,n,1])}async function D(){let t=await(await fetch(e)).arrayBuffer(),[n,r,i,a]=new Uint32Array(t,0,4),o=new DataView(t),s=(e,t)=>{let n=new Float32Array(t*9),r=[],i=[];for(let a=0;a<t;a+=1){let t=16+(e+a)*24,s=[0,1,2].map(e=>o.getInt8(t+12+e)/127),[c,l,u,d]=[0,4,8,16].map(e=>o.getFloat32(t+e,!0)),f=r.indexOf(d);f<0&&(f=r.push(d)-1,i.push([c,l,c,l]));let p=i[f];i[f]=[Math.min(p[0],c),Math.min(p[1],l),Math.max(p[2],c),Math.max(p[3],l)],n.set([c,l,u,...s,d,f,2],a*9)}return n.centres=i.map(([e,t,n,r])=>[(e+n)/2,(t+r)/2,Math.max(n-e,r-t),(n-e)*(r-t)]),n},c=s(0,n),l=16+(n+i)*24;return{text:{vertices:c,centres:c.centres.slice(0,m),indices:new Uint32Array(t.slice(l,l+r*4))},piece:{vertices:s(n,i),indices:new Uint32Array(t.slice(l+r*4,l+(r+a)*4))}}}async function O(e){let t=e.querySelector(`.home-hero-stage`),n=t?.querySelector(`.home-hero-emblem`),r=e.querySelector(`.home-hero-brush`),o=n&&r&&await navigator.gpu.requestAdapter();if(!o)return;let m=await D(),b=await o.requestDevice(),x=navigator.gpu.getPreferredCanvasFormat();if(await n.decode().catch(()=>{}),!n.naturalWidth)return;let O=2048,k=document.createElement(`canvas`);k.width=k.height=O;let A=k.getContext(`2d`);A.fillStyle=`rgb(${a.map(e=>Math.round(e*255)).join(`,`)})`,A.fillRect(0,0,O,O),A.drawImage(n,0,0,O,O);let j=b.createTexture({size:[O,O],format:`rgba8unorm`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});b.queue.copyExternalImageToTexture({source:k},{texture:j},[O,O]);let M=(e,t)=>{let n=b.createBuffer({size:e.byteLength,usage:t|GPUBufferUsage.COPY_DST});return b.queue.writeBuffer(n,0,e),n},N=T(),P={piece:{buffer:M(N,GPUBufferUsage.VERTEX),count:N.length/9},pieceLetters:{buffer:M(m.piece.vertices,GPUBufferUsage.VERTEX),index:M(m.piece.indices,GPUBufferUsage.INDEX),count:m.piece.indices.length},text:{buffer:M(m.text.vertices,GPUBufferUsage.VERTEX),index:M(m.text.indices,GPUBufferUsage.INDEX),count:m.text.indices.length}},F=b.createBuffer({size:g,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),te=b.createBuffer({size:g,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ne=b.createShaderModule({code:E}),re=e=>b.createRenderPipeline({layout:`auto`,vertex:{module:ne,entryPoint:`vs`,buffers:[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32x3`},{shaderLocation:2,offset:24,format:`float32x2`},{shaderLocation:3,offset:32,format:`float32`}]}]},fragment:{module:ne,entryPoint:`fs`,targets:[e?{format:x,blend:{color:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`}}}:{format:x}]},primitive:{topology:`triangle-list`},depthStencil:{format:`depth24plus`,depthWriteEnabled:!e,depthCompare:`less`},multisample:{count:4}}),ie=re(!1),ae=re(!0),oe=b.createSampler({magFilter:`linear`,minFilter:`linear`}),I=(e,t=ie)=>b.createBindGroup({layout:t.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e}},{binding:1,resource:oe},{binding:2,resource:j.createView()}]}),se=I(F),ce=I(te),L=b.createBuffer({size:g,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),le=I(L,ae),R=document.createElement(`canvas`);R.className=`home-hero-piece3d`,R.setAttribute(`aria-hidden`,`true`);let z=R.getContext(`webgpu`);z.configure({device:b,format:x,alphaMode:`premultiplied`}),e.append(R);let B=n.getAnimations().find(e=>e.animationName===`home-hero-place`);B?.currentTime!=null&&R.getAnimations().forEach(e=>{e.currentTime=B.currentTime});let V=e.querySelector(`.home-hero-drops`),H=V?m.text.centres.map(()=>p.map(()=>{let e=document.createElement(`span`);return e.className=`home-hero-drop home-hero-land`,V.append(e),e})):[],U=[0,0],W=null,ue=()=>{let t=b.limits.maxTextureDimension2D,n=Math.min(window.devicePixelRatio||1,2,t/Math.max(1,e.clientWidth),t/Math.max(1,e.clientHeight)),r=Math.max(1,Math.round(e.clientWidth*n)),i=Math.max(1,Math.round(e.clientHeight*n));(r!==U[0]||i!==U[1]||!W)&&(U=[r,i],R.width=r,R.height=i,W?.forEach(e=>e.destroy()),W=[b.createTexture({size:U,sampleCount:4,format:x,usage:GPUTextureUsage.RENDER_ATTACHMENT}),b.createTexture({size:U,sampleCount:4,format:`depth24plus`,usage:GPUTextureUsage.RENDER_ATTACHMENT})])},G=t=>{let n=0,r=0;for(let i=t;i&&i!==e;i=i.offsetParent)n+=i.offsetLeft,r+=i.offsetTop;return[n,r]},de=()=>{let[e,n]=G(t),r=t.offsetWidth;return{x:e+r*.5,y:n+r*.55,k:r/512,side:r}},fe=window.matchMedia(`(prefers-reduced-motion: reduce)`),K=()=>{if(fe.matches)return 0;let t=Math.min(1,Math.max(0,-e.getBoundingClientRect().top/Math.max(1,e.offsetHeight)));return t*t*(3-2*t)},pe=e=>m.text.centres.reduce((t,n)=>t+n[e],0)/m.text.centres.length,me=pe(2),he=pe(3),ge=(e,t,n)=>Math.min(n,Math.max(t,e)),_e=e=>{let t=0;for(let[n,[r,i]]of d.entries()){if(e<t+i){let a=(e-t)/i;return[r*4*a*(1-a),n===0?2*Math.PI*a*a*(3-2*a):(n%2?.7:-.7)*r*Math.sin(Math.PI*a)]}t+=i}return[0,0]},ve=d.slice(0,p.length).map((e,t)=>d.slice(0,t+1).reduce((e,[,t])=>e+t,0)),ye=(t,n,r,i,a,o)=>{let s=[(n.x-r)/a,(n.y-i)/a,h,t===null?0:1],u=Math.hypot(e.clientWidth,e.clientHeight);return m.text.centres.forEach(([e,d,m,h],g)=>{let _=l*ge((me/m)**1.6,.5,2.2),v=r+e*a,y=i+d*a,b=Math.hypot(v-n.x,y-n.y),x=t===null?-1:(t-b/(u*c))/_;if(t!==null){let t=o*.28*ge((he/h)**.8,.35,2.2)*(1-.35*Math.min(1,b/u))/a,[n,r]=x>0?_e(x):[0,0];s.push(e,d,n*t,r)}H[g]?.forEach((e,n)=>{let r=t===null?-1:(x-ve[n])*_/f;if(r<0||r>=1){e.style.opacity=`0`;return}let i=1-(1-r)**3;e.style.left=`${v}px`,e.style.top=`${y}px`,e.style.width=`${m*a*p[n]}px`,e.style.transform=`scale(${.25+.75*i})`,e.style.opacity=String(Math.min(1,r*8)*(1-r))})}),s},q=!1,be=(t,n,i)=>{if(q)return;ue();let a=de(),o=K(),s=a.x-a.side*(.7+.9*o),c=a.y+a.side*(.9+.5*o),l=a.side*(1.6-.55*o),u=l*(1-1/w(S.scale,t)),d=(l-u)/l,f=ee(s+(a.x-s)*d,c+(a.y-c)*d,u,w(S.turn,t),w(S.tiltX,t),w(S.tiltY,t),a.k,w(S.squash,t)),p=(t,n,r,i,a,o=0)=>{let u=new Float32Array(g/4);u.set(n,0),u.set([s,c,l,o,e.clientWidth/2,e.clientHeight/2,r,i],16),a&&u.set(a,24),b.queue.writeBuffer(t,0,u)};p(F,f,w(S.alpha,t),1);let[m,h]=G(r),_=r.offsetWidth/y[2],v=m-y[0]*_,x=h-y[1]*_,C=ee(v,x,0,0,0,0,_,1),T=ye(i,a,v,x,_,l);p(te,C,1,n*1.32,T),i!==null&&p(L,C,1,n*1.32,T,1);let E=b.createCommandEncoder(),D=E.beginRenderPass({colorAttachments:[{view:W[0].createView(),resolveTarget:z.getCurrentTexture().createView(),clearValue:[0,0,0,0],loadOp:`clear`,storeOp:`discard`}],depthStencilAttachment:{view:W[1].createView(),depthClearValue:1,depthLoadOp:`clear`,depthStoreOp:`discard`}});D.setPipeline(ie),D.setBindGroup(0,ce),D.setVertexBuffer(0,P.text.buffer),D.setIndexBuffer(P.text.index,`uint32`),D.drawIndexed(P.text.count),D.setBindGroup(0,se),D.setVertexBuffer(0,P.piece.buffer),D.draw(P.piece.count),D.setVertexBuffer(0,P.pieceLetters.buffer),D.setIndexBuffer(P.pieceLetters.index,`uint32`),D.drawIndexed(P.pieceLetters.count),i!==null&&(D.setPipeline(ae),D.setBindGroup(0,le),D.setVertexBuffer(0,P.text.buffer),D.setIndexBuffer(P.text.index,`uint32`),D.drawIndexed(P.text.count)),D.end(),b.queue.submit([E.finish()])},xe=[[n,`home-hero-place`,i,null],[r,`home-hero-ink`,_,v]],J=(e,t)=>e.getAnimations().find(e=>e.animationName===t&&e.playState!==`finished`),Se=()=>{let e=J(R,`home-hero-clock`),t=e?(Number(e.currentTime)||0)-s:1/0;return t>=0&&t<u?t:null},Ce=()=>[...xe.map(([e,t,n,r])=>{let i=J(e,t);if(!i)return 1;let a=Math.min(1,Math.max(0,(Number(i.currentTime)||0)/n));return r?C(r,a):a}),Se()],Y=0,we=``,X=()=>{if(q)return;let e=Ce(),t=[...e,K()].join();t!==we&&$(e),we=t,Y=xe.some(([e,t])=>J(e,t))||J(R,`home-hero-clock`)?requestAnimationFrame(X):0},Te=()=>{Y||=requestAnimationFrame(X)},Z=new ResizeObserver(()=>$(Ce())),Q=()=>{q||(q=!0,cancelAnimationFrame(Y),Z.disconnect(),window.removeEventListener(`scroll`,Te),e.classList.remove(`hero-webgpu`),R.remove(),H.flat().forEach(e=>e.remove()),b.destroy())},$=e=>{try{be(...e)}catch{Q()}};b.addEventListener(`uncapturederror`,Q),b.lost.then(Q),X(),!q&&(window.addEventListener(`scroll`,Te,{passive:!0}),e.classList.add(`hero-webgpu`),Z.observe(e))}export{O as mountHeroPiece};