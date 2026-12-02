import * as THREE from 'three';

function hash2D(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function tileableValueNoise(u: number, v: number, freq: number, seed: number): number {
  const x = u * freq;
  const y = v * freq;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const n00 = hash2D(ix, iy, freq, seed);
  const n10 = hash2D(ix + 1, iy, freq, seed);
  const n01 = hash2D(ix, iy + 1, freq, seed);
  const n11 = hash2D(ix + 1, iy + 1, freq, seed);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

/**
 * Generates a seamless 1024x1024 multi-octave Sobel normal map + subtle roughness map
 * representing realistic chamber-cured electrostatic powder-coating granulation
 * (zero blocky pixels even at close inspection).
 */
export function createPowderNormalTexture(
  renderer: THREE.WebGLRenderer,
  grain: 'fine' | 'coarse',
): THREE.CanvasTexture {
  const size = 1024;
  const heights = new Float32Array(size * size);

  // Multi-octave organic powder-bead frequency layers (high frequencies = fine powder, mid-high = coarse pebble)
  const octaves: Array<[number, number, number]> =
    grain === 'fine'
      ? [
          [64, 0.45, 11],
          [128, 0.35, 29],
          [256, 0.2, 53],
        ]
      : [
          [28, 0.52, 17],
          [56, 0.3, 41],
          [112, 0.14, 73],
          [224, 0.04, 97],
        ];

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const row = y * size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let h = 0;
      for (let i = 0; i < octaves.length; i++) {
        const [freq, weight, seed] = octaves[i];
        let val = tileableValueNoise(u, v, freq, seed);
        // Slightly round peaks like thermally melted electrostatic powder beads
        if (grain === 'coarse' && i === 0) {
          val = 0.5 + 0.5 * Math.sin((val - 0.5) * Math.PI);
        }
        h += val * weight;
      }
      heights[row + x] = h;
    }
  }

  // Convert heightfield to smooth tangent-space Sobel normal map
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;
    const strength = grain === 'fine' ? 2.6 : 4.2;

    for (let y = 0; y < size; y++) {
      const ym = ((y - 1 + size) % size) * size;
      const y0 = y * size;
      const yp = ((y + 1) % size) * size;

      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) % size;
        const xp = (x + 1) % size;

        const tl = heights[ym + xm];
        const t = heights[ym + x];
        const tr = heights[ym + xp];
        const l = heights[y0 + xm];
        const r = heights[y0 + xp];
        const bl = heights[yp + xm];
        const b = heights[yp + x];
        const br = heights[yp + xp];

        const dX = tr + 2 * r + br - (tl + 2 * l + bl);
        const dY = bl + 2 * b + br - (tl + 2 * t + tr);

        let nx = -dX * strength;
        let ny = -dY * strength;
        let nz = 1.0;
        const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        nx *= invLen;
        ny *= invLen;
        nz *= invLen;

        const idx = (y0 + x) * 4;
        data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
        data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(grain === 'fine' ? 6 : 4, grain === 'fine' ? 6 : 4);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a high-resolution directional brushed aluminum / stainless steel bump/roughness map.
 */
export function createBrushedMetalTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const streak = Math.round(112 + hash2D(3, y, size, 19) * 32);
      ctx.fillStyle = `rgb(${streak},${streak},${streak})`;
      ctx.fillRect(0, y, size, 1);
      // Subtle broken horizontal hairline scratches
      for (let k = 0; k < 4; k++) {
        const sx = Math.floor(hash2D(k * 17, y, size, 31) * size);
        const sw = 40 + Math.floor(hash2D(k * 23, y, size, 47) * 180);
        const shade = Math.round(92 + hash2D(k * 11, y, size, 61) * 70);
        ctx.fillStyle = `rgba(${shade},${shade},${shade},0.35)`;
        ctx.fillRect(sx, y, sw, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}
