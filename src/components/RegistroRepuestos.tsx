import { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { CATEGORIAS_PRODUCTO } from '../data/categoriasProducto';
import { CATEGORIAS_PRODUCTO_MOTO } from '../data/categoriasProductoMoto';
import type { VerticalVehiculo } from '../utils/verticalVehiculo';
import { VERTICAL_AUTO } from '../utils/verticalVehiculo';
import {
  MAX_BYTES_FOTO_PRODUCTO,
  MAX_MB_FOTO_PRODUCTO,
  optimizarImagenProductoParaStorage,
  subirImagenProductoConMiniatura,
} from '../utils/imagenProducto';
import { MAX_FOTOS_EXTRA, slotsArchivosExtraVacios } from '../utils/productoImagenesExtra';
import { normalizarInputPrecio, parsePrecioProducto } from '../utils/precioProducto';
import { LIMITE_DESCRIPCION_PRODUCTO } from '../utils/limiteDescripcionProducto';
import { perfilVendedorMetadataListo, parseCoordenadaRegistro } from '../utils/validarDatosNegocio';
import {
  DISPONIBILIDAD_AVISO_OPCIONES,
  esDisponibilidadAviso,
  type DisponibilidadAviso,
} from '../utils/avisoProductoPublicacion';
import {
  avisoDesdeStockActual,
  parseStockActualInput,
  patchDesdeStockActual,
} from '../utils/stockActualInventario';
import './RegistroRepuestos.css';

function normalizarCodigoManual(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '-');
}

interface Tienda {
  id: string;
  nombre: string | null;
  nombre_comercial: string | null;
}

interface RegistroRepuestosProps {
  onProductoRegistrado?: () => void;
  vertical?: VerticalVehiculo;
}

export function RegistroRepuestos({
  onProductoRegistrado,
  vertical = VERTICAL_AUTO,
}: RegistroRepuestosProps) {
  const esMoto = vertical === 'moto';
  const categoriasOpciones = esMoto ? CATEGORIAS_PRODUCTO_MOTO : CATEGORIAS_PRODUCTO;
  const { user } = useAuth();
  const [tiendas, setTiendas] = useState<Tienda[]>([]);
  const [cargandoTienda, setCargandoTienda] = useState(true);
  const [avisoTiendaIncompleta, setAvisoTiendaIncompleta] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('');
  const [codigo, setCodigo] = useState('');
  const [comentarios, setComentarios] = useState('');
  const [precio, setPrecio] = useState('');
  const [moneda, setMoneda] = useState<'BS' | 'USD'>('BS');
  const [disponibilidadAviso, setDisponibilidadAviso] = useState<DisponibilidadAviso | ''>('');
  const [stockActualInput, setStockActualInput] = useState('');
  const [esOferta, setEsOferta] = useState(false);
  const [estado, setEstado] = useState<'idle' | 'registrando' | 'ok' | 'error'>('idle');
  const [mensaje, setMensaje] = useState('');
  const [fotoPrincipal, setFotoPrincipal] = useState<File | null>(null);
  /** Una ranura por foto adicional (1…4); no se pisan al elegir archivo en otra ranura. */
  const [fotosExtraSlots, setFotosExtraSlots] = useState<(File | null)[]>(() => slotsArchivosExtraVacios());
  const registrandoRef = useRef(false);

  const previewPrincipal = useMemo(
    () => (fotoPrincipal ? URL.createObjectURL(fotoPrincipal) : null),
    [fotoPrincipal]
  );
  const previewsExtra = useMemo(
    () => fotosExtraSlots.map((f) => (f ? URL.createObjectURL(f) : null)),
    [fotosExtraSlots]
  );

  useEffect(() => {
    return () => {
      if (previewPrincipal) URL.revokeObjectURL(previewPrincipal);
    };
  }, [previewPrincipal]);

  useEffect(() => {
    return () => {
      for (const url of previewsExtra) {
        if (url) URL.revokeObjectURL(url);
      }
    };
  }, [previewsExtra]);

  useEffect(() => {
    if (!user) return;
    const cargarTiendas = async () => {
      setCargandoTienda(true);
      setAvisoTiendaIncompleta(null);

      // Una sola tienda por usuario (índice único en BD). No filtrar por vertical al buscarla:
      // si filtramos por moto/auto y la fila ya existe con la otra vertical, el insert falla en silencio.
      const { data: existentes, error: errExistentes } = await supabase
        .from('tiendas')
        .select('id, nombre, nombre_comercial, vertical')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1);

      if (errExistentes) {
        setTiendas([]);
        setAvisoTiendaIncompleta(
          `No se pudo cargar tu tienda: ${errExistentes.message}. Revisa tu conexión o ve a Perfil y guarda de nuevo.`
        );
        setCargandoTienda(false);
        return;
      }

      const tiendaExistente = existentes?.[0] ?? null;
      if (tiendaExistente) {
        if (tiendaExistente.vertical !== vertical) {
          const { error: errVertical } = await supabase
            .from('tiendas')
            .update({ vertical })
            .eq('id', tiendaExistente.id);
          if (errVertical) {
            setTiendas([]);
            setAvisoTiendaIncompleta(
              `Tu tienda está registrada como ${
                tiendaExistente.vertical === 'moto' ? 'motocicleta' : 'automóvil'
              } y no se pudo alinear con este panel (${
                vertical === 'moto' ? 'motocicleta' : 'automóvil'
              }): ${errVertical.message}. Ve a Perfil, guarda y vuelve.`
            );
            setCargandoTienda(false);
            return;
          }
        }
        setTiendas([
          {
            id: tiendaExistente.id,
            nombre: tiendaExistente.nombre,
            nombre_comercial: tiendaExistente.nombre_comercial,
          },
        ]);
        setCargandoTienda(false);
        return;
      }

      // Si no existe tienda, solo la creamos si el registro dejó metadata completa.
      const md = (user as { user_metadata?: Record<string, unknown> })?.user_metadata ?? {};
      const perfil = (md.perfil_vendedor ?? null) as Record<string, unknown> | null;

      if (!perfilVendedorMetadataListo(perfil)) {
        setTiendas([]);
        setAvisoTiendaIncompleta(
          'Completa teléfono, ubicación y datos del negocio en la pestaña Perfil antes de publicar productos.'
        );
        setCargandoTienda(false);
        return;
      }

      const nombreAuto =
        (perfil?.nombre_comercial || perfil?.nombre || user.email || 'Mi tienda') as string;
      const rifAuto = (perfil?.rif ?? null) as string | null;
      const estadoAuto = (perfil?.estado ?? null) as string | null;
      const ciudadAuto = (perfil?.ciudad ?? null) as string | null;
      const telefonoAuto = (perfil?.telefono ?? null) as string | null;
      const latAuto = parseCoordenadaRegistro(perfil?.latitud);
      const lngAuto = parseCoordenadaRegistro(perfil?.longitud);
      const metodosAuto = Array.isArray(perfil?.metodos_pago)
        ? (perfil.metodos_pago as string[])
        : null;

      if (latAuto == null || lngAuto == null) {
        setTiendas([]);
        setAvisoTiendaIncompleta(
          'Completa teléfono, ubicación y datos del negocio en la pestaña Perfil antes de publicar productos.'
        );
        setCargandoTienda(false);
        return;
      }

      const { error: insertErr } = await supabase.from('tiendas').insert({
        user_id: user.id,
        nombre: (perfil?.nombre ?? nombreAuto) as string,
        nombre_comercial: nombreAuto,
        vertical,
        rif: rifAuto,
        estado: estadoAuto,
        ciudad: ciudadAuto,
        telefono: telefonoAuto,
        latitud: latAuto,
        longitud: lngAuto,
        metodos_pago: metodosAuto && metodosAuto.length ? metodosAuto : null,
      });

      if (insertErr) {
        // Carrera / índice único: otro proceso creó la tienda; reintentar lectura.
        const { data: reintento } = await supabase
          .from('tiendas')
          .select('id, nombre, nombre_comercial')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true })
          .limit(1);
        if (reintento && reintento.length > 0) {
          setTiendas(reintento);
          setCargandoTienda(false);
          return;
        }
        setTiendas([]);
        setAvisoTiendaIncompleta(
          `No se pudo preparar tu tienda automáticamente (${insertErr.message}). Ve a Perfil, completa teléfono y ubicación, guarda y vuelve aquí.`
        );
        setCargandoTienda(false);
        return;
      }

      const { data: data2 } = await supabase
        .from('tiendas')
        .select('id, nombre, nombre_comercial')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1);

      setTiendas(data2 ?? []);
      setCargandoTienda(false);
    };
    void cargarTiendas();
  }, [user, vertical]);

  const registrarRepuesto = async () => {
    if (registrandoRef.current) return;
    registrandoRef.current = true;

    const tienda = tiendas[0];
    if (!tienda) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje('No se encontró una tienda asociada al usuario.');
      return;
    }
    if (!nombre.trim()) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje('Escribe el nombre del repuesto.');
      return;
    }
    if (!categoria) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje('Selecciona la categoría del producto.');
      return;
    }
    const codigoNorm = normalizarCodigoManual(codigo);
    if (codigoNorm && !/^[A-Z0-9][A-Z0-9._-]{0,63}$/.test(codigoNorm)) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje('El código solo puede llevar letras, números, puntos y guiones.');
      return;
    }
    if (codigoNorm) {
      const { data: repetido, error: errCodigo } = await supabase
        .from('productos')
        .select('id')
        .eq('tienda_id', tienda.id)
        .ilike('codigo', codigoNorm)
        .limit(1);
      if (errCodigo) {
        registrandoRef.current = false;
        setEstado('error');
        setMensaje(errCodigo.message || 'No se pudo revisar si ese código ya existe.');
        return;
      }
      if (repetido && repetido.length > 0) {
        registrandoRef.current = false;
        setEstado('error');
        setMensaje('Ese código ya está usado en otro producto de tu tienda.');
        return;
      }
    }
    const precioNum = parsePrecioProducto(precio);
    if (precioNum == null) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje('Ingresa un precio válido con máximo 2 decimales.');
      return;
    }
    if (comentarios.length > LIMITE_DESCRIPCION_PRODUCTO) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje(`La descripción no puede superar los ${LIMITE_DESCRIPCION_PRODUCTO} caracteres.`);
      return;
    }
    if (!fotoPrincipal) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje('Sube al menos una foto principal del repuesto.');
      return;
    }
    const stockParsed = parseStockActualInput(stockActualInput);
    if (!stockParsed.ok) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje(stockParsed.error);
      return;
    }
    const usaInventario = stockParsed.value != null;
    if (!usaInventario && !esDisponibilidadAviso(disponibilidadAviso)) {
      registrandoRef.current = false;
      setEstado('error');
      setMensaje(
        'Selecciona la disponibilidad del producto, o indica una cantidad para calcularla automáticamente.'
      );
      return;
    }
    setEstado('registrando');
    setMensaje('Optimizando foto principal…');

    try {
      const fotoPrincipalLista = await optimizarImagenProductoParaStorage(fotoPrincipal, {
        maxBytes: MAX_BYTES_FOTO_PRODUCTO,
      });
      if (fotoPrincipalLista.size > MAX_BYTES_FOTO_PRODUCTO) {
        setEstado('error');
        setMensaje(
          `La foto principal no debe superar ${MAX_MB_FOTO_PRODUCTO} MB. Comprímela o elige otra.`
        );
        return;
      }

      setMensaje('Optimizando fotos adicionales…');
      const fotosExtraListas = await Promise.all(
        fotosExtraSlots.map(async (f) => {
          if (!f) return null;
          return await optimizarImagenProductoParaStorage(f, {
            maxBytes: MAX_BYTES_FOTO_PRODUCTO,
          });
        })
      );
      const fotoExtraGrande = fotosExtraListas.find((f) => f && f.size > MAX_BYTES_FOTO_PRODUCTO);
      if (fotoExtraGrande) {
        setEstado('error');
        setMensaje(
          `Cada foto adicional no debe superar ${MAX_MB_FOTO_PRODUCTO} MB. Comprímelas o elige otra.`
        );
        return;
      }

      const inv = patchDesdeStockActual(stockParsed.value, {
        avisoManualSiSinStock: usaInventario
          ? undefined
          : esDisponibilidadAviso(disponibilidadAviso)
            ? disponibilidadAviso
            : null,
      });

      setMensaje('Guardando producto…');
      const payload: Record<string, unknown> = {
        tienda_id: tienda.id,
        nombre: nombre.trim(),
        categoria,
        marca: null,
        modelo: null,
        anio: null,
        codigo: codigoNorm || null,
        // usamos un solo campo de texto para la breve descripción
        descripcion: comentarios.trim() || null,
        comentarios: comentarios.trim() || null,
        precio_usd: precioNum,
        moneda: moneda,
        es_oferta: esOferta,
        stock_actual: inv.stock_actual,
        activo: inv.activo !== undefined ? inv.activo : true,
        aprobacion_publica: 'aprobado',
        stock_confirmado_at: inv.stock_confirmado_at ?? new Date().toISOString(),
        pausado_por_stock_vencido: inv.pausado_por_stock_vencido ?? false,
        vertical,
      };
      if (inv.disponibilidad_aviso !== undefined) {
        payload.disponibilidad_aviso = inv.disponibilidad_aviso;
      } else {
        payload.disponibilidad_aviso = disponibilidadAviso;
      }

      const { data: insertData, error } = await supabase
        .from('productos')
        .insert(payload)
        .select('id')
        .single();

      if (error || !insertData) {
        const msg = error?.message || 'Error al guardar.';
        setEstado('error');
        setMensaje(
          /codigo|unique|duplic/i.test(msg)
            ? 'Ese código ya está usado en otro producto de tu tienda.'
            : msg
        );
        return;
      }

      const productoId = insertData.id as string;

      setMensaje('Subiendo fotos…');
      // Subir imágenes a Supabase Storage (bucket "productos")
      const bucket = supabase.storage.from('productos');
      const principalExt = fotoPrincipalLista.name.split('.').pop() || 'jpg';
      const principalPath = `${productoId}/principal.${principalExt}`;

      let imagenPrincipalUrl: string;
      try {
        const subida = await subirImagenProductoConMiniatura(bucket, principalPath, fotoPrincipalLista);
        imagenPrincipalUrl = subida.urlOriginal;
      } catch (e) {
        await supabase.from('productos').delete().eq('id', productoId);
        setEstado('error');
        setMensaje(
          e instanceof Error
            ? `Error al subir la foto principal: ${e.message}`
            : 'Error al subir la foto principal. Intenta de nuevo.'
        );
        return;
      }

      const slotsUrls: (string | null)[] = [null, null, null, null];
      for (let i = 0; i < MAX_FOTOS_EXTRA; i += 1) {
        const file = fotosExtraListas[i];
        if (!file) continue;
        const ext = file.name.split('.').pop() || 'jpg';
        const extraPath = `${productoId}/extra-${i + 1}.${ext}`;
        try {
          const subidaExtra = await subirImagenProductoConMiniatura(bucket, extraPath, file);
          slotsUrls[i] = subidaExtra.urlOriginal;
        } catch {
          /* ranura opcional: si falla una extra, seguimos */
        }
      }

      const tieneExtras = slotsUrls.some((s) => s != null && String(s).trim() !== '');
      const { error: updateError } = await supabase
        .from('productos')
        .update({
          imagen_url: imagenPrincipalUrl,
          imagenes_extra: tieneExtras ? slotsUrls : null,
        })
        .eq('id', productoId);

      if (updateError) {
        await supabase.from('productos').delete().eq('id', productoId);
        setEstado('error');
        setMensaje(updateError.message || 'Error al asociar las fotos al repuesto.');
        return;
      }

      setEstado('ok');
      setMensaje(
        '¡Producto registrado! Ya está publicado y visible en la búsqueda pública de Geomotor.'
      );
      onProductoRegistrado?.();
      setNombre('');
      setCategoria('');
      setCodigo('');
      setComentarios('');
      setPrecio('');
      setMoneda('BS');
      setDisponibilidadAviso('');
      setStockActualInput('');
      setEsOferta(false);
      setFotoPrincipal(null);
      setFotosExtraSlots(slotsArchivosExtraVacios());
    } catch (e) {
      setEstado('error');
      setMensaje(
        e instanceof Error
          ? e.message
          : 'No se pudo registrar el producto. Revisa la foto e intenta de nuevo.'
      );
    } finally {
      registrandoRef.current = false;
    }
  };

  if (cargandoTienda) {
    return (
      <div className="registro-repuestos">
        <p className="registro-repuestos-aviso">Preparando tu tienda para publicar productos…</p>
      </div>
    );
  }

  if (tiendas.length === 0) {
    return (
      <div className="registro-repuestos">
        <p className="registro-repuestos-aviso">
          {avisoTiendaIncompleta ??
            'No se pudo preparar tu tienda automáticamente. Ve a “Perfil”, completa teléfono y ubicación, guarda y vuelve aquí.'}
        </p>
      </div>
    );
  }

  return (
    <div className="registro-repuestos">
      <header className="registro-repuestos-cabeza">
        <p className="registro-repuestos-kicker">Catálogo</p>
        <h2>{esMoto ? 'Publicar producto (moto)' : 'Publicar producto'}</h2>
        <p className="registro-repuestos-lead">
          Completa los datos, el inventario y las fotos. El comprador ve esta ficha en la búsqueda.
        </p>
      </header>

      <section className="registro-repuestos-seccion" aria-labelledby="rr-datos">
        <h3 id="rr-datos">Datos del producto</h3>
        <div className="registro-repuestos-rejilla">
          <div className="registro-repuestos-campo">
            <label htmlFor="categoria-producto-registro">Categoría</label>
            <select
              id="categoria-producto-registro"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              disabled={estado === 'registrando'}
            >
              <option value="">Categoría del producto</option>
              {categoriasOpciones.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="registro-repuestos-campo">
            <label htmlFor="nombre-producto-registro">Nombre del repuesto</label>
            <input
              id="nombre-producto-registro"
              type="text"
              placeholder="Nombre del repuesto"
              value={nombre}
              onChange={(e) => setNombre(e.target.value.toUpperCase())}
              disabled={estado === 'registrando'}
              spellCheck={false}
            />
          </div>
          <div className="registro-repuestos-campo registro-repuestos-codigo">
            <label htmlFor="codigo-producto-registro">Código del producto</label>
            <p className="registro-repuestos-codigo-ayuda">Opcional</p>
            <input
              id="codigo-producto-registro"
              type="text"
              placeholder="Ej. RPT1049-0.50"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              disabled={estado === 'registrando'}
              spellCheck={false}
              autoCapitalize="characters"
              maxLength={64}
            />
          </div>
          <div className="registro-repuestos-campo registro-repuestos-campo--ancho">
            <label htmlFor="descripcion-producto-registro">
              Descripción (máx. {LIMITE_DESCRIPCION_PRODUCTO} caracteres)
            </label>
            <textarea
              id="descripcion-producto-registro"
              placeholder="Lo que el comprador debe confirmar"
              value={comentarios}
              onChange={(e) => setComentarios(e.target.value.slice(0, LIMITE_DESCRIPCION_PRODUCTO))}
              disabled={estado === 'registrando'}
              rows={5}
              className="registro-repuestos-comentarios"
              spellCheck={false}
            />
          </div>
        </div>
      </section>

      <section className="registro-repuestos-seccion" aria-labelledby="rr-inventario">
        <h3 id="rr-inventario">Precio e inventario</h3>
        <div className="registro-repuestos-precio">
          <div className="registro-repuestos-moneda" role="group" aria-label="Moneda">
            <label>
              <input
                type="radio"
                name="moneda"
                value="BS"
                checked={moneda === 'BS'}
                onChange={() => setMoneda('BS')}
                disabled={estado === 'registrando'}
              />
              Bolívares (Bs)
            </label>
            <label>
              <input
                type="radio"
                name="moneda"
                value="USD"
                checked={moneda === 'USD'}
                onChange={() => setMoneda('USD')}
                disabled={estado === 'registrando'}
              />
              USD
            </label>
          </div>
          <div className="registro-repuestos-campo">
            <label htmlFor="precio-producto-registro">Precio ({moneda === 'BS' ? 'Bs' : 'USD'}) *</label>
            <input
              id="precio-producto-registro"
              type="text"
              placeholder={`Precio (${moneda === 'BS' ? 'Bs' : 'USD'}) *`}
              value={precio}
              onChange={(e) => setPrecio(normalizarInputPrecio(e.target.value))}
              disabled={estado === 'registrando'}
            />
          </div>
        </div>
        <div className="registro-repuestos-avisos-publicacion">
          <div className="registro-repuestos-campo">
            <label className="registro-repuestos-fotos-label" htmlFor="stock-actual-registro">
              Cantidad disponible (opcional)
            </label>
            <input
              id="stock-actual-registro"
              type="text"
              inputMode="numeric"
              placeholder="Vacío = sin control · 0 = no publicar · ≥1 = unidades"
              value={stockActualInput}
              onChange={(e) => {
                const v = e.target.value.replace(/[^\d]/g, '');
                setStockActualInput(v);
                const parsed = parseStockActualInput(v);
                if (parsed.ok && parsed.value != null && parsed.value > 0) {
                  const auto = avisoDesdeStockActual(parsed.value);
                  setDisponibilidadAviso(auto ?? '');
                }
              }}
              disabled={estado === 'registrando'}
            />
            <p className="registro-repuestos-fotos-peso-ayuda">
              Opcional. Si la usas: 1 = única, 2–3 = pocas, 6+ = muchas. Con 0 el producto queda pausado y no sale al público.
            </p>
          </div>
          <div className="registro-repuestos-campo">
            <label className="registro-repuestos-fotos-label" htmlFor="disponibilidad-aviso-registro">
              Disponibilidad en la publicación{stockActualInput.trim() ? ' (automática por cantidad)' : ' *'}
            </label>
            <select
              id="disponibilidad-aviso-registro"
              value={disponibilidadAviso}
              onChange={(e) =>
                setDisponibilidadAviso(
                  e.target.value === '' ? '' : (e.target.value as DisponibilidadAviso)
                )
              }
              disabled={estado === 'registrando' || Boolean(stockActualInput.trim())}
            >
              <option value="">Elige disponibilidad</option>
              {DISPONIBILIDAD_AVISO_OPCIONES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <label className="registro-repuestos-oferta-check">
            <input
              type="checkbox"
              checked={esOferta}
              onChange={(e) => setEsOferta(e.target.checked)}
              disabled={estado === 'registrando'}
            />
            <span>
              Marcar como <strong>OFERTA</strong> (se verá titilando en la búsqueda)
            </span>
          </label>
        </div>
        <p className="registro-repuestos-pista">
          Al publicar se confirma el stock. Si pasan 60 días sin volver a confirmarlo, la publicación se pausa sola.
        </p>
      </section>

      <section className="registro-repuestos-seccion" aria-labelledby="rr-fotos">
        <h3 id="rr-fotos">Fotos</h3>
        <div className="registro-repuestos-fotos">
          <div>
            <label className="registro-repuestos-fotos-label" htmlFor="foto-principal-registro">
              Foto principal *
            </label>
            <p className="registro-repuestos-fotos-peso-ayuda">
              Máximo {MAX_MB_FOTO_PRODUCTO} MB por imagen (JPG, PNG, WebP, etc.).
            </p>
            <input
              id="foto-principal-registro"
              type="file"
              accept="image/*"
              disabled={estado === 'registrando'}
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setFotoPrincipal(file);
              }}
            />
            {previewPrincipal && (
              <div className="registro-repuestos-fotos-preview">
                <img src={previewPrincipal} alt="Vista previa de la foto principal" />
              </div>
            )}
          </div>
          <div>
            <span className="registro-repuestos-fotos-label">
              Fotos adicionales (opcionales, hasta {MAX_FOTOS_EXTRA})
            </span>
            <p className="registro-repuestos-fotos-extra-ayuda">
              Cada ranura es una foto distinta; se guardan por separado y se verán todas en la ficha del producto.
            </p>
            <div className="registro-repuestos-fotos-extra-bloque">
              {Array.from({ length: MAX_FOTOS_EXTRA }, (_, idx) => (
                <div key={idx} className="registro-repuestos-fotos-extra-fila">
                  <label className="registro-repuestos-fotos-extra-etiqueta" htmlFor={`foto-extra-reg-${idx}`}>
                    Foto adicional {idx + 1}
                  </label>
                  <input
                    id={`foto-extra-reg-${idx}`}
                    type="file"
                    accept="image/*"
                    disabled={estado === 'registrando'}
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setFotosExtraSlots((prev) => {
                        const next = [...prev];
                        next[idx] = file;
                        return next;
                      });
                      e.target.value = '';
                    }}
                  />
                  {previewsExtra[idx] ? (
                    <img
                      className="registro-repuestos-fotos-extra-thumb"
                      src={previewsExtra[idx]!}
                      alt={`Vista previa foto adicional ${idx + 1}`}
                    />
                  ) : (
                    <span className="registro-repuestos-fotos-extra-sin">Sin foto</span>
                  )}
                  {fotosExtraSlots[idx] && (
                    <span className="registro-repuestos-fotos-extra-nombre">{fotosExtraSlots[idx]!.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="registro-repuestos-acciones">
        <button
          type="button"
          className="btn-registrar"
          onClick={registrarRepuesto}
          disabled={estado === 'registrando' || !nombre.trim() || !precio.trim()}
        >
          {estado === 'registrando' ? 'Publicando…' : 'Publicar producto'}
        </button>
      </div>
      {mensaje && (
        <p className={`mensaje ${estado === 'error' ? 'error' : estado === 'ok' ? 'ok' : ''}`}>
          {mensaje}
        </p>
      )}
    </div>
  );
}
