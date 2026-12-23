import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  MessageCircle,
  Send,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { BRAND, DEVICE_OPTIONS, QUICK_FAULTS } from '../data/siteConfig.js';
import { toPersianDigits } from '../utils/format.js';
import {
  buildRepairMessage,
  buildWhatsAppUrl,
  isValidIranMobile,
  LIMITS,
  sanitizePhone,
  sanitizeText,
} from '../utils/security.js';

const PROCESS_STEPS = [
  {
    step: '۰۱',
    title: 'ارسال مشخصات و شرح عیب',
    desc: 'نوع دستگاه، مدل و نشانه خرابی را در کمتر از یک دقیقه ارسال کنید.',
  },
  {
    step: '۰۲',
    title: 'بررسی فنی و اعلام هزینه شفاف',
    desc: 'کارشناسان ما پیش از هر اقدامی، علت احتمالی و حدود هزینه را اعلام می‌کنند.',
  },
  {
    step: '۰۳',
    title: 'تعمیر دقیق، تست نهایی و ضمانت',
    desc: 'پس از تأیید شما، تعمیر با قطعات اصلی انجام و با تست کامل تحویل می‌شود.',
  },
];

export default function RepairForm({ presetRequest }) {
  const [device, setDevice] = useState('تلویزیون');
  const [faultTag, setFaultTag] = useState('');
  const [model, setModel] = useState('');
  const [description, setDescription] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [submittedUrl, setSubmittedUrl] = useState('');

  useEffect(() => {
    if (!presetRequest) return;
    if (presetRequest.device) setDevice(presetRequest.device);
    if (typeof presetRequest.faultTag === 'string') setFaultTag(presetRequest.faultTag);
    setSubmittedUrl('');
  }, [presetRequest]);

  const availableFaults = QUICK_FAULTS[device] || QUICK_FAULTS['سایر دستگاه‌ها'];

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    const cleanDesc = sanitizeText(description, LIMITS.description, { allowNewlines: true }).trim();
    const cleanPhone = sanitizePhone(phone);
    const cleanModel = sanitizeText(model, LIMITS.model).trim();

    if (!cleanDesc && !faultTag) {
      nextErrors.description = 'لطفاً یک نشانه سریع انتخاب کنید یا توضیح کوتاهی از مشکل بنویسید.';
    }
    if (cleanDesc && cleanDesc.length < 6 && !faultTag) {
      nextErrors.description = 'شرح مشکل حداقل ۶ کاراکتر باشد تا بررسی دقیق‌تر انجام شود.';
    }
    if (cleanPhone && !isValidIranMobile(cleanPhone)) {
      nextErrors.phone = 'شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstId = nextErrors.phone ? 'rf-phone' : 'rf-desc';
      document.getElementById(firstId)?.focus();
      return;
    }

    const msg = buildRepairMessage({
      device,
      model: cleanModel,
      faultTag,
      description: cleanDesc,
      name,
      phone: cleanPhone,
    });
    const url = buildWhatsAppUrl(msg);
    setSubmittedUrl(url);

    // Safe new-tab launch with explicit noopener,noreferrer
    const popup = window.open(url, '_blank', 'noopener,noreferrer');
    if (popup) popup.opener = null;
  };

  return (
    <section id="repair-form" className="relative py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-sky-400/35 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/3 h-80 w-80 rounded-full bg-sky-500/10 blur-[110px]"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Side Narrative & Process */}
          <div className="reveal-up lg:col-span-5">
            <div className="glass-pill mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-sky-200">
              <Wrench className="h-3.5 w-3.5 text-cyan-300" />
              <span>ثبت سریع درخواست تعمیر</span>
            </div>

            <h2 className="text-gradient-pro text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              درخواست تعمیر خود را مستقیم به تیم فنی بفرستید
            </h2>

            <p className="mt-4 text-sm leading-8 text-slate-400 sm:text-base">
              بدون نیاز به ثبت‌نام یا معطلی در صف تماس. مشخصات دستگاه را وارد کنید تا پیام ساختاریافته
              مستقیماً در واتساپ رسمی فیکس نوین باز شود.
            </p>

            <div className="mt-8 space-y-4">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex items-start gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sm font-extrabold text-sky-200 tabular-nums">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="mt-1 text-xs leading-6 text-slate-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-2.5 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-300" />
              <span>اطلاعات فرم در مرورگر پاک‌سازی شده و روی هیچ سروری ذخیره نمی‌شود.</span>
            </div>
          </div>

          {/* Glass Form Card */}
          <div className="reveal-up lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-panel rounded-[32px] p-6 sm:p-8"
            >
              {/* Device Selector Pills */}
              <div>
                <span className="mb-3 block text-xs font-semibold text-slate-200">
                  ۱. نوع دستگاه را انتخاب کنید
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {DEVICE_OPTIONS.map((opt) => {
                    const active = device === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setDevice(opt.id);
                          setFaultTag('');
                          setSubmittedUrl('');
                        }}
                        className={`rounded-2xl border px-3 py-2.5 text-xs font-semibold transition ${
                          active
                            ? 'border-sky-300/60 bg-sky-400/15 text-sky-100 shadow-[0_0_24px_rgba(56,189,248,0.2)]'
                            : 'border-white/10 bg-black/30 text-slate-300 hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Fault Presets */}
              <div className="mt-6">
                <span className="mb-2.5 block text-xs font-semibold text-slate-200">
                  ۲. نشانه اصلی (اختیاری — انتخاب سریع)
                </span>
                <div className="flex flex-wrap gap-2">
                  {availableFaults.map((tag) => {
                    const selected = faultTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setFaultTag(selected ? '' : tag);
                          setErrors((prev) => ({ ...prev, description: undefined }));
                        }}
                        className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                          selected
                            ? 'border-cyan-300/50 bg-cyan-400/15 text-cyan-100'
                            : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Brand / Model + Name / Phone */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rf-model" className="mb-1.5 block text-xs font-medium text-slate-300">
                    برند و مدل دستگاه (اختیاری)
                  </label>
                  <input
                    id="rf-model"
                    type="text"
                    value={model}
                    onChange={(e) => setModel(sanitizeText(e.target.value, LIMITS.model))}
                    maxLength={LIMITS.model}
                    placeholder="مثلاً: Samsung 55NU7100 یا Lenovo ThinkPad"
                    className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>

                <div>
                  <label htmlFor="rf-name" className="mb-1.5 block text-xs font-medium text-slate-300">
                    نام و نام خانوادگی (اختیاری)
                  </label>
                  <input
                    id="rf-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(sanitizeText(e.target.value, LIMITS.name))}
                    maxLength={LIMITS.name}
                    placeholder="نام شما"
                    className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="rf-phone" className="mb-1.5 block text-xs font-medium text-slate-300">
                  شماره تماس (اختیاری — برای هماهنگی سریع‌تر)
                </label>
                <input
                  id="rf-phone"
                  type="tel"
                  dir="ltr"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(sanitizePhone(e.target.value));
                    setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  maxLength={LIMITS.phone}
                  placeholder="09120000000"
                  className={`w-full rounded-2xl border bg-black/40 px-4 py-3 text-right text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                    errors.phone
                      ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
                      : 'border-white/10 focus:border-sky-400/60 focus:ring-sky-400/20'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-rose-300" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="rf-desc" className="text-xs font-medium text-slate-300">
                    شرح کوتاه مشکل
                  </label>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {toPersianDigits(description.length)} / {toPersianDigits(LIMITS.description)}
                  </span>
                </div>
                <textarea
                  id="rf-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(
                      sanitizeText(e.target.value, LIMITS.description, { allowNewlines: true })
                    );
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }}
                  maxLength={LIMITS.description}
                  placeholder="مثلاً: تلویزیون صدا دارد ولی تصویر قطع شده است. پس از نوسان برق این مشکل ایجاد شد..."
                  className={`w-full resize-none rounded-2xl border bg-black/40 px-4 py-3 text-sm leading-7 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 ${
                    errors.description
                      ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20'
                      : 'border-white/10 focus:border-sky-400/60 focus:ring-sky-400/20'
                  }`}
                />
                {errors.description && (
                  <p className="mt-1.5 text-xs text-rose-300" role="alert">
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="btn-glow inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
                >
                  <Send className="h-4 w-4" />
                  <span>ارسال درخواست به واتساپ</span>
                </button>

                <span dir="ltr" className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <MessageCircle className="h-4 w-4 text-emerald-300" />
                  <span>{BRAND.phoneDisplay}</span>
                </span>
              </div>

              {/* Confirmation / Fallback Link Card */}
              {submittedUrl && (
                <div className="mt-5 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                    <div className="flex-1 text-xs leading-6 text-emerald-100">
                      <p className="font-bold">پیام درخواست تعمیر شما آماده شد!</p>
                      <p className="mt-1 text-emerald-200/85">
                        اگر واتساپ به‌صورت خودکار باز نشد، روی لینک زیر بزنید:
                      </p>
                      <a
                        href={submittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-4 py-1.5 font-bold text-emerald-100 transition hover:bg-emerald-400/30"
                      >
                        <ClipboardList className="h-3.5 w-3.5" />
                        <span>باز کردن مستقیم در واتساپ</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
