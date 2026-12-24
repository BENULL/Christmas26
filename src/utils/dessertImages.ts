import type { DessertId } from '../data/desserts';
import gingerbreadImg from '../assets/images/dessert_gingerbread_man_1798092032279.jpg';
import mulledPuddingImg from '../assets/images/dessert_mulled_wine_pudding_1798092034744.jpg';
import berryBucheImg from '../assets/images/dessert_berry_buche_1798092035720.jpg';
import creamPuffImg from '../assets/images/dessert_cream_puff_1798092034441.jpg';
import seaSaltCookieImg from '../assets/images/dessert_sea_salt_cookie_1798092034781.jpg';
import snowMadeleineImg from '../assets/images/dessert_snow_madeleine_1798092035548.jpg';

/**
 * 经由 Vite 打包处理的甜品插画映射：
 * 确保部署在 GitHub Pages 子路径（如 /repo-name/）或自定义域名下都能正确加载。
 */
export const DESSERT_IMAGES: Record<DessertId, string> = {
  gingerbread: gingerbreadImg,
  'mulled-pudding': mulledPuddingImg,
  'berry-buche': berryBucheImg,
  'cream-puff': creamPuffImg,
  'sea-salt-cookie': seaSaltCookieImg,
  'snow-madeleine': snowMadeleineImg,
};

export function getDessertImage(id: DessertId): string {
  return DESSERT_IMAGES[id];
}
