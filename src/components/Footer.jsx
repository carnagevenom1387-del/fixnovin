import { Clock, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { BRAND } from '../data/siteConfig.js';
import { buildWhatsAppUrl } from '../utils/security.js';

export default function Footer({ scrollToSection }) {
  const quickLinks = [
    { id: 'hero', label: 'معرفی و آناتومی دستگاه' },
    { id: 'services', label: 'تعمیرات تخصصی' },
    { id: 'network-service', label: 'خدمات شبکه و کامپیوتر' },
    { id: 'catalog', label: 'فروشگاه قطعات' },
    { id: 'repair-form', label: 'ثبت درخواست تعمیر' },
  ];

  return (
    <footer id="contact" className="relative border-t border-white/[0.08] bg-[#030406]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-sky-400/30 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand summary */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-300/30 bg-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.2)]">
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path
                    d="M8.5 8h15a1.5 1.5 0 0 1 0 3H12v4.5h9a1.5 1.5 0 0 1 0 3h-9V24a1.5 1.5 0 0 1-3 0V9.5A1.5 1.5 0 0 1 8.5 8Z"
                    fill="#38bdf8"
                  />
                  <circle cx="22.5" cy="22.5" r="2.6" fill="#22d3ee" />
                </svg>
              </span>
              <div>
                <div className="text-lg font-extrabold text-white">{BRAND.nameFa}</div>
                <div dir="ltr" className="text-right text-[11px] font-medium tracking-[0.2em] text-sky-300/80">
                  {BRAND.domain}
                </div>
              </div>
            </div>

            <p className="mt-4 max-w-sm text-xs leading-7 text-slate-400 sm:text-sm">
              مرکز تخصصی تعمیرات تلویزیون، لپ‌تاپ، کامپیوتر، خدمات شبکه و فروش قطعات اورجینال با
              رویکرد مهندسی دقیق و شفافیت کامل در خدمات.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3.5 py-1.5 text-[11px] text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>میزبانی امن و ارتباط مستقیم از طریق واتساپ رسمی</span>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold text-white">دسترسی سریع</h3>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-400 sm:text-sm">
              {quickLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className="transition hover:text-sky-300"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Working hours */}
          <div className="lg:col-span-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Clock className="h-4 w-4 text-sky-300" />
              <span>ساعت کاری</span>
            </h3>
            <ul className="mt-4 space-y-3 text-xs">
              {BRAND.hours.map((row) => (
                <li key={row.day} className="flex flex-col gap-0.5">
                  <span className="text-slate-300">{row.day}</span>
                  <span className="text-slate-500 tabular-nums">{row.time}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold text-white">راه‌های ارتباطی</h3>
            <div className="mt-4 space-y-3 text-xs sm:text-sm">
              <a
                href={BRAND.phoneTel}
                className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-slate-200 transition hover:border-sky-300/35 hover:bg-white/[0.06]"
              >
                <Phone className="h-4 w-4 shrink-0 text-sky-300" />
                <span dir="ltr" className="font-semibold tabular-nums">{BRAND.phoneDisplay}</span>
              </a>

              <a
                href={buildWhatsAppUrl('سلام فیکس نوین، برای مشاوره و خدمات پیام می‌دهم.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-emerald-100 transition hover:border-emerald-300/45 hover:bg-emerald-400/10"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-300" />
                <span className="font-semibold">پشتیبانی و مشاوره در واتساپ</span>
              </a>

              <div className="flex items-start gap-3 px-1 pt-1 text-xs leading-6 text-slate-400">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-sky-300" />
                <span>{BRAND.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© ۱۴۰۵ فیکس نوین — تمامی حقوق محفوظ است.</p>
          <p dir="ltr" className="font-medium text-slate-400">
            {BRAND.domain}
          </p>
        </div>
      </div>
    </footer>
  );
}
