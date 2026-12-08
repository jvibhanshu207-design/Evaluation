/**
 * Pure JavaScript ISO/IEC 18004 QR Code Generator (Model 2, Error Correction Level M, Versions 1-10)
 * Produces genuinely scannable QR matrices with zero external dependencies.
 */

// GF(256) lookup tables for primitive polynomial 0x11D
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEC(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

// Version 1-10 Error Correction Level M block specs:
// [totalDataCodewords, [[blockCount, dataPerBlock, ecPerBlock], ...]]
const VERSION_M_SPECS = {
  1:  [16,  [[1, 16, 10]]],
  2:  [28,  [[1, 28, 16]]],
  3:  [44,  [[1, 44, 26]]],
  4:  [64,  [[2, 32, 18]]],
  5:  [86,  [[2, 43, 24]]],
  6:  [108, [[4, 27, 16]]],
  7:  [124, [[4, 31, 18]]],
  8:  [154, [[2, 38, 22], [2, 39, 22]]],
  9:  [182, [[3, 36, 22], [2, 37, 22]]],
  10: [216, [[4, 43, 26], [1, 44, 26]]]
};

const ALIGNMENT_POSITIONS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50]
};

// Precomputed 15-bit format info for Level M (00) + mask 0..7 (masked with 0x5412)
const FORMAT_INFO_M = [
  0x5412, 0x5125, 0x5e7c, 0x5b4b,
  0x45f9, 0x40ce, 0x4f97, 0x4aa0
];

// Precomputed 18-bit version info for Versions 7..10
const VERSION_INFO = {
  7:  0x07c94,
  8:  0x085bc,
  9:  0x09a99,
  10: 0x0a4d3
};

function encodeBytes(text) {
  if (typeof TextEncoder !== 'undefined') {
    return Array.from(new TextEncoder().encode(text));
  }
  const bytes = [];
  for (let i = 0; i < text.length; i++) {
    bytes.push(text.charCodeAt(i) & 0xff);
  }
  return bytes;
}

function chooseVersion(byteLen) {
  for (let v = 1; v <= 10; v++) {
    const [totalData] = VERSION_M_SPECS[v];
    const headerBits = 4 + (v >= 10 ? 16 : 8);
    const neededBytes = Math.ceil((headerBits + byteLen * 8) / 8);
    if (neededBytes <= totalData) return v;
  }
  return 10;
}

function buildCodewords(bytes, version) {
  const [totalData, groups] = VERSION_M_SPECS[version];
  const countBits = version >= 10 ? 16 : 8;
  const maxBytes = totalData - Math.ceil((4 + countBits) / 8);
  const clipped = bytes.slice(0, maxBytes);

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  // Mode indicator 0100 (Byte mode)
  pushBits(0b0100, 4);
  pushBits(clipped.length, countBits);
  for (const b of clipped) pushBits(b, 8);

  // Terminator up to 4 zeros
  const capacityBits = totalData * 8;
  const term = Math.min(4, capacityBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);

  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    dataBytes.push(byte);
  }

  // Pad codewords 0xEC, 0x11
  let padToggle = 0;
  while (dataBytes.length < totalData) {
    dataBytes.push(padToggle % 2 === 0 ? 0xec : 0x11);
    padToggle++;
  }

  // Split into RS blocks
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const [count, dLen, ecLen] of groups) {
    for (let b = 0; b < count; b++) {
      const slice = dataBytes.slice(offset, offset + dLen);
      offset += dLen;
      dataBlocks.push(slice);
      ecBlocks.push(Array.from(rsComputeEC(slice, ecLen)));
    }
  }

  // Interleave data codewords, then EC codewords
  const interleaved = [];
  const maxD = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxD; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  const maxE = Math.max(...ecBlocks.map((b) => b.length));
  for (let i = 0; i < maxE; i++) {
    for (const blk of ecBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  return interleaved;
}

function createMatrix(version) {
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Int8Array(size)); // 0/1
  const isFunction = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (r, c, val) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      modules[r][c] = val ? 1 : 0;
      isFunction[r][c] = 1;
    }
  };

  // Finder patterns + separators
  const placeFinder = (row, col) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr;
        const c = col + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (onBorder || inCore));
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Alignment patterns
  const align = ALIGNMENT_POSITIONS[version] || [];
  for (const r of align) {
    for (const c of align) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) {
        continue;
      }
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const onEdge = Math.abs(dr) === 2 || Math.abs(dc) === 2;
          const isCenter = dr === 0 && dc === 0;
          setFunc(r + dr, c + dc, onEdge || isCenter);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Dark module
  setFunc(size - 8, 8, true);

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      isFunction[8][i] = 1;
      isFunction[i][8] = 1;
    }
  }
  for (let i = 0; i < 8; i++) {
    isFunction[8][size - 1 - i] = 1;
    isFunction[size - 1 - i][8] = 1;
  }

  // Version info for >= 7
  if (version >= 7 && VERSION_INFO[version]) {
    const vBits = VERSION_INFO[version];
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = (i % 3) + size - 11;
      setFunc(a, b, bit);
      setFunc(b, a, bit);
    }
  }

  return { size, modules, isFunction };
}

function placeDataBits(matrix, codewords) {
  const { size, modules, isFunction } = matrix;
  const bits = [];
  for (const cw of codewords) {
    for (let b = 7; b >= 0; b--) bits.push((cw >> b) & 1);
  }

  let bitIdx = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      const r = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const c = right - j;
        if (!isFunction[r][c]) {
          modules[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
        }
      }
    }
    upward = !upward;
  }
}

function maskCondition(mask, r, c) {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
    case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
    case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    default: return false;
  }
}

function applyMaskAndFormat(matrix, mask) {
  const { size, modules, isFunction } = matrix;
  const out = modules.map((row) => new Int8Array(row));

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunction[r][c] && maskCondition(mask, r, c)) {
        out[r][c] ^= 1;
      }
    }
  }

  // Write format info
  const fmt = FORMAT_INFO_M[mask];
  for (let i = 0; i < 15; i++) {
    const bit = (fmt >> i) & 1;
    // First copy (around top-left)
    if (i < 6) out[8][i] = bit;
    else if (i < 8) out[8][i + 1] = bit;
    else out[14 - i][8] = bit;

    // Second copy (bottom-left & top-right)
    if (i < 8) out[size - 1 - i][8] = bit;
    else out[8][size - 15 + i] = bit;
  }

  return out;
}

function scorePenalty(grid) {
  const size = grid.length;
  let penalty = 0;

  // Rule 1: 5+ adjacent same-color modules in row/col
  for (let r = 0; r < size; r++) {
    let runColor = grid[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (grid[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = grid[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runColor = grid[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (grid[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = grid[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = grid[r][c];
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // Rule 4: dark ratio
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c]) dark++;
    }
  }
  const pct = (dark * 100) / (size * size);
  const k = Math.floor(Math.abs(pct - 50) / 5);
  penalty += k * 10;

  return penalty;
}

/**
 * Generates a 2D boolean/0-1 QR matrix for the given string payload.
 * @param {string} text
 * @returns {{ size: number, version: number, modules: number[][] }}
 */
export function generateQRMatrix(text) {
  const safeText = String(text || 'LEARNSPHERE');
  const bytes = encodeBytes(safeText);
  const version = chooseVersion(bytes.length);
  const codewords = buildCodewords(bytes, version);
  const baseMatrix = createMatrix(version);
  placeDataBits(baseMatrix, codewords);

  let bestMask = 0;
  let bestScore = Infinity;
  let bestGrid = null;

  for (let m = 0; m < 8; m++) {
    const candidate = applyMaskAndFormat(baseMatrix, m);
    const score = scorePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMask = m;
      bestGrid = candidate;
    }
  }

  return {
    version,
    mask: bestMask,
    size: baseMatrix.size,
    modules: bestGrid.map((row) => Array.from(row))
  };
}

/**
 * Renders a QR matrix onto an HTML Canvas and returns a PNG Data URL.
 */
export function renderQRToDataURL(text, { pixelSize = 360, fgColor = '#080B18', bgColor = '#FFFFFF', margin = 4 } = {}) {
  const { size, modules } = generateQRMatrix(text);
  const totalModules = size + margin * 2;
  const scale = Math.max(4, Math.floor(pixelSize / totalModules));
  const canvasSize = totalModules * scale;

  const canvas = document.createElement('canvas');
  canvas.width = canvasSize;
  canvas.height = canvasSize;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  ctx.fillStyle = fgColor;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) {
        ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
      }
    }
  }

  return canvas.toDataURL('image/png');
}

/**
 * Triggers browser download of a QR code as a crisp PNG image.
 */
export function downloadQRPng(text, filename = 'learnsphere-qr.png') {
  const dataUrl = renderQRToDataURL(text, { pixelSize: 480 });
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
