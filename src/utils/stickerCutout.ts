/**
 * 共享的水彩插画抠底与白边贴纸生成工具：
 * 通过四边泛洪算法去除米白纸底（保留甜品内部奶油高光），
 * 并可生成自带真实轮廓白边的手账贴纸 PNG。
 */

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** 从边缘采样纸底色并执行泛洪抠底，返回透明底 Canvas */
export function createSeamlessCutout(
  img: HTMLImageElement,
  targetSize: number,
  tolerance = 30,
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = targetSize;
  off.height = targetSize;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.drawImage(img, 0, 0, targetSize, targetSize);
  try {
    const w = targetSize;
    const h = targetSize;
    const imageData = octx.getImageData(0, 0, w, h);
    const d = imageData.data;

    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let samples = 0;
    const addSample = (x: number, y: number) => {
      const idx = (y * w + x) * 4;
      sumR += d[idx];
      sumG += d[idx + 1];
      sumB += d[idx + 2];
      samples += 1;
    };
    const step = Math.max(2, Math.floor(w / 64));
    for (let x = 0; x < w; x += step) {
      addSample(x, 2);
      addSample(x, h - 3);
    }
    for (let y = 0; y < h; y += step) {
      addSample(2, y);
      addSample(w - 3, y);
    }
    const bgR = sumR / samples;
    const bgG = sumG / samples;
    const bgB = sumB / samples;

    const total = w * h;
    const visited = new Uint8Array(total);
    const cleared = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const colorDist = (p: number) => {
      const idx = p * 4;
      const dr = d[idx] - bgR;
      const dg = d[idx + 1] - bgG;
      const db = d[idx + 2] - bgB;
      return Math.sqrt(dr * dr + dg * dg + db * db);
    };

    const tryPush = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const p = y * w + x;
      if (visited[p]) return;
      visited[p] = 1;
      if (colorDist(p) <= tolerance) {
        queue[tail] = p;
        tail += 1;
      }
    };

    for (let x = 0; x < w; x += 1) {
      tryPush(x, 0);
      tryPush(x, h - 1);
    }
    for (let y = 1; y < h - 1; y += 1) {
      tryPush(0, y);
      tryPush(w - 1, y);
    }

    while (head < tail) {
      const p = queue[head];
      head += 1;
      cleared[p] = 1;
      d[p * 4 + 3] = 0;

      const x = p % w;
      const y = (p - x) / w;
      tryPush(x - 1, y);
      tryPush(x + 1, y);
      tryPush(x, y - 1);
      tryPush(x, y + 1);
    }

    // 紧邻透明背景的 1px 过渡羽化，让边缘柔滑自然
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const p = y * w + x;
        if (cleared[p]) continue;
        if (cleared[p - 1] || cleared[p + 1] || cleared[p - w] || cleared[p + w]) {
          const dist = colorDist(p);
          if (dist < 62) {
            const alphaFactor = Math.max(0, Math.min(1, (dist - 22) / 40));
            d[p * 4 + 3] = Math.round(d[p * 4 + 3] * alphaFactor);
          }
        }
      }
    }

    octx.putImageData(imageData, 0, 0);
  } catch {
    // 跨域受限时保留原图
  }
  return off;
}

const stickerCache = new Map<string, Promise<string>>();

/**
 * 为甜品水彩图生成带真实轮廓白边的透明底贴纸 data URL（带内存缓存）。
 */
export function generateStickerDataUrl(
  src: string,
  innerSize = 180,
  borderPx = 9,
): Promise<string> {
  const key = `${src}:${innerSize}:${borderPx}`;
  const cached = stickerCache.get(key);
  if (cached) return cached;

  const task = (async () => {
    const img = await loadImage(src);
    if (!img) return src;

    const cutout = createSeamlessCutout(img, innerSize, 32);
    const pad = borderPx + 6;
    const totalSize = innerSize + pad * 2;

    // 制作纯白剪影蒙版
    const sil = document.createElement('canvas');
    sil.width = innerSize;
    sil.height = innerSize;
    const sctx = sil.getContext('2d');
    if (!sctx) return src;
    sctx.drawImage(cutout, 0, 0);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = '#FFFFFF';
    sctx.fillRect(0, 0, innerSize, innerSize);

    // 合成外圈均匀白边 + 甜品本体
    const out = document.createElement('canvas');
    out.width = totalSize;
    out.height = totalSize;
    const ctx = out.getContext('2d');
    if (!ctx) return src;

    const steps = 20;
    const rings = [borderPx, borderPx * 0.55];
    for (const radius of rings) {
      for (let i = 0; i < steps; i += 1) {
        const angle = (i * Math.PI * 2) / steps;
        const ox = Math.cos(angle) * radius;
        const oy = Math.sin(angle) * radius;
        ctx.drawImage(sil, pad + ox, pad + oy);
      }
    }
    ctx.drawImage(sil, pad, pad);
    ctx.drawImage(cutout, pad, pad);

    return out.toDataURL('image/png');
  })();

  stickerCache.set(key, task);
  return task;
}

const cutoutCache = new Map<string, Promise<string>>();

/**
 * 为甜品水彩图生成无白边透明底 PNG data URL（带内存缓存），避免浅色卡片上出现方框。
 */
export function generateCutoutDataUrl(
  src: string,
  size = 360,
): Promise<string> {
  const key = `cutout:${src}:${size}`;
  const cached = cutoutCache.get(key);
  if (cached) return cached;

  const task = (async () => {
    const img = await loadImage(src);
    if (!img) return src;
    const cutout = createSeamlessCutout(img, size, 32);
    return cutout.toDataURL('image/png');
  })();

  cutoutCache.set(key, task);
  return task;
}
