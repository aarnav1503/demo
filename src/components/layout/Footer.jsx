import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { isEmail } from '../../utils/validation';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const [email, setEmail] = useState('');
  const { pushToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!isEmail(email)) {
      pushToast('Please enter a valid email address.', 'error');
      return;
    }
    pushToast('Subscribed to Veltora clinical bulletins.', 'success');
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand-mark" style={{ color: 'var(--ink-on-dark)' }}>
              <span
                className="brand-mark__symbol"
                style={{ backgroundColor: 'rgba(244,242,236,0.12)', color: 'var(--ink-on-dark)' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 4V20M4 12H20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </span>
              <span className="brand-mark__text">
                <span className="brand-mark__name" style={{ color: 'var(--ink-on-dark)' }}>Veltora</span>
                <span className="brand-mark__sub" style={{ color: 'var(--ink-on-dark-muted)' }}>
                  Clinical Apothecary
                </span>
              </span>
            </Link>
            <p>
              A licensed digital pharmacy pairing verified prescription fulfillment with thoughtfully formulated everyday healthcare essentials.
            </p>
            <form className="footer-newsletter" onSubmit={handleSubscribe}>
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input
                id="footer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Clinical notes & refill reminders"
              />
              <button type="submit" className="btn btn-light btn-sm" aria-label="Subscribe">
                Join <ArrowRight size={14} />
              </button>
            </form>
          </div>

          <div className="footer-col">
            <h4>Dispensary</h4>
            <ul>
              <li><Link to="/medicines">All Medicines</Link></li>
              <li><Link to="/medicines?rx=true">Prescription (Rx)</Link></li>
              <li><Link to="/medicines?rx=false">Over-the-Counter</Link></li>
              <li><Link to="/healthcare">Healthcare Products</Link></li>
              <li><Link to="/healthcare?category=cat-supplements">Clinical Supplements</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Patient Care</h4>
            <ul>
              <li><Link to="/profile">My Profile & Rx</Link></li>
              <li><Link to="/orders">Order Tracking</Link></li>
              <li><Link to="/cart">Shopping Bag</Link></li>
              <li><Link to="/about">Our Pharmacists</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Operations</h4>
            <ul>
              <li><Link to="/admin">Admin Dashboard</Link></li>
              <li><Link to="/admin/prescriptions">Rx Verification Queue</Link></li>
              <li><Link to="/admin/inventory">Batch & Expiry Ledger</Link></li>
              <li><Link to="/login">Patient Sign In</Link></li>
              <li><Link to="/register">Create Account</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {CURRENT_YEAR} Veltora Pharmacy LLC. License #OR-PH-20491. All rights reserved.</span>
          <div className="footer-certs">
            <span>NABP Verified</span>
            <span>·</span>
            <span>HIPAA Compliant</span>
            <span>·</span>
            <span>Cold-Chain Certified</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
