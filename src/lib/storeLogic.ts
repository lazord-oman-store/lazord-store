import type {
  CartItem,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  PromoCode,
  StoreAnalytics,
} from '../types/store';

export const BANK_TRANSFER_INSTRUCTION =
  'من فضلك حول المبلغ على الرقم و ارسل الايصال لتأكيد طلبك';

export const ORDER_CONFIRMATION_MESSAGE =
  'شكرا لك ثقتك ودعمك لبراند لازورد للعطور . سيكون هذا رقم التتبع الخاص بطلبك لتتمكن من معرفة حالة طلبك';

export const LAZORD_INSTAGRAM_URL = 'https://www.instagram.com/9lazord/';

export const OMAN_GOVERNORATES = [
  'محافظة مسقط',
  'محافظة ظفار',
  'محافظة مسندم',
  'محافظة البريمي',
  'محافظة الداخلية',
  'محافظة شمال الباطنة',
  'محافظة جنوب الباطنة',
  'محافظة جنوب الشرقية',
  'محافظة شمال الشرقية',
  'محافظة الظاهرة',
  'محافظة الوسطى',
] as const;

export function roundOmr(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export function formatOmr(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${roundOmr(safe).toFixed(3)} ر.ع`;
}

export function getCategoryLabelAr(category: ProductCategory): string {
  return category === 'perfume' ? 'عطور' : 'بخور';
}

export function isProductOutOfStock(
  product: Pick<Product, 'outOfStock'> | null | undefined
): boolean {
  return Boolean(product?.outOfStock);
}

/**
 * Generates strictly sequential, non-overlapping Order Numbers:
 * LZD-1001, LZD-1002, LZD-1003...
 */
export function generateNextOrderNumber(existingOrderNumbers: string[]): string {
  let maxNum = 1000;
  for (const raw of existingOrderNumbers) {
    const match = /^LZD-(\d+)$/i.exec(raw.trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `LZD-${maxNum + 1}`;
}

/**
 * Generates strictly unique, non-colliding Tracking Numbers:
 * TRK-LZD-XXXXX (5 digits, bound 1-to-1 to a single Order Number).
 */
export function generateUniqueTrackingNumber(
  existingTrackingNumbers: Iterable<string>,
  randomFn: () => number = Math.random
): string {
  const existing = new Set(
    Array.from(existingTrackingNumbers, (code) => code.trim().toUpperCase())
  );

  for (let attempt = 0; attempt < 500; attempt++) {
    const numeric = Math.floor(10000 + randomFn() * 90000);
    const candidate = `TRK-LZD-${numeric}`;
    if (!existing.has(candidate)) {
      return candidate;
    }
  }

  throw new Error('Unable to generate a unique tracking number');
}

export interface CartTotalsResult {
  originalSubtotal: number;
  discountAmount: number;
  finalTotal: number;
  appliedCode: string | null;
}

export function calculateCartTotals(
  items: Pick<CartItem, 'product' | 'quantity'>[],
  promoCode: PromoCode | null
): CartTotalsResult {
  const originalSubtotal = roundOmr(
    items.reduce((sum, item) => {
      const qty = Math.max(0, Math.floor(item.quantity));
      return sum + item.product.priceOmr * qty;
    }, 0)
  );

  if (!promoCode || !promoCode.active || originalSubtotal <= 0) {
    return {
      originalSubtotal,
      discountAmount: 0,
      finalTotal: originalSubtotal,
      appliedCode: null,
    };
  }

  let rawDiscount = 0;
  if (promoCode.discountType === 'percentage') {
    const clampedPct = Math.min(100, Math.max(0, promoCode.value));
    rawDiscount = originalSubtotal * (clampedPct / 100);
  } else {
    rawDiscount = Math.max(0, promoCode.value);
  }

  const discountAmount = roundOmr(Math.min(originalSubtotal, rawDiscount));
  const finalTotal = roundOmr(Math.max(0, originalSubtotal - discountAmount));

  return {
    originalSubtotal,
    discountAmount,
    finalTotal,
    appliedCode: promoCode.code,
  };
}

export function normalizePromoInput(rawCode: string): string {
  return rawCode.trim().toUpperCase();
}

export function computeStoreAnalytics(
  orders: Pick<Order, 'finalTotal' | 'status'>[],
  totalStoreVisits: number
): StoreAnalytics {
  const activeOrders = orders.filter((o) => o.status !== 'مرفوض');
  const totalOrders = activeOrders.length;
  const pendingOrders = orders.filter((o) => o.status === 'قيد المراجعة').length;
  const totalSalesRevenue = roundOmr(
    activeOrders.reduce((sum, o) => sum + (Number.isFinite(o.finalTotal) ? o.finalTotal : 0), 0)
  );

  return {
    totalSalesRevenue,
    totalOrders,
    pendingOrders,
    totalStoreVisits: Math.max(0, Math.floor(totalStoreVisits)),
  };
}

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

const ARABIC_WEEKDAYS: Record<string, string> = {
  Sun: 'الأحد',
  Mon: 'الاثنين',
  Tue: 'الثلاثاء',
  Wed: 'الأربعاء',
  Thu: 'الخميس',
  Fri: 'الجمعة',
  Sat: 'السبت',
};

export interface MuscatOrderDateTime {
  isValid: boolean;
  dateLabel: string;
  fullDateAr: string;
  timeLabel: string;
  weekdayLabel: string;
  day: number;
  monthIndex: number;
  monthNameAr: string;
  year: number;
  hour12Padded: string;
  minutePadded: string;
  periodAr: 'صباحًا' | 'مساءً';
  muscatDateKey: string;
  timestampMs: number;
}

const MUSCAT_PARTS_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Muscat',
  weekday: 'short',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function parseFlexibleTimestamp(raw: unknown): Date | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^\d{10,13}$/.test(trimmed)) {
    const ms = trimmed.length === 10 ? Number(trimmed) * 1000 : Number(trimmed);
    const d = new Date(ms);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function resolveOrderTimestampSource(
  order: Pick<Order, 'createdAt'> & Partial<Pick<Order, 'updatedAt'>>
): string {
  if (parseFlexibleTimestamp(order.createdAt)) {
    return order.createdAt;
  }
  if (order.updatedAt && parseFlexibleTimestamp(order.updatedAt)) {
    return order.updatedAt;
  }
  return '';
}

export function formatOrderDateTimeMuscat(isoDate: string): MuscatOrderDateTime {
  const parsed = parseFlexibleTimestamp(isoDate);
  if (!parsed) {
    return {
      isValid: false,
      dateLabel: 'تاريخ غير مسجل',
      fullDateAr: 'تاريخ غير مسجل',
      timeLabel: 'وقت غير مسجل',
      weekdayLabel: '',
      day: 0,
      monthIndex: 0,
      monthNameAr: '',
      year: 0,
      hour12Padded: '00',
      minutePadded: '00',
      periodAr: 'صباحًا',
      muscatDateKey: '',
      timestampMs: 0,
    };
  }

  const parts = MUSCAT_PARTS_FORMATTER.formatToParts(parsed);
  const getPart = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? '';

  const year = Number.parseInt(getPart('year'), 10) || 1970;
  const monthNum = Number.parseInt(getPart('month'), 10) || 1;
  const day = Number.parseInt(getPart('day'), 10) || 1;
  const hour24 = Number.parseInt(getPart('hour'), 10) % 24;
  const minuteNum = Number.parseInt(getPart('minute'), 10) || 0;
  const weekdayShort = getPart('weekday');

  const monthIndex = Math.min(11, Math.max(0, monthNum - 1));
  const monthNameAr = ARABIC_MONTHS[monthIndex];
  const weekdayLabel = ARABIC_WEEKDAYS[weekdayShort] || '';

  const periodAr: 'صباحًا' | 'مساءً' = hour24 < 12 ? 'صباحًا' : 'مساءً';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hour12Padded = String(hour12).padStart(2, '0');
  const minutePadded = String(minuteNum).padStart(2, '0');

  const dateLabel = `${day} ${monthNameAr} ${year}`;
  const fullDateAr = weekdayLabel ? `${weekdayLabel}، ${dateLabel}` : dateLabel;
  const muscatDateKey = `${year}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  return {
    isValid: true,
    dateLabel,
    fullDateAr,
    timeLabel: `${hour12Padded}:${minutePadded} ${periodAr}`,
    weekdayLabel,
    day,
    monthIndex,
    monthNameAr,
    year,
    hour12Padded,
    minutePadded,
    periodAr,
    muscatDateKey,
    timestampMs: parsed.getTime(),
  };
}

export function getMuscatTodayDateKey(now: Date = new Date()): string {
  return formatOrderDateTimeMuscat(now.toISOString()).muscatDateKey;
}

export function sortOrdersByCreatedAt<T extends Pick<Order, 'createdAt'>>(
  orders: T[],
  direction: 'newest' | 'oldest' = 'newest'
): T[] {
  return [...orders].sort((a, b) => {
    const timeA = parseFlexibleTimestamp(a.createdAt)?.getTime() ?? 0;
    const timeB = parseFlexibleTimestamp(b.createdAt)?.getTime() ?? 0;
    return direction === 'newest' ? timeB - timeA : timeA - timeB;
  });
}

export const LAZORD_WHATSAPP_NUMBER = '96879115527';
export const LAZORD_WHATSAPP_DIRECT_URL = `https://api.whatsapp.com/send?phone=${LAZORD_WHATSAPP_NUMBER}`;
export const LAZORD_WHATSAPP_MESSAGE_LINK = 'https://wa.me/message/W6HN5EKAT2GLK1';

export function formatCustomerOrderWhatsAppMessage(
  order: Pick<Order, 'items' | 'finalTotal'>
): string {
  const itemLines = order.items.map(
    (item) => `- ${item.nameAr} (الكمية: ${item.quantity} × ${formatOmr(item.unitPriceOmr)})`
  );

  return [
    'شكراً لك على دعمك لبراند لازورد للعطور',
    '',
    'تفاصيل الطلب:',
    ...itemLines,
    `السعر الكلي: ${formatOmr(order.finalTotal)}`,
  ].join('\n');
}

function normalizeAsciiDigits(raw: string): string {
  return raw
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0));
}

const GCC_TRUNK_ZERO_RULES: ReadonlyArray<{ code: string; subscriberLength: number }> = [
  { code: '968', subscriberLength: 8 }, // Oman
  { code: '971', subscriberLength: 9 }, // UAE
  { code: '966', subscriberLength: 9 }, // Saudi Arabia
  { code: '974', subscriberLength: 8 }, // Qatar
  { code: '965', subscriberLength: 8 }, // Kuwait
  { code: '973', subscriberLength: 8 }, // Bahrain
];

/**
 * Normalizes a phone number into digits-only international format (no +, spaces, symbols, or leading zeros).
 * Defaults 8-digit local Omani numbers to country code 968, collapses duplicated 968 prefixes,
 * and removes accidental trunk zeros after GCC country codes.
 */
export function sanitizeWhatsAppDigits(phone: string): string {
  const ascii = normalizeAsciiDigits(String(phone || ''));
  const digits = ascii.replace(/[^\d]/g, '').replace(/^0+/, '');
  if (!digits) return '';

  // Collapse accidental duplicated Oman country code (e.g., 96896891234567 or 9680096891234567 -> 96891234567)
  if (digits.startsWith('968')) {
    const afterFirst = digits.slice(3).replace(/^0+/, '');
    if (afterFirst.startsWith('968')) {
      const innerSubscriber = afterFirst.slice(3).replace(/^0+/, '');
      if (innerSubscriber.length === 8) {
        return `968${innerSubscriber}`;
      }
    }
  }

  // Remove accidental trunk zero(s) after Oman / GCC country codes (e.g., 968091234567 -> 96891234567)
  for (const rule of GCC_TRUNK_ZERO_RULES) {
    if (digits.startsWith(rule.code)) {
      const subscriber = digits.slice(rule.code.length).replace(/^0+/, '');
      if (subscriber.length === rule.subscriberLength) {
        return `${rule.code}${subscriber}`;
      }
    }
  }

  // Default Oman country code 968 if 8-digit local number provided
  if (digits.length === 8) {
    return `968${digits}`;
  }
  return digits;
}

/**
 * Validates ITU-T E.164 international phone digit length (8 to 15 ASCII digits, no + or leading zero).
 */
export function isValidWhatsAppDigits(digits: string): boolean {
  return /^[1-9]\d{7,14}$/.test(digits);
}

/**
 * Strips unpaired UTF-16 surrogates without regex lookbehind (safe on older iOS Safari/WebViews),
 * normalizes CRLF line endings to LF, and encodes cleanly with encodeURIComponent.
 */
export function encodeWhatsAppMessage(text: string): string {
  const normalized = String(text || '').replace(/\r\n?/g, '\n');
  let clean = '';
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = i + 1 < normalized.length ? normalized.charCodeAt(i + 1) : 0;
      if (next >= 0xdc00 && next <= 0xdfff) {
        clean += normalized[i] + normalized[i + 1];
        i += 1;
      }
      continue;
    }
    if (code >= 0xdc00 && code <= 0xdfff) {
      continue;
    }
    clean += normalized[i];
  }
  return encodeURIComponent(clean);
}

export interface WhatsAppLinkSet {
  phoneDigits: string;
  encodedMessage: string;
  /** Standard short link: https://wa.me/968XXXXXXXX?text=ENCODED */
  waMeUrl: string;
  /** Direct official endpoint (avoids wa.me redirect resets on some ISPs): https://api.whatsapp.com/send?phone=...&text=... */
  apiUrl: string;
  /** Desktop browser WhatsApp Web link: https://web.whatsapp.com/send?phone=...&text=... */
  webUrl: string;
  /** Native WhatsApp mobile/desktop app deep link: whatsapp://send?phone=...&text=... */
  appUrl: string;
}

/**
 * Builds the complete set of validated official WhatsApp links for a recipient phone and message.
 * Returns null if the normalized phone is not a valid 8-15 digit international number.
 */
export function buildWhatsAppLinkSet(phone: string, message: string): WhatsAppLinkSet | null {
  const phoneDigits = sanitizeWhatsAppDigits(phone);
  if (!isValidWhatsAppDigits(phoneDigits)) {
    return null;
  }
  const encodedMessage = encodeWhatsAppMessage(message);
  return {
    phoneDigits,
    encodedMessage,
    waMeUrl: `https://wa.me/${phoneDigits}?text=${encodedMessage}`,
    apiUrl: `https://api.whatsapp.com/send?phone=${phoneDigits}&text=${encodedMessage}`,
    webUrl: `https://web.whatsapp.com/send?phone=${phoneDigits}&text=${encodedMessage}`,
    appUrl: `whatsapp://send?phone=${phoneDigits}&text=${encodedMessage}`,
  };
}

/**
 * Unified direct WhatsApp URL builder using official https://wa.me/<digits>?text=<encoded> format.
 * Automatically strips symbols/spaces/+/00/leading-0 and prepends Oman code (968) for 8-digit local numbers.
 * Returns empty string if the cleaned phone number is invalid (fewer than 8 or more than 15 digits).
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  return buildWhatsAppLinkSet(phone, message)?.waMeUrl ?? '';
}

export function buildWhatsAppApiUrl(phone: string, message: string): string {
  return buildWhatsAppLinkSet(phone, message)?.apiUrl ?? '';
}

export function buildWhatsAppWebUrl(phone: string, message: string): string {
  return buildWhatsAppLinkSet(phone, message)?.webUrl ?? '';
}

export function buildWhatsAppAppUrl(phone: string, message: string): string {
  return buildWhatsAppLinkSet(phone, message)?.appUrl ?? '';
}

export function isLikelyMobileDevice(userAgent?: string): boolean {
  const ua =
    userAgent !== undefined
      ? userAgent
      : typeof navigator !== 'undefined'
        ? navigator.userAgent || ''
        : '';
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
}

export const LAZORD_WHATSAPP_GREETING =
  'مرحباً دار LAZORD | لازورد، أود الاستفسار عن العطور والبخور.';

export function buildBrandDirectWhatsAppUrl(
  brandWhatsapp?: string,
  greeting: string = LAZORD_WHATSAPP_GREETING
): string {
  const cleaned = sanitizeWhatsAppDigits(brandWhatsapp || '');
  const target = isValidWhatsAppDigits(cleaned) ? cleaned : LAZORD_WHATSAPP_NUMBER;
  return buildWhatsAppUrl(target, greeting);
}

export function buildCustomerOrderWhatsAppUrl(
  brandWhatsapp: string,
  order: Pick<
    Order,
    | 'orderNumber'
    | 'trackingNumber'
    | 'customerName'
    | 'customerPhone'
    | 'city'
    | 'address'
    | 'items'
    | 'promoCodeUsed'
    | 'discountAmount'
    | 'finalTotal'
  >
): string {
  const cleanedBrand = sanitizeWhatsAppDigits(brandWhatsapp);
  const target = isValidWhatsAppDigits(cleanedBrand) ? cleanedBrand : LAZORD_WHATSAPP_NUMBER;
  const itemLines = order.items.map(
    (item) => `- ${item.nameAr} × ${item.quantity} (${formatOmr(item.lineTotalOmr)})`
  );

  const lines = [
    `طلب جديد من متجر LAZORD | لازورد`,
    `رقم الطلب: ${order.orderNumber}`,
    ...(order.trackingNumber ? [`رقم التتبع: ${order.trackingNumber}`] : []),
    `اسم العميل: ${order.customerName}`,
    `رقم الهاتف: ${order.customerPhone}`,
    `المحافظة والعنوان: ${order.city} - ${order.address}`,
    `المنتجات:`,
    ...itemLines,
  ];

  if (order.promoCodeUsed && order.discountAmount > 0) {
    lines.push(`الخصم (${order.promoCodeUsed}): -${formatOmr(order.discountAmount)}`);
  }

  lines.push(`السعر النهائي: ${formatOmr(order.finalTotal)}`);
  lines.push(`إيصال الدفع: تم رفع وإرفاق صورة إيصال التحويل البنكي مع الطلب.`);

  return buildWhatsAppUrl(target, lines.join('\n'));
}

export function buildOwnerStatusWhatsAppUrl(
  customerPhone: string,
  order: Pick<Order, 'customerName' | 'orderNumber' | 'trackingNumber' | 'status' | 'finalTotal'>
): string {
  const statusDetails: Record<OrderStatus, string> = {
    'قيد المراجعة': 'طلبك حالياً قيد المراجعة من قبل فريق لازورد.',
    'تم تأكيد الدفع': 'تم تأكيد استلام مبلغ التحويل البنكي بنجاح.',
    'جاري التجهيز': 'جاري تجهيز وتغليف طلبك بعناية فائقة.',
    'تم الشحن': 'تم شحن طلبك وهو الآن في طريقه إليك.',
    'تم التوصيل': 'تم توصيل طلبك بنجاح. نتمنى لك تجربة عطرية مميزة مع لازورد.',
    مرفوض: 'نعتذر، تعذر تأكيد الطلب الحالي. يرجى التواصل معنا لمراجعة تفاصيل التحويل.',
  };

  const message = [
    `أهلاً ${order.customerName}، تحية طيبة من دار LAZORD | لازورد.`,
    `تحديث حالة طلبك رقم ${order.orderNumber}:`,
    `الحالة الحالية: ${order.status}`,
    statusDetails[order.status],
    ...(order.trackingNumber ? [`رقم التتبع الخاص بك: ${order.trackingNumber}`] : []),
    `إجمالي الطلب: ${formatOmr(order.finalTotal)}`,
  ].join('\n');

  return buildWhatsAppUrl(customerPhone, message);
}

export const PAYMENT_CONFIRMED_ORDER_STATUSES: readonly OrderStatus[] = [
  'تم تأكيد الدفع',
  'جاري التجهيز',
  'تم الشحن',
  'تم التوصيل',
] as const;

export function isOrderPaymentConfirmed(status: OrderStatus): boolean {
  return (PAYMENT_CONFIRMED_ORDER_STATUSES as readonly string[]).includes(status);
}

export interface OrderConfirmationEligibilityResult {
  eligible: boolean;
  reason?: string;
  normalizedPhone: string;
  trackingNumber: string;
  orderNumber: string;
}

/**
 * Validates that an order is strictly eligible for sending the official payment confirmation message:
 * - Payment must be confirmed (not pending or rejected).
 * - Order must have a real order number and a real, distinct tracking number.
 * - Customer phone must contain at least 8 digits after normalization.
 */
export function validateOrderConfirmationEligibility(
  order: Pick<Order, 'status' | 'orderNumber' | 'trackingNumber' | 'customerPhone'>
): OrderConfirmationEligibilityResult {
  const orderNumber = String(order.orderNumber || '').trim();
  const trackingNumber = String(order.trackingNumber || '').trim();
  const normalizedPhone = sanitizeWhatsAppDigits(order.customerPhone || '');

  if (!isOrderPaymentConfirmed(order.status)) {
    return {
      eligible: false,
      reason: 'لا يمكن إرسال رسالة التأكيد قبل قبول الطلب وتأكيد الدفع.',
      normalizedPhone,
      trackingNumber,
      orderNumber,
    };
  }

  if (!orderNumber) {
    return {
      eligible: false,
      reason: 'رقم الطلب غير متوفر لهذا الطلب.',
      normalizedPhone,
      trackingNumber,
      orderNumber,
    };
  }

  if (!trackingNumber) {
    return {
      eligible: false,
      reason: 'لا يمكن إرسال رسالة التأكيد لعدم وجود رقم تتبع مرتبط بهذا الطلب.',
      normalizedPhone,
      trackingNumber,
      orderNumber,
    };
  }

  if (trackingNumber.toUpperCase() === orderNumber.toUpperCase()) {
    return {
      eligible: false,
      reason: 'رقم التتبع مطابق لرقم الطلب؛ يرجى التأكد من وجود رقم تتبع مستقل قبل الإرسال.',
      normalizedPhone,
      trackingNumber,
      orderNumber,
    };
  }

  if (!isValidWhatsAppDigits(normalizedPhone)) {
    return {
      eligible: false,
      reason: 'رقم هاتف العميل المسجل غير صالح لفتح محادثة واتساب (يجب أن يتكون من 8 إلى 15 رقمًا دوليًا).',
      normalizedPhone,
      trackingNumber,
      orderNumber,
    };
  }

  return {
    eligible: true,
    normalizedPhone,
    trackingNumber,
    orderNumber,
  };
}

/**
 * Builds the official LAZORD order confirmation message using the exact fixed Arabic template.
 * Always inserts the order's actual trackingNumber and orderNumber without substituting or inventing values.
 */
export function formatOrderConfirmationMessage(
  order: Pick<Order, 'orderNumber' | 'trackingNumber'>
): string {
  const trackingNumber = String(order.trackingNumber || '').trim();
  const orderNumber = String(order.orderNumber || '').trim();

  return [
    'تم قبول طلبك بنجاح، إليك بيانات طلبك. قم بنسخ رقم التتبع لتتمكن من متابعة طلبك لحظة بلحظة.',
    '',
    `1. رقم التتبع: ${trackingNumber}`,
    `2. رقم الطلب: ${orderNumber}`,
    '',
    'شاكرين لكم دعمكم وثقتكم بنا،',
    '',
    'لازورد للعطور LAZORD',
  ].join('\n');
}

/**
 * Returns the complete validated set of official WhatsApp links (wa.me, api.whatsapp.com,
 * web.whatsapp.com, and whatsapp://) pre-filled with the official confirmation message,
 * or null if the order fails eligibility checks.
 */
export function buildOrderConfirmationWhatsAppLinks(
  order: Pick<Order, 'status' | 'orderNumber' | 'trackingNumber' | 'customerPhone'>
): WhatsAppLinkSet | null {
  const check = validateOrderConfirmationEligibility(order);
  if (!check.eligible) {
    return null;
  }
  const message = formatOrderConfirmationMessage({
    orderNumber: check.orderNumber,
    trackingNumber: check.trackingNumber,
  });
  return buildWhatsAppLinkSet(check.normalizedPhone, message);
}

/**
 * Returns the official wa.me click-to-chat URL pre-filled with the official confirmation message
 * (https://wa.me/968XXXXXXXX?text=ENCODED_MESSAGE), or an empty string if ineligible.
 */
export function buildOrderConfirmationWhatsAppUrl(
  order: Pick<Order, 'status' | 'orderNumber' | 'trackingNumber' | 'customerPhone'>
): string {
  return buildOrderConfirmationWhatsAppLinks(order)?.waMeUrl ?? '';
}

export interface CheckoutValidationInput {
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  receiptImageUrl: string;
  itemCount: number;
}

export function validateCheckoutInput(input: CheckoutValidationInput): string | null {
  if (input.itemCount <= 0) {
    return 'سلة التسوق فارغة، يرجى إضافة منتج واحد على الأقل.';
  }
  if (input.customerName.trim().length < 2) {
    return 'يرجى إدخال الاسم الكامل بشكل صحيح.';
  }
  const phoneDigits = sanitizeWhatsAppDigits(input.customerPhone);
  if (!isValidWhatsAppDigits(phoneDigits)) {
    return 'يرجى إدخال رقم هاتف صحيح للتواصل.';
  }
  if (!OMAN_GOVERNORATES.includes(input.city.trim() as (typeof OMAN_GOVERNORATES)[number])) {
    return 'يرجى اختيار المحافظة داخل سلطنة عُمان.';
  }
  if (input.address.trim().length < 4) {
    return 'يرجى إدخال الولاية والمنطقة وتفاصيل العنوان.';
  }
  if (!input.receiptImageUrl.trim()) {
    return 'يرجى رفع صورة إيصال التحويل البنكي قبل تأكيد الطلب.';
  }
  return null;
}
