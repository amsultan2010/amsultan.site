/**
 * Ultra-lightweight (<0.6ms/frame) viewport-fixed 2D canvas rendering:
 * 1) Larger, parallel monochrome sine waves all drifting smoothly in one direction.
 * 2) 150+ randomly scattered geometric shapes (squares, rectangles, triangles,
 *    circles/rings, pills, diagonal lines, dots) with hard offset ink shadows
 *    gliding at 3 parallax depth speeds as you scroll — zero DOM/VRAM bloat.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHAPE_TYPES = ["ring", "square", "rect", "triangle", "line", "pill", "dot"];

export function initBgField(canvas) {
  if (!canvas) return () => {};
