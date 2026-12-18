/**
 * Estado compartido de la caja: GSAP lo anima desde las escenas y el canvas
 * 3D lo lee en cada cuadro. Cada escena usa su propia propiedad (spin, turn,
 * open) para que las líneas de tiempo con scrub no se pisen.
 */
export const boxState = {
  rotX: 0.32,
  rotY: -0.62,
  rotZ: 0,
  spin: 0, // escena 1 (hero)
  turn: 0, // escena 2 (historia)
  open: 0, // escena 5 (llegada)
  turn3: 0, // escena 3 (Düsseldorf)
  travel: 0, // escena 4 (travesía)
  drop: 0, // escena 5: px de caída antes de aterrizar
  open3: 0, // escena 3: reempaque
  open0: 0, // escena 1: se abre al entrar en la caja
  lift: 0, // desplazamiento vertical extra en px (escena 3: «pesamos»)
  tiltX: 0,
  tiltY: 0,
};
