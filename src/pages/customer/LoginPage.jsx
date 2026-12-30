import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { MEDIA } from '../../data/products';
import { validateLogin } from '../../utils/validation';

export function LoginPage() {
  const { login } = useStore();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateLogin(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    login(form.email);
    pushToast('Signed in to your Veltora patient portal.', 'success');
    navigate('/profile');
  };

  return (
    <AnimatedPage>
      <section className="auth-section">
        <div className="container">
          <div className="auth-grid">
            <div className="auth-visual">
              <img src={MEDIA.heroApothecary} alt="Veltora amber apothecary vessel" />
              <div>
                <span className="eyebrow eyebrow--dark">Patient Portal</span>
                <h2>Manage refills, allergies, and verified prescriptions.</h2>
              </div>
              <div className="flex-center" style={{ gap: '0.5rem', fontSize: '0.84rem', color: 'var(--ink-on-dark-muted)' }}>
                <ShieldCheck size={16} /> End-to-end encrypted pharmacy record
              </div>
            </div>

            <div className="auth-form-wrap">
              <span className="eyebrow">Welcome Back</span>
              <h1 className="mt-3">Sign in</h1>
              <p className="text-muted mt-2" style={{ fontSize: '0.92rem' }}>
                Access your active prescriptions, saved items, and order history.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div className="field">
                  <label className="field-label" htmlFor="login-email">Email Address</label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    className={`input ${errors.email ? 'input--error' : ''}`}
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="maya.lin@example.com"
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="login-password">
                    <span>Password</span>
                    <Link to="/contact" className="text-muted" style={{ fontSize: '0.78rem', fontWeight: 400 }}>
                      Need help signing in?
                    </Link>
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    autoComplete="current-password"
                    className={`input ${errors.password ? 'input--error' : ''}`}
                    value={form.password}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, password: e.target.value }));
                      setErrors((prev) => ({ ...prev, password: '' }));
                    }}
                    placeholder="••••••••"
                  />
                  {errors.password && <span className="field-error">{errors.password}</span>}
                </div>

                <button type="submit" className="btn btn-primary btn-lg btn-block mt-2">
                  Sign In <ArrowRight size={17} />
                </button>
              </form>

              <p className="text-muted mt-6" style={{ fontSize: '0.88rem', textAlign: 'center' }}>
                New to Veltora?{' '}
                <Link to="/register" style={{ color: 'var(--brand)', fontWeight: 600 }}>
                  Create a patient account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
