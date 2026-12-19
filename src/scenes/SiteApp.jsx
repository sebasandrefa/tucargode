import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import Header from '../components/Header/Header';
import WhatsAppButton from '../components/WhatsAppButton/WhatsAppButton';
import MobileActionBar from '../components/MobileActionBar/MobileActionBar';
import { initAnchorNavigation, initSmoothScroll } from '../lib/scroll';
import Preloader, { preloaderSeen } from './Preloader';
import Box3D from './box/Box3D';
import { SceneHero, SceneStory, SceneDusseldorf, SceneTravesia, SceneVenezuela, SceneFinal } from './Scenes';
import { initSceneMotion, watchLayout } from './motion';
import { introDone, markMotionReady, whenIdle } from './intro';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './scenes.css';

// Escenas 6–8: secciones con lógica ya validada (calculadora, tarifas, FAQ, formulario)
const Services = lazy(() => import('../components/Services/Services'));
const ShippingComparison = lazy(() => import('../components/ShippingComparison/ShippingComparison'));
const Rates = lazy(() => import('../components/Rates/Rates'));
const ShippingCalculator = lazy(() => import('../components/ShippingCalculator/ShippingCalculator'));
const Stats = lazy(() => import('../components/Stats/Stats'));
const WhyTucargo = lazy(() => import('../components/WhyTucargo/WhyTucargo'));
const FAQ = lazy(() => import('../components/FAQ/FAQ'));
const Contact = lazy(() => import('../components/Contact/Contact'));
const Footer = lazy(() => import('../components/Footer/Footer'));

const BELOW = [
  { key: 'servicios', id: 'servicios', C: Services },
  { key: 'comparar', C: ShippingComparison },
  { key: 'tarifas', id: 'tarifas', C: Rates },
  { key: 'calculadora', id: 'calculadora', C: ShippingCalculator },
  { key: 'stats', C: Stats },
  { key: 'why', C: WhyTucargo },
  { key: 'faq', id: 'faq', C: FAQ },
  { key: 'contacto', id: 'contacto', C: Contact },
];

export default function SiteApp() {
  const rootRef = useRef(null);
  const lazyRef = useRef(null);
  // Las secciones de abajo se montan después de la intro para no competir con ella
  const [below, setBelow] = useState(0);
  useEffect(() => {
    let alive = true;
    // Una sección por momento libre: nunca un bloque grande de trabajo
    const next = () =>
      whenIdle(() => {
        if (!alive) return;
        setBelow((n) => {
          if (n + 1 < BELOW.length) next();
          return n + 1;
        });
      }, 600);
    introDone.then(next);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const offAnchors = initAnchorNavigation();
    initSmoothScroll();
    const heroDelay = preloaderSeen() ? 0.15 : 0.05;
    let undo = () => {};
    let alive = true;
    // Esperar las fuentes, pero nunca más de 1,2 s (en algunos Safari fonts.ready no llega a resolverse)
    const fontsReady = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1200))]);
    fontsReady.then(() => {
      if (alive) undo = initSceneMotion(rootRef.current, { heroDelay });
      markMotionReady();
    });
    const offLayout = watchLayout(lazyRef.current);
    return () => {
      alive = false;
      undo();
      offLayout();
      offAnchors();
    };
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a href="#main" className="skip-link">
          Saltar al contenido
        </a>
        <Preloader />
        <Header />
        <Box3D />
        <div className="hero__iris" aria-hidden="true" />
        <main id="main" className="v2" ref={rootRef}>
          <SceneHero />
          <SceneStory />
          <SceneDusseldorf />
          <SceneTravesia />
          <SceneVenezuela />
          <div className="lazy-zone" ref={lazyRef}>
            {BELOW.slice(0, below).map(({ key, id, C }) => (
              <Suspense key={key} fallback={<div className="lazy-fallback" />}>
                {id ? (
                  <div id={id}>
                    <C />
                  </div>
                ) : (
                  <C />
                )}
              </Suspense>
            ))}
            {below < BELOW.length && <div className="lazy-fallback" />}
          </div>
          <SceneFinal />
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </main>
        <WhatsAppButton />
        <MobileActionBar />
      </MotionConfig>
    </LazyMotion>
  );
}
