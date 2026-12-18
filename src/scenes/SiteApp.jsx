import { lazy, Suspense, useEffect, useRef } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import Header from '../components/Header/Header';
import WhatsAppButton from '../components/WhatsAppButton/WhatsAppButton';
import MobileActionBar from '../components/MobileActionBar/MobileActionBar';
import { initAnchorNavigation, initSmoothScroll } from '../lib/scroll';
import Preloader, { preloaderSeen } from './Preloader';
import Box3D from './box/Box3D';
import { SceneHero, SceneStory, SceneDusseldorf, SceneTravesia, SceneVenezuela, SceneFinal } from './Scenes';
import { initSceneMotion, watchLayout } from './motion';
import '@fontsource-variable/bricolage-grotesque/wght.css';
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

export default function SiteApp() {
  const rootRef = useRef(null);
  const lazyRef = useRef(null);

  useEffect(() => {
    const offAnchors = initAnchorNavigation();
    initSmoothScroll();
    const heroDelay = preloaderSeen() ? 0.15 : 1.95;
    let undo = () => {};
    let alive = true;
    document.fonts.ready.then(() => {
      if (alive) undo = initSceneMotion(rootRef.current, { heroDelay });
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
        <main id="main" className="v2" ref={rootRef}>
          <SceneHero />
          <SceneStory />
          <SceneDusseldorf />
          <SceneTravesia />
          <SceneVenezuela />
          <div className="lazy-zone" ref={lazyRef}>
            <Suspense fallback={<div className="lazy-fallback" />}>
              <div id="servicios">
                <Services />
              </div>
              <ShippingComparison />
              <div id="tarifas">
                <Rates />
              </div>
              <div id="calculadora">
                <ShippingCalculator />
              </div>
              <Stats />
              <WhyTucargo />
              <div id="faq">
                <FAQ />
              </div>
              <div id="contacto">
                <Contact />
              </div>
            </Suspense>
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
