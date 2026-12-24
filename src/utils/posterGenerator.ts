import QRCode from 'qrcode';
import {
  DESSERTS,
  DESSERT_MAP,
  PSYCH_AXES,
  type QuizEvaluation,
} from '../data/desserts';
import { createSeamlessCutout } from './stickerCutout';
import { getDessertImage } from './dessertImages';
import { getShareUrl } from './shareUrl';

const POSTER_W = 1080;
const POSTER_H = 1620;

const SERIF_FONT =
  '"Noto Serif SC", "Songti SC", "STSong", Georgia, serif';
const EDITORIAL_FONT =
  '"Playfair Display", "Noto Serif SC", Georgia, serif';
const SANS_FONT =
  '"Noto Sans SC", -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < chars.length; i += 1) {
    const next = current + chars[i];
    if (ctx.measureText(next).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = chars[i];
      if (lines.length === maxLines - 1) {
        let tail = current + chars.slice(i + 1).join('');
        if (ctx.measureText(tail).width > maxWidth) {
          while (tail.length > 0 && ctx.measureText(`${tail}…`).width > maxWidth) {
            tail = tail.slice(0, -1);
          }
          tail = `${tail}…`;
        }
        lines.push(tail);
        return lines;
      }
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.28;
    const x = Math.cos(angle) * rad;
    const y = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** 绘制精致冬青叶与蔓越莓装饰 */
function drawHollySprig(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flipX = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, 1);

  const drawLeaf = (rot: number, len: number, wid: number) => {
    ctx.save();
    ctx.rotate(rot);
    ctx.fillStyle = '#1D4D38';
    ctx.strokeStyle = '#122E22';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.4, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.4, wid, 0, 0);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(234, 208, 153, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(len - 6, 0);
    ctx.stroke();
    ctx.restore();
  };

  drawLeaf(-0.45, 34, 12);
  drawLeaf(0.42, 30, 11);

  // 三颗正红冬青果
  const berries = [
    { cx: 0, cy: 0, r: 6.2 },
    { cx: -7, cy: 5, r: 5.2 },
    { cx: 6, cy: 6, r: 5.2 },
  ];
  berries.forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
    ctx.fillStyle = '#B22227';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.cx - b.r * 0.28, b.cy - b.r * 0.28, b.r * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 240, 230, 0.65)';
    ctx.fill();
  });

  ctx.restore();
}

/** 契合度红漆圆章 */
function drawMatchSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  matchPercent: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.14);

  // 外圈锯齿感阴影
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(166, 34, 38, 0.14)';
  ctx.fill();

  // 主红漆章
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#C42B30';
  ctx.fill();

  // 内烫金细环
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(234, 208, 153, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#EAD099';
  ctx.font = `500 15px ${SANS_FONT}`;
  ctx.fillText('契合度', 0, -17);

  ctx.fillStyle = '#FFFBF2';
  ctx.font = `italic 700 34px ${EDITORIAL_FONT}`;
  ctx.fillText(`${matchPercent}%`, 0, 12);

  ctx.restore();
}

export interface PosterInput {
  evaluation: QuizEvaluation;
}

/**
 * 合成高传播力圣诞礼盒藏书票竖版分享海报 (1080×1620 PNG)
 * 设计目标：聊天缩略图 0.5 秒抓眼球、文案有梗可截图、底部高对比扫码强引导。
 */
export async function generateResultPoster({
  evaluation,
}: PosterInput): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => window.setTimeout(resolve, 400)),
      ]);
    } catch {
      // 弱网或字体不可达时直接用系统字体立即绘制
    }
  }

  const { dessert, scores, matchPercent } = evaluation;
  const plateIdx = DESSERTS.findIndex((item) => item.id === dessert.id);
  const plateNo = String(plateIdx + 1).padStart(2, '0');
  const partner = DESSERT_MAP[dessert.partnerId];
  const qrSize = 166;
  const qrCanvas = document.createElement('canvas');

  // 并行加载主图、搭子图与二维码，避免串行等待
  const [heroImg, partnerImg] = await Promise.all([
    loadImage(getDessertImage(dessert.id)),
    loadImage(getDessertImage(partner.id)),
    QRCode.toCanvas(qrCanvas, getShareUrl(), {
      width: qrSize,
      margin: 1,
      color: {
        dark: '#122E22',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    }),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = POSTER_W;
  canvas.height = POSTER_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  // 1. 明亮圣诞云杉绿外框
  const bgGrad = ctx.createLinearGradient(0, 0, POSTER_W, POSTER_H);
  bgGrad.addColorStop(0, '#297252');
  bgGrad.addColorStop(0.52, '#1F5940');
  bgGrad.addColorStop(1, '#174632');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, POSTER_W, POSTER_H);

  // 外缘飘雪与香槟金星尘
  for (let i = 0; i < 64; i += 1) {
    const sx = (i * 233 + 19) % POSTER_W;
    const sy = (i * 389 + 41) % POSTER_H;
    if (sx < 40 || sx > POSTER_W - 40 || sy < 40 || sy > POSTER_H - 40) {
      ctx.beginPath();
      ctx.arc(sx, sy, i % 3 === 0 ? 2.8 : 1.5, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(234, 208, 153, 0.62)' : 'rgba(255, 250, 238, 0.5)';
      ctx.fill();
    }
  }

  // 2. 内嵌暖象牙羊皮纸卡面（留出底部深绿扫码召唤带）
  const cardX = 36;
  const cardY = 36;
  const cardW = POSTER_W - 72;
  const cardH = POSTER_H - 72;
  const ctaBandH = 264;
  const paperH = cardH - ctaBandH;

  ctx.fillStyle = '#FCF8EE';
  ctx.fillRect(cardX, cardY, cardW, paperH);

  // 暖金双框装饰
  ctx.strokeStyle = '#C9A45E';
  ctx.lineWidth = 2.2;
  ctx.strokeRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28);

  const innerLeft = 96;
  const innerRight = POSTER_W - 96;
  const contentW = innerRight - innerLeft;
  const centerX = POSTER_W / 2;

  // 3. 顶部高辨识度圣诞横幅签（缩略图一眼看懂主题）
  const ribbonW = 468;
  const ribbonH = 52;
  const ribbonX = centerX - ribbonW / 2;
  const ribbonY = cardY + 34;

  ctx.fillStyle = '#C42B30';
  ctx.fillRect(ribbonX, ribbonY, ribbonW, ribbonH);
  ctx.strokeStyle = '#F7E2AB';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(ribbonX + 5, ribbonY + 5, ribbonW - 10, ribbonH - 10);

  drawHollySprig(ctx, ribbonX - 18, ribbonY + ribbonH / 2, -1);
  drawHollySprig(ctx, ribbonX + ribbonW + 18, ribbonY + ribbonH / 2, 1);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFF9EE';
  ctx.font = `600 22px ${SANS_FONT}`;
  ctx.fillText('2026 圣诞限定 · 测测你的甜品人格', centerX, ribbonY + ribbonH / 2);

  // 副题期号行
  ctx.fillStyle = '#5F5A4E';
  ctx.font = `500 22px ${SANS_FONT}`;
  ctx.fillText(`你的圣诞限定甜品人格  ·  No.${plateNo}`, centerX, 158);

  // 4. 暖金光晕 + 虚线邮戳环 + 甜品水彩主视觉 + 契合度红漆章
  const imgSize = 372;
  const imgX = centerX - imgSize / 2;
  const imgY = 166;
  const imgCY = imgY + imgSize / 2;

  const haloGrad = ctx.createRadialGradient(centerX, imgCY, 26, centerX, imgCY, 194);
  haloGrad.addColorStop(0, 'rgba(234, 208, 153, 0.36)');
  haloGrad.addColorStop(0.65, 'rgba(234, 208, 153, 0.14)');
  haloGrad.addColorStop(1, 'rgba(252, 248, 238, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(centerX, imgCY, 194, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = 'rgba(198, 159, 86, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(centerX, imgCY, 176, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  drawFourPointStar(ctx, centerX - 188, imgCY - 70, 12, '#C9A45E');
  drawFourPointStar(ctx, centerX + 174, imgCY + 92, 10, '#A62226');
  drawFourPointStar(ctx, centerX - 146, imgCY + 108, 9, '#C9A45E');

  if (heroImg) {
    const seamless = createSeamlessCutout(heroImg, imgSize, 32);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(seamless, imgX, imgY, imgSize, imgSize);
    ctx.restore();
  } else {
    ctx.strokeStyle = '#C9A45E';
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 140, imgCY - 140, 280, 280);
    ctx.fillStyle = '#122E22';
    ctx.font = `700 48px ${SERIF_FONT}`;
    ctx.fillText(dessert.name.slice(0, 2), centerX, imgCY);
  }

  // 右上红漆圆章：强视觉焦点 + 社交比较钩子
  drawMatchSeal(ctx, centerX + 190, imgY + 70, matchPercent);

  // 5. 超醒目大标题 + 副题（精简克制，只保留名字与一句氛围短语）
  ctx.textAlign = 'center';
  ctx.fillStyle = '#122E22';
  ctx.font = `700 82px ${SERIF_FONT}`;
  ctx.fillText(dessert.name, centerX, 592);

  ctx.fillStyle = '#A62226';
  ctx.font = `600 28px ${SANS_FONT}`;
  ctx.fillText(dessert.subtitle, centerX, 650);

  // 6. 朋友圈高传播金句区（幽默人设 + 治愈寄语，动态计算垂直间距防碰撞）
  ctx.strokeStyle = '#DFD4BC';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(innerLeft, 688);
  ctx.lineTo(innerRight, 688);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#A62226';
  ctx.font = `600 19px ${SANS_FONT}`;
  ctx.fillText('今日人设', innerLeft, 722);

  ctx.fillStyle = '#1E2A23';
  ctx.font = `500 24px ${SANS_FONT}`;
  const abstractLines = wrapText(ctx, dessert.abstractQuote, contentW, 2);
  const abstractLineH = 34;
  abstractLines.forEach((line, i) => {
    ctx.fillText(line, innerLeft, 758 + i * abstractLineH);
  });

  const healLabelY = 758 + (abstractLines.length - 1) * abstractLineH + 44;
  ctx.fillStyle = '#8D6829';
  ctx.font = `600 19px ${SANS_FONT}`;
  ctx.fillText('冬日寄语', innerLeft, healLabelY);

  ctx.fillStyle = '#122E22';
  ctx.font = `600 25px ${SERIF_FONT}`;
  const healingLines = wrapText(ctx, `“${dessert.healingNote}”`, contentW, 2);
  const healingLineH = 36;
  const healingStartY = healLabelY + 36;
  healingLines.forEach((line, i) => {
    ctx.fillText(line, innerLeft, healingStartY + i * healingLineH);
  });

  // 7. 核心看点：圣诞宜忌 + 幸运色 + 搭子（重点突出，放在四维坐标之前）
  const quoteBottomY = healingStartY + (healingLines.length - 1) * healingLineH + 18;
  const keyDividerY = Math.max(912, quoteBottomY + 20);

  ctx.strokeStyle = '#DFD4BC';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(innerLeft, keyDividerY);
  ctx.lineTo(innerRight, keyDividerY);
  ctx.stroke();

  const yiY = keyDividerY + 44;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8D6829';
  ctx.font = `600 21px ${SANS_FONT}`;
  ctx.fillText('圣诞宜', innerLeft, yiY);
  ctx.fillStyle = '#122E22';
  ctx.font = `700 27px ${SANS_FONT}`;
  const [fittedYi] = wrapText(ctx, dessert.yi, contentW - 96, 1);
  ctx.fillText(fittedYi, innerLeft + 96, yiY);

  const jiY = yiY + 46;
  ctx.fillStyle = '#A62226';
  ctx.font = `600 21px ${SANS_FONT}`;
  ctx.fillText('圣诞忌', innerLeft, jiY);
  ctx.fillStyle = '#A62226';
  ctx.font = `700 27px ${SANS_FONT}`;
  const [fittedJi] = wrapText(ctx, dessert.ji, contentW - 96, 1);
  ctx.fillText(fittedJi, innerLeft + 96, jiY);

  const metaLineY = jiY + 24;
  ctx.strokeStyle = 'rgba(223, 212, 188, 0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(innerLeft, metaLineY);
  ctx.lineTo(innerRight, metaLineY);
  ctx.stroke();

  const pairRowY = metaLineY + 48;
  // 左侧：幸运色 + 色块
  ctx.fillStyle = '#6E6A5E';
  ctx.font = `500 20px ${SANS_FONT}`;
  ctx.fillText('幸运色', innerLeft, pairRowY);

  ctx.fillStyle = dessert.luckyHex;
  ctx.fillRect(innerLeft + 96, pairRowY - 19, 24, 24);
  ctx.strokeStyle = 'rgba(18, 46, 34, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(innerLeft + 96, pairRowY - 19, 24, 24);

  ctx.fillStyle = '#1E2A23';
  ctx.font = `600 24px ${SANS_FONT}`;
  ctx.fillText(dessert.luckyColor, innerLeft + 132, pairRowY);

  // 右侧：搭子 + 金边圆形对应甜品图 + 名称
  const partnerBlockX = centerX + 18;
  ctx.fillStyle = '#6E6A5E';
  ctx.font = `500 20px ${SANS_FONT}`;
  ctx.fillText('搭子', partnerBlockX, pairRowY);

  const badgeR = 30;
  const badgeCx = partnerBlockX + 60 + badgeR;
  const badgeCy = pairRowY - 6;

  ctx.save();
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#D6B16A';
  ctx.stroke();
  ctx.restore();

  if (partnerImg) {
    const partnerCutout = createSeamlessCutout(partnerImg, 112, 26);
    ctx.save();
    ctx.beginPath();
    ctx.arc(badgeCx, badgeCy, badgeR - 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(
      partnerCutout,
      badgeCx - badgeR + 4,
      badgeCy - badgeR + 4,
      (badgeR - 4) * 2,
      (badgeR - 4) * 2,
    );
    ctx.restore();
  }

  const partnerNameX = badgeCx + badgeR + 16;
  ctx.fillStyle = '#122E22';
  ctx.font = `700 26px ${SERIF_FONT}`;
  const [fittedPartner] = wrapText(ctx, partner.name, innerRight - partnerNameX, 1);
  ctx.fillText(fittedPartner, partnerNameX, pairRowY);

  // 8. 辅助参考：四维坐标（更轻巧克制，排在宜忌搭子之后）
  const barsDividerY = pairRowY + 46;
  ctx.strokeStyle = 'rgba(223, 212, 188, 0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(innerLeft, barsDividerY);
  ctx.lineTo(innerRight, barsDividerY);
  ctx.stroke();

  const barsTop = barsDividerY + 30;
  const colGap = 64;
  const colW = (contentW - colGap) / 2;
  const rowH = 58;

  PSYCH_AXES.forEach((axis, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = innerLeft + col * (colW + colGap);
    const y = barsTop + row * rowH;
    const val = scores[axis.key];
    const barColor = idx % 2 === 0 ? 'rgba(18, 46, 34, 0.78)' : 'rgba(166, 34, 38, 0.78)';

    ctx.textAlign = 'left';
    ctx.fillStyle = '#5F5A4E';
    ctx.font = `500 17px ${SANS_FONT}`;
    ctx.fillText(axis.label, x, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = barColor;
    ctx.font = `italic 600 19px ${EDITORIAL_FONT}`;
    ctx.fillText(`${val}%`, x + colW, y);

    const barY = y + 14;
    ctx.fillStyle = '#EAE2D2';
    ctx.fillRect(x, barY, colW, 5);

    const fillW = Math.max(10, (colW * val) / 100);
    ctx.fillStyle = barColor;
    ctx.fillRect(x, barY, fillW, 5);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#868175';
    ctx.font = `400 14px ${SANS_FONT}`;
    ctx.fillText(axis.lowPole, x, barY + 20);

    ctx.textAlign = 'right';
    ctx.fillText(axis.highPole, x + colW, barY + 20);
  });

  // 9. 底部高对比明亮云杉绿传播召唤带（简洁强引导 + 大号清晰二维码）
  const bandY = cardY + paperH;
  const bandGrad = ctx.createLinearGradient(cardX, bandY, cardX + cardW, bandY + ctaBandH);
  bandGrad.addColorStop(0, '#236449');
  bandGrad.addColorStop(1, '#184A35');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(cardX, bandY, cardW, ctaBandH);

  ctx.strokeStyle = '#E6C274';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cardX + 14, bandY);
  ctx.lineTo(cardX + cardW - 14, bandY);
  ctx.stroke();

  const qrX = innerRight - qrSize;
  const qrY = bandY + 34;

  const textX = innerLeft;
  const ctaTextMaxW = qrX - 44 - textX;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F7E2AB';
  ctx.font = `700 36px ${SERIF_FONT}`;
  const [ctaTitle] = wrapText(ctx, '你骨子里是哪种圣诞甜品？', ctaTextMaxW, 1);
  ctx.fillText(ctaTitle, textX, bandY + 86);

  ctx.fillStyle = '#FAF4E6';
  ctx.font = `500 22px ${SANS_FONT}`;
  ctx.fillText('四道冬夜小题 · 拆开你的圣诞隐藏款', textX, bandY + 140);

  ctx.fillStyle = 'rgba(255, 252, 245, 0.76)';
  ctx.font = `400 17px ${SANS_FONT}`;
  ctx.fillText('冬夜甜点屋  ·  Merry Christmas 2026', textX, bandY + 206);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qrX - 11, qrY - 11, qrSize + 22, qrSize + 22);
  ctx.strokeStyle = '#D6B16A';
  ctx.lineWidth = 2;
  ctx.strokeRect(qrX - 11, qrY - 11, qrSize + 22, qrSize + 22);

  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#EAD099';
  ctx.font = `600 17px ${SANS_FONT}`;
  ctx.fillText('长按扫码 · 测测你的款', qrX + qrSize / 2, qrY + qrSize + 34);

  return canvas.toDataURL('image/png');
}
