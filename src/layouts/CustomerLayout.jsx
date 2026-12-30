import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { CartDrawer } from '../components/layout/CartDrawer';
import { SearchOverlay } from '../components/layout/SearchOverlay';
import { RxUploadModal } from '../components/product/RxUploadModal';
import { MEDIA } from '../data/products';

export function CustomerLayout() {
  const { pathname } = useLocation();
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(h > 0 ? Math.min(1, window.scrollY / h) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="app-frame">
      <div className="ambient-bg" aria-hidden="true">
        <img src={MEDIA.retailPharmacy} alt="" className="ambient-photo" />
        <div className="ambient-veil" />
      </div>
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${scrollPct})` }}
        aria-hidden="true"
      />
      <Navbar />
      <main id="main-content" className="app-main">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <RxUploadModal />
    </div>
  );
}
