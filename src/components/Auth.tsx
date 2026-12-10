import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { permitirAccionCliente } from '../utils/rateLimitCliente';
import { mensajeErrorCorreoAuth } from '../utils/authRedirect';
import './Auth.css';

interface AuthProps {
  onVolver?: () => void;
  onIrARegistro?: () => void;
  restablecerPassword?: boolean;
  /** Tras rechazar Google sin registro Geomotor (lo pone App al leer sessionStorage). */
  mensajeInicialError?: string | null;
}

type ModoAuth = 'login' | 'registro' | 'recuperar' | 'restablecer';

function traducirErrorAuth(error: string): string {
  return mensajeErrorCorreoAuth(error);
}

export function Auth({ onVolver, onIrARegistro, restablecerPassword = false, mensajeInicialError }: AuthProps) {
  const { signIn, signUp, signInWithGoogle, resetPassword, updatePassword, clearPasswordRecovery } = useAuth();
  const [modo, setModo] = useState<ModoAuth>(restablecerPassword ? 'restablecer' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [mensajeEsError, setMensajeEsError] = useState(false);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (restablecerPassword) setModo('restablecer');
  }, [restablecerPassword]);

  useEffect(() => {
    if (mensajeInicialError) {
      setMensaje(mensajeInicialError);
      setMensajeEsError(true);
    }
  }, [mensajeInicialError]);

  useEffect(() => {
    if (modo === 'registro') {
      setEmail('');
      setPassword('');
      setPasswordConfirm('');
    }
  }, [modo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje('');
    setMensajeEsError(false);

    const rl = permitirAccionCliente(`auth:${modo}`, {
      maxIntentos: modo === 'login' ? 8 : 5,
      ventanaMs: 10 * 60 * 1000,
      bloqueoMs: 2 * 60 * 1000,
    });
    if (!rl.ok) {
      setMensaje(rl.mensaje);
      setMensajeEsError(true);
      return;
    }

    setCargando(true);

    try {
      let error: string | null = null;

      if (modo === 'login') {
        ({ error } = await signIn(email, password));
      } else if (modo === 'registro') {
        ({ error } = await signUp(email, password));
      } else if (modo === 'recuperar') {
        ({ error } = await resetPassword(email));
      } else {
        if (password.length < 6) {
          setMensaje('La contraseña debe tener al menos 6 caracteres.');
          setMensajeEsError(true);
          return;
        }
        if (password !== passwordConfirm) {
          setMensaje('Las contraseñas no coinciden.');
          setMensajeEsError(true);
          return;
        }
        ({ error } = await updatePassword(password));
      }

      if (error) {
        setMensaje(traducirErrorAuth(error));
        setMensajeEsError(true);
        return;
      }

      if (modo === 'registro') {
        setMensaje(
          'Te enviamos un correo de confirmación. Revisa tu bandeja (y spam), abre el enlace y luego inicia sesión.'
        );
      } else if (modo === 'recuperar') {
        setMensaje('Te enviamos un enlace para restablecer tu contraseña. Revisa tu correo.');
      } else if (modo === 'restablecer') {
        setMensaje('Contraseña actualizada correctamente. Ya puedes continuar en Geomotor.');
        setPassword('');
        setPasswordConfirm('');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo conectar. Revisa la red e intenta de nuevo.';
      setMensaje(msg);
      setMensajeEsError(true);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-pagina">
      <main className="auth-main">
        <div className="auth-card">
          {onVolver && (
            <button
              type="button"
              className="auth-volver"
              onClick={() => {
                if (modo === 'restablecer') clearPasswordRecovery();
                onVolver();
              }}
            >
              ← Volver
            </button>
          )}
          <p className="auth-kicker">Acceso</p>
          <h2 className="auth-titulo">
            {modo === 'login'
              ? 'Iniciar sesión'
              : modo === 'registro'
                ? 'Crear cuenta'
                : modo === 'recuperar'
                  ? 'Recuperar contraseña'
                  : 'Nueva contraseña'}
          </h2>
          <p className="auth-lead">
            {modo === 'login'
              ? 'Solo para vendedores, talleres y grúas.'
              : modo === 'registro'
                ? 'Crea tu cuenta de negocio en Geomotor.'
                : modo === 'recuperar'
                  ? 'Te escribimos un enlace al correo con el que te registraste.'
                  : 'Elige una contraseña nueva para tu cuenta.'}
          </p>
          {modo === 'login' && (
            <>
              <button
                type="button"
                className="auth-btn-google"
                disabled={cargando}
                onClick={async () => {
                  setMensaje('');
                  setMensajeEsError(false);
                  const rl = permitirAccionCliente('auth:google', {
                    maxIntentos: 5,
                    ventanaMs: 10 * 60 * 1000,
                    bloqueoMs: 2 * 60 * 1000,
                  });
                  if (!rl.ok) {
                    setMensaje(rl.mensaje);
                    setMensajeEsError(true);
                    return;
                  }
                  setCargando(true);
                  const { error } = await signInWithGoogle();
                  if (error) {
                    setMensaje(error);
                    setMensajeEsError(true);
                    setCargando(false);
                  }
                }}
              >
                <span className="auth-google-icon" aria-hidden>
                  <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                </span>
                Iniciar sesión con Google
              </button>
              <p className="auth-o">o con correo y contraseña</p>
            </>
          )}
          <form
            onSubmit={handleSubmit}
            className="auth-form"
            autoComplete={modo === 'login' ? 'on' : 'off'}
          >
            {modo !== 'restablecer' && (
              <div className="auth-campo">
                <label htmlFor="auth-email">Correo electrónico</label>
                <input
                  id="auth-email"
                  name={modo === 'login' ? 'username' : 'geomotor-auth-registro-correo'}
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={cargando}
                  autoComplete={modo === 'login' ? 'username' : 'off'}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>
            )}
            {modo !== 'recuperar' && (
              <div className="auth-campo">
                <label htmlFor="auth-password">
                  {modo === 'restablecer' ? 'Nueva contraseña' : 'Contraseña'}
                </label>
                <div className="auth-password-wrap">
                  <input
                    id="auth-password"
                    name={modo === 'login' ? 'password' : 'geomotor-auth-registro-clave'}
                    type={mostrarPassword ? 'text' : 'password'}
                    placeholder="Mínimo 6 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    disabled={cargando}
                    autoComplete={modo === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    className="auth-toggle-password"
                    onClick={() => setMostrarPassword((v) => !v)}
                    title={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {mostrarPassword ? 'Ocultar' : 'Mostrar'}
                  </button>
                </div>
                {modo === 'login' && (
                  <button
                    type="button"
                    className="auth-recuperar-password"
                    onClick={() => {
                      setMensaje('');
                      setMensajeEsError(false);
                      setModo('recuperar');
                    }}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
              </div>
            )}
            {modo === 'restablecer' && (
              <div className="auth-campo">
                <label htmlFor="auth-password-confirm">Confirmar nueva contraseña</label>
                <input
                  id="auth-password-confirm"
                  type={mostrarPassword ? 'text' : 'password'}
                  placeholder="Repite la contraseña"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  required
                  minLength={6}
                  disabled={cargando}
                />
              </div>
            )}
            <button type="submit" className="auth-submit" disabled={cargando}>
              {cargando
                ? 'Espera...'
                : modo === 'login'
                  ? 'Entrar'
                  : modo === 'registro'
                    ? 'Crear cuenta'
                    : modo === 'recuperar'
                      ? 'Enviar enlace'
                      : 'Actualizar contraseña'}
            </button>
          </form>
          <p className="auth-switch">
            {modo === 'login' ? (
              <>
                ¿No tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    if (onIrARegistro) {
                      onIrARegistro();
                    } else {
                      setModo('registro');
                    }
                  }}
                >
                  Regístrate
                </button>
              </>
            ) : modo === 'registro' ? (
              <>
                ¿Ya tienes cuenta?{' '}
                <button type="button" onClick={() => setModo('login')}>
                  Inicia sesión
                </button>
              </>
            ) : modo === 'recuperar' ? (
              <>
                ¿Recordaste tu contraseña?{' '}
                <button type="button" onClick={() => setModo('login')}>
                  Volver a iniciar sesión
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearPasswordRecovery();
                    setModo('login');
                  }}
                >
                  Volver a iniciar sesión
                </button>
              </>
            )}
          </p>
          {mensaje && <p className={`auth-mensaje ${mensajeEsError ? 'error' : ''}`}>{mensaje}</p>}
        </div>
      </main>
    </div>
  );
}
