import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2 } from 'lucide-react';
import productsData from './data/products.json';
import Navbar from './components/Navbar.jsx';
import HeroExplosion from './components/HeroExplosion.jsx';
import ServicesBento from './components/ServicesBento.jsx';
import PartsCatalog from './components/PartsCatalog.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import RepairForm from './components/RepairForm.jsx';
import Footer from './components/Footer.jsx';
import { LIMITS, loadSafeCart, saveSafeCart } from './utils/security.js';

gsap.registerPlugin(ScrollTrigger);

const PRODUCT_BY_ID = new Map(productsData.map((p) => [p.id, p]));
const VALID_PRODUCT_IDS = new Set(PRODUCT_BY_ID.keys());

export default function App() {
  const lenisRef = useRef(null);
  const appRef = useRef(null);
  const toastTimerRef = useRef(null);

  const [cart, setCart] = useState(() => loadSafeCart(VALID_PRODUCT_IDS));
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [presetRequest, setPresetRequest] = useState(null);
  const [toast, setToast] = useState('');

  // Persist sanitized cart
  useEffect(() => {
    saveSafeCart(cart);
  }, [cart]);

  // Show sleek temporary toast
  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Initialize Lenis smooth scroll synced cleanly with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTicker = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTicker);
    gsap.ticker.lagSmoothing(0);

    const onCustomScrollTo = (e) => {
      const target = e.detail?.target;
      const force = Boolean(e.detail?.force);
      if (typeof target === 'number' || typeof target === 'string') {
        lenis.scrollTo(target, { duration: force ? 0.85 : 1.0, force });
      }
    };
    window.addEventListener('fixnovin:scrollto', onCustomScrollTo);

    return () => {
      window.removeEventListener('fixnovin:scrollto', onCustomScrollTo);
      gsap.ticker.remove(onTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Subtle Apple-style scroll reveal choreography
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray('.reveal-up');
      targets.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, appRef);

    return () => ctx.revert();
  }, []);

  // Pause Lenis background scroll while Cart Drawer is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (cartOpen) lenis.stop();
    else lenis.start();
  }, [cartOpen]);

  const scrollToSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: sectionId === 'hero' ? 0 : -64, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleQuickRepair = useCallback(
    (device, faultTag) => {
      setPresetRequest({ device, faultTag, ts: Date.now() });
      scrollToSection('repair-form');
    },
    [scrollToSection]
  );

  const handleFilterCatalog = useCallback(
    (categoryId) => {
      setActiveCategory(categoryId);
      scrollToSection('catalog');
    },
    [scrollToSection]
  );

  const handleAddToCart = useCallback(
    (product) => {
      if (!product || !VALID_PRODUCT_IDS.has(product.id)) return;
      setCart((prev) => {
        const nextQty = Math.min(LIMITS.maxCartQty, (prev[product.id] || 0) + 1);
        return { ...prev, [product.id]: nextQty };
      });
      showToast(`«${product.name}» به سبد سفارش اضافه شد.`);
    },
    [showToast]
  );

  const handleUpdateQty = useCallback((productId, qty) => {
    if (!VALID_PRODUCT_IDS.has(productId)) return;
    setCart((prev) => {
      if (qty <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: Math.min(LIMITS.maxCartQty, Math.floor(qty)) };
    });
  }, []);

  const handleRemoveItem = useCallback((productId) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  }, []);

  const handleClearCart = useCallback(() => {
    setCart({});
    showToast('سبد سفارش پاک شد.');
  }, [showToast]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([id]) => PRODUCT_BY_ID.has(id))
      .map(([id, qty]) => ({ product: PRODUCT_BY_ID.get(id), qty }));
  }, [cart]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.qty, 0),
    [cartItems]
  );

  return (
    <div ref={appRef} className="relative min-h-screen bg-[#040507] text-[#f5f7fa]">
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        scrollToSection={scrollToSection}
      />

      <main>
        <HeroExplosion
          onSelectLayerRepair={handleQuickRepair}
          scrollToSection={scrollToSection}
        />

        <ServicesBento
          onQuickRepair={handleQuickRepair}
          onFilterCatalog={handleFilterCatalog}
        />

        <PartsCatalog
          activeCategory={activeCategory}
          onChangeCategory={setActiveCategory}
          cart={cart}
          onAddToCart={handleAddToCart}
          onOpenCart={() => setCartOpen(true)}
        />

        <RepairForm presetRequest={presetRequest} />
      </main>

      <Footer scrollToSection={scrollToSection} />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Dynamic Island-style Top Toast Feedback (never blocks bottom CTAs or stepper) */}
      {toast && !cartOpen && (
        <div
          role="status"
          aria-live="polite"
          className="glass-panel fixed left-1/2 top-20 z-[60] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border-emerald-400/25 px-5 py-2.5 text-xs font-semibold text-emerald-100 shadow-2xl"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
