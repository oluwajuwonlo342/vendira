import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Store,
  ShoppingBag,
  Sparkles,
  Shirt,
  Footprints,
  Utensils,
  Smartphone,
  Gem,
  Home as HomeIcon,
  BookOpen,
  Palette,
  Heart,
  Car,
  Baby,
  Dumbbell,
  Watch,
  Flower2,
  CheckCheck,
  MapPin,
} from 'lucide-react';
import { lockScroll, unlockScroll } from '../utils/scrollLock';
import { getBrandTheme } from '../utils/brandTheme';

const LOCK_KEY = 'storefront-preloader';

// Niche profiles provide the icon, label & tagline; colors come from the vendor's brandColor
const NICHE_PROFILES = [
  {
    key: 'footwear',
    label: 'Footwear & Kicks',
    icon: Footprints,
    regex: /\b(shoe|shoes|sneaker|sneakers|footwear|boot|boots|heel|heels|sandal|sandals|slipper|slippers|slide|slides|loafer|loafers|kicks|crocs|palms)\b/gi,
    tagline: 'Stepping into the collection…',
  },
  {
    key: 'fashion',
    label: 'Fashion & Apparel',
    icon: Shirt,
    regex: /\b(cloth|clothes|clothing|fashion|apparel|wear|wears|dress|dresses|shirt|shirts|hoodie|hoodies|jacket|jackets|jeans|trouser|trousers|skirt|skirts|thrift|okrika|boutique|ankara|abaya|kaftan|native|agbada|tailor|tailored|outfit|outfits|fabric|textile|textiles|streetwear|jersey|jerseys|bag|bags|handbag|handbags|cap|caps|hat|hats|denim)\b/gi,
    tagline: 'Curating the latest drops…',
  },
  {
    key: 'beauty',
    label: 'Beauty & Care',
    icon: Sparkles,
    regex: /\b(beauty|skincare|skin|cosmetic|cosmetics|makeup|perfume|perfumes|fragrance|fragrances|scent|scents|lotion|cream|serum|soap|glow|hair|wig|wigs|braid|braids|extension|extensions|lash|lashes|nail|nails|lip|lips|gloss|spa|salon|barber|grooming|shea|butter)\b/gi,
    tagline: 'Preparing your beauty shelf…',
  },
  {
    key: 'food',
    label: 'Food & Treats',
    icon: Utensils,
    regex: /\b(food|foods|meal|meals|kitchen|catering|cook|chef|restaurant|eatery|grill|bbq|suya|shawarma|pizza|burger|snack|snacks|pastry|pastries|bakery|baker|bake|cake|cakes|cupcake|bread|dessert|chops|jollof|rice|soup|drink|drinks|juice|smoothie|coffee|tea|cafe|boba|chocolate|spice|spices|farm|grocery|groceries|organic|fruit|fruits|meat|fish|parfait)\b/gi,
    tagline: 'Setting out the fresh menu…',
  },
  {
    key: 'tech',
    label: 'Tech & Gadgets',
    icon: Smartphone,
    regex: /\b(phone|phones|iphone|samsung|android|gadget|gadgets|tech|electronic|electronics|laptop|laptops|computer|computers|macbook|tablet|ipad|charger|cable|airpod|airpods|earbud|earbuds|headphone|headphones|speaker|speakers|console|gaming|ps5|xbox|camera|tv|powerbank|inverter|solar|router|modem)\b/gi,
    tagline: 'Powering up the catalogue…',
  },
  {
    key: 'jewelry',
    label: 'Jewelry & Watches',
    icon: Gem,
    regex: /\b(jewelry|jewellery|watch|watches|wristwatch|ring|rings|necklace|necklaces|bracelet|bracelets|earring|earrings|chain|chains|gold|silver|diamond|luxury|pendant|bangle|cufflink|eyewear|sunglasses|shades|glasses)\b/gi,
    tagline: 'Unveiling timeless pieces…',
  },
  {
    key: 'home',
    label: 'Home & Living',
    icon: HomeIcon,
    regex: /\b(home|furniture|decor|interior|sofa|chair|chairs|table|bed|bedding|duvet|curtain|curtains|pillow|lamp|lighting|kitchenware|pot|pots|plate|appliance|appliances|blender|fan|rug|carpet|shelf|ceramic|candle|candles|diffuser)\b/gi,
    tagline: 'Arranging the showroom…',
  },
  {
    key: 'fitness',
    label: 'Health & Fitness',
    icon: Dumbbell,
    regex: /\b(gym|fitness|workout|sport|sports|sportswear|athletic|protein|supplement|supplements|dumbbell|yoga|health|wellness|vitamin|vitamins|herbal|detox|activewear)\b/gi,
    tagline: 'Getting your gear ready…',
  },
  {
    key: 'auto',
    label: 'Auto & Parts',
    icon: Car,
    regex: /\b(car|cars|auto|automobile|automotive|vehicle|tyre|tire|engine|brake|spare|parts|motor|bike|motorcycle|helmet|detailing)\b/gi,
    tagline: 'Revving up the inventory…',
  },
  {
    key: 'kids',
    label: 'Kids & Baby',
    icon: Baby,
    regex: /\b(baby|babies|kid|kids|child|children|toddler|toy|toys|stroller|diaper|school|uniform|maternity|infant)\b/gi,
    tagline: 'Opening the little ones’ shop…',
  },
  {
    key: 'books',
    label: 'Books & Digital',
    icon: BookOpen,
    regex: /\b(book|books|novel|stationery|journal|planner|course|courses|ebook|ebooks|digital|template|templates|print|printing|study|library|pen|notebook)\b/gi,
    tagline: 'Opening the digital shelf…',
  },
  {
    key: 'art',
    label: 'Gifts & Crafts',
    icon: Flower2,
    regex: /\b(art|artwork|painting|portrait|craft|crafts|handmade|gift|gifts|hamper|hampers|flower|flowers|bouquet|floral|balloon|balloons|event|party|surprise|souvenir|frame|sculpture)\b/gi,
    tagline: 'Wrapping up the collection…',
  },
];

const DEFAULT_NICHE = {
  key: 'general',
  label: 'Online Store',
  icon: Store,
  tagline: 'Opening storefront…',
};

const getCatLabel = (cat) => {
  if (!cat || typeof cat !== 'object') return '';
  const name = String(cat.name || '').trim();
  return name.toLowerCase() === 'uncategorized' ? '' : name;
};

const detectStoreNiche = (store, products) => {
  if (!store) return DEFAULT_NICHE;
  const list = Array.isArray(products) ? products : [];

  const categoryText = list.map((p) => getCatLabel(p?.category)).filter(Boolean).join(' ');
  const productText = list.map((p) => p?.name || '').join(' ');
  const nameText = store.name || store.businessName || '';
  const descText = store.description || '';

  let best = DEFAULT_NICHE;
  let bestScore = 0;

  for (const profile of NICHE_PROFILES) {
    const score =
      (categoryText.match(profile.regex)?.length || 0) * 3 +
      (productText.match(profile.regex)?.length || 0) * 2 +
      (nameText.match(profile.regex)?.length || 0) * 2 +
      (descText.match(profile.regex)?.length || 0);

    if (score > bestScore) {
      bestScore = score;
      best = profile;
    }
  }

  return best;
};

const getInitials = (name = '') => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'V';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

const getTopCategories = (products, max = 3) => {
  const list = Array.isArray(products) ? products : [];
  const seen = new Set();
  const out = [];
  for (const p of list) {
    const label = getCatLabel(p?.category);
    if (label && !seen.has(label.toLowerCase())) {
      seen.add(label.toLowerCase());
      out.push(label);
      if (out.length >= max) break;
    }
  }
  return out;
};

const getOrbitProducts = (products, max = 4) => {
  const list = Array.isArray(products) ? products : [];
  const seen = new Set();
  const out = [];
  for (const p of list) {
    const url = p?.images?.[0]?.url;
    if (url && !seen.has(url)) {
      seen.add(url);
      out.push({ id: p._id || url, name: p.name || 'Product', url });
      if (out.length >= max) break;
    }
  }
  return out;
};

const getOrbitSlots = (count) => {
  if (count === 1) return [{ x: 118, y: -12, delay: '0.25s', floatDur: '3.2s' }];
  if (count === 2) {
    return [
      { x: -120, y: -14, delay: '0.22s', floatDur: '3.1s' },
      { x: 120, y: -14, delay: '0.38s', floatDur: '3.5s' },
    ];
  }
  if (count === 3) {
    return [
      { x: -120, y: -44, delay: '0.2s', floatDur: '3.0s' },
      { x: 120, y: -44, delay: '0.35s', floatDur: '3.4s' },
      { x: 0, y: -108, delay: '0.5s', floatDur: '3.2s' },
    ];
  }
  return [
    { x: -120, y: -56, delay: '0.18s', floatDur: '3.0s' },
    { x: 120, y: -56, delay: '0.3s', floatDur: '3.4s' },
    { x: -116, y: 56, delay: '0.42s', floatDur: '3.6s' },
    { x: 116, y: 56, delay: '0.54s', floatDur: '3.1s' },
  ];
};

const FALLBACK_ORBIT_ICONS = [
  { icon: ShoppingBag, x: -112, y: -46, delay: '0.25s' },
  { icon: Heart, x: 112, y: -40, delay: '0.4s' },
  { icon: Watch, x: -102, y: 54, delay: '0.55s' },
  { icon: Palette, x: 108, y: 50, delay: '0.68s' },
];

const RING_RADIUS = 62;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const StorefrontPreloader = ({
  storeSlug,
  loading,
  store,
  products = [],
  oncePerSession = true,
  showcaseMs = 3800,
  onComplete,
}) => {
  const storageKey = `vendira_store_preloader_${storeSlug || 'default'}`;

  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (!oncePerSession) return true;
    try {
      return !sessionStorage.getItem(storageKey);
    } catch {
      return true;
    }
  });

  const [stage, setStage] = useState('connecting'); // 'connecting' | 'showcase' | 'exit'
  const [logoFailed, setLogoFailed] = useState(false);

  const timersRef = useRef([]);
  const mountTimeRef = useRef(Date.now());
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    unlockScroll(LOCK_KEY);
    try {
      if (oncePerSession && storeSlug) sessionStorage.setItem(storageKey, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    setVisible(false);
    onCompleteRef.current?.();
  }, [clearTimers, oncePerSession, storageKey, storeSlug]);

  const handleSkip = useCallback(() => {
    clearTimers();
    unlockScroll(LOCK_KEY);
    setStage('exit');
    timersRef.current.push(window.setTimeout(finish, 760));
  }, [clearTimers, finish]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    setLogoFailed(false);
  }, [store?.logo?.url]);

  useEffect(() => {
    if (!visible) {
      unlockScroll(LOCK_KEY);
      onCompleteRef.current?.();
      return;
    }

    if (stage === 'exit') {
      unlockScroll(LOCK_KEY);
      return;
    }

    lockScroll(LOCK_KEY);
    return () => {
      unlockScroll(LOCK_KEY);
    };
  }, [visible, stage]);

  useEffect(() => {
    if (!visible || stage === 'exit') return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleSkip();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [visible, stage, handleSkip]);

  useEffect(() => {
    if (!visible || stage !== 'connecting' || loading || !store) return;
    const elapsed = Date.now() - mountTimeRef.current;
    const wait = Math.max(0, 420 - elapsed);
    const id = window.setTimeout(() => setStage('showcase'), wait);
    timersRef.current.push(id);
    return () => window.clearTimeout(id);
  }, [visible, stage, loading, store]);

  useEffect(() => {
    if (!visible || stage !== 'showcase') return;
    const tExit = window.setTimeout(() => {
      unlockScroll(LOCK_KEY);
      setStage('exit');
    }, showcaseMs);
    const tDone = window.setTimeout(finish, showcaseMs + 820);
    timersRef.current.push(tExit, tDone);
    return () => {
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [visible, stage, showcaseMs, finish]);

  const theme = useMemo(() => getBrandTheme(store?.brandColor), [store?.brandColor]);
  const niche = useMemo(() => detectStoreNiche(store, products), [store, products]);
  const topCategories = useMemo(() => getTopCategories(products, 3), [products]);
  const orbitProducts = useMemo(() => getOrbitProducts(products, 4), [products]);
  const orbitSlots = useMemo(() => getOrbitSlots(orbitProducts.length), [orbitProducts.length]);

  if (!visible) return null;

  const storeName = store?.name || store?.businessName || '';
  const place = [store?.location?.city, store?.location?.state].filter(Boolean).join(', ');
  const NicheIcon = niche.icon;
  const hasLogo = Boolean(store?.logo?.url) && !logoFailed;
  const showShowcase = Boolean(store) && (stage === 'showcase' || stage === 'exit');
  const bgGradient = `radial-gradient(circle at 50% 42%, ${theme.mid} 0%, ${theme.dark} 48%, ${theme.deep} 100%)`;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={storeName ? `Loading ${storeName}` : 'Loading storefront'}
      className={`sp-root fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden select-none px-4 ${
        stage === 'exit' ? 'pointer-events-none' : ''
      }`}
      style={{
        background: bgGradient,
        transform: stage === 'exit' ? 'translateY(-102%)' : 'translateY(0%)',
        borderBottomLeftRadius: stage === 'exit' ? '48px' : '0px',
        borderBottomRightRadius: stage === 'exit' ? '48px' : '0px',
        transition:
          'background 0.9s ease, transform 0.78s cubic-bezier(0.77, 0, 0.175, 1), border-radius 0.78s cubic-bezier(0.77, 0, 0.175, 1)',
      }}
    >
      {/* Subtle dotted texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: `radial-gradient(${theme.accent} 1px, transparent 1px)`,
          backgroundSize: '26px 26px',
        }}
      />

      {/* Ambient radial glow */}
      <div
        className="pointer-events-none absolute w-[32rem] h-[32rem] rounded-full blur-3xl transition-all duration-1000"
        style={{
          background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
          transform: showShowcase ? 'scale(1.18)' : 'scale(0.8)',
        }}
      />

      {/* CENTER STAGE */}
      <div className="relative flex flex-col items-center text-center max-w-md w-full">
        <div className="relative w-full h-64 sm:h-72 flex items-center justify-center">
          <div
            className="pointer-events-none absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-dashed opacity-25 sp-slow-spin"
            style={{ borderColor: theme.accent }}
          />

          {/* Orbiting REAL product photos */}
          {showShowcase &&
            orbitProducts.map((item, idx) => {
              const slot = orbitSlots[idx];
              return (
                <div
                  key={item.id}
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <div
                    className="sp-orbit-in"
                    style={{
                      '--ox': `${slot.x}px`,
                      '--oy': `${slot.y}px`,
                      '--delay': slot.delay,
                    }}
                  >
                    <div
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-white p-1 shadow-[0_14px_34px_-6px_rgba(0,0,0,0.55)] border border-white/80 sp-orbit-float"
                      style={{
                        '--float-delay': `calc(${slot.delay} + 0.6s)`,
                        '--float-dur': slot.floatDur,
                      }}
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-xl"
                        onError={(e) => {
                          if (e.currentTarget.parentElement) {
                            e.currentTarget.parentElement.style.display = 'none';
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}

          {/* Fallback floating niche icons when a store has no product photos yet */}
          {showShowcase &&
            orbitProducts.length === 0 &&
            FALLBACK_ORBIT_ICONS.map((item, idx) => {
              const Icon = idx === 0 ? NicheIcon : item.icon;
              return (
                <div
                  key={idx}
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <div
                    className="sp-orbit-in"
                    style={{
                      '--ox': `${item.x}px`,
                      '--oy': `${item.y}px`,
                      '--delay': item.delay,
                    }}
                  >
                    <div
                      className="w-11 h-11 rounded-2xl backdrop-blur-md flex items-center justify-center border shadow-xl sp-orbit-float"
                      style={{
                        backgroundColor: theme.pillBg,
                        borderColor: theme.pillBorder,
                        color: theme.accent,
                        '--float-delay': `calc(${item.delay} + 0.6s)`,
                        '--float-dur': `${3 + idx * 0.25}s`,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              );
            })}

          {showShowcase && (
            <div
              className="pointer-events-none absolute w-28 h-28 rounded-full border-2 sp-ripple"
              style={{ borderColor: theme.accent }}
            />
          )}

          {/* Center Medallion + SVG Circular Progress Ring */}
          <div className="relative z-20 flex items-center justify-center w-36 h-36 sm:w-40 sm:h-40">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r={RING_RADIUS}
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="4"
              />
              <circle
                cx="70"
                cy="70"
                r={RING_RADIUS}
                fill="none"
                stroke={theme.accent}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE}
                className={showShowcase ? 'sp-ring-progress' : 'sp-ring-spin'}
                style={{ '--ring-ms': `${showcaseMs}ms`, '--ring-len': RING_CIRCUMFERENCE }}
              />
            </svg>

            <div
              className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-[1.75rem] flex items-center justify-center overflow-hidden border-2 border-white/25 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.6)] ${
                showShowcase ? 'sp-logo-pop bg-white' : 'bg-white/10 backdrop-blur-md sp-breathe'
              }`}
            >
              {!showShowcase ? (
                <Store className="w-10 h-10 text-white/85" />
              ) : hasLogo ? (
                <img
                  src={store.logo.url}
                  alt={storeName}
                  className="w-full h-full object-cover"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <div
                  className="w-full h-full flex flex-col items-center justify-center gap-0.5"
                  style={{ background: bgGradient }}
                >
                  <NicheIcon className="w-7 h-7" style={{ color: theme.accent }} />
                  <span className="text-lg font-black tracking-tight text-white">
                    {getInitials(storeName)}
                  </span>
                </div>
              )}
            </div>

            {showShowcase && (
              <div
                className="sp-badge-pop absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5 w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
                style={{ backgroundColor: theme.accent, color: theme.accentContrast }}
                title={niche.label}
              >
                <NicheIcon className="w-4 h-4 stroke-[2.5]" />
              </div>
            )}
          </div>
        </div>

        {/* Store Name, Location & Real Categories */}
        {!showShowcase ? (
          <div className="mt-2 space-y-2">
            <p className="text-sm font-bold tracking-wide text-white/90">
              Opening storefront…
            </p>
            <div className="flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: theme.accent }} />
              <span
                className="w-1.5 h-1.5 rounded-full animate-bounce"
                style={{ backgroundColor: theme.accent, animationDelay: '0.15s' }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full animate-bounce"
                style={{ backgroundColor: theme.accent, animationDelay: '0.3s' }}
              />
            </div>
          </div>
        ) : (
          <div className="mt-1 space-y-3 sp-text-in">
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight px-2 break-words">
              {storeName}
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-1.5 px-2">
              {topCategories.length > 0 ? (
                topCategories.map((cat) => (
                  <span
                    key={cat}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full border backdrop-blur-sm text-white"
                    style={{
                      backgroundColor: theme.pillBg,
                      borderColor: theme.pillBorder,
                    }}
                  >
                    {cat}
                  </span>
                ))
              ) : (
                <span
                  className="text-[11px] font-bold px-3 py-1 rounded-full border backdrop-blur-sm text-white inline-flex items-center gap-1.5"
                  style={{
                    backgroundColor: theme.pillBg,
                    borderColor: theme.pillBorder,
                  }}
                >
                  <NicheIcon className="w-3 h-3" style={{ color: theme.accent }} />
                  {niche.label}
                </span>
              )}
              {place && (
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-white/85 inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" style={{ color: theme.accent }} />
                  {place}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm font-medium text-white/75 flex items-center justify-center gap-1.5">
              <CheckCheck className="w-4 h-4" style={{ color: theme.accent }} />
              <span>{niche.tagline}</span>
            </p>
          </div>
        )}
      </div>

      {/* Subtle Vendira Watermark */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex items-center gap-1 text-[11px] font-bold tracking-wide text-white/45">
        <span>Powered by</span>
        <span className="text-white/80">
          Vendira<span style={{ color: theme.accent }}>.</span>
        </span>
      </div>

      {/* Skip Button */}
      {stage !== 'exit' && (
        <button
          type="button"
          onClick={handleSkip}
          className="absolute bottom-5 right-5 text-xs font-bold text-white/65 hover:text-white transition-colors px-3 py-1.5 rounded-full border border-white/15 hover:border-white/40 cursor-pointer"
        >
          Skip
        </button>
      )}

      <style>{`
        .sp-root { --spread: 0.78; }
        @media (min-width: 640px) { .sp-root { --spread: 1; } }

        @keyframes sp-breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @keyframes sp-logo-pop {
          0% { opacity: 0.4; transform: scale(0.72) rotate(-6deg); }
          65% { opacity: 1; transform: scale(1.06) rotate(1deg); }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        @keyframes sp-badge-pop {
          0% { opacity: 0; transform: scale(0.2); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes sp-orbit-in {
          0% { opacity: 0; transform: translate(0px, 0px) scale(0.25) rotate(-14deg); }
          100% {
            opacity: 1;
            transform: translate(
              calc(var(--ox) * var(--spread)),
              calc(var(--oy) * var(--spread))
            ) scale(1) rotate(0deg);
          }
        }
        @keyframes sp-orbit-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes sp-ripple {
          0% { opacity: 0.85; transform: scale(0.8); }
          100% { opacity: 0; transform: scale(2.8); }
        }
        @keyframes sp-text-in {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0px); }
        }
        @keyframes sp-slow-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes sp-ring-spin {
          0% { stroke-dashoffset: calc(var(--ring-len) * 0.72); transform-origin: 70px 70px; transform: rotate(0deg); }
          100% { stroke-dashoffset: calc(var(--ring-len) * 0.72); transform-origin: 70px 70px; transform: rotate(360deg); }
        }
        @keyframes sp-ring-draw {
          from { stroke-dashoffset: var(--ring-len); }
          to { stroke-dashoffset: 0; }
        }

        .sp-breathe { animation: sp-breathe 1.6s ease-in-out infinite; }
        .sp-logo-pop { animation: sp-logo-pop 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        .sp-badge-pop { animation: sp-badge-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 0.4s both; }
        .sp-orbit-in { animation: sp-orbit-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) var(--delay) both; }
        .sp-orbit-float { animation: sp-orbit-float var(--float-dur) ease-in-out var(--float-delay) infinite; }
        .sp-ripple { animation: sp-ripple 1.2s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .sp-text-in { animation: sp-text-in 0.55s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both; }
        .sp-slow-spin { animation: sp-slow-spin 22s linear infinite; }
        .sp-ring-spin { animation: sp-ring-spin 1.1s linear infinite; }
        .sp-ring-progress { animation: sp-ring-draw var(--ring-ms) linear forwards; }
      `}</style>
    </div>
  );
};

export default StorefrontPreloader;
