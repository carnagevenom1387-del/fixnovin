import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Headphones,
  Laptop,
  MonitorCheck,
  Network,
  ShieldCheck,
  Smartphone,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';

const TRUST_METRICS = [
  { value: '+۱۲ سال', label: 'تجربه تخصصی تعمیرات سخت‌افزار' },
  { value: 'ضمانت کتبی', label: 'روی خدمات و قطعات تعویضی' },
  { value: 'برآورد شفاف', label: 'اعلام هزینه قبل از شروع تعمیر' },
  { value: 'مشاوره فوری', label: 'پشتیبانی مستقیم در واتساپ' },
];

function handleSpotlight(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
}

export default function ServicesBento({ onQuickRepair, onFilterCatalog }) {
  return (
    <section id="services" className="relative overflow-hidden py-20 sm:py-28">
      {/* Subtle architectural divider glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-sky-400/35 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Trust metrics strip */}
        <div className="reveal-up mb-20 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {TRUST_METRICS.map((item) => (
            <div
              key={item.value}
              className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-5 text-center backdrop-blur-md sm:px-6"
            >
              <div className="text-gradient-cyan text-lg font-extrabold sm:text-xl">{item.value}</div>
              <div className="mt-1.5 text-xs text-slate-400 sm:text-[13px]">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Section Heading */}
        <div className="reveal-up mx-auto max-w-3xl text-center">
          <div className="glass-pill mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-sky-200">
            <Cpu className="h-3.5 w-3.5 text-cyan-300" />
            <span>اکوسیستم خدمات تخصصی فیکس نوین</span>
          </div>
          <h2 className="text-gradient-pro text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            یک مرکز برای تمام نیازهای سخت‌افزاری و شبکه
          </h2>
          <p className="mt-4 text-sm leading-8 text-slate-400 sm:text-base">
            از تعمیر دقیق برد تلویزیون و لپ‌تاپ تا اسمبل سیستم، راه‌اندازی شبکه و تأمین قطعات اصلی —
            همه با استاندارد فنی شفاف و پاسخ‌گویی مستقیم.
          </p>
        </div>

        {/* Apple-style Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-6 lg:gap-5">
          {/* Card 1: Large Featured — Specialized Repairs */}
          <article
            onPointerMove={handleSpotlight}
            className="bento-card reveal-up flex flex-col justify-between rounded-[28px] p-6 sm:p-8 md:col-span-4"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-lg">
                <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-400/10 px-3 py-1 text-[11px] font-semibold text-sky-200">
                  <Tv className="h-3.5 w-3.5" />
                  <span>تعمیرات تخصصی</span>
                </span>
                <h3 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
                  تلویزیون، لپ‌تاپ، کامپیوتر و تجهیزات دیجیتال
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  عیب‌یابی سطح برد (SMD/BGA)، تعویض کیت بک‌لایت اورجینال، تعمیر برد پاور و مین‌برد،
                  رفع مشکلات فلت پنل و T-Con، سرویس لولا و سیستم خنک‌کننده لپ‌تاپ.
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-2.5 text-xs text-slate-200 sm:grid-cols-2">
                  {[
                    'تلویزیون‌های OLED، QLED و LED هوشمند',
                    'تعمیر مین‌برد، برد پاور و بک‌لایت اصلی',
                    'سرویس تخصصی لپ‌تاپ و تعویض نمایشگر',
                    'رفع عیب مانیتور، آداپتور و تجهیزات دیجیتال',
                  ].map((line) => (
                    <li key={line} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Minimal visual hardware chip stack */}
              <div
                aria-hidden="true"
                className="relative flex h-36 w-full shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900/90 via-slate-950 to-sky-950/40 sm:h-44 sm:w-44"
              >
                <div className="absolute inset-4 rounded-xl border border-dashed border-sky-400/25" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-sky-300/40 bg-slate-900 shadow-[0_0_40px_rgba(56,189,248,0.28)]">
                  <MonitorCheck className="h-9 w-9 text-sky-300" />
                </div>
                <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee]" />
                <span className="absolute bottom-4 left-4 h-2 w-2 rounded-full bg-sky-400/80" />
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-5">
              <button
                type="button"
                onClick={() => onQuickRepair('تلویزیون', 'دستگاه روشن نمی‌شود')}
                className="btn-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
              >
                <span>ثبت تعمیر تلویزیون</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onQuickRepair('لپ‌تاپ', 'روشن نشدن یا مشکل برد')}
                className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <Laptop className="h-3.5 w-3.5 text-sky-300" />
                <span>تعمیر لپ‌تاپ</span>
              </button>
            </div>
          </article>

          {/* Card 2: Vertical Spotlight — Original Parts Supply */}
          <article
            onPointerMove={handleSpotlight}
            className="bento-card reveal-up flex flex-col justify-between rounded-[28px] p-6 sm:p-7 md:col-span-2"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                <Zap className="h-3.5 w-3.5" />
                <span>فروش قطعات اصلی</span>
              </span>
              <h3 className="mt-4 text-xl font-extrabold text-white sm:text-2xl">
                قطعات تست‌شده با تطابق پارت‌نامبر
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                تأمین مستقیم برد پاور، مین‌برد، کیت بک‌لایت، پنل، SSD، رم و تجهیزات شبکه با مشاوره تطابق فنی پیش از ارسال.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {['برد پاور', 'کیت بک‌لایت', 'SSD NVMe', 'رم DDR4/DDR5', 'روتر و سوئیچ'].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onFilterCatalog('tv')}
              className="mt-7 inline-flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-white transition hover:border-sky-300/40 hover:bg-sky-400/10"
            >
              <span>ورود به فروشگاه قطعات</span>
              <ArrowLeft className="h-4 w-4 text-sky-300" />
            </button>
          </article>

          {/* Card 3: Network & PC Services */}
          <article
            id="network-service"
            onPointerMove={handleSpotlight}
            className="bento-card reveal-up flex flex-col justify-between rounded-[28px] p-6 sm:p-8 md:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold text-cyan-200">
                  <Network className="h-3.5 w-3.5" />
                  <span>خدمات شبکه و کامپیوتر</span>
                </span>
                <Wifi className="h-5 w-5 text-cyan-300/80" />
              </div>

              <h3 className="mt-4 text-2xl font-extrabold text-white">
                راه‌اندازی شبکه، پشتیبانی و اسمبل حرفه‌ای
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                طراحی و پیاده‌سازی شبکه خانگی و اداری، کانفیگ مودم، روتر و میکروتیک، رفع نقاط کور وای‌فای،
                اسمبل سیستم‌های رندرینگ و گیمینگ و ارتقای سریع حافظه و رم.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                {[
                  { title: 'پشتیبانی اداری و خانگی', desc: 'رفع خطای شبکه و پرینتر' },
                  { title: 'اسمبل و ارتقا', desc: 'مشاوره متناسب با بودجه' },
                ].map((box) => (
                  <div key={box.title} className="rounded-2xl border border-white/[0.07] bg-black/25 p-3.5">
                    <div className="font-bold text-slate-100">{box.title}</div>
                    <div className="mt-1 text-slate-400">{box.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onQuickRepair('تجهیزات شبکه و مودم', 'راه‌اندازی شبکه داخلی و وای‌فای')}
                className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:border-cyan-300/45 hover:bg-white/10"
              >
                <span>درخواست خدمات شبکه</span>
                <ArrowLeft className="h-3.5 w-3.5 text-cyan-300" />
              </button>
              <button
                type="button"
                onClick={() => onFilterCatalog('network')}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-sky-300 transition hover:text-sky-200"
              >
                <span>تجهیزات شبکه</span>
              </button>
            </div>
          </article>

          {/* Card 4: Digital Gear */}
          <article
            id="digital-service"
            onPointerMove={handleSpotlight}
            className="bento-card reveal-up flex flex-col justify-between rounded-[28px] p-6 sm:p-8 md:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-400/10 px-3 py-1 text-[11px] font-semibold text-indigo-200">
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>تجهیزات دیجیتال</span>
                </span>
                <Headphones className="h-5 w-5 text-indigo-300/80" />
              </div>

              <h3 className="mt-4 text-2xl font-extrabold text-white">
                کابل‌ها، مبدل‌ها و لوازم جانبی منتخب
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                انتخابی دقیق از کابل‌های HDMI 2.1 واقعی، هاب‌های Type-C 4K، آداپتورهای استاندارد و
                لوازم جانبی دیجیتال تست‌شده — بدون نمونه‌های تقلبی و بی‌کیفیت.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                {[
                  { title: 'کابل و هاب تصویر', desc: 'پشتیبانی 4K / 8K و eARC' },
                  { title: 'تست سازگاری', desc: 'اطمینان پیش از تحویل کالا' },
                ].map((box) => (
                  <div key={box.title} className="rounded-2xl border border-white/[0.07] bg-black/25 p-3.5">
                    <div className="font-bold text-slate-100">{box.title}</div>
                    <div className="mt-1 text-slate-400">{box.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onFilterCatalog('digital')}
                className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition hover:border-indigo-300/45 hover:bg-white/10"
              >
                <span>مشاهده تجهیزات دیجیتال</span>
                <ArrowLeft className="h-3.5 w-3.5 text-indigo-300" />
              </button>
            </div>
          </article>

          {/* Card 5: Wide Security & Transparency Banner */}
          <article
            onPointerMove={handleSpotlight}
            className="bento-card reveal-up flex flex-col items-start justify-between gap-4 rounded-[28px] p-6 sm:flex-row sm:items-center sm:px-8 sm:py-6 md:col-span-6"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-sky-300/25 bg-sky-400/10">
                <ShieldCheck className="h-6 w-6 text-sky-300" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white sm:text-lg">
                  شفافیت کامل در هزینه و احترام به حریم خصوصی
                </h3>
                <p className="mt-1 text-xs leading-6 text-slate-400 sm:text-sm">
                  هیچ فرمی روی سرور شخص ثالث ذخیره نمی‌شود؛ ثبت سفارش و درخواست تعمیر مستقیماً به واتساپ رسمی فیکس نوین هدایت می‌شود.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onQuickRepair('تلویزیون', '')}
              className="shrink-0 rounded-full border border-sky-300/35 bg-sky-400/10 px-5 py-2.5 text-xs font-bold text-sky-200 transition hover:bg-sky-400 hover:text-slate-950"
            >
              شروع مشاوره رایگان
            </button>
          </article>
        </div>
      </div>
    </section>
  );
}
