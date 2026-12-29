import * as THREE from 'three';

type TextureKind = 'asphalt' | 'concrete' | 'metal' | 'tile' | 'crate' | 'windows' | 'brick';

const textureCache = new Map<string, THREE.CanvasTexture>();

function createPatternCanvas(
  size: number,
  baseHex: string,
  variance: number,
  pattern: 'grain' | 'grid' | 'planks' | 'brushed' | 'windows' | 'brick'
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'windows') {
    const cols = 6;
    const rows = 10;
    const padX = size / cols;
    const padY = size / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = Math.random() > 0.42;
        ctx.fillStyle = lit
          ? Math.random() > 0.25
            ? '#fde68a'
            : '#bae6fd'
          : '#090d16';
        ctx.fillRect(c * padX + 5, r * padY + 4, padX - 10, padY - 8);
      }
    }
    return canvas;
  }

  const img = ctx.getImageData(0, 0, size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (Math.random() - 0.5) * variance;
    data[i] = Math.min(255, Math.max(0, data[i] + n));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  if (pattern === 'grid') {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    const step = size / 4;
    for (let x = 0; x <= size; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, x);
      ctx.lineTo(size, x);
      ctx.stroke();
    }
  } else if (pattern === 'planks') {
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, size - 8, size - 8);
    ctx.beginPath();
    ctx.moveTo(4, 4);
    ctx.lineTo(size - 4, size - 4);
    ctx.moveTo(size - 4, 4);
    ctx.lineTo(4, size - 4);
    ctx.stroke();
  } else if (pattern === 'brushed') {
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let y = 0; y < size; y += 3) {
      ctx.fillRect(0, y, size, 1);
    }
  } else if (pattern === 'brick') {
    ctx.strokeStyle = 'rgba(0,0,0,0.32)';
    ctx.lineWidth = 2;
    const rowH = size / 8;
    const colW = size / 4;
    for (let r = 0; r < 8; r++) {
      const y = r * rowH;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
      const offset = r % 2 === 0 ? 0 : colW / 2;
      for (let c = 0; c <= 4; c++) {
        const x = c * colW + offset;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rowH);
        ctx.stroke();
      }
    }
  }

  return canvas;
}

export function getProceduralTexture(
  kind: TextureKind,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const key = `${kind}-${repeatX}-${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const configs: Record<
    TextureKind,
    {
      base: string;
      variance: number;
      pattern: 'grain' | 'grid' | 'planks' | 'brushed' | 'windows' | 'brick';
    }
  > = {
    asphalt: { base: '#16181d', variance: 24, pattern: 'grain' },
    concrete: { base: '#262930', variance: 20, pattern: 'grid' },
    metal: { base: '#20242c', variance: 14, pattern: 'brushed' },
    tile: { base: '#1d2129', variance: 12, pattern: 'grid' },
    crate: { base: '#8a5a2b', variance: 28, pattern: 'planks' },
    windows: { base: '#111622', variance: 8, pattern: 'windows' },
    brick: { base: '#4a251d', variance: 22, pattern: 'brick' },
  };

  const cfg = configs[kind];
  const canvas = createPatternCanvas(256, cfg.base, cfg.variance, cfg.pattern);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  textureCache.set(key, tex);
  return tex;
}
