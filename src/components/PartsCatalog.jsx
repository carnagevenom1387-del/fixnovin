import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Cpu,
  HardDrive,
  Info,
  MessageCircle,
  Plus,
  Router,
  Search,
  ShoppingBag,
  Tv,
  X,
} from 'lucide-react';
import productsData from '../data/products.json';
import { CATEGORIES } from '../data/siteConfig.js';
import { formatPriceToman, toPersianDigits } from '../utils/format.js';
import {
  buildSingleProductInquiry,
  buildWhatsAppUrl,
  LIMITS,
  normalizeSearchQuery,
  sanitizeSearchInput,
} from '../utils/security.js';

function CategoryVisual({ category }) {
  switch (category) {
    case 'tv':
      return <Tv className="h-9 w-9 text-sky-300" />;
    case 'pc':
      return <HardDrive className="h-9 w-9 text-emerald-300" />;
    case 'network':
      return <Router className="h-9 w-9 text-cyan-300" />;
    default:
      return <Cpu className="h-9 w-9 text-indigo-300" />;
  }
}

function getCategoryAccent(category) {
  switch (category) {
    case 'tv':
      return 'from-sky-500/20 via-slate-900 to-slate-950 border-sky-400/20';
    case 'pc':
      return 'from-emerald-500/18 via-slate-900 to-slate-950 border-emerald-400/20';
    case 'network':
      return 'from-cyan-500/20 via-slate-900 to-slate-950 border-cyan-400/20';
    default:
      return 'from-indigo-500/20 via-slate-900 to-slate-950 border-indigo-400/20';
  }
}

export default function PartsCatalog({
  activeCategory,
  onChangeCategory,
  cart,
  onAddToCart,
  onOpenCart,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState('default');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    if (!selectedProduct) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProduct]);

  const filteredProducts = useMemo(() => {
    const q = normalizeSearchQuery(searchQuery);

    const list = productsData.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (onlyInStock && !item.inStock) return false;
      if (!q) return true;

      const haystack = [
        item.name,
        item.sku,
        item.brand,
        item.categoryLabel,
        item.shortSpec,
        item.description,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeCategory, onlyInStock, searchQuery, sortBy]);

  const handleSearchChange = (e) => {
    setSearchQuery(sanitizeSearchInput(e.target.value));
  };

  return (
    <section id="catalog" className="relative py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-cyan-400/30 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="reveal-up flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="glass-pill mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-cyan-200">
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>کاتالوگ هوشمند قطعات بدون نیاز به سرور</span>
            </div>
            <h2 className="text-gradient-pro text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
              فروشگاه قطعات فیکس نوین
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-400 sm:text-base">
              قطعات مورد نیاز خود را جستجو و فیلتر کنید، به سبد سفارش اضافه کنید و لیست آماده را
              با یک کلیک به واتساپ رسمی فیکس نوین بفرستید.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              * قیمت‌های نمایش‌داده‌شده نمونه هستند؛ موجودی و قیمت نهایی پس از تأیید پارت‌نامبر در واتساپ اعلام می‌شود.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="glass-pill inline-flex shrink-0 items-center gap-2.5 rounded-full px-5 py-3 text-xs font-semibold text-white transition hover:border-sky-300/45 hover:bg-white/10"
          >
            <ShoppingBag className="h-4 w-4 text-sky-300" />
            <span>مشاهده سبد سفارش</span>
          </button>
        </div>

        {/* Search + Filter Controls Bar */}
        <div className="glass-panel reveal-up mt-10 rounded-3xl p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search input */}
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={handleSearchChange}
                maxLength={LIMITS.search}
                autoComplete="off"
                spellCheck={false}
                placeholder="جستجو در نام قطعه، برند یا کد فنی (مثل BN44 یا SSD)..."
                aria-label="جستجو در کاتالوگ قطعات"
                className="w-full rounded-2xl border border-white/10 bg-black/40 py-3 pl-10 pr-11 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="پاک کردن جستجو"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Right controls */}
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs font-medium text-slate-200 transition hover:border-sky-300/35">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
                <span>فقط موجودها</span>
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="مرتب‌سازی محصولات"
                className="rounded-2xl border border-white/10 bg-slate-950/90 px-3.5 py-2.5 text-xs font-medium text-slate-200 focus:border-sky-400/60 focus:outline-none"
              >
                <option value="default">مرتب‌سازی: پیش‌فرض</option>
                <option value="price-asc">ارزان‌ترین به گران‌ترین</option>
                <option value="price-desc">گران‌ترین به ارزان‌ترین</option>
              </select>
            </div>
          </div>

          {/* Category pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onChangeCategory(cat.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-sky-400 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.4)]'
                      : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}

            <span className="mr-auto text-xs text-slate-400 tabular-nums">
              {toPersianDigits(filteredProducts.length)} محصول
            </span>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="glass-panel mt-8 flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
            <Search className="h-10 w-10 text-slate-600" />
            <h3 className="mt-4 text-lg font-bold text-white">قطعه‌ای با این مشخصات پیدا نشد</h3>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              عبارت جستجو را ساده‌تر کنید یا پارت‌نامبر دقیق قطعه را مستقیماً در واتساپ برای استعلام ارسال نمایید.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setOnlyInStock(false);
                  onChangeCategory('all');
                }}
                className="glass-pill rounded-full px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                نمایش همه قطعات
              </button>
              <a
                href={buildWhatsAppUrl(`سلام فیکس نوین، دنبال این قطعه هستم: ${searchQuery}`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glow inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
              >
                <MessageCircle className="h-4 w-4" />
                <span>استعلام در واتساپ</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5">
            {filteredProducts.map((product) => {
              const qtyInCart = cart[product.id] || 0;
              return (
                <article
                  key={product.id}
                  className="bento-card flex flex-col overflow-hidden rounded-[26px] p-5"
                >
                  {/* Visual Hardware Header */}
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className={`group relative flex h-36 w-full items-center justify-center rounded-2xl border bg-gradient-to-br text-center transition ${getCategoryAccent(product.category)}`}
                    aria-label={`مشاهده جزئیات ${product.name}`}
                  >
                    <div className="absolute right-3 top-3 flex items-center gap-1.5">
                      {product.badge && (
                        <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-slate-100 backdrop-blur-md">
                          {product.badge}
                        </span>
                      )}
                    </div>

                    <span
                      className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        product.inStock
                          ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/25'
                          : 'bg-amber-400/15 text-amber-200 border border-amber-400/25'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          product.inStock ? 'bg-emerald-400' : 'bg-amber-300'
                        }`}
                      />
                      {product.inStock ? 'موجود' : 'استعلام'}
                    </span>

                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-black/40 shadow-2xl transition duration-300 group-hover:scale-105">
                      <CategoryVisual category={product.category} />
                    </div>

                    <span
                      dir="ltr"
                      className="absolute bottom-2.5 left-3 rounded-md bg-black/45 px-2 py-0.5 font-mono text-[10px] text-slate-300/90"
                    >
                      {product.sku}
                    </span>
                  </button>

                  {/* Meta & Title */}
                  <div className="mt-4 flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span>{product.categoryLabel}</span>
                      <span dir="ltr" className="truncate font-medium text-sky-300/80">
                        {product.brand}
                      </span>
                    </div>

                    <h3 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-white">
                      {product.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-400">
                      {product.shortSpec}
                    </p>

                    <div className="mt-auto pt-5">
                      <div className="flex items-end justify-between gap-2 border-t border-white/[0.07] pt-4">
                        <div>
                          <div className="text-[10px] text-slate-500">قیمت تخمینی</div>
                          <div className="mt-0.5 text-sm font-extrabold text-white tabular-nums sm:text-base">
                            {formatPriceToman(product.price)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="glass-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
                            aria-label={`جزئیات ${product.name}`}
                          >
                            <Info className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onAddToCart(product)}
                            className={`inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition ${
                              qtyInCart > 0
                                ? 'border border-emerald-300/35 bg-emerald-400/15 text-emerald-200 hover:bg-emerald-400/25'
                                : 'btn-glow'
                            }`}
                          >
                            {qtyInCart > 0 ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span className="tabular-nums">افزودن ({toPersianDigits(qtyInCart)})</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                <span>افزودن</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Quick Detail Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="glass-panel relative w-full max-w-lg rounded-[30px] p-6 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="absolute left-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
              aria-label="بستن جزئیات محصول"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-[11px] font-semibold text-sky-200">
              <span>{selectedProduct.categoryLabel}</span>
              <span>·</span>
              <span dir="ltr" className="font-mono">{selectedProduct.sku}</span>
            </div>

            <h3 id="product-modal-title" className="mt-4 text-xl font-extrabold text-white sm:text-2xl">
              {selectedProduct.name}
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-300">{selectedProduct.description}</p>

            <div className="mt-5 space-y-2.5 rounded-2xl border border-white/[0.07] bg-black/30 p-4 text-xs">
              <div className="flex items-start justify-between gap-4">
                <span className="shrink-0 text-slate-400">مشخصات کلیدی</span>
                <span className="text-left font-medium text-slate-100">{selectedProduct.shortSpec}</span>
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-white/[0.06] pt-2.5">
                <span className="shrink-0 text-slate-400">سازگاری</span>
                <span className="text-left leading-5 text-slate-200">{selectedProduct.compatibility}</span>
              </div>
              <div className="flex items-start justify-between gap-4 border-t border-white/[0.06] pt-2.5">
                <span className="shrink-0 text-slate-400">ضمانت</span>
                <span className="font-semibold text-emerald-300">{selectedProduct.warranty}</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] pt-2.5">
                <span className="text-slate-400">قیمت تخمینی</span>
                <span className="text-base font-extrabold text-white tabular-nums">
                  {formatPriceToman(selectedProduct.price)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(selectedProduct);
                  setSelectedProduct(null);
                }}
                className="btn-glow flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
              >
                <Plus className="h-4 w-4" />
                <span>افزودن به سبد سفارش</span>
              </button>

              <a
                href={buildWhatsAppUrl(buildSingleProductInquiry(selectedProduct))}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold text-slate-100 transition hover:border-emerald-300/40 hover:bg-emerald-400/10"
              >
                <MessageCircle className="h-4 w-4 text-emerald-300" />
                <span>استعلام سریع</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
