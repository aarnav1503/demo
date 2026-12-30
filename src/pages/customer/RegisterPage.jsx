import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { MEDIA } from '../../data/products';
import { validateRegister } from '../../utils/validation';

export function RegisterPage() {
  const { register } = useStore();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    allergies: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [errors, setErrors] = useState({});

  const update = (k, v) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateRegister(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    register(form);
    pushToast('Patient account created. Welcome to Veltora.', 'success');
    navigate('/profile');
  };

  return (
    <AnimatedPage>
      <section className="auth-section">
        <div className="container">
          <div className="auth-grid">
            <div className="auth-visual">
              <img src={MEDIA.aboutPharmacist} alt="Modern Veltora dispensary" />
              <div>
                <span className="eyebrow eyebrow--dark">Patient Membership</span>
                <h2>Thoughtful clinical care tailored to your household.</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.86rem', color: 'var(--ink-on-dark-muted)' }}>
                <span className="flex-center" style={{ gap: '0.5rem' }}><CheckCircle2 size={15} /> Fast digital prescription review</span>
                <span className="flex-center" style={{ gap: '0.5rem' }}><CheckCircle2 size={15} /> Recorded drug allergy safety checks</span>
                <span className="flex-center" style={{ gap: '0.5rem' }}><CheckCircle2 size={15} /> Automated refill tracking &amp; batch history</span>
              </div>
            </div>

            <div className="auth-form-wrap">
              <span className="eyebrow">Create Account</span>
              <h1 className="mt-3">Register</h1>
              <p className="text-muted mt-2" style={{ fontSize: '0.92rem' }}>
                Set up your patient profile for seamless Rx verification and delivery.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                <div className="field">
                  <label className="field-label" htmlFor="reg-name">Full Name</label>
                  <input
                    id="reg-name"
                    className={`input ${errors.name ? 'input--error' : ''}`}
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    placeholder="Jordan Alvarez"
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="reg-email">Email</label>
                    <input
                      id="reg-email"
                      type="email"
                      className={`input ${errors.email ? 'input--error' : ''}`}
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      placeholder="jordan@example.com"
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="reg-phone">Phone</label>
                    <input
                      id="reg-phone"
                      type="tel"
                      className={`input ${errors.phone ? 'input--error' : ''}`}
                      value={form.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      placeholder="+1 (503) 555-0199"
                    />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="reg-allergies">Known Medication Allergies (Optional)</label>
                  <input
                    id="reg-allergies"
                    className="input"
                    value={form.allergies}
                    onChange={(e) => update('allergies', e.target.value)}
                    placeholder="e.g., Penicillin, Sulfa drugs, or None"
                  />
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="reg-pass">Password</label>
                    <input
                      id="reg-pass"
                      type="password"
                      className={`input ${errors.password ? 'input--error' : ''}`}
                      value={form.password}
                      onChange={(e) => update('password', e.target.value)}
                      placeholder="8+ characters"
                    />
                    {errors.password && <span className="field-error">{errors.password}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="reg-confirm">Confirm Password</label>
                    <input
                      id="reg-confirm"
                      type="password"
                      className={`input ${errors.confirmPassword ? 'input--error' : ''}`}
                      value={form.confirmPassword}
                      onChange={(e) => update('confirmPassword', e.target.value)}
                      placeholder="Repeat password"
                    />
                    {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
                  </div>
                </div>

                <label className="flex-center" style={{ alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.82rem', color: 'var(--ink-secondary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.acceptTerms}
                    onChange={(e) => update('acceptTerms', e.target.checked)}
                    style={{ marginTop: 3 }}
                  />
                  <span>I acknowledge Veltora’s pharmacy privacy notice and consent to pharmacist verification of uploaded prescriptions.</span>
                </label>
                {errors.acceptTerms && <span className="field-error">{errors.acceptTerms}</span>}

                <button type="submit" className="btn btn-primary btn-lg btn-block mt-2">
                  Create Patient Account <ArrowRight size={17} />
                </button>
              </form>

              <p className="text-muted mt-6" style={{ fontSize: '0.88rem', textAlign: 'center' }}>
                Already registered?{' '}
                <Link to="/login" style={{ color: 'var(--brand)', fontWeight: 600 }}>
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
