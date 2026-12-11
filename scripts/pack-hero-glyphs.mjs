// Repacks the hero's 3D glyph meshes (src/assets/hero-glyphs.bin) from the first, 24-bytes-a-vertex layout into the compact one
// that src/hero-piece-webgpu.js reads, about a third of the size once gzipped. The first layout is in git history
// (59ee531:src/assets/hero-glyphs.bin): 4 u32 counts (lettering vertices, indices, piece-letter vertices, indices), vertices of
// 24 bytes (f32 xyz, snorm8 normal + kind, f32 delay, f32 unused), then u32 indices.
//
// Compact layout, little-endian, read in order:
//   "HG2\0", 4 u32 counts as above, f32 lettering depth, u8 character count n, n f32 character delays (in order of first use)
//   lettering:     u16 x, u16 y (x16, each as a delta from the previous vertex), u8 (raised ? 1 : 0) | character << 1,
//                  i8 normal x, y, z (each as a delta)
//   piece letters: u16 x, y, z ((v + 256) x64, each as a delta)
//                  i8 normal x, y, z (each as a delta)
//   u16 lettering indices, u16 piece-letter indices (each as a delta)
// Each field is stored for every vertex before the next field starts, so like values sit together and gzip finds them.
//
// usage: node scripts/pack-hero-glyphs.mjs <first-layout.bin> <out.bin>
import { readFileSync, writeFileSync } from "node:fs";

export const TEXT_SCALE = 16;
export const PIECE_SCALE = 64;
export const PIECE_OFFSET = 256;

function readFirstLayout(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const [textVerts, textIdx, pieceVerts, pieceIdx] = [0, 1, 2, 3].map((i) => view.getUint32(i * 4, true));
  if (bytes.byteLength !== 16 + (textVerts + pieceVerts) * 24 + (textIdx + pieceIdx) * 4) throw new Error("not the first layout");
  const vertices = (first, count) => Array.from({ length: count }, (_, i) => {
    const at = 16 + (first + i) * 24;
    return {
      x: view.getFloat32(at, true),
      y: view.getFloat32(at + 4, true),
      z: view.getFloat32(at + 8, true),
      n: [view.getInt8(at + 12), view.getInt8(at + 13), view.getInt8(at + 14)],
      delay: view.getFloat32(at + 16, true),
    };
  });
  const indexStart = 16 + (textVerts + pieceVerts) * 24;
  const indices = (first, count) => Array.from({ length: count }, (_, i) => view.getUint32(indexStart + (first + i) * 4, true));
  return {
    text: vertices(0, textVerts),
    piece: vertices(textVerts, pieceVerts),
    textIndices: indices(0, textIdx),
    pieceIndices: indices(textIdx, pieceIdx),
  };
}

function pack({ text, piece, textIndices, pieceIndices }) {
  const depths = [...new Set(text.map((v) => v.z))].sort((a, b) => a - b);
  if (depths.length !== 2 || depths[0] !== 0) throw new Error(`lettering depths ${depths}`);
  const delays = [...new Set(text.map((v) => v.delay))];
  if (delays.length > 127) throw new Error("too many characters");
  if (piece.some((v) => v.delay !== 0)) throw new Error("piece letters with a delay");
  const chunks = [];
  const header = Buffer.alloc(4 + 16 + 4 + 1 + delays.length * 4);
  header.write("HG2\0", 0, "latin1");
  [text.length, textIndices.length, piece.length, pieceIndices.length].forEach((n, i) => header.writeUInt32LE(n, 4 + i * 4));
  header.writeFloatLE(depths[1], 20);
  header.writeUInt8(delays.length, 24);
  delays.forEach((delay, i) => header.writeFloatLE(delay, 25 + i * 4));
  chunks.push(header);
  const u16 = (values, limit = 0xffff) => {
    const out = Buffer.alloc(values.length * 2);
    let previous = 0;
    values.forEach((value, i) => {
      if (!Number.isInteger(value) || value < 0 || value > limit) throw new Error(`u16 out of range: ${value}`);
      out.writeUInt16LE((value - previous) & 0xffff, i * 2);
      previous = value;
    });
    chunks.push(out);
  };
  const i8 = (values) => {
    const out = Buffer.alloc(values.length);
    let previous = 0;
    values.forEach((value, i) => {
      out.writeUInt8((value - previous) & 0xff, i);
      previous = value;
    });
    chunks.push(out);
  };
  u16(text.map((v) => Math.round(v.x * TEXT_SCALE)));
  u16(text.map((v) => Math.round(v.y * TEXT_SCALE)));
  chunks.push(Buffer.from(text.map((v) => (v.z ? 1 : 0) | (delays.indexOf(v.delay) << 1))));
  for (const k of [0, 1, 2]) i8(text.map((v) => v.n[k]));
  for (const axis of ["x", "y", "z"]) u16(piece.map((v) => Math.round((v[axis] + PIECE_OFFSET) * PIECE_SCALE)));
  for (const k of [0, 1, 2]) i8(piece.map((v) => v.n[k]));
  u16(textIndices, text.length - 1);
  u16(pieceIndices, piece.length - 1);
  return Buffer.concat(chunks);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) throw new Error("usage: node scripts/pack-hero-glyphs.mjs <first-layout.bin> <out.bin>");
  const packed = pack(readFirstLayout(readFileSync(input)));
  writeFileSync(output, packed);
  console.log(`${output}: ${packed.length} bytes`);
}

export { pack, readFirstLayout };
