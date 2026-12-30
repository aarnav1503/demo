import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { MEDIA } from '../../data/products';

export function AboutPage() {
  return (
    <AnimatedPage>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Our Practice</span>
          <h1>Quiet precision in modern pharmacy.</h1>
          <p>
            Veltora Pharmacy was created to replace rushed retail counters with clinical transparency, serialized batch safety, and calm everyday design.
          </p>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="editorial-split">
            <div className="editorial-split__media">
              <img src={MEDIA.indianStoreWood} alt="Veltora stocked Indian medical store interior" style={{ objectPosition: 'center 56%' }} />
            </div>
            <div className="editorial-split__body">
              <span className="eyebrow">Founded by Pharmacists</span>
              <h2 className="section-heading mt-3">
                Clinical rigor meets <em>human care.</em>
              </h2>
              <p className="section-lead mt-4">
                Every formulation on our shelf is screened for purity, bioequivalence, and storage stability. Prescriptions are reviewed personally by board-licensed PharmD clinicians—never rubber-stamped by automated scripts.
              </p>
              <div className="hero__metrics" style={{ marginTop: '2rem' }}>
                <div>
                  <div className="hero-metric__val">2021</div>
                  <div className="hero-metric__label">Licensed in Oregon</div>
                </div>
                <div>
                  <div className="hero-metric__val">14</div>
                  <div className="hero-metric__label">Clinical pharmacists</div>
                </div>
                <div>
                  <div className="hero-metric__val">100%</div>
                  <div className="hero-metric__label">Lot-tracked dispatch</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-16)' }}>
            <span className="eyebrow">Standards</span>
            <h2 className="section-heading mt-3" style={{ marginBottom: '2rem' }}>
              Three principles behind every refill
            </h2>

            <div className="values-grid">
              <article className="parallax-card">
                <div className="parallax-card__media">
                  <img src={MEDIA.prodRxBottle} alt="Amber glass prescription bottle on travertine stone" loading="lazy" />
                </div>
                <div className="parallax-card__caption">
                  <span className="value-card__num">01 / SAFETY</span>
                  <h3>Mandatory Rx Verification</h3>
                  <p className="text-secondary mt-2" style={{ fontSize: '0.9rem' }}>No prescription-classified medicine leaves our facility without prescriber license checking and allergy screening.</p>
                </div>
              </article>
              <article className="parallax-card">
                <div className="parallax-card__media">
                  <img src={MEDIA.aboutLab} alt="Clinical pharmacist reviewing bottle lot trace" loading="lazy" />
                </div>
                <div className="parallax-card__caption">
                  <span className="value-card__num">02 / PROVENANCE</span>
                  <h3>Batch &amp; Expiry Transparency</h3>
                  <p className="text-secondary mt-2" style={{ fontSize: '0.9rem' }}>Exact lot numbers, storage temperature ranges, and expiry horizons visible for every dispensed formulation.</p>
                </div>
              </article>
              <article className="parallax-card">
                <div className="parallax-card__media">
                  <img src={MEDIA.editorialDelivery} alt="Minimalist cold-chain delivery box" loading="lazy" />
                </div>
                <div className="parallax-card__caption">
                  <span className="value-card__num">03 / RESTRAINT</span>
                  <h3>Discreet Cold-Chain Care</h3>
                  <p className="text-secondary mt-2" style={{ fontSize: '0.9rem' }}>Transparent pricing, calm labeling, and unmarked insulated boxes designed to protect sensitive formulations.</p>
                </div>
              </article>
            </div>
          </div>

          <div
            className="panel mt-8 flex-between flex-wrap"
            style={{ background: 'var(--surface-dark)', color: 'var(--ink-on-dark)', borderColor: 'var(--surface-dark)', padding: '2.5rem' }}
          >
            <div>
              <span className="eyebrow eyebrow--dark"><ShieldCheck size={14} style={{ display: 'inline' }} /> Direct Consultation</span>
              <h2 className="section-heading mt-2" style={{ color: 'var(--ink-on-dark)' }}>
                Have questions about a medication?
              </h2>
            </div>
            <Link to="/contact" className="btn btn-light btn-lg">
              Speak with a Pharmacist <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
