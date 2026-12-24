import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Share2,
} from 'lucide-react';
import {
  DESSERT_MAP,
  DESSERTS,
  PSYCH_AXES,
  QUIZ_QUESTIONS,
  evaluateQuiz,
  type DessertId,
  type QuizEvaluation,
} from './data/desserts';
import { SnowCanvas } from './components/SnowCanvas';
import { ChristmasWelcomeScene } from './components/ChristmasWelcomeScene';
import { SharePosterModal } from './components/SharePosterModal';
import { generateResultPoster } from './utils/posterGenerator';
import {
  SHARED_STICKER_BORDER,
  SHARED_STICKER_SIZE,
  generateCutoutDataUrl,
  generateStickerDataUrl,
} from './utils/stickerCutout';
import { getDessertImage } from './utils/dessertImages';
import { getShareUrl } from './utils/shareUrl';

type Stage = 'welcome' | 'quiz' | 'baking' | 'result';

interface SavedSession {
  answers: Record<string, string>;
  updatedAt: number;
}

const STORAGE_KEY = 'winter_dessert_quiz_v1';

function loadSavedSession(): SavedSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSession;
    if (!parsed || typeof parsed !== 'object' || !parsed.answers) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveSession(answers: Record<string, string>) {
  try {
    const payload: SavedSession = { answers, updatedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // 无痕模式下忽略本地写入错误
  }
}

/** 极简四角星装饰（呼应圣诞星与烫金贺卡） */
function StarMark({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z" />
    </svg>
  );
}

export default function App() {
  const [stage, setStage] = useState<Stage>('welcome');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [posterLoading, setPosterLoading] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [miniStickers, setMiniStickers] = useState<Partial<Record<DessertId, string>>>({});
  const [heroCutout, setHeroCutout] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [hasPreviousResult, setHasPreviousResult] = useState(false);

  const advanceTimerRef = useRef<number | null>(null);
  const bakingTimerRef = useRef<number | null>(null);
  const posterSeqRef = useRef(0);

  useEffect(() => {
    const saved = loadSavedSession();
    if (saved) {
      const complete = QUIZ_QUESTIONS.every((q) => Boolean(saved.answers[q.id]));
      if (complete) {
        setAnswers(saved.answers);
        setHasPreviousResult(true);
      }
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setStage('quiz');
    }
  }, []);

  useEffect(() => {
    let active = true;
    const loadMiniIcons = async () => {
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
      setMiniStickers(Object.fromEntries(entries) as Record<DessertId, string>);
    };
    void loadMiniIcons();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      if (bakingTimerRef.current) window.clearTimeout(bakingTimerRef.current);
    };
  }, []);

  const evaluation: QuizEvaluation | null = useMemo(() => {
    const allAnswered = QUIZ_QUESTIONS.every((q) => Boolean(answers[q.id]));
    if (!allAnswered) return null;
    return evaluateQuiz(answers);
  }, [answers]);

  useEffect(() => {
    if (!evaluation) {
      setHeroCutout(null);
      return;
    }
    let active = true;
    void generateCutoutDataUrl(getDessertImage(evaluation.dessert.id), 320).then((url) => {
      if (active) setHeroCutout(url);
    });
    return () => {
      active = false;
    };
  }, [evaluation]);

  const resultPlateNo = useMemo(() => {
    if (!evaluation) return '01';
    const idx = DESSERTS.findIndex((item) => item.id === evaluation.dessert.id);
    return String(idx + 1).padStart(2, '0');
  }, [evaluation]);

  const regeneratePoster = useCallback(async (evalData: QuizEvaluation) => {
    const seq = ++posterSeqRef.current;
    setPosterLoading(true);
    setPosterError(false);
    try {
      const dataUrl = await generateResultPoster({ evaluation: evalData });
      if (posterSeqRef.current === seq) {
        setPosterUrl(dataUrl);
        setPosterLoading(false);
      }
    } catch {
      if (posterSeqRef.current === seq) {
        setPosterError(true);
        setPosterLoading(false);
      }
    }
  }, []);

  const handleOpenShare = () => {
    if (!evaluation) return;
    setShareOpen(true);
    if (!posterUrl && !posterLoading) {
      void regeneratePoster(evaluation);
    }
  };

  const handleImageError = useCallback((id: string) => {
    setBrokenImages((prev) => ({ ...prev, [id]: true }));
  }, []);

  const handleStart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setPendingOptionId(null);
    setPosterUrl(null);
    setShareOpen(false);
    setStage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewSavedResult = () => {
    if (!evaluation) return;
    setStage('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePickOption = (questionId: string, optionId: string) => {
    if (pendingOptionId) return;
    setPendingOptionId(optionId);

    const nextAnswers = { ...answers, [questionId]: optionId };
    setAnswers(nextAnswers);
    saveSession(nextAnswers);

    advanceTimerRef.current = window.setTimeout(() => {
      setPendingOptionId(null);
      if (currentIndex < QUIZ_QUESTIONS.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        setHasPreviousResult(true);
        setStage('baking');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        bakingTimerRef.current = window.setTimeout(() => {
          setStage('result');
        }, 900);
      }
    }, 180);
  };

  const handlePrevQuestion = () => {
    if (pendingOptionId) return;
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    } else {
      setStage('welcome');
    }
  };

  const handleRetake = () => {
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    if (bakingTimerRef.current) window.clearTimeout(bakingTimerRef.current);
    setPendingOptionId(null);
    setAnswers({});
    setCurrentIndex(0);
    setPosterUrl(null);
    setShareOpen(false);
    setStage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPoster = () => {
    if (!posterUrl || !evaluation) return;
    const link = document.createElement('a');
    link.href = posterUrl;
    link.download = `圣诞甜品-${evaluation.dessert.name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async () => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
    window.setTimeout(() => setCopied(false), 2000);
  };

  const activeQuestion = QUIZ_QUESTIONS[currentIndex];

  return (
    <div
      className="christmas-night-bg isolate relative flex min-h-dvh flex-col text-ivory"
      data-stage={stage}
    >
      {stage === 'welcome' && <ChristmasWelcomeScene />}
      <SnowCanvas />

      {/* 圣诞云杉烫金刊头 */}
      <header
        className={`sticky top-0 z-30 border-b ${
          stage === 'welcome'
            ? 'border-gold/20 bg-evergreen/45'
            : 'border-evergreen-line bg-evergreen/92'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8 lg:h-16">
          <button
            type="button"
            onClick={() => setStage('welcome')}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 font-serif text-lg font-bold tracking-[0.06em] text-ivory transition-colors hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <StarMark className="h-3 w-3 text-gold-bright" />
            <span>冬夜甜点屋</span>
          </button>

          <div className="flex items-center gap-6 shrink-0">
            {(stage === 'quiz' || stage === 'baking') && (
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap shrink-0 text-sm text-ivory/90 transition-colors hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-gold"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>重测</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 主舞台（每一屏均围绕单视口精简排版，避免上下滑动） */}
      <main
        className={`mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 ${
          stage === 'welcome'
            ? 'flex flex-col items-center justify-center pb-56 pt-4 sm:pb-72 sm:pt-6 lg:pb-80'
            : 'flex flex-col items-center justify-center py-4 sm:py-6'
        }`}
      >
        {/* ================= 阶段一：雪夜圣诞树直达答题封面（隐藏甜品答案） ================= */}
        {stage === 'welcome' && (
          <section className="animate-editorial-in flex w-full max-w-xl flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 font-editorial text-xs italic tracking-[0.2em] text-gold-bright sm:text-sm">
              <StarMark className="h-3 w-3 text-gold-bright" />
              <span>Merry Christmas 2026</span>
              <StarMark className="h-3 w-3 text-gold-bright" />
            </div>

            <h1 className="mt-4 font-serif text-[clamp(2.5rem,6vw,4.35rem)] font-bold leading-[1.18] tracking-[0.04em] text-ivory drop-shadow-[0_4px_18px_rgba(12,38,26,0.35)] sm:mt-5">
              测测你是
              <br />
              哪种圣诞甜品
            </h1>

            <div className="mt-5 flex items-center gap-3 sm:mt-6" aria-hidden="true">
              <span className="h-[1px] w-10 bg-gold/65" />
              <span className="h-1.5 w-1.5 rotate-45 bg-gold-bright" />
              <span className="h-[1px] w-10 bg-gold/65" />
            </div>

            <p className="mt-4 max-w-sm text-[15px] leading-[1.85] text-ivory/90 sm:mt-5 sm:text-base">
              四道冬夜小题，拆开属于你的圣诞隐藏款。
            </p>

            <div className="mt-7 flex w-full flex-col items-center gap-4 sm:mt-8 sm:w-auto">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex h-13 w-full max-w-[260px] items-center justify-center gap-2.5 whitespace-nowrap border border-gold-bright/70 bg-crimson px-12 text-base font-medium tracking-[0.14em] text-ivory shadow-[0_14px_30px_-10px_rgba(16,42,30,0.6)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-crimson-hover active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-bright sm:w-auto"
              >
                <span>开始测试</span>
                <ArrowRight className="h-4 w-4 text-gold-bright" aria-hidden="true" />
              </button>

              {hasPreviousResult && evaluation && (
                <button
                  type="button"
                  onClick={handleViewSavedResult}
                  className="inline-flex items-baseline gap-1.5 text-xs text-ivory/85 transition-colors hover:text-gold-bright focus-visible:outline-2 focus-visible:outline-gold"
                >
                  <span>查看上次结果</span>
                </button>
              )}
            </div>
          </section>
        )}

        {/* ================= 阶段二：暖象牙羊皮纸贺卡答题页（甜品图标选项，单屏显示） ================= */}
        {stage === 'quiz' && activeQuestion && (
          <section className="animate-editorial-in w-full max-w-2xl">
            <article className="holiday-plate-surface relative p-5 text-ink sm:p-8 lg:p-10">
              {/* 卡片内细烫金装饰框 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 border border-gold/45 sm:inset-3"
              />

              <div className="relative">
                {/* 顶部进度行 */}
                <div className="flex items-center justify-between gap-4 border-b border-rule pb-3.5 sm:pb-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-editorial text-3xl font-semibold italic leading-none tabular-nums text-crimson sm:text-4xl">
                      {activeQuestion.indexLabel}
                    </span>
                    <span className="font-editorial text-xs italic tabular-nums text-ink-muted sm:text-sm">
                      / 0{QUIZ_QUESTIONS.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2" aria-hidden="true">
                    {QUIZ_QUESTIONS.map((q, idx) => {
                      const isCurrent = idx === currentIndex;
                      const isDone = idx < currentIndex;
                      return (
                        <span
                          key={q.id}
                          className={`block h-[3px] transition-all duration-200 ${
                            isCurrent
                              ? 'w-8 bg-crimson sm:w-11'
                              : isDone
                                ? 'w-4 bg-gold sm:w-6'
                                : 'w-4 bg-rule sm:w-6'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* 题目与甜品贴纸图标选项（无 A/B/C/D，图标纯随机轮换无剧透） */}
                <div key={activeQuestion.id} className="animate-editorial-in mt-5 sm:mt-6">
                  <h1 className="text-balance font-serif text-lg font-bold leading-[1.48] text-evergreen-deep sm:text-2xl">
                    {activeQuestion.prompt}
                  </h1>

                  <div className="mt-5 space-y-2.5 sm:mt-6 sm:space-y-3">
                    {activeQuestion.options.map((opt, idx) => {
                      const isSelected =
                        pendingOptionId === opt.id || answers[activeQuestion.id] === opt.id;
                      const iconDessert = DESSERTS[(currentIndex * 2 + idx) % DESSERTS.length];
                      const iconSrc =
                        miniStickers[iconDessert.id] ?? getDessertImage(iconDessert.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handlePickOption(activeQuestion.id, opt.id)}
                          className={`group flex min-h-[60px] w-full items-center gap-3.5 border px-3.5 py-2.5 text-left transition-all duration-150 sm:min-h-[68px] sm:gap-4 sm:px-5 sm:py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                            isSelected
                              ? 'border-crimson bg-crimson text-ivory shadow-[0_8px_20px_-8px_rgba(196,43,48,0.55)]'
                              : 'border-[#DFD2B8] bg-white text-ink hover:border-crimson/55 hover:bg-[#FFF9F2] hover:shadow-[0_6px_16px_-10px_rgba(31,89,64,0.2)]'
                          }`}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center sm:h-11 sm:w-11">
                            <img
                              src={iconSrc}
                              alt=""
                              aria-hidden="true"
                              className="h-full w-full object-contain drop-shadow-[0_2px_4px_rgba(18,52,36,0.18)] transition-transform duration-150 group-hover:scale-105"
                            />
                          </span>
                          <span className="min-w-0 flex-1 text-[14.5px] font-medium leading-[1.52] sm:text-[16px]">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 底部返回操作 */}
                <div className="mt-4 flex items-center justify-between pt-1 sm:mt-5">
                  <button
                    type="button"
                    onClick={handlePrevQuestion}
                    className="inline-flex min-h-[40px] items-center gap-2 text-sm text-ink-soft transition-colors hover:text-crimson focus-visible:outline-2 focus-visible:outline-crimson"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{currentIndex === 0 ? '返回' : '上一题'}</span>
                  </button>
                  <StarMark className="h-3.5 w-3.5 text-gold/75" />
                </div>
              </div>
            </article>
          </section>
        )}

        {/* ================= 阶段三：蔓越莓红火漆过渡 ================= */}
        {stage === 'baking' && (
          <section className="animate-editorial-in flex min-h-[54vh] flex-col items-center justify-center py-12 text-center">
            <div className="animate-stamp-in flex h-24 w-24 flex-col items-center justify-center border border-gold bg-crimson p-1 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.55)]">
              <div className="flex h-full w-full flex-col items-center justify-center border border-gold/65">
                <span className="font-editorial text-[11px] italic text-gold-bright">2026</span>
                <span className="mt-0.5 font-serif text-base font-bold tracking-[0.18em] text-ivory">
                  冬夜
                </span>
              </div>
            </div>
            <h2 className="mt-8 font-serif text-xl font-bold tracking-[0.08em] text-gold-bright sm:text-2xl">
              档案装订中
            </h2>
          </section>
        )}

        {/* ================= 阶段四：单屏羊皮纸结果卡（点击「分享」才生成海报弹窗） ================= */}
        {stage === 'result' && evaluation && (
          <section className="animate-editorial-in w-full max-w-[680px]">
            <article className="holiday-plate-surface relative p-5 text-ink sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 border border-gold/45 sm:inset-3"
              />

              <div className="relative">
                {/* 顶部期号与契合度 */}
                <div className="flex items-baseline justify-between gap-2 border-b border-ink/15 pb-2 text-xs">
                  <div className="flex items-center gap-2 text-ink-muted">
                    <span className="font-editorial text-sm italic text-gold-deep">
                      Plate {resultPlateNo}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>2026 圣诞限定</span>
                  </div>
                  <span className="font-semibold tabular-nums text-crimson">
                    契合度 {evaluation.matchPercent}%
                  </span>
                </div>

                {/* 主视觉与精简标题（只保留甜品名与一句副题，干净有呼吸感） */}
                <div className="mt-4 flex items-center gap-4 border-b border-rule pb-4 sm:mt-5 sm:gap-6 sm:pb-5">
                  <div className="flex h-28 w-28 shrink-0 items-center justify-center sm:h-36 sm:w-36">
                    {brokenImages[evaluation.dessert.id] ? (
                      <span className="font-serif text-2xl font-bold text-evergreen">
                        {evaluation.dessert.name.slice(0, 2)}
                      </span>
                    ) : (
                      <img
                        src={heroCutout ?? getDessertImage(evaluation.dessert.id)}
                        alt={evaluation.dessert.name}
                        referrerPolicy="no-referrer"
                        onError={() => handleImageError(evaluation.dessert.id)}
                        className="h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(18,52,36,0.14)]"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h1 className="font-serif text-3xl font-bold leading-[1.18] text-evergreen-deep sm:text-4xl">
                      {evaluation.dessert.name}
                    </h1>
                    <p className="mt-2 text-xs font-medium tracking-[0.04em] text-crimson sm:text-sm">
                      {evaluation.dessert.subtitle}
                    </p>
                  </div>
                </div>

                {/* 精炼双轨金句 */}
                <div className="space-y-3 border-b border-rule py-3.5 sm:space-y-3.5 sm:py-4">
                  <div>
                    <h2 className="text-[11px] font-medium tracking-[0.08em] text-gold-deep">
                      今日人设
                    </h2>
                    <p className="mt-1 text-[13.5px] leading-[1.68] text-ink sm:text-[15px]">
                      {evaluation.dessert.abstractQuote}
                    </p>
                  </div>

                  <blockquote className="border-t border-rule/80 pt-2.5 sm:pt-3">
                    <p className="text-[11px] font-medium tracking-[0.08em] text-crimson">
                      冬日寄语
                    </p>
                    <p className="mt-1 font-serif text-[15px] font-semibold leading-[1.6] text-evergreen-deep sm:text-[17px]">
                      “{evaluation.dessert.healingNote}”
                    </p>
                  </blockquote>
                </div>

                {/* 核心看点：圣诞宜忌 + 幸运色 + 搭子（优先呈现、视觉权重最高） */}
                <div className="border-b border-rule py-3.5 sm:py-4">
                  <dl className="space-y-2 sm:space-y-2.5">
                    <div className="flex items-baseline gap-3">
                      <dt className="w-11 shrink-0 text-[11px] font-medium tracking-[0.06em] text-gold-deep sm:w-12 sm:text-xs">
                        圣诞宜
                      </dt>
                      <dd className="min-w-0 flex-1 text-[14px] font-bold leading-snug text-evergreen-deep sm:text-[16px]">
                        {evaluation.dessert.yi}
                      </dd>
                    </div>
                    <div className="flex items-baseline gap-3">
                      <dt className="w-11 shrink-0 text-[11px] font-medium tracking-[0.06em] text-crimson sm:w-12 sm:text-xs">
                        圣诞忌
                      </dt>
                      <dd className="min-w-0 flex-1 text-[14px] font-bold leading-snug text-crimson sm:text-[16px]">
                        {evaluation.dessert.ji}
                      </dd>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-rule/75 pt-2.5 sm:pt-3">
                      <div className="flex items-center gap-3">
                        <dt className="w-11 shrink-0 text-[11px] font-medium text-ink-muted sm:w-12 sm:text-xs">
                          幸运色
                        </dt>
                        <dd className="flex items-center gap-2 text-[13.5px] font-semibold text-ink sm:text-[15px]">
                          <span
                            className="inline-block h-3.5 w-3.5 shrink-0 border border-ink/20"
                            style={{ backgroundColor: evaluation.dessert.luckyHex }}
                            aria-hidden="true"
                          />
                          <span>{evaluation.dessert.luckyColor}</span>
                        </dd>
                      </div>

                      {(() => {
                        const partner = DESSERT_MAP[evaluation.dessert.partnerId];
                        const partnerSrc =
                          miniStickers[partner.id] ?? getDessertImage(partner.id);
                        return (
                          <div className="flex items-center gap-2.5">
                            <dt className="shrink-0 text-[11px] font-medium text-ink-muted sm:text-xs">
                              搭子
                            </dt>
                            <dd className="flex items-center gap-2">
                              {brokenImages[`partner-${partner.id}`] ? (
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-white font-serif text-sm font-bold text-evergreen">
                                  {partner.name.slice(0, 1)}
                                </span>
                              ) : (
                                <img
                                  src={partnerSrc}
                                  alt={partner.name}
                                  referrerPolicy="no-referrer"
                                  onError={() => handleImageError(`partner-${partner.id}`)}
                                  className="h-11 w-11 shrink-0 object-contain drop-shadow-[0_3px_6px_rgba(18,52,36,0.2)] sm:h-13 sm:w-13"
                                />
                              )}
                              <span className="font-serif text-[15px] font-bold text-evergreen-deep sm:text-[17px]">
                                {partner.name}
                              </span>
                            </dd>
                          </div>
                        );
                      })()}
                    </div>
                  </dl>
                </div>

                {/* 辅助参考：四维坐标（视觉克制、后置收纳） */}
                <div className="border-b border-rule/80 py-2.5 sm:py-3">
                  <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:gap-x-8 sm:gap-y-2.5">
                    {PSYCH_AXES.map((axis, idx) => {
                      const value = evaluation.scores[axis.key];
                      return (
                        <div key={axis.key}>
                          <div className="flex items-baseline justify-between gap-1">
                            <span className="truncate text-[10.5px] text-ink-soft sm:text-[11px]">
                              {axis.label}
                            </span>
                            <span
                              className={`font-editorial text-xs italic tabular-nums sm:text-[13px] ${
                                idx % 2 === 0 ? 'text-evergreen/85' : 'text-crimson/85'
                              }`}
                            >
                              {value}%
                            </span>
                          </div>
                          <div className="mt-1 h-[3px] w-full bg-rule/80">
                            <div
                              className={`h-full origin-left transition-transform duration-500 ease-out ${
                                idx % 2 === 0 ? 'bg-evergreen/75' : 'bg-crimson/75'
                              }`}
                              style={{ transform: `scaleX(${Math.max(0.06, value / 100)})` }}
                            />
                          </div>
                          <div className="mt-0.5 flex justify-between text-[9.5px] text-ink-muted/90 sm:text-[10px]">
                            <span>{axis.lowPole}</span>
                            <span>{axis.highPole}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 底部单行操作栏：仅保留「分享」与「重测」 */}
                <div className="mt-4 flex items-center gap-2.5 sm:mt-5">
                  <button
                    type="button"
                    onClick={handleOpenShare}
                    data-testid="open-share-btn"
                    className="flex h-11 flex-1 items-center justify-center gap-2 border border-gold-bright/55 bg-crimson px-5 text-sm font-medium tracking-[0.1em] text-ivory shadow-[0_8px_18px_-8px_rgba(196,43,48,0.55)] transition-colors hover:bg-crimson-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson"
                  >
                    <Share2 className="h-4 w-4 text-gold-bright" aria-hidden="true" />
                    <span>分享</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleRetake}
                    className="flex h-11 items-center justify-center gap-1.5 border border-[#DFD2B8] bg-white px-5 text-sm font-medium text-evergreen-deep transition-colors hover:border-gold hover:bg-[#FFF9F2] focus-visible:outline-2 focus-visible:outline-crimson"
                  >
                    <RotateCcw className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                    <span>重测</span>
                  </button>
                </div>
              </div>
            </article>
          </section>
        )}
      </main>

      <SharePosterModal
        open={shareOpen}
        dessertName={evaluation?.dessert.name ?? ''}
        posterUrl={posterUrl}
        loading={posterLoading}
        error={posterError}
        copied={copied}
        onRetry={() => {
          if (evaluation) void regeneratePoster(evaluation);
        }}
        onDownload={handleDownloadPoster}
        onCopyLink={handleCopyLink}
        onClose={() => setShareOpen(false)}
      />
    </div>
  );
}
