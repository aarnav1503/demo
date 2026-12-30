import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight, ArrowUpRight, Search, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MEDIA } from '../../data/products';

const DEFAULT_BOX_ANGLE = { rx: 16, ry: 28 };

/* Sculpted 3D Rounded Carton Shell (curves Front -> Left/Right/Top/Bottom AND all 4 corners) */
const FRONT_LIP_STEPS = [
  { dz: 0.5, out: 2.2, r: 28, c: '#f6fafa' },
  { dz: 1.5, out: 5.0, r: 31, c: '#f2f7f8' },
  { dz: 3.0, out: 7.7, r: 34, c: '#edf4f5' },
  { dz: 5.0, out: 10.0, r: 36, c: '#e8f0f2' },
  { dz: 7.4, out: 11.4, r: 37, c: '#e4eef0' },
  { dz: 9.8, out: 12.0, r: 38, c: '#e1ebed' },
  { dz: 12.0, out: 12.0, r: 38, c: '#dee9eb' },
];

const BODY_MID_STEPS = Array.from({ length: 13 }, (_, i) => {
  const t = 1 - (i / 12) * 2; // +1 (front shoulder) -> -1 (back shoulder)
  const shade = i / 12;
  const rC = Math.round(220 - shade * 38);
  const gC = Math.round(231 - shade * 34);
  const bC = Math.round(233 - shade * 31);
  return { t, out: 12.0, r: 38, c: `rgb(${rC}, ${gC}, ${bC})` };
});

const BACK_LIP_STEPS = [
  { dz: 12.0, out: 12.0, r: 38, c: '#b6c9cd' },
  { dz: 9.6, out: 11.4, r: 37, c: '#afc3c7' },
  { dz: 7.0, out: 10.0, r: 36, c: '#a6bac0' },
  { dz: 4.4, out: 7.6, r: 34, c: '#9eb2b8' },
  { dz: 2.2, out: 4.8, r: 31, c: '#95aab0' },
  { dz: 0.6, out: 1.8, r: 28, c: '#8ca2a8' },
];

const SHELL_SLICES = [
  ...FRONT_LIP_STEPS.map((s, i) => ({
    key: `fl-${i}`,
    style: {
      inset: `-${s.out}px`,
      borderRadius: `${s.r}px`,
      backgroundColor: s.c,
      transform: `translateZ(calc(var(--box-half) - ${s.dz}px))`,
    },
  })),
  ...BODY_MID_STEPS.map((s, i) => ({
    key: `bm-${i}`,
    style: {
      inset: `-${s.out}px`,
      borderRadius: `${s.r}px`,
      backgroundColor: s.c,
      transform: `translateZ(calc((var(--box-half) - 12px) * ${s.t.toFixed(4)}))`,
    },
  })),
  ...BACK_LIP_STEPS.map((s, i) => ({
    key: `bl-${i}`,
    style: {
      inset: `-${s.out}px`,
      borderRadius: `${s.r}px`,
      backgroundColor: s.c,
      transform: `translateZ(calc((var(--box-half) - ${s.dz}px) * -1))`,
    },
  })),
];

const HERO_SLIDES = [
  {
    id: 'store',
    num: '01',
    label: 'Medical Store',
    kicker: 'LICENSED INDIAN CHEMIST · OPEN 08:00 – 22:00',
    titleTop: 'Medicine,',
    titleEm: 'made calm.',
    caption: 'Genuine prescriptions, strips, syrups, and daily essentials picked straight from our stocked Indian pharmacy shelves.',
    src: MEDIA.retailPharmacy,
    alt: 'Real stocked Indian retail medical store shelves with medicine boxes and marble counter',
    pos: 'center 48%',
    zoom: 1.0,
  },
  {
    id: 'essentials',
    num: '02',
    label: 'OTC & Daily Care',
    kicker: 'HOME DELIVERY · ORAL, BABY & PERSONAL CARE',
    titleTop: 'Everyday care,',
    titleEm: 'fully stocked.',
    caption: 'Numbered medicine bins, family OTC staples, oral care, baby diapers, and wellness essentials under one roof.',
    src: MEDIA.indianStoreWood,
    alt: 'Real Indian medical store interior featuring numbered medicine bins, Home Delivery counter, ENO, Oral-B, and baby care shelves',
    pos: 'center 56%',
    zoom: 1.0,
  },
  {
    id: 'racks',
    num: '03',
    label: 'Prescription Walls',
    kicker: 'GENUINE STRIPS & SYRUPS · BATCH CHECKED',
    titleTop: 'Every shelf,',
    titleEm: 'verified fresh.',
    caption: 'Organized glass-and-steel racks holding genuine tablets, syrups, and doctor-prescribed formulations ready to pack.',
    src: MEDIA.indianStoreBlue,
    alt: 'Real Indian medical shop with bright white-and-blue stocked walls of medicine boxes and glass cabinets',
    pos: 'center center',
    zoom: 1.0,
  },
];

export function HeroStage() {
  const { products, openRxModal } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);
  const heroRef = useRef(null);
  const boxRef = useRef(null);
  const glareRef = useRef(null);
  const angleRef = useRef({ rx: DEFAULT_BOX_ANGLE.rx, ry: DEFAULT_BOX_ANGLE.ry });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseRx: 0, baseRy: 0 });
  const current = HERO_SLIDES[slideIdx];

  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.genericName.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [query, products]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.ov-in', {
        opacity: 0,
        y: 16,
        duration: 0.78,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.set(boxRef.current, {
        rotateY: angleRef.current.ry,
        rotateX: angleRef.current.rx,
      });
    }, heroRef);

    const el = boxRef.current;
    if (!el) return () => ctx.revert();

    const applyAngle = (rx, ry, duration = 0.55, ease = 'power2.out') => {
      gsap.to(el, {
        rotateY: ry,
        rotateX: rx,
        duration,
        ease,
        overwrite: 'auto',
      });
    };

    const onMove = (e) => {
      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        const nextRy = Math.max(-68, Math.min(34, dragRef.current.baseRy + dx * 0.18));
        const nextRx = Math.max(-28, Math.min(18, dragRef.current.baseRx - dy * 0.12));
        angleRef.current = { rx: nextRx, ry: nextRy };
        applyAngle(nextRx, nextRy, 0.22, 'power2.out');
        return;
      }

      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      applyAngle(
        angleRef.current.rx + ny * -3.5,
        angleRef.current.ry + nx * 6,
        0.55,
        'power2.out'
      );
      if (glareRef.current) {
        const px = ((e.clientX - r.left) / r.width) * 100;
        const py = ((e.clientY - r.top) / r.height) * 100;
        glareRef.current.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 38%, transparent 66%)`;
      }
    };

    const onDown = (e) => {
      if (e.target.closest('a, button, input, label, form')) return;
      dragRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        baseRx: angleRef.current.rx,
        baseRy: angleRef.current.ry,
      };
      el.classList.add('is-dragging');
      if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
    };

    const resetToOrigin = (duration = 2.1, ease = 'power3.out') => {
      angleRef.current = { rx: DEFAULT_BOX_ANGLE.rx, ry: DEFAULT_BOX_ANGLE.ry };
      applyAngle(DEFAULT_BOX_ANGLE.rx, DEFAULT_BOX_ANGLE.ry, duration, ease);
      if (glareRef.current) {
        glareRef.current.style.background =
          'radial-gradient(circle at 26% 16%, rgba(255,255,255,0.18) 0%, transparent 56%)';
      }
    };

    const onUp = (e) => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      el.classList.remove('is-dragging');
      if (el.releasePointerCapture && el.hasPointerCapture?.(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
      resetToOrigin(2.1, 'power3.out');
    };

    const onLeave = () => {
      if (dragRef.current.active) return;
      resetToOrigin(1.8, 'power3.out');
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('pointerleave', onLeave);
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6200);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/medicines?q=${encodeURIComponent(query.trim())}`);
    else navigate('/medicines');
  };

  return (
    <div ref={heroRef} className="ov-hero-wrap">
      {/* Full 6-Sided 3D Medicine Carton Box */}
      <div className="med-box-scene">
        <div ref={boxRef} className="med-box-3d">
          {/* Solid Back Face */}
          <div className="med-box__face med-box__back" aria-hidden="true" />

          {/* Top Tuck-Flap Lid (clearly visible from 3/4 elevated view) */}
          <div className="med-box__face med-box__top" aria-hidden="true">
            <div className="med-box__top-crease" />
            <div className="med-box__thumb-notch" />
            <div className="med-box__top-print">
              <span>VELTORA PHARMACY · LICENSED RETAIL CHEMIST</span>
              <span className="med-box__top-rx">Rx · DISPENSE AS DIRECTED</span>
              <span>STORE BELOW 25°C · KEEP DRY</span>
            </div>
          </div>

          {/* Shaded Bottom Underside */}
          <div className="med-box__face med-box__bottom" aria-hidden="true" />

          {/* Right Printed Carton Panel (Composition, Storage, Barcode, Lot/Expiry) */}
          <div className="med-box__face med-box__side med-box__side--right" aria-hidden="true">
            <div className="med-box__side-stripe" />
            <div className="med-box__side-head">
              <strong>VELTORA</strong>
              <span>RX · GRADE</span>
            </div>
            <div className="med-box__side-rx-box">
              <b>H</b>
              <small>Schedule H</small>
            </div>
            <div className="med-box__side-specs">
              <span>TEMP &lt; 25°C</span>
              <span>BATCH CHECKED</span>
              <span>IN-STOCK</span>
            </div>
            <div className="med-box__barcode-block">
              <span className="med-box__barcode" />
              <span className="med-box__ean">8 901234 562026</span>
            </div>
            <div className="med-box__side-lot">
              <span>B.NO. VL-2026</span>
              <span>EXP 12 / 2028</span>
            </div>
          </div>

          {/* Left Printed Carton Panel (Tamper-Evident Seal & Quality Mark) */}
          <div className="med-box__face med-box__side med-box__side--left" aria-hidden="true">
            <div className="med-box__side-stripe med-box__side-stripe--teal" />
            <div className="med-box__side-head">
              <strong>GENUINE</strong>
              <span>DISPENSARY</span>
            </div>
            <div className="med-box__seal">
              <ShieldCheck size={16} />
              <span>TAMPER SEALED</span>
            </div>
            <div className="med-box__side-specs">
              <span>WHO-GMP</span>
              <span>VERIFIED</span>
            </div>
            <div className="med-box__side-lot">
              <span>MFD 01 / 2026</span>
            </div>
          </div>

          {/* Sculpted Solid Rounded Shell (curves smoothly from Front to EVERY side & corner) */}
          {SHELL_SLICES.map((slice) => (
            <div
              key={slice.key}
              className="med-box__shell-slice"
              style={slice.style}
              aria-hidden="true"
            />
          ))}

          {/* Main Carton Front Face */}
          <div className="ov-hero ov-hero--soft med-box__front">
            {/* Clipped Media Plane (keeps overflow clipping off the preserve-3d front face) */}
            <div className="med-box__media-clip" aria-hidden="true">
              {HERO_SLIDES.map((slide, idx) => (
                <img
                  key={slide.id}
                  src={slide.src}
                  alt={slide.alt}
                  style={{
                    objectPosition: slide.pos,
                    transform: idx === slideIdx ? `scale(${slide.zoom})` : `scale(${slide.zoom + 0.06})`,
                  }}
                  className={`ov-hero__bg ${idx === slideIdx ? 'is-active' : ''}`}
                />
              ))}

              {/* Airy translucent scrim melting softly into bright pearl background */}
              <div className="ov-hero__scrim ov-hero__scrim--soft" />
              <div className="ov-hero__hairline ov-hero__hairline--soft" />
              <div ref={glareRef} className="med-box__glare" />
              <div className="photo-sheen" />
              {/* Pharmaceutical carton signature clinical bottom stripe */}
              <div className="med-box__front-band" />
            </div>

            {/* Top Inside Stamp (elevated in Z-space) */}
            <div className="ov-hero__top ov-in med-box__z-mid">
              <span className="ov-hero__kicker">{current.kicker}</span>
            </div>

            {/* Center-Left Overlaid Headline + Clean Search (elevated forward in Z-space) */}
            <div className="ov-hero__content med-box__z-high">
              <h1 key={current.id} className="ov-hero__title ov-slide-text">
                {current.titleTop}<br />
                <em>{current.titleEm}</em>
              </h1>

              <p key={`${current.id}-sub`} className="ov-hero__caption ov-slide-text">
                {current.caption}
              </p>

              <form className="ov-search ov-in" onSubmit={handleSubmit}>
                <div className="ov-search__row">
                  <Search size={18} aria-hidden="true" style={{ opacity: 0.85 }} />
                  <label htmlFor="ov-search-input" className="sr-only">
                    Search medicines or active ingredients
                  </label>
                  <input
                    id="ov-search-input"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search medicine, salt, or brand..."
                    autoComplete="off"
                  />
                  <button type="submit" className="ov-search__btn" aria-label="Search medicines">
                    <ArrowRight size={17} />
                  </button>
                </div>

                {searchHits.length > 0 && (
                  <div className="hero-search__dropdown">
                    {searchHits.map((p) => (
                      <Link key={p.id} to={`/product/${p.id}`} className="search-result-row">
                        <img src={p.image} alt={p.name} />
                        <div className="search-result-row__meta">
                          <div className="search-result-row__name">{p.name}</div>
                          <div className="search-result-row__sub">{p.strength} · {p.genericName}</div>
                        </div>
                        <span className={`badge ${p.rxRequired ? 'badge-rx' : 'badge-otc'}`}>
                          {p.rxRequired ? 'Rx' : 'OTC'}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </form>
            </div>

            {/* Bottom Inside Controls (elevated in Z-space) */}
            <div className="ov-hero__bottom ov-in med-box__z-mid">
              <div className="ov-hero__tabs" role="tablist" aria-label="Store highlights">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    className={`ov-hero__tab ${idx === slideIdx ? 'is-active' : ''}`}
                    onClick={() => setSlideIdx(idx)}
                  >
                    <span>{slide.num}</span> {slide.label}
                  </button>
                ))}
              </div>

              <div className="ov-hero__actions">
                <Link to="/medicines" className="ov-hero__link-btn">
                  Browse Medicines
                </Link>
                <button
                  type="button"
                  className="ov-hero__rx-btn"
                  onClick={() => openRxModal(null)}
                >
                  Upload Prescription <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="med-box__floor-shadow" aria-hidden="true" />
      </div>

      {/* Minimal 3-Panel Editorial Text-Over-Image Story Row */}
      <div className="ov-strip">
        <Link to="/medicines?rx=true" className="ov-tile ov-tile--soft">
          <img src={MEDIA.indianStoreBlue} alt="Stocked blue-and-white Indian medicine shelves" loading="lazy" style={{ objectPosition: 'center center' }} />
          <div className="ov-tile__scrim ov-tile__scrim--soft" aria-hidden="true" />
          <div className="ov-tile__text">
            <span>01 · Prescription</span>
            <strong>Verified Rx refills</strong>
          </div>
          <ArrowUpRight size={16} className="ov-tile__arrow" aria-hidden="true" />
        </Link>

        <Link to="/healthcare" className="ov-tile ov-tile--soft">
          <img src={MEDIA.indianStoreWood} alt="Indian medical store everyday care and baby care aisle" loading="lazy" style={{ objectPosition: 'center 62%' }} />
          <div className="ov-tile__scrim ov-tile__scrim--soft" aria-hidden="true" />
          <div className="ov-tile__text">
            <span>02 · Everyday Care</span>
            <strong>Family &amp; home essentials</strong>
          </div>
          <ArrowUpRight size={16} className="ov-tile__arrow" aria-hidden="true" />
        </Link>

        <Link to="/healthcare?category=cat-devices" className="ov-tile ov-tile--soft">
          <img src={MEDIA.prodDevice} alt="Digital blood pressure monitor and clinical thermometer" loading="lazy" />
          <div className="ov-tile__scrim ov-tile__scrim--soft" aria-hidden="true" />
          <div className="ov-tile__text">
            <span>03 · Diagnostics</span>
            <strong>BP &amp; home monitors</strong>
          </div>
          <ArrowUpRight size={16} className="ov-tile__arrow" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
