import { BRAND } from '../data/siteConfig.js';
import { formatPriceToman, toAsciiDigits } from './format.js';

// Removes control chars, bidi overrides, and angle brackets to mitigate XSS/spoofing.
const UNSAFE_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069<>`]/g;
const MULTI_SPACE_RE = /[ \t]{2,}/g;
const MULTI_NEWLINE_RE = /\n{3,}/g;
const IRAN_MOBILE_RE = /^09\d{9}$/;

export const LIMITS = {
  search: 60,
  name: 60,
  phone: 15,
  model: 80,
  description: 500,
  cartNote: 240,
  maxCartQty: 20,
};

export function sanitizeText(value, maxLength = 200, { allowNewlines = false } = {}) {
  let clean = String(value ?? '')
    .replace(UNSAFE_CHARS_RE, '')
    .replace(/\r\n?/g, '\n');

  if (!allowNewlines) {
    clean = clean.replace(/\n/g, ' ').replace(MULTI_SPACE_RE, ' ');
  } else {
    clean = clean.replace(MULTI_NEWLINE_RE, '\n\n');
  }

  return clean.slice(0, maxLength);
}

export function sanitizeSearchInput(value) {
  return sanitizeText(value, LIMITS.search, { allowNewlines: false });
}

export function normalizeSearchQuery(value) {
  return toAsciiDigits(sanitizeSearchInput(value)).trim().toLowerCase();
}

export function sanitizePhone(value) {
  const digits = toAsciiDigits(String(value ?? '')).replace(/\D/g, '');
  return digits.slice(0, LIMITS.phone);
}

export function isValidIranMobile(value) {
  const normalized = sanitizePhone(value);
  return IRAN_MOBILE_RE.test(normalized);
}

export function isValidWhatsAppPhone(value) {
  return /^98\d{10}$/.test(String(value ?? ''));
}

export function buildWhatsAppUrl(rawMessage) {
  const phone = isValidWhatsAppPhone(BRAND.whatsappNumber) ? BRAND.whatsappNumber : '989120000000';
  const safeMessage = sanitizeText(rawMessage, 2400, { allowNewlines: true }).trim();
  const encoded = encodeURIComponent(safeMessage);
  const candidate = `https://wa.me/${phone}?text=${encoded}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'wa.me') {
      return `https://wa.me/${phone}`;
    }
    return parsed.toString();
  } catch {
    return `https://wa.me/${phone}`;
  }
}

export function buildRepairMessage({ device, model, faultTag, description, name, phone }) {
  const lines = [
    'سلام فیکس نوین، درخواست ثبت تعمیر دارم:',
    `• نوع دستگاه: ${sanitizeText(device, 60).trim() || 'نامشخص'}`,
  ];

  const cleanModel = sanitizeText(model, LIMITS.model).trim();
  if (cleanModel) lines.push(`• برند / مدل: ${cleanModel}`);

  const cleanFault = sanitizeText(faultTag, 100).trim();
  if (cleanFault) lines.push(`• نشانه اصلی: ${cleanFault}`);

  const cleanDesc = sanitizeText(description, LIMITS.description, { allowNewlines: true }).trim();
  if (cleanDesc) lines.push(`• شرح مشکل: ${cleanDesc}`);

  const cleanName = sanitizeText(name, LIMITS.name).trim();
  if (cleanName) lines.push(`• نام: ${cleanName}`);

  const cleanPhone = sanitizePhone(phone);
  if (cleanPhone) lines.push(`• شماره تماس: ${cleanPhone}`);

  lines.push('— ارسال‌شده از وب‌سایت fixnovin.ir');
  return lines.join('\n');
}

export function buildOrderMessage(items, { customerName = '', note = '' } = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  let total = 0;

  const lines = ['سلام فیکس نوین، لیست سفارش قطعات من:'];

  safeItems.forEach((entry, idx) => {
    const qty = Math.min(LIMITS.maxCartQty, Math.max(1, Math.floor(Number(entry.qty) || 1)));
    const price = Number(entry.product?.price) || 0;
    const lineTotal = price * qty;
    total += lineTotal;

    const title = sanitizeText(entry.product?.name, 100).trim();
    const sku = sanitizeText(entry.product?.sku, 40).trim();
    lines.push(`${idx + 1}. ${title} (${sku}) × ${qty} — ${formatPriceToman(lineTotal)}`);
  });

  lines.push(`جمع کل تخمینی: ${formatPriceToman(total)}`);

  const cleanName = sanitizeText(customerName, LIMITS.name).trim();
  if (cleanName) lines.push(`نام خریدار: ${cleanName}`);

  const cleanNote = sanitizeText(note, LIMITS.cartNote, { allowNewlines: true }).trim();
  if (cleanNote) lines.push(`توضیحات تکمیلی: ${cleanNote}`);

  lines.push('لطفاً موجودی و قیمت نهایی را تأیید بفرمایید.');
  lines.push('— ارسال‌شده از وب‌سایت fixnovin.ir');
  return lines.join('\n');
}

export function buildSingleProductInquiry(product) {
  const title = sanitizeText(product?.name, 100).trim();
  const sku = sanitizeText(product?.sku, 40).trim();
  return [
    'سلام فیکس نوین، درباره این قطعه سؤال/درخواست استعلام دارم:',
    `• محصول: ${title}`,
    `• کد فنی: ${sku}`,
    `• وضعیت کاتالوگ: ${product?.inStock ? 'موجود' : 'استعلام موجودی'}`,
    '— ارسال‌شده از وب‌سایت fixnovin.ir',
  ].join('\n');
}

const CART_STORAGE_KEY = 'fixnovin_cart_v1';

export function loadSafeCart(validProductIds) {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};

    const clean = {};
    for (const [id, qty] of Object.entries(parsed)) {
      if (!validProductIds.has(id)) continue;
      const numeric = Math.floor(Number(qty));
      if (Number.isFinite(numeric) && numeric >= 1 && numeric <= LIMITS.maxCartQty) {
        clean[id] = numeric;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveSafeCart(cartMap) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartMap));
  } catch {
    // Ignore storage quota or private-mode restrictions safely.
  }
}
