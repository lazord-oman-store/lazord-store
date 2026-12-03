export type SeasonalThemeId =
  | 'default'
  | 'ramadan'
  | 'eid_fitr'
  | 'eid_adha'
  | 'oman_national_day';

export type SeasonalIntensity = 'calm' | 'balanced' | 'cinematic';

export interface SeasonalDecorationConfig {
  intensity: SeasonalIntensity;
  motionEnabled: boolean;
  showParticles: boolean;
  showSideOrnaments: boolean;
  showSectionOrnaments: boolean;
  showInteractiveEffects: boolean;
}

export const DEFAULT_SEASONAL_CONFIG: SeasonalDecorationConfig = {
  intensity: 'cinematic',
  motionEnabled: true,
  showParticles: true,
  showSideOrnaments: true,
  showSectionOrnaments: true,
  showInteractiveEffects: true,
};

export const SEASONAL_THEME_IDS: readonly SeasonalThemeId[] = [
  'default',
  'ramadan',
  'eid_fitr',
  'eid_adha',
  'oman_national_day',
] as const;

export const SEASONAL_INTENSITY_OPTIONS: readonly {
  id: SeasonalIntensity;
  labelAr: string;
  descAr: string;
}[] = [
  { id: 'calm', labelAr: 'هادئ', descAr: 'لمسات زخرفية ناعمة وخفيفة' },
  { id: 'balanced', labelAr: 'متوازن', descAr: 'حضور أنيق ومتناغم مع العرض' },
  { id: 'cinematic', labelAr: 'سينمائي فاخر', descAr: 'أقصى عمق وإضاءة وجزيئات متحركة' },
] as const;

export interface SeasonalThemeOption {
  id: SeasonalThemeId;
  titleAr: string;
  themeNameAr: string;
  subtitleAr: string;
  campaignTagAr: string;
  bannerTextAr: string | null;
  previewImage: string;
  stageImage: string;
  previewSwatches: readonly string[];
  accentColor: string;
  pageTintClass: string;
}

export const SEASONAL_THEME_OPTIONS: readonly SeasonalThemeOption[] = [
  {
    id: 'default',
    titleAr: 'الوضع الافتراضي',
    themeNameAr: 'الفخامة الكلاسيكية',
    subtitleAr: 'الهوية الأساسية الفاخرة لدار لازورد بالأسود الفحمي والذهبي المعتّق بدون زينة موسمية.',
    campaignTagAr: 'الهوية الكلاسيكية الدائمة',
    bannerTextAr: null,
    previewImage: '/src/assets/images/hero_lazord_branded_v3_1795392542858.jpg',
    stageImage: '/src/assets/images/hero_lazord_branded_v3_1795392542858.jpg',
    previewSwatches: ['#141311', '#B59449', '#FAF8F4'],
    accentColor: '#B59449',
    pageTintClass: 'bg-[#FAF8F4]',
  },
  {
    id: 'ramadan',
    titleAr: 'زينة شهر رمضان المبارك',
    themeNameAr: 'ليالي النور',
    subtitleAr:
      'قصر رمضاني كحلي وذهبي بهلال ثلاثي الأبعاد وفوانيس عربية متوهجة وسماء مرصعة بالنجوم وجزيئات ذهبية حية.',
    campaignTagAr: 'تجربة القصر الليلي الفاخر',
    bannerTextAr: 'مبارك عليكم الشهر | أجواء رمضانية فاخرة من لازورد',
    previewImage: '/src/assets/images/theme_ramadan_nights_1796116983839.jpg',
    stageImage: '/src/assets/images/stage_ramadan_palace_1796269314497.jpg',
    previewSwatches: ['#09132E', '#162B5C', '#F4D57F', '#B59449'],
    accentColor: '#D4B774',
    pageTintClass: 'bg-[#F7F5F0]',
  },
  {
    id: 'eid_fitr',
    titleAr: 'زينة عيد الفطر المبارك',
    themeNameAr: 'فرحة الوصال',
    subtitleAr:
      'بوابة احتفالية مذهّبة وبالونات حريرية وهدايا فاخرة وزهور عاجية مع قصاصات ذهبية ووردية تتساقط بانسيابية.',
    campaignTagAr: 'احتفالية العيد العالمية',
    bannerTextAr: 'عيدكم مبارك | عساكم من عواده',
    previewImage: '/src/assets/images/theme_eid_fitr_joy_1796116983838.jpg',
    stageImage: '/src/assets/images/stage_eid_fitr_gala_1796269314972.jpg',
    previewSwatches: ['#FFF9F2', '#E8B4BC', '#DFC27D', '#52343A'],
    accentColor: '#E5A9B3',
    pageTintClass: 'bg-[#FCF8F4]',
  },
  {
    id: 'eid_adha',
    titleAr: 'زينة عيد الأضحى المبارك',
    themeNameAr: 'موسم الخيرات',
    subtitleAr:
      'أروقة معمارية زمردية ثلاثية الأبعاد وفوانيس تراثية مهيبة وزخارف إسلامية هندسية وإضاءات دافئة متدرجة.',
    campaignTagAr: 'العمارة الإسلامية الملكية',
    bannerTextAr: 'عيدكم مبارك | عساكم من عواده',
    previewImage: '/src/assets/images/theme_eid_adha_blessings_1796116985201.jpg',
    stageImage: '/src/assets/images/stage_eid_adha_sanctuary_1796269316093.jpg',
    previewSwatches: ['#082C1F', '#124D37', '#FAF5EA', '#D4AF5A'],
    accentColor: '#1B6B4D',
    pageTintClass: 'bg-[#F7F8F5]',
  },
  {
    id: 'oman_national_day',
    titleAr: 'زينة اليوم الوطني العُماني',
    themeNameAr: 'روح عُمان',
    subtitleAr:
      'ملحمة وطنية فاخرة بقلاع عُمان وخريطة السلطنة ثلاثية الأبعاد والخنجر العُماني وألعاب نارية حية بألوان العلم.',
    campaignTagAr: 'الحملة الوطنية السلطانية',
    bannerTextAr: 'كل عام وعُمان بخير | فخر الأصالة العُمانية',
    previewImage: '/src/assets/images/theme_oman_national_day_1796116985891.jpg',
    stageImage: '/src/assets/images/stage_oman_heritage_1796269316606.jpg',
    previewSwatches: ['#FAF8F4', '#C8102E', '#00843D', '#D4B774'],
    accentColor: '#C8102E',
    pageTintClass: 'bg-[#FAF8F4]',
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

export function normalizeSeasonalConfig(raw: unknown): SeasonalDecorationConfig {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Partial<SeasonalDecorationConfig>;
  const intensity: SeasonalIntensity =
    input.intensity === 'calm' || input.intensity === 'balanced' || input.intensity === 'cinematic'
      ? input.intensity
      : DEFAULT_SEASONAL_CONFIG.intensity;

  return {
    intensity,
    motionEnabled:
      typeof input.motionEnabled === 'boolean'
        ? input.motionEnabled
        : DEFAULT_SEASONAL_CONFIG.motionEnabled,
    showParticles:
      typeof input.showParticles === 'boolean'
        ? input.showParticles
        : DEFAULT_SEASONAL_CONFIG.showParticles,
    showSideOrnaments:
      typeof input.showSideOrnaments === 'boolean'
        ? input.showSideOrnaments
        : DEFAULT_SEASONAL_CONFIG.showSideOrnaments,
    showSectionOrnaments:
      typeof input.showSectionOrnaments === 'boolean'
        ? input.showSectionOrnaments
        : DEFAULT_SEASONAL_CONFIG.showSectionOrnaments,
    showInteractiveEffects:
      typeof input.showInteractiveEffects === 'boolean'
        ? input.showInteractiveEffects
        : DEFAULT_SEASONAL_CONFIG.showInteractiveEffects,
  };
}

export function getSeasonalThemeOption(themeId: unknown): SeasonalThemeOption {
  const normalized = normalizeSeasonalTheme(themeId);
  return (
    SEASONAL_THEME_OPTIONS.find((item) => item.id === normalized) ?? SEASONAL_THEME_OPTIONS[0]
  );
}
