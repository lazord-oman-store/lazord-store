import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LAZORD_WHATSAPP_DIRECT_URL,
  LAZORD_WHATSAPP_MESSAGE_LINK,
  buildBrandDirectWhatsAppUrl,
  buildCustomerOrderWhatsAppUrl,
  buildOrderConfirmationWhatsAppLinks,
  buildOrderConfirmationWhatsAppUrl,
  buildOwnerStatusWhatsAppUrl,
  buildWhatsAppApiUrl,
  buildWhatsAppAppUrl,
  buildWhatsAppLinkSet,
  buildWhatsAppUrl,
  buildWhatsAppWebUrl,
  calculateCartTotals,
  computeStoreAnalytics,
  encodeWhatsAppMessage,
  formatCustomerOrderWhatsAppMessage,
  formatOmr,
  formatOrderConfirmationMessage,
  formatOrderDateTimeMuscat,
  generateNextOrderNumber,
  generateUniqueTrackingNumber,
  isLikelyMobileDevice,
  isOrderPaymentConfirmed,
  isProductOutOfStock,
  isValidWhatsAppDigits,
  resolveOrderTimestampSource,
  sanitizeWhatsAppDigits,
  sortOrdersByCreatedAt,
  validateCheckoutInput,
  validateOrderConfirmationEligibility,
} from './storeLogic';
import type { Product, PromoCode } from '../types/store';

const samplePerfume: Product = {
  id: 'prod-1',
  nameAr: 'عطر عود السلاطين',
  category: 'perfume',
  notesAr: 'عود كمبودي، زعفران، عنبر',
  sizeLabel: '100 مل',
  priceOmr: 32,
  imageUrl: '/src/assets/images/perfume_royal_oud_1795258094810.jpg',
  createdAt: '2026-11-01T10:00:00.000Z',
};

const sampleBukhoor: Product = {
  id: 'prod-2',
  nameAr: 'بخور لازورد الملكي',
  category: 'bukhoor',
  notesAr: 'دقة عود طبيعي، مسك أبيض',
  sizeLabel: '50 جم',
  priceOmr: 18.5,
  imageUrl: '/src/assets/images/bukhoor_royal_charcoal_1795258094434.jpg',
  createdAt: '2026-11-01T10:00:00.000Z',
};

test('generateNextOrderNumber strictly increments and avoids duplicates', () => {
  assert.equal(generateNextOrderNumber([]), 'LZD-1001');
  assert.equal(generateNextOrderNumber(['LZD-1001', 'LZD-1002']), 'LZD-1003');
  assert.equal(generateNextOrderNumber(['LZD-1005', 'LZD-1002', 'INVALID']), 'LZD-1006');
});

test('generateUniqueTrackingNumber produces TRK-LZD-XXXXX without collisions', () => {
  let seq = 0;
  const mockRand = () => {
    seq += 1;
    // First attempt collides with existing TRK-LZD-10000, second succeeds
    return seq === 1 ? 0 : 0.5;
  };
  const existing = new Set(['TRK-LZD-10000']);
  const generated = generateUniqueTrackingNumber(existing, mockRand);
  assert.equal(generated, 'TRK-LZD-55000');
  assert.notEqual(generated, 'TRK-LZD-10000');
  assert.match(generated, /^TRK-LZD-\d{5}$/);
});

test('calculateCartTotals handles percentage and fixed OMR promo codes accurately', () => {
  const items = [
    { product: samplePerfume, quantity: 1 },
    { product: sampleBukhoor, quantity: 2 },
  ];
  // 32 + 37 = 69 OMR
  const noPromo = calculateCartTotals(items, null);
  assert.equal(noPromo.originalSubtotal, 69);
  assert.equal(noPromo.discountAmount, 0);
  assert.equal(noPromo.finalTotal, 69);

  const pctPromo: PromoCode = {
    id: 'p1',
    code: 'LAZORD15',
    discountType: 'percentage',
    value: 15,
    active: true,
    createdAt: '2026-11-01T00:00:00.000Z',
  };
  const withPct = calculateCartTotals(items, pctPromo);
  assert.equal(withPct.originalSubtotal, 69);
  assert.equal(withPct.discountAmount, 10.35);
  assert.equal(withPct.finalTotal, 58.65);

  const fixedOverSubtotal: PromoCode = {
    id: 'p2',
    code: 'VIP100',
    discountType: 'fixed',
    value: 100,
    active: true,
    createdAt: '2026-11-01T00:00:00.000Z',
  };
  const clamped = calculateCartTotals(items, fixedOverSubtotal);
  assert.equal(clamped.discountAmount, 69);
  assert.equal(clamped.finalTotal, 0);

  const inactivePromo: PromoCode = { ...pctPromo, active: false };
  const inactiveResult = calculateCartTotals(items, inactivePromo);
  assert.equal(inactiveResult.discountAmount, 0);
  assert.equal(inactiveResult.appliedCode, null);
});

test('computeStoreAnalytics starts at zero and counts all non-rejected orders in revenue and order count', () => {
  const zeroBaseline = computeStoreAnalytics([], 0);
  assert.deepEqual(zeroBaseline, {
    totalSalesRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalStoreVisits: 0,
  });

  const pendingOnly = computeStoreAnalytics(
    [{ finalTotal: 34.0, status: 'قيد المراجعة' }],
    5
  );
  assert.deepEqual(pendingOnly, {
    totalSalesRevenue: 34.0,
    totalOrders: 1,
    pendingOrders: 1,
    totalStoreVisits: 5,
  });

  const mixed = computeStoreAnalytics(
    [
      { finalTotal: 45.5, status: 'تم تأكيد الدفع' },
      { finalTotal: 18.0, status: 'جاري التجهيز' },
      { finalTotal: 22.0, status: 'قيد المراجعة' },
      { finalTotal: 99.0, status: 'مرفوض' },
    ],
    14
  );
  assert.equal(mixed.totalOrders, 3);
  assert.equal(mixed.pendingOrders, 1);
  assert.equal(mixed.totalSalesRevenue, 85.5);
  assert.equal(mixed.totalStoreVisits, 14);
});

test('formatOrderDateTimeMuscat formats Oman Asia/Muscat (UTC+4) date, weekday, time, and morning/evening period cleanly', () => {
  // 2026-12-03T03:45:00.000Z => 07:45 AM in Muscat (UTC+4) on Thursday 3 December 2026
  const morning = formatOrderDateTimeMuscat('2026-12-03T03:45:00.000Z');
  assert.equal(morning.isValid, true);
  assert.equal(morning.dateLabel, '3 ديسمبر 2026');
  assert.equal(morning.fullDateAr, 'الخميس، 3 ديسمبر 2026');
  assert.equal(morning.timeLabel, '07:45 صباحًا');
  assert.equal(morning.muscatDateKey, '2026-12-03');
  assert.equal(morning.periodAr, 'صباحًا');

  // 2026-12-03T17:15:00.000Z => 09:15 PM in Muscat (UTC+4) on Thursday 3 December 2026
  const evening = formatOrderDateTimeMuscat('2026-12-03T17:15:00.000Z');
  assert.equal(evening.isValid, true);
  assert.equal(evening.fullDateAr, 'الخميس، 3 ديسمبر 2026');
  assert.equal(evening.timeLabel, '09:15 مساءً');
  assert.equal(evening.periodAr, 'مساءً');

  // 2026-12-02T20:15:00.000Z => 00:15 AM next calendar day (3 December 2026) in Muscat (UTC+4)
  const afterMidnightMuscat = formatOrderDateTimeMuscat('2026-12-02T20:15:00.000Z');
  assert.equal(afterMidnightMuscat.dateLabel, '3 ديسمبر 2026');
  assert.equal(afterMidnightMuscat.fullDateAr, 'الخميس، 3 ديسمبر 2026');
  assert.equal(afterMidnightMuscat.timeLabel, '12:15 صباحًا');
  assert.equal(afterMidnightMuscat.muscatDateKey, '2026-12-03');

  // Legacy/missing timestamp handling
  const missing = formatOrderDateTimeMuscat('');
  assert.equal(missing.isValid, false);
  assert.equal(missing.fullDateAr, 'تاريخ غير مسجل');
  assert.equal(missing.timeLabel, 'وقت غير مسجل');

  assert.equal(
    resolveOrderTimestampSource({
      createdAt: '2026-12-03T05:00:00.000Z',
      updatedAt: '2026-12-04T09:00:00.000Z',
    }),
    '2026-12-03T05:00:00.000Z'
  );
  assert.equal(
    resolveOrderTimestampSource({
      createdAt: '',
      updatedAt: '2026-12-01T09:00:00.000Z',
    }),
    '2026-12-01T09:00:00.000Z'
  );
});

test('sortOrdersByCreatedAt orders from newest to oldest by default and supports oldest first', () => {
  const unsorted = [
    { id: 'old', createdAt: '2026-12-01T10:00:00.000Z' },
    { id: 'newest', createdAt: '2026-12-03T15:00:00.000Z' },
    { id: 'mid', createdAt: '2026-12-02T12:00:00.000Z' },
  ];
  assert.deepEqual(
    sortOrdersByCreatedAt(unsorted).map((o) => o.id),
    ['newest', 'mid', 'old']
  );
  assert.deepEqual(
    sortOrdersByCreatedAt(unsorted, 'oldest').map((o) => o.id),
    ['old', 'mid', 'newest']
  );
});

test('formatOmr formats 3 decimal places with ر.ع', () => {
  assert.equal(formatOmr(24.5), '24.500 ر.ع');
});

test('sanitizeWhatsAppDigits normalizes leading zeros, +, spaces, Arabic digits, and Oman 968 prefix', () => {
  assert.equal(sanitizeWhatsAppDigits('98765432'), '96898765432');
  assert.equal(sanitizeWhatsAppDigits('098765432'), '96898765432');
  assert.equal(sanitizeWhatsAppDigits('+968 9876-5432'), '96898765432');
  assert.equal(sanitizeWhatsAppDigits('00968 9876 5432'), '96898765432');
  assert.equal(sanitizeWhatsAppDigits('968098765432'), '96898765432');
  assert.equal(sanitizeWhatsAppDigits('+968 0098765432'), '96898765432');
  assert.equal(sanitizeWhatsAppDigits('٩٨٧٦٥٤٣٢'), '96898765432');
  assert.equal(sanitizeWhatsAppDigits('00971 50 123 4567'), '971501234567');
  assert.equal(sanitizeWhatsAppDigits('   '), '');
});

test('buildWhatsAppUrl unified helper encodes text cleanly and rejects invalid numbers', () => {
  const direct = buildWhatsAppUrl('+968 7911-5527', 'مرحباً لازورد!');
  assert.equal(
    direct,
    `https://wa.me/96879115527?text=${encodeURIComponent('مرحباً لازورد!')}`
  );
  const local = buildWhatsAppUrl('091234567', 'تحديث الطلب');
  assert.equal(local, `https://wa.me/96891234567?text=${encodeURIComponent('تحديث الطلب')}`);
  assert.equal(buildWhatsAppUrl('12345', 'مرحباً'), '');
  assert.equal(buildWhatsAppUrl('', 'مرحباً'), '');
});

test('LAZORD_WHATSAPP_DIRECT_URL and formatCustomerOrderWhatsAppMessage match exact requested storefront template', () => {
  assert.equal(LAZORD_WHATSAPP_DIRECT_URL, 'https://api.whatsapp.com/send?phone=96879115527');
  assert.equal(LAZORD_WHATSAPP_MESSAGE_LINK, 'https://wa.me/message/W6HN5EKAT2GLK1');
  assert.ok(!LAZORD_WHATSAPP_MESSAGE_LINK.includes('?text='));

  const formatted = formatCustomerOrderWhatsAppMessage({
    finalTotal: 69,
    items: [
      {
        productId: 'prod-1',
        nameAr: 'عطر عود السلاطين',
        category: 'perfume',
        sizeLabel: '100 مل',
        unitPriceOmr: 32,
        quantity: 1,
        lineTotalOmr: 32,
      },
      {
        productId: 'prod-2',
        nameAr: 'بخور لازورد الملكي',
        category: 'bukhoor',
        sizeLabel: '50 جم',
        unitPriceOmr: 18.5,
        quantity: 2,
        lineTotalOmr: 37,
      },
    ],
  });

  assert.equal(
    formatted,
    [
      'شكراً لك على دعمك لبراند لازورد للعطور',
      '',
      'تفاصيل الطلب:',
      '- عطر عود السلاطين (الكمية: 1 × 32.000 ر.ع)',
      '- بخور لازورد الملكي (الكمية: 2 × 18.500 ر.ع)',
      'السعر الكلي: 69.000 ر.ع',
    ].join('\n')
  );
});

test('WhatsApp URL builders use official wa.me format and handle malformed or empty inputs safely', () => {
  const blankDirectUrl = buildBrandDirectWhatsAppUrl('   ');
  assert.ok(blankDirectUrl.startsWith('https://wa.me/96879115527?text='));
  assert.ok(decodeURIComponent(blankDirectUrl).includes('LAZORD | لازورد'));

  const intlDirectUrl = buildBrandDirectWhatsAppUrl('+968 7911 5527');
  assert.ok(intlDirectUrl.startsWith('https://wa.me/96879115527?text='));
  assert.ok(!intlDirectUrl.includes('api.whatsapp.com'));

  const baseOrder = {
    orderNumber: 'LZD-1003',
    trackingNumber: 'TRK-LZD-44210',
    customerName: 'أحمد الحارثي',
    customerPhone: '91234567',
    finalTotal: 29.75,
    city: 'محافظة مسقط',
    address: 'القرم، شارع 14',
    promoCodeUsed: 'LAZORD15',
    discountAmount: 5.25,
    items: [
      {
        productId: 'prod-1',
        nameAr: 'عود لازورد الملكي',
        category: 'perfume' as const,
        sizeLabel: '100 مل',
        unitPriceOmr: 35,
        quantity: 1,
        lineTotalOmr: 35,
      },
    ],
  };

  const customerUrl = buildCustomerOrderWhatsAppUrl('96879115527', baseOrder);
  assert.ok(customerUrl.startsWith('https://wa.me/96879115527?text='));
  assert.ok(!customerUrl.includes('api.whatsapp.com'));
  const decodedCustomer = decodeURIComponent(customerUrl);
  assert.ok(decodedCustomer.includes('LAZORD | لازورد'));
  assert.ok(decodedCustomer.includes('LZD-1003'));
  assert.ok(decodedCustomer.includes('TRK-LZD-44210'));
  assert.ok(decodedCustomer.includes('91234567'));
  assert.ok(decodedCustomer.includes('عود لازورد الملكي'));
  assert.ok(decodedCustomer.includes('إيصال'));

  // Blank or invalid brand number falls back cleanly to 96879115527
  const fallbackCustomerUrl = buildCustomerOrderWhatsAppUrl('   ', baseOrder);
  assert.ok(fallbackCustomerUrl.startsWith('https://wa.me/96879115527?text='));

  const ownerUrl = buildOwnerStatusWhatsAppUrl('098765432', {
    customerName: 'سارة البلوشي',
    orderNumber: 'LZD-1002',
    trackingNumber: 'TRK-LZD-73194',
    status: 'تم الشحن',
    finalTotal: 34.0,
  });
  assert.ok(ownerUrl.startsWith('https://wa.me/96898765432?text='));
  assert.ok(!ownerUrl.includes('api.whatsapp.com'));
  assert.ok(decodeURIComponent(ownerUrl).includes('تم الشحن'));

  const ownerIntlUrl = buildOwnerStatusWhatsAppUrl('+968 9123-4567', {
    customerName: 'سارة البلوشي',
    orderNumber: 'LZD-1002',
    trackingNumber: 'TRK-LZD-73194',
    status: 'تم الشحن',
    finalTotal: 34.0,
  });
  assert.ok(ownerIntlUrl.startsWith('https://wa.me/96891234567?text='));

  // Invalid short customer phone returns empty string instead of broken wa.me/?text=
  assert.equal(
    buildOwnerStatusWhatsAppUrl('123', {
      customerName: 'سارة',
      orderNumber: 'LZD-1002',
      trackingNumber: 'TRK-LZD-73194',
      status: 'تم الشحن',
      finalTotal: 34.0,
    }),
    ''
  );
});

test('validateCheckoutInput requires receipt image, Oman governorate, and valid customer fields', () => {
  const missingReceipt = validateCheckoutInput({
    customerName: 'خالد المعمري',
    customerPhone: '91234567',
    city: 'محافظة مسقط',
    address: 'الخوير شارع 33',
    receiptImageUrl: '',
    itemCount: 1,
  });
  assert.ok(missingReceipt && missingReceipt.includes('إيصال'));

  const invalidGov = validateCheckoutInput({
    customerName: 'خالد المعمري',
    customerPhone: '91234567',
    city: 'دبي',
    address: 'شارع الشيخ زايد',
    receiptImageUrl: '/api/uploads/sample.png',
    itemCount: 1,
  });
  assert.ok(invalidGov && invalidGov.includes('المحافظة'));

  const valid = validateCheckoutInput({
    customerName: 'خالد المعمري',
    customerPhone: '91234567',
    city: 'محافظة مسقط',
    address: 'الخوير شارع 33',
    receiptImageUrl: '/api/uploads/sample.png',
    itemCount: 1,
  });
  assert.equal(valid, null);
});

test('isProductOutOfStock handles missing, false, and true states safely', () => {
  assert.equal(isProductOutOfStock(undefined), false);
  assert.equal(isProductOutOfStock(null), false);
  assert.equal(isProductOutOfStock({}), false);
  assert.equal(isProductOutOfStock({ outOfStock: false }), false);
  assert.equal(isProductOutOfStock({ outOfStock: true }), true);
});

test('formatOrderConfirmationMessage produces exact official LAZORD Arabic template with tracking and order numbers', () => {
  const text = formatOrderConfirmationMessage({
    trackingNumber: 'TRK-LZD-48291',
    orderNumber: 'LZD-1042',
  });

  assert.equal(
    text,
    [
      'تم قبول طلبك بنجاح، إليك بيانات طلبك. قم بنسخ رقم التتبع لتتمكن من متابعة طلبك لحظة بلحظة.',
      '',
      '1. رقم التتبع: TRK-LZD-48291',
      '2. رقم الطلب: LZD-1042',
      '',
      'شاكرين لكم دعمكم وثقتكم بنا،',
      '',
      'لازورد للعطور LAZORD',
    ].join('\n')
  );
});

test('order confirmation eligibility blocks unconfirmed, rejected, missing/duplicate tracking, and invalid phone orders', () => {
  assert.equal(isOrderPaymentConfirmed('قيد المراجعة'), false);
  assert.equal(isOrderPaymentConfirmed('مرفوض'), false);
  assert.equal(isOrderPaymentConfirmed('تم تأكيد الدفع'), true);
  assert.equal(isOrderPaymentConfirmed('جاري التجهيز'), true);
  assert.equal(isOrderPaymentConfirmed('تم الشحن'), true);
  assert.equal(isOrderPaymentConfirmed('تم التوصيل'), true);

  const pendingCheck = validateOrderConfirmationEligibility({
    status: 'قيد المراجعة',
    orderNumber: 'LZD-1001',
    trackingNumber: 'TRK-LZD-12345',
    customerPhone: '91234567',
  });
  assert.equal(pendingCheck.eligible, false);
  assert.equal(
    buildOrderConfirmationWhatsAppUrl({
      status: 'قيد المراجعة',
      orderNumber: 'LZD-1001',
      trackingNumber: 'TRK-LZD-12345',
      customerPhone: '91234567',
    }),
    ''
  );

  const rejectedCheck = validateOrderConfirmationEligibility({
    status: 'مرفوض',
    orderNumber: 'LZD-1001',
    trackingNumber: 'TRK-LZD-12345',
    customerPhone: '91234567',
  });
  assert.equal(rejectedCheck.eligible, false);

  const missingTracking = validateOrderConfirmationEligibility({
    status: 'تم تأكيد الدفع',
    orderNumber: 'LZD-1001',
    trackingNumber: '   ',
    customerPhone: '91234567',
  });
  assert.equal(missingTracking.eligible, false);

  const duplicateTracking = validateOrderConfirmationEligibility({
    status: 'تم تأكيد الدفع',
    orderNumber: 'LZD-1001',
    trackingNumber: 'lzd-1001',
    customerPhone: '91234567',
  });
  assert.equal(duplicateTracking.eligible, false);

  const invalidPhone = validateOrderConfirmationEligibility({
    status: 'تم تأكيد الدفع',
    orderNumber: 'LZD-1001',
    trackingNumber: 'TRK-LZD-12345',
    customerPhone: '1234',
  });
  assert.equal(invalidPhone.eligible, false);

  const validUrl = buildOrderConfirmationWhatsAppUrl({
    status: 'تم تأكيد الدفع',
    orderNumber: 'LZD-1001',
    trackingNumber: 'TRK-LZD-12345',
    customerPhone: '091234567',
  });
  assert.ok(validUrl.startsWith('https://wa.me/96891234567?text='));
  const decoded = decodeURIComponent(validUrl.split('?text=')[1] || '');
  assert.equal(
    decoded,
    formatOrderConfirmationMessage({
      orderNumber: 'LZD-1001',
      trackingNumber: 'TRK-LZD-12345',
    })
  );
});

test('WhatsApp phone sanitizer, E.164 validator, encoder, and multi-channel link builders handle all formats cleanly', () => {
  // Duplicated Oman country code, bidi marks, NBSP, Arabic digits, and GCC trunk zeros
  assert.equal(sanitizeWhatsAppDigits('96896891234567'), '96891234567');
  assert.equal(sanitizeWhatsAppDigits('+968 00968 9123-4567'), '96891234567');
  assert.equal(sanitizeWhatsAppDigits('\u200E+968\u00A09123\u200F4567'), '96891234567');
  assert.equal(sanitizeWhatsAppDigits('٠٠٩٦٨ ٠٩١٢٣٤٥٦٧'), '96891234567');
  assert.equal(sanitizeWhatsAppDigits('+971 050 123 4567'), '971501234567');
  assert.equal(sanitizeWhatsAppDigits('+966 055 123 4567'), '966551234567');
  assert.equal(sanitizeWhatsAppDigits('+974 033123456'), '97433123456');

  // Strict E.164 8-15 digit validation (no +, spaces, or leading zero)
  assert.equal(isValidWhatsAppDigits('96891234567'), true);
  assert.equal(isValidWhatsAppDigits('+96891234567'), false);
  assert.equal(isValidWhatsAppDigits('096891234567'), false);
  assert.equal(isValidWhatsAppDigits('1234567'), false);
  assert.equal(isValidWhatsAppDigits('968123456789012345'), false);

  // Overlong phone rejected cleanly across link builders & eligibility
  assert.equal(buildWhatsAppLinkSet('968123456789012345', 'مرحباً'), null);
  assert.equal(
    validateOrderConfirmationEligibility({
      status: 'تم تأكيد الدفع',
      orderNumber: 'LZD-1001',
      trackingNumber: 'TRK-LZD-12345',
      customerPhone: '968123456789012345',
    }).eligible,
    false
  );

  // Safe CRLF normalization + lone surrogate removal while keeping valid UTF-16 pairs
  const loneHigh = String.fromCharCode(0xd83d);
  const loneLow = String.fromCharCode(0xdca9);
  const validPair = String.fromCharCode(0xd83c, 0xdf1f); // 🌟
  const encodedClean = encodeWhatsAppMessage(
    `سطر 1\r\nسطر 2 ${loneHigh} ${validPair} نهاية ${loneLow}`
  );
  assert.equal(decodeURIComponent(encodedClean), `سطر 1\nسطر 2  ${validPair} نهاية `);

  // Complete link set for confirmed Omani order with +, spaces, dash, and accidental trunk 0
  const omaniLinks = buildOrderConfirmationWhatsAppLinks({
    status: 'تم تأكيد الدفع',
    orderNumber: 'LZD-1099',
    trackingNumber: 'TRK-LZD-77654',
    customerPhone: '+968 09876-5432',
  });
  assert.ok(omaniLinks);
  const expectedMsg = formatOrderConfirmationMessage({
    orderNumber: 'LZD-1099',
    trackingNumber: 'TRK-LZD-77654',
  });
  const expectedEncoded = encodeURIComponent(expectedMsg);

  assert.equal(omaniLinks.phoneDigits, '96898765432');
  assert.equal(omaniLinks.waMeUrl, `https://wa.me/96898765432?text=${expectedEncoded}`);
  assert.equal(
    omaniLinks.apiUrl,
    `https://api.whatsapp.com/send?phone=96898765432&text=${expectedEncoded}`
  );
  assert.equal(
    omaniLinks.webUrl,
    `https://web.whatsapp.com/send?phone=96898765432&text=${expectedEncoded}`
  );
  assert.equal(
    omaniLinks.appUrl,
    `whatsapp://send?phone=96898765432&text=${expectedEncoded}`
  );
  assert.equal(buildWhatsAppApiUrl('98765432', expectedMsg), omaniLinks.apiUrl);
  assert.equal(buildWhatsAppWebUrl('98765432', expectedMsg), omaniLinks.webUrl);
  assert.equal(buildWhatsAppAppUrl('98765432', expectedMsg), omaniLinks.appUrl);

  // Confirm no +, spaces, or extra leading zeros appear in phone path/param
  assert.match(omaniLinks.waMeUrl, /^https:\/\/wa\.me\/968\d{8}\?text=/);
  assert.match(omaniLinks.apiUrl, /^https:\/\/api\.whatsapp\.com\/send\?phone=968\d{8}&text=/);
  assert.match(omaniLinks.webUrl, /^https:\/\/web\.whatsapp\.com\/send\?phone=968\d{8}&text=/);
  assert.match(omaniLinks.appUrl, /^whatsapp:\/\/send\?phone=968\d{8}&text=/);

  // Ineligible order returns null link set
  assert.equal(
    buildOrderConfirmationWhatsAppLinks({
      status: 'قيد المراجعة',
      orderNumber: 'LZD-1099',
      trackingNumber: 'TRK-LZD-77654',
      customerPhone: '98765432',
    }),
    null
  );

  // Device detection helper
  assert.equal(
    isLikelyMobileDevice(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'
    ),
    true
  );
  assert.equal(
    isLikelyMobileDevice(
      'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Mobile Safari/537.36'
    ),
    true
  );
  assert.equal(
    isLikelyMobileDevice(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36'
    ),
    false
  );
});
