import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, Wrench, X } from 'lucide-react';
import { BRAND } from '../data/siteConfig.js';
import { toPersianDigits } from '../utils/format.js';

const NAV_LINKS = [
  { id: 'services', label: 'تعمیرات' },
  { id: 'catalog', label: 'فروشگاه قطعات' },
  { id: 'network-service', label: 'خدمات شبکه' },
  { id: 'digital-service', label: 'تجهیزات دیجیتال' },
  { id: 'contact', label: 'تماس' },
];

export default function Navbar({ cartCount, onOpenCart, scrollToSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => {
      if (e.matches) setMenuOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleNav = (id) => {
    setMenuOpen(false);
    scrollToSection(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-nav py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-black/75 via-black/35 to-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand mark */}
        <button
          type="button"
          onClick={() => handleNav('hero')}
          className="group flex items-center gap-3 text-right focus:outline-none"
          aria-label="بازگشت به بالای صفحه فیکس نوین"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-sky-300/30 bg-gradient-to-br from-slate-900 to-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.25)] transition group-hover:border-cyan-300/60">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d="M8.5 8h15a1.5 1.5 0 0 1 0 3H12v4.5h9a1.5 1.5 0 0 1 0 3h-9V24a1.5 1.5 0 0 1-3 0V9.5A1.5 1.5 0 0 1 8.5 8Z"
                fill="url(#navLogoGrad)"
              />
              <circle cx="22.5" cy="22.5" r="2.6" fill="#22d3ee" />
              <defs>
                <linearGradient id="navLogoGrad" x1="8" y1="8" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#bae6fd" />
                  <stop offset="1" stopColor="#0ea5e9" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-tight text-white">{BRAND.nameFa}</span>
            <span dir="ltr" className="text-right text-[10px] font-semibold tracking-[0.2em] text-sky-300/80">
              {BRAND.domain}
            </span>
          </span>
        </button>

        {/* Desktop navigation */}
        <nav aria-label="منوی اصلی" className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-1.5 backdrop-blur-xl lg:flex">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenCart}
            className="glass-pill relative inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-semibold text-slate-100 transition hover:border-sky-300/40 hover:bg-white/10"
            aria-label={`باز کردن سبد سفارش، ${cartCount} کالا`}
          >
            <ShoppingBag className="h-4 w-4 text-sky-300" />
            <span className="hidden sm:inline">سبد سفارش</span>
            {cartCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-400 px-1.5 text-[11px] font-bold text-slate-950 tabular-nums">
                {toPersianDigits(cartCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('repair-form')}
            className="btn-glow hidden h-10 items-center gap-2 rounded-full px-4 text-xs font-bold sm:inline-flex"
          >
            <Wrench className="h-3.5 w-3.5" />
            <span>ثبت درخواست تعمیر</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-100 lg:hidden"
            aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {menuOpen && (
        <div className="mx-4 mt-3 lg:hidden">
          <nav
            aria-label="منوی موبایل"
            className="glass-panel flex flex-col gap-1 rounded-3xl p-3"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className="rounded-2xl px-4 py-3 text-right text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('repair-form')}
              className="btn-glow mt-2 flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold"
            >
              <Wrench className="h-4 w-4" />
              <span>ثبت درخواست تعمیر</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
