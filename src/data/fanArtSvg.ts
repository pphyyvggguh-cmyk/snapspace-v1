// High-resolution, transparent-background multi-color SVG artwork library
// for SNAPSPACE Fan Theme Collections (F1, Frieren Anime, Music & Songs).

export function svgToDataUrl(svg: string): string {
  const normalized = svg.trim();
  if (typeof btoa !== 'undefined' && typeof encodeURIComponent !== 'undefined') {
    const encoded = encodeURIComponent(normalized).replace(
      /%([0-9A-F]{2})/g,
      (_, p1) => String.fromCharCode(parseInt(p1, 16))
    );
    return `data:image/svg+xml;base64,${btoa(encoded)}`;
  }
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(normalized)}`;
}

// ============================================================================
// 1. FORMULA 1 REALISTIC VECTOR ASSETS
// ============================================================================

export function buildF1CarSvg(
  primary: string,
  secondary: string,
  accent: string,
  carNumber: string
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 80" width="360" height="160">
    <!-- Rear Wing -->
    <rect x="10" y="24" width="14" height="32" rx="2" fill="#18181C" stroke="${accent}" stroke-width="1.5"/>
    <rect x="8" y="21" width="6" height="38" rx="1" fill="${primary}"/>
    <!-- Rear Diffuser & Floor -->
    <path d="M24 30 L125 32 L145 37 L145 43 L125 48 L24 50 Z" fill="#18181C"/>
    <!-- Rear Tires (Pirelli stripe) -->
    <rect x="26" y="10" width="24" height="15" rx="4" fill="#151518" stroke="#2D2D34" stroke-width="1.5"/>
    <rect x="30" y="13" width="16" height="9" rx="2" fill="none" stroke="${accent}" stroke-width="1.2" stroke-dasharray="6 3"/>
    <rect x="26" y="55" width="24" height="15" rx="4" fill="#151518" stroke="#2D2D34" stroke-width="1.5"/>
    <rect x="30" y="58" width="16" height="9" rx="2" fill="none" stroke="${accent}" stroke-width="1.2" stroke-dasharray="6 3"/>
    <!-- Chassis & Sidepods -->
    <path d="M22 33 C42 22, 82 22, 112 31 L160 36 L160 44 L112 49 C82 58, 42 58, 22 47 Z" fill="${primary}"/>
    <path d="M44 29 C64 25, 88 26, 108 32 L108 36 L44 35 Z" fill="${secondary}" opacity="0.92"/>
    <path d="M44 51 C64 55, 88 54, 108 48 L108 44 L44 45 Z" fill="${secondary}" opacity="0.92"/>
    <!-- Engine Cover Fin & Number -->
    <rect x="44" y="37" width="46" height="6" rx="3" fill="#151518"/>
    <circle cx="90" cy="40" r="8" fill="#151518" stroke="${accent}" stroke-width="1.5"/>
    <text x="90" y="43.5" text-anchor="middle" font-family="Barlow Condensed, Oswald, sans-serif" font-weight="800" font-size="10" fill="#FFFFFF">${carNumber}</text>
    <!-- Cockpit & Halo -->
    <ellipse cx="106" cy="40" rx="11" ry="5.5" fill="#101014"/>
    <path d="M97 40 C102 35, 113 35, 118 40 C113 45, 102 45, 97 40 Z" fill="none" stroke="#2A2A32" stroke-width="2.5"/>
    <line x1="106" y1="40" x2="118" y2="40" stroke="#2A2A32" stroke-width="2.2"/>
    <!-- Front Tires -->
    <rect x="122" y="11" width="22" height="13" rx="3.5" fill="#151518" stroke="#2D2D34" stroke-width="1.5"/>
    <rect x="125" y="14" width="16" height="7" rx="2" fill="none" stroke="${accent}" stroke-width="1.1" stroke-dasharray="5 3"/>
    <rect x="122" y="56" width="22" height="13" rx="3.5" fill="#151518" stroke="#2D2D34" stroke-width="1.5"/>
    <rect x="125" y="59" width="16" height="7" rx="2" fill="none" stroke="${accent}" stroke-width="1.1" stroke-dasharray="5 3"/>
    <!-- Front Suspension Wishbones -->
    <line x1="128" y1="24" x2="136" y2="36" stroke="#2D2D34" stroke-width="2"/>
    <line x1="138" y1="24" x2="142" y2="36" stroke="#2D2D34" stroke-width="1.8"/>
    <line x1="128" y1="56" x2="136" y2="44" stroke="#2D2D34" stroke-width="2"/>
    <line x1="138" y1="56" x2="142" y2="44" stroke="#2D2D34" stroke-width="1.8"/>
    <!-- Front Wing -->
    <path d="M153 16 L168 18 L171 40 L168 62 L153 64 L157 40 Z" fill="#18181C" stroke="${accent}" stroke-width="1.4"/>
    <path d="M161 20 L165 40 L161 60" fill="none" stroke="${primary}" stroke-width="2"/>
  </svg>`;
}

export function buildF1HelmetSvg(
  primary: string,
  secondary: string,
  numberText: string
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
    <!-- Helmet Shell -->
    <path d="M20 72 C18 40, 38 18, 66 18 C92 18, 106 38, 104 64 L106 84 C106 94, 96 100, 82 100 L36 100 C25 100, 20 88, 20 72 Z" fill="${primary}" stroke="#141418" stroke-width="3"/>
    <!-- Aero Stripe & Crown -->
    <path d="M24 54 C44 36, 76 34, 100 48 L102 58 C78 46, 46 46, 22 64 Z" fill="${secondary}"/>
    <path d="M40 23 C54 19, 72 20, 86 28 L76 35 C62 30, 50 30, 36 34 Z" fill="#FFFFFF" opacity="0.25"/>
    <!-- Rear Spoiler -->
    <path d="M16 56 L26 48 L28 72 L18 76 Z" fill="#1A1A20"/>
    <!-- Iridescent Visor -->
    <path d="M56 44 C76 42, 98 46, 104 58 L102 72 C88 76, 66 75, 52 67 C48 60, 49 48, 56 44 Z" fill="#101824" stroke="#E2E8F0" stroke-width="2"/>
    <path d="M60 48 C74 47, 90 50, 98 58 L92 62 C82 55, 68 54, 58 54 Z" fill="#38BDF8" opacity="0.45"/>
    <!-- Chin Vent & Number -->
    <rect x="78" y="81" width="16" height="8" rx="3" fill="#18181C"/>
    <circle cx="38" cy="82" r="11" fill="#141418" stroke="#FFFFFF" stroke-width="1.5"/>
    <text x="38" y="86" text-anchor="middle" font-family="Barlow Condensed, Oswald, sans-serif" font-weight="800" font-size="11" fill="#FFFFFF">${numberText}</text>
  </svg>`;
}

export function buildDriverBadgeSvg(
  driverName: string,
  numberText: string,
  teamColor: string,
  accentColor: string,
  suitColor: string,
  countryCode: string
): string {
  const shortName = driverName.split(' ').slice(-1)[0].toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="240" height="280">
    <!-- Collectible Card Frame -->
    <rect x="6" y="6" width="108" height="128" rx="14" fill="#141418" stroke="${teamColor}" stroke-width="3.5"/>
    <rect x="11" y="11" width="98" height="90" rx="10" fill="#20222A"/>
    <!-- Diagonal Track Accent -->
    <path d="M11 72 L109 42 L109 101 L11 101 Z" fill="${teamColor}" opacity="0.22"/>
    <!-- Race Suit & Helmet Silhouette (Authorized Photo Slot) -->
    <path d="M28 101 C30 79, 44 74, 60 74 C76 74, 90 79, 92 101 Z" fill="${suitColor}"/>
    <path d="M44 74 L60 88 L76 74" fill="none" stroke="${accentColor}" stroke-width="2.5"/>
    <circle cx="60" cy="48" r="19" fill="${teamColor}" stroke="#FFFFFF" stroke-width="2"/>
    <path d="M47 45 C54 41, 66 41, 73 45 L71 54 C64 56, 56 56, 49 54 Z" fill="#111622"/>
    <!-- Driver Number Badge -->
    <rect x="74" y="16" width="28" height="20" rx="6" fill="${teamColor}"/>
    <text x="88" y="30" text-anchor="middle" font-family="Barlow Condensed, Oswald, sans-serif" font-weight="800" font-size="13" fill="#FFFFFF">${numberText}</text>
    <!-- Country Badge -->
    <rect x="17" y="17" width="26" height="15" rx="4" fill="#141418" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="1"/>
    <text x="30" y="27.5" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="8.5" fill="#FFFFFF">${countryCode}</text>
    <!-- Driver Nameplate -->
    <text x="60" y="117" text-anchor="middle" font-family="Barlow Condensed, Oswald, sans-serif" font-weight="800" font-size="15" letter-spacing="1" fill="#FFFFFF">${shortName}</text>
    <text x="60" y="128" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="6.8" fill="${accentColor}">PHOTO SLOT · TAP TO SWAP</text>
  </svg>`;
}

export function buildRacingNumberSvg(
  num: string,
  fillColor: string,
  strokeColor: string,
  bgColor: string
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
    <path d="M18 22 L106 14 L98 98 L10 106 Z" fill="${bgColor}" stroke="${strokeColor}" stroke-width="3.5"/>
    <path d="M22 28 L100 22" stroke="${fillColor}" stroke-width="3" opacity="0.65"/>
    <text x="58" y="79" text-anchor="middle" font-family="Barlow Condensed, Oswald, sans-serif" font-style="italic" font-weight="800" font-size="56" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.5">${num}</text>
  </svg>`;
}

export function buildTeamEmblemSvg(
  team: 'ferrari' | 'mclaren' | 'mercedes'
): string {
  if (team === 'ferrari') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 130" width="240" height="260">
      <path d="M22 14 H98 V66 C98 94, 60 118, 60 118 C60 118, 22 94, 22 66 Z" fill="#FACC15" stroke="#141418" stroke-width="4"/>
      <rect x="24" y="16" width="72" height="9" fill="#16A34A"/>
      <rect x="24" y="25" width="72" height="9" fill="#FFFFFF"/>
      <rect x="24" y="34" width="72" height="9" fill="#DC0000"/>
      <path d="M52 88 C49 72, 54 58, 66 50 C71 47, 74 52, 70 57 C75 59, 77 66, 70 72 C73 80, 68 92, 60 98 C55 95, 53 91, 52 88 Z" fill="#141418"/>
      <text x="60" y="109" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="11" letter-spacing="1.5" fill="#141418">SCUDERIA</text>
    </svg>`;
  }
  if (team === 'mclaren') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" width="280" height="200">
      <rect x="10" y="14" width="120" height="72" rx="14" fill="#16161A" stroke="#FF8000" stroke-width="3.5"/>
      <path d="M28 58 C48 28, 92 22, 114 36 C96 42, 76 50, 56 64 C48 54, 38 54, 28 58 Z" fill="#FF8000"/>
      <text x="70" y="75" text-anchor="middle" font-family="Oswald, sans-serif" font-weight="700" font-size="14" letter-spacing="2.5" fill="#FFFFFF">PAPAYA RACING</text>
    </svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
    <circle cx="60" cy="60" r="48" fill="#12151A" stroke="#D1D5DB" stroke-width="5"/>
    <circle cx="60" cy="60" r="41" fill="none" stroke="#00D2BE" stroke-width="2"/>
    <path d="M60 19 L65 55 L96 81 L60 66 L24 81 L55 55 Z" fill="#E5E7EB"/>
  </svg>`;
}

export function buildPodiumTrophySvg(accent: string, label: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
    <!-- Podium Steps -->
    <rect x="14" y="84" width="28" height="24" rx="2" fill="#2A2A32"/>
    <rect x="44" y="72" width="32" height="36" rx="2" fill="${accent}"/>
    <rect x="78" y="90" width="28" height="18" rx="2" fill="#2A2A32"/>
    <text x="28" y="100" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="12" fill="#FFFFFF">2</text>
    <text x="60" y="94" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="16" fill="#FFFFFF">1</text>
    <text x="92" y="103" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="11" fill="#FFFFFF">3</text>
    <!-- Trophy Cup -->
    <path d="M46 24 H74 L70 50 C69 57, 51 57, 50 50 Z" fill="#FBBF24" stroke="#141418" stroke-width="2"/>
    <path d="M46 29 C37 29, 37 42, 47 43" fill="none" stroke="#FBBF24" stroke-width="3"/>
    <path d="M74 29 C83 29, 83 42, 73 43" fill="none" stroke="#FBBF24" stroke-width="3"/>
    <rect x="57" y="54" width="6" height="10" fill="#FBBF24"/>
    <rect x="50" y="64" width="20" height="5" rx="2" fill="#141418"/>
    <text x="60" y="17" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="800" font-size="12" letter-spacing="1.5" fill="${accent}">${label}</text>
  </svg>`;
}

export function buildCircuitMapSvg(accent: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" width="280" height="200">
    <path d="M25 68 C16 68, 16 48, 30 42 L68 24 C84 16, 114 20, 120 38 C126 54, 102 62, 92 52 C84 44, 68 58, 76 70 C84 82, 42 84, 25 68 Z" fill="none" stroke="#18181C" stroke-width="8" stroke-linejoin="round"/>
    <path d="M25 68 C16 68, 16 48, 30 42 L68 24 C84 16, 114 20, 120 38 C126 54, 102 62, 92 52 C84 44, 68 58, 76 70 C84 82, 42 84, 25 68 Z" fill="none" stroke="${accent}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="44" cy="35" r="4" fill="#FFFFFF" stroke="${accent}" stroke-width="2"/>
  </svg>`;
}

// ============================================================================
// 2. FRIEREN ANIME CHARACTER ILLUSTRATIONS, CHIBIS & MAGIC ARTWORK
// ============================================================================

export type FrierenCharId = 'frieren' | 'fern' | 'stark' | 'himmel' | 'heiter' | 'eisen';
export type FrierenStyle = 'illustration' | 'chibi';
export type FrierenExpression = 'standing' | 'happy' | 'surprised' | 'action';

export function buildFrierenCharacterSvg(
  charId: FrierenCharId,
  style: FrierenStyle,
  expression: FrierenExpression
): string {
  const isChibi = style === 'chibi';
  const headY = isChibi ? 50 : 38;
  const headR = isChibi ? 26 : 19;
  const bodyTop = isChibi ? 72 : 55;

  const palettes: Record<
    FrierenCharId,
    { hair: string; hairDark: string; eyes: string; outfit: string; trim: string; name: string }
  > = {
    frieren: {
      hair: '#ECECF4',
      hairDark: '#BFC4D6',
      eyes: '#5A9E7E',
      outfit: '#FFFFFF',
      trim: '#D4AF37',
      name: 'FRIEREN',
    },
    fern: {
      hair: '#5E4B8A',
      hairDark: '#3E2F63',
      eyes: '#8B6FC2',
      outfit: '#262335',
      trim: '#9F86D9',
      name: 'FERN',
    },
    stark: {
      hair: '#C93B3B',
      hairDark: '#7F1D1D',
      eyes: '#B94A48',
      outfit: '#991B1B',
      trim: '#1F2937',
      name: 'STARK',
    },
    himmel: {
      hair: '#78B6E8',
      hairDark: '#4B86BA',
      eyes: '#3B82F6',
      outfit: '#EFF6FF',
      trim: '#EAB308',
      name: 'HIMMEL',
    },
    heiter: {
      hair: '#789C7E',
      hairDark: '#517358',
      eyes: '#65A30D',
      outfit: '#F4F1EA',
      trim: '#6C8B74',
      name: 'HEITER',
    },
    eisen: {
      hair: '#8D5B3E',
      hairDark: '#5C3824',
      eyes: '#78350F',
      outfit: '#57534E',
      trim: '#D97706',
      name: 'EISEN',
    },
  };

  const pal = palettes[charId];

  // Expressive Eyes & Mouth
  let eyesMarkup = '';
  let mouthMarkup = '';
  if (expression === 'happy') {
    eyesMarkup = `
      <path d="M${60 - headR * 0.42} ${headY + 2} Q${60 - headR * 0.25} ${headY - 5}, ${60 - headR * 0.08} ${headY + 2}" fill="none" stroke="#2D2D34" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M${60 + headR * 0.08} ${headY + 2} Q${60 + headR * 0.25} ${headY - 5}, ${60 + headR * 0.42} ${headY + 2}" fill="none" stroke="#2D2D34" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="${60 - headR * 0.44}" cy="${headY + 7}" rx="4" ry="2" fill="#FDA4AF" opacity="0.7"/>
      <ellipse cx="${60 + headR * 0.44}" cy="${headY + 7}" rx="4" ry="2" fill="#FDA4AF" opacity="0.7"/>`;
    mouthMarkup = `<path d="M55 ${headY + 10} Q60 ${headY + 15}, 65 ${headY + 10}" fill="none" stroke="#2D2D34" stroke-width="2" stroke-linecap="round"/>`;
  } else if (expression === 'surprised') {
    eyesMarkup = `
      <circle cx="${60 - headR * 0.28}" cy="${headY + 1}" r="3.8" fill="#FFFFFF" stroke="#2D2D34" stroke-width="1.5"/>
      <circle cx="${60 - headR * 0.28}" cy="${headY + 1}" r="1.8" fill="${pal.eyes}"/>
      <circle cx="${60 + headR * 0.28}" cy="${headY + 1}" r="3.8" fill="#FFFFFF" stroke="#2D2D34" stroke-width="1.5"/>
      <circle cx="${60 + headR * 0.28}" cy="${headY + 1}" r="1.8" fill="${pal.eyes}"/>`;
    mouthMarkup = `<ellipse cx="60" cy="${headY + 11}" rx="3.2" ry="4" fill="#F43F5E" stroke="#2D2D34" stroke-width="1.5"/>`;
  } else {
    eyesMarkup = `
      <ellipse cx="${60 - headR * 0.28}" cy="${headY + 2}" rx="3.2" ry="4" fill="${pal.eyes}"/>
      <circle cx="${60 - headR * 0.3}" cy="${headY}" r="1.1" fill="#FFFFFF"/>
      <ellipse cx="${60 + headR * 0.28}" cy="${headY + 2}" rx="3.2" ry="4" fill="${pal.eyes}"/>
      <circle cx="${60 + headR * 0.26}" cy="${headY}" r="1.1" fill="#FFFFFF"/>`;
    mouthMarkup =
      expression === 'action'
        ? `<path d="M56 ${headY + 11} H64" stroke="#2D2D34" stroke-width="2" stroke-linecap="round"/>`
        : `<path d="M57 ${headY + 10} Q60 ${headY + 12.5}, 63 ${headY + 10}" fill="none" stroke="#2D2D34" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  // Character-specific hair, ears, accessories & props
  let characterBackHair = '';
  let characterFrontDetail = '';
  let propMarkup = '';

  if (charId === 'frieren') {
    characterBackHair = `
      <!-- Twin-tails -->
      <path d="M${60 - headR} ${headY - 4} C${60 - headR - 18} ${headY + 10}, ${60 - headR - 14} ${headY + 38}, ${60 - headR - 6} ${headY + 46} C${60 - headR} ${headY + 34}, ${60 - headR + 4} ${headY + 14}, ${60 - headR + 2} ${headY} Z" fill="${pal.hair}" stroke="#8B92A8" stroke-width="1.5"/>
      <path d="M${60 + headR} ${headY - 4} C${60 + headR + 18} ${headY + 10}, ${60 + headR + 14} ${headY + 38}, ${60 + headR + 6} ${headY + 46} C${60 + headR} ${headY + 34}, ${60 + headR - 4} ${headY + 14}, ${60 + headR - 2} ${headY} Z" fill="${pal.hair}" stroke="#8B92A8" stroke-width="1.5"/>
      <!-- Elf Ears -->
      <polygon points="${60 - headR + 2},${headY - 2} ${60 - headR - 14},${headY + 3} ${60 - headR + 3},${headY + 7}" fill="#FDE6D8" stroke="#D4A38D" stroke-width="1.2"/>
      <polygon points="${60 + headR - 2},${headY - 2} ${60 + headR + 14},${headY + 3} ${60 + headR - 3},${headY + 7}" fill="#FDE6D8" stroke="#D4A38D" stroke-width="1.2"/>`;
    characterFrontDetail = `
      <circle cx="${60 - headR + 2}" cy="${headY - 4}" r="3" fill="${pal.trim}"/>
      <circle cx="${60 + headR - 2}" cy="${headY - 4}" r="3" fill="${pal.trim}"/>`;
    if (expression === 'action') {
      propMarkup = `
        <line x1="98" y1="22" x2="98" y2="112" stroke="#B91C1C" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="98" cy="20" r="9" fill="none" stroke="#D4AF37" stroke-width="2.5"/>
        <circle cx="98" cy="20" r="4" fill="#DC2626"/>
        <circle cx="24" cy="34" r="6" fill="#93C5FD" opacity="0.65"/>`;
    }
  } else if (charId === 'fern') {
    characterBackHair = `<path d="M${60 - headR - 4} ${headY - 8} C${60 - headR - 6} ${headY + 30}, ${60 - headR - 4} ${bodyTop + 36}, ${60 - headR + 8} ${bodyTop + 40} H${60 + headR - 8} C${60 + headR + 4} ${bodyTop + 36}, ${60 + headR + 6} ${headY + 30}, ${60 + headR + 4} ${headY - 8} Z" fill="${pal.hairDark}"/>`;
    characterFrontDetail = `<!-- Butterfly Hairpin -->
      <path d="M${60 + headR * 0.45} ${headY - headR * 0.55} l5 -4 l2 6 l-7 -2z M${60 + headR * 0.45} ${headY - headR * 0.55} l-4 -5 l-2 6 l6 -1z" fill="#C084FC"/>`;
    if (expression === 'action') {
      propMarkup = `<line x1="97" y1="26" x2="97" y2="112" stroke="#78350F" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="97" cy="26" r="5" fill="#A855F7"/>`;
    }
  } else if (charId === 'stark') {
    characterFrontDetail = `
      <path d="M${60 - headR * 0.35} ${headY - headR * 0.25} L${60 - headR * 0.22} ${headY + 5}" stroke="#7F1D1D" stroke-width="1.5" opacity="0.7"/>`;
    if (expression === 'action') {
      propMarkup = `<line x1="98" y1="20" x2="98" y2="110" stroke="#4B5563" stroke-width="3.5"/>
        <path d="M98 22 C110 18, 114 34, 98 38 C84 34, 88 18, 98 22 Z" fill="#9CA3AF" stroke="#1F2937" stroke-width="1.5"/>`;
    }
  } else if (charId === 'himmel') {
    characterFrontDetail = `<circle cx="48" cy="${bodyTop + 14}" r="3.5" fill="#3B82F6" stroke="#EAB308" stroke-width="1.2"/>`;
    if (expression === 'action') {
      propMarkup = `<line x1="98" y1="18" x2="98" y2="88" stroke="#E5E7EB" stroke-width="4" stroke-linecap="round"/>
        <line x1="98" y1="22" x2="98" y2="76" stroke="#EAB308" stroke-width="1.4"/>
        <line x1="90" y1="84" x2="106" y2="84" stroke="#EAB308" stroke-width="3"/>`;
    }
  } else if (charId === 'heiter') {
    characterFrontDetail = `<path d="M48 ${bodyTop + 2} V${bodyTop + 34} M72 ${bodyTop + 2} V${bodyTop + 34}" stroke="#6C8B74" stroke-width="3"/>`;
  } else if (charId === 'eisen') {
    characterBackHair = `
      <!-- Horned Helmet -->
      <path d="M${60 - headR - 2} ${headY} C${60 - headR - 14} ${headY - 12}, ${60 - headR - 10} ${headY - 24}, ${60 - headR + 2} ${headY - 18}" fill="#F3F4F6" stroke="#4B5563" stroke-width="1.5"/>
      <path d="M${60 + headR + 2} ${headY} C${60 + headR + 14} ${headY - 12}, ${60 + headR + 10} ${headY - 24}, ${60 + headR - 2} ${headY - 18}" fill="#F3F4F6" stroke="#4B5563" stroke-width="1.5"/>`;
    characterFrontDetail = `<!-- Dwarf Beard -->
      <path d="M${60 - headR * 0.72} ${headY + 8} C${60 - headR * 0.6} ${headY + 34}, ${60 + headR * 0.6} ${headY + 34}, ${60 + headR * 0.72} ${headY + 8} Z" fill="${pal.hair}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 126" width="240" height="252">
    ${characterBackHair}
    <!-- Body / Robe -->
    <path d="M${isChibi ? 36 : 33} 112 L${isChibi ? 44 : 42} ${bodyTop} H${isChibi ? 76 : 78} L${isChibi ? 84 : 87} 112 Z" fill="${pal.outfit}" stroke="#2D2D34" stroke-width="2" stroke-linejoin="round"/>
    <path d="M46 ${bodyTop} L60 ${bodyTop + 14} L74 ${bodyTop}" fill="none" stroke="${pal.trim}" stroke-width="2.5"/>
    <!-- Head & Hair Top -->
    <circle cx="60" cy="${headY}" r="${headR}" fill="#FDE6D8" stroke="#2D2D34" stroke-width="2"/>
    <path d="M${60 - headR} ${headY - 2} C${60 - headR} ${headY - headR * 1.15}, ${60 + headR} ${headY - headR * 1.15}, ${60 + headR} ${headY - 2} C${60 + headR * 0.65} ${headY - headR * 0.45}, ${60 + headR * 0.25} ${headY - headR * 0.35}, 60 ${headY - headR * 0.52} C${60 - headR * 0.25} ${headY - headR * 0.35}, ${60 - headR * 0.65} ${headY - headR * 0.45}, ${60 - headR} ${headY - 2} Z" fill="${pal.hair}" stroke="#2D2D34" stroke-width="1.6"/>
    ${eyesMarkup}
    ${mouthMarkup}
    ${characterFrontDetail}
    ${propMarkup}
    <!-- Character Label Pill -->
    <rect x="28" y="106" width="64" height="16" rx="8" fill="#1F2937" opacity="0.92"/>
    <text x="60" y="117" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="9.5" letter-spacing="1" fill="#FAF6EE">${pal.name}</text>
  </svg>`;
}

export function buildFrierenGroupSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 110" width="360" height="220">
    <!-- Subtle Aura Halo -->
    <ellipse cx="90" cy="60" rx="80" ry="38" fill="#DCE8F2" opacity="0.45"/>
    <!-- Mini Stark (left) -->
    <circle cx="42" cy="48" r="13" fill="#FDE6D8" stroke="#2D2D34" stroke-width="1.5"/>
    <path d="M29 46 C31 32, 53 32, 55 46 Z" fill="#C93B3B"/>
    <path d="M30 88 L36 60 H48 L54 88 Z" fill="#991B1B" stroke="#2D2D34" stroke-width="1.5"/>
    <!-- Mini Fern (right) -->
    <path d="M123 44 H153 L151 88 H125 Z" fill="#3E2F63"/>
    <circle cx="138" cy="48" r="13" fill="#FDE6D8" stroke="#2D2D34" stroke-width="1.5"/>
    <path d="M125 46 C127 32, 149 32, 151 46 Z" fill="#5E4B8A"/>
    <path d="M126 88 L132 60 H144 L150 88 Z" fill="#262335" stroke="#2D2D34" stroke-width="1.5"/>
    <!-- Center Frieren -->
    <circle cx="90" cy="42" r="16" fill="#FDE6D8" stroke="#2D2D34" stroke-width="1.8"/>
    <path d="M74 40 C76 23, 104 23, 106 40 Z" fill="#ECECF4"/>
    <path d="M72 88 L80 57 H100 L108 88 Z" fill="#FFFFFF" stroke="#D4AF37" stroke-width="2"/>
    <!-- Caption -->
    <rect x="30" y="84" width="120" height="20" rx="10" fill="#2F3D34"/>
    <text x="90" y="97.5" text-anchor="middle" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-style="italic" font-size="11" fill="#FAF6EE">Party Beyond Journey's End</text>
  </svg>`;
}

export function buildFrierenEquipmentSvg(
  item: 'frieren-staff' | 'fern-staff' | 'stark-axe' | 'himmel-sword' | 'magic-circle' | 'blue-moon-flower' | 'mimic-chest' | 'grimoire'
): string {
  switch (item) {
    case 'frieren-staff':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <line x1="30" y1="98" x2="82" y2="34" stroke="#B91C1C" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M70 22 C84 12, 102 22, 98 40 C94 52, 78 52, 74 44" fill="none" stroke="#D4AF37" stroke-width="4" stroke-linecap="round"/>
        <circle cx="84" cy="34" r="7" fill="#DC2626" stroke="#FDE68A" stroke-width="1.8"/>
        <circle cx="96" cy="20" r="2.5" fill="#FDE68A"/>
      </svg>`;
    case 'fern-staff':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <line x1="28" y1="98" x2="88" y2="26" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
        <path d="M52 70 C58 64, 62 72, 56 76" fill="none" stroke="#9333EA" stroke-width="3"/>
        <circle cx="88" cy="26" r="8" fill="#A855F7" stroke="#F3E8FF" stroke-width="2"/>
        <polygon points="88,36 93,45 88,52 83,45" fill="#DC2626"/>
      </svg>`;
    case 'stark-axe':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <line x1="26" y1="100" x2="90" y2="24" stroke="#374151" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M62 24 C84 12, 104 34, 92 58 C78 52, 68 42, 62 24 Z" fill="#9CA3AF" stroke="#1F2937" stroke-width="2.2"/>
        <path d="M58 46 C44 58, 36 44, 48 30" fill="#6B7280" stroke="#1F2937" stroke-width="2"/>
      </svg>`;
    case 'himmel-sword':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <polygon points="94,16 102,24 46,82 38,74" fill="#E5E7EB" stroke="#374151" stroke-width="2"/>
        <line x1="94" y1="20" x2="43" y2="75" stroke="#D4AF37" stroke-width="2.5"/>
        <line x1="30" y1="68" x2="54" y2="90" stroke="#D4AF37" stroke-width="5" stroke-linecap="round"/>
        <line x1="38" y1="80" x2="22" y2="98" stroke="#1E3A8A" stroke-width="5" stroke-linecap="round"/>
        <circle cx="20" cy="100" r="4" fill="#D4AF37"/>
      </svg>`;
    case 'magic-circle':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <circle cx="60" cy="60" r="48" fill="none" stroke="#60A5FA" stroke-width="2.5"/>
        <circle cx="60" cy="60" r="39" fill="none" stroke="#93C5FD" stroke-width="1.5" stroke-dasharray="4 3"/>
        <polygon points="60,16 98,82 22,82" fill="none" stroke="#D4AF37" stroke-width="2"/>
        <polygon points="60,104 98,38 22,38" fill="none" stroke="#D4AF37" stroke-width="2"/>
        <circle cx="60" cy="60" r="14" fill="#DBEAFE" fill-opacity="0.35" stroke="#60A5FA" stroke-width="2"/>
      </svg>`;
    case 'blue-moon-flower':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <path d="M60 104 Q56 76 60 54" fill="none" stroke="#6C8B74" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="49" cy="82" rx="11" ry="5" transform="rotate(-25 49 82)" fill="#6C8B74"/>
        <ellipse cx="72" cy="76" rx="11" ry="5" transform="rotate(25 72 76)" fill="#6C8B74"/>
        <circle cx="60" cy="36" r="10" fill="#93C5FD"/>
        <circle cx="44" cy="46" r="10" fill="#93C5FD"/>
        <circle cx="76" cy="46" r="10" fill="#93C5FD"/>
        <circle cx="50" cy="62" r="10" fill="#BFDBFE"/>
        <circle cx="70" cy="62" r="10" fill="#BFDBFE"/>
        <circle cx="60" cy="50" r="7" fill="#FDE68A"/>
      </svg>`;
    case 'mimic-chest':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <rect x="22" y="54" width="76" height="44" rx="5" fill="#92400E" stroke="#451A03" stroke-width="2.5"/>
        <path d="M22 44 C22 24, 98 24, 98 44 Z" fill="#B45309" stroke="#451A03" stroke-width="2.5"/>
        <polygon points="28,46 36,54 44,46 52,54 60,46 68,54 76,46 84,54 92,46" fill="#FFFFFF" stroke="#451A03" stroke-width="1"/>
        <rect x="52" y="60" width="16" height="14" rx="2" fill="#FBBF24" stroke="#451A03" stroke-width="1.5"/>
      </svg>`;
    case 'grimoire':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <rect x="24" y="20" width="70" height="82" rx="6" fill="#78350F" stroke="#451A03" stroke-width="2.5"/>
        <rect x="30" y="20" width="8" height="82" fill="#B45309"/>
        <rect x="44" y="34" width="38" height="52" rx="3" fill="none" stroke="#D4AF37" stroke-width="2"/>
        <circle cx="63" cy="60" r="11" fill="none" stroke="#D4AF37" stroke-width="2"/>
        <path d="M63 49 V71 M52 60 H74" stroke="#D4AF37" stroke-width="1.8"/>
      </svg>`;
  }
}

// ============================================================================
// 3. MUSIC ARTIST COLLECTIBLE CARDS & SONG VISUAL OBJECTS
// ============================================================================

export function buildArtistCardSvg(
  artistName: string,
  subtitle: string,
  primary: string,
  secondary: string,
  motif: 'synth' | 'funk' | 'pop'
): string {
  const icon =
    motif === 'funk'
      ? `<circle cx="60" cy="48" r="18" fill="${secondary}"/><path d="M46 46 h28 M48 52 h24" stroke="#141418" stroke-width="2.5"/>`
      : motif === 'pop'
        ? `<circle cx="60" cy="48" r="18" fill="${secondary}" opacity="0.85"/><path d="M53 45 a4 4 0 0 1 7 -2 a4 4 0 0 1 7 2 c0 6 -7 11 -7 11 s-7 -5 -7 -11 z" fill="#FFFFFF"/>`
        : `<circle cx="60" cy="48" r="18" fill="${secondary}" opacity="0.85"/><circle cx="60" cy="48" r="7" fill="none" stroke="#FFFFFF" stroke-width="2.2"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="240" height="280">
    <rect x="6" y="6" width="108" height="128" rx="14" fill="${primary}" stroke="${secondary}" stroke-width="3"/>
    <rect x="13" y="13" width="94" height="84" rx="9" fill="#18181D"/>
    ${icon}
    <text x="60" y="84" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="7" fill="#E5E7EB">${subtitle}</text>
    <text x="60" y="114" text-anchor="middle" font-family="Bricolage Grotesque, Oswald, sans-serif" font-weight="800" font-size="13" fill="#FFFFFF">${artistName.toUpperCase()}</text>
    <text x="60" y="126" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-weight="600" font-size="6.5" fill="${secondary}">ARTIST PHOTO · SWAP ANYTIME</text>
  </svg>`;
}

export function buildMusicObjectSvg(
  kind: 'disco-ball' | 'gold-shades' | 'stage-mic' | 'guitar' | 'peach' | 'clock' | 'lantern' | 'piano' | 'palm-moon' | 'cassette'
): string {
  switch (kind) {
    case 'disco-ball':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <line x1="60" y1="6" x2="60" y2="26" stroke="#D4AF37" stroke-width="2.5"/>
        <circle cx="60" cy="66" r="38" fill="#E5E7EB" stroke="#D4AF37" stroke-width="2.5"/>
        <ellipse cx="60" cy="66" rx="18" ry="38" fill="none" stroke="#9CA3AF" stroke-width="1.5"/>
        <line x1="22" y1="66" x2="98" y2="66" stroke="#9CA3AF" stroke-width="1.5"/>
        <line x1="28" y1="48" x2="92" y2="48" stroke="#9CA3AF" stroke-width="1.5"/>
        <line x1="28" y1="84" x2="92" y2="84" stroke="#9CA3AF" stroke-width="1.5"/>
        <polygon points="44,48 54,48 54,64 44,64" fill="#FDE68A" opacity="0.7"/>
        <polygon points="66,66 76,66 76,82 66,82" fill="#FFFFFF" opacity="0.85"/>
      </svg>`;
    case 'gold-shades':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 80" width="280" height="160">
        <path d="M12 28 H62 L56 58 C54 64, 18 64, 14 54 Z" fill="#18181B" stroke="#D4AF37" stroke-width="4"/>
        <path d="M78 28 H128 L126 54 C122 64, 86 64, 84 58 Z" fill="#18181B" stroke="#D4AF37" stroke-width="4"/>
        <line x1="62" y1="34" x2="78" y2="34" stroke="#D4AF37" stroke-width="4"/>
        <line x1="22" y1="36" x2="36" y2="54" stroke="#FDE68A" stroke-width="2" opacity="0.6"/>
      </svg>`;
    case 'stage-mic':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <rect x="44" y="16" width="32" height="44" rx="16" fill="#D1D5DB" stroke="#18181B" stroke-width="2.5"/>
        <line x1="46" y1="32" x2="74" y2="32" stroke="#4B5563" stroke-width="2"/>
        <line x1="46" y1="42" x2="74" y2="42" stroke="#4B5563" stroke-width="2"/>
        <path d="M34 46 C34 68, 86 68, 86 46" fill="none" stroke="#18181B" stroke-width="3.5"/>
        <line x1="60" y1="64" x2="60" y2="104" stroke="#18181B" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="42" y1="104" x2="78" y2="104" stroke="#18181B" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
    case 'guitar':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <path d="M36 60 C22 72, 26 96, 44 100 C62 104, 72 86, 62 72 L94 26 L88 20 L54 64 C46 56, 40 56, 36 60 Z" fill="#FF6EA8" stroke="#2A1D2B" stroke-width="2.5"/>
        <circle cx="45" cy="80" r="6" fill="#FFFFFF"/>
      </svg>`;
    case 'peach':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <path d="M60 98 C34 94, 22 68, 28 48 C34 32, 52 30, 60 40 C68 30, 86 32, 92 48 C98 68, 86 94, 60 98 Z" fill="#FB923C" stroke="#C2410C" stroke-width="2"/>
        <path d="M60 40 C58 26, 72 16, 86 20 C82 32, 70 38, 60 40 Z" fill="#4ADE80" stroke="#15803D" stroke-width="1.8"/>
      </svg>`;
    case 'clock':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <circle cx="60" cy="60" r="44" fill="#FFFFFF" stroke="#0F766E" stroke-width="4"/>
        <line x1="60" y1="60" x2="60" y2="30" stroke="#18181B" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="60" y1="60" x2="84" y2="68" stroke="#0F766E" stroke-width="3" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="4" fill="#0F766E"/>
      </svg>`;
    case 'lantern':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <circle cx="60" cy="64" r="34" fill="#C4B5FD" opacity="0.28"/>
        <rect x="40" y="34" width="40" height="54" rx="8" fill="#4C1D95" stroke="#DDD6FE" stroke-width="2.5"/>
        <ellipse cx="60" cy="61" rx="10" ry="15" fill="#FDE68A"/>
        <path d="M46 34 C46 22, 74 22, 74 34" fill="none" stroke="#DDD6FE" stroke-width="2.5"/>
      </svg>`;
    case 'piano':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 90" width="280" height="180">
        <rect x="12" y="18" width="116" height="54" rx="5" fill="#FFFFFF" stroke="#202020" stroke-width="2.5"/>
        <line x1="35" y1="18" x2="35" y2="72" stroke="#D1D5DB" stroke-width="1.5"/>
        <line x1="58" y1="18" x2="58" y2="72" stroke="#D1D5DB" stroke-width="1.5"/>
        <line x1="81" y1="18" x2="81" y2="72" stroke="#D1D5DB" stroke-width="1.5"/>
        <line x1="104" y1="18" x2="104" y2="72" stroke="#D1D5DB" stroke-width="1.5"/>
        <rect x="28" y="18" width="13" height="32" rx="2" fill="#202020"/>
        <rect x="51" y="18" width="13" height="32" rx="2" fill="#202020"/>
        <rect x="97" y="18" width="13" height="32" rx="2" fill="#202020"/>
      </svg>`;
    case 'palm-moon':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
        <path d="M76 22 A24 24 0 1 0 98 62 A18 18 0 1 1 76 22 Z" fill="#FDE68A"/>
        <path d="M36 102 Q44 74 52 54" fill="none" stroke="#1E1B4B" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M52 54 C38 46, 26 52, 22 60 M52 54 C46 38, 56 32, 66 36 M52 54 C66 48, 76 56, 78 64" fill="none" stroke="#312E81" stroke-width="3.5" stroke-linecap="round"/>
      </svg>`;
    case 'cassette':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 90" width="280" height="180">
        <rect x="10" y="14" width="120" height="62" rx="8" fill="#1F2937" stroke="#F4A261" stroke-width="2.5"/>
        <rect x="22" y="24" width="96" height="26" rx="3" fill="#FEF3C7"/>
        <circle cx="48" cy="37" r="7" fill="#1F2937"/>
        <circle cx="92" cy="37" r="7" fill="#1F2937"/>
        <rect x="34" y="60" width="72" height="10" rx="2" fill="#374151"/>
      </svg>`;
  }
}
