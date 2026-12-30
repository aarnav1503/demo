import { useEffect, useState } from 'react';

export function MedicineCapsuleMark({ size = 'lg' }) {
  const isSm = size === 'sm';
  return (
    <div className={`med-loader__visual ${isSm ? 'med-loader__visual--sm' : ''}`} aria-hidden="true">
      <div className="med-loader__capsule-wrap">
        <div className="med-loader__bounce">
          <svg className="med-loader__capsule" viewBox="0 0 96 48" fill="none">
            <defs>
              <linearGradient id={`capTeal-${size}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#26ACB6" />
                <stop offset="45%" stopColor="#0E6B73" />
                <stop offset="86%" stopColor="#074247" />
                <stop offset="100%" stopColor="#147982" />
              </linearGradient>
              <linearGradient id={`capPearl-${size}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="56%" stopColor="#ECF3F4" />
                <stop offset="88%" stopColor="#C8D8DB" />
                <stop offset="100%" stopColor="#E1ECEE" />
              </linearGradient>
              <linearGradient id={`capSheen-${size}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.1" />
                <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
              </linearGradient>
            </defs>
            {/* Outer rounded gelatin shell */}
            <rect x="4" y="5" width="88" height="38" rx="19" fill={`url(#capPearl-${size})`} stroke="rgba(17,36,40,0.10)" strokeWidth="0.9" />
            {/* Clinical teal half-shell */}
            <path d="M23 5H48V43H23C12.5 43 4 34.5 4 24C4 13.5 12.5 5 23 5Z" fill={`url(#capTeal-${size})`} />
            {/* Center metallic seam collar */}
            <rect x="46.2" y="5" width="3.6" height="38" fill="rgba(17,36,40,0.12)" />
            <line x1="48" y1="5" x2="48" y2="43" stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" />
            {/* Primary upper glossy reflection */}
            <rect x="14" y="10" width="68" height="5.5" rx="2.75" fill={`url(#capSheen-${size})`} />
            {/* Secondary tiny specular dot */}
            <rect x="18" y="18" width="14" height="2.4" rx="1.2" fill="#FFFFFF" opacity="0.28" />
            {/* Subtle bottom bounce-light rim */}
            <path d="M18 38.5H78" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.26" />
          </svg>
        </div>

        {/* Concentric floor ripple triggered precisely at bounce impact */}
        <span className="med-loader__ripple" />
        {/* Delicate impact tick marks */}
        <span className="med-loader__ticks" />
        {/* Dual-layer core + ambient shadow synced to capsule height */}
        <span className="med-loader__shadow" />
        <span className="med-loader__shadow-core" />
      </div>
    </div>
  );
}

export function SplashLoader() {
  const [phase, setPhase] = useState('loading'); // 'loading' | 'leaving' | 'done'
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const doneFast = window.setTimeout(() => setPhase('done'), 180);
      return () => window.clearTimeout(doneFast);
    }

    const duration = 1500;
    const start = performance.now();
    let rafId;

    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPhase('leaving');
        window.setTimeout(() => setPhase('done'), 460);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      className={`splash-loader ${phase === 'leaving' ? 'splash-loader--leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Veltora Pharmacy"
    >
      <div className="splash-loader__stage">
        <MedicineCapsuleMark size="lg" />

        <div className="splash-loader__brand-row">
          <span className="splash-loader__brand">Veltora</span>
          <span className="splash-loader__sep" aria-hidden="true">·</span>
          <span className="splash-loader__sub">Pharmacy</span>
        </div>

        <div className="splash-loader__track" aria-hidden="true">
          <span className="splash-loader__track-fill" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>

        <span className="splash-loader__pct">{String(progress).padStart(3, '0')}%</span>
      </div>
    </div>
  );
}
