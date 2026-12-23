import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatPriceToman, toPersianDigits } from '../utils/format.js';
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  LIMITS,
  sanitizeText,
} from '../utils/security.js';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.product.price) || 0) * item.qty,
    0
  );

  const orderMessage = buildOrderMessage(cartItems, { customerName, note });
  const whatsappUrl = buildWhatsAppUrl(orderMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="سبد سفارش سریع قطعات"
      onClick={onClose}
    >
      <aside
        data-lenis-prevent
        className="glass-panel flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#070a10]/95 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-sky-300" />
            <h2 className="text-lg font-extrabold text-white">سبد سفارش سریع</h2>
            <span className="rounded-full bg-sky-400/15 px-2.5 py-0.5 text-xs font-bold text-sky-200 tabular-nums">
              {toPersianDigits(cartItems.reduce((acc, i) => acc + i.qty, 0))}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white"
            aria-label="بستن سبد سفارش"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-12 w-12 text-slate-700" />
              <p className="mt-4 text-sm font-bold text-slate-200">سبد سفارش شما خالی است</p>
              <p className="mt-1.5 max-w-xs text-xs leading-6 text-slate-400">
                از کاتالوگ قطعات، اقلام مورد نیاز را اضافه کنید تا پیام سفارش آماده واتساپ به‌صورت خودکار ساخته شود.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cartItems.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold leading-snug text-white">{product.name}</h3>
                      <span dir="ltr" className="mt-1 inline-block font-mono text-[10px] text-sky-300/80">
                        {product.sku}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                      aria-label={`حذف ${product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, qty - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white"
                        aria-label="کاهش تعداد"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-7 text-center text-xs font-bold text-white tabular-nums">
                        {toPersianDigits(qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, qty + 1)}
                        disabled={qty >= LIMITS.maxCartQty}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-40"
                        aria-label="افزایش تعداد"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-xs font-extrabold text-sky-200 tabular-nums">
                      {formatPriceToman(product.price * qty)}
                    </div>
                  </div>
                </div>
              ))}

              {/* Optional buyer metadata */}
              <div className="space-y-3 border-t border-white/[0.08] pt-4">
                <div>
                  <label htmlFor="cart-name" className="mb-1.5 block text-xs font-medium text-slate-300">
                    نام شما (اختیاری)
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(sanitizeText(e.target.value, LIMITS.name))}
                    maxLength={LIMITS.name}
                    placeholder="مثلاً: علی رضایی"
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="cart-note" className="mb-1.5 block text-xs font-medium text-slate-300">
                    توضیح تکمیلی یا مدل دستگاه (اختیاری)
                  </label>
                  <textarea
                    id="cart-note"
                    rows={2}
                    value={note}
                    onChange={(e) =>
                      setNote(sanitizeText(e.target.value, LIMITS.cartNote, { allowNewlines: true }))
                    }
                    maxLength={LIMITS.cartNote}
                    placeholder="مثلاً: مدل دقیق تلویزیون UN55NU7100"
                    className="w-full resize-none rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs leading-6 text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs text-rose-300/80 transition hover:text-rose-200"
                >
                  پاک کردن همه اقلام
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {cartItems.length > 0 && (
          <div className="border-t border-white/[0.08] bg-black/40 px-6 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs text-slate-400">جمع کل تخمینی</span>
              <span className="text-lg font-extrabold text-white tabular-nums">
                {formatPriceToman(subtotal)}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glow flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold"
              >
                <MessageCircle className="h-4 w-4" />
                <span>ارسال لیست سفارش به واتساپ</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="glass-pill flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    <span className="text-emerald-200">متن سفارش کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>کپی متن آماده سفارش</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
