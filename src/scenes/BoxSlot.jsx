/**
 * Lugar reservado para el protagonista: la caja 3D (caja-carton.glb).
 * Mientras el modelo real no llegue se muestra este marcador identificado,
 * nunca un dibujo que la imite.
 */
export default function BoxSlot({ note = 'Modelo 3D pendiente', className = '' }) {
  return (
    <div className={`box-slot ${className}`} aria-hidden="true">
      <div className="box-slot__frame">
        <span className="box-slot__file">caja-carton.glb</span>
        <span className="box-slot__note">{note}</span>
      </div>
    </div>
  );
}
