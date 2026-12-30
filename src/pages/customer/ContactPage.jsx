import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { useToast } from '../../context/ToastContext';
import { validateContact } from '../../utils/validation';

export function ContactPage() {
  const { pushToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', topic: 'pharmacist', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateContact(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSent(true);
    pushToast('Message received by our clinical desk.', 'success');
  };

  return (
    <AnimatedPage>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Clinical Support</span>
          <h1>Contact Us</h1>
          <p>Speak directly with our licensed pharmacy desk about prescriptions, drug interactions, cold-chain deliveries, or account transfers.</p>
        </div>
      </section>

      <section className="content-section">
        <div className="container contact-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="panel">
              <div className="flex-center" style={{ gap: '0.6rem', color: 'var(--brand)', fontWeight: 600 }}>
                <Phone size={18} /> Pharmacist Hotline
              </div>
              <p className="font-mono mt-2" style={{ fontSize: '1.05rem' }}>+1 (800) 555-0194</p>
              <p className="text-muted mt-2" style={{ fontSize: '0.84rem' }}>Direct line to a licensed PharmD for dosage &amp; interaction checks.</p>
            </div>

            <div className="panel">
              <div className="flex-center" style={{ gap: '0.6rem', color: 'var(--brand)', fontWeight: 600 }}>
                <Mail size={18} /> Care Desk Email
              </div>
              <p className="font-mono mt-2" style={{ fontSize: '0.96rem' }}>care@veltorapharmacy.com</p>
              <p className="text-muted mt-2" style={{ fontSize: '0.84rem' }}>Average response under 2 hours during dispensary hours.</p>
            </div>

            <div className="panel">
              <div className="flex-center" style={{ gap: '0.6rem', color: 'var(--brand)', fontWeight: 600 }}>
                <MapPin size={18} /> Flagship Dispensary
              </div>
              <p className="mt-2" style={{ fontSize: '0.94rem' }}>420 NW Flanders St, Portland, OR 97209</p>
              <div className="flex-center text-muted mt-3" style={{ gap: '0.45rem', fontSize: '0.82rem' }}>
                <Clock size={14} /> Mon–Sat: 8:00 AM – 8:00 PM · Sun: 10:00 AM – 5:00 PM
              </div>
            </div>
          </div>

          <div className="panel" style={{ padding: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
            {sent ? (
              <div style={{ textAlign: 'center', paddingBlock: '3rem' }}>
                <CheckCircle2 size={38} className="text-success" style={{ marginInline: 'auto' }} />
                <h2 className="section-heading mt-4">Message delivered</h2>
                <p className="text-muted mt-3">
                  Our clinical care team will reply to <strong>{form.email}</strong> shortly. For urgent medical emergencies, always call emergency services.
                </p>
                <button
                  type="button"
                  className="btn btn-outline mt-6"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', email: '', topic: 'pharmacist', message: '' });
                  }}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 400 }}>
                  Send an inquiry
                </h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="ct-name">Your Name</label>
                    <input
                      id="ct-name"
                      className={`input ${errors.name ? 'input--error' : ''}`}
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        setErrors({ ...errors, name: '' });
                      }}
                      placeholder="Full name"
                    />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="ct-email">Email</label>
                    <input
                      id="ct-email"
                      type="email"
                      className={`input ${errors.email ? 'input--error' : ''}`}
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        setErrors({ ...errors, email: '' });
                      }}
                      placeholder="you@example.com"
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="ct-topic">Topic</label>
                  <select
                    id="ct-topic"
                    className="select"
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  >
                    <option value="pharmacist">Ask a Pharmacist (Dosage / Interactions)</option>
                    <option value="rx">Prescription Upload or Transfer</option>
                    <option value="order">Order Tracking &amp; Cold-Chain Delivery</option>
                    <option value="clinic">Prescriber / Clinic Partnership</option>
                  </select>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="ct-msg">How can we help?</label>
                  <textarea
                    id="ct-msg"
                    className={`textarea ${errors.message ? 'textarea--error' : ''}`}
                    value={form.message}
                    onChange={(e) => {
                      setForm({ ...form, message: e.target.value });
                      setErrors({ ...errors, message: '' });
                    }}
                    placeholder="Share your question or order ID..."
                  />
                  {errors.message && <span className="field-error">{errors.message}</span>}
                </div>

                <button type="submit" className="btn btn-primary btn-lg mt-2">
                  <Send size={16} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
