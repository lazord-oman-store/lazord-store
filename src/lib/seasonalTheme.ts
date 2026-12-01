export type SeasonalThemeId =
  | 'default'
  | 'ramadan'
  | 'eid_fitr'
  | 'eid_adha'
  | 'oman_national_day';

export const SEASONAL_THEME_IDS: readonly SeasonalThemeId[] = [
  'default',
  'ramadan',
  'eid_fitr',
  'eid_adha',
  'oman_national_day',
] as const;

export interface SeasonalThemeOption {
  id: SeasonalThemeId;
  titleAr: string;
  themeNameAr: string;
  subtitleAr: string;
  bannerTextAr: string | null;
  previewImage: string;
  previewSwatches: readonly string[];
  accentColor: string;
}

export const SEASONAL_THEME_OPTIONS: readonly SeasonalThemeOption[] = [
  {
    id: 'default',
    titleAr: 'الوضع الافتراضي',
    themeNameAr: 'الفخامة الكلاسيكية',
    subtitleAr: 'الهوية الأساسية الفاخرة لدار لازورد بالأسود الفحمي والذهبي المعتّق بدون زينة موسمية.',
    bannerTextAr: null,
    previewImage: '/src/assets/images/hero_lazord_branded_v3_1795392542858.jpg',
    previewSwatches: ['#141311', '#B59449', '#FAF8F4'],
    accentColor: '#B59449',
  },
  {
    id: 'ramadan',
    titleAr: 'زينة شهر رمضان المبارك',
    themeNameAr: 'ليالي النور',
    subtitleAr: 'هلال ثلاثي الأبعاد وفوانيس عربية مضيئة بتوهج ذهبي ونجوم متلألئة في أجواء كحلية وذهبية فاخرة.',
    bannerTextAr: 'مبارك عليكم الشهر | أجواء رمضانية فاخرة من لازورد',
    previewImage: '/src/assets/images/theme_ramadan_nights_1796116983839.jpg',
    previewSwatches: ['#0B1633', '#162956', '#F4D57F', '#B59449'],
    accentColor: '#D4B774',
  },
  {
    id: 'eid_fitr',
    titleAr: 'زينة عيد الفطر المبارك',
    themeNameAr: 'فرحة الوصال',
    subtitleAr: 'بالونات حريرية راقية وهدايا بأشرطة ربط ثلاثية الأبعاد ونجوم لامعة بألوان عاجية ووردية باستيل.',
    bannerTextAr: 'عيدكم مبارك | عساكم من عواده',
    previewImage: '/src/assets/images/theme_eid_fitr_joy_1796116983838.jpg',
    previewSwatches: ['#FFF9F2', '#E8B4BC', '#DFC27D', '#C9B39B'],
    accentColor: '#E5A9B3',
  },
  {
    id: 'eid_adha',
    titleAr: 'زينة عيد الأضحى المبارك',
    themeNameAr: 'موسم الخيرات',
    subtitleAr: 'أقواس عربية معمارية وزخارف هندسية إسلامية وفوانيس مضيئة بدرجات الأخضر الزمردي والعاجي والذهبي.',
    bannerTextAr: 'عيدكم مبارك | عساكم من عواده',
    previewImage: '/src/assets/images/theme_eid_adha_blessings_1796116985201.jpg',
    previewSwatches: ['#082C1F', '#124D37', '#FAF5EA', '#D4AF5A'],
    accentColor: '#1B6B4D',
  },
  {
    id: 'oman_national_day',
    titleAr: 'زينة اليوم الوطني العُماني',
    themeNameAr: 'روح عُمان',
    subtitleAr: 'هوية عُمانية مهيبة بخريطة السلطنة والخنجر العُماني والعمارة التراثية وألوان العلم وألعاب نارية ناعمة.',
    bannerTextAr: 'كل عام وعُمان بخير | فخر الأصالة العُمانية',
    previewImage: '/src/assets/images/theme_oman_national_day_1796116985891.jpg',
    previewSwatches: ['#FAF8F4', '#C8102E', '#00843D', '#D4B774'],
    accentColor: '#C8102E',
  },
] as const;

export function isValidSeasonalThemeId(value: unknown): value is SeasonalThemeId {
  return (
    typeof value === 'string' &&
    (SEASONAL_THEME_IDS as readonly string[]).includes(value.trim())
  );
}

export function normalizeSeasonalTheme(value: unknown): SeasonalThemeId {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if ((SEASONAL_THEME_IDS as readonly string[]).includes(trimmed)) {
      return trimmed as SeasonalThemeId;
    }
  }
  return 'default';
}

export function getSeasonalThemeOption(themeId: unknown): SeasonalThemeOption {
  const normalized = normalizeSeasonalTheme(themeId);
  return (
    SEASONAL_THEME_OPTIONS.find((item) => item.id === normalized) ?? SEASONAL_THEME_OPTIONS[0]
  );
}
