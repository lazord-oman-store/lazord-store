import { useId } from 'react';
import { Monitor, Smartphone, Sparkles, X } from 'lucide-react';
import {
  getSeasonalThemeOption,
  normalizeSeasonalTheme,
  type SeasonalThemeId,
} from '../lib/seasonalTheme';

// ============================================================================
// 1. RAMADAN — «ليالي النور» (Royal Navy & Burnished 3D Gold)
// ============================================================================

function RamadanCrescent3DSvg({
  className = '',
  idPrefix = 'ramadan-moon',
}: {
  className?: string;
  idPrefix?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const bodyGrad = `${idPrefix}-body-${uid}`;
  const rimGrad = `${idPrefix}-rim-${uid}`;
  const haloGrad = `${idPrefix}-halo-${uid}`;

  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={haloGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFEFA8" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#D4B774" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#091229" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bodyGrad} x1="20" y1="14" x2="88" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7D1" />
          <stop offset="32%" stopColor="#ECC872" />
          <stop offset="68%" stopColor="#B88E34" />
          <stop offset="100%" stopColor="#6E4E12" />
        </linearGradient>
        <linearGradient id={rimGrad} x1="28" y1="16" x2="72" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#F5DC93" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#9A7222" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Ambient moonlight aura */}
      <circle cx="58" cy="60" r="54" fill={`url(#${haloGrad})`} />

      {/* Outer beveled 3D crescent */}
      <path
        d="M68 16 C40 18 20 39 20 63 C20 88 41 107 69 106 C50 97 41 81 41 62 C41 42 50 25 68 16 Z"
        fill={`url(#${bodyGrad})`}
        stroke={`url(#${rimGrad})`}
        strokeWidth="1.4"
      />
      {/* Sculpted inner crescent bevel shadow */}
      <path
        d="M64 20 C44 25 32 42 32 62 C32 82 44 98 63 103 C47 93 39 79 39 62 C39 44 47 29 64 20 Z"
        fill="#765313"
        fillOpacity="0.34"
      />
      {/* Inner girih filigree arc */}
      <path
        d="M52 29 C40 39 36 51 36 62 C36 74 41 86 52 94"
        stroke="#FFF4C7"
        strokeOpacity="0.55"
        strokeWidth="0.9"
        strokeDasharray="2.5 3"
      />

      {/* Hanging royal 8-point star inside crescent curve */}
      <line x1="76" y1="30" x2="76" y2="48" stroke="#F6DF9C" strokeWidth="1.1" strokeOpacity="0.85" />
      <path
        d="M76 47 L78.8 54.2 L86 57 L78.8 59.8 L76 67 L73.2 59.8 L66 57 L73.2 54.2 Z"
        fill="#FFF6D3"
      />
      <path
        d="M93 32 L94.4 35.6 L98 37 L94.4 38.4 L93 42 L91.6 38.4 L88 37 L91.6 35.6 Z"
        fill="#ECC872"
      />
      <circle cx="88" cy="77" r="1.8" fill="#FFF2BF" fillOpacity="0.85" />
    </svg>
  );
}

function RamadanLanternSvg({
  idSuffix,
  height = 116,
  chainHeight = 36,
}: {
  idSuffix: string;
  height?: number;
  chainHeight?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const glowId = `lantern-glow-${idSuffix}-${uid}`;
  const metalId = `lantern-metal-${idSuffix}-${uid}`;
  const glassId = `lantern-glass-${idSuffix}-${uid}`;
  const totalHeight = height + chainHeight;

  return (
    <svg
      width={Math.round(height * 0.58)}
      height={totalHeight}
      viewBox={`0 0 76 ${134 + chainHeight}`}
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      <defs>
        <linearGradient id={metalId} x1="8" y1="0" x2="68" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="45%" stopColor="#D4AA4C" />
          <stop offset="100%" stopColor="#775518" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="54%" r="54%">
          <stop offset="0%" stopColor="#FFFBE6" stopOpacity="0.98" />
          <stop offset="42%" stopColor="#F5C963" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#B59449" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={glassId} x1="38" y1="28" x2="38" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFEFA8" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#E4A33A" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#7C4D14" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Hanging chain & royal finial ring */}
      <line
        x1="38"
        y1="0"
        x2="38"
        y2={chainHeight}
        stroke={`url(#${metalId})`}
        strokeWidth="1.5"
        strokeDasharray="3 2.5"
      />
      <circle cx="38" cy={chainHeight} r="3.4" stroke={`url(#${metalId})`} strokeWidth="1.5" fill="#0B132B" />

      <g transform={`translate(0, ${chainHeight})`}>
        {/* Warm volumetric candlelight aura */}
        <circle cx="38" cy="57" r="36" fill={`url(#${glowId})`} />

        {/* Faceted dome crown & spire */}
        <path
          d="M38 3 L41.5 13 C48 15 51.5 20 52.5 25 L23.5 25 C24.5 20 28 15 34.5 13 Z"
          fill={`url(#${metalId})`}
        />
        <rect x="19" y="25" width="38" height="4" rx="1.6" fill={`url(#${metalId})`} />

        {/* Brass frame & glowing amber stained glass */}
        <path
          d="M22 29 L54 29 L59 55 L52 86 L24 86 L17 55 Z"
          fill="#12182C"
          fillOpacity="0.82"
          stroke={`url(#${metalId})`}
          strokeWidth="1.9"
        />
        <path
          d="M27 33 C33 38 43 38 49 33 L53.5 55 L48 80 L28 80 L22.5 55 Z"
          fill={`url(#${glassId})`}
        />
        {/* Filigree brass lattice */}
        <path
          d="M38 30 L38 84 M24 44 L52 44 M20 56 L56 56 M24 68 L52 68"
          stroke={`url(#${metalId})`}
          strokeOpacity="0.65"
          strokeWidth="1.05"
        />
        <path
          d="M38 46 L40.8 52.8 L47.5 55.5 L40.8 58.2 L38 65 L35.2 58.2 L28.5 55.5 L35.2 52.8 Z"
          fill="#FFFBE6"
        />

        {/* Base pedestal & tassel */}
        <rect x="21" y="86" width="34" height="3.8" rx="1.5" fill={`url(#${metalId})`} />
        <path d="M26 89.8 L50 89.8 L43 99 L33 99 Z" fill={`url(#${metalId})`} />
        <line x1="38" y1="99" x2="38" y2="110" stroke={`url(#${metalId})`} strokeWidth="1.4" />
        <circle cx="38" cy="112" r="2.4" fill="#FFE79E" />
      </g>
    </svg>
  );
}

// ============================================================================
// 2. EID AL-FITR — «فرحة الوصال» (Ivory, Champagne Gold & Blush Pastel)
// ============================================================================

function EidBalloonClusterSvg({
  className = '',
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const roseGrad = `eid-balloon-rose-${uid}`;
  const goldGrad = `eid-balloon-gold-${uid}`;
  const pearlGrad = `eid-balloon-pearl-${uid}`;

  return (
    <svg
      viewBox="0 0 120 150"
      fill="none"
      aria-hidden="true"
      className={`${className} ${flip ? '-scale-x-100' : ''}`}
    >
      <defs>
        <radialGradient id={pearlGrad} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#FAF3E8" />
          <stop offset="100%" stopColor="#D9C7AE" />
        </radialGradient>
        <radialGradient id={roseGrad} cx="34%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFF1F3" />
          <stop offset="45%" stopColor="#EEBCC4" />
          <stop offset="100%" stopColor="#C47E8B" />
        </radialGradient>
        <radialGradient id={goldGrad} cx="34%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFF7DA" />
          <stop offset="46%" stopColor="#E6C77A" />
          <stop offset="100%" stopColor="#AD8532" />
        </radialGradient>
      </defs>

      {/* Delicate curling satin strings */}
      <path d="M36 74 C32 95 44 114 54 144" stroke="#C8A85A" strokeWidth="1.1" strokeOpacity="0.85" />
      <path d="M62 60 C60 88 58 114 54 144" stroke="#D998A3" strokeWidth="1.1" strokeOpacity="0.85" />
      <path d="M88 78 C90 100 70 118 54 144" stroke="#C8A85A" strokeWidth="1.1" strokeOpacity="0.85" />

      {/* Left Pearl Ivory 3D Balloon */}
      <ellipse cx="35" cy="48" rx="19" ry="23" fill={`url(#${pearlGrad})`} stroke="#DFC896" strokeWidth="0.7" />
      <ellipse cx="29" cy="39" rx="4.5" ry="7.5" transform="rotate(-22 29 39)" fill="#FFFFFF" fillOpacity="0.65" />
      <path d="M32 71 L38 71 L35 75 Z" fill="#D9C7AE" />

      {/* Right Champagne Gold 3D Balloon */}
      <ellipse cx="88" cy="52" rx="18" ry="22" fill={`url(#${goldGrad})`} />
      <ellipse cx="82" cy="43" rx="4" ry="7" transform="rotate(-20 82 43)" fill="#FFFFFF" fillOpacity="0.58" />
      <path d="M85 74 L91 74 L88 78 Z" fill="#AD8532" />

      {/* Center Front Blush Rose 3D Balloon */}
      <ellipse cx="62" cy="34" rx="21" ry="25" fill={`url(#${roseGrad})`} />
      <ellipse cx="55" cy="24" rx="5" ry="8.5" transform="rotate(-22 55 24)" fill="#FFFFFF" fillOpacity="0.62" />
      <path d="M59 59 L65 59 L62 63 Z" fill="#C47E8B" />
    </svg>
  );
}

function EidGiftBox3DSvg({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const ribbonGrad = `eid-ribbon-${uid}`;

  return (
    <svg viewBox="0 0 84 84" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={ribbonGrad} x1="18" y1="12" x2="66" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0BA" />
          <stop offset="50%" stopColor="#D7B25E" />
          <stop offset="100%" stopColor="#9A7224" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="42" cy="75" rx="28" ry="4.5" fill="#141311" fillOpacity="0.22" />

      {/* 3D Isometric Gift Box Body (Left Blush / Right Cream) */}
      <path d="M16 34 L42 44 L42 73 L16 62 Z" fill="#F2D7DC" stroke="#DFC27D" strokeWidth="0.8" />
      <path d="M68 34 L42 44 L42 73 L68 62 Z" fill="#FFF8EE" stroke="#DFC27D" strokeWidth="0.8" />

      {/* Vertical 3D Satin Gold Ribbons */}
      <path d="M26 38 L33 40.7 L33 69.5 L26 66.5 Z" fill={`url(#${ribbonGrad})`} />
      <path d="M51 40.5 L58 37.8 L58 66.5 L51 69.5 Z" fill={`url(#${ribbonGrad})`} />

      {/* Overhanging 3D Box Lid */}
      <path d="M13 27 L42 17 L71 27 L42 37 Z" fill="#FFFDF9" stroke="#DFC27D" strokeWidth="0.9" />
      <path d="M13 27 L42 37 L42 44 L13 34 Z" fill="#E8B9C2" />
      <path d="M71 27 L42 37 L42 44 L71 34 Z" fill="#F5E9D6" />

      {/* Crossed Satin Ribbon across Lid */}
      <path d="M25 22.8 L54 32.8 L59 31.1 L30 21.1 Z" fill={`url(#${ribbonGrad})`} />
      <path d="M54 21.1 L25 31.1 L30 32.8 L59 22.8 Z" fill={`url(#${ribbonGrad})`} />

      {/* Sculpted 3D Bow Loops */}
      <path
        d="M42 25 C34 15 24 17 28 24 C31 28 38 27 42 25 Z"
        fill={`url(#${ribbonGrad})`}
        stroke="#FFF4CC"
        strokeWidth="0.6"
      />
      <path
        d="M42 25 C50 15 60 17 56 24 C53 28 46 27 42 25 Z"
        fill={`url(#${ribbonGrad})`}
        stroke="#FFF4CC"
        strokeWidth="0.6"
      />
      <circle cx="42" cy="25" r="3.4" fill="#FFE79E" stroke="#9A7224" strokeWidth="0.7" />
    </svg>
  );
}

// ============================================================================
// 3. EID AL-ADHA — «موسم الخيرات» (Emerald Green, Ivory & Royal Gold)
// ============================================================================

function EidAdhaArabianArchSvg({
  className = '',
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const goldGrad = `adha-arch-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={`${className} ${flip ? '-scale-x-100' : ''}`}
    >
      <defs>
        <linearGradient id={goldGrad} x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FAEDC4" />
          <stop offset="50%" stopColor="#D4AF5A" />
          <stop offset="100%" stopColor="#7C5C1A" />
        </linearGradient>
      </defs>

      {/* Outer Moorish/Arabian Scalloped Spandrel */}
      <path
        d="M0 0 H175 C135 16 118 38 96 42 C72 47 54 66 44 92 C34 118 18 142 0 175 Z"
        fill="#0A3324"
        fillOpacity="0.66"
      />
      {/* Scalloped golden inner arch trim */}
      <path
        d="M168 4 C146 12 135 28 118 33 C101 38 92 53 76 61 C60 69 54 87 41 101 C28 115 22 136 6 164"
        stroke={`url(#${goldGrad})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M150 4 C132 14 122 25 106 30 C89 35 80 48 66 56 C52 64 46 80 34 93 C22 106 16 124 4 146"
        stroke="#FAF5EA"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      {/* Corner arabesque rosette */}
      <circle cx="38" cy="38" r="18" stroke={`url(#${goldGrad})`} strokeWidth="1.2" strokeOpacity="0.7" />
      <polygon
        points="38,22 42,33 54,38 42,43 38,54 34,43 22,38 34,33"
        stroke="#FAF5EA"
        strokeOpacity="0.7"
        strokeWidth="1"
        fill="#D4AF5A"
        fillOpacity="0.16"
      />
    </svg>
  );
}

function EidAdhaLanternSvg({
  idSuffix,
  height = 104,
}: {
  idSuffix: string;
  height?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const metalId = `adha-lantern-gold-${idSuffix}-${uid}`;
  const emeraldGlow = `adha-lantern-glow-${idSuffix}-${uid}`;

  return (
    <svg
      width={Math.round(height * 0.56)}
      height={height}
      viewBox="0 0 72 132"
      fill="none"
      aria-hidden="true"
      className="overflow-visible"
    >
      <defs>
        <linearGradient id={metalId} x1="12" y1="6" x2="60" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF2C4" />
          <stop offset="50%" stopColor="#D4AF5A" />
          <stop offset="100%" stopColor="#7C5B1A" />
        </linearGradient>
        <radialGradient id={emeraldGlow} cx="50%" cy="56%" r="54%">
          <stop offset="0%" stopColor="#FFF7DA" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#1E7B57" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#092B1F" stopOpacity="0" />
        </radialGradient>
      </defs>

      <line x1="36" y1="0" x2="36" y2="20" stroke={`url(#${metalId})`} strokeWidth="1.4" strokeDasharray="3 2" />
      <circle cx="36" cy="58" r="32" fill={`url(#${emeraldGlow})`} />

      {/* Arabesque onion dome */}
      <path
        d="M36 16 C44 21 50 28 50 36 H22 C22 28 28 21 36 16 Z"
        fill={`url(#${metalId})`}
      />
      <rect x="19" y="36" width="34" height="3.5" rx="1.5" fill={`url(#${metalId})`} />

      {/* Emerald filigree body */}
      <path
        d="M21 39.5 H51 L54 62 L46 88 H26 L18 62 Z"
        fill="#0D3C2B"
        fillOpacity="0.88"
        stroke={`url(#${metalId})`}
        strokeWidth="1.8"
      />
      <path
        d="M36 43 C42 49 46 56 44 82 H28 C26 56 30 49 36 43 Z"
        fill="#FFF3C8"
        fillOpacity="0.72"
      />
      <path
        d="M36 41 V86 M22 54 H50 M21 67 H51"
        stroke={`url(#${metalId})`}
        strokeWidth="1"
        strokeOpacity="0.75"
      />
      <path d="M26 88 H46 L40 99 H32 Z" fill={`url(#${metalId})`} />
      <line x1="36" y1="99" x2="36" y2="112" stroke={`url(#${metalId})`} strokeWidth="1.4" />
      <circle cx="36" cy="114" r="2.4" fill="#FAF0C8" />
    </svg>
  );
}

function IslamicGeometricRosetteSvg({
  className = '',
  primary = '#EAD7A4',
  secondary = '#B59449',
}: {
  className?: string;
  primary?: string;
  secondary?: string;
}) {
  return (
    <svg viewBox="0 0 140 140" fill="none" aria-hidden="true" className={className}>
      <circle cx="70" cy="70" r="58" stroke={secondary} strokeWidth="1" strokeOpacity="0.45" strokeDasharray="3 4" />
      <circle cx="70" cy="70" r="46" stroke={primary} strokeWidth="1.1" strokeOpacity="0.6" />
      <rect x="34" y="34" width="72" height="72" stroke={primary} strokeWidth="1.1" strokeOpacity="0.65" />
      <rect
        x="34"
        y="34"
        width="72"
        height="72"
        transform="rotate(45 70 70)"
        stroke={primary}
        strokeWidth="1.1"
        strokeOpacity="0.65"
      />
      <polygon
        points="70,18 82,42 108,32 98,58 122,70 98,82 108,108 82,98 70,122 58,98 32,108 42,82 18,70 42,58 32,32 58,42"
        stroke={secondary}
        strokeWidth="1.1"
        strokeOpacity="0.75"
        fill={primary}
        fillOpacity="0.09"
      />
      <circle cx="70" cy="70" r="10" stroke={primary} strokeWidth="1.3" strokeOpacity="0.85" />
      <circle cx="70" cy="70" r="3.2" fill={primary} fillOpacity="0.95" />
    </svg>
  );
}

// ============================================================================
// 4. OMAN NATIONAL DAY — «روح عُمان» (White Top -> Red Mid -> Green Bottom + Gold)
// ============================================================================

export function OmanEmblemSvg({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `oman-emblem-gold-${uid}`;

  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gradId} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0BA" />
          <stop offset="50%" stopColor="#D4B774" />
          <stop offset="100%" stopColor="#947126" />
        </linearGradient>
      </defs>
      {/* Crossed Royal Swords */}
      <path
        d="M12 50 L49 13 M49 13 L45 14 M49 13 L48 17"
        stroke={`url(#${gradId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 42 L22 48" stroke={`url(#${gradId})`} strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M52 50 L15 13 M15 13 L19 14 M15 13 L16 17"
        stroke={`url(#${gradId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M48 42 L42 48" stroke={`url(#${gradId})`} strokeWidth="2.4" strokeLinecap="round" />

      {/* Central Omani Khanjar */}
      <path
        d="M25 14 C28 11.5 36 11.5 39 14 L38 19 L35.5 21 L35.5 27 L28.5 27 L28.5 21 L26 19 Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M26 27 L38 27 L37 36 C37 44 42 50 47 52 C38 54 27 49 26 37 Z"
        fill={`url(#${gradId})`}
        stroke="#141311"
        strokeWidth="0.9"
      />
      {/* Waist belt & decorative rings */}
      <rect x="24" y="29.5" width="16" height="3.2" rx="1.2" fill="#FFF2C4" stroke="#7B5B1B" strokeWidth="0.6" />
      <circle cx="27" cy="34" r="1.3" fill="#FFF2C4" />
      <circle cx="37" cy="34" r="1.3" fill="#FFF2C4" />
    </svg>
  );
}

function OmanMapSilhouetteSvg({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const mapGrad = `oman-map-grad-${uid}`;
  const glowGrad = `oman-map-glow-${uid}`;

  return (
    <svg viewBox="0 0 110 130" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={glowGrad} cx="52%" cy="50%" r="48%">
          <stop offset="0%" stopColor="#D4B774" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#141311" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={mapGrad} x1="25" y1="12" x2="86" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B8" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#D4B774" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#8E6F2D" stopOpacity="0.86" />
        </linearGradient>
      </defs>

      <circle cx="56" cy="64" r="52" fill={`url(#${glowGrad})`} />

      {/* Musandam Peninsula */}
      <path
        d="M52 10 L56 12 L55 19 L50 17 Z"
        fill={`url(#${mapGrad})`}
        stroke="#FAF8F4"
        strokeOpacity="0.55"
        strokeWidth="0.8"
      />

      {/* Mainland Sultanate of Oman Artistic Contour */}
      <path
        d="M48 25 L55 24 L61 30 L72 34 L82 40 L90 48 L88 57 L81 66 L73 74 L67 84 L60 95 L50 105 L38 114 L26 118 L20 110 L26 98 L33 88 L37 76 L35 64 L32 53 L39 43 L44 33 Z"
        fill={`url(#${mapGrad})`}
        fillOpacity="0.26"
        stroke={`url(#${mapGrad})`}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Delicate inner heritage grid contour */}
      <path
        d="M47 35 L66 43 L74 55 L60 76 L34 106"
        stroke="#FAF8F4"
        strokeOpacity="0.32"
        strokeWidth="0.8"
        strokeDasharray="2 3"
      />

      {/* Beacon star over Muscat */}
      <circle cx="71" cy="36" r="4.5" fill="#D4B774" fillOpacity="0.35" />
      <path
        d="M71 31.5 L72.2 34.8 L75.5 36 L72.2 37.2 L71 40.5 L69.8 37.2 L66.5 36 L69.8 34.8 Z"
        fill="#FFF8DF"
      />
    </svg>
  );
}

function OmanHeritageArchSvg({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 96"
      fill="none"
      aria-hidden="true"
      className={`${className} ${flip ? '-scale-x-100' : ''}`}
    >
      {/* Omani Fort Castle Crenellation + Pointed Arch Outline */}
      <path
        d="M8 92 V32 H16 V22 H26 V32 H38 V22 H48 V32 H60 V22 H70 V32 H82 V22 H92 V32 H108 V92"
        stroke="#D4B774"
        strokeOpacity="0.48"
        strokeWidth="1.2"
      />
      <path
        d="M28 92 V56 C28 43 43 35 58 29 C73 35 88 43 88 56 V92"
        stroke="#D4B774"
        strokeOpacity="0.72"
        strokeWidth="1.4"
        fill="#1E1A14"
        fillOpacity="0.28"
      />
      {/* Subtle tri-color heritage band (White top -> Red mid -> Green bottom) */}
      <rect x="20" y="34" width="76" height="2" fill="#FAF8F4" fillOpacity="0.75" />
      <rect x="20" y="36" width="76" height="2" fill="#C8102E" fillOpacity="0.8" />
      <rect x="20" y="38" width="76" height="2" fill="#00843D" fillOpacity="0.8" />
    </svg>
  );
}

function OmanFireworksBurstSvg({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" aria-hidden="true" className={className}>
      {/* Golden central sparks */}
      <circle cx="48" cy="48" r="3" fill="#FFF3C4" />
      <g strokeLinecap="round" strokeWidth="1.5">
        {/* Alternating royal gold, ivory, crimson, and emerald rays */}
        <line x1="48" y1="48" x2="48" y2="12" stroke="#F4D57F" strokeDasharray="4 4" />
        <line x1="48" y1="48" x2="48" y2="84" stroke="#F4D57F" strokeDasharray="4 4" />
        <line x1="48" y1="48" x2="12" y2="48" stroke="#FAF8F4" strokeDasharray="4 4" />
        <line x1="48" y1="48" x2="84" y2="48" stroke="#FAF8F4" strokeDasharray="4 4" />
        <line x1="48" y1="48" x2="22" y2="22" stroke="#D4B774" strokeDasharray="3 4" />
        <line x1="48" y1="48" x2="74" y2="74" stroke="#D4B774" strokeDasharray="3 4" />
        <line x1="48" y1="48" x2="74" y2="22" stroke="#C8102E" strokeOpacity="0.85" strokeDasharray="3 4" />
        <line x1="48" y1="48" x2="22" y2="74" stroke="#00843D" strokeOpacity="0.9" strokeDasharray="3 4" />
      </g>
      <circle cx="48" cy="10" r="1.8" fill="#FAF8F4" />
      <circle cx="76" cy="20" r="1.8" fill="#C8102E" />
      <circle cx="86" cy="48" r="1.8" fill="#F4D57F" />
      <circle cx="20" cy="76" r="1.8" fill="#00843D" />
    </svg>
  );
}

function OmanFlagMiniSvg({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const clipId = `oman-flag-clip-${uid}`;

  return (
    <svg viewBox="0 0 42 26" fill="none" aria-hidden="true" className={className}>
      <defs>
        <clipPath id={clipId}>
          <rect x="0.8" y="0.8" width="40.4" height="24.4" rx="2.6" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {/* Horizontal stripes top-to-bottom: White -> Red -> Green */}
        <rect x="13" y="0.5" width="28.5" height="8.5" fill="#FAF8F4" />
        <rect x="13" y="9" width="28.5" height="8" fill="#C8102E" />
        <rect x="13" y="17" width="28.5" height="8.5" fill="#00843D" />
        {/* Vertical Red hoist */}
        <rect x="0.5" y="0.5" width="13" height="25" fill="#C8102E" />
        <path
          d="M5 7 L9.5 11.5 M9.5 7 L5 11.5 M7.25 5.5 V12.5"
          stroke="#FAF8F4"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
      <rect x="0.5" y="0.5" width="41" height="25" rx="3" stroke="#D4B774" strokeWidth="0.9" />
    </svg>
  );
}

const OMAN_PENNANTS = [
  { d: 'M44 45 L58 51 L50 74 Z', x: 42, yTop: 44, h1: 11, yMid: 55, h2: 9, yBot: 64, h3: 11 },
  { d: 'M88 53 L103 55 L95 79 Z', x: 86, yTop: 52, h1: 10, yMid: 62, h2: 8.5, yBot: 70.5, h3: 10 },
  { d: 'M135 51 L150 49 L144 73 Z', x: 133, yTop: 48, h1: 9.5, yMid: 57.5, h2: 8, yBot: 65.5, h3: 9 },
  { d: 'M182 41 L197 37 L193 60 Z', x: 180, yTop: 36, h1: 9, yMid: 45, h2: 7.5, yBot: 52.5, h3: 9 },
] as const;

function OmanCornerBuntingSvg({ flip = false, className = '' }: { flip?: boolean; className?: string }) {
  const uid = useId().replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 260 110"
      fill="none"
      aria-hidden="true"
      className={`${className || 'w-44 sm:w-64 h-auto'} ${flip ? '-scale-x-100' : ''}`}
    >
      <defs>
        {OMAN_PENNANTS.map((pennant, idx) => (
          <clipPath key={idx} id={`oman-pennant-${uid}-${idx}`}>
            <path d={pennant.d} />
          </clipPath>
        ))}
      </defs>

      {/* Draped silk ribbons top-to-bottom: White -> Red -> Green + gold trim */}
      <path d="M0 0 C55 46 138 42 248 4 L256 14 C144 58 58 64 0 22 Z" fill="#FAF8F4" fillOpacity="0.95" />
      <path d="M0 0 C55 46 138 42 248 4" stroke="#D4B774" strokeWidth="0.9" strokeOpacity="0.75" />
      <path d="M0 16 C58 58 144 52 252 10 L256 18 C144 66 56 72 0 32 Z" fill="#C8102E" fillOpacity="0.92" />
      <path d="M0 28 C56 68 144 62 254 16 L258 24 C144 74 56 80 0 42 Z" fill="#00843D" fillOpacity="0.92" />
      <path d="M0 41 C56 80 144 74 258 24" stroke="#D4B774" strokeWidth="1.5" strokeOpacity="0.95" />

      {/* Hanging Omani pennant flags top-to-bottom: White -> Red -> Green with gold trim */}
      <g>
        {OMAN_PENNANTS.map((pennant, idx) => (
          <g key={idx}>
            <g clipPath={`url(#oman-pennant-${uid}-${idx})`}>
              <rect x={pennant.x} y={pennant.yTop} width="20" height={pennant.h1} fill="#FAF8F4" />
              <rect x={pennant.x} y={pennant.yMid} width="20" height={pennant.h2} fill="#C8102E" />
              <rect x={pennant.x} y={pennant.yBot} width="20" height={pennant.h3} fill="#00843D" />
            </g>
            <path d={pennant.d} stroke="#D4B774" strokeWidth="0.85" />
          </g>
        ))}
      </g>
    </svg>
  );
}

function GoldStarSparkSvg({ className = '', color = '#D4B774' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill={color} aria-hidden="true" className={className}>
      <path d="M12 2 L14.1 9.9 L22 12 L14.1 14.1 L12 22 L9.9 14.1 L2 12 L9.9 9.9 Z" />
    </svg>
  );
}

// ============================================================================
// PUBLIC SEASONAL COMPONENTS (Storefront + Admin Dashboard)
// ============================================================================

export function SeasonalGreetingBanner({ theme }: { theme?: SeasonalThemeId }) {
  const activeTheme = normalizeSeasonalTheme(theme);
  if (activeTheme === 'default') return null;

  const option = getSeasonalThemeOption(activeTheme);
  if (!option.bannerTextAr) return null;

  if (activeTheme === 'ramadan') {
    return (
      <div
        role="region"
        aria-label="تهنئة شهر رمضان المبارك"
        data-testid="seasonal-greeting-banner"
        data-seasonal-theme="ramadan"
        className="relative overflow-hidden bg-gradient-to-l from-[#070D1F] via-[#101D3D] to-[#070D1F] text-[#FAF8F4] border-b border-[#D4B774]/45"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,213,127,0.20),transparent_68%)]"
        />
        <div className="relative max-w-[1280px] mx-auto px-4 py-2 flex items-center justify-center gap-2.5 sm:gap-3.5 text-center">
          <RamadanCrescent3DSvg idPrefix="bnr-l" className="w-6 h-6 shrink-0 lazord-star-twinkle" />
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#F9E7AC]">
            {option.bannerTextAr}
          </p>
          <RamadanCrescent3DSvg idPrefix="bnr-r" className="w-6 h-6 shrink-0 -scale-x-100 lazord-star-twinkle" />
        </div>
      </div>
    );
  }

  if (activeTheme === 'eid_fitr') {
    return (
      <div
        role="region"
        aria-label="تهنئة عيد الفطر المبارك"
        data-testid="seasonal-greeting-banner"
        data-seasonal-theme="eid_fitr"
        className="relative overflow-hidden bg-gradient-to-l from-[#FAF0EA] via-[#FFFBF5] to-[#F8E7EB] text-[#3B262B] border-b border-[#DFC27D]/70"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,180,188,0.22),transparent_70%)]"
        />
        <div className="relative max-w-[1280px] mx-auto px-4 py-2 flex items-center justify-center gap-2.5 sm:gap-3.5 text-center">
          <EidGiftBox3DSvg className="w-6 h-6 shrink-0 lazord-gold-float" />
          <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#4A2E34]">
            {option.bannerTextAr}
          </p>
          <GoldStarSparkSvg color="#C99944" className="w-4 h-4 shrink-0 lazord-star-twinkle" />
        </div>
      </div>
    );
  }

  if (activeTheme === 'eid_adha') {
    return (
      <div
        role="region"
        aria-label="تهنئة عيد الأضحى المبارك"
        data-testid="seasonal-greeting-banner"
        data-seasonal-theme="eid_adha"
        className="relative overflow-hidden bg-gradient-to-l from-[#062218] via-[#0E3F2D] to-[#062218] text-[#FAF5EA] border-b border-[#D4AF5A]/55"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(230,196,110,0.18),transparent_68%)]"
        />
        <div className="relative max-w-[1280px] mx-auto px-4 py-2 flex items-center justify-center gap-2.5 sm:gap-3.5 text-center">
          <IslamicGeometricRosetteSvg
            className="w-5 h-5 shrink-0 lazord-gold-float"
            primary="#FAF5EA"
            secondary="#D4AF5A"
          />
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#F9E9B9]">
            {option.bannerTextAr}
          </p>
          <IslamicGeometricRosetteSvg
            className="w-5 h-5 shrink-0 lazord-gold-float"
            primary="#FAF5EA"
            secondary="#D4AF5A"
          />
        </div>
      </div>
    );
  }

  // Oman National Day — «روح عُمان»
  return (
    <div
      role="region"
      aria-label="تهنئة اليوم الوطني العُماني"
      data-testid="seasonal-greeting-banner"
      data-seasonal-theme="oman_national_day"
      className="relative overflow-hidden bg-[#141311] text-[#FAF8F4] border-b border-[#B59449]/50"
    >
      {/* Sleek tri-color ribbon along the very top edge: White (top) -> Red (middle) -> Green (bottom) */}
      <div aria-hidden="true" className="pointer-events-none h-[6px] w-full flex flex-col">
        <span className="flex-1 bg-[#FAF8F4]" />
        <span className="flex-1 bg-[#C8102E]" />
        <span className="flex-1 bg-[#00843D]" />
      </div>
      <div className="relative max-w-[1280px] mx-auto px-4 py-2 flex items-center justify-center gap-2.5 sm:gap-3.5 text-center">
        <OmanFlagMiniSvg className="w-6 h-4 shrink-0" />
        <OmanEmblemSvg className="w-5 h-5 shrink-0" />
        <p className="text-xs sm:text-sm font-medium tracking-wide text-[#F3DFA6]">
          {option.bannerTextAr}
        </p>
        <OmanEmblemSvg className="w-5 h-5 shrink-0 hidden sm:block" />
        <OmanFlagMiniSvg className="w-6 h-4 shrink-0 hidden sm:block" />
      </div>
    </div>
  );
}

export function SeasonalHeroDecorations({
  theme,
  compact = false,
}: {
  theme?: SeasonalThemeId;
  compact?: boolean;
}) {
  const activeTheme = normalizeSeasonalTheme(theme);
  if (activeTheme === 'default') return null;

  if (activeTheme === 'ramadan') {
    return (
      <div
        aria-hidden="true"
        data-testid={compact ? 'seasonal-compact-overlay' : 'seasonal-hero-overlay'}
        data-seasonal-theme="ramadan"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      >
        {/* Deep midnight navy nocturnal wash & warm golden horizon reflection */}
        <div
          className="absolute inset-0"
          style={{
            background: compact
              ? 'linear-gradient(to bottom, rgba(10,20,52,0.58), rgba(10,20,52,0.18) 70%, transparent)'
              : 'radial-gradient(ellipse at 22% 14%, rgba(28,51,108,0.58) 0%, rgba(11,20,46,0.45) 45%, transparent 80%)',
          }}
        />
        <div
          className={`absolute inset-x-0 top-0 ${
            compact ? 'h-full' : 'h-56'
          } bg-gradient-to-b from-[#0C1838]/70 via-[#D4B774]/8 to-transparent`}
        />

        {compact ? (
          <>
            <div className="hidden sm:block absolute -top-2 right-4 lazord-lantern-sway opacity-90 scale-50 origin-top">
              <RamadanLanternSvg idSuffix="cr1" height={64} chainHeight={8} />
            </div>
            <div className="hidden md:block absolute -top-2 left-6 lazord-lantern-sway-alt opacity-85 scale-50 origin-top">
              <RamadanLanternSvg idSuffix="cl1" height={64} chainHeight={10} />
            </div>
            <RamadanCrescent3DSvg
              idPrefix="cmoon"
              className="hidden lg:block absolute top-1 left-[16%] w-10 h-10 opacity-80 lazord-aura-breathe"
            />
          </>
        ) : (
          <>
            {/* Top corner Islamic girih filigree */}
            <IslamicGeometricRosetteSvg
              className="hidden md:block absolute -top-12 -right-12 w-44 h-44 opacity-25"
              primary="#F4D57F"
              secondary="#6B83C2"
            />

            {/* Hanging illuminated Arabic brass lanterns */}
            <div className="hidden sm:flex absolute top-0 right-4 lg:right-10 items-start gap-6 lg:gap-9">
              <div className="lazord-lantern-sway opacity-95">
                <RamadanLanternSvg idSuffix="r1" height={94} chainHeight={20} />
              </div>
              <div className="hidden lg:block lazord-lantern-sway-alt opacity-85">
                <RamadanLanternSvg idSuffix="r2" height={72} chainHeight={46} />
              </div>
            </div>

            <div className="absolute top-0 left-3 sm:left-8 lg:left-10 flex items-start gap-5 lg:gap-8">
              <div className="hidden lg:block lazord-lantern-sway-alt opacity-85">
                <RamadanLanternSvg idSuffix="l2" height={74} chainHeight={40} />
              </div>
              <div className="lazord-lantern-sway opacity-95 scale-75 sm:scale-100 origin-top">
                <RamadanLanternSvg idSuffix="l1" height={92} chainHeight={14} />
              </div>
            </div>

            {/* 3D Golden Crescent Moon & Celestial Twinkling Stars */}
            <RamadanCrescent3DSvg
              idPrefix="hero-moon"
              className="hidden lg:block absolute top-2 left-[52%] -translate-x-1/2 w-20 h-20 opacity-90 lazord-aura-breathe"
            />
            <GoldStarSparkSvg
              color="#FFF0BA"
              className="sm:hidden absolute top-4 left-20 w-3.5 h-3.5 lazord-star-twinkle"
            />
            <GoldStarSparkSvg
              color="#FFF0BA"
              className="hidden sm:block absolute top-10 right-[34%] w-4 h-4 lazord-star-twinkle"
            />
            <GoldStarSparkSvg
              color="#D4B774"
              className="hidden sm:block absolute top-20 left-[26%] w-3.5 h-3.5 lazord-star-twinkle"
            />
            <GoldStarSparkSvg
              color="#9EB7F5"
              className="hidden md:block absolute top-32 right-[18%] w-2.5 h-2.5 lazord-star-twinkle"
            />
          </>
        )}
      </div>
    );
  }

  if (activeTheme === 'eid_fitr') {
    return (
      <div
        aria-hidden="true"
        data-testid={compact ? 'seasonal-compact-overlay' : 'seasonal-hero-overlay'}
        data-seasonal-theme="eid_fitr"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      >
        {/* Warm ivory-champagne-blush celebratory radiance */}
        <div
          className="absolute inset-0"
          style={{
            background: compact
              ? 'linear-gradient(to bottom, rgba(232,180,188,0.22), rgba(223,194,125,0.14), transparent)'
              : 'radial-gradient(ellipse at 78% 18%, rgba(238,188,196,0.26) 0%, rgba(230,199,122,0.16) 44%, transparent 78%), radial-gradient(ellipse at 18% 80%, rgba(250,243,232,0.12) 0%, transparent 62%)',
          }}
        />

        {compact ? (
          <>
            <EidBalloonClusterSvg className="hidden sm:block absolute -top-2 left-4 w-14 h-auto opacity-85 lazord-balloon-drift" />
            <EidGiftBox3DSvg className="hidden md:block absolute bottom-1 right-5 w-11 h-11 opacity-85 lazord-gold-float" />
            <GoldStarSparkSvg
              color="#EAB8C1"
              className="hidden lg:block absolute top-3 left-[18%] w-4 h-4 lazord-star-twinkle"
            />
          </>
        ) : (
          <>
            {/* 3D Luxury Silk Balloon Clusters */}
            <div className="absolute -top-2 left-2 sm:left-8 lg:left-12 lazord-balloon-drift opacity-90 scale-75 sm:scale-100 origin-top-left">
              <EidBalloonClusterSvg className="w-24 sm:w-28 h-auto" />
            </div>
            <div
              className="hidden md:block absolute -top-2 right-6 lg:right-12 lazord-balloon-drift opacity-85"
              style={{ animationDelay: '1.1s' }}
            >
              <EidBalloonClusterSvg flip className="w-24 h-auto" />
            </div>

            {/* 3D Luxury Gift Boxes with Satin Ribbons */}
            <div className="hidden sm:block absolute bottom-4 left-5 lg:left-10 lazord-gold-float opacity-90">
              <EidGiftBox3DSvg className="w-16 h-16" />
            </div>
            <div
              className="hidden lg:block absolute bottom-4 right-8 lazord-gold-float opacity-85"
              style={{ animationDelay: '1.2s' }}
            >
              <EidGiftBox3DSvg className="w-14 h-14" />
            </div>

            {/* Festive Shimmering Confetti Petals & Stars */}
            <span
              className="absolute top-6 left-[28%] w-2.5 h-2.5 rounded-xs bg-[#EAB8C1] lazord-confetti-shimmer"
              style={{ animationDelay: '0.2s' }}
            />
            <span
              className="hidden sm:block absolute top-4 left-[44%] w-2 h-3 rounded-full bg-[#F5DC93] lazord-confetti-shimmer"
              style={{ animationDelay: '1.1s' }}
            />
            <span
              className="hidden md:block absolute top-10 right-[26%] w-2.5 h-2.5 rounded-xs bg-[#FAF3E8] lazord-confetti-shimmer"
              style={{ animationDelay: '2.0s' }}
            />
            <span
              className="hidden lg:block absolute top-8 right-[38%] w-2 h-2.5 rounded-full bg-[#D998A3] lazord-confetti-shimmer"
              style={{ animationDelay: '2.9s' }}
            />
            <GoldStarSparkSvg
              color="#FFF0BA"
              className="sm:hidden absolute top-5 left-28 w-3.5 h-3.5 lazord-star-twinkle"
            />
            <GoldStarSparkSvg
              color="#FFF0BA"
              className="hidden sm:block absolute top-8 right-[34%] w-4 h-4 lazord-star-twinkle"
            />
            <GoldStarSparkSvg
              color="#EAB8C1"
              className="hidden sm:block absolute top-24 left-[32%] w-3.5 h-3.5 lazord-star-twinkle"
            />
          </>
        )}
      </div>
    );
  }

  if (activeTheme === 'eid_adha') {
    return (
      <div
        aria-hidden="true"
        data-testid={compact ? 'seasonal-compact-overlay' : 'seasonal-hero-overlay'}
        data-seasonal-theme="eid_adha"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      >
        {/* Emerald-Gold architectural sanctuary ambiance */}
        <div
          className="absolute inset-0"
          style={{
            background: compact
              ? 'linear-gradient(to bottom, rgba(11,59,41,0.52), rgba(212,175,90,0.08), transparent)'
              : 'radial-gradient(ellipse at 50% 0%, rgba(15,69,49,0.52) 0%, rgba(9,42,30,0.34) 48%, transparent 82%)',
          }}
        />

        {compact ? (
          <>
            <EidAdhaArabianArchSvg className="absolute top-0 right-0 w-24 h-24 opacity-80" />
            <EidAdhaArabianArchSvg flip className="hidden sm:block absolute top-0 left-0 w-24 h-24 opacity-80" />
            <EidAdhaLanternSvg idSuffix="ca1" height={54} />
          </>
        ) : (
          <>
            {/* Ornate Arabian Scalloped Horseshoe Arches framing top corners without crossing hero copy */}
            <EidAdhaArabianArchSvg className="absolute -top-1 -right-1 w-20 sm:w-36 h-auto opacity-85" />
            <EidAdhaArabianArchSvg flip className="absolute -top-1 -left-1 w-20 sm:w-36 h-auto opacity-85" />

            {/* Hanging Emerald & Gold Palace Lanterns */}
            <div className="hidden sm:block absolute top-0 right-24 lg:right-32 lazord-lantern-sway opacity-90">
              <EidAdhaLanternSvg idSuffix="ar1" height={86} />
            </div>
            <div className="hidden lg:block absolute top-0 left-28 lazord-lantern-sway-alt opacity-90">
              <EidAdhaLanternSvg idSuffix="al1" height={82} />
            </div>

            {/* Islamic Geometric Arabesque Rosettes */}
            <IslamicGeometricRosetteSvg
              className="hidden md:block absolute top-5 left-[52%] -translate-x-1/2 w-18 h-18 opacity-65 lazord-gold-float"
              primary="#E6C46E"
              secondary="#FAF5EA"
            />
            <GoldStarSparkSvg
              color="#FAF5EA"
              className="sm:hidden absolute top-5 left-24 w-3.5 h-3.5 lazord-star-twinkle"
            />
            <GoldStarSparkSvg
              color="#FAF5EA"
              className="hidden sm:block absolute top-10 right-[36%] w-3.5 h-3.5 lazord-star-twinkle"
            />
            <GoldStarSparkSvg
              color="#D4AF5A"
              className="hidden md:block bottom-14 right-[15%] w-4 h-4 lazord-gold-float"
            />
          </>
        )}
      </div>
    );
  }

  // Oman National Day — «روح عُمان» Hero Canopy
  return (
    <div
      aria-hidden="true"
      data-testid={compact ? 'seasonal-compact-overlay' : 'seasonal-hero-overlay'}
      data-seasonal-theme="oman_national_day"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Subtle tri-color radiance top-to-bottom: White -> Red -> Green */}
      <div
        className={`absolute inset-x-0 top-0 ${compact ? 'h-full' : 'h-44'}`}
        style={{
          background:
            'linear-gradient(to bottom, rgba(250,248,244,0.10) 0%, rgba(200,16,46,0.08) 45%, rgba(0,132,61,0.10) 80%, transparent 100%)',
        }}
      />

      {compact ? (
        <>
          <div className="hidden sm:block absolute top-0 left-0 lazord-bunting-sway opacity-80">
            <OmanCornerBuntingSvg className="w-28 h-auto" />
          </div>
          <div className="hidden md:block absolute top-0 right-0 lazord-bunting-sway opacity-80">
            <OmanCornerBuntingSvg flip className="w-28 h-auto" />
          </div>
          <div className="hidden lg:block absolute top-2.5 left-[18%] opacity-85">
            <OmanEmblemSvg className="w-8 h-8" />
          </div>
        </>
      ) : (
        <>
          {/* Draped Omani silk bunting ribbons & pennants (White top -> Red middle -> Green bottom) */}
          <div className="absolute top-0 left-0 lazord-bunting-sway opacity-95 scale-75 sm:scale-100 origin-top-left">
            <OmanCornerBuntingSvg />
          </div>
          <div className="hidden sm:block absolute top-0 right-0 lazord-bunting-sway opacity-95">
            <OmanCornerBuntingSvg flip />
          </div>

          {/* Omani Heritage Fort Arch Silhouette & Oman Map Silhouette in clear outer margins */}
          <OmanHeritageArchSvg className="hidden lg:block absolute bottom-0 left-4 w-32 h-auto opacity-75" />
          <OmanMapSilhouetteSvg className="hidden xl:block absolute top-24 left-3 w-16 h-20 opacity-80 lazord-aura-breathe" />

          {/* Refined Festive Fireworks Starbursts */}
          <OmanFireworksBurstSvg className="hidden md:block absolute top-8 right-[28%] w-16 h-16 opacity-80 lazord-firework-burst" />
          <div style={{ animationDelay: '1.8s' }} className="hidden lg:block absolute top-20 left-[28%] lazord-firework-burst">
            <OmanFireworksBurstSvg className="w-12 h-12 opacity-70" />
          </div>

          {/* Prominent sculptural Omani Khanjar & Swords Emblem */}
          <div className="hidden lg:block absolute top-4 left-[52%] -translate-x-1/2 opacity-90">
            <OmanEmblemSvg className="w-12 h-12 drop-shadow-[0_2px_10px_rgba(212,183,116,0.4)]" />
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Full-page ambient seasonal frame distributed tastefully across outer margins and corners
 * of both the Storefront and Admin Dashboard.
 * Strictly pointer-events-none so it never blocks any clicks, tables, forms, or buttons.
 */
export function SeasonalPageCanvas({
  theme,
  variant = 'storefront',
}: {
  theme?: SeasonalThemeId;
  variant?: 'storefront' | 'admin';
}) {
  const activeTheme = normalizeSeasonalTheme(theme);
  if (activeTheme === 'default') return null;

  const isAdmin = variant === 'admin';
  const sideOpacity = isAdmin ? 'opacity-55' : 'opacity-80';
  const cornerOpacity = isAdmin ? 'opacity-45' : 'opacity-70';

  if (activeTheme === 'ramadan') {
    return (
      <div
        aria-hidden="true"
        data-testid={`seasonal-page-canvas-${variant}`}
        data-seasonal-theme="ramadan"
        className="pointer-events-none select-none fixed inset-0 overflow-hidden z-[15]"
      >
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0D1A3B]/14 via-[#B59449]/8 to-transparent" />

        <div className={`hidden xl:flex flex-col items-center gap-4 absolute top-[32%] right-3 ${sideOpacity}`}>
          <div className="lazord-lantern-sway">
            <RamadanLanternSvg idSuffix={`side-r-${variant}`} height={80} chainHeight={28} />
          </div>
          <GoldStarSparkSvg color="#F4D57F" className="w-4 h-4 lazord-star-twinkle" />
        </div>

        <div className={`hidden xl:flex flex-col items-center gap-4 absolute top-[44%] left-3 ${sideOpacity}`}>
          <RamadanCrescent3DSvg idPrefix={`side-moon-${variant}`} className="w-14 h-14 lazord-aura-breathe" />
          <div className="lazord-lantern-sway-alt">
            <RamadanLanternSvg idSuffix={`side-l-${variant}`} height={72} chainHeight={22} />
          </div>
        </div>

        <div className={`hidden sm:flex absolute bottom-4 right-4 items-end gap-2 ${cornerOpacity}`}>
          <IslamicGeometricRosetteSvg
            className="w-16 h-16 sm:w-24 sm:h-24 opacity-60"
            primary="#B59449"
            secondary="#1B2F63"
          />
        </div>
        <div className={`hidden sm:flex absolute bottom-4 left-4 items-center gap-2 ${cornerOpacity}`}>
          <RamadanCrescent3DSvg idPrefix={`corner-moon-${variant}`} className="w-12 h-12 lazord-star-twinkle" />
        </div>
      </div>
    );
  }

  if (activeTheme === 'eid_fitr') {
    return (
      <div
        aria-hidden="true"
        data-testid={`seasonal-page-canvas-${variant}`}
        data-seasonal-theme="eid_fitr"
        className="pointer-events-none select-none fixed inset-0 overflow-hidden z-[15]"
      >
        <div
          className="absolute inset-x-0 bottom-0 h-24"
          style={{
            background: 'linear-gradient(to top, rgba(232,180,188,0.14), rgba(223,194,125,0.06), transparent)',
          }}
        />

        {/* Mid-page floating luxury silk balloon clusters along wide outer margins */}
        <div className={`hidden xl:flex flex-col items-center gap-4 absolute top-[34%] right-2 ${sideOpacity}`}>
          <EidBalloonClusterSvg className="w-20 h-auto lazord-balloon-drift" />
          <GoldStarSparkSvg color="#E5A9B3" className="w-4 h-4 lazord-star-twinkle" />
        </div>

        <div className={`hidden xl:flex flex-col items-center gap-4 absolute top-[46%] left-2 ${sideOpacity}`}>
          <GoldStarSparkSvg color="#D4B774" className="w-4 h-4 lazord-star-twinkle" />
          <EidBalloonClusterSvg flip className="w-20 h-auto lazord-balloon-drift" />
        </div>

        {/* Lower corner 3D Gift Boxes & festive sparkles */}
        <div className={`hidden sm:block absolute bottom-4 right-4 ${cornerOpacity}`}>
          <EidGiftBox3DSvg className="w-14 h-14 lazord-gold-float" />
        </div>
        <div className={`hidden sm:block absolute bottom-4 left-4 ${cornerOpacity}`}>
          <EidBalloonClusterSvg className="w-14 h-auto lazord-balloon-drift" />
        </div>
      </div>
    );
  }

  if (activeTheme === 'eid_adha') {
    return (
      <div
        aria-hidden="true"
        data-testid={`seasonal-page-canvas-${variant}`}
        data-seasonal-theme="eid_adha"
        className="pointer-events-none select-none fixed inset-0 overflow-hidden z-[15]"
      >
        <div
          className="absolute inset-x-0 bottom-0 h-24"
          style={{
            background: 'linear-gradient(to top, rgba(13,60,43,0.14), rgba(212,175,90,0.06), transparent)',
          }}
        />

        <div className={`hidden xl:flex flex-col items-center gap-4 absolute top-[34%] right-3 ${sideOpacity}`}>
          <EidAdhaLanternSvg idSuffix={`side-ar-${variant}`} height={76} />
          <IslamicGeometricRosetteSvg
            className="w-14 h-14 lazord-gold-float"
            primary="#D4AF5A"
            secondary="#14583E"
          />
        </div>

        <div className={`hidden xl:flex flex-col items-center gap-4 absolute top-[46%] left-3 ${sideOpacity}`}>
          <IslamicGeometricRosetteSvg
            className="w-16 h-16 lazord-gold-float"
            primary="#D4AF5A"
            secondary="#14583E"
          />
          <EidAdhaLanternSvg idSuffix={`side-al-${variant}`} height={72} />
        </div>

        <div className={`hidden sm:block absolute -bottom-10 -right-10 ${cornerOpacity}`}>
          <IslamicGeometricRosetteSvg
            className="w-24 h-24 sm:w-36 sm:h-36"
            primary="#D4AF5A"
            secondary="#0E422F"
          />
        </div>
        <div className={`hidden sm:block absolute -bottom-10 -left-10 ${cornerOpacity}`}>
          <IslamicGeometricRosetteSvg
            className="w-28 h-28"
            primary="#D4AF5A"
            secondary="#0E422F"
          />
        </div>
      </div>
    );
  }

  // Oman National Day — «روح عُمان» full-page ambient frame
  return (
    <div
      aria-hidden="true"
      data-testid={`seasonal-page-canvas-${variant}`}
      data-seasonal-theme="oman_national_day"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-[15]"
    >
      {/* Sleek subtle national bottom edge ribbon: White (top) -> Red (middle) -> Green (bottom) */}
      <div className="absolute inset-x-0 bottom-0 h-[6px] flex flex-col opacity-90">
        <span className="flex-1 bg-[#FAF8F4]" />
        <span className="flex-1 bg-[#C8102E]" />
        <span className="flex-1 bg-[#00843D]" />
      </div>

      {/* Mid-page desktop side map, flags & Khanjar crests */}
      <div className={`hidden xl:flex flex-col items-center gap-3.5 absolute top-[35%] right-3 ${sideOpacity}`}>
        <OmanFlagMiniSvg className="w-9 h-6 drop-shadow-sm" />
        <OmanMapSilhouetteSvg className="w-16 h-20 lazord-aura-breathe" />
        <OmanFlagMiniSvg className="w-9 h-6 drop-shadow-sm" />
      </div>

      <div className={`hidden xl:flex flex-col items-center gap-3.5 absolute top-[46%] left-3 ${sideOpacity}`}>
        <OmanEmblemSvg className="w-10 h-10" />
        <OmanFireworksBurstSvg className="w-12 h-12 lazord-firework-burst" />
        <OmanFlagMiniSvg className="w-9 h-6 drop-shadow-sm" />
      </div>

      <div className={`hidden sm:flex absolute bottom-5 right-5 items-center gap-2 ${cornerOpacity}`}>
        <OmanEmblemSvg className="w-7 h-7 sm:w-9 sm:h-9" />
      </div>
      <div className={`hidden sm:flex absolute bottom-5 left-5 items-center gap-2 ${cornerOpacity}`}>
        <OmanFlagMiniSvg className="w-8 h-5" />
      </div>
    </div>
  );
}

export function SeasonalSectionDivider({
  theme,
  className = '',
}: {
  theme?: SeasonalThemeId;
  className?: string;
}) {
  const activeTheme = normalizeSeasonalTheme(theme);
  if (activeTheme === 'default') return null;

  const option = getSeasonalThemeOption(activeTheme);

  const badgePalette: Record<Exclude<SeasonalThemeId, 'default'>, string> = {
    ramadan: 'bg-[#0C1735] border-[#D4B774]/55 text-[#F9E7AC]',
    eid_fitr: 'bg-[#FFF9F2] border-[#DFC27D] text-[#513238]',
    eid_adha: 'bg-[#093223] border-[#D4AF5A]/55 text-[#F9E9B9]',
    oman_national_day: 'bg-[#141311] border-[#B59449]/50 text-[#F3DFA6]',
  };

  return (
    <div
      aria-hidden="true"
      data-testid="seasonal-section-divider"
      data-seasonal-theme={activeTheme}
      className={`pointer-events-none select-none max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 ${className}`}
    >
      <div className="flex items-center justify-center gap-3 sm:gap-4">
        <span className="h-px flex-1 bg-gradient-to-l from-[#B59449]/60 via-[#D7CCB8] to-transparent" />
        <div
          className={`inline-flex items-center gap-2.5 px-4 py-1.5 rounded-md border shadow-xs ${badgePalette[activeTheme]}`}
        >
          {activeTheme === 'ramadan' && (
            <RamadanCrescent3DSvg idPrefix="div" className="w-4 h-4 lazord-star-twinkle" />
          )}
          {activeTheme === 'eid_fitr' && (
            <EidGiftBox3DSvg className="w-4 h-4 lazord-gold-float" />
          )}
          {activeTheme === 'eid_adha' && (
            <IslamicGeometricRosetteSvg className="w-4 h-4" primary="#FAF5EA" secondary="#D4AF5A" />
          )}
          {activeTheme === 'oman_national_day' && (
            <>
              <OmanFlagMiniSvg className="w-5 h-3.5" />
              <OmanEmblemSvg className="w-4 h-4" />
            </>
          )}
          <span className="text-[11px] sm:text-xs font-semibold whitespace-nowrap">
            {option.titleAr}
          </span>
        </div>
        <span className="h-px flex-1 bg-gradient-to-r from-[#B59449]/60 via-[#D7CCB8] to-transparent" />
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN LIVE STOREFRONT PREVIEW MODAL
// ============================================================================

export function SeasonalStorefrontPreviewModal({
  theme,
  isActiveSaved,
  saving,
  previewViewport,
  onChangeViewport,
  onActivate,
  onDeactivate,
  onClose,
}: {
  theme: SeasonalThemeId | null;
  isActiveSaved: boolean;
  saving: boolean;
  previewViewport: 'desktop' | 'mobile';
  onChangeViewport: (mode: 'desktop' | 'mobile') => void;
  onActivate: (themeId: SeasonalThemeId) => void;
  onDeactivate: () => void;
  onClose: () => void;
}) {
  if (!theme) return null;
  const option = getSeasonalThemeOption(theme);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="seasonal-preview-modal-title"
      data-testid="seasonal-preview-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-xs"
    >
      <div className="w-full max-w-5xl max-h-[92dvh] flex flex-col bg-[#FAF8F4] border border-[#DFD6C3] rounded-2xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#141311] text-[#FAF8F4] flex flex-wrap items-center justify-between gap-3 shrink-0 border-b border-[#2F2A22]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-[#D4B774] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h3 id="seasonal-preview-modal-title" className="text-sm sm:text-base font-bold truncate">
                معاينة حية للمتجر — {option.titleAr}
              </h3>
              <p className="text-[11px] text-[#B5AEA0] truncate">{option.subtitleAr}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex items-center p-0.5 rounded-lg bg-[#221F1B] border border-[#383229]">
              <button
                type="button"
                onClick={() => onChangeViewport('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  previewViewport === 'desktop'
                    ? 'bg-[#B59449] text-[#141311]'
                    : 'text-[#CFC7B8] hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span>سطح المكتب</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeViewport('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  previewViewport === 'mobile'
                    ? 'bg-[#B59449] text-[#141311]'
                    : 'text-[#CFC7B8] hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>الجوال</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق المعاينة"
              data-testid="close-seasonal-preview-btn"
              className="p-2 min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-[#CFC7B8] hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Live Simulated Storefront Frame */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-6 bg-[#ECE6DA] flex justify-center">
          <div
            className={`w-full transition-all duration-300 bg-[#FAF8F4] border border-[#D7CCB8] rounded-xl overflow-hidden shadow-xl ${
              previewViewport === 'mobile' ? 'max-w-[390px]' : 'max-w-full'
            }`}
          >
            {/* 1. Live Greeting Banner */}
            <SeasonalGreetingBanner theme={theme} />

            {/* 2. Simulated Store Header */}
            <div className="px-4 sm:px-6 py-3 bg-[#FAF8F4] border-b border-[#E7E0D2] flex items-center justify-between">
              <span className="font-editorial text-lg font-bold text-[#141311]">LAZORD | لازورد</span>
              <div className="flex items-center gap-2 text-xs text-[#4F4A42]">
                <span className="px-2.5 py-1 rounded border border-[#D7CCB8] bg-white">تتبع طلبك</span>
                <span className="px-2.5 py-1 rounded bg-[#141311] text-[#FAF8F4]">السلة (0)</span>
              </div>
            </div>

            {/* 3. Live Hero Preview with Decorations */}
            <div className="relative overflow-hidden bg-[#141311] text-[#FAF8F4] px-5 sm:px-10 py-10 sm:py-14">
              <SeasonalHeroDecorations theme={theme} />
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-7 space-y-3 text-start">
                  <p className="text-xs text-[#D4B774] font-medium">
                    دار العطور الملكية · البخور العماني الأصيل
                  </p>
                  <h4 className="font-editorial text-2xl sm:text-3xl font-bold text-[#FAF8F4]">
                    LAZORD | لازورد
                  </h4>
                  <p className="text-xs sm:text-sm text-[#DDD6C8] leading-relaxed max-w-md">
                    تجربة عطرية فاخرة تمزج العود المعتّق والزعفران واللبان العماني في أجواء موسمية راقية.
                  </p>
                  <span className="inline-flex px-4 py-2 rounded-lg bg-[#B59449] text-[#141311] text-xs font-bold">
                    استكشف المجموعة
                  </span>
                </div>
                <div className="sm:col-span-5">
                  <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#383229] shadow-lg">
                    <img
                      src={option.previewImage}
                      alt={option.titleAr}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Live Section Divider + Sample Store Cards */}
            <SeasonalSectionDivider theme={theme} className="pb-4" />
            <div className="px-4 sm:px-8 pb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {['عود لازورد الملكي', 'عنبر مخملي', 'بخور الديوان الفاخر'].map((title) => (
                <div
                  key={title}
                  className="bg-white border border-[#E7E0D2] rounded-xl p-3.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[#181715]">{title}</p>
                    <p className="text-[11px] text-[#8E6F2D] font-mono">34.000 ر.ع</p>
                  </div>
                  <span className="px-2.5 py-1.5 rounded-md bg-[#141311] text-[#FAF8F4] text-[11px] font-medium">
                    + أضف للسلة
                  </span>
                </div>
              ))}
            </div>

            {/* 5. Live Footer Canopy */}
            <div className="relative overflow-hidden bg-[#141311] text-[#B5AEA0] px-5 py-6 text-center border-t border-[#2B2721]">
              <SeasonalHeroDecorations theme={theme} compact />
              <p className="relative z-10 text-xs">© LAZORD · جميع الحقوق محفوظة لدار لازورد</p>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-4 sm:px-6 py-3.5 bg-white border-t border-[#E7E0D2] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-[#615B52]">
            {isActiveSaved
              ? 'هذه الزينة مفعّلة حالياً على متجرك.'
              : 'هذه معاينة مباشرة لما سيشاهده عملاؤك عند التفعيل.'}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            {isActiveSaved && theme !== 'default' && (
              <button
                type="button"
                disabled={saving}
                onClick={onDeactivate}
                className="px-4 py-2 min-h-[42px] rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 text-red-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                إلغاء التفعيل
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => onActivate(theme)}
              className="px-5 py-2 min-h-[42px] rounded-lg bg-[#141311] hover:bg-[#8E6F2D] disabled:opacity-60 text-[#FAF8F4] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              {saving
                ? 'جاري التفعيل...'
                : theme === 'default'
                  ? 'العودة للوضع الافتراضي'
                  : 'تفعيل الزينة الآن'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
