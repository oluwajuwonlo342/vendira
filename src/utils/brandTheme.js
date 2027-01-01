export const DEFAULT_BRAND_COLOR = '#128C7E';

export const BRAND_PRESETS = [
  { name: 'Vendira', hex: '#128C7E' },
  { name: 'Royal Purple', hex: '#7C3AED' },
  { name: 'Rose', hex: '#E11D48' },
  { name: 'Ocean Blue', hex: '#0284C7' },
  { name: 'Indigo', hex: '#4F46E5' },
  { name: 'Sunset', hex: '#EA580C' },
  { name: 'Berry Pink', hex: '#DB2777' },
  { name: 'Luxury Gold', hex: '#CA8A04' },
  { name: 'Forest', hex: '#15803D' },
  { name: 'Espresso', hex: '#78350F' },
  { name: 'Slate', hex: '#334155' },
  { name: 'Noir', hex: '#111827' },
];

export const normalizeHex = (raw) => {
  if (typeof raw !== 'string') return null;
  let hex = raw.trim();
  if (!hex) return null;
  if (!hex.startsWith('#')) hex = `#${hex}`;
  if (/^#([0-9A-Fa-f]{3})$/.test(hex)) {
    const [, c] = hex.match(/^#([0-9A-Fa-f]{3})$/);
    hex = `#${c[0]}${c[0]}${c[1]}${c[1]}${c[2]}${c[2]}`;
  }
  if (!/^#([0-9A-Fa-f]{6})$/.test(hex)) return null;
  return hex.toUpperCase();
};

export const resolveBrandColor = (raw) => normalizeHex(raw) || DEFAULT_BRAND_COLOR;

const hexToRgb = (hex) => {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
};

const rgbToHex = ({ r, g, b }) =>
  `#${[r, g, b]
    .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;

const rgbToHsl = ({ r, g, b }) => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
};

const hslToRgb = (h, s, l) => {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return {
    r: Math.round(255 * f(0)),
    g: Math.round(255 * f(8)),
    b: Math.round(255 * f(4)),
  };
};

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const getLuminance = ({ r, g, b }) => {
  const linear = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

export const isLightColor = (raw) => {
  const hex = resolveBrandColor(raw);
  return getLuminance(hexToRgb(hex)) > 0.38;
};

export const getBrandTheme = (raw) => {
  const primary = resolveBrandColor(raw);
  const isDefault = primary === DEFAULT_BRAND_COLOR;

  let palette;

  if (isDefault) {
    // Exact signature Vendira colors
    palette = {
      isDefault: true,
      primary: '#128C7E',
      dark: '#075E54',
      mid: '#0d6e63',
      deep: '#032d28',
      accent: '#25D366',
      text: '#128C7E',
      contrast: '#FFFFFF',
      accentContrast: '#032d28',
      soft: 'rgba(18, 140, 126, 0.11)',
      softBorder: 'rgba(18, 140, 126, 0.28)',
      pillBg: 'rgba(37, 211, 102, 0.15)',
      pillBorder: 'rgba(37, 211, 102, 0.36)',
      glow: 'rgba(37, 211, 102, 0.30)',
    };
  } else {
    const rgb = hexToRgb(primary);
    const { h, s, l } = rgbToHsl(rgb);
    const lightPrimary = getLuminance(rgb) > 0.38;
    const isNeutral = s < 10;

    const mid = rgbToHex(hslToRgb(h, clamp(s, 0, 88), clamp(l - 4, 18, 36)));
    const dark = rgbToHex(hslToRgb(h, clamp(s, 0, 90), clamp(l - 14, 11, 26)));
    const deep = rgbToHex(hslToRgb(h, clamp(s, 0, 92), clamp(l - 28, 6, 14)));
    const accentRgb = hslToRgb(
      h,
      isNeutral ? 0 : clamp(s + 8, 58, 92),
      isNeutral ? 82 : clamp(l + 16, 52, 68)
    );
    const accent = rgbToHex(accentRgb);

    // If a vendor picks a very bright color (like pastel yellow), darken text on white cards
    const text = lightPrimary
      ? rgbToHex(hslToRgb(h, isNeutral ? 0 : clamp(s, 45, 92), clamp(l - 30, 22, 32)))
      : primary;

    const contrast = lightPrimary ? '#111827' : '#FFFFFF';
    const accentContrast = getLuminance(accentRgb) > 0.38 ? '#111827' : '#FFFFFF';

    palette = {
      isDefault: false,
      primary,
      dark,
      mid,
      deep,
      accent,
      text,
      contrast,
      accentContrast,
      soft: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.11)`,
      softBorder: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.28)`,
      pillBg: `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.16)`,
      pillBorder: `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.36)`,
      glow: `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.30)`,
    };
  }

  return {
    ...palette,
    cssVars: {
      '--brand': palette.primary,
      '--brand-dark': palette.dark,
      '--brand-mid': palette.mid,
      '--brand-deep': palette.deep,
      '--brand-accent': palette.accent,
      '--brand-text': palette.text,
      '--brand-contrast': palette.contrast,
      '--brand-accent-contrast': palette.accentContrast,
      '--brand-soft': palette.soft,
      '--brand-soft-border': palette.softBorder,
    },
  };
};
