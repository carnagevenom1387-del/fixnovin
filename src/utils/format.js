const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toAsciiDigits(value) {
  let out = String(value ?? '');
  for (let i = 0; i < 10; i += 1) {
    out = out.replaceAll(PERSIAN_DIGITS[i], String(i)).replaceAll(ARABIC_DIGITS[i], String(i));
  }
  return out;
}

export function toPersianDigits(value) {
  return String(value ?? '').replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function formatPriceToman(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) {
    return 'استعلام قیمت';
  }
  return `${Math.round(num).toLocaleString('fa-IR')} تومان`;
}
