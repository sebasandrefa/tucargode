/**
 * Marcador de la caja protagonista. El canvas 3D (Box3D) vuela hasta aquí;
 * mientras carga, o sin WebGL / con «reducir movimiento», se ve la foto fija
 * de la misma caja 3D.
 */
export default function BoxSlot({ className = '', eager = false }) {
  return (
    <div className={`box-slot ${className}`} data-box-anchor aria-hidden="true">
      <img
        className="box-slot__img"
        src={`${import.meta.env.BASE_URL}box/caja-poster.webp`}
        alt=""
        width="600"
        height="600"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
      />
    </div>
  );
}
