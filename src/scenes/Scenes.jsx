import { aboutTimeline, connectionStory, howItWorks } from '../data/content';
import { rateZones, shippingModes } from '../data/shippingRates';
import { siteConfig, whatsappLink } from '../config/siteConfig';
import BoxSlot from './BoxSlot';
import Flag from '../components/ui/Flag';
import { distanceKm } from '../components/Globe/globeMath';
import { formatInt } from '../utils/format';
import { origin, destinations } from '../data/destinations';

const caracas = destinations.find((d) => d.id === 'caracas');
/** Distancia en línea recta Düsseldorf → Caracas (la misma que muestra el sitio actual). */
const ROUTE_KM = Math.round(distanceKm(origin.coords, caracas.coords));

const zone = rateZones.main;
const coord = ([lng, lat]) => `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? 'E' : 'W'}`;

/** CENA 1 — Hero: la caja aparece sobre la ruta. */
export function SceneHero() {
  return (
    <section className="scene scene--hero" id="inicio" aria-labelledby="hero-title">
      <div className="aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <svg className="hero__route" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <g className="hero__mer">
          <ellipse cx="720" cy="980" rx="980" ry="620" />
          <ellipse cx="720" cy="980" rx="700" ry="470" />
          <ellipse cx="720" cy="980" rx="420" ry="320" />
          <path d="M 720 360 L 720 800 M 240 420 L 240 800 M 1200 420 L 1200 800" />
        </g>
        <path className="hero__arc" pathLength="1" d="M 90 700 C 420 330, 1010 250, 1350 560" />
        <g className="hero__node hero__node--a"><circle cx="90" cy="700" r="5" /><circle className="hero__ping" cx="90" cy="700" r="5" /></g>
        <g className="hero__node hero__node--b"><circle cx="1350" cy="560" r="5" /><circle className="hero__ping" cx="1350" cy="560" r="5" /></g>
      </svg>
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="eyebrow" data-reveal>
            {siteConfig.legalName} · desde {siteConfig.foundedYear}
          </p>
          <h1 id="hero-title" className="display">
            <span className="hl hl--1">
              <span className="hl__in">De Alemania</span>
            </span>{' '}
            <span className="hl hl--2">
              <span className="hl__in">
                a <em>Venezuela.</em>
              </span>
            </span>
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
        <BoxSlot className="hero__box" eager />
      </div>
      <div className="wrap hero__meta" aria-hidden="true">
        <span>
          <b>{origin.label}</b> {coord(origin.coords)}
        </span>
        <span className="hero__meta-km">≈ {formatInt(ROUTE_KM)} km</span>
        <span>
          <b>{caracas.label}</b> {coord(caracas.coords)}
        </span>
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
          <div className="story__progress" aria-hidden="true">
            {beats.map((b) => (
              <span key={b.title}>
                <i />
              </span>
            ))}
          </div>
          <ol className="story__beats">
            {beats.map((b, i) => (
              <li className="story__beat" key={b.title}>
                <span className="story__ghost" aria-hidden="true">
                  0{i + 1}
                </span>
                <span className="story__n">0{i + 1} / 0{beats.length}</span>
                <h3 className="title">{b.title}.</h3>
                <p className="lead">{b.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <BoxSlot className="story__box" />
      </div>
    </section>
  );
}

/** CENA 3 — Düsseldorf: la caja se pesa, se mide, se reempaca y queda lista. */
export function SceneDusseldorf() {
  const steps = [
    { t: 'Pesamos', d: 'Peso real de tu caja en nuestro almacén.' },
    { t: 'Medimos', d: 'Largo, ancho y alto para el peso volumétrico.' },
    { t: 'Reempacamos', d: 'Reforzamos el embalaje si hace falta.' },
    { t: 'Consolidamos', d: 'Unimos tus paquetes en un solo envío.' },
  ];
  const dhl = siteConfig.stats.find((x) => /DHL/.test(x.label));
  return (
    <section className="scene scene--dus" id="proceso" aria-labelledby="dus-title" data-pin="dus">
      <div className="wrap dus__grid">
        <div className="dus__copy">
          <p className="eyebrow" data-reveal>
            Düsseldorf · {howItWorks[0].title} y {howItWorks[1].title.toLowerCase()}
          </p>
          <h2 id="dus-title" className="title title--xl" data-split>
            Tu carga empieza su viaje en <em>Düsseldorf.</em>
          </h2>
          <p className="lead" data-reveal>
            {connectionStory[0].text}
          </p>
          <ol className="dus__steps">
            {steps.map((st, i) => (
              <li className="dus__step" key={st.t}>
                <span className="dus__n">0{i + 1}</span>
                <span className="dus__t">{st.t}</span>
                <span className="dus__d">{st.d}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="dus__stage">
          <BoxSlot className="dus__box" />
          <svg className="hud hud--dims" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="hud__line" pathLength="1" d="M14 92 H86 M14 89 V95 M86 89 V95" />
            <path className="hud__line" pathLength="1" d="M94 24 V80 M91 24 H97 M91 80 H97" />
          </svg>
          <span className="hud hud--tag hud--len" aria-hidden="true">largo</span>
          <span className="hud hud--tag hud--hei" aria-hidden="true">alto</span>
          <div className="hud hud--card hud--weight">
            <span className="hud__k">01 · Peso real</span>
            <span className="hud__v">kg en báscula</span>
          </div>
          <div className="hud hud--card hud--formula">
            <span className="hud__k">02 · Peso volumétrico aéreo</span>
            <span className="hud__v">
              largo × ancho × alto ÷ {shippingModes.air.volumetricDivisor.toLocaleString('es-ES')}
            </span>
          </div>
          <div className="hud hud--seal">
            <span className="hud__k">Listo para viajar</span>
            {dhl && (
              <span className="hud__v">
                {dhl.prefix}
                {dhl.value} {dhl.label.charAt(0).toLowerCase() + dhl.label.slice(1)}
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** CENA 4 — Travesía: la ruta se dibuja y la caja cruza por avión o por barco. */
export function SceneTravesia() {
  const { air, sea } = shippingModes;
  const panels = [
    {
      id: 'air',
      label: 'Aéreo',
      weeks: zone.transitWeeks.air,
      transit: zone.transit.air,
      facts: [`Mínimo ${air.minBillableKg} kg`, `Hasta ${air.maxKg} kg por caja`, 'Sin envíos express'],
      img: 'avion-carga',
    },
    {
      id: 'sea',
      label: 'Marítimo',
      weeks: zone.transitWeeks.sea,
      transit: zone.transit.sea,
      facts: [`Desde ${sea.minBillableKg} kg`, 'Sin límite de peso si cabe en un palet', 'Cotización personalizada'],
      img: 'barco-carga',
    },
  ];
  return (
    <section className="scene scene--trav" id="envios" aria-labelledby="trav-title" data-pin="trav">
      <div className="trav__track">
        <div className="trav__panel trav__panel--intro">
          <div className="wrap trav__intro">
            <p className="eyebrow">{connectionStory[2].label}</p>
            <h2 id="trav-title" className="display display--md" data-split>
              Por avión <em>o</em> por barco.
            </h2>
            <div className="route" role="img" aria-label={`De ${origin.label} a ${caracas.label}: unos ${formatInt(ROUTE_KM)} km en línea recta`}>
              <div className="route__line" aria-hidden="true">
                <span className="route__fill" />
                <span className="route__dot route__dot--a" />
                <span className="route__dot route__dot--b" />
                <span className="route__rail">
                  <span className="route__box" data-box-anchor />
                </span>
              </div>
              <div className="route__ends" aria-hidden="true">
                <span>
                  <Flag code="de" size={22} /> {origin.label}
                </span>
                <span>
                  {caracas.label} <Flag code="ve" size={22} />
                </span>
              </div>
              <p className="route__km" aria-hidden="true">
                ≈ <span className="route__num">{formatInt(ROUTE_KM)}</span> km <span>en línea recta, cruzando el Atlántico</span>
              </p>
            </div>
          </div>
        </div>
        {panels.map((p) => (
          <div className={`trav__panel trav__panel--mode trav__panel--${p.id}`} key={p.id}>
            <div className="trav__media" aria-hidden="true">
              <img
                src={`${import.meta.env.BASE_URL}travesia/${p.img}-1920.webp`}
                srcSet={`${import.meta.env.BASE_URL}travesia/${p.img}-960.webp 960w, ${import.meta.env.BASE_URL}travesia/${p.img}-1920.webp 1920w`}
                sizes="100vw"
                alt=""
                width="1920"
                height="1080"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="wrap trav__inner">
              <div className="trav__copy">
                <p className="eyebrow">{p.label}</p>
                <p className="trav__weeks">
                  ≈ {String(p.weeks).replace('.', ',')} <span>semanas</span>
                </p>
                <p className="lead">{p.transit} a las ciudades principales.</p>
                <ul className="trav__facts">
                  {p.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <span className="trav__box" data-box-anchor aria-hidden="true" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** CENA 5 — Venezuela: la caja aterriza, abre sus solapas y se convierte en la caja real de la foto. */
export function SceneVenezuela() {
  return (
    <section className="scene scene--ven" id="llegada" aria-labelledby="ven-title" data-pin="ven">
      <div className="ven__media" aria-hidden="true">
        <img
          src={`${import.meta.env.BASE_URL}travesia/venezuela-llegada-1920.webp`}
          srcSet={`${import.meta.env.BASE_URL}travesia/venezuela-llegada-960.webp 960w, ${import.meta.env.BASE_URL}travesia/venezuela-llegada-1920.webp 1920w`}
          sizes="100vw"
          alt=""
          width="1920"
          height="1080"
          loading="lazy"
          decoding="async"
        />
      </div>
      <span className="ven__box" data-box-anchor aria-hidden="true" />
      <div className="wrap ven__grid">
        <div className="ven__copy">
          <p className="eyebrow">
            {connectionStory[3].label} · {howItWorks[3].title}
          </p>
          <h2 id="ven-title" className="display display--md">
            {connectionStory[4].text}
          </h2>
          <p className="lead">
            {connectionStory[3].text} {howItWorks[3].text}
          </p>
        </div>
      </div>
    </section>
  );
}

/** CENA 8 — Cierre: la caja se vuelve a cerrar junto a la llamada a la acción. */
export function SceneFinal() {
  return (
    <section className="scene scene--final" aria-labelledby="final-title">
      <div className="wrap final__grid">
        <div>
          <p className="eyebrow" data-reveal>
            {siteConfig.legalName}
          </p>
          <h2 id="final-title" className="display display--md" data-split>
            ¿Enviamos tu <em>próxima caja</em>?
          </h2>
          <p className="lead" data-reveal>
            Escríbenos por WhatsApp y te ayudamos con tu envío de lunes a sábado.
          </p>
          <div className="hero__ctas" data-reveal>
            <a className="cta cta--main" href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              Escribir por WhatsApp
            </a>
            <a className="cta cta--ghost" href="#calculadora">
              Calcular mi envío
            </a>
          </div>
        </div>
        <BoxSlot className="final__box" />
      </div>
    </section>
  );
}
