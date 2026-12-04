import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Hash,
  Link2,
  MapPin,
  Monitor,
  PackageCheck,
  Phone,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import {
  buildOrderConfirmationWhatsAppLinks,
  formatOrderConfirmationMessage,
  formatOrderDateTimeMuscat,
  isLikelyMobileDevice,
  validateOrderConfirmationEligibility,
} from '../lib/storeLogic';
import type { Order } from '../types/store';
import { WhatsAppIcon } from './WhatsAppIcon';

interface OrderConfirmationMessageModalProps {
  order: Order | null;
  recordingOpened?: boolean;
  onMarkLinkOpened: (order: Order) => void;
  onClose: () => void;
}

type CopyTarget = 'message' | 'tracking' | 'orderNumber' | 'phone' | null;
type WhatsAppChannel = 'api' | 'web' | 'app' | 'wame';

const CHANNEL_LABEL_AR: Record<WhatsAppChannel, string> = {
  api: 'واتساب المباشر',
  web: 'واتساب ويب',
  app: 'تطبيق واتساب',
  wame: 'رابط wa.me',
};

function isSafeWhatsAppHref(url: string, channel: WhatsAppChannel): boolean {
  if (!url) return false;
  switch (channel) {
    case 'api':
      return url.startsWith('https://api.whatsapp.com/send?phone=');
    case 'web':
      return url.startsWith('https://web.whatsapp.com/send?phone=');
    case 'wame':
      return url.startsWith('https://wa.me/');
    case 'app':
      return url.startsWith('whatsapp://send?phone=');
    default:
      return false;
  }
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to textarea selection in restricted iframe contexts
    }
  }
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  textarea.style.top = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return ok;
}

export function OrderConfirmationMessageModal({
  order,
  recordingOpened = false,
  onMarkLinkOpened,
  onClose,
}: OrderConfirmationMessageModalProps) {
  const [copiedTarget, setCopiedTarget] = useState<CopyTarget>(null);
  const [copyError, setCopyError] = useState(false);
  const [openedChannel, setOpenedChannel] = useState<WhatsAppChannel | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const isMobile = useMemo(() => isLikelyMobileDevice(), []);

  useEffect(() => {
    setCopiedTarget(null);
    setCopyError(false);
    setOpenedChannel(null);
  }, [order?.id]);

  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!order) return null;

  const eligibility = validateOrderConfirmationEligibility(order);
  const hasRealTracking =
    eligibility.trackingNumber.length > 0 &&
    eligibility.trackingNumber.toUpperCase() !== eligibility.orderNumber.toUpperCase();
  const messageText = formatOrderConfirmationMessage({
    orderNumber: eligibility.orderNumber,
    trackingNumber: hasRealTracking ? eligibility.trackingNumber : '',
  });
  const whatsappLinks = eligibility.eligible ? buildOrderConfirmationWhatsAppLinks(order) : null;
  const copyablePhone = eligibility.normalizedPhone || String(order.customerPhone || '').trim();
  const openedAtFormatted = order.confirmationLinkOpenedAt
    ? formatOrderDateTimeMuscat(order.confirmationLinkOpenedAt)
    : null;
  const linkWasOpened = Boolean(order.confirmationLinkOpenedAt) || openedChannel !== null;

  const handleCopy = async (target: Exclude<CopyTarget, null>, value: string) => {
    const ok = await copyToClipboard(value);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    if (ok) {
      setCopyError(false);
      setCopiedTarget(target);
      copyTimerRef.current = window.setTimeout(() => setCopiedTarget(null), 2200);
    } else {
      setCopiedTarget(null);
      setCopyError(true);
      copyTimerRef.current = window.setTimeout(() => setCopyError(false), 3000);
    }
  };

  const handleOpenChannel = (channel: WhatsAppChannel, href: string) => {
    if (!eligibility.eligible || !isSafeWhatsAppHref(href, channel)) return;
    setOpenedChannel(channel);
    onMarkLinkOpened(order);
  };

  const primaryHref = whatsappLinks?.apiUrl ?? '';
  const hasValidPrimary = Boolean(whatsappLinks && isSafeWhatsAppHref(primaryHref, 'api'));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-confirmation-modal-title"
      data-testid="order-confirmation-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/75 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl max-h-[94dvh] flex flex-col bg-[#141311] text-[#FAF8F4] border border-[#B59449]/45 rounded-2xl overflow-hidden shadow-2xl">
        {/* Luxury gold top hairline */}
        <div
          className="h-1 w-full bg-gradient-to-l from-[#8E6F2D] via-[#E5C983] to-[#8E6F2D] shrink-0"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="px-4 sm:px-5 py-3 bg-[#141311] border-b border-[#2C271F] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#B59449]/15 border border-[#B59449]/50 text-[#E5C983] flex items-center justify-center shrink-0">
              <WhatsAppIcon className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3
                id="order-confirmation-modal-title"
                className="text-sm sm:text-base font-bold text-[#FAF8F4] truncate"
              >
                إرسال تأكيد الطلب للعميل
              </h3>
              <p className="text-xs text-[#C7BFA9] truncate">
                لازورد للعطور LAZORD ·{' '}
                <span className="text-[#E5C983] font-medium">{order.status}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة إرسال تأكيد الطلب"
            className="p-2 min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg text-[#C7BFA9] hover:text-white hover:bg-white/5 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-3.5 sm:px-5 sm:py-3.5 bg-[#191714] overflow-y-auto overscroll-contain space-y-2.5">
          {/* Customer Recipient Verification Strip + Copy Phone Button */}
          <div className="rounded-xl bg-[#12100E] border border-[#2F2A22] px-3.5 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-wide text-[#D4B774] truncate">
                بيانات العميل المستلم (صيغة دولية جاهزة لواتساب)
              </p>
              <button
                type="button"
                disabled={!copyablePhone}
                onClick={() => void handleCopy('phone', copyablePhone)}
                data-testid="copy-confirmation-phone-btn"
                aria-label={`نسخ رقم العميل ${copyablePhone}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-lg bg-[#B59449]/15 hover:bg-[#B59449]/25 disabled:opacity-40 border border-[#B59449]/40 text-[#E5C983] text-[11px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {copiedTarget === 'phone' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">تم نسخ الرقم</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>نسخ رقم العميل</span>
                  </>
                )}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <User className="w-3.5 h-3.5 text-[#B59449] shrink-0" aria-hidden="true" />
                <span
                  data-testid="confirmation-customer-name"
                  className="font-semibold text-[#FAF8F4] truncate"
                >
                  {order.customerName}
                </span>
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <Phone className="w-3.5 h-3.5 text-[#B59449] shrink-0" aria-hidden="true" />
                <span
                  dir="ltr"
                  data-testid="confirmation-customer-phone"
                  className="font-mono font-semibold text-[#FAF8F4] tabular-nums truncate"
                >
                  {eligibility.normalizedPhone
                    ? eligibility.normalizedPhone
                    : order.customerPhone || 'غير متوفر'}
                </span>
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#B59449] shrink-0" aria-hidden="true" />
                <span className="text-[#D6CFC2] truncate">{order.city}</span>
              </div>
            </div>
          </div>

          {/* Prominent Tracking Number & Order Number Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Tracking Number */}
            <div className="rounded-xl bg-gradient-to-b from-[#211D16] to-[#15130F] border border-[#B59449]/50 px-3.5 py-2.5 flex items-center justify-between gap-2.5">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#D4B774]">
                  <PackageCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>رقم التتبع</span>
                </div>
                <p
                  dir="ltr"
                  data-testid="confirmation-tracking-number"
                  className="font-mono text-sm sm:text-base font-bold text-[#E5C983] tabular-nums truncate text-right"
                >
                  {hasRealTracking ? eligibility.trackingNumber : 'غير مرتبط'}
                </p>
              </div>
              <button
                type="button"
                disabled={!hasRealTracking}
                onClick={() => void handleCopy('tracking', eligibility.trackingNumber)}
                data-testid="copy-confirmation-tracking-btn"
                aria-label={`نسخ رقم التتبع ${eligibility.trackingNumber}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#B59449]/15 hover:bg-[#B59449]/25 disabled:opacity-40 border border-[#B59449]/45 text-[#E5C983] text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {copiedTarget === 'tracking' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>

            {/* Order Number */}
            <div className="rounded-xl bg-[#12100E] border border-[#352F25] px-3.5 py-2.5 flex items-center justify-between gap-2.5">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#C7BFA9]">
                  <Hash className="w-3.5 h-3.5 text-[#B59449] shrink-0" aria-hidden="true" />
                  <span>رقم الطلب</span>
                </div>
                <p
                  dir="ltr"
                  data-testid="confirmation-order-number"
                  className="font-mono text-sm sm:text-base font-bold text-[#FAF8F4] tabular-nums truncate text-right"
                >
                  {eligibility.orderNumber || 'غير متوفر'}
                </p>
              </div>
              <button
                type="button"
                disabled={!eligibility.orderNumber}
                onClick={() => void handleCopy('orderNumber', eligibility.orderNumber)}
                data-testid="copy-confirmation-order-number-btn"
                aria-label={`نسخ رقم الطلب ${eligibility.orderNumber}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-[#3E372B] text-[#FAF8F4] text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {copiedTarget === 'orderNumber' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>نسخ</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Ineligibility Warning (if any) */}
          {!eligibility.eligible && (
            <div
              role="alert"
              data-testid="confirmation-eligibility-error"
              className="rounded-xl bg-red-950/60 border border-red-500/45 p-3 flex items-start gap-2.5 text-xs sm:text-sm text-red-200"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">{eligibility.reason}</p>
            </div>
          )}

          {/* Official Message Preview Card */}
          <div className="rounded-xl bg-[#100F0D] border border-[#B59449]/35 overflow-hidden">
            <div className="px-3.5 py-2 bg-[#1C1914] border-b border-[#2F2A22] flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#E5C983]">
                معاينة رسالة التأكيد الرسمية
              </span>
              <span className="text-[11px] text-[#A8A090]">واتساب · نص ثابت معتمد</span>
            </div>
            <div
              dir="rtl"
              data-testid="confirmation-message-preview"
              className="px-3.5 py-3 text-xs sm:text-[13px] text-[#FAF8F4] whitespace-pre-line break-words leading-6 select-all"
            >
              {hasRealTracking && eligibility.orderNumber
                ? messageText
                : 'تتعذر معاينة الرسالة الكاملة لعدم توفر رقم تتبع مستقل صالح مرتبط بهذا الطلب.'}
            </div>
          </div>

          {/* Alternative WhatsApp Open Channels (Desktop Web / Mobile App / wa.me) */}
          {eligibility.eligible && whatsappLinks && (
            <div className="rounded-xl bg-[#12100E] border border-[#2F2A22] px-3.5 py-2.5 space-y-2">
              <p className="text-[11px] font-medium text-[#C7BFA9]">
                خيارات فتح بديلة (مفيدة إذا حجبت الشبكة رابط wa.me):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <a
                  href={whatsappLinks.webUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleOpenChannel('web', whatsappLinks.webUrl)}
                  data-testid="open-confirmation-whatsapp-web-btn"
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    !isMobile
                      ? 'bg-[#221E17] hover:bg-[#2C261D] border-[#B59449]/55 text-[#E5C983]'
                      : 'bg-[#191714] hover:bg-[#24201A] border-[#383124] text-[#E8E2D5]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>واتساب ويب</span>
                  <ExternalLink className="w-3 h-3 opacity-70 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={whatsappLinks.appUrl}
                  rel="noopener noreferrer"
                  onClick={() => handleOpenChannel('app', whatsappLinks.appUrl)}
                  data-testid="open-confirmation-whatsapp-app-btn"
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    isMobile
                      ? 'bg-[#221E17] hover:bg-[#2C261D] border-[#B59449]/55 text-[#E5C983]'
                      : 'bg-[#191714] hover:bg-[#24201A] border-[#383124] text-[#E8E2D5]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>تطبيق واتساب</span>
                </a>

                <a
                  href={whatsappLinks.waMeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleOpenChannel('wame', whatsappLinks.waMeUrl)}
                  data-testid="open-confirmation-whatsapp-wame-btn"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-[#191714] hover:bg-[#24201A] border border-[#383124] text-[#D6CFC2] hover:text-[#FAF8F4] text-xs font-medium transition-colors whitespace-nowrap"
                >
                  <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>رابط wa.me</span>
                  <ExternalLink className="w-3 h-3 opacity-70 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}

          {copyError && (
            <p role="alert" className="text-xs text-amber-300 text-center">
              تعذر النسخ التلقائي؛ يمكنك تحديد النص أعلاه ونسخه يدويًا.
            </p>
          )}

          {/* Honest Send-Link Status Indicator */}
          {eligibility.eligible && (
            <div
              role="status"
              data-testid="confirmation-send-status"
              className={`rounded-xl px-3.5 py-2.5 border flex items-start gap-2.5 text-xs leading-relaxed ${
                linkWasOpened
                  ? 'bg-emerald-950/45 border-emerald-500/40 text-emerald-100'
                  : 'bg-[#1F1C16] border-[#383124] text-[#D6CFC2]'
              }`}
            >
              {linkWasOpened ? (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <Clock className="w-4 h-4 text-[#D4B774] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="space-y-0.5">
                <p className="font-semibold">
                  {linkWasOpened ? (
                    <>
                      تم فتح رابط الإرسال عبر{' '}
                      {openedChannel ? CHANNEL_LABEL_AR[openedChannel] : 'واتساب'}
                      {openedAtFormatted?.isValid && (
                        <span className="font-normal text-emerald-200/90">
                          {' '}
                          ({openedAtFormatted.fullDateAr} · {openedAtFormatted.timeLabel})
                        </span>
                      )}
                      {recordingOpened && (
                        <span className="font-normal text-emerald-200/80"> · جاري حفظ الحالة...</span>
                      )}
                    </>
                  ) : (
                    'لم يتم فتح رابط الإرسال بعد'
                  )}
                </p>
                <p className={linkWasOpened ? 'text-emerald-200/85' : 'text-[#A8A090]'}>
                  {linkWasOpened
                    ? 'فتح الرابط لا يُعد دليلًا على الإرسال؛ يرجى الضغط على «إرسال» داخل واتساب لإتمام وصول الرسالة للعميل.'
                    : 'يفتح الزر الرئيسي رابط واتساب المباشر (api.whatsapp.com) في تبويب جديد لتفادي انقطاع wa.me، ثم تضغط «إرسال» بنفسك داخل واتساب.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3 bg-[#12100E] border-t border-[#2C271F] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          {hasValidPrimary ? (
            <a
              href={primaryHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleOpenChannel('api', primaryHref)}
              data-testid="send-confirmation-whatsapp-btn"
              className="sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#B59449] hover:bg-[#C8A75B] text-[#141311] text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>إرسال الرسالة للعميل</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              disabled
              data-testid="send-confirmation-whatsapp-btn"
              className="sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#3A352C] text-[#9E9586] text-xs sm:text-sm font-bold cursor-not-allowed whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>إرسال الرسالة للعميل</span>
            </button>
          )}

          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              type="button"
              disabled={!hasRealTracking || !eligibility.orderNumber}
              onClick={() => void handleCopy('message', messageText)}
              data-testid="copy-confirmation-message-btn"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#1F1C16] hover:bg-[#2A251D] disabled:opacity-40 border border-[#B59449]/45 text-[#E5C983] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedTarget === 'message' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-300">تم نسخ الرسالة</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>نسخ الرسالة</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              data-testid="close-confirmation-modal-btn"
              className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-xl border border-[#352F25] hover:bg-white/5 text-[#CFC7B8] hover:text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
