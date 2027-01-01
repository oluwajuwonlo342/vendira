import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ShoppingBag,
  CheckCheck,
  Link2,
  Tag,
  Sparkles,
  Store,
  Image as ImageIcon,
} from 'lucide-react';
import { lockScroll, unlockScroll } from '../utils/scrollLock';

const CHAOS_MESSAGES = [
  { text: 'Is this available?', tx: '-148px', ty: '-105px', rot: '-8deg', delay: '0.15s', suck: '0s', floatDur: '2.8s', side: 'left' },
  { text: 'Price pls??', tx: '142px', ty: '-92px', rot: '7deg', delay: '0.55s', suck: '0.06s', floatDur: '3.1s', side: 'right' },
  { text: 'Send pic again 😭', tx: '-156px', ty: '18px', rot: '5deg', delay: '0.95s', suck: '0.14s', floatDur: '2.6s', side: 'left' },
  { text: 'Size L left?', tx: '150px', ty: '12px', rot: '-6deg', delay: '1.35s', suck: '0.04s', floatDur: '2.9s', side: 'right' },
  { text: '50+ status pics…', tx: '-98px', ty: '108px', rot: '-5deg', delay: '1.75s', suck: '0.18s', floatDur: '3.3s', side: 'left', isBadge: true },
  { text: 'How much for 2?', tx: '106px', ty: '102px', rot: '6deg', delay: '2.15s', suck: '0.24s', floatDur: '2.7s', side: 'right' },
];

const MINI_PRODUCTS = [
  { icon: ShoppingBag, bg: 'from-emerald-100 to-teal-50', accent: 'text-[#128C7E]', delay: '0.8s' },
  { icon: Tag, bg: 'from-green-100 to-emerald-50', accent: 'text-[#075E54]', delay: '1.1s' },
  { icon: Sparkles, bg: 'from-teal-100 to-emerald-50', accent: 'text-[#128C7E]', delay: '1.4s' },
  { icon: Store, bg: 'from-emerald-200/70 to-green-50', accent: 'text-[#075E54]', delay: '1.7s' },
];

const STORAGE_KEY = 'vendira_preloader_seen';
const LOCK_KEY = 'vendira-preloader';

const VendiraPreloader = ({ oncePerSession = true, onComplete }) => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (!oncePerSession) return true;
    try {
      return !sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return true;
    }
  });

  const [phase, setPhase] = useState('chaos'); // 'chaos' | 'morph' | 'brand' | 'exit'

  const timersRef = useRef([]);
  const exitingRef = useRef(false);
  const notifiedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const markSeen = useCallback(() => {
    if (!oncePerSession) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [oncePerSession]);

  const notifyComplete = useCallback(() => {
    if (notifiedRef.current) return;
    notifiedRef.current = true;
    onCompleteRef.current?.();
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    unlockScroll(LOCK_KEY);
    markSeen();
    setVisible(false);
    notifyComplete();
  }, [clearTimers, markSeen, notifyComplete]);

  const handleSkip = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    clearTimers();
    unlockScroll(LOCK_KEY);
    markSeen();
    setPhase('exit');
    timersRef.current.push(window.setTimeout(finish, 900));
  }, [clearTimers, markSeen, finish]);

  // Safe, reference-counted scroll lock (unlocks immediately once exiting starts)
  useEffect(() => {
    if (!visible || phase === 'exit') {
      unlockScroll(LOCK_KEY);
      return;
    }

    lockScroll(LOCK_KEY);
    return () => unlockScroll(LOCK_KEY);
  }, [visible, phase]);

  // Timeline: 10,000ms (10s)
  useEffect(() => {
    if (!visible) {
      notifyComplete();
      return;
    }

    exitingRef.current = false;
    timersRef.current = [
      window.setTimeout(() => setPhase('morph'), 3600),
      window.setTimeout(() => setPhase('brand'), 7100),
      window.setTimeout(() => {
        exitingRef.current = true;
        unlockScroll(LOCK_KEY);
        markSeen();
        setPhase('exit');
      }, 9100),
      window.setTimeout(finish, 10000),
    ];

    return () => {
      clearTimers();
    };
  }, [visible, markSeen, finish, clearTimers, notifyComplete]);

  // Allow Escape key to skip the preloader immediately
  useEffect(() => {
    if (!visible || phase === 'exit') return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleSkip();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [visible, phase, handleSkip]);

  if (!visible) return null;

  const statusText =
    phase === 'chaos'
      ? 'Sorting endless status messages…'
      : phase === 'morph'
      ? 'Building your digital catalogue…'
      : 'Storefront ready';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Vendira"
      className={`vp-root fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden select-none ${
        phase === 'exit' ? 'pointer-events-none' : ''
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, #0d6e63 0%, #075E54 42%, #032d28 100%)',
        transform: phase === 'exit' ? 'translateY(-102%)' : 'translateY(0%)',
        borderBottomLeftRadius: phase === 'exit' ? '48px' : '0px',
        borderBottomRightRadius: phase === 'exit' ? '48px' : '0px',
        transition:
          'transform 0.9s cubic-bezier(0.77, 0, 0.175, 1), border-radius 0.9s cubic-bezier(0.77, 0, 0.175, 1)',
      }}
    >
      {/* Subtle architectural dot grid + ambient glows */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(37, 211, 102, 0.55) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        className="pointer-events-none absolute w-[34rem] h-[34rem] rounded-full blur-3xl transition-all duration-1000"
        style={{
          background:
            'radial-gradient(circle, rgba(37,211,102,0.28) 0%, rgba(18,140,126,0.08) 55%, transparent 75%)',
          transform:
            phase === 'morph'
              ? 'scale(1.28)'
              : phase === 'brand'
              ? 'scale(0.95)'
              : 'scale(0.82)',
        }}
      />

      {/* CENTER STAGE */}
      <div className="relative w-full max-w-md h-80 flex items-center justify-center">
        {/* ACT 1 & 2: Chaos Messages -> Magnetic Implosion */}
        {(phase === 'chaos' || phase === 'morph') && (
          <>
            {/* Center unread spam badge (the pain point) */}
            <div
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 ${
                phase === 'chaos' ? 'vp-core-pulse' : 'vp-core-vanish'
              }`}
            >
              <div className="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-4 shadow-2xl">
                <ImageIcon className="w-9 h-9 text-emerald-100" />
                <span className="absolute -top-2.5 -right-2.5 bg-[#25D366] text-[#032d28] text-xs font-black px-2 py-0.5 rounded-full shadow-lg vp-badge-bounce">
                  99+
                </span>
              </div>
            </div>

            {CHAOS_MESSAGES.map((msg, idx) => (
              <div
                key={idx}
                className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                {/* Middle wrapper handles pop-in & implosion transform */}
                <div
                  className={phase === 'chaos' ? 'vp-bubble-pop' : 'vp-bubble-collapse'}
                  style={{
                    '--tx': msg.tx,
                    '--ty': msg.ty,
                    '--rot': msg.rot,
                    '--delay': msg.delay,
                    '--suck-delay': msg.suck,
                  }}
                >
                  {/* Inner pill handles continuous gentle float without transform conflict */}
                  <div
                    className={`whitespace-nowrap px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold shadow-xl border flex items-center gap-1.5 vp-bubble-float ${
                      phase === 'morph' ? 'vp-paused' : ''
                    } ${
                      msg.isBadge
                        ? 'bg-[#0b3f38]/90 text-emerald-200 border-emerald-400/30'
                        : msg.side === 'right'
                        ? 'bg-[#DCF8C6] text-[#075E54] border-white/60 rounded-br-sm'
                        : 'bg-white text-gray-800 border-emerald-100 rounded-bl-sm'
                    }`}
                    style={{
                      '--float-delay': `calc(${msg.delay} + 0.6s)`,
                      '--float-dur': msg.floatDur,
                    }}
                  >
                    {msg.isBadge && <ImageIcon className="w-3.5 h-3.5 text-[#25D366]" />}
                    <span>{msg.text}</span>
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {/* Shockwave Ring Burst during Collapse */}
        {phase === 'morph' && (
          <>
            <div className="pointer-events-none absolute w-28 h-28 rounded-full border-2 border-[#25D366] vp-ring-burst" />
            <div
              className="pointer-events-none absolute w-28 h-28 rounded-full border border-emerald-200/70 vp-ring-burst"
              style={{ animationDelay: '0.2s' }}
            />
          </>
        )}

        {/* ACT 2: Mini Digital Catalogue Card Materializes */}
        {(phase === 'morph' || phase === 'brand') && (
          <div
            className={`absolute flex flex-col items-center ${
              phase === 'morph' ? 'vp-store-in' : 'vp-store-out'
            }`}
          >
            <div className="relative overflow-hidden w-56 bg-white rounded-3xl p-3 shadow-[0_24px_80px_-12px_rgba(0,0,0,0.5)] border border-emerald-100">
              {/* Light shimmer sweep once card finishes assembling */}
              <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent vp-shimmer" />

              {/* Mini Store Header */}
              <div className="flex items-center justify-between bg-[#075E54] text-white rounded-2xl px-3 py-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-[#25D366] text-[#032d28] flex items-center justify-center">
                    <Store className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-14 rounded-full bg-white/90" />
                    <div className="h-1 w-9 rounded-full bg-emerald-300/80" />
                  </div>
                </div>
                <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
              </div>

              {/* 2x2 Neat Product Grid */}
              <div className="grid grid-cols-2 gap-2">
                {MINI_PRODUCTS.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={i}
                      className="rounded-xl p-2 border border-gray-100 bg-gray-50/70 vp-tile-in"
                      style={{ '--tile-delay': item.delay }}
                    >
                      <div
                        className={`h-12 rounded-lg bg-gradient-to-br ${item.bg} flex items-center justify-center mb-1.5`}
                      >
                        <Icon className={`w-5 h-5 ${item.accent}`} />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="h-1.5 w-9 rounded-full bg-[#128C7E]/70" />
                        <span className="w-3.5 h-3.5 rounded-full bg-[#25D366] text-white text-[9px] font-black flex items-center justify-center leading-none">
                          +
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Shareable Store Link Pill */}
              <div className="mt-2.5 bg-emerald-50 border border-emerald-200/80 rounded-xl px-2.5 py-1.5 flex items-center justify-between vp-link-in">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#075E54]">
                  <Link2 className="w-3 h-3 text-[#128C7E]" />
                  <span>your-store-link</span>
                </div>
                <CheckCheck className="w-3.5 h-3.5 text-[#25D366] stroke-[2.5]" />
              </div>
            </div>
          </div>
        )}

        {/* ACT 3: Brand Wordmark Reveal */}
        {(phase === 'brand' || phase === 'exit') && (
          <div className="flex flex-col items-center gap-3">
            <div className="relative flex items-baseline">
              <div className="overflow-hidden py-1">
                <h1 className="vp-wordmark text-5xl sm:text-6xl font-black tracking-tight text-white">
                  Vendira
                </h1>
              </div>

              {/* Notification Dot + Ripple */}
              <span className="relative inline-flex ml-0.5">
                <span className="vp-dot-ping absolute inline-flex w-4 h-4 rounded-full bg-[#25D366]" />
                <span className="vp-dot-drop relative inline-block w-4 h-4 rounded-full bg-[#25D366] shadow-[0_0_20px_rgba(37,211,102,0.9)]" />
              </span>
            </div>

            <div className="vp-tagline flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-emerald-100 text-xs font-semibold tracking-wide">
              <CheckCheck className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Stop Status Spams. Start Selling.</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Smooth 10s Progress Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-56 flex flex-col items-center gap-2.5">
        <div className="w-full h-1 bg-white/15 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r from-[#25D366] to-emerald-200 rounded-full relative vp-progress-bar ${
              phase === 'exit' ? 'vp-progress-done' : ''
            }`}
          >
            <span className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-[0_0_10px_#25D366]" />
          </div>
        </div>
        <p className="text-[11px] font-semibold tracking-wide text-emerald-200/85">
          {statusText}
        </p>
      </div>

      {/* Subtle Skip Button */}
      {phase !== 'exit' && (
        <button
          type="button"
          onClick={handleSkip}
          className="absolute bottom-6 right-6 text-xs font-bold text-emerald-200/70 hover:text-white transition-colors px-3.5 py-1.5 rounded-full border border-white/15 hover:border-white/40 cursor-pointer"
        >
          Skip
        </button>
      )}

      {/* Self-contained Keyframes */}
      <style>{`
        .vp-root {
          --spread: 0.76;
        }
        @media (min-width: 640px) {
          .vp-root {
            --spread: 1;
          }
        }

        @keyframes vp-bubble-pop {
          0% {
            opacity: 0;
            transform: translate(
              calc(var(--tx) * var(--spread) * 1.35),
              calc(var(--ty) * var(--spread) * 1.35)
            ) rotate(calc(var(--rot) * 1.5)) scale(0.3);
          }
          100% {
            opacity: 1;
            transform: translate(
              calc(var(--tx) * var(--spread)),
              calc(var(--ty) * var(--spread))
            ) rotate(var(--rot)) scale(1);
          }
        }

        @keyframes vp-bubble-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        @keyframes vp-bubble-collapse {
          0% {
            opacity: 1;
            filter: blur(0px);
            transform: translate(
              calc(var(--tx) * var(--spread)),
              calc(var(--ty) * var(--spread))
            ) rotate(var(--rot)) scale(1);
          }
          100% {
            opacity: 0;
            filter: blur(6px);
            transform: translate(0px, 0px) rotate(0deg) scale(0.08);
          }
        }

        @keyframes vp-core-pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.08); }
        }

        @keyframes vp-core-vanish {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -50%) scale(0.15) rotate(-18deg); }
        }

        @keyframes vp-badge-bounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.18); }
        }

        @keyframes vp-ring-burst {
          0% { opacity: 0.9; transform: scale(0.35); }
          100% { opacity: 0; transform: scale(3.5); }
        }

        @keyframes vp-store-in {
          0% {
            opacity: 0;
            transform: perspective(900px) rotateX(22deg) scale(0.45) translateY(20px);
          }
          100% {
            opacity: 1;
            transform: perspective(900px) rotateX(0deg) scale(1) translateY(0px);
          }
        }

        @keyframes vp-store-out {
          0% {
            opacity: 1;
            transform: scale(1) translateY(0px);
            filter: blur(0px);
          }
          100% {
            opacity: 0;
            transform: scale(0.6) translateY(-18px);
            filter: blur(8px);
          }
        }

        @keyframes vp-tile-in {
          0% { opacity: 0; transform: scale(0.65) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0px); }
        }

        @keyframes vp-link-in {
          0% { opacity: 0; transform: translateY(6px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }

        @keyframes vp-shimmer {
          0% { transform: translateX(-120%) skewX(-18deg); }
          100% { transform: translateX(180%) skewX(-18deg); }
        }

        @keyframes vp-wordmark-up {
          0% { opacity: 0; transform: translateY(105%); }
          100% { opacity: 1; transform: translateY(0%); }
        }

        @keyframes vp-dot-drop {
          0% { opacity: 0; transform: translateY(-44px) scale(0.4); }
          60% { opacity: 1; transform: translateY(3px) scale(1.15); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }

        @keyframes vp-dot-ping {
          0% { opacity: 0.85; transform: scale(1); }
          100% { opacity: 0; transform: scale(3.2); }
        }

        @keyframes vp-fade-up {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0px); }
        }

        @keyframes vp-progress-fill {
          0% { width: 0%; }
          36% { width: 38%; }
          71% { width: 76%; }
          91% { width: 100%; }
          100% { width: 100%; }
        }

        .vp-bubble-pop {
          animation: vp-bubble-pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) var(--delay) both;
        }
        .vp-bubble-float {
          animation: vp-bubble-float var(--float-dur) ease-in-out var(--float-delay) infinite;
        }
        .vp-paused {
          animation-play-state: paused;
        }
        .vp-bubble-collapse {
          animation: vp-bubble-collapse 0.65s cubic-bezier(0.55, 0, 0.85, 0.35) var(--suck-delay) forwards;
        }
        .vp-core-pulse {
          animation: vp-core-pulse 1.1s ease-in-out infinite;
        }
        .vp-core-vanish {
          animation: vp-core-vanish 0.45s ease-in forwards;
        }
        .vp-badge-bounce {
          animation: vp-badge-bounce 0.85s ease-in-out infinite;
        }
        .vp-ring-burst {
          animation: vp-ring-burst 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .vp-store-in {
          animation: vp-store-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.38s both;
        }
        .vp-store-out {
          animation: vp-store-out 0.5s ease-in forwards;
        }
        .vp-tile-in {
          animation: vp-tile-in 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) var(--tile-delay) both;
        }
        .vp-link-in {
          animation: vp-link-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) 2s both;
        }
        .vp-shimmer {
          animation: vp-shimmer 1.1s ease-in-out 2.15s both;
        }
        .vp-wordmark {
          animation: vp-wordmark-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
        }
        .vp-dot-drop {
          animation: vp-dot-drop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.55s both;
        }
        .vp-dot-ping {
          animation: vp-dot-ping 1.05s cubic-bezier(0.16, 1, 0.3, 1) 0.9s both;
        }
        .vp-tagline {
          animation: vp-fade-up 0.6s ease-out 0.75s both;
        }
        .vp-progress-bar {
          animation: vp-progress-fill 10s linear forwards;
        }
        .vp-progress-done {
          animation: none;
          width: 100%;
          transition: width 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default VendiraPreloader;
