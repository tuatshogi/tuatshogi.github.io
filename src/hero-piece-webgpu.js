import glyphsUrl from "./assets/hero-glyphs.bin?url";

// The hero piece and lettering as 3D models drawn with WebGPU: the piece is a pentagon block, thicker at the base like a real piece,
// with the emblem painted on its top face and 農工 standing up from it; 東京農工大学 / 将棋部 are extruded brush glyphs on the board,
// rising one by one from left to right. Glyph meshes are precomputed in assets/hero-glyphs.bin (outlines of 衡山毛筆フォント行書). The <img> stays in the layout and keeps its CSS animation, which is the clock: each frame reads
// that animation's current time, so the 3D piece stays in step with the shadow, shockwave and ripples, pauses with the opening page,
// and rests in place when the animation is off (reduced motion, or handed over from the opening page). If WebGPU is missing or
// fails, nothing changes and the <img> is shown as before.

const OUTLINE = [[256, 32], [385.4, 103.7], [435.5, 480], [76.5, 480], [126.6, 103.7]]; // emblem outline, 512 viewBox
const ORIGIN = [256, 512 * 0.55]; // CSS transform-origin of the piece (50% 55%)
const THICK = [58, 100]; // thickness at the top and at the base, in viewBox units
const DURATION = 1100; // home-hero-place
const FACE = [0.965, 0.973, 0.961]; // #f6f8f5
const INK = [0.043, 0.102, 0.165]; // #0b1a2a
// When the piece lands (ms into its fall) a wave runs out from it and each character of the lettering hops as the front reaches
// it, on the later ripple's clock. Front speed, hop length (ms), and how long the whole thing lasts.
const IMPACT = 660;
const WAVE_SPEED = 1 / 650; // section diagonals per ms
const HOP = 540;
// The hops run on the canvas's own clock animation (home-hero-clock in home-sections.css), for this long after the landing.
const WAVE_SPAN = 3600 - IMPACT;
// Each character's chain of bounces: [height, length] against its first leap; it flips over in the first one.
const BOUNCES = [[1, 1], [0.3, 0.55], [0.1, 0.32], [0.035, 0.19]];
// A ring spreads on the board from where a character lands, for this long (ms), on the first three landings.
const LANDING_RIPPLE = 800;
const LANDING_SIZES = [1.5, 0.95, 0.6];
// Per character (in glyph order: 東 将 京 農 棋 工 大 部 学), an extra wait before it leaps (ms) and a stretch of its hang time,
// so characters of much the same size (将棋部) do not land together.
const LAUNCH_DELAY = [60, 240, 0, 130, 110, 30, 80, 0, 40];
const HANG = [1, 1.3, 0.9, 1.1, 1, 1, 0.9, 0.72, 1.1];
const CHARS = 9;
// The lettering is drawn this much thicker than its mesh.
const TEXT_THICK = 1.8;
const UNIFORM_SIZE = (16 + 4 + 4 + 4 + CHARS * 4) * 4;
const INK_DURATION = 900; // home-hero-ink, eased like --hero-intro
const INK_EASE = [0.22, 1, 0.36, 1];
const BRUSH_VIEWBOX = [93, 31, 2900]; // hero-shogibu-brush.svg: x, y, width

// Keyframes as [progress, value, easing to the next key]. The fall mirrors home-hero-place: down from 2.6x apparent size, landing at
// 60%, squashing, a small rebound, then rest.
const FALL = [0.6, 0, 0.95, 0.55];
const OUT = [0.2, 0.8, 0.4, 1];
const KEYS = {
  scale: [[0, 2.6, FALL], [0.6, 1, null], [0.67, 1, OUT], [0.8, 1.025, [0.5, 0, 0.5, 1]], [0.91, 1, null], [1, 1, null]],
  squash: [[0, 1, null], [0.6, 1, OUT], [0.635, 0.72, [0.4, 0, 0.3, 1]], [0.72, 1.04, null], [0.82, 1, null], [1, 1, null]],
  turn: [[0, -26, FALL], [0.6, -15, null], [1, -15, null]],
  tiltX: [[0, 24, FALL], [0.6, 0, OUT], [0.8, 3, [0.5, 0, 0.5, 1]], [0.91, 0, null], [1, 0, null]],
  tiltY: [[0, -18, FALL], [0.6, 0, null], [1, 0, null]],
  alpha: [[0, 0, null], [0.1, 1, null], [1, 1, null]],
};

function bezier([x1, y1, x2, y2], x) {
  const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 24; i += 1) {
    t = (lo + hi) / 2;
    if (f(x1, x2, t) < x) lo = t; else hi = t;
  }
  return f(y1, y2, t);
}

function sample(keys, p) {
  for (let i = 0; i < keys.length - 1; i += 1) {
    const [p0, v0, ease] = keys[i];
    const [p1, v1] = keys[i + 1];
    if (p <= p1) {
      const x = (p - p0) / (p1 - p0 || 1);
      return v0 + (v1 - v0) * (ease ? bezier(ease, x) : x);
    }
  }
  return keys[keys.length - 1][1];
}

// Interleaved vertices: position (viewBox units, centred on ORIGIN, z up from the board), normal, uv, textured flag.
function buildPiece() {
  const thick = (y) => THICK[0] + (THICK[1] - THICK[0]) * ((y - 32) / 448);
  const slope = (THICK[1] - THICK[0]) / 448;
  const top = [0, -slope, 1].map((c) => c / Math.hypot(slope, 1));
  const cx = OUTLINE.reduce((s, p) => s + p[0], 0) / 5;
  const cy = OUTLINE.reduce((s, p) => s + p[1], 0) / 5;
  const out = [];
  const vert = (x, y, z, n, flag) => out.push(x - ORIGIN[0], y - ORIGIN[1], z, ...n, x / 512, y / 512, flag);
  for (const face of [true, false]) {
    for (let i = 1; i < 4; i += 1) {
      for (const j of [0, i, i + 1]) {
        const [x, y] = OUTLINE[j];
        if (face) vert(x, y, thick(y), top, 1);
        else vert(x, y, 0, [0, 0, -1], 0);
      }
    }
  }
  OUTLINE.forEach(([x0, y0], i) => {
    const [x1, y1] = OUTLINE[(i + 1) % 5];
    let n = [y1 - y0, x0 - x1, 0];
    if (n[0] * ((x0 + x1) / 2 - cx) + n[1] * ((y0 + y1) / 2 - cy) < 0) n = n.map((c) => -c);
    const len = Math.hypot(n[0], n[1]);
    n = [n[0] / len, n[1] / len, 0];
    const quad = [[x0, y0, 0], [x1, y1, 0], [x1, y1, 1], [x0, y0, 0], [x1, y1, 1], [x0, y0, 1]];
    for (const [x, y, up] of quad) vert(x, y, up ? thick(y) : 0, n, 0);
  });
  return new Float32Array(out);
}

const SHADER = /* wgsl */ `
struct U { model: mat4x4f, view: vec4f, misc: vec4f, wave: vec4f, chars: array<vec4f, ${CHARS}> };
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
    let index = min(u32(uv.y + 0.5), ${CHARS - 1}u);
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
  let face = vec3f(${FACE.join(", ")});
  if (i.grow <= 0.001) { discard; }
  if (i.flag > 2.5) { return vec4f(0.0, 0.0, 0.0, 0.26 * i.grow); }
  let painted = mix(face * 0.93, mix(face, t.rgb, t.a), min(i.flag, 1.0));
  let n = normalize(i.n);
  // Ink glyph walls are lighter than their tops (like lacquer catching the light), so the depth reads against the dark faces.
  let ink = mix(vec3f(${INK.join(", ")}), vec3f(0.3, 0.37, 0.46), clamp(1.0 - abs(n.z), 0.0, 1.0));
  let base = select(painted, ink, i.flag > 1.5);
  let l = normalize(vec3f(-0.45, -0.6, 0.75));
  let light = 0.52 + 0.55 * max(dot(n, l), 0.0) + 0.12 * pow(max(dot(reflect(-l, n), vec3f(0.0, 0.0, 1.0)), 0.0), 24.0);
  let a = u.misc.z * i.grow;
  return vec4f(min(base * light, vec3f(1.0)) * a, a);
}`;

// Column-major 4x4: translate * rotZ * rotX * rotY * scale(k, k, k * squash).
function modelMatrix(tx, ty, tz, turn, tiltX, tiltY, k, squash) {
  const r = Math.PI / 180;
  const [cz, sz, cx, sx, cy, sy] = [Math.cos(turn * r), Math.sin(turn * r), Math.cos(tiltX * r), Math.sin(tiltX * r), Math.cos(tiltY * r), Math.sin(tiltY * r)];
  const mul = (a, b) => a.map((_, i) => [0, 1, 2].reduce((s, j) => s + a[(i % 3) + j * 3] * b[j + Math.floor(i / 3) * 3], 0));
  const rz = [cz, sz, 0, -sz, cz, 0, 0, 0, 1];
  const rx = [1, 0, 0, 0, cx, sx, 0, -sx, cx];
  const ry = [cy, 0, -sy, 0, 1, 0, sy, 0, cy];
  const m = mul(mul(rz, rx), ry);
  const s = [k, k, k * squash];
  return new Float32Array([
    m[0] * s[0], m[1] * s[0], m[2] * s[0], 0,
    m[3] * s[1], m[4] * s[1], m[5] * s[1], 0,
    m[6] * s[2], m[7] * s[2], m[8] * s[2], 0,
    tx, ty, tz, 1,
  ]);
}

// hero-glyphs.bin: 4 u32 counts (lettering vertices, indices, piece-letter vertices, indices), vertices of 24 bytes
// (f32 xyz, snorm8 normal + kind, f32 delay, f32 unused), then u32 indices. Expanded here to the 36-byte layout of buildPiece.
async function loadGlyphs() {
  const data = await (await fetch(glyphsUrl)).arrayBuffer();
  const [textVerts, textIdx, pieceVerts, pieceIdx] = new Uint32Array(data, 0, 4);
  const view = new DataView(data);
  // Each character has its own appear delay, so the delay tells the characters apart: uv.y gets the character's index, and the
  // centre of its bounds (in glyph units) is where it leans from when it hops.
  const expand = (first, count) => {
    const out = new Float32Array(count * 9);
    const delays = [];
    const bounds = [];
    // Plain loops with no arrays made per vertex: this runs over tens of thousands of vertices while the intro plays.
    let lastDelay = NaN;
    let c = -1;
    for (let i = 0, o = 0; i < count; i += 1, o += 9) {
      const at = 16 + (first + i) * 24;
      const x = view.getFloat32(at, true);
      const y = view.getFloat32(at + 4, true);
      const delay = view.getFloat32(at + 16, true);
      if (delay !== lastDelay) {
        c = delays.indexOf(delay);
        if (c < 0) {
          c = delays.push(delay) - 1;
          bounds.push([x, y, x, y]);
        }
        lastDelay = delay;
      }
      const b = bounds[c];
      if (x < b[0]) b[0] = x;
      if (y < b[1]) b[1] = y;
      if (x > b[2]) b[2] = x;
      if (y > b[3]) b[3] = y;
      out[o] = x;
      out[o + 1] = y;
      out[o + 2] = view.getFloat32(at + 8, true);
      out[o + 3] = view.getInt8(at + 12) / 127;
      out[o + 4] = view.getInt8(at + 13) / 127;
      out[o + 5] = view.getInt8(at + 14) / 127;
      out[o + 6] = delay;
      out[o + 7] = c;
      out[o + 8] = 2;
    }
    out.centres = bounds.map(([x0, y0, x1, y1]) => [(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0), (x1 - x0) * (y1 - y0)]);
    return out;
  };
  const textVertices = expand(0, textVerts);
  const indexStart = 16 + (textVerts + pieceVerts) * 24;
  return {
    text: { vertices: textVertices, centres: textVertices.centres.slice(0, CHARS), indices: new Uint32Array(data.slice(indexStart, indexStart + textIdx * 4)) },
    piece: { vertices: expand(textVerts, pieceVerts), indices: new Uint32Array(data.slice(indexStart + textIdx * 4, indexStart + (textIdx + pieceIdx) * 4)) },
  };
}

// Hands the main thread back between the heavy steps of setting up, so the intro keeps its frames.
const breathe = () => new Promise((resolve) => setTimeout(resolve, 0));

export async function mountHeroPiece(section) {
  const stage = section.querySelector(".home-hero-stage");
  const image = stage?.querySelector(".home-hero-emblem");
  const brush = section.querySelector(".home-hero-brush");
  const adapter = image && brush && (await navigator.gpu.requestAdapter());
  if (!adapter) return;
  const glyphs = await loadGlyphs();
  await breathe();
  const device = await adapter.requestDevice();
  const format = navigator.gpu.getPreferredCanvasFormat();

  await image.decode().catch(() => {});
  // Without the emblem there is nothing to texture the piece with; keep the <img>.
  if (!image.naturalWidth) return;
  // The emblem is 512px; 1024 keeps it crisp when filtered and is a quarter of the work of 2048.
  const texSize = 1024;
  const paint = document.createElement("canvas");
  paint.width = paint.height = texSize;
  const paint2d = paint.getContext("2d");
  // The face colour under the emblem, so filtering at the border's outer edge does not bleed in transparent black.
  paint2d.fillStyle = `rgb(${FACE.map((c) => Math.round(c * 255)).join(",")})`;
  paint2d.fillRect(0, 0, texSize, texSize);
  paint2d.drawImage(image, 0, 0, texSize, texSize);
  const texture = device.createTexture({
    size: [texSize, texSize],
    format: "rgba8unorm",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
  });
  device.queue.copyExternalImageToTexture({ source: paint }, { texture }, [texSize, texSize]);
  await breathe();

  const upload = (array, usage) => {
    const buffer = device.createBuffer({ size: array.byteLength, usage: usage | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(buffer, 0, array);
    return buffer;
  };
  const vertices = buildPiece();
  const meshes = {
    piece: { buffer: upload(vertices, GPUBufferUsage.VERTEX), count: vertices.length / 9 },
    pieceLetters: { buffer: upload(glyphs.piece.vertices, GPUBufferUsage.VERTEX), index: upload(glyphs.piece.indices, GPUBufferUsage.INDEX), count: glyphs.piece.indices.length },
    text: { buffer: upload(glyphs.text.vertices, GPUBufferUsage.VERTEX), index: upload(glyphs.text.indices, GPUBufferUsage.INDEX), count: glyphs.text.indices.length },
  };
  const pieceUniforms = device.createBuffer({ size: UNIFORM_SIZE, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const textUniforms = device.createBuffer({ size: UNIFORM_SIZE, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const module = device.createShaderModule({ code: SHADER });
  // Compiled off the main thread, so the shaders do not freeze the intro.
  const pipelineFor = (shadow) => device.createRenderPipelineAsync({
    layout: "auto",
    vertex: {
      module,
      entryPoint: "vs",
      buffers: [{
        arrayStride: 36,
        attributes: [
          { shaderLocation: 0, offset: 0, format: "float32x3" },
          { shaderLocation: 1, offset: 12, format: "float32x3" },
          { shaderLocation: 2, offset: 24, format: "float32x2" },
          { shaderLocation: 3, offset: 32, format: "float32" },
        ],
      }],
    },
    // Shadows blend (premultiplied) over what is there and leave the depth alone.
    fragment: {
      module,
      entryPoint: "fs",
      targets: [shadow
        ? { format, blend: { color: { srcFactor: "one", dstFactor: "one-minus-src-alpha" }, alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha" } } }
        : { format }],
    },
    primitive: { topology: "triangle-list" },
    depthStencil: { format: "depth24plus", depthWriteEnabled: !shadow, depthCompare: "less" },
    multisample: { count: 4 },
  });
  const [pipeline, shadowPipeline] = await Promise.all([pipelineFor(false), pipelineFor(true)]);
  const sampler = device.createSampler({ magFilter: "linear", minFilter: "linear" });
  const bindGroupFor = (buffer, owner = pipeline) => device.createBindGroup({
    layout: owner.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer } },
      { binding: 1, resource: sampler },
      { binding: 2, resource: texture.createView() },
    ],
  });
  const pieceGroup = bindGroupFor(pieceUniforms);
  const textGroup = bindGroupFor(textUniforms);
  const shadowUniforms = device.createBuffer({ size: UNIFORM_SIZE, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const shadowGroup = bindGroupFor(shadowUniforms, shadowPipeline);

  const canvas = document.createElement("canvas");
  canvas.className = "home-hero-piece3d";
  // Hidden until its first frame is done on the GPU, so the swap from the <img>s never shows a stall or an empty frame.
  canvas.style.visibility = "hidden";
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("webgpu");
  context.configure({ device, format, alphaMode: "premultiplied" });
  section.append(canvas);
  // The canvas joins late; put its shake and clock on the same timeline as the rest of the hero.
  const started = image.getAnimations().find((x) => x.animationName === "home-hero-place");
  // Start times rather than current times: a finished animation holds its current time at its end, which would rewind the clock.
  if (started?.startTime != null) canvas.getAnimations().forEach((a) => { a.startTime = started.startTime; });
  else if (started?.currentTime != null) canvas.getAnimations().forEach((a) => { a.currentTime = started.currentTime; });

  // Landing rings, drawn like the hero's other drops but placed and timed from here.
  const drops = section.querySelector(".home-hero-drops");
  const landRings = drops ? glyphs.text.centres.map(() => LANDING_SIZES.map(() => {
    const ring = document.createElement("span");
    ring.className = "home-hero-drop home-hero-land";
    ring.style.left = "0";
    ring.style.top = "0";
    drops.append(ring);
    return ring;
  })) : [];

  let size = [0, 0];
  let targets = null;
  const layout = () => {
    const max = device.limits.maxTextureDimension2D;
    // Phones draw at up to 1.5x: the 4x multisampling hides the difference, and a full-height hero at 3x is a lot of pixels.
    const cap = window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
    const ratio = Math.min(window.devicePixelRatio || 1, cap, max / Math.max(1, section.clientWidth), max / Math.max(1, section.clientHeight));
    const width = Math.max(1, Math.round(section.clientWidth * ratio));
    const height = Math.max(1, Math.round(section.clientHeight * ratio));
    if (width !== size[0] || height !== size[1] || !targets) {
      size = [width, height];
      canvas.width = width;
      canvas.height = height;
      targets?.forEach((t) => t.destroy());
      targets = [
        device.createTexture({ size, sampleCount: 4, format, usage: GPUTextureUsage.RENDER_ATTACHMENT }),
        device.createTexture({ size, sampleCount: 4, format: "depth24plus", usage: GPUTextureUsage.RENDER_ATTACHMENT }),
      ];
    }
  };

  // Element positions from layout offsets (unaffected by the shake transform), in section pixels.
  const offsetIn = (element) => {
    let x = 0, y = 0;
    for (let el = element; el && el !== section; el = el.offsetParent) {
      x += el.offsetLeft;
      y += el.offsetTop;
    }
    return [x, y];
  };
  const restPlace = () => {
    const [x, y] = offsetIn(stage);
    const side = stage.offsetWidth;
    return { x: x + side * 0.5, y: y + side * 0.55, k: side / 512, side };
  };

  // 0 with the hero at the top of the page, 1 once it has scrolled up by its own height (eased); 0 with reduced motion.
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scrollLook = () => {
    if (still.matches) return 0;
    const x = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / Math.max(1, section.offsetHeight)));
    return x * x * (3 - 2 * x);
  };

  // Like menko slapped by the piece: each character is thrown up when the wave front gets to it, flips over once away from the
  // piece, and comes down on its own place in a chain of smaller and smaller bounces, a ring spreading from it as it lands. How
  // high and how far it flies goes inversely with its size, so the small upper line leaps the most. Heights are against the
  // camera height so nothing reaches it.
  // How long a character stays up goes inversely with its size, how high it goes inversely with its area, so landings spread out.
  const mean = (i) => glyphs.text.centres.reduce((sum, c) => sum + c[i], 0) / glyphs.text.centres.length;
  const meanSize = mean(2);
  const meanArea = mean(3);
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const bounce = (t) => {
    let start = 0;
    for (const [index, [height, length]] of BOUNCES.entries()) {
      if (t < start + length) {
        const b = (t - start) / length;
        const lift = height * 4 * b * (1 - b);
        // The flip, then a rock to alternate sides on each bounce after it.
        const lean = index === 0 ? 2 * Math.PI * b * b * (3 - 2 * b) : (index % 2 ? 0.7 : -0.7) * height * Math.sin(Math.PI * b);
        return [lift, lean];
      }
      start += length;
    }
    return [0, 0];
  };
  const landings = BOUNCES.slice(0, LANDING_SIZES.length).map((_, index) => BOUNCES.slice(0, index + 1).reduce((sum, [, length]) => sum + length, 0));
  const hops = (time, rest, ox, oy, k, dist) => {
    const out = [(rest.x - ox) / k, (rest.y - oy) / k, TEXT_THICK, time === null ? 0 : 1];
    const span = Math.hypot(section.clientWidth, section.clientHeight);
    glyphs.text.centres.forEach(([cx, cy, size, area], index) => {
      const hop = HOP * HANG[index] * clamp((meanSize / size) ** 0.7, 0.9, 1.5);
      const x = ox + cx * k;
      const y = oy + cy * k;
      const reach = Math.hypot(x - rest.x, y - rest.y);
      const t = time === null ? -1 : (time - LAUNCH_DELAY[index] - reach / (span * WAVE_SPEED)) / hop;
      if (time !== null) {
        const high = dist * 0.28 * clamp((meanArea / area) ** 0.8, 0.35, 2.2) * (1 - 0.35 * Math.min(1, reach / span)) / k;
        const [lift, lean] = t > 0 ? bounce(t) : [0, 0];
        out.push(cx, cy, lift * high, lean);
      }
      landRings[index]?.forEach((ring, landing) => {
        const p = time === null ? -1 : ((t - landings[landing]) * hop) / LANDING_RIPPLE;
        if (p < 0 || p >= 1) {
          if (ring.style.opacity !== "0") ring.style.opacity = "0";
          return;
        }
        const eased = 1 - (1 - p) ** 3;
        // Placed by transform, and sized only when the size changes, so a frame never needs layout.
        const width = `${Math.round(size * k * LANDING_SIZES[landing] * 10) / 10}px`;
        if (ring.style.width !== width) ring.style.width = width;
        ring.style.transform = `translate(${x}px, ${y}px) scale(${0.25 + 0.75 * eased})`;
        ring.style.opacity = String(Math.min(1, p * 8) * (1 - p));
      });
    });
    return out;
  };

  let disposed = false;
  const draw = (progress, inkProgress, waveTime) => {
    if (disposed) return;
    layout();
    const rest = restPlace();
    // The camera looks straight down from a point to the lower left of the piece, so the thick base and the left wall show. As the
    // page scrolls past the hero it swings further out and lower, so the walls of the piece and the lettering open up. Points on the
    // board (z = 0) project to the same place whatever the camera, so the CSS shadow and ripples stay put.
    const look = scrollLook();
    const camX = rest.x - rest.side * (0.7 + 0.9 * look);
    const camY = rest.y + rest.side * (0.9 + 0.5 * look);
    const dist = rest.side * (1.6 - 0.55 * look);
    const scale = sample(KEYS.scale, progress);
    const height = dist * (1 - 1 / scale);
    // Keep the piece's centre on the same screen point while it is high, as the CSS scale did.
    const along = (dist - height) / dist;
    const model = modelMatrix(
      camX + (rest.x - camX) * along,
      camY + (rest.y - camY) * along,
      height,
      sample(KEYS.turn, progress),
      sample(KEYS.tiltX, progress),
      sample(KEYS.tiltY, progress),
      rest.k,
      sample(KEYS.squash, progress),
    );
    // view: camera point and height; misc: canvas half size (= its centre), opacity, how far the glyphs have risen.
    const write = (buffer, matrix, alpha, rise, hops, shadow = 0) => {
      const uniforms = new Float32Array(UNIFORM_SIZE / 4);
      uniforms.set(matrix, 0);
      uniforms.set([camX, camY, dist, shadow, section.clientWidth / 2, section.clientHeight / 2, alpha, rise], 16);
      if (hops) uniforms.set(hops, 24);
      device.queue.writeBuffer(buffer, 0, uniforms);
    };
    write(pieceUniforms, model, sample(KEYS.alpha, progress), 1);
    // The lettering lies on the board where the brush <img> sits; glyph units are the brush SVG's.
    const [bx, by] = offsetIn(brush);
    const k = brush.offsetWidth / BRUSH_VIEWBOX[2];
    const ox = bx - BRUSH_VIEWBOX[0] * k;
    const oy = by - BRUSH_VIEWBOX[1] * k;
    const textModel = modelMatrix(ox, oy, 0, 0, 0, 0, k, 1);
    const textHops = hops(waveTime, rest, ox, oy, k, dist);
    write(textUniforms, textModel, 1, inkProgress * 1.32, textHops);
    if (waveTime !== null) write(shadowUniforms, textModel, 1, inkProgress * 1.32, textHops, 1);

    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: targets[0].createView(),
        resolveTarget: context.getCurrentTexture().createView(),
        clearValue: [0, 0, 0, 0],
        loadOp: "clear",
        storeOp: "discard",
      }],
      depthStencilAttachment: { view: targets[1].createView(), depthClearValue: 1, depthLoadOp: "clear", depthStoreOp: "discard" },
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, textGroup);
    pass.setVertexBuffer(0, meshes.text.buffer);
    pass.setIndexBuffer(meshes.text.index, "uint32");
    pass.drawIndexed(meshes.text.count);
    pass.setBindGroup(0, pieceGroup);
    pass.setVertexBuffer(0, meshes.piece.buffer);
    pass.draw(meshes.piece.count);
    pass.setVertexBuffer(0, meshes.pieceLetters.buffer);
    pass.setIndexBuffer(meshes.pieceLetters.index, "uint32");
    pass.drawIndexed(meshes.pieceLetters.count);
    // Shadows of the flying characters, last so the lettering and the piece cover them where they stand on them.
    if (waveTime !== null) {
      pass.setPipeline(shadowPipeline);
      pass.setBindGroup(0, shadowGroup);
      pass.setVertexBuffer(0, meshes.text.buffer);
      pass.setIndexBuffer(meshes.text.index, "uint32");
      pass.drawIndexed(meshes.text.count);
    }
    pass.end();
    device.queue.submit([encoder.finish()]);
  };

  // The clocks are the CSS animations of the hidden <img>s: the piece's fall and the lettering's ink.
  const clocks = [[image, "home-hero-place", DURATION, null], [brush, "home-hero-ink", INK_DURATION, INK_EASE]];
  const running = (element, name) => element.getAnimations().find((a) => a.animationName === name && a.playState !== "finished");
  const waveNow = () => {
    const animation = running(canvas, "home-hero-clock");
    const t = animation ? (Number(animation.currentTime) || 0) - IMPACT : Infinity;
    return t >= 0 && t < WAVE_SPAN ? t : null;
  };
  const progressNow = () => [...clocks.map(([element, name, duration, ease]) => {
    const animation = running(element, name);
    if (!animation) return 1;
    const x = Math.min(1, Math.max(0, (Number(animation.currentTime) || 0) / duration));
    return ease ? bezier(ease, x) : x;
  }), waveNow()];

  // Follow the clocks while the animations run or wait paused (the opening page); stop once they have finished or are gone.
  // Scrolling restarts the loop for a frame; the key skips frames where nothing changed.
  let frame = 0;
  let last = "";
  const tick = () => {
    if (disposed) return;
    const now = progressNow();
    const key = [...now, scrollLook()].join();
    if (key !== last) safeDraw(now);
    last = key;
    frame = clocks.some(([element, name]) => running(element, name)) || running(canvas, "home-hero-clock") ? requestAnimationFrame(tick) : 0;
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const resize = new ResizeObserver(() => safeDraw(progressNow()));
  // Any failure puts the plain <img>s back and stops all GPU work.
  const teardown = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    window.removeEventListener("scroll", onScroll);
    section.classList.remove("hero-webgpu");
    canvas.remove();
    landRings.flat().forEach((ring) => ring.remove());
    device.destroy();
  };
  const safeDraw = (now) => {
    try {
      draw(...now);
    } catch {
      teardown();
    }
  };
  device.addEventListener("uncapturederror", teardown);
  device.lost.then(teardown);

  tick();
  await device.queue.onSubmittedWorkDone().catch(() => {});
  if (disposed) return;
  window.addEventListener("scroll", onScroll, { passive: true });
  canvas.style.visibility = "";
  section.classList.add("hero-webgpu");
  resize.observe(section);
}
