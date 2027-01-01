import { useState, useEffect, useMemo } from 'react';
import { Check, RotateCcw, Palette, ShoppingBag, MessageCircle } from 'lucide-react';
import {
  DEFAULT_BRAND_COLOR,
  BRAND_PRESETS,
  normalizeHex,
  resolveBrandColor,
  isLightColor,
  getBrandTheme,
} from '../utils/brandTheme';

const BrandColorPicker = ({ value, onChange, storeName = 'Your Store' }) => {
  const currentHex = resolveBrandColor(value);
  const [hexInput, setHexInput] = useState(currentHex);
  const [hexError, setHexError] = useState('');

  useEffect(() => {
    setHexInput(currentHex);
    setHexError('');
  }, [currentHex]);

  const theme = useMemo(() => getBrandTheme(currentHex), [currentHex]);
  const lightWarning = isLightColor(currentHex);

  const selectColor = (hex) => {
    const resolved = resolveBrandColor(hex);
    setHexInput(resolved);
    setHexError('');
    onChange?.(resolved);
  };

  const handleHexChange = (e) => {
    const raw = e.target.value;
    setHexInput(raw);
    const valid = normalizeHex(raw);
    if (valid) {
      setHexError('');
      onChange?.(valid);
    }
  };

  const handleHexBlur = () => {
    const valid = normalizeHex(hexInput);
    if (valid) {
      setHexInput(valid);
      setHexError('');
      onChange?.(valid);
    } else {
      setHexInput(currentHex);
      setHexError('Enter a valid hex color like #7C3AED.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Reset */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <label className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <Palette className="w-4 h-4" style={{ color: theme.text }} />
            Store Brand Color
          </label>
          <p className="text-xs text-gray-500 mt-0.5">
            Applied to your storefront buttons, badges, prices, active tabs, and loading screen.
          </p>
        </div>

        {!theme.isDefault && (
          <button
            type="button"
            onClick={() => selectColor(DEFAULT_BRAND_COLOR)}
            className="text-xs font-bold text-gray-600 hover:text-gray-900 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 flex-shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Vendira default
          </button>
        )}
      </div>

      {/* Preset Swatches */}
      <div className="flex flex-wrap gap-2.5">
        {BRAND_PRESETS.map((preset) => {
          const active = currentHex === preset.hex;
          const checkColor = isLightColor(preset.hex) ? '#111827' : '#FFFFFF';
          return (
            <button
              key={preset.hex}
              type="button"
              onClick={() => selectColor(preset.hex)}
              title={preset.name}
              aria-label={`${preset.name} (${preset.hex})`}
              aria-pressed={active}
              className={`relative w-9 h-9 rounded-xl transition-transform flex items-center justify-center border cursor-pointer ${
                active
                  ? 'scale-110 ring-2 ring-offset-2 ring-gray-900 border-white shadow-sm'
                  : 'border-black/10 hover:scale-105'
              }`}
              style={{ backgroundColor: preset.hex }}
            >
              {active && <Check className="w-4 h-4 stroke-[3]" style={{ color: checkColor }} />}
            </button>
          );
        })}
      </div>

      {/* Custom Color Wheel + Hex Code Input */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 cursor-pointer">
          <input
            type="color"
            value={currentHex}
            onChange={(e) => selectColor(e.target.value)}
            aria-label="Pick a custom brand color"
            className="w-7 h-7 p-0 border-0 rounded-md cursor-pointer bg-transparent"
          />
          <span className="text-xs font-bold text-gray-700">Custom color</span>
        </label>

        <input
          type="text"
          value={hexInput}
          onChange={handleHexChange}
          onBlur={handleHexBlur}
          maxLength={7}
          placeholder="#128C7E"
          aria-label="Brand color hex code"
          className="w-32 px-3 py-2.5 border border-gray-300 rounded-xl text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-gray-900"
        />

        {theme.isDefault && (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-[#128C7E] border border-emerald-200">
            Using Vendira default
          </span>
        )}
      </div>

      {hexError && <p className="text-xs font-semibold text-red-600">{hexError}</p>}
      {lightWarning && !hexError && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          This is a bright color—storefront text on buttons and white backgrounds will auto-darken so shoppers can read it clearly.
        </p>
      )}

      {/* Live Mini Storefront Preview */}
      <div className="rounded-2xl border border-gray-200 overflow-hidden bg-white shadow-sm">
        <div
          className="h-12 w-full"
          style={{
            background: `linear-gradient(135deg, ${theme.dark} 0%, ${theme.primary} 58%, ${theme.accent} 100%)`,
          }}
        />
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-black text-gray-900 truncate">{storeName || 'Your Store'}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-black" style={{ color: theme.text }}>
                ₦15,000
              </span>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: theme.soft, color: theme.text }}
              >
                <ShoppingBag className="w-2.5 h-2.5 inline mr-0.5 -mt-0.5" />
                12 Items
              </span>
            </div>
          </div>
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl flex-shrink-0"
            style={{ backgroundColor: theme.primary, color: theme.contrast }}
          >
            <MessageCircle className="w-3.5 h-3.5" style={{ color: theme.accent }} />
            Order
          </span>
        </div>
      </div>
    </div>
  );
};

export default BrandColorPicker;
