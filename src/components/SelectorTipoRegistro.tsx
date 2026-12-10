import './SelectorTipoRegistro.css';

export type TipoRegistro = 'vendedor' | 'taller' | 'grua' | 'usuario';

interface SelectorTipoRegistroProps {
  onSeleccionar: (tipo: TipoRegistro) => void;
  onVolver: () => void;
  onIrALogin: () => void;
}

export function SelectorTipoRegistro({ onSeleccionar, onVolver, onIrALogin }: SelectorTipoRegistroProps) {
  return (
    <div className="selector-registro">
      <div className="selector-registro-card">
        <button type="button" className="selector-registro-volver" onClick={onVolver}>
          ← Volver
        </button>
        <p className="selector-registro-kicker">Registro</p>
        <h2 className="selector-registro-titulo">Crear cuenta</h2>
        <p className="selector-registro-subtitulo">
          Elige el tipo de cuenta. Quien busca un repuesto no necesita registrarse.
        </p>
        <div className="selector-registro-opciones">
          <button
            type="button"
            className="selector-registro-opcion"
            onClick={() => onSeleccionar('vendedor')}
          >
            <span className="selector-registro-nombre">Vendedor</span>
            <span className="selector-registro-desc">Venta de repuestos</span>
          </button>
          <button
            type="button"
            className="selector-registro-opcion"
            onClick={() => onSeleccionar('taller')}
          >
            <span className="selector-registro-nombre">Taller</span>
            <span className="selector-registro-desc">Servicios automotrices</span>
          </button>
          <button
            type="button"
            className="selector-registro-opcion"
            onClick={() => onSeleccionar('grua')}
          >
            <span className="selector-registro-nombre">Grúa</span>
            <span className="selector-registro-desc">Emergencias y auxilio vial</span>
          </button>
        </div>
        <p className="selector-registro-login">
          ¿Ya tienes cuenta?{' '}
          <button type="button" className="selector-registro-login-link" onClick={onIrALogin}>
            Iniciar sesión
          </button>
        </p>
      </div>
    </div>
  );
}
