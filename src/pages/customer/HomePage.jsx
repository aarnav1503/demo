import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  FileUp,
  ArrowRight,
  ShieldCheck,
  Thermometer,
  Clock,
  HeartPulse,
  Sparkles,
  Pill,
  Stethoscope,
  Activity,
  Wind,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { MEDIA, SPOTLIGHT_FORMULATIONS } from '../../data/products';
import { HeroStage } from '../../components/hero/HeroStage';
import { ProductCard } from '../../components/product/ProductCard';
import { formatCurrency } from '../../utils/format';

gsap.registerPlugin(ScrollTrigger);

const TRUST_ITEMS = [
  'NABP-Verified Dispensary',
  'Licensed PharmD Review < 20 min',
  'Serialized Batch & Expiry Ledger',
  'Temperature-Monitored Packaging',
  'Discreet Same-Day Courier',
  'Zero Hidden Markup Pricing',
];

const RX_STEPS = [
  {
    num: '01',
    title: 'Upload your prescription securely',
    desc: 'Attach a PDF or clear photo directly from any product page, bag, or navigation bar. Include your prescriber NPI for faster matching.',
    meta: 'Encrypted · HIPAA compliant',
    label: 'Step 01 · In-Store Shelf Pick',
    image: MEDIA.indianStoreBlue,
  },
  {
    num: '02',
    title: 'Licensed pharmacist verification',
    desc: 'Our PharmD team checks active dosage, allergy flags, drug interactions, and remaining refills—updating status live in your profile.',
    meta: 'Median turnaround: 18 minutes',
    label: 'Step 02 · Clinical Lab Review',
    image: MEDIA.aboutLab,
  },
  {
    num: '03',
    title: 'Batch-verified dispatch & tracking',
    desc: 'Once cleared, your formulation is sealed with lot traceability inside UV-protective, climate-safe packaging and dispatched same day.',
    meta: 'Cold-chain integrity: 99.7%',
    label: 'Step 03 · Sealed Doorstep Delivery',
    image: MEDIA.indianStoreWood,
  },
];

const CAT_IMAGES = {
  'cat-cardio': MEDIA.indianStoreBlue,
  'cat-metabolic': MEDIA.prodBlister,
  'cat-respiratory': MEDIA.indianStoreWood,
  'cat-pain': MEDIA.prodCapsules,
  'cat-antibiotics': MEDIA.prodRxBottle,
  'cat-supplements': MEDIA.spotlightDark,
  'cat-derma': MEDIA.prodSkincare,
  'cat-devices': MEDIA.prodDevice,
};

export function HomePage() {
  const { products, categories, openRxModal, addToCart } = useStore();
  const { pushToast } = useToast();

  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [activeRxStep, setActiveRxStep] = useState(0);
  const pageRef = useRef(null);
  const activeSpot = SPOTLIGHT_FORMULATIONS[spotlightIndex];

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured).slice(0, 8),
    [products]
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray('.scroll-reveal').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 28,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      gsap.from('.category-tile', {
        opacity: 0,
        y: 24,
        duration: 0.62,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.category-bento',
          start: 'top 84%',
          once: true,
        },
      });

      // Continuous parallax inside editorial photo duo frames
      gsap.utils.toArray('.parallax-img').forEach((img, idx) => {
        gsap.to(img, {
          yPercent: idx % 2 === 0 ? 12 : -10,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.parallax-card'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      });

      // Sync sticky Rx photo frame smoothly as steps scroll past
      gsap.utils.toArray('.rx-step-card').forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveRxStep(idx),
          onEnterBack: () => setActiveRxStep(idx),
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const iconForCat = (slug) => {
    if (slug.includes('cardio')) return <HeartPulse size={20} />;
    if (slug.includes('derma')) return <Sparkles size={20} />;
    if (slug.includes('device')) return <Stethoscope size={20} />;
    if (slug.includes('respir')) return <Wind size={20} />;
    if (slug.includes('metabolic')) return <Activity size={20} />;
    return <Pill size={20} />;
  };

  const handleSpotlightAdd = () => {
    const prod = products.find((p) => p.id === activeSpot.productId);
    if (!prod) return;
    if (prod.rxRequired) {
      addToCart(prod.id, 1, false);
      openRxModal(prod);
      pushToast(`${prod.name} requires a verified prescription.`, 'rx');
    } else {
      addToCart(prod.id, 1, true);
      pushToast(`Added ${prod.name} to your bag.`, 'success');
    }
  };

  return (
    <div ref={pageRef}>
      {/* HERO — Architectural Dispensary Bento */}
      <section className="hero hero--bento">
        <div className="container">
          <HeroStage />
        </div>
      </section>

      {/* TRUST MARQUEE STRIP */}
      <div className="trust-strip" aria-label="Pharmacy credentials">
        <div className="trust-strip__track">
          {[...TRUST_ITEMS, ...TRUST_ITEMS].map((item, idx) => (
            <span key={idx} className="trust-strip__item">
              <ShieldCheck size={14} style={{ color: 'var(--brand)' }} aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* CATEGORY BENTO */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row scroll-reveal">
            <div>
              <span className="eyebrow">Departments</span>
              <h2 className="section-heading mt-3">
                Curated by <em>therapeutic need</em>
              </h2>
            </div>
            <Link to="/medicines" className="btn btn-outline btn-sm">
              View All Categories <ArrowRight size={15} />
            </Link>
          </div>

          <div className="category-bento">
            {categories.slice(0, 6).map((cat, idx) => (
              <Link
                key={cat.id}
                to={
                  cat.type === 'medicine'
                    ? `/medicines?category=${cat.id}`
                    : `/healthcare?category=${cat.id}`
                }
                className={`category-tile ${idx === 0 || idx === 5 ? 'category-tile--wide' : ''}`}
              >
                <img
                  src={CAT_IMAGES[cat.id] || MEDIA.prodRxBottle}
                  alt=""
                  loading="lazy"
                  aria-hidden="true"
                  className="category-tile__bg"
                />
                <span className="category-tile__scrim" aria-hidden="true" />
                <div className="category-tile__top">
                  <span className="category-tile__icon">{iconForCat(cat.slug)}</span>
                  <span className={`badge ${cat.type === 'medicine' ? 'badge-rx' : 'badge-otc'}`}>
                    {cat.type === 'medicine' ? 'Rx & OTC' : 'Healthcare'}
                  </span>
                </div>
                <div>
                  <h3>{cat.name}</h3>
                  <p>{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* DARK INTERACTIVE FORMULATION SPOTLIGHT */}
      <section className="spotlight-band">
        <div className="container spotlight-grid">
          <div className="scroll-reveal">
            <span className="eyebrow eyebrow--dark">Apothecary Spotlight</span>
            <h2 className="section-heading mt-3">
              Signature formulations,<br />
              <em>examined closely.</em>
            </h2>

            <div className="spotlight-tabs" role="tablist" aria-label="Featured formulations">
              {SPOTLIGHT_FORMULATIONS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === spotlightIndex}
                  className={`spotlight-tab ${idx === spotlightIndex ? 'spotlight-tab--active' : ''}`}
                  onClick={() => setSpotlightIndex(idx)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="spotlight-detail">
              <div className="flex-center" style={{ gap: '0.6rem', marginBottom: '0.6rem' }}>
                <span
                  className="badge"
                  style={{
                    background: activeSpot.rxRequired
                      ? 'rgba(233, 197, 178, 0.16)'
                      : 'rgba(195, 216, 205, 0.16)',
                    color: activeSpot.rxRequired ? '#f6c6ad' : '#c6e5d5',
                    borderColor: activeSpot.rxRequired
                      ? 'rgba(233, 197, 178, 0.35)'
                      : 'rgba(195, 216, 205, 0.35)',
                  }}
                >
                  {activeSpot.mode}
                </span>
                <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-on-dark-muted)' }}>
                  {activeSpot.subtitle}
                </span>
              </div>

              <h3 className="spotlight-detail__name">{activeSpot.title}</h3>
              <p className="spotlight-detail__desc">{activeSpot.description}</p>

              <div className="spotlight-specs">
                <div>
                  <div className="spotlight-spec__label">Strength</div>
                  <div className="spotlight-spec__val">{activeSpot.strength}</div>
                </div>
                <div>
                  <div className="spotlight-spec__label">Active Batch</div>
                  <div className="spotlight-spec__val">{activeSpot.batch}</div>
                </div>
                <div>
                  <div className="spotlight-spec__label">Price</div>
                  <div className="spotlight-spec__val">{formatCurrency(activeSpot.price)}</div>
                </div>
              </div>

              <div className="flex-center flex-wrap mt-8" style={{ gap: '0.75rem' }}>
                <button type="button" className="btn btn-light" onClick={handleSpotlightAdd}>
                  {activeSpot.rxRequired ? (
                    <>
                      <FileUp size={16} /> Attach Rx & Order
                    </>
                  ) : (
                    <>Add to Bag — {formatCurrency(activeSpot.price)}</>
                  )}
                </button>
                <Link to={`/product/${activeSpot.productId}`} className="btn btn-outline-light">
                  Inspect Formulation
                </Link>
              </div>
            </div>
          </div>

          <div className="spotlight-visual scroll-reveal">
            <img
              key={activeSpot.id}
              src={activeSpot.image}
              alt={activeSpot.title}
            />
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row scroll-reveal">
            <div>
              <span className="eyebrow">Essential Shelf</span>
              <h2 className="section-heading mt-3">
                Frequently dispensed <em>&amp; stocked</em>
              </h2>
            </div>
            <div className="flex-center" style={{ gap: '0.6rem' }}>
              <Link to="/medicines" className="btn btn-outline btn-sm">Medicines</Link>
              <Link to="/healthcare" className="btn btn-primary btn-sm">Healthcare</Link>
            </div>
          </div>

          <div className="product-grid scroll-reveal">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* STICKY RX VERIFICATION WORKFLOW */}
      <section className="home-section" style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
        <div className="container rx-workflow">
          <div className="rx-workflow__sticky scroll-reveal">
            <span className="eyebrow">Safety Protocol</span>
            <h2 className="section-heading mt-3">
              Prescription care with <em>zero shortcuts.</em>
            </h2>
            <p className="section-lead mt-4">
              Every Rx-classified medicine follows strict digital verification before dispatch. We never allow prescription-only medications to ship blindly.
            </p>
            <div className="mt-6 flex-center flex-wrap" style={{ gap: '0.75rem' }}>
              <button type="button" className="btn btn-rx" onClick={() => openRxModal(null)}>
                <FileUp size={16} /> Submit a Prescription
              </button>
              <Link to="/orders" className="btn btn-outline">
                Track Existing Rx
              </Link>
            </div>

            <div className="flex-center flex-wrap mt-8" style={{ gap: '1.25rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              <span className="flex-center" style={{ gap: '0.4rem' }}>
                <Clock size={16} style={{ color: 'var(--brand)' }} /> Same-day verification
              </span>
              <span className="flex-center" style={{ gap: '0.4rem' }}>
                <Thermometer size={16} style={{ color: 'var(--brand)' }} /> Cold-chain sealed
              </span>
            </div>
            <div className="rx-photo-frame" aria-live="polite">
              {RX_STEPS.map((s, idx) => (
                <img
                  key={s.num}
                  src={s.image}
                  alt={s.label}
                  className={idx === activeRxStep ? 'is-active' : ''}
                  loading="lazy"
                />
              ))}
              <span className="rx-photo-frame__label">{RX_STEPS[activeRxStep].label}</span>
            </div>
          </div>

          <div className="rx-steps-stack scroll-reveal">
            {RX_STEPS.map((step, idx) => (
              <article
                key={step.num}
                className={`rx-step-card ${idx === activeRxStep ? 'rx-step-card--active' : ''}`}
                onMouseEnter={() => setActiveRxStep(idx)}
                onClick={() => setActiveRxStep(idx)}
                style={{ cursor: 'pointer' }}
              >
                <span className="rx-step-card__num">{step.num}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                  <div className="flex-center mt-4" style={{ gap: '0.4rem', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--brand)' }}>
                    <CheckCircle2 size={14} aria-hidden="true" />
                    {step.meta}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* REAL-LIFE PARALLAX PHOTO STORY DUO */}
      <section className="home-section">
        <div className="container">
          <div className="section-header-row scroll-reveal">
            <div>
              <span className="eyebrow">Inside the Dispensary</span>
              <h2 className="section-heading mt-3">
                From compounding counter <em>to doorstep.</em>
              </h2>
            </div>
          </div>

          <div className="parallax-duo scroll-reveal">
            <article className="parallax-card">
              <div className="parallax-card__media">
                <img
                  src={MEDIA.aboutLab}
                  alt="Licensed pharmacist inspecting an amber glass medicine bottle next to a clinical tablet"
                  className="parallax-img"
                  loading="lazy"
                />
              </div>
              <div className="parallax-card__caption">
                <span className="eyebrow">Clinical Review</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', fontWeight: 400, marginTop: '0.4rem' }}>
                  Human pharmacist oversight on every Rx
                </h3>
                <p className="text-muted mt-2" style={{ fontSize: '0.9rem' }}>
                  Batch verification, allergy cross-checks, and direct counseling before anything enters dispatch.
                </p>
              </div>
            </article>

            <article className="parallax-card" style={{ marginTop: 'clamp(0rem, 4vw, 3.5rem)' }}>
              <div className="parallax-card__media">
                <img
                  src={MEDIA.editorialDelivery}
                  alt="Minimalist insulated off-white pharmacy delivery box sealed with forest green tape"
                  className="parallax-img"
                  loading="lazy"
                />
              </div>
              <div className="parallax-card__caption">
                <span className="eyebrow">Cold-Chain Packaging</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', fontWeight: 400, marginTop: '0.4rem' }}>
                  Discreet, insulated, recyclable delivery
                </h3>
                <p className="text-muted mt-2" style={{ fontSize: '0.9rem' }}>
                  Unmarked exterior boxes lined for temperature stability from our dispensary straight to your home.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* PHARMACIST EDITORIAL BAND */}
      <section className="home-section">
        <div className="container">
          <div className="editorial-split scroll-reveal">
            <div className="editorial-split__media">
              <img
                src={MEDIA.retailPharmacy}
                alt="Stocked retail medical store counter with medicine boxes and paper bags"
                loading="lazy"
              />
            </div>
            <div className="editorial-split__body">
              <span className="eyebrow">Meet Our Dispensary</span>
              <h2 className="section-heading mt-3">
                Real pharmacists behind <em>every label.</em>
              </h2>
              <p className="section-lead mt-4">
                Veltora was founded by clinical pharmacists who believed getting reliable medication shouldn’t feel like navigating fluorescent aisles or noisy discount portals.
              </p>
              <p className="text-muted mt-4" style={{ fontSize: '0.92rem', lineHeight: 1.65 }}>
                Speak directly with Dr. Hannah Brooks, PharmD and our clinical counseling team regarding interactions, generic substitutions, or chronic care refills.
              </p>
              <div className="mt-6 flex-center flex-wrap" style={{ gap: '0.75rem' }}>
                <Link to="/about" className="btn btn-dark">About Veltora</Link>
                <Link to="/contact" className="btn btn-outline">Ask a Pharmacist</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PATIENT NOTES */}
      <section className="home-section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-header-row scroll-reveal">
            <div>
              <span className="eyebrow">Patient Perspectives</span>
              <h2 className="section-heading mt-3">Trusted in daily routines</h2>
            </div>
          </div>

          <div className="quote-grid scroll-reveal">
            <article className="quote-card">
              <blockquote>
                “Uploaded my cardiologist’s PDF at breakfast and a pharmacist confirmed the refill and interaction check in fourteen minutes.”
              </blockquote>
              <div className="quote-card__author">
                <strong>Elena K.</strong>
                <span className="font-mono text-muted">Portland, OR</span>
              </div>
            </article>
            <article className="quote-card">
              <blockquote>
                “The packaging finally treats medication with dignity. Clear batch numbers, calm typography, and exact temperature care.”
              </blockquote>
              <div className="quote-card__author">
                <strong>Marcus D.</strong>
                <span className="font-mono text-muted">Seattle, WA</span>
              </div>
            </article>
            <article className="quote-card">
              <blockquote>
                “Seeing expiry dates and Rx status right inside my orders gives me complete peace of mind managing family prescriptions.”
              </blockquote>
              <div className="quote-card__author">
                <strong>Priya S.</strong>
                <span className="font-mono text-muted">Boston, MA</span>
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
