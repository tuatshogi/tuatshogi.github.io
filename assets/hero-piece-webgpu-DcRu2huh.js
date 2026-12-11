var e=``+new URL(`hero-glyphs-Bn1B4NSS.bin`,import.meta.url).href,t=16,n=64,r=256;function i(e){let i=new DataView(e);if(i.getUint32(0,!0)!==3295048)throw Error(`hero-glyphs.bin: unknown layout`);let[a,o,s,c]=[0,1,2,3].map(e=>i.getUint32(4+e*4,!0)),l=i.getFloat32(20,!0),u=Array.from({length:i.getUint8(24)},(e,t)=>i.getFloat32(25+t*4,!0)),d=25+u.length*4,f=(e,t,n,r,a)=>{let o=0;for(let s=0;s<t;s+=1,d+=2)o=o+i.getUint16(d,!0)&65535,e[s*9+n]=o/r-a},p=(e,t,n)=>{let r=0;for(let a=0;a<t;a+=1,d+=1)r=r+i.getUint8(d)<<24>>24,e[a*9+n]=r/127},m=e=>{let t=new Uint32Array(e),n=0;for(let r=0;r<e;r+=1,d+=2)n=n+i.getUint16(d,!0)&65535,t[r]=n;return t},h=new Float32Array(a*9);f(h,a,0,t,0),f(h,a,1,t,0);let g=u.map(()=>[1/0,1/0,-1/0,-1/0]);for(let e=0,t=0;e<a;e+=1,t+=9,d+=1){let e=i.getUint8(d),n=e>>1;if(n>=u.length)throw Error(`hero-glyphs.bin: bad character`);h[t+2]=e&1?l:0,h[t+6]=u[n],h[t+7]=n,h[t+8]=2;let r=g[n],a=h[t],o=h[t+1];a<r[0]&&(r[0]=a),o<r[1]&&(r[1]=o),a>r[2]&&(r[2]=a),o>r[3]&&(r[3]=o)}for(let e of[3,4,5])p(h,a,e);h.centres=g.map(([e,t,n,r])=>[(e+n)/2,(t+r)/2,Math.max(n-e,r-t),(n-e)*(r-t)]);let _=new Float32Array(s*9);for(let e of[0,1,2])f(_,s,e,n,r);for(let e of[3,4,5])p(_,s,e);for(let e=0;e<_.length;e+=9)_[e+8]=2;let v=m(o),y=m(c);if(d!==e.byteLength)throw Error(`hero-glyphs.bin: bad length`);return{text:{vertices:h,centres:h.centres,indices:v},piece:{vertices:_,indices:y}}}var a=[[256,32],[385.4,103.7],[435.5,480],[76.5,480],[126.6,103.7]],o=[256,281.6],s=[58,100],c=1100,l=[.965,.973,.961],u=[.043,.102,.165],d=660,f=1/650,p=540,m=2940,h=[[1,1],[.3,.55],[.1,.32],[.035,.19]],g=800,_=[1.5,.95,.6],v=[60,240,0,130,110,30,80,0,40],y=[1,1.3,.9,1.1,1,1,.9,.72,1.1],b=9,x=1.8,S=256,C=900,w=[.22,1,.36,1],T=[93,31,2900],E=[.6,0,.95,.55],D=[.2,.8,.4,1],O={scale:[[0,2.6,E],[.6,1,null],[.67,1,D],[.8,1.025,[.5,0,.5,1]],[.91,1,null],[1,1,null]],squash:[[0,1,null],[.6,1,D],[.635,.72,[.4,0,.3,1]],[.72,1.04,null],[.82,1,null],[1,1,null]],turn:[[0,-26,E],[.6,-15,null],[1,-15,null]],tiltX:[[0,24,E],[.6,0,D],[.8,3,[.5,0,.5,1]],[.91,0,null],[1,0,null]],tiltY:[[0,-18,E],[.6,0,null],[1,0,null]],alpha:[[0,0,null],[.1,1,null],[1,1,null]]};function k([e,t,n,r],i){let a=(e,t,n)=>3*e*n*(1-n)**2+3*t*n*n*(1-n)+n**3,o=0,s=1,c=i;for(let t=0;t<24;t+=1)c=(o+s)/2,a(e,n,c)<i?o=c:s=c;return a(t,r,c)}function A(e,t){for(let n=0;n<e.length-1;n+=1){let[r,i,a]=e[n],[o,s]=e[n+1];if(t<=o){let e=(t-r)/(o-r||1);return i+(s-i)*(a?k(a,e):e)}}return e[e.length-1][1]}function ee(){let e=e=>s[0]+(s[1]-s[0])*((e-32)/448),t=(s[1]-s[0])/448,n=[0,-t,1].map(e=>e/Math.hypot(t,1)),r=a.reduce((e,t)=>e+t[0],0)/5,i=a.reduce((e,t)=>e+t[1],0)/5,c=[],l=(e,t,n,r,i)=>c.push(e-o[0],t-o[1],n,...r,e/512,t/512,i);for(let t of[!0,!1])for(let r=1;r<4;r+=1)for(let i of[0,r,r+1]){let[r,o]=a[i];t?l(r,o,e(o),n,1):l(r,o,0,[0,0,-1],0)}return a.forEach(([t,n],o)=>{let[s,c]=a[(o+1)%5],u=[c-n,t-s,0];u[0]*((t+s)/2-r)+u[1]*((n+c)/2-i)<0&&(u=u.map(e=>-e));let d=Math.hypot(u[0],u[1]);u=[u[0]/d,u[1]/d,0];let f=[[t,n,0],[s,c,0],[s,c,1],[t,n,0],[s,c,1],[t,n,1]];for(let[t,n,r]of f)l(t,n,r?e(n):0,u,0)}),new Float32Array(c)}var te=`
struct U { model: mat4x4f, view: vec4f, misc: vec4f, wave: vec4f, chars: array<vec4f, ${b}> };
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
  let face = vec3f(${l.join(`, `)});
  if (i.grow <= 0.001) { discard; }
  if (i.flag > 2.5) { return vec4f(0.0, 0.0, 0.0, 0.26 * i.grow); }
  let painted = mix(face * 0.93, mix(face, t.rgb, t.a), min(i.flag, 1.0));
  let n = normalize(i.n);
  // Ink glyph walls are lighter than their tops (like lacquer catching the light), so the depth reads against the dark faces.
  let ink = mix(vec3f(${u.join(`, `)}), vec3f(0.3, 0.37, 0.46), clamp(1.0 - abs(n.z), 0.0, 1.0));
  let base = select(painted, ink, i.flag > 1.5);
  let l = normalize(vec3f(-0.45, -0.6, 0.75));
  let light = 0.52 + 0.55 * max(dot(n, l), 0.0) + 0.12 * pow(max(dot(reflect(-l, n), vec3f(0.0, 0.0, 1.0)), 0.0), 24.0);
  let a = u.misc.z * i.grow;
  return vec4f(min(base * light, vec3f(1.0)) * a, a);
}`;function j(e,t,n,r,i,a,o,s){let c=Math.PI/180,[l,u,d,f,p,m]=[Math.cos(r*c),Math.sin(r*c),Math.cos(i*c),Math.sin(i*c),Math.cos(a*c),Math.sin(a*c)],h=(e,t)=>e.map((n,r)=>[0,1,2].reduce((n,i)=>n+e[r%3+i*3]*t[i+Math.floor(r/3)*3],0)),g=[l,u,0,-u,l,0,0,0,1],_=[1,0,0,0,d,f,0,-f,d],v=[p,0,-m,0,1,0,m,0,p],y=h(h(g,_),v),b=[o,o,o*s];return new Float32Array([y[0]*b[0],y[1]*b[0],y[2]*b[0],0,y[3]*b[1],y[4]*b[1],y[5]*b[1],0,y[6]*b[2],y[7]*b[2],y[8]*b[2],0,e,t,n,1])}async function ne(){let t=i(await(await fetch(e)).arrayBuffer());return t.text.centres=t.text.centres.slice(0,b),t}var M=()=>new Promise(e=>setTimeout(e,0));async function N(e){let t=e.querySelector(`.home-hero-stage`),n=t?.querySelector(`.home-hero-emblem`),r=e.querySelector(`.home-hero-brush`),i=n&&r&&await navigator.gpu.requestAdapter();if(!i)return;let a=await ne();await M();let o=await i.requestDevice(),s=navigator.gpu.getPreferredCanvasFormat();if(await n.decode().catch(()=>{}),!n.naturalWidth)return;let u=1024,b=document.createElement(`canvas`);b.width=b.height=u;let E=b.getContext(`2d`);E.fillStyle=`rgb(${l.map(e=>Math.round(e*255)).join(`,`)})`,E.fillRect(0,0,u,u),E.drawImage(n,0,0,u,u);let D=o.createTexture({size:[u,u],format:`rgba8unorm`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST|GPUTextureUsage.RENDER_ATTACHMENT});o.queue.copyExternalImageToTexture({source:b},{texture:D},[u,u]),await M();let N=(e,t)=>{let n=o.createBuffer({size:e.byteLength,usage:t|GPUBufferUsage.COPY_DST});return o.queue.writeBuffer(n,0,e),n},re=ee(),P={piece:{buffer:N(re,GPUBufferUsage.VERTEX),count:re.length/9},pieceLetters:{buffer:N(a.piece.vertices,GPUBufferUsage.VERTEX),index:N(a.piece.indices,GPUBufferUsage.INDEX),count:a.piece.indices.length},text:{buffer:N(a.text.vertices,GPUBufferUsage.VERTEX),index:N(a.text.indices,GPUBufferUsage.INDEX),count:a.text.indices.length}},ie=o.createBuffer({size:S,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),ae=o.createBuffer({size:S,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),oe=o.createShaderModule({code:te}),se=e=>o.createRenderPipelineAsync({layout:`auto`,vertex:{module:oe,entryPoint:`vs`,buffers:[{arrayStride:36,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32x3`},{shaderLocation:2,offset:24,format:`float32x2`},{shaderLocation:3,offset:32,format:`float32`}]}]},fragment:{module:oe,entryPoint:`fs`,targets:[e?{format:s,blend:{color:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`}}}:{format:s}]},primitive:{topology:`triangle-list`},depthStencil:{format:`depth24plus`,depthWriteEnabled:!e,depthCompare:`less`},multisample:{count:4}}),[F,I]=await Promise.all([se(!1),se(!0)]),ce=o.createSampler({magFilter:`linear`,minFilter:`linear`}),L=(e,t=F)=>o.createBindGroup({layout:t.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e}},{binding:1,resource:ce},{binding:2,resource:D.createView()}]}),le=L(ie),ue=L(ae),R=o.createBuffer({size:S,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),de=L(R,I),z=document.createElement(`canvas`);z.className=`home-hero-piece3d`,z.style.visibility=`hidden`,z.setAttribute(`aria-hidden`,`true`);let B=z.getContext(`webgpu`);B.configure({device:o,format:s,alphaMode:`premultiplied`}),e.append(z);let V=n.getAnimations().find(e=>e.animationName===`home-hero-place`);V?.startTime==null?V?.currentTime!=null&&z.getAnimations().forEach(e=>{e.currentTime=V.currentTime}):z.getAnimations().forEach(e=>{e.startTime=V.startTime});let H=e.querySelector(`.home-hero-drops`),U=H?a.text.centres.map(()=>_.map(()=>{let e=document.createElement(`span`);return e.className=`home-hero-drop home-hero-land`,e.style.left=`0`,e.style.top=`0`,H.append(e),e})):[],W=[0,0],G=null,fe=()=>{let t=o.limits.maxTextureDimension2D,n=window.matchMedia(`(pointer: coarse)`).matches?1.5:2,r=Math.min(window.devicePixelRatio||1,n,t/Math.max(1,e.clientWidth),t/Math.max(1,e.clientHeight)),i=Math.max(1,Math.round(e.clientWidth*r)),a=Math.max(1,Math.round(e.clientHeight*r));(i!==W[0]||a!==W[1]||!G)&&(W=[i,a],z.width=i,z.height=a,G?.forEach(e=>e.destroy()),G=[o.createTexture({size:W,sampleCount:4,format:s,usage:GPUTextureUsage.RENDER_ATTACHMENT}),o.createTexture({size:W,sampleCount:4,format:`depth24plus`,usage:GPUTextureUsage.RENDER_ATTACHMENT})])},K=t=>{let n=0,r=0;for(let i=t;i&&i!==e;i=i.offsetParent)n+=i.offsetLeft,r+=i.offsetTop;return[n,r]},pe=()=>{let[e,n]=K(t),r=t.offsetWidth;return{x:e+r*.5,y:n+r*.55,k:r/512,side:r}},me=window.matchMedia(`(prefers-reduced-motion: reduce)`),q=()=>{if(me.matches)return 0;let t=Math.min(1,Math.max(0,-e.getBoundingClientRect().top/Math.max(1,e.offsetHeight)));return t*t*(3-2*t)},he=e=>a.text.centres.reduce((t,n)=>t+n[e],0)/a.text.centres.length,ge=he(2),_e=he(3),ve=(e,t,n)=>Math.min(n,Math.max(t,e)),ye=e=>{let t=0;for(let[n,[r,i]]of h.entries()){if(e<t+i){let a=(e-t)/i;return[r*4*a*(1-a),n===0?2*Math.PI*a*a*(3-2*a):(n%2?.7:-.7)*r*Math.sin(Math.PI*a)]}t+=i}return[0,0]},be=h.slice(0,_.length).map((e,t)=>h.slice(0,t+1).reduce((e,[,t])=>e+t,0)),xe=(t,n,r,i,o,s)=>{let c=[(n.x-r)/o,(n.y-i)/o,x,t===null?0:1],l=Math.hypot(e.clientWidth,e.clientHeight);return a.text.centres.forEach(([e,a,u,d],m)=>{let h=p*y[m]*ve((ge/u)**.7,.9,1.5),b=r+e*o,x=i+a*o,S=Math.hypot(b-n.x,x-n.y),C=t===null?-1:(t-v[m]-S/(l*f))/h;if(t!==null){let t=s*.28*ve((_e/d)**.8,.35,2.2)*(1-.35*Math.min(1,S/l))/o,[n,r]=C>0?ye(C):[0,0];c.push(e,a,n*t,r)}U[m]?.forEach((e,n)=>{let r=t===null?-1:(C-be[n])*h/g;if(r<0||r>=1){e.style.opacity!==`0`&&(e.style.opacity=`0`);return}let i=1-(1-r)**3,a=`${Math.round(u*o*_[n]*10)/10}px`;e.style.width!==a&&(e.style.width=a),e.style.transform=`translate(${b}px, ${x}px) scale(${.25+.75*i})`,e.style.opacity=String(Math.min(1,r*8)*(1-r))})}),c},J=!1,Se=(t,n,i)=>{if(J)return;fe();let a=pe(),s=q(),c=a.x-a.side*(.7+.9*s),l=a.y+a.side*(.9+.5*s),u=a.side*(1.6-.55*s),d=u*(1-1/A(O.scale,t)),f=(u-d)/u,p=j(c+(a.x-c)*f,l+(a.y-l)*f,d,A(O.turn,t),A(O.tiltX,t),A(O.tiltY,t),a.k,A(O.squash,t)),m=(t,n,r,i,a,s=0)=>{let d=new Float32Array(S/4);d.set(n,0),d.set([c,l,u,s,e.clientWidth/2,e.clientHeight/2,r,i],16),a&&d.set(a,24),o.queue.writeBuffer(t,0,d)};m(ie,p,A(O.alpha,t),1);let[h,g]=K(r),_=r.offsetWidth/T[2],v=h-T[0]*_,y=g-T[1]*_,b=j(v,y,0,0,0,0,_,1),x=xe(i,a,v,y,_,u);m(ae,b,1,n*1.32,x),i!==null&&m(R,b,1,n*1.32,x,1);let C=o.createCommandEncoder(),w=C.beginRenderPass({colorAttachments:[{view:G[0].createView(),resolveTarget:B.getCurrentTexture().createView(),clearValue:[0,0,0,0],loadOp:`clear`,storeOp:`discard`}],depthStencilAttachment:{view:G[1].createView(),depthClearValue:1,depthLoadOp:`clear`,depthStoreOp:`discard`}});w.setPipeline(F),w.setBindGroup(0,ue),w.setVertexBuffer(0,P.text.buffer),w.setIndexBuffer(P.text.index,`uint32`),w.drawIndexed(P.text.count),w.setBindGroup(0,le),w.setVertexBuffer(0,P.piece.buffer),w.draw(P.piece.count),w.setVertexBuffer(0,P.pieceLetters.buffer),w.setIndexBuffer(P.pieceLetters.index,`uint32`),w.drawIndexed(P.pieceLetters.count),i!==null&&(w.setPipeline(I),w.setBindGroup(0,de),w.setVertexBuffer(0,P.text.buffer),w.setIndexBuffer(P.text.index,`uint32`),w.drawIndexed(P.text.count)),w.end(),o.queue.submit([C.finish()])},Ce=[[n,`home-hero-place`,c,null],[r,`home-hero-ink`,C,w]],Y=(e,t)=>e.getAnimations().find(e=>e.animationName===t&&e.playState!==`finished`),we=()=>{let e=Y(z,`home-hero-clock`),t=e?(Number(e.currentTime)||0)-d:1/0;return t>=0&&t<m?t:null},Te=()=>[...Ce.map(([e,t,n,r])=>{let i=Y(e,t);if(!i)return 1;let a=Math.min(1,Math.max(0,(Number(i.currentTime)||0)/n));return r?k(r,a):a}),we()],X=0,Z=``,Q=()=>{if(J)return;let e=Te(),t=[...e,q()].join();t!==Z&&Oe(e),Z=t,X=Ce.some(([e,t])=>Y(e,t))||Y(z,`home-hero-clock`)?requestAnimationFrame(Q):0},Ee=()=>{X||=requestAnimationFrame(Q)},De=new ResizeObserver(()=>Oe(Te())),$=()=>{J||(J=!0,cancelAnimationFrame(X),De.disconnect(),window.removeEventListener(`scroll`,Ee),e.classList.remove(`hero-webgpu`),z.remove(),U.flat().forEach(e=>e.remove()),o.destroy())},Oe=e=>{try{Se(...e)}catch{$()}};o.addEventListener(`uncapturederror`,$),o.lost.then($),Q(),await o.queue.onSubmittedWorkDone().catch(()=>{}),!J&&(window.addEventListener(`scroll`,Ee,{passive:!0}),z.style.visibility=``,e.classList.add(`hero-webgpu`),De.observe(e))}export{N as mountHeroPiece};