import { useEffect, useState } from 'react';
import { DESSERTS, type DessertId } from '../data/desserts';
import {
  SHARED_STICKER_BORDER,
  SHARED_STICKER_SIZE,
  generateStickerDataUrl,
} from '../utils/stickerCutout';
import { getDessertImage } from '../utils/dessertImages';

interface TreeProps {
  className?: string;
  variant?: 'tall' | 'medium' | 'small';
  withStar?: boolean;
}

/** 精致北欧水彩感积雪圣诞树 SVG（轻盈暖金灯珠 + 莓红挂饰） */
function PineTree({ className = '', variant = 'tall', withStar = true }: TreeProps) {
  const leafTop = variant === 'small' ? '#388e68' : '#318560';
  const leafMid = variant === 'small' ? '#2c7857' : '#266e4e';
  const leafBot = variant === 'small' ? '#216044' : '#1d573d';

  return (
    <svg
      viewBox="0 0 180 280"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <rect x="80" y="232" width="20" height="44" rx="2" fill="#6F4A33" />
      <rect x="80" y="232" width="8" height="44" rx="2" fill="#81583E" opacity="0.55" />

      <path d="M90 112 L168 236 Q90 250 12 236 Z" fill={leafBot} />
      <path d="M90 112 L140 198 Q128 206 116 196 Q102 208 90 196 Q76 208 62 197 Q50 205 39 197 Z" fill="#FBF8F1" opacity="0.22" />

      <path d="M90 64 L152 178 Q90 191 28 178 Z" fill={leafMid} />
      <path d="M90 64 L120 116 Q108 124 96 114 Q84 123 72 114 Q64 119 59 115 Z" fill="#FFFFFF" opacity="0.2" />

      <path d="M90 26 L132 112 Q90 122 48 112 Z" fill={leafTop} />
      <path
        d="M90 26 L108 62 Q99 67 92 60 Q85 68 78 61 Q74 64 71 62 Z"
        fill="#FFFDF8"
        opacity="0.88"
      />
      <path
        d="M50 110 Q70 118 90 115 Q110 118 130 110 Q126 118 116 121 Q102 126 90 122 Q76 126 62 121 Q54 118 50 110 Z"
        fill="#FFFDF8"
        opacity="0.44"
      />
      <path
        d="M31 176 Q58 186 90 182 Q122 186 149 176 Q142 184 126 188 Q106 193 90 189 Q72 193 52 188 Q38 184 31 176 Z"
        fill="#FFFDF8"
        opacity="0.34"
      />

      <path
        d="M66 96 Q92 108 114 96 M48 150 Q92 169 132 148 M32 208 Q92 230 148 206"
        stroke="#F7E2AB"
        strokeWidth="1.2"
        opacity="0.45"
        strokeLinecap="round"
      />

      <circle cx="72" cy="99" r="3.6" fill="#F7E2AB" />
      <circle cx="105" cy="98" r="3.2" fill="#D43A3F" />
      <circle cx="62" cy="153" r="4.2" fill="#D43A3F" />
      <circle cx="92" cy="159" r="3.6" fill="#F7E2AB" />
      <circle cx="122" cy="151" r="3.8" fill="#FFF8E2" />
      <circle cx="52" cy="212" r="4.6" fill="#F7E2AB" />
      <circle cx="84" cy="219" r="4.2" fill="#D43A3F" />
      <circle cx="114" cy="217" r="4.6" fill="#FFF8E2" />
      <circle cx="137" cy="208" r="3.8" fill="#D43A3F" />

      {withStar && (
        <path
          d="M90 6 L93.8 18.2 L106 22 L93.8 25.8 L90 38 L86.2 25.8 L74 22 L86.2 18.2 Z"
          fill="#F7E2AB"
        />
      )}
    </svg>
  );
}

/** 顶部从刊头金线自然垂落的圣诞挂饰 */
function HangingOrnament({
  className = '',
  lineH = 72,
  color = 'gold',
}: {
  className?: string;
  lineH?: number;
  color?: 'gold' | 'crimson';
}) {
  const fill = color === 'crimson' ? '#C82D32' : '#E8C574';
  const hi = color === 'crimson' ? '#F6A097' : '#FFF4CE';
  return (
    <svg
      width="32"
      height={lineH + 34}
      viewBox={`0 0 32 ${lineH + 34}`}
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <line x1="16" y1="0" x2="16" y2={lineH} stroke="#E8C574" strokeWidth="1" opacity="0.58" />
      <rect x="13" y={lineH - 2} width="6" height="5" rx="1" fill="#E8C574" />
      <circle cx="16" cy={lineH + 14} r="12" fill={fill} />
      <circle cx="12" cy={lineH + 10} r="3.2" fill={hi} opacity="0.7" />
    </svg>
  );
}

/** 散落在雪地缝隙里的冬青叶小红果小点缀 */
function SnowHollyAccent({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 48 32"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M24 16 Q12 4 4 12 Q10 24 24 16 Z" fill="#2A7454" opacity="0.88" />
      <path d="M24 16 Q36 4 44 12 Q38 24 24 16 Z" fill="#216145" opacity="0.88" />
      <circle cx="24" cy="16" r="4" fill="#C42B30" />
      <circle cx="20" cy="20" r="3.2" fill="#D93D42" />
      <circle cx="28" cy="20" r="3.2" fill="#B22227" />
    </svg>
  );
}

interface StickerSlot {
  id: string;
  dessertId: DessertId;
  left?: string;
  right?: string;
  bottom: string;
  sizeClass: string;
  rotate: number;
  z: number;
  visibility?: 'all' | 'desktop' | 'mobile';
}

/**
 * 丰盛饱满、大尺寸错落铺满雪地的白边甜品贴纸堆（无文字、无点击，纯沉浸圣诞氛围）
 */
const STICKER_SLOTS: StickerSlot[] = [
  // ---- 桌面端宽屏超大尺寸丰盛铺陈 ----
  { id: 'd1', dessertId: 'gingerbread', left: '-3%', bottom: '18px', sizeClass: 'w-56 lg:w-64 xl:w-76', rotate: -13, z: 22, visibility: 'desktop' },
  { id: 'd2', dessertId: 'snow-madeleine', left: '8%', bottom: '-34px', sizeClass: 'w-48 lg:w-56 xl:w-64', rotate: 11, z: 26, visibility: 'desktop' },
  { id: 'd3', dessertId: 'berry-buche', left: '16%', bottom: '46px', sizeClass: 'w-52 lg:w-60 xl:w-68', rotate: -7, z: 18, visibility: 'desktop' },
  { id: 'd4', dessertId: 'sea-salt-cookie', left: '26%', bottom: '-26px', sizeClass: 'w-48 lg:w-54 xl:w-60', rotate: 15, z: 25, visibility: 'desktop' },
  { id: 'd5', dessertId: 'cream-puff', left: '34%', bottom: '28px', sizeClass: 'w-54 lg:w-62 xl:w-70', rotate: -9, z: 20, visibility: 'desktop' },
  { id: 'd6', dessertId: 'mulled-pudding', left: '44%', bottom: '-32px', sizeClass: 'w-48 lg:w-56 xl:w-64', rotate: 8, z: 27, visibility: 'desktop' },
  { id: 'd7', dessertId: 'gingerbread', left: '53%', bottom: '42px', sizeClass: 'w-48 lg:w-56 xl:w-64', rotate: 12, z: 19, visibility: 'desktop' },
  { id: 'd8', dessertId: 'berry-buche', right: '26%', bottom: '-24px', sizeClass: 'w-52 lg:w-60 xl:w-68', rotate: 6, z: 26, visibility: 'desktop' },
  { id: 'd9', dessertId: 'snow-madeleine', right: '18%', bottom: '50px', sizeClass: 'w-46 lg:w-52 xl:w-60', rotate: -16, z: 18, visibility: 'desktop' },
  { id: 'd10', dessertId: 'sea-salt-cookie', right: '10%', bottom: '-34px', sizeClass: 'w-48 lg:w-54 xl:w-60', rotate: -12, z: 27, visibility: 'desktop' },
  { id: 'd11', dessertId: 'mulled-pudding', right: '4%', bottom: '36px', sizeClass: 'w-50 lg:w-58 xl:w-66', rotate: -10, z: 20, visibility: 'desktop' },
  { id: 'd12', dessertId: 'cream-puff', right: '-3%', bottom: '-18px', sizeClass: 'w-56 lg:w-64 xl:w-76', rotate: -8, z: 25, visibility: 'desktop' },

  // ---- 手机端大尺寸饱满错落铺陈 ----
  { id: 'm1', dessertId: 'gingerbread', left: '-28px', bottom: '28px', sizeClass: 'w-44', rotate: -12, z: 23, visibility: 'mobile' },
  { id: 'm2', dessertId: 'snow-madeleine', left: '12%', bottom: '-26px', sizeClass: 'w-38', rotate: 13, z: 25, visibility: 'mobile' },
  { id: 'm3', dessertId: 'berry-buche', left: '29%', bottom: '44px', sizeClass: 'w-42', rotate: -6, z: 20, visibility: 'mobile' },
  { id: 'm4', dessertId: 'mulled-pudding', right: '17%', bottom: '-24px', sizeClass: 'w-40', rotate: 9, z: 26, visibility: 'mobile' },
  { id: 'm5', dessertId: 'cream-puff', right: '-28px', bottom: '20px', sizeClass: 'w-44', rotate: -10, z: 24, visibility: 'mobile' },
];

export function ChristmasWelcomeScene() {
  const [stickers, setStickers] = useState<Partial<Record<DessertId, string>>>({});
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      const entries = await Promise.all(
        DESSERTS.map(async (item) => {
          const url = await generateStickerDataUrl(
            getDessertImage(item.id),
            SHARED_STICKER_SIZE,
            SHARED_STICKER_BORDER,
          );
          return [item.id, url] as const;
        }),
      );
      if (!active) return;
      setStickers(Object.fromEntries(entries) as Record<DessertId, string>);
    };
    void loadAll();
    return () => {
      active = false;
    };
  }, []);

  const visibleSlots = STICKER_SLOTS.filter((slot) =>
    isDesktop ? slot.visibility !== 'mobile' : slot.visibility !== 'desktop',
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* 顶部从刊头金线自然垂落的圣诞挂饰 */}
      <HangingOrnament className="absolute left-[6%] top-14 hidden sm:block lg:left-[8%] lg:top-16" lineH={52} color="gold" />
      <HangingOrnament className="absolute left-[11%] top-14 hidden lg:block lg:top-16" lineH={86} color="crimson" />
      <HangingOrnament className="absolute right-[7%] top-14 hidden sm:block lg:right-[9%] lg:top-16" lineH={58} color="crimson" />
      <HangingOrnament className="absolute right-[12%] top-14 hidden lg:block lg:top-16" lineH={98} color="gold" />

      {/* 远处明亮柔和的松林剪影 */}
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-24 h-40 w-full sm:bottom-32 sm:h-52 lg:h-64"
      >
        <path
          d="M0 190 Q180 120 380 156 T760 132 T1140 158 T1440 124 L1440 260 L0 260 Z"
          fill="#2B7656"
          opacity="0.46"
        />
        <path
          d="M0 210 Q240 156 520 182 T1040 162 T1440 194 L1440 260 L0 260 Z"
          fill="#236449"
          opacity="0.62"
        />
      </svg>

      {/* 两侧积雪圣诞树（位于大雪地后方） */}
      <PineTree className="absolute -left-10 bottom-24 w-40 sm:-left-6 sm:bottom-32 sm:w-56 lg:left-[1%] lg:bottom-36 lg:w-76" variant="tall" />
      <PineTree className="absolute left-[13%] bottom-28 hidden w-36 opacity-92 lg:block lg:bottom-36 lg:w-48" variant="medium" withStar={false} />

      <PineTree className="absolute -right-10 bottom-24 w-38 sm:-right-6 sm:bottom-32 sm:w-52 lg:right-[1%] lg:bottom-36 lg:w-72" variant="tall" />
      <PineTree className="absolute right-[14%] bottom-28 hidden w-32 opacity-92 lg:block lg:bottom-36 lg:w-44" variant="small" withStar={false} />

      {/* 底部两层丰厚明亮的起伏雪地 */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-36 w-full sm:h-48 lg:h-56"
      >
        <path
          d="M0 80 Q240 22 520 62 T1060 44 T1440 72 L1440 220 L0 220 Z"
          fill="#E4EFE8"
        />
        <path
          d="M0 108 Q280 56 640 94 T1200 72 T1440 102 L1440 220 L0 220 Z"
          fill="#FBF8F1"
        />
        <path
          d="M0 108 Q280 56 640 94 T1200 72 T1440 102"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          opacity="0.95"
        />
      </svg>

      {/* 雪地间点缀的小冬青叶小红果与金色微星 */}
      <SnowHollyAccent className="absolute bottom-24 left-[23%] hidden w-10 opacity-90 sm:block" />
      <SnowHollyAccent className="absolute bottom-14 left-[49%] hidden w-9 opacity-85 lg:block" flip />
      <SnowHollyAccent className="absolute bottom-28 right-[24%] hidden w-10 opacity-90 sm:block" flip />

      <span className="absolute bottom-28 left-[11%] hidden h-2 w-2 rotate-45 bg-gold/80 sm:block" />
      <span className="absolute bottom-20 left-[38%] hidden h-1.5 w-1.5 rotate-45 bg-gold-bright sm:block" />
      <span className="absolute bottom-32 left-[63%] hidden h-2 w-2 rotate-45 bg-crimson/70 lg:block" />
      <span className="absolute bottom-20 right-[18%] hidden h-1.5 w-1.5 rotate-45 bg-gold/85 sm:block" />

      {/* 大尺寸饱满错落的白边甜品贴纸铺满雪地（仅挂载当前屏幕所需贴纸） */}
      <div className="absolute inset-x-0 bottom-0 h-64 sm:h-80 lg:h-[340px]">
        {visibleSlots.map((slot) => {
          const url = stickers[slot.dessertId];
          if (!url) return null;
          return (
            <img
              key={slot.id}
              src={url}
              alt=""
              decoding="async"
              style={{
                left: slot.left,
                right: slot.right,
                bottom: slot.bottom,
                transform: `rotate(${slot.rotate}deg)`,
                zIndex: slot.z,
              }}
              className={`absolute ${slot.sizeClass} h-auto select-none object-contain drop-shadow-[0_12px_16px_rgba(18,52,36,0.26)]`}
            />
          );
        })}
      </div>
    </div>
  );
}
