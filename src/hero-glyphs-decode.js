// Reads the compact hero-glyphs.bin (layout in scripts/pack-hero-glyphs.mjs) into the 36-byte vertex layout of buildPiece in
// hero-piece-webgpu.js: f32 xyz, f32 normal, uv (x = when the glyph starts to rise, y = its character), flag 2 (ink glyph).
// Each character has its own appear delay; the centre of its bounds (in glyph units), its size and its area are kept in
// `centres`, for where it leans from when it hops.
const TEXT_SCALE = 16;
const PIECE_SCALE = 64;
const PIECE_OFFSET = 256;

export function decodeGlyphs(data) {
  const view = new DataView(data);
  if (view.getUint32(0, true) !== 0x00324748) throw new Error("hero-glyphs.bin: unknown layout"); // "HG2\0"
  const [textVerts, textIdx, pieceVerts, pieceIdx] = [0, 1, 2, 3].map((i) => view.getUint32(4 + i * 4, true));
  const depth = view.getFloat32(20, true);
  const delays = Array.from({ length: view.getUint8(24) }, (_, i) => view.getFloat32(25 + i * 4, true));
  let at = 25 + delays.length * 4;
  // Plain loops with no arrays made per vertex: this runs over tens of thousands of vertices while the intro plays.
  // Each field is a run of deltas; fill writes its running sum, times scale plus offset, into every ninth float from `slot`.
  const u16 = (out, count, slot, scale, offset) => {
    let value = 0;
    for (let i = 0; i < count; i += 1, at += 2) {
      value = (value + view.getUint16(at, true)) & 0xffff;
      out[i * 9 + slot] = value / scale - offset;
    }
  };
  const i8 = (out, count, slot) => {
    let value = 0;
    for (let i = 0; i < count; i += 1, at += 1) {
      value = ((value + view.getUint8(at)) << 24) >> 24;
      out[i * 9 + slot] = value / 127;
    }
  };
  const indices = (count) => {
    const out = new Uint32Array(count);
    let value = 0;
    for (let i = 0; i < count; i += 1, at += 2) {
      value = (value + view.getUint16(at, true)) & 0xffff;
      out[i] = value;
    }
    return out;
  };

  const text = new Float32Array(textVerts * 9);
  u16(text, textVerts, 0, TEXT_SCALE, 0);
  u16(text, textVerts, 1, TEXT_SCALE, 0);
  const bounds = delays.map(() => [Infinity, Infinity, -Infinity, -Infinity]);
  for (let i = 0, o = 0; i < textVerts; i += 1, o += 9, at += 1) {
    const packed = view.getUint8(at);
    const c = packed >> 1;
    if (c >= delays.length) throw new Error("hero-glyphs.bin: bad character");
    text[o + 2] = packed & 1 ? depth : 0;
    text[o + 6] = delays[c];
    text[o + 7] = c;
    text[o + 8] = 2;
    const b = bounds[c];
    const x = text[o];
    const y = text[o + 1];
    if (x < b[0]) b[0] = x;
    if (y < b[1]) b[1] = y;
    if (x > b[2]) b[2] = x;
    if (y > b[3]) b[3] = y;
  }
  for (const slot of [3, 4, 5]) i8(text, textVerts, slot);
  text.centres = bounds.map(([x0, y0, x1, y1]) => [(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0), (x1 - x0) * (y1 - y0)]);

  const piece = new Float32Array(pieceVerts * 9);
  for (const slot of [0, 1, 2]) u16(piece, pieceVerts, slot, PIECE_SCALE, PIECE_OFFSET);
  for (const slot of [3, 4, 5]) i8(piece, pieceVerts, slot);
  for (let o = 0; o < piece.length; o += 9) piece[o + 8] = 2;

  const textIndices = indices(textIdx);
  const pieceIndices = indices(pieceIdx);
  if (at !== data.byteLength) throw new Error("hero-glyphs.bin: bad length");
  return {
    text: { vertices: text, centres: text.centres, indices: textIndices },
    piece: { vertices: piece, indices: pieceIndices },
  };
}
