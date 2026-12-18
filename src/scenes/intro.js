/**
 * Orden de arranque para que la entrada vaya fluida: primero se preparan las
 * animaciones de scroll, luego corre la intro, y solo al terminar se carga lo
 * pesado (caja 3D y secciones de abajo).
 */
const deferred = () => {
  let resolve;
  const promise = new Promise((r) => (resolve = r));
  return { promise, resolve };
};

const motion = deferred();
const intro = deferred();
const curtain = deferred();

export const motionReady = motion.promise;
export const markMotionReady = () => motion.resolve();
export const introDone = intro.promise;
/** Se abre el telón de la intro: el hero empieza su entrada. */
export const curtainOpen = curtain.promise;
export const markCurtainOpen = () => curtain.resolve();
export const markIntroDone = () => intro.resolve();

/** Ejecuta fn cuando el navegador esté libre (después de la intro). */
export const whenIdle = (fn, timeout = 1500) =>
  window.requestIdleCallback ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, 200);
