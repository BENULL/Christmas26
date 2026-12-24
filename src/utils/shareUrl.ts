/**
 * 生成适合分享复制与二维码扫码的规范页面地址：
 * - 自动兼容 GitHub Pages 仓库子路径（如 https://user.github.io/repo/）
 * - 自动去除末尾的 index.html、查询参数（如 ?autostart=1）与 hash 锚点
 * - 为不含文件扩展名的子路径补齐尾斜杠，减少移动端扫码跳转次数
 */
export function buildCanonicalShareUrl(origin: string, pathname: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  let cleanPath = pathname || '/';

  // 去除末尾的 index.html / index.htm
  cleanPath = cleanPath.replace(/\/index\.html?$/i, '/');

  // 若子路径没有扩展名且不以 / 结尾，补齐 / 以适配 GitHub Pages 静态目录直达
  if (!cleanPath.endsWith('/')) {
    const lastSegment = cleanPath.slice(cleanPath.lastIndexOf('/') + 1);
    if (!lastSegment.includes('.')) {
      cleanPath = `${cleanPath}/`;
    }
  }

  if (!cleanPath.startsWith('/')) {
    cleanPath = `/${cleanPath}`;
  }

  return `${cleanOrigin}${cleanPath}`;
}

export function getShareUrl(): string {
  if (typeof window === 'undefined') {
    return 'https://example.com/';
  }

  const { origin, pathname, href } = window.location;
  if (!origin || origin === 'null') {
    return href.split(/[?#]/)[0];
  }

  return buildCanonicalShareUrl(origin, pathname);
}
