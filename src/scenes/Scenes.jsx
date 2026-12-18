import { aboutTimeline, connectionStory, howItWorks } from '../data/content';
import { rateZones } from '../data/shippingRates';
import { siteConfig, whatsappLink } from '../config/siteConfig';
import BoxSlot from './BoxSlot';

const zone = rateZones.main;

/** CENA 1 — Hero: la caja aparece sobre la ruta. */
export function SceneHero() {
  return (
    <section className="scene scene--hero" id="inicio" aria-labelledby="hero-title">
      <div className="hero__glow" aria-hidden="true" />
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="eyebrow" data-reveal>
            {siteConfig.legalName} · desde {siteConfig.foundedYear}
          </p>
          <h1 id="hero-title" className="display" data-split="hero">
            De Alemania <br />a Venezuela.
          </h1>
          <p className="lead" data-reveal>
            Tu carga, en buenas manos. Envíos aéreos y marítimos puerta a puerta.
          </p>
          <div className="hero__ctas" data-reveal>
            <a className="cta cta--main" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              Cotizar por WhatsApp
            </a>
            <a className="cta cta--ghost" href="#calculadora">
              Calcular mi envío
            </a>
          </div>
        </div>
        <BoxSlot className="hero__box" note="Protagonista · flota y gira con el scroll" />
      </div>
      <p className="hero__hint" aria-hidden="true">
        Desliza
      </p>
    </section>
  );
}

/** CENA 2 — Por qué existimos: tres frases, la caja gira con cada una. */
export function SceneStory() {
  const beats = aboutTimeline.slice(0, 3);
  return (
    <section className="scene scene--story" id="nosotros" aria-labelledby="story-title" data-pin="story">
      <div className="wrap story__grid">
        <div className="story__copy">
          <p className="eyebrow">Nuestra historia</p>
          <h2 id="story-title" className="visually-hidden">
            Nuestra historia
          </h2>
          <ol className="story__beats">
            {beats.map((b, i) => (
              <li className="story__beat" key={b.title}>
                <span className="story__n">0{i + 1} / 0{beats.length}</span>
                <h3 className="title">{b.title}.</h3>
                <p className="lead">{b.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <BoxSlot className="story__box" note="Gira 90° con cada frase" />
      </div>
    </section>
  );
}

/** CENA 3 — Düsseldorf: la caja se pesa, se mide y se sella. */
export function SceneDusseldorf() {
  const steps = ['Pesamos', 'Medimos', 'Reempacamos', 'Consolidamos'];
  return (
    <section className="scene scene--dus" id="proceso" aria-labelledby="dus-title" data-pin="dus">
      <div className="wrap">
        <p className="eyebrow" data-reveal>
          Düsseldorf · {howItWorks[0].title} y {howItWorks[1].title.toLowerCase()}
        </p>
        <h2 id="dus-title" className="title title--xl" data-split>
          Tu carga empieza su viaje en Düsseldorf.
        </h2>
        <p className="lead" data-reveal>
          {connectionStory[0].text} {connectionStory[1].text}
        </p>
        <ol className="dus__steps">
          {steps.map((s, i) => (
            <li className="dus__step" key={s}>
              <span className="dus__n">0{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** CENA 4 — Travesía: panel horizontal aéreo / marítimo. */
export function SceneTravesia() {
  const panels = [
    { id: 'air', label: 'Aéreo', weeks: zone.transitWeeks.air, transit: zone.transit.air, slot: 'avion-carga.webp' },
    { id: 'sea', label: 'Marítimo', weeks: zone.transitWeeks.sea, transit: zone.transit.sea, slot: 'barco-carga.webp' },
  ];
  return (
    <section className="scene scene--trav" id="envios" aria-labelledby="trav-title" data-pin="trav">
      <div className="trav__track">
        <div className="trav__panel trav__panel--intro">
          <div className="wrap">
            <p className="eyebrow">{connectionStory[2].label}</p>
            <h2 id="trav-title" className="display display--md" data-split>
              Por avión o por barco.
            </h2>
            <p className="lead">Cruzando el Atlántico, de Düsseldorf a tu ciudad.</p>
          </div>
        </div>
        {panels.map((p) => (
          <div className={`trav__panel trav__panel--${p.id}`} key={p.id}>
            <div className="wrap trav__inner">
              <div>
                <p className="eyebrow">{p.label}</p>
                <p className="trav__weeks">
                  ≈ {String(p.weeks).replace('.', ',')} <span>semanas</span>
                </p>
                <p className="lead">{p.transit} a las ciudades principales.</p>
              </div>
              <div className="asset-slot" aria-hidden="true">
                <span className="box-slot__file">{p.slot}</span>
                <span className="box-slot__note">Imagen pendiente · la caja embarca aquí</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** CENA 5 — Venezuela: llegada y entrega. */
export function SceneVenezuela() {
  return (
    <section className="scene scene--ven" id="llegada" aria-labelledby="ven-title">
      <div className="ven__reveal" aria-hidden="true">
        <span className="box-slot__file">venezuela-llegada.webp</span>
        <span className="box-slot__note">Imagen pendiente · se abre en círculo con el scroll</span>
      </div>
      <div className="wrap ven__copy">
        <p className="eyebrow" data-reveal>
          {connectionStory[3].label} · {howItWorks[3].title}
        </p>
        <h2 id="ven-title" className="display display--md" data-split>
          {connectionStory[4].text}
        </h2>
        <p className="lead" data-reveal>
          {connectionStory[3].text}
        </p>
      </div>
    </section>
  );
}
