import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowLeft, Layers, Sparkles, Wrench } from 'lucide-react';
import { TV_LAYERS } from '../data/tvLayers.js';
import { createTVExplosionRenderer } from '../utils/tvExplosionRenderer.js';
import { toPersianDigits } from '../utils/format.js';

gsap.registerPlugin(ScrollTrigger);

const SAFE_PATTERN_RE = /^[a-zA-Z0-9_-]*\{index\}[a-zA-Z0-9_-]*\.webp$/;

export default function HeroExplosion({ onSelectLayerRepair, scrollToSection }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const progressRef = useRef(0);
  const framesRef = useRef([]);
  const frameFitRef = useRef('contain');
  const frameModeRef = useRef(false);

  const [activeLayerIdx, setActiveLayerIdx] = useState(-1);
  const [heroProgress, setHeroProgress] = useState(0);
  const [usingWebPSequence, setUsingWebPSequence] = useState(false);

  const jumpToLayer = useCallback((layerIdx) => {
    const st = scrollTriggerRef.current;
    if (!st) {
      setActiveLayerIdx(layerIdx);
      progressRef.current = layerIdx < 0 ? 0 : 0.2 + (layerIdx / 5) * 0.72;
      setHeroProgress(progressRef.current);
      return;
    }
    const targetProgress = layerIdx < 0 ? 0.0 : 0.14 + ((layerIdx + 0.5) / TV_LAYERS.length) * 0.82;
    const targetY = Math.round(st.start + (st.end - st.start) * targetProgress);
    window.dispatchEvent(new CustomEvent('fixnovin:scrollto', { detail: { target: targetY, force: true } }));
  }, []);

  // Optional safe probe for /public/frames/manifest.json (zero 404 console spam!)
  useEffect(() => {
    let cancelled = false;
    const baseUrl = import.meta.env.BASE_URL || '/';

    async function loadOptionalSequence() {
      try {
        const res = await fetch(`${baseUrl}frames/manifest.json`, { cache: 'no-cache' });
        if (!res.ok) return;
        const manifest = await res.json();

        if (!manifest || manifest.enabled !== true) return;
        const count = Number(manifest.count);
        const start = Number.isInteger(manifest.start) ? manifest.start : 1;
        const pad = Number.isInteger(manifest.pad) ? Math.min(8, Math.max(1, manifest.pad)) : 4;
        const pattern = typeof manifest.pattern === 'string' ? manifest.pattern : '';

        if (!Number.isInteger(count) || count < 2 || count > 600 || !SAFE_PATTERN_RE.test(pattern)) {
          return;
        }

        frameFitRef.current = manifest.fit === 'cover' ? 'cover' : 'contain';

        const loaded = new Array(count);
        let successCount = 0;

        await Promise.all(
          Array.from({ length: count }, (_, i) => new Promise((resolve) => {
            const idxStr = String(start + i).padStart(pad, '0');
            const filename = pattern.replace('{index}', idxStr);
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => {
              loaded[i] = img;
              successCount += 1;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = `${baseUrl}frames/${filename}`;
          }))
        );

        if (!cancelled && successCount >= Math.max(2, Math.floor(count * 0.8))) {
          framesRef.current = loaded.filter(Boolean);
          frameModeRef.current = true;
          setUsingWebPSequence(true);
        }
      } catch {
        // Keep procedural canvas renderer active cleanly if manifest is absent.
      }
    }

    loadOptionalSequence();
    return () => {
      cancelled = true;
    };
  }, []);

  // Main Canvas + GSAP ScrollTrigger pinned orchestration
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const renderer = createTVExplosionRenderer();
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastActiveIdx = -1;
    let lastProgressReport = -1;

    let resizeTimer = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(360, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleResize = () => {
      resize();
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    };

    resize();
    window.addEventListener('resize', handleResize, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    if (ro) ro.observe(section);

    const drawWebPFrame = (progress) => {
      const frames = framesRef.current;
      if (!frames.length) return false;
      const frameIdx = Math.min(frames.length - 1, Math.max(0, Math.round(progress * (frames.length - 1))));
      const img = frames[frameIdx];
      if (!img) return false;

      ctx.clearRect(0, 0, width, height);
      const scale =
        frameFitRef.current === 'cover'
          ? Math.max(width / img.naturalWidth, height / img.naturalHeight)
          : Math.min(width / img.naturalWidth, height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
      return true;
    };

    const drawFrame = (timeMs) => {
      const p = progressRef.current;
      let idx = -1;

      if (frameModeRef.current && drawWebPFrame(p)) {
        if (p >= 0.14 && p <= 0.96) {
          idx = Math.min(TV_LAYERS.length - 1, Math.floor(((p - 0.14) / 0.82) * TV_LAYERS.length));
        }
      } else {
        idx = renderer.render(ctx, width, height, p, prefersReducedMotion ? 0 : timeMs * 0.001);
      }

      if (idx !== lastActiveIdx) {
        lastActiveIdx = idx;
        setActiveLayerIdx(idx);
      }
      if (Math.abs(p - lastProgressReport) > 0.012) {
        lastProgressReport = p;
        setHeroProgress(p);
      }
      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    let st = null;
    if (!prefersReducedMotion) {
      st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=300%',
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });
      scrollTriggerRef.current = st;
    } else {
      progressRef.current = 0.56;
      setHeroProgress(0.56);
      setActiveLayerIdx(2);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
      if (st) st.kill();
      scrollTriggerRef.current = null;
    };
  }, []);

  const introOpacity = Math.max(0, Math.min(1, 1 - heroProgress / 0.14));
  const introShiftY = Math.min(48, heroProgress * 260);
  const activeLayer = activeLayerIdx >= 0 ? TV_LAYERS[activeLayerIdx] : null;
  const isFinalSummary = heroProgress > 0.96;

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative h-screen min-h-[640px] w-full overflow-hidden bg-[#040507]"
      aria-label="بخش معرفی و انیمیشن باز شدن لایه‌به‌لایه تلویزیون فیکس نوین"
    >
      {/* Ambient studio lighting backdrops */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(56,189,248,0.14), rgba(14,165,233,0.04) 36%, transparent 68%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-subtle-grid opacity-30 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_48%,#000_25%,transparent_80%)]"
      />

      {/* Full-bleed Canvas (60fps procedural hardware engine OR /public/frames WebP sequence) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        aria-label="مدل تعاملی باز شدن شش لایه داخلی تلویزیون شامل قاب جلو، پنل، بک‌لایت، مین‌برد، برد پاور و قاب پشتی"
      />

      {/* Intro Apple Pro Keynote Overlay (smoothly lifts & fades as scroll begins) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[76px] z-20 mx-auto flex max-w-3xl flex-col items-center px-5 text-center sm:top-[84px] md:top-[88px]"
        style={{
          opacity: introOpacity,
          transform: `translate3d(0, -${introShiftY}px, 0)`,
          visibility: introOpacity < 0.02 ? 'hidden' : 'visible',
        }}
      >
        <div className="glass-pill mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-medium text-sky-200 sm:mb-3.5 sm:text-xs">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          <span>مرکز تخصصی تعمیرات، شبکه و قطعات اورجینال</span>
        </div>

        <h1 className="text-gradient-pro text-[2rem] font-extrabold leading-[1.16] tracking-tight sm:text-5xl lg:text-[3.75rem]">
          مهندسیِ دقیق، از نو.
        </h1>

        <p className="mt-3 max-w-xl text-xs leading-6 text-slate-300/90 sm:text-sm sm:leading-7 md:text-[15px]">
          از عیب‌یابی سطح برد تلویزیون و لپ‌تاپ تا تأمین قطعات اصلی و راه‌اندازی شبکه —
          هر لایه با دقت مهندسی باز، تست و دوباره متولد می‌شود.
        </p>

        <div className="pointer-events-auto mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:mt-5 sm:gap-3">
          <button
            type="button"
            onClick={() => scrollToSection('repair-form')}
            className="btn-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold sm:px-6 sm:py-3 sm:text-sm"
          >
            <span>ثبت درخواست تعمیر</span>
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('catalog')}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-slate-100 transition hover:border-sky-300/40 hover:bg-white/10 sm:px-6 sm:py-3 sm:text-sm"
          >
            <span>مشاهده فروشگاه قطعات</span>
          </button>
        </div>
      </div>

      {/* Active Layer Glassmorphism Callout Panel (Desktop RTL right side / Mobile sleek bottom sheet) */}
      <div
        className="pointer-events-none absolute inset-x-3.5 bottom-[72px] z-20 flex justify-center lg:inset-x-auto lg:bottom-auto lg:right-8 lg:top-1/2 lg:w-[368px] lg:-translate-y-1/2 xl:right-12 xl:w-[392px]"
        style={{
          opacity: activeLayer && !isFinalSummary ? 1 : 0,
          transform:
            activeLayer && !isFinalSummary
              ? 'translate3d(0, 0, 0)'
              : 'translate3d(0, 18px, 0)',
          transition: 'opacity 0.35s ease, transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {activeLayer && (
          <div className="glass-panel pointer-events-auto w-full rounded-3xl p-4 sm:p-5 lg:p-6">
            <div className="mb-2 flex items-center justify-between gap-2 sm:mb-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-200 sm:px-3 sm:text-[11px]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeLayer.accent, boxShadow: `0 0 12px ${activeLayer.accent}` }}
                />
                <span>لایه {activeLayer.index} از ۰۶ · {activeLayer.tag}</span>
              </div>
              <span dir="ltr" className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
                {usingWebPSequence ? '3D WebP' : 'LIVE CAD'}
              </span>
            </div>

            <h2 className="text-lg font-bold text-white sm:text-xl lg:text-2xl">{activeLayer.name}</h2>
            <p dir="ltr" className="mt-0.5 text-right text-[11px] font-medium tracking-wide text-sky-300/80 sm:mt-1 sm:text-xs">
              {activeLayer.en}
            </p>

            <p className="mt-2 text-xs leading-6 text-slate-300 sm:mt-3 sm:text-sm sm:leading-7">{activeLayer.description}</p>

            <div className="mt-2.5 rounded-2xl border border-sky-400/15 bg-sky-400/5 px-3 py-2 text-[11px] text-sky-100/90 sm:mt-4 sm:px-3.5 sm:py-2.5 sm:text-xs">
              {activeLayer.serviceHint}
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 sm:mt-4">
              <button
                type="button"
                onClick={() => onSelectLayerRepair('تلویزیون', activeLayer.faultPreset)}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-[11px] font-semibold text-white transition hover:bg-sky-400 hover:text-slate-950 sm:px-4 sm:text-xs"
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>درخواست تعمیر این بخش</span>
              </button>

              <span className="text-[10px] text-slate-400 sm:text-[11px]">
                اسکرول برای لایه بعد
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Compact Completion Badge at end of exploded sequence */}
      <div
        className="pointer-events-none absolute inset-x-4 bottom-20 z-20 flex justify-center lg:inset-x-auto lg:bottom-auto lg:right-10 lg:top-1/2 lg:w-[370px] lg:-translate-y-1/2 xl:right-14"
        style={{
          opacity: isFinalSummary ? 1 : 0,
          transition: 'opacity 0.35s ease',
          visibility: isFinalSummary ? 'visible' : 'hidden',
        }}
      >
        <div className="glass-panel pointer-events-auto w-full rounded-3xl p-6">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
            <Layers className="h-3.5 w-3.5" />
            <span>کالبدشکافی کامل سخت‌افزار</span>
          </div>
          <h2 className="text-2xl font-bold text-white">هر ۶ لایه زیر ذره‌بین مهندسی</h2>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            عیب‌یابی رایگان اولیه از روی توضیحات و تصویر دستگاه، اعلام شفاف هزینه قبل از شروع کار و
            استفاده از قطعات تست‌شده با ضمانت کتبی.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="btn-glow rounded-full px-5 py-2.5 text-xs font-bold"
            >
              بررسی خدمات تخصصی
            </button>
            <button
              type="button"
              onClick={() => jumpToLayer(-1)}
              className="glass-pill rounded-full px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              بازگشت به ابتدا
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Layer Stepper Rail + Scroll Progress Indicator */}
      <div className="absolute inset-x-0 bottom-3.5 z-30 mx-auto flex max-w-4xl flex-col items-center gap-2 px-3 sm:bottom-4">
        <div className="glass-pill flex max-w-full flex-nowrap items-center justify-center gap-1 overflow-x-auto rounded-full px-2 py-1.5 sm:gap-1.5 sm:px-2.5">
          {TV_LAYERS.map((layer, idx) => {
            const isActive = idx === activeLayerIdx;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => jumpToLayer(idx)}
                className={`group flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition sm:px-3 ${
                  isActive
                    ? 'bg-sky-400 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
                aria-label={`پرش به لایه ${layer.index}: ${layer.name}`}
              >
                <span className="tabular-nums">{toPersianDigits(idx + 1)}</span>
                <span className="hidden sm:inline">{layer.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Scroll cue at very top */}
        {heroProgress < 0.08 && (
          <div className="animate-scroll-cue flex items-center gap-1.5 text-[10px] font-medium text-sky-200/80 sm:text-[11px]">
            <ArrowDown className="h-3.5 w-3.5" />
            <span>برای باز شدن لایه‌به‌لایه دستگاه اسکرول کنید</span>
          </div>
        )}
      </div>

      {/* Subtle Vertical Scroll Progress Bar along left edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 z-20 hidden h-44 w-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-white/10 lg:block"
      >
        <div
          className="w-full rounded-full bg-gradient-to-b from-sky-300 via-cyan-400 to-sky-500 transition-[height] duration-100"
          style={{ height: `${Math.round(heroProgress * 100)}%` }}
        />
      </div>
    </section>
  );
}
