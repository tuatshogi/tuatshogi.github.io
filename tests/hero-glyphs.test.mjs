import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decodeGlyphs } from "../src/hero-glyphs-decode.js";
import { pack } from "../scripts/pack-hero-glyphs.mjs";

const toArrayBuffer = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

// A small mesh survives packing: positions within half a quantization step, everything else exact.
{
  const text = [
    { x: 97.3, y: 35.19, z: 0, n: [0, 0, 127], delay: 0.25 },
    { x: 2989, y: 1471, z: 46, n: [-90, 90, 0], delay: 0 },
    { x: 500.01, y: 900.5, z: 46, n: [127, 0, 0], delay: 0.25 },
  ];
  const piece = [
    { x: -78.46, y: -163.6, z: 65.06, n: [0, -127, 0], delay: 0 },
    { x: 78.46, y: 154.4, z: 102.875, n: [5, 6, 126], delay: 0 },
  ];
  const glyphs = decodeGlyphs(toArrayBuffer(pack({ text, piece, textIndices: [0, 1, 2, 2, 1, 0], pieceIndices: [1, 0, 1] })));
  text.forEach((v, i) => {
    const o = glyphs.text.vertices.subarray(i * 9, i * 9 + 9);
    assert.ok(Math.abs(o[0] - v.x) <= 1 / 32 && Math.abs(o[1] - v.y) <= 1 / 32);
    assert.equal(o[2], v.z);
    assert.deepEqual([...o.subarray(3, 6)].map((n) => Math.round(n * 127)), v.n);
    assert.equal(o[6], Math.fround(v.delay));
    assert.equal(o[7], v.delay === 0.25 ? 0 : 1);
    assert.equal(o[8], 2);
  });
  piece.forEach((v, i) => {
    const o = glyphs.piece.vertices.subarray(i * 9, i * 9 + 9);
    for (const [k, axis] of ["x", "y", "z"].entries()) assert.ok(Math.abs(o[k] - v[axis]) <= 1 / 128);
    assert.deepEqual([...o.subarray(3, 6)].map((n) => Math.round(n * 127)), v.n);
  });
  assert.deepEqual([...glyphs.text.indices], [0, 1, 2, 2, 1, 0]);
  assert.deepEqual([...glyphs.piece.indices], [1, 0, 1]);
  assert.equal(glyphs.text.centres.length, 2);
}

// The shipped file decodes to the nine characters of 東京農工大学 / 将棋部, with every index inside its mesh.
{
  const glyphs = decodeGlyphs(toArrayBuffer(readFileSync(new URL("../src/assets/hero-glyphs.bin", import.meta.url))));
  assert.equal(glyphs.text.centres.length, 9);
  for (const mesh of [glyphs.text, glyphs.piece]) {
    const count = mesh.vertices.length / 9;
    assert.ok(count > 0 && mesh.indices.length % 3 === 0);
    assert.ok(mesh.indices.every((index) => index < count));
    for (let o = 0; o < mesh.vertices.length; o += 9) {
      const length = Math.hypot(mesh.vertices[o + 3], mesh.vertices[o + 4], mesh.vertices[o + 5]);
      assert.ok(length > 0.95 && length < 1.05, `normal length ${length}`);
    }
  }
  assert.throws(() => decodeGlyphs(new ArrayBuffer(64)), /unknown layout/);
}

console.log("Hero glyph packing checks passed.");
