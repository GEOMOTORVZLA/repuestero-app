const VISTAS = ['inicio', 'carros', 'piezas', 'motos', 'talleres', 'gruas', 'sesion', 'registro', 'panel', 'legal-divulgacion', 'legal-baja'];

const FOTO = {
  aceite: 'https://images.pexels.com/photos/37509621/pexels-photo-37509621.jpeg?auto=compress&cs=tinysrgb&w=900',
  freno: 'https://images.pexels.com/photos/3642618/pexels-photo-3642618.jpeg?auto=compress&cs=tinysrgb&w=900',
  tiempo: 'https://images.pexels.com/photos/5121549/pexels-photo-5121549.jpeg?auto=compress&cs=tinysrgb&w=900',
  tren: 'https://images.pexels.com/photos/34357291/pexels-photo-34357291.jpeg?auto=compress&cs=tinysrgb&w=900',
  luces: 'https://images.pexels.com/photos/12402123/pexels-photo-12402123.jpeg?auto=compress&cs=tinysrgb&w=900',
};

const FOTOS = {
  motor: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=900&q=80',
  auto: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=900&q=80',
  taller: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=900&q=80',
  faro: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
  moto: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80',
  moto2: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80',
  noche: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80',
  carretera: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80',
};

const CATEGORIAS_CARROS = [
  { nombre: 'Filtros', foto: 'https://images.pexels.com/photos/41253514/pexels-photo-41253514.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'filtros filtro' },
  { nombre: 'Frenos', foto: FOTO.freno, buscar: 'frenos freno pastillas disco bombin bomba freno' },
  { nombre: 'Baterías', foto: 'https://images.pexels.com/photos/37177070/pexels-photo-37177070.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'baterias bateria baterías borne terminal' },
  { nombre: 'Cauchos y rines', foto: 'https://images.pexels.com/photos/33141917/pexels-photo-33141917.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'cauchos rines caucho rin llanta neumatico' },
  { nombre: 'Amortiguadores y suspensiones', foto: FOTO.tren, buscar: 'amortiguadores suspensiones amortiguador' },
  { nombre: 'Correas y bandas', foto: FOTO.tiempo, buscar: 'correas bandas tiempo kit correa banda' },
  { nombre: 'Bujías y encendido', foto: 'https://images.pexels.com/photos/36086528/pexels-photo-36086528.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'bujias bujías encendido distribuidor' },
  { nombre: 'Aceites y lubricantes', foto: FOTO.aceite, buscar: 'aceites lubricantes lubricante aceite valvulina grasa', clase: 'recorte-alto' },
  { nombre: 'Luces y faros', foto: FOTO.luces, buscar: 'luces faros faro farola bombillo cocuyo', clase: 'recorte-alto' },
  { nombre: 'Embrague', foto: 'https://images.pexels.com/photos/28721763/pexels-photo-28721763.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'embrague prensa rodamiento', clase: 'recorte-izq' },
  { nombre: 'Aire acondicionado Automotriz', foto: 'https://images.pexels.com/photos/10508830/pexels-photo-10508830.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'aire acondicionado evaporador condensador compresor' },
  { nombre: 'Tren Delantero', foto: 'https://images.pexels.com/photos/34277924/pexels-photo-34277924.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'tren delantero direccion cremallera terminal axial' },
  { nombre: 'Transmisiones', foto: 'https://images.pexels.com/photos/28721763/pexels-photo-28721763.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'transmisiones transmision caja homocinetica tripoide cardan', clase: 'recorte-der' },
  { nombre: 'Autosonido', foto: 'https://images.pexels.com/photos/8305336/pexels-photo-8305336.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'autosonido radio estereo corneta amplificador' },
  { nombre: 'Accesorios', foto: 'https://images.pexels.com/photos/11291690/pexels-photo-11291690.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'accesorios accesorio' },
  { nombre: 'Carrocería', foto: 'https://images.pexels.com/photos/30250199/pexels-photo-30250199.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'carroceria carrocería parachoque bomper capot' },
  { nombre: 'Motores y componentes', foto: FOTOS.motor, buscar: 'motores componentes motor bloque bomba aceite agua gasolina piston empacadura radiador alternador inyector' },
  { nombre: 'Motores a diesel y componentes', foto: 'https://images.pexels.com/photos/14484392/pexels-photo-14484392.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'diesel inyeccion bomba inyeccion' },
];

const CATEGORIAS_MOTOS = [
  { nombre: 'Frenos', foto: 'https://images.pexels.com/photos/37811591/pexels-photo-37811591.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'frenos freno pastilla disco' },
  { nombre: 'Transmisión', foto: 'https://images.pexels.com/photos/37802925/pexels-photo-37802925.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'transmision transmisión cadena piñon kit arrastre' },
  { nombre: 'Motor', foto: 'https://images.pexels.com/photos/37609825/pexels-photo-37609825.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'motor piston pistón' },
  { nombre: 'Aceites y lubricantes', foto: FOTO.aceite, buscar: 'aceites lubricantes aceite', clase: 'recorte-alto' },
  { nombre: 'Cauchos y tripas', foto: 'https://images.pexels.com/photos/29740729/pexels-photo-29740729.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'cauchos tripas caucho tripa llanta' },
  { nombre: 'Iluminación', foto: 'https://images.pexels.com/photos/14282727/pexels-photo-14282727.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'iluminacion iluminación luces faro' },
  { nombre: 'Manubrios y puños', foto: 'https://images.pexels.com/photos/2116475/pexels-photo-2116475.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'manubrios puños punos manubrio puño' },
  { nombre: 'Asientos y Carrocería', foto: 'https://images.pexels.com/photos/13965660/pexels-photo-13965660.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'asientos carroceria carrocería asiento', clase: 'recorte-asiento' },
  { nombre: 'Maletas', foto: 'https://images.pexels.com/photos/30735059/pexels-photo-30735059.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'maletas maleta top case', clase: 'recorte-izq' },
  { nombre: 'Cascos y Ropa', foto: 'https://images.pexels.com/photos/29713605/pexels-photo-29713605.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'cascos ropa casco guantes' },
  { nombre: 'Alarmas', foto: 'https://images.pexels.com/photos/277574/pexels-photo-277574.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'alarmas alarma candado' },
  { nombre: 'Amortiguadores', foto: 'https://images.pexels.com/photos/33516385/pexels-photo-33516385.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'amortiguadores amortiguador' },
  { nombre: 'Bastones', foto: 'https://images.pexels.com/photos/5111329/pexels-photo-5111329.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'bastones baston bastón horquilla', clase: 'recorte-bajo' },
  { nombre: 'Componentes eléctricos', foto: 'https://images.pexels.com/photos/37177070/pexels-photo-37177070.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'componentes electricos eléctricos bateria batería' },
  { nombre: 'Accesorios', foto: 'https://images.pexels.com/photos/18394527/pexels-photo-18394527.jpeg?auto=compress&cs=tinysrgb&w=900', buscar: 'accesorios accesorio espejo' },
];

const ESPECIALIDADES_TALLER = [
  { nombre: 'Mecánica Ligera', foto: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=700&q=70', buscar: 'mecanica ligera mecanica' },
  { nombre: 'Mecánica Pesada', foto: 'https://images.pexels.com/photos/14484392/pexels-photo-14484392.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'mecanica pesada diesel' },
  { nombre: 'Frenos', foto: FOTO.freno, buscar: 'frenos freno' },
  { nombre: 'Inyección', foto: FOTOS.motor, buscar: 'inyeccion inyección' },
  { nombre: 'Latonería y Pintura', foto: 'https://images.pexels.com/photos/30250199/pexels-photo-30250199.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'latoneria pintura latonería' },
  { nombre: 'Reparación de Cajas AT/Sinc', foto: 'https://images.pexels.com/photos/28721763/pexels-photo-28721763.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'cajas transmision caja automatica', clase: 'recorte-der' },
  { nombre: 'Electroauto', foto: 'https://images.pexels.com/photos/37177070/pexels-photo-37177070.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'electroauto electrico eléctrico' },
  { nombre: 'Suspensiones', foto: FOTO.tren, buscar: 'suspensiones suspension amortiguador' },
  { nombre: 'Cajetines de dirección', foto: 'https://images.pexels.com/photos/34277924/pexels-photo-34277924.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'cajetines direccion dirección' },
  { nombre: 'Personalización', foto: 'https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'personalizacion personalización' },
  { nombre: 'Camiones', foto: 'https://images.pexels.com/photos/6720506/pexels-photo-6720506.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'camiones camion camión' },
  { nombre: 'Tapicería automotriz', foto: 'https://images.pexels.com/photos/11291690/pexels-photo-11291690.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'tapiceria tapicería asiento' },
  { nombre: 'Aire acondicionado', foto: 'https://images.pexels.com/photos/10508830/pexels-photo-10508830.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'aire acondicionado' },
  { nombre: 'Autolavados', foto: 'https://images.pexels.com/photos/372810/pexels-photo-372810.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'autolavados lavado autolavado' },
  { nombre: 'Reparación de computadoras', foto: 'https://images.pexels.com/photos/6870326/pexels-photo-6870326.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'computadoras scanner ecu' },
  { nombre: 'Codificación de llaves', foto: 'https://images.pexels.com/photos/12271948/pexels-photo-12271948.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'llaves codificacion codificación' },
  { nombre: 'Instalación de sonido', foto: 'https://images.pexels.com/photos/8305336/pexels-photo-8305336.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'sonido radio autosonido' },
  { nombre: 'Alineación y balanceo de cauchos', foto: 'https://images.pexels.com/photos/33141917/pexels-photo-33141917.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'alineacion alineación balanceo cauchos' },
  { nombre: 'Reparación de chasis y compacto', foto: 'https://images.pexels.com/photos/4489749/pexels-photo-4489749.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'chasis compacto' },
  { nombre: 'Reparación de mecanismos eleva vidrios', foto: 'https://images.pexels.com/photos/4116230/pexels-photo-4116230.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'vidrios eleva vidrio puerta', clase: 'recorte-izq' },
];

const TIPOS_GRUA = [
  { nombre: 'Plataforma (cama baja)', foto: 'https://images.pexels.com/photos/40273534/pexels-photo-40273534.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'plataforma cama baja carro' },
  { nombre: 'Gancho / tiro', foto: 'https://commons.wikimedia.org/wiki/Special:FilePath/Crash%20Towing%20%26%20Recovery%20International%20Workstar%20heavy%20duty%20tow%20truck%20(19366713269).jpg?width=900', buscar: 'gancho tiro arrastre', clase: 'recorte-izq' },
  { nombre: 'Especial para motos', foto: 'https://images.pexels.com/photos/5023574/pexels-photo-5023574.jpeg?auto=compress&cs=tinysrgb&w=700', buscar: 'motos moto triciclo', clase: 'recorte-moto' },
  { nombre: 'Pesada (camiones y gandolas)', foto: 'https://commons.wikimedia.org/wiki/Special:FilePath/Heavy_Boom_Truck.jpg?width=900', buscar: 'pesada camiones gandolas camion' },
];

const DOMINIO_PUBLICO_COMPARTIR = 'https://geomotorvzla.com';
/** Contacto a un número concreto (soporte Geomotor). No usar para “compartir enlace”. */
const wa = (texto) => `https://wa.me/584241978797?text=${encodeURIComponent(texto)}`;

/** Compartir enlace: selector de chat (sin número fijo). Paridad con abrirWhatsappConTexto. */
function abrirWhatsappCompartir(texto) {
  const u = `https://wa.me/?text=${encodeURIComponent(String(texto || '').trim())}`;
  const browser = globalThis.Capacitor?.Plugins?.Browser;
  if (browser && typeof browser.open === 'function') {
    void browser.open({ url: u, windowName: '_system' });
    return;
  }
  window.open(u, '_blank', 'noopener,noreferrer');
}

function rutaPublicaVertical(vertical) {
  return vertical === 'moto' || vertical === 'motos' ? '/motos' : '/';
}

function normalizarVerticalCompartir(vertical) {
  return vertical === 'moto' || vertical === 'motos' ? 'moto' : 'auto';
}

/** Paridad src/utils/enlaceCompartirProducto.ts */
function urlPublicaRepuesto(productoId, vertical) {
  const path = rutaPublicaVertical(vertical);
  const id = String(productoId || '').trim();
  if (!id) return `${DOMINIO_PUBLICO_COMPARTIR}${path}`;
  return `${DOMINIO_PUBLICO_COMPARTIR}${path}?repuesto=${encodeURIComponent(id)}`;
}

function urlPublicaTienda(tiendaId, vertical) {
  const path = rutaPublicaVertical(vertical);
  const id = String(tiendaId || '').trim();
  if (!id) return `${DOMINIO_PUBLICO_COMPARTIR}${path}`;
  return `${DOMINIO_PUBLICO_COMPARTIR}${path}?tienda=${encodeURIComponent(id)}`;
}

function urlPublicaTaller(tallerId, vertical) {
  const path = rutaPublicaVertical(vertical);
  const id = String(tallerId || '').trim();
  if (!id) return `${DOMINIO_PUBLICO_COMPARTIR}${path}`;
  return `${DOMINIO_PUBLICO_COMPARTIR}${path}?taller=${encodeURIComponent(id)}`;
}

function urlPublicaGrua(gruaId, vertical) {
  const path = rutaPublicaVertical(vertical);
  const id = String(gruaId || '').trim();
  if (!id) return `${DOMINIO_PUBLICO_COMPARTIR}${path}`;
  return `${DOMINIO_PUBLICO_COMPARTIR}${path}?grua=${encodeURIComponent(id)}`;
}

function mensajeCompartirRepuesto(nombreProducto, url) {
  const n = (nombreProducto && String(nombreProducto).trim()) || 'este repuesto';
  return `Mira ${n} en Geomotor:\n${url}`;
}

function mensajeCompartirCatalogo(nombreTienda, url) {
  const n = (nombreTienda && String(nombreTienda).trim()) || 'este vendedor';
  return `Mira el catálogo de repuestos de ${n} en Geomotor (inicia sesión para ver los productos):\n${url}`;
}

function mensajeCompartirTaller(nombre, url, distanciaKm) {
  const n = (nombre && String(nombre).trim()) || 'este taller';
  const km =
    distanciaKm != null && Number.isFinite(Number(distanciaKm))
      ? `, a ${Number(distanciaKm).toFixed(1)} km`
      : '';
  return `Mira ${n} en Geomotor${km}:\n${url}`;
}

function mensajeCompartirGrua(nombre, url, distanciaKm) {
  const n = (nombre && String(nombre).trim()) || 'esta grúa';
  const km =
    distanciaKm != null && Number.isFinite(Number(distanciaKm))
      ? `, a ${Number(distanciaKm).toFixed(1)} km`
      : '';
  return `Mira ${n} en Geomotor${km}:\n${url}`;
}

function categoriaCarroHtml(item) {
  const clase = item.clase ? ` class="${item.clase}"` : '';
  return `
    <article class="ficha ficha-categoria" data-cat="categoria" data-buscar="${item.buscar}">
      <img${clase} src="${item.foto}" alt="" />
      <div class="ficha-cuerpo">
        <h3>${item.nombre}</h3>
        <p class="ficha-ir">Ver productos</p>
      </div>
    </article>`;
}

function pintarCategorias(lista, categorias) {
  const caja = document.querySelector(`[data-lista="${lista}"]`);
  if (caja) caja.innerHTML = categorias.map(categoriaCarroHtml).join('');
}

function especialidadHtml(item, tipo = 'taller') {
  const clase = item.clase ? ` class="${item.clase}"` : '';
  const ir = tipo === 'grua' ? 'Ver grúas' : 'Ver talleres';
  return `
    <article class="ficha ficha-chica" data-cat="especialidad" data-esp-tipo="${tipo}" data-buscar="${item.buscar}">
      <img${clase} src="${item.foto}" alt="" />
      <div class="ficha-cuerpo">
        <h3>${item.nombre}</h3>
        <p class="ficha-ir">${ir}</p>
      </div>
    </article>`;
}

function pintarEspecialidades() {
  const caja = document.querySelector('[data-lista="talleres"]');
  if (caja) caja.innerHTML = ESPECIALIDADES_TALLER.map((item) => especialidadHtml(item, 'taller')).join('');
}

function pintarTiposGrua() {
  const caja = document.querySelector('[data-lista="gruas"]');
  if (caja) caja.innerHTML = TIPOS_GRUA.map((item) => especialidadHtml(item, 'grua')).join('');
}

async function cargarDirectorioEspecialidad(nombre, tipo) {
  const cfg = window.GEOMOTOR_SUPABASE;
  if (!cfg?.url || !cfg?.anonKey) return { ok: false, error: 'Catálogo no disponible.', items: [] };
  const esGrua = tipo === 'grua';
  const tabla = esGrua ? 'gruas' : 'talleres';
  const select = esGrua
    ? 'id,nombre,nombre_comercial,tipos,telefono,telefono_2,telefono_3,telefono_4,estado,ciudad,direccion,latitud,longitud'
    : 'id,nombre,nombre_comercial,especialidad,telefono,telefono_2,telefono_3,telefono_4,estado,ciudad,direccion,latitud,longitud';
  const params = new URLSearchParams();
  params.set('select', select);
  params.set('order', 'nombre_comercial.asc.nullslast,nombre.asc.nullslast');
  params.set('limit', '40');
  if (esGrua) params.set('tipos', 'cs.{"' + String(nombre).replace(/"/g, '') + '"}');
  else params.set('especialidad', 'cs.{"' + String(nombre).replace(/"/g, '') + '"}');
  try {
    const res = await fetch(`${String(cfg.url).replace(/\/$/, '')}/rest/v1/${tabla}?${params}`, {
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${cfg.anonKey}`,
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      const cuerpo = await res.text().catch(() => '');
      return { ok: false, error: `No se pudo cargar el directorio (${res.status}). ${cuerpo.slice(0, 120)}`, items: [] };
    }
    const rows = await res.json();
    const items = (Array.isArray(rows) ? rows : []).map((row) => {
      const nom =
        (row.nombre_comercial && String(row.nombre_comercial).trim()) ||
        (row.nombre && String(row.nombre).trim()) ||
        (esGrua ? 'Grúa' : 'Taller');
      const lugar = [row.ciudad, row.estado].filter(Boolean).join(', ');
      return {
        id: row.id,
        nombre: nom,
        detalle: lugar || nombre,
        telefono: row.telefono || '',
        telefono_2: row.telefono_2 || '',
        telefono_3: row.telefono_3 || '',
        telefono_4: row.telefono_4 || '',
        direccion: row.direccion || lugar,
        lat: row.latitud,
        lng: row.longitud,
        km: '',
      };
    });
    return { ok: true, error: null, items };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Error de red', items: [] };
  }
}

async function abrirListadoEspecialidad(nombre, tipo) {
  const capa = document.querySelector('[data-capa-esp]');
  const titulo = document.querySelector('[data-esp-titulo]');
  const intro = document.querySelector('[data-esp-intro]');
  const lista = document.querySelector('[data-esp-lista]');
  if (!capa || !titulo || !lista) return;
  const esGrua = tipo === 'grua';
  titulo.textContent = esGrua ? `Grúas · ${nombre}` : `Talleres · ${nombre}`;
  if (intro) {
    intro.textContent = esGrua
      ? `Directorio real de grúas del tipo «${nombre}».`
      : `Directorio real de talleres con especialidad «${nombre}».`;
  }
  lista.innerHTML = '<li class="cerca-vacio"><span>Cargando…</span></li>';
  capa.hidden = false;
  const res = await cargarDirectorioEspecialidad(nombre, tipo);
  if (!res.ok) {
    lista.innerHTML = `<li class="cerca-vacio"><span>${escapeHtml(res.error || 'No se pudo cargar.')}</span></li>`;
    return;
  }
  if (!res.items.length) {
    lista.innerHTML = `<li class="cerca-vacio"><span>Aún no hay ${esGrua ? 'grúas' : 'talleres'} publicados en esta categoría.</span></li>`;
    return;
  }
  lista.innerHTML = res.items
    .map(
      (item, i) =>
        `<li data-abrir-negocio data-tipo="${tipo}" data-id="${attrEsc(item.id)}" data-nombre="${attrEsc(item.nombre)}" data-detalle="${attrEsc(item.detalle)}" data-direccion="${attrEsc(item.direccion)}" data-telefono="${attrEsc(item.telefono)}" data-telefono-2="${attrEsc(item.telefono_2)}" data-telefono-3="${attrEsc(item.telefono_3)}" data-telefono-4="${attrEsc(item.telefono_4)}" data-lat="${item.lat != null ? item.lat : ''}" data-lng="${item.lng != null ? item.lng : ''}" data-km=""><b>${i + 1}</b><span><strong>${escapeHtml(item.nombre)}</strong>${escapeHtml(item.detalle)}</span></li>`
    )
    .join('');
}


function digitosTelefono(valor) {
  return String(valor ?? '').replace(/\D/g, '');
}

function telefonoNacionalVe(telefono) {
  let digits = digitosTelefono(telefono);
  if (!digits) return null;
  if (digits.startsWith('58') && (digits.length === 12 || digits.length === 13)) {
    digits = digits.slice(2);
  }
  if (digits.length === 10 && /^[24]/.test(digits)) digits = `0${digits}`;
  if ((digits.length === 10 || digits.length === 11) && digits.startsWith('0')) return digits;
  return null;
}

function esTelefonoVeValido(telefono) {
  const digits = digitosTelefono(telefono);
  if ((digits.length === 10 || digits.length === 11) && digits.startsWith('0')) return true;
  if (digits.length === 10 && /^[24]/.test(digits)) return true;
  if (digits.startsWith('58') && (digits.length === 12 || digits.length === 13)) return true;
  return false;
}

function formatearTelefonoVisible(telefono) {
  const d = telefonoNacionalVe(telefono) ?? digitosTelefono(telefono);
  if (d.length <= 7) return d;
  return `${d.slice(0, d.length - 7)}-${d.slice(-7)}`;
}

function urlWhatsAppVe(telefono, mensaje) {
  const nacional = telefonoNacionalVe(telefono);
  const base = (nacional ?? telefono).replace(/\D/g, '');
  const local = base.replace(/^0+/, '');
  if (!local) return null;
  const num = local.startsWith('58') ? local : `58${local}`;
  return `https://wa.me/${num}?text=${encodeURIComponent(String(mensaje || '').trim())}`;
}

/** Un botón por número registrado (teléfono … teléfono_4), sin duplicados. */
function listaContactosWhatsapp(prefijo, fuente, mensaje) {
  const crudos = [
    fuente?.telefono,
    fuente?.telefono_2,
    fuente?.telefono_3,
    fuente?.telefono_4,
  ];
  const vistos = new Set();
  const lista = [];
  for (const raw of crudos) {
    const d = digitosTelefono(raw);
    const clave = telefonoNacionalVe(raw) ?? d;
    if (!clave || vistos.has(clave)) continue;
    if (!esTelefonoVeValido(d)) continue;
    const href = urlWhatsAppVe(clave, mensaje);
    if (!href) continue;
    vistos.add(clave);
    lista.push({
      etiqueta: `${prefijo} ${lista.length + 1}`,
      numeroVisible: formatearTelefonoVisible(clave),
      href,
    });
  }
  return lista;
}

function pintarBotonesWhatsappHoja(prefijo, telefonos, mensaje) {
  const caja = document.querySelector('[data-hoja-wa-lista]');
  if (!caja) return;
  const lista = listaContactosWhatsapp(prefijo, telefonos || {}, mensaje);
  if (!lista.length) {
    caja.innerHTML = '<p class="hoja-wa-sin">Sin teléfono registrado.</p>';
    return;
  }
  caja.innerHTML = lista
    .map(
      (item) =>
        `<a class="btn-wa btn-wa-ancho" href="${escapeHtml(item.href)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(item.etiqueta)}</span><span class="btn-wa-num">${escapeHtml(item.numeroVisible)}</span></a>`
    )
    .join('');
}

function abrirFichaNegocio({
  tipo = 'vendedor',
  nombre,
  detalle,
  rif = '',
  productoNombre = '',
  direccion = '',
  telefono = '',
  telefono_2 = '',
  telefono_3 = '',
  telefono_4 = '',
  km,
  lat = null,
  lng = null,
}) {
  const capaEsp = document.querySelector('[data-capa-esp]');
  if (capaEsp) capaEsp.hidden = true;
  const titulo = document.querySelector('[data-hoja-titulo]');
  const nombreEl = document.querySelector('[data-hoja-nombre]');
  const extra = document.querySelector('[data-hoja-extra]');
  const labelExtra = document.querySelector('[data-hoja-label-extra]');
  const dir = document.querySelector('[data-hoja-dir]');
  const filaPago = document.querySelector('[data-hoja-fila-pago]');
  const etiquetaProducto = document.querySelector('[data-hoja-etiqueta-producto]');
  const producto = document.querySelector('[data-hoja-producto]');
  const detalleEl = document.querySelector('[data-hoja-detalle]');
  const ubicacion = document.querySelector('[data-hoja-ubicacion]');
  const aviso = document.querySelector('[data-hoja-aviso-maps]');
  const mapa = document.querySelector('[data-mapa-frame]');
  const esTaller = tipo === 'taller';
  const esGrua = tipo === 'grua';

  if (titulo) {
    titulo.textContent = esTaller ? 'Datos del taller' : esGrua ? 'Datos de la grúa' : 'Datos del vendedor';
  }
  if (nombreEl) nombreEl.textContent = nombre || 'Sin nombre';
  if (labelExtra) labelExtra.textContent = esTaller || esGrua ? 'Especialidad / tipo' : 'RIF';
  if (extra) {
    if (esTaller || esGrua) extra.textContent = detalle || '—';
    else extra.textContent = rif || '—';
  }
  if (dir) dir.textContent = direccion || '—';
  if (filaPago) filaPago.hidden = esTaller || esGrua;
  if (etiquetaProducto) {
    etiquetaProducto.textContent = esTaller ? 'Servicio' : esGrua ? 'Tipo de grúa' : 'Producto seleccionado';
  }
  const labelNombreProd = document.querySelector('[data-hoja-label-nombre-producto]');
  const labelDesc = document.querySelector('[data-hoja-label-descripcion]');
  if (labelNombreProd) {
    labelNombreProd.textContent = esTaller || esGrua ? 'Detalle' : 'Nombre del producto';
    labelNombreProd.hidden = false;
  }
  if (labelDesc) {
    labelDesc.textContent = 'Descripción';
    labelDesc.hidden = esTaller || esGrua;
  }
  if (producto) {
    producto.textContent = esTaller || esGrua
      ? (detalle || nombre || '—')
      : (productoNombre || '—');
  }
  if (detalleEl) {
    detalleEl.textContent = esTaller
      ? `Taller de ${detalle || 'servicio automotriz'}. Confirma disponibilidad y horarios por WhatsApp.`
      : esGrua
        ? `Servicio de grúa: ${detalle || 'auxilio vial'}. Confirma tiempo de llegada por WhatsApp.`
        : (detalle || 'Confirma disponibilidad por WhatsApp.');
  }
  if (ubicacion) ubicacion.textContent = km ? `Ubicación · a ${km}` : 'Ubicación';
  {
    const prefijo = esTaller ? 'Taller' : esGrua ? 'Grúa' : 'Vendedor';
    const mensaje = esTaller
      ? 'Hola, te escribo desde Geomotor. Vi tu taller en la plataforma y quiero consultarte.'
      : esGrua
        ? 'Hola, te escribo desde Geomotor. Necesito una grúa / auxilio vial y vi tu servicio en la plataforma.'
        : productoNombre
          ? `Hola, te escribo desde Geomotor. Me interesa el repuesto: "${productoNombre}". ¿Sigue disponible?`
          : 'Hola, te escribo desde Geomotor. Vi tu tienda en la zona y quiero consultarte por repuestos.';
    pintarBotonesWhatsappHoja(prefijo, {
      telefono,
      telefono_2,
      telefono_3,
      telefono_4,
    }, mensaje);
  }
  if (aviso) {
    aviso.textContent = esTaller || esGrua
      ? 'Usa la navegación con Google solo si ya confirmaste el servicio por WhatsApp y estás seguro de ir.'
      : 'Usa la navegación con Google solo si ya confirmaste la existencia del producto con el vendedor y si estás seguro de ir a su tienda. Si no estás seguro, vuelve a la búsqueda.';
  }
  const pin = document.querySelector('[data-mapa-pin]');
  if (pin) {
    pin.className = esTaller ? 'pin pin-taller' : esGrua ? 'pin pin-grua' : 'pin pin-vendedor';
    pin.textContent = esTaller ? 'T' : esGrua ? 'G' : 'V';
    pin.setAttribute('aria-label', esTaller ? 'Taller' : esGrua ? 'Grúa' : 'Vendedor');
  }
  if (mapa) {
    const latOk = typeof lat === 'number' && Number.isFinite(lat);
    const lngOk = typeof lng === 'number' && Number.isFinite(lng);
    const ll = latOk && lngOk ? `${lat},${lng}` : '10.4961,-66.8536';
        // q= centra el punto; z=17 da calles/referencias visibles a simple vista.
    mapa.src = `https://maps.google.com/maps?q=${encodeURIComponent(ll)}&z=17&hl=es&output=embed`;
    mapa.title = esTaller
      ? 'Mapa del taller'
      : esGrua
        ? 'Mapa de la grúa'
        : 'Mapa del vendedor';
  }
  const nav = document.querySelector('[data-cortina] a.btn-solido.btn-ancho');
  if (nav) {
    const latOk = typeof lat === 'number' && Number.isFinite(lat);
    const lngOk = typeof lng === 'number' && Number.isFinite(lng);
    nav.href = latOk && lngOk
      ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
      : 'https://www.google.com/maps/dir/?api=1&destination=10.4961,-66.8536';
  }
  document.querySelector('[data-cortina]').hidden = false;
}

function asegurarMapaTalleres() {
  const frame = document.querySelector('[data-mapa-talleres]');
  if (frame && !frame.getAttribute('src')) {
    frame.src = 'https://maps.google.com/maps?q=10.4961,-66.8536&z=17&hl=es&output=embed';
  }
}

function asegurarMapaGruas() {
  const frame = document.querySelector('[data-mapa-gruas]');
  if (frame && !frame.getAttribute('src')) {
    frame.src = 'https://maps.google.com/maps?q=10.4961,-66.8536&z=17&hl=es&output=embed';
  }
}

function coincideBusquedaCanon(campos, texto) {
  return window.BusquedaCanon
    ? window.BusquedaCanon.textoCoincideCamposCanonico(campos, texto)
    : String(campos || []).join(' ').toLowerCase().includes(String(texto || '').trim().toLowerCase());
}

function consultaBusquedaOk(texto) {
  return window.BusquedaCanon ? window.BusquedaCanon.consultaBusquedaValida(texto) : true;
}

function nombreFichaFiltro(ficha) {
  return (
    ficha.querySelector('h3')?.textContent ||
    ficha.querySelector('strong')?.textContent ||
    ''
  ).trim();
}

/** Categoría sugerida por el nombre de pieza (misma lógica que importación / producción). */
function categoriaClasificadaPorTexto(texto, clave) {
  const api = window.GeomotorApifyUtils;
  if (!api?.clasificarCategoriaPorNombre || !texto) return null;
  const vertical = clave === 'motos' ? 'moto' : 'auto';
  try {
    return api.clasificarCategoriaPorNombre(texto, vertical);
  } catch {
    return null;
  }
}

function aplicarFiltro(clave) {
  const control = document.querySelector(`[data-filtro="${clave}"]`);
  const texto = (control?.value || '').trim();
  const pastilla = document.querySelector(`[data-pastillas="${clave}"] .activa`);
  const cat = pastilla?.dataset.cat || 'todas';
  const fichas = [...document.querySelectorAll(`[data-lista="${clave}"] .ficha`)];
  const clasificada =
    (clave === 'carros' || clave === 'motos') && texto
      ? categoriaClasificadaPorTexto(texto, clave)
      : null;
  let visibles = 0;
  fichas.forEach((ficha) => {
    const nombre = nombreFichaFiltro(ficha);
    const hayTexto = Boolean(texto);
    const okConsulta = !hayTexto || consultaBusquedaOk(texto);
    const porCanon =
      okConsulta &&
      coincideBusquedaCanon([ficha.dataset.buscar, nombre], texto);
    const porClasificacion =
      Boolean(clasificada) &&
      nombre.localeCompare(clasificada, 'es', { sensitivity: 'accent' }) === 0;
    const okTexto = !hayTexto || porCanon || porClasificacion;
    const okCat = cat === 'todas' || ficha.dataset.cat === cat;
    const mostrar = okTexto && okCat;
    ficha.hidden = !mostrar;
    if (mostrar) visibles += 1;
  });
  const conteo = document.querySelector(`[data-conteo="${clave}"]`);
  const vacio = document.querySelector(`[data-vacio="${clave}"]`);
  if (conteo) {
    if (clave === 'carros' || clave === 'motos') {
      conteo.textContent = visibles === 1 ? '1 categoría' : `${visibles} categorías`;
    } else if (clave === 'talleres') {
      conteo.textContent = visibles === 1 ? '1 especialidad' : `${visibles} especialidades`;
    } else if (clave === 'gruas') {
      conteo.textContent = visibles === 1 ? '1 tipo' : `${visibles} tipos`;
    } else {
      conteo.textContent = visibles === 1 ? '1 repuesto de ejemplo' : `${visibles} repuestos de ejemplo`;
    }
  }
  if (vacio) {
    vacio.hidden = visibles !== 0;
    if (visibles === 0 && texto && (clave === 'carros' || clave === 'motos')) {
      vacio.textContent = clasificada
        ? `No hay ficha para «${clasificada}» en este listado. Prueba la búsqueda personalizada.`
        : 'No hay una categoría con ese nombre. Prueba con frenos, batería… o abre la búsqueda personalizada.';
    } else if (clave === 'carros' || clave === 'motos') {
      vacio.textContent = 'No hay una categoría con ese nombre.';
    }
  }
}

function hashId() {
  return (location.hash || '#inicio').replace('#', '').split('?')[0];
}

function vistaActual() {
  const id = hashId();
  if (id === 'contacto' || id === 'ventajas') return 'inicio';
  return VISTAS.includes(id) ? id : 'inicio';
}

function consultaPiezas() {
  const consulta = location.hash.includes('?') ? location.hash.slice(location.hash.indexOf('?') + 1) : '';
  return new URLSearchParams(consulta);
}

function categoriaPiezas() {
  const params = consultaPiezas();
  const pedida = params.get('cat') || 'Frenos';
  const lista = params.get('desde') === 'moto' ? CATEGORIAS_MOTOS : CATEGORIAS_CARROS;
  return lista.find((item) => item.nombre === pedida) || lista[0];
}

function productosDe(categoria, esMoto) {
  const propiosCarro = {
    Frenos: [
      { nombre: 'Disco de freno delantero ventilado', vehiculo: 'Toyota · Corolla · 2014', detalle: 'Disco ventilado, lado derecho. Confirma el año por WhatsApp.', precio: 'USD 42', avisos: ['Disponible'], foto: FOTO.freno },
      { nombre: 'Pastillas cerámicas delanteras', vehiculo: 'Toyota · Corolla · 2014', detalle: 'Juego delantero. El vendedor confirma si aplica a tu año.', precio: 'Bs 1.850', avisos: ['Pocas unidades'], foto: 'https://images.pexels.com/photos/3807277/pexels-photo-3807277.jpeg?auto=compress&cs=tinysrgb&w=800' },
      { nombre: 'Kit de frenos delantero', vehiculo: 'Toyota · Corolla · 2012-2016', detalle: 'Disco y pastillas. Pregunta el precio final por WhatsApp.', precio: 'USD 68', avisos: ['Oferta'], foto: FOTO.freno, oferta: true },
    ],
    'Aceites y lubricantes': [
      { nombre: 'Aceite 10W40 semisintético · 4 L', vehiculo: 'Varios · gasolina', detalle: 'Presentación de 4 litros. Confirma la viscosidad de tu motor.', precio: 'USD 28', avisos: ['Disponible'], foto: FOTO.aceite },
      { nombre: 'Aceite 20W50 mineral · 1 L', vehiculo: 'Motores de alto kilometraje', detalle: 'Litro suelto. El vendedor indica las marcas que maneja.', precio: 'Bs 420', avisos: ['Disponible'], foto: FOTO.aceite },
      { nombre: 'Kit de aceite y filtro', vehiculo: 'Toyota · Corolla · 2014', detalle: 'Aceite más filtro. La oferta depende del stock del día.', precio: 'USD 34', avisos: ['Oferta'], foto: FOTO.aceite, oferta: true },
    ],
  };
  const propiosMoto = {
    Frenos: [
      { nombre: 'Pastillas delanteras', vehiculo: 'Bera · 150', detalle: 'Juego delantero. Confirma el año de la moto por WhatsApp.', precio: 'USD 18', avisos: ['Disponible'], foto: categoria.foto },
      { nombre: 'Disco de freno delantero', vehiculo: 'Empire · Horse', detalle: 'Disco ventilado. El vendedor confirma si aplica a tu modelo.', precio: 'Bs 980', avisos: ['Pocas unidades'], foto: categoria.foto },
      { nombre: 'Kit de frenos delantero', vehiculo: 'Bera · 150 · 2018-2022', detalle: 'Disco y pastillas. Pregunta el precio final por WhatsApp.', precio: 'USD 32', avisos: ['Oferta'], foto: categoria.foto, oferta: true },
    ],
    Transmisión: [
      { nombre: 'Kit de arrastre', vehiculo: 'Empire · Horse', detalle: 'Cadena, piñón y corona. Confirma el paso de la cadena.', precio: 'USD 36', avisos: ['Disponible'], foto: categoria.foto },
      { nombre: 'Cadena 428 · 118 eslabones', vehiculo: 'Varias · 150 cc', detalle: 'Cadena suelta. El vendedor indica las marcas que maneja.', precio: 'Bs 740', avisos: ['Disponible'], foto: categoria.foto },
      { nombre: 'Piñón de ataque 14T', vehiculo: 'Bera · TX', detalle: 'Paso 428. Confirma los dientes antes de ir.', precio: 'USD 9', avisos: ['Oferta'], foto: categoria.foto, oferta: true },
    ],
    'Cascos y Ropa': [
      { nombre: 'Casco integral mate', vehiculo: 'Talla M', detalle: 'Cierre y visor incluidos. Confirma la talla por WhatsApp.', precio: 'USD 45', avisos: ['Disponible'], foto: categoria.foto },
      { nombre: 'Guantes de moto', vehiculo: 'Talla L', detalle: 'Par de guantes. Hay talla M y L.', precio: 'Bs 620', avisos: ['Pocas unidades'], foto: categoria.foto },
      { nombre: 'Casco abatible', vehiculo: 'Talla L', detalle: 'Visor interno. Pregunta los colores disponibles.', precio: 'USD 62', avisos: ['Oferta'], foto: categoria.foto, oferta: true },
    ],
  };
  const propios = esMoto ? propiosMoto : propiosCarro;
  if (propios[categoria.nombre]) return propios[categoria.nombre];
  const pieza = esMoto ? 'tu moto' : 'tu carro';
  return [
    { nombre: `${categoria.nombre} · referencia`, vehiculo: 'Consulta la aplicación', detalle: `El vendedor confirma si esta pieza aplica a ${pieza}.`, precio: 'USD 35', avisos: ['Disponible'], foto: categoria.foto },
    { nombre: `${categoria.nombre} · alternativo`, vehiculo: 'Varias marcas', detalle: 'Hay versión económica y original. Pregunta por WhatsApp.', precio: 'Bs 1.200', avisos: ['Pocas unidades'], foto: categoria.foto },
    { nombre: `${categoria.nombre} · oferta de la semana`, vehiculo: 'Stock del local', detalle: 'Precio de muestra. El cierre es directo con la tienda.', precio: 'USD 29', avisos: ['Oferta'], foto: categoria.foto, oferta: true },
  ];
}

function escapeHtml(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const piezasEstado = {
  items: [],
  total: null,
  hayMas: false,
  cargando: false,
  token: 0,
  categoria: null,
  esMoto: false,
  foto: '',
  textoActivo: '',
};

function htmlConteoMas({ mostrados, total, hayMas, cargando, attrMas }) {
  if (!mostrados && !hayMas && total == null) return '';
  // Contador siempre al final del bloque (después de «Cargar más»).
  const cifra =
    total != null && total >= mostrados && mostrados > 0
      ? `<p class="conteo-cifra" aria-live="polite"><span>${mostrados}</span>/<span>${total}</span></p>`
      : mostrados > 0
        ? `<p class="conteo-cifra" aria-live="polite"><span>${mostrados}</span>${hayMas ? '/…' : ''}</p>`
        : '';
  const boton = hayMas
    ? `<button type="button" class="btn btn-fantasma btn-azul" ${attrMas}${cargando ? ' disabled' : ''}>${
        cargando ? 'Cargando…' : 'Cargar más'
      }</button>`
    : '';
  if (!cifra && !boton) return '';
  return `<div class="conteo-pie">${boton}${cifra}</div>`;
}

function renderListaPiezas() {
  const caja = document.querySelector('[data-lista-productos]');
  if (!caja) return;
  if (piezasEstado.cargando && !piezasEstado.items.length) {
    caja.innerHTML = '<p class="pantalla-texto">Cargando catálogo…</p>';
    return;
  }
  if (!piezasEstado.items.length) {
    caja.innerHTML = piezasEstado.textoActivo
      ? ''
      : '<p class="pantalla-texto">Nadie tiene productos publicados en esta categoría todavía.</p>';
    return;
  }
  caja.innerHTML =
    piezasEstado.items
      .map((item) => htmlTarjetaProducto(item, { nombreContacto: item.nombreContacto || item.nombre }))
      .join('') +
    htmlConteoMas({
      mostrados: piezasEstado.items.length,
      total: piezasEstado.total,
      hayMas: piezasEstado.hayMas,
      cargando: piezasEstado.cargando,
      attrMas: 'data-piezas-mas',
    });
}

async function cargarPiezasPagina(reset) {
  const api = window.GeomotorCatalogoMaqueta;
  if (!api || typeof api.cargarProductosCategoria !== 'function') {
    const caja = document.querySelector('[data-lista-productos]');
    if (caja) {
      caja.innerHTML =
        '<p class="pantalla-texto">No se cargó el cliente de catálogo. Recarga la página.</p>';
    }
    return;
  }
  if (reset) {
    piezasEstado.items = [];
    piezasEstado.total = null;
    piezasEstado.hayMas = false;
  }
  const token = ++piezasEstado.token;
  piezasEstado.cargando = true;
  renderListaPiezas();
  const res = await api.cargarProductosCategoria(
    piezasEstado.categoria.nombre,
    piezasEstado.esMoto,
    piezasEstado.foto || piezasEstado.categoria.foto,
    reset ? 0 : piezasEstado.items.length,
    piezasEstado.textoActivo || ''
  );
  if (token !== piezasEstado.token) return;
  piezasEstado.cargando = false;
  if (!res.ok) {
    const caja = document.querySelector('[data-lista-productos]');
    if (caja) {
      caja.innerHTML = `<p class="pantalla-texto">${escapeHtml(res.error || 'No se pudo cargar el catálogo.')}</p>`;
    }
    return;
  }
  piezasEstado.items = reset ? res.items : piezasEstado.items.concat(res.items || []);
  if (reset && res.total != null) piezasEstado.total = res.total;
  piezasEstado.hayMas = !!res.hayMas;
  renderListaPiezas();
}

async function pintarPiezas() {
  const esMoto = consultaPiezas().get('desde') === 'moto';
  const categoria = categoriaPiezas();
  const destino = esMoto ? '#motos' : '#carros';
  const etiquetaSeccion = esMoto ? 'Motos' : 'Carros';
  document.querySelectorAll('[data-piezas-volver]').forEach((volver) => {
    volver.href = destino;
    volver.textContent = `← Volver a ${etiquetaSeccion}`;
  });
  document.querySelectorAll('[data-piezas-titulo]').forEach((nodo) => {
    nodo.textContent = categoria.nombre;
  });

  const inputRefine = document.querySelector('[data-piezas-texto]');
  const limpiar = document.querySelector('[data-piezas-limpiar]');
  const msg = document.querySelector('[data-piezas-msg]');
  if (inputRefine) {
    inputRefine.value = '';
    inputRefine.placeholder = esMoto
      ? 'Ej: cadena yamaha, pastilla freno…'
      : 'Ej: amortiguador delantero corolla…';
  }
  if (limpiar) {
    limpiar.hidden = true;
    limpiar.textContent = `Ver todos en ${categoria.nombre}`;
  }
  if (msg) {
    msg.hidden = true;
    msg.textContent = '';
  }

  piezasEstado.categoria = categoria;
  piezasEstado.esMoto = esMoto;
  piezasEstado.foto = categoria.foto || '';
  piezasEstado.textoActivo = '';
  await cargarPiezasPagina(true);
}

async function buscarPiezasRefine(textoOverride) {
  const input = document.querySelector('[data-piezas-texto]');
  const msg = document.querySelector('[data-piezas-msg]');
  const limpiar = document.querySelector('[data-piezas-limpiar]');
  const btn = document.querySelector('[data-piezas-buscar]');
  const texto =
    textoOverride !== undefined ? String(textoOverride).trim() : (input?.value || '').trim();
  if (texto && !consultaBusquedaOk(texto)) {
    if (msg) {
      msg.hidden = false;
      msg.textContent = 'Escribe al menos una palabra clave de 2 caracteres o más.';
    }
    return;
  }
  if (input && textoOverride !== undefined) input.value = texto;
  if (msg) {
    msg.hidden = true;
    msg.textContent = '';
  }
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Buscando…';
  }
  piezasEstado.textoActivo = texto;
  if (limpiar) {
    limpiar.hidden = !texto;
    if (piezasEstado.categoria) limpiar.textContent = `Ver todos en ${piezasEstado.categoria.nombre}`;
  }
  await cargarPiezasPagina(true);
  if (btn) {
    btn.disabled = false;
    btn.textContent = 'Buscar';
  }
  if (!piezasEstado.items.length && msg) {
    msg.hidden = false;
    msg.textContent = texto
      ? `No hay repuestos en «${piezasEstado.categoria?.nombre || 'esta categoría'}» que coincidan con «${texto}». Prueba otras palabras clave.`
      : 'No hay repuestos registrados en esta categoría por el momento.';
  }
}

const ICONO_COMPARTIR = `
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
  </svg>`;

/** Misma ficha accordion que en producción / listado de piezas. */
function htmlTarjetaProducto(item, { nombreContacto, km = '1,2 km' } = {}) {
  const contacto = escapeHtml(nombreContacto || item.nombre);
  const nombre = escapeHtml(item.nombre);
  const vehiculo = escapeHtml(item.vehiculo || '');
  const detalle = escapeHtml(item.detalle || '');
  const precio = escapeHtml(item.precio || '');
  const productoId = escapeHtml(item.id || '');
  const vertical = normalizarVerticalCompartir(
    item.vertical ||
      (piezasEstado?.esMoto || consultaPiezas?.()?.get?.('desde') === 'moto' ? 'moto' : 'auto')
  );
  const fotos = (item.fotos && item.fotos.length ? item.fotos : [item.foto]).filter(Boolean);
  const foto = escapeHtml(fotos[0] || '');
  const avisos = (item.avisos || [])
    .map((aviso) => {
      const esOferta = item.oferta && aviso === 'Oferta';
      return `<em class="aviso${esOferta ? ' aviso-oferta' : ''}">${escapeHtml(aviso)}</em>`;
    })
    .join('');
  const thumbs = fotos
    .map(
      (src, i) =>
        `<button type="button" class="producto-thumb${i === 0 ? ' activa' : ''}" data-producto-thumb aria-label="Foto ${i + 1} de ${fotos.length}" data-foto-src="${escapeHtml(src)}"><img src="${escapeHtml(src)}" alt="" /></button>`
    )
    .join('');
  return `
    <article class="producto" data-id="${productoId}" data-vertical="${vertical}">
      <button type="button" class="producto-resumen" aria-expanded="false">
        <img src="${foto}" alt="" />
        <span>
          ${avisos}
          <strong>${nombre}</strong>
          <small>${vehiculo}</small>
        </span>
      </button>
      <div class="producto-pie">
        <p class="precio">${precio}</p>
        <button type="button" class="btn-compartir" aria-label="Compartir por WhatsApp" title="Compartir">${ICONO_COMPARTIR}</button>
      </div>
      <div class="producto-expandida">
        <div class="producto-cabecera">
          <img src="${foto}" alt="" />
          <div class="producto-cabecera-texto">
            ${avisos}
            <strong>${nombre}</strong>
            <p class="precio precio-inline">${precio}</p>
          </div>
          <button type="button" class="btn-contraer" data-contraer>Contraer</button>
        </div>
        <div class="producto-panel">
          <h5>Fotos del producto</h5>
          <div class="producto-galeria${fotos.length <= 1 ? ' producto-galeria--sin-thumbs' : ''}">
            <div class="producto-galeria-vista">
              <button type="button" class="producto-galeria-vista-btn" data-ampliar-foto aria-label="Ver foto de ${nombre} a pantalla completa">
                <img class="producto-galeria-vista-img" src="${foto}" alt="Vista de ${nombre}" />
              </button>
            </div>
            <div class="producto-galeria-info">
              <p class="etiqueta">Descripción del artículo</p>
              <p class="producto-galeria-vehiculo">${vehiculo}</p>
              <p class="producto-galeria-desc">${detalle}</p>
            </div>
            <div class="producto-galeria-thumbs">
              ${thumbs}
            </div>
          </div>
          <p class="pista">Estimado comprador, desde Geomotor te sugerimos que confirmes la disponibilidad del artículo a través de WhatsApp. Recuerda que todas las tiendas venden por otros medios.</p>
          <div class="producto-panel-acciones">
            <button type="button" class="btn btn-solido" data-contactar
              data-nombre="${contacto}"
              data-rif="${escapeHtml(item.rif || '')}"
              data-producto="${nombre}"
              data-detalle="${detalle}"
              data-direccion="${escapeHtml(item.direccion || '')}"
              data-telefono="${escapeHtml(item.telefono || '')}"
              data-telefono-2="${escapeHtml(item.telefono_2 || '')}"
              data-telefono-3="${escapeHtml(item.telefono_3 || '')}"
              data-telefono-4="${escapeHtml(item.telefono_4 || '')}"
              data-lat="${item.lat != null ? item.lat : ''}"
              data-lng="${item.lng != null ? item.lng : ''}"
              data-km="${escapeHtml(km)}">Contactar vendedor</button>
            <button type="button" class="btn-compartir" aria-label="Compartir por WhatsApp" title="Compartir">${ICONO_COMPARTIR}</button>
          </div>
        </div>
      </div>
    </article>`;
}


function fotosDeTarjetaProducto(tarjeta) {
  if (!tarjeta) return [];
  const thumbs = [...tarjeta.querySelectorAll('[data-producto-thumb]')];
  if (thumbs.length) {
    return thumbs
      .map((btn) => btn.dataset.fotoSrc || btn.querySelector('img')?.getAttribute('src') || '')
      .filter(Boolean);
  }
  const vista = tarjeta.querySelector('.producto-galeria-vista-img')?.getAttribute('src');
  return vista ? [vista] : [];
}

function activarFotoProducto(tarjeta, src, thumbBtn) {
  if (!tarjeta || !src) return;
  const img = tarjeta.querySelector('.producto-galeria-vista-img');
  if (img) img.src = src;
  const cabecera = tarjeta.querySelector('.producto-cabecera > img');
  if (cabecera) cabecera.src = src;
  tarjeta.querySelectorAll('[data-producto-thumb]').forEach((btn) => {
    btn.classList.toggle('activa', btn === thumbBtn || (btn.dataset.fotoSrc || '') === src);
  });
}

const visorFotoEstado = { fotos: [], indice: 0, abierto: false };

function asegurarVisorFotoDom() {
  let root = document.querySelector('[data-visor-foto]');
  if (root) return root;
  root = document.createElement('div');
  root.className = 'visor-foto-producto';
  root.hidden = true;
  root.dataset.visorFoto = '';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Foto ampliada del producto');
  root.innerHTML = `
    <div class="visor-foto-producto-panel" data-visor-panel>
      <div class="visor-foto-producto-barra">
        <span class="visor-foto-producto-contador" data-visor-contador></span>
        <button type="button" class="visor-foto-producto-cerrar" data-visor-cerrar>Cerrar</button>
      </div>
      <div class="visor-foto-producto-escena">
        <button type="button" class="visor-foto-producto-nav visor-foto-producto-nav--prev" data-visor-prev aria-label="Foto anterior">‹</button>
        <img class="visor-foto-producto-img" data-visor-img alt="" width="1600" height="1600" decoding="async" />
        <button type="button" class="visor-foto-producto-nav visor-foto-producto-nav--next" data-visor-next aria-label="Foto siguiente">›</button>
      </div>
    </div>`;
  document.body.appendChild(root);
  root.addEventListener('click', (evento) => {
    if (evento.target === root || evento.target.closest('[data-visor-cerrar]')) {
      cerrarVisorFotoProducto();
      return;
    }
    if (evento.target.closest('[data-visor-prev]')) {
      evento.stopPropagation();
      moverVisorFoto(-1);
      return;
    }
    if (evento.target.closest('[data-visor-next]')) {
      evento.stopPropagation();
      moverVisorFoto(1);
    }
  });
  return root;
}

function pintarVisorFotoProducto() {
  const root = asegurarVisorFotoDom();
  const { fotos, indice } = visorFotoEstado;
  const img = root.querySelector('[data-visor-img]');
  const contador = root.querySelector('[data-visor-contador]');
  const prev = root.querySelector('[data-visor-prev]');
  const next = root.querySelector('[data-visor-next]');
  const hayVarias = fotos.length > 1;
  if (img) {
    img.src = fotos[indice] || fotos[0] || '';
    img.alt = 'Foto ampliada del producto';
  }
  if (contador) contador.textContent = hayVarias ? `${indice + 1} / ${fotos.length}` : '';
  if (prev) prev.hidden = !hayVarias;
  if (next) next.hidden = !hayVarias;
}

function abrirVisorFotoProducto(fotos, indiceInicial) {
  const lista = (fotos || []).filter(Boolean);
  if (!lista.length) return;
  visorFotoEstado.fotos = lista;
  visorFotoEstado.indice = Math.min(Math.max(0, indiceInicial || 0), lista.length - 1);
  visorFotoEstado.abierto = true;
  const root = asegurarVisorFotoDom();
  pintarVisorFotoProducto();
  root.hidden = false;
  document.body.style.overflow = 'hidden';
}

function cerrarVisorFotoProducto() {
  if (!visorFotoEstado.abierto) return;
  visorFotoEstado.abierto = false;
  const root = document.querySelector('[data-visor-foto]');
  if (root) root.hidden = true;
  document.body.style.overflow = '';
}

function moverVisorFoto(delta) {
  const n = visorFotoEstado.fotos.length;
  if (n < 2) return;
  visorFotoEstado.indice = (visorFotoEstado.indice + delta + n) % n;
  pintarVisorFotoProducto();
}

document.addEventListener('keydown', (evento) => {
  if (!visorFotoEstado.abierto) return;
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarVisorFotoProducto();
    return;
  }
  if (evento.key === 'ArrowLeft') {
    evento.preventDefault();
    moverVisorFoto(-1);
  } else if (evento.key === 'ArrowRight') {
    evento.preventDefault();
    moverVisorFoto(1);
  }
});

function manejarClickListaProductos(evento) {
  const thumb = evento.target.closest('[data-producto-thumb]');
  if (thumb) {
    evento.preventDefault();
    evento.stopPropagation();
    const tarjeta = thumb.closest('.producto');
    const src = thumb.dataset.fotoSrc || thumb.querySelector('img')?.getAttribute('src') || '';
    activarFotoProducto(tarjeta, src, thumb);
    return;
  }
  const ampliar = evento.target.closest('[data-ampliar-foto]');
  if (ampliar) {
    evento.preventDefault();
    evento.stopPropagation();
    const tarjeta = ampliar.closest('.producto');
    const fotos = fotosDeTarjetaProducto(tarjeta);
    const actual = tarjeta?.querySelector('.producto-galeria-vista-img')?.getAttribute('src') || '';
    const indice = Math.max(0, fotos.indexOf(actual));
    abrirVisorFotoProducto(fotos, indice >= 0 ? indice : 0);
    return;
  }
  const contactar = evento.target.closest('[data-contactar]');
  if (contactar) {
    const latRaw = contactar.dataset.lat;
    const lngRaw = contactar.dataset.lng;
    abrirFichaNegocio({
      tipo: 'vendedor',
      nombre: contactar.dataset.nombre,
      rif: contactar.dataset.rif || '',
      productoNombre: contactar.dataset.producto || '',
      detalle: contactar.dataset.detalle || '',
      direccion: contactar.dataset.direccion || '',
      telefono: contactar.dataset.telefono || '',
      telefono_2: contactar.dataset.telefono2 || '',
      telefono_3: contactar.dataset.telefono3 || '',
      telefono_4: contactar.dataset.telefono4 || '',
      lat: latRaw !== '' && latRaw != null ? Number(latRaw) : null,
      lng: lngRaw !== '' && lngRaw != null ? Number(lngRaw) : null,
      km: contactar.dataset.km || '1,2 km',
    });
    return;
  }
  const contraer = evento.target.closest('[data-contraer]');
  if (contraer) {
    const tarjeta = contraer.closest('.producto');
    if (!tarjeta) return;
    tarjeta.classList.remove('abierta');
    const boton = tarjeta.querySelector('.producto-resumen');
    if (boton) boton.setAttribute('aria-expanded', 'false');
    return;
  }
  const compartir = evento.target.closest('.btn-compartir');
  if (compartir) {
    evento.preventDefault();
    evento.stopPropagation();
    // Los botones del mostrador (admin/vendedor) tienen su propio handler.
    if (
      compartir.hasAttribute('data-mostrador-compartir') ||
      compartir.hasAttribute('data-vend-mostrador-compartir') ||
      compartir.hasAttribute('data-mostrador-compartir-fila')
    ) {
      return;
    }
    const tarjeta = compartir.closest('.producto');
    const nombre =
      tarjeta?.querySelector('.producto-resumen strong')?.textContent?.trim() || 'este repuesto';
    const id = tarjeta?.dataset.id?.trim() || '';
    if (!id) {
      console.warn('[Geomotor] Compartir repuesto sin id; no se abre WhatsApp.');
      return;
    }
    const vertical = normalizarVerticalCompartir(tarjeta?.dataset.vertical);
    abrirWhatsappCompartir(mensajeCompartirRepuesto(nombre, urlPublicaRepuesto(id, vertical)));
    return;
  }
  const resumen = evento.target.closest('.producto-resumen');
  if (!resumen) return;
  const tarjeta = resumen.closest('.producto');
  const yaAbierta = tarjeta.classList.contains('abierta');
  const raiz = evento.currentTarget;
  raiz.querySelectorAll('.producto.abierta').forEach((otra) => {
    if (otra === tarjeta) return;
    otra.classList.remove('abierta');
    const boton = otra.querySelector('.producto-resumen');
    if (boton) boton.setAttribute('aria-expanded', 'false');
  });
  if (yaAbierta) {
    tarjeta.classList.remove('abierta');
    resumen.setAttribute('aria-expanded', 'false');
    return;
  }
  tarjeta.classList.add('abierta');
  resumen.setAttribute('aria-expanded', 'true');
}

function mostrarVista() {
  const vista = vistaActual();
  if (vista === 'piezas') void pintarPiezas();
  if (vista === 'talleres') asegurarMapaTalleres();
  if (vista === 'gruas') asegurarMapaGruas();
  document.querySelector('[data-cortina]').hidden = true;
  document.querySelector('[data-capa-guia]').hidden = true;
  document.querySelector('[data-capa-zona]').hidden = true;
  const capaTienda = document.querySelector('[data-capa-tienda]');
  if (capaTienda) capaTienda.hidden = true;
  const capaBusca = document.querySelector('[data-capa-busca]');
  if (capaBusca) capaBusca.hidden = true;
  document.body.style.overflow = '';
  document.querySelector('[data-capa-pub]').hidden = true;
  document.body.dataset.vista = vista;
  document.querySelectorAll('main [data-vista]').forEach((nodo) => {
    nodo.hidden = nodo.dataset.vista !== vista;
  });
  const hash = hashId();
  const marcado = hash === 'contacto' ? 'contacto' : vista;
  document.querySelectorAll('[data-nav]').forEach((enlace) => {
    enlace.classList.toggle('activo', enlace.dataset.nav === marcado);
  });
  // Pie de categorías: fijo en móvil en inicio + carros/motos/talleres/grúas (+ piezas).
  const pieCats = document.querySelector('[data-pie-categorias]');
  const vistasConPie = new Set(['inicio', 'carros', 'motos', 'talleres', 'gruas', 'piezas']);
  const mostrarPie = vistasConPie.has(vista);
  if (pieCats) pieCats.hidden = !mostrarPie;
  document.body.classList.toggle('con-pie-categorias', mostrarPie);
  let pieActivo = marcado;
  if (vista === 'piezas') {
    pieActivo = consultaPiezas().get('desde') === 'moto' ? 'motos' : 'carros';
  }
  document.querySelectorAll('[data-pie-cat]').forEach((enlace) => {
    enlace.classList.toggle('activo', enlace.dataset.pieCat === pieActivo);
  });
  const menu = document.getElementById('menu');
  const boton = document.querySelector('.menu-btn');
  menu.classList.remove('abierto');
  boton.setAttribute('aria-expanded', 'false');
  if (vista === 'panel') aplicarRol();
  if (location.hash === '#contacto' || location.hash === '#ventajas') {
    document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.scrollTo(0, 0);
  }
}

function aplicarRol() {
  const consulta = location.hash.includes('?') ? location.hash.slice(location.hash.indexOf('?') + 1) : '';
  const pedido = new URLSearchParams(consulta).get('rol');
  const perfil = window.__geomotorPerfilMaqueta;
  const rolSesion = perfil?.rol;
  let rol =
    ['vendedor', 'taller', 'grua', 'admin'].includes(pedido)
      ? pedido
      : ['vendedor', 'taller', 'grua', 'admin'].includes(rolSesion)
        ? rolSesion
        : 'vendedor';
  // La UI demo permite ?rol=admin, pero sin rol admin real no hay que disparar RPCs
  // (Supabase responde «No autorizado» y parecía «sesión caducada»).
  if (rol === 'admin' && rolSesion && rolSesion !== 'admin') {
    rol = rolSesion;
    const destino = `#panel?rol=${encodeURIComponent(rolSesion)}`;
    if (location.hash !== destino) {
      history.replaceState(null, '', `${location.pathname}${location.search}${destino}`);
    }
  }
  document.querySelectorAll('[data-rol]').forEach((bloque) => {
    bloque.hidden = bloque.dataset.rol !== rol;
  });
  document.querySelectorAll('[data-rol-link]').forEach((enlace) => {
    enlace.classList.toggle('activo', enlace.dataset.rolLink === rol);
  });
  if (perfil && perfil.rol === rol) pintarPanelCabezaConSesion(perfil);
  if (rol === 'vendedor') {
    void sincronizarPanelVendedorSiAplica(perfil);
  }
  if (rol === 'admin') {
    void sincronizarPanelAdminSiAplica(perfil);
  }
}

pintarCategorias('carros', CATEGORIAS_CARROS);
pintarCategorias('motos', CATEGORIAS_MOTOS);
pintarEspecialidades();
pintarTiposGrua();
VISTAS.filter((v) => v !== 'inicio').forEach(aplicarFiltro);

document.querySelectorAll('[data-filtro]').forEach((control) => {
  control.addEventListener('input', () => aplicarFiltro(control.dataset.filtro));
  control.addEventListener('change', () => aplicarFiltro(control.dataset.filtro));
});

document.querySelectorAll('[data-pastillas]').forEach((grupo) => {
  grupo.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    if (!boton) return;
    grupo.querySelectorAll('button').forEach((b) => b.classList.remove('activa'));
    boton.classList.add('activa');
    aplicarFiltro(grupo.dataset.pastillas);
  });
});

document.querySelector('[data-piezas-buscar]')?.addEventListener('click', () => {
  void buscarPiezasRefine();
});
document.querySelector('[data-piezas-limpiar]')?.addEventListener('click', () => {
  void buscarPiezasRefine('');
});
document.querySelector('[data-piezas-texto]')?.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Enter') return;
  evento.preventDefault();
  void buscarPiezasRefine();
});

/* --- BusquedaRepuestos (compact + overlay), paridad con producción --- */
const SUGERENCIAS_TAM = 20;
const buscaEstado = {
  vertical: 'auto',
  items: [],
  total: null,
  hayMas: false,
  cargando: false,
  token: 0,
  textoEjecutado: '',
  textoUsado: '',
  userLoc: null,
  sugerencias: {
    auto: { items: [], total: null, hayMas: false, token: 0, indice: -1, timer: null },
    moto: { items: [], total: null, hayMas: false, token: 0, indice: -1, timer: null },
    full: { items: [], total: null, hayMas: false, token: 0, indice: -1, timer: null },
  },
};

function resaltarCoincidenciaBusca(texto, query) {
  const t = String(texto || '');
  const q = String(query || '').trim();
  if (!q || q.length < 2) return escapeHtml(t);
  const i = t.toLocaleLowerCase('es').indexOf(q.toLocaleLowerCase('es'));
  if (i < 0) return escapeHtml(t);
  return (
    escapeHtml(t.slice(0, i)) +
    `<mark class="busqueda-repuestos-sugerencia-match">${escapeHtml(t.slice(i, i + q.length))}</mark>` +
    escapeHtml(t.slice(i + q.length))
  );
}

function mostrarMsgBuscaCompact(vertical, texto) {
  const msg = document.querySelector(`[data-busca-msg="${vertical}"]`);
  if (!msg) return;
  if (!texto) {
    msg.hidden = true;
    msg.textContent = '';
    return;
  }
  msg.hidden = false;
  msg.textContent = texto;
}

function cerrarSugerenciasBusca(clave) {
  const box = document.querySelector(`[data-busca-sugerencias="${clave}"]`);
  const input = document.querySelector(
    clave === 'full' ? '[data-busca-full-input]' : `[data-busca-input="${clave}"]`
  );
  const st = buscaEstado.sugerencias[clave];
  if (st) st.indice = -1;
  if (box) box.hidden = true;
  if (input) input.setAttribute('aria-expanded', 'false');
}

function pintarSugerenciasBusca(clave, query) {
  const st = buscaEstado.sugerencias[clave];
  const box = document.querySelector(`[data-busca-sugerencias="${clave}"]`);
  const lista = box?.querySelector('ul');
  const mas = document.querySelector(`[data-busca-sugerencias-mas="${clave}"]`);
  const input = document.querySelector(
    clave === 'full' ? '[data-busca-full-input]' : `[data-busca-input="${clave}"]`
  );
  if (!box || !lista || !st) return;
  if (!st.items.length) {
    box.hidden = true;
    if (input) input.setAttribute('aria-expanded', 'false');
    return;
  }
  lista.innerHTML = st.items
    .map((s, idx) => {
      const activa = idx === st.indice ? ' activa' : '';
      const detalle = s.detalle
        ? `<span class="busqueda-repuestos-sugerencia-detalle">${escapeHtml(s.detalle)}</span>`
        : '';
      return `<li role="presentation"><button type="button" id="sugerencia-repuesto-${clave}-${idx}" role="option" aria-selected="${
        idx === st.indice ? 'true' : 'false'
      }" class="busqueda-repuestos-sugerencia-item${activa}" data-busca-sug-item="${clave}" data-idx="${idx}">
        <span class="busqueda-repuestos-sugerencia-nombre">${resaltarCoincidenciaBusca(s.nombre, query)}</span>
        ${detalle}
      </button></li>`;
    })
    .join('');
  if (mas) {
    const cifra =
      st.total != null
        ? `<span>${st.items.length}/${st.total}</span>`
        : st.hayMas
          ? `<span>${st.items.length}/…</span>`
          : `<span>${st.items.length}</span>`;
    mas.innerHTML = st.hayMas
      ? `${cifra}<button type="button" class="busqueda-repuestos-sugerencias-mas-btn" data-busca-sug-mas="${clave}">Cargar 20 más</button>`
      : cifra;
    mas.hidden = false;
  }
  box.hidden = false;
  if (input) input.setAttribute('aria-expanded', 'true');
}

async function cargarSugerenciasBusca(clave, append) {
  const st = buscaEstado.sugerencias[clave];
  const input = document.querySelector(
    clave === 'full' ? '[data-busca-full-input]' : `[data-busca-input="${clave}"]`
  );
  const texto = (input?.value || '').trim();
  if (texto.length < 2) {
    st.items = [];
    st.hayMas = false;
    st.total = null;
    cerrarSugerenciasBusca(clave);
    return;
  }
  if (
    !append &&
    clave === 'full' &&
    texto === buscaEstado.textoEjecutado.trim() &&
    buscaEstado.items.length > 0
  ) {
    st.items = [];
    cerrarSugerenciasBusca(clave);
    return;
  }
  const api = window.GeomotorCatalogoMaqueta;
  if (!api?.sugerenciasProductos) return;
  const vertical = clave === 'moto' ? 'moto' : clave === 'auto' ? 'auto' : buscaEstado.vertical;
  const token = ++st.token;
  const offset = append ? st.items.length : 0;
  const res = await api.sugerenciasProductos({
    vertical,
    texto,
    offset,
    limit: SUGERENCIAS_TAM,
  });
  if (token !== st.token) return;
  if (!res.ok) return;
  st.items = append ? st.items.concat(res.items || []) : res.items || [];
  st.hayMas = !!res.hayMas;
  if (!append && res.total != null) st.total = res.total;
  st.indice = -1;
  pintarSugerenciasBusca(clave, texto);
}

function programarSugerenciasBusca(clave) {
  const st = buscaEstado.sugerencias[clave];
  if (!st) return;
  if (st.timer) clearTimeout(st.timer);
  st.timer = setTimeout(() => {
    st.timer = null;
    void cargarSugerenciasBusca(clave, false);
  }, 220);
}

function pedirGpsBusca() {
  if (buscaEstado.userLoc || !navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      buscaEstado.userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (buscaEstado.items.length && window.GeomotorGuiaMaqueta?.ordenarPorCercania) {
        buscaEstado.items = window.GeomotorGuiaMaqueta.ordenarPorCercania(
          buscaEstado.items,
          buscaEstado.userLoc
        );
        renderResultadosBuscaFull();
      }
    },
    () => {},
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function renderResultadosBuscaFull() {
  const caja = document.querySelector('[data-busca-full-lista]');
  const bloque = document.querySelector('[data-busca-full-resultados]');
  const titulo = document.querySelector('[data-busca-full-titulo-res]');
  if (!caja || !bloque) return;
  if (!buscaEstado.items.length) {
    bloque.hidden = true;
    caja.innerHTML = '';
    return;
  }
  bloque.hidden = false;
  if (titulo) {
    titulo.textContent =
      buscaEstado.total != null ? 'Resultados' : `Resultados (${buscaEstado.items.length})`;
  }
  caja.innerHTML =
    buscaEstado.items
      .map((item) => htmlTarjetaProducto(item, { nombreContacto: item.nombreContacto || item.nombre }))
      .join('') +
    htmlConteoMas({
      mostrados: buscaEstado.items.length,
      total: buscaEstado.total,
      hayMas: buscaEstado.hayMas,
      cargando: buscaEstado.cargando,
      attrMas: 'data-busca-full-mas',
    });
}

function setMsgBuscaFull(texto, aviso) {
  const msg = document.querySelector('[data-busca-full-msg]');
  if (!msg) return;
  if (!texto) {
    msg.hidden = true;
    msg.textContent = '';
    msg.classList.toggle('aviso', false);
    return;
  }
  msg.hidden = false;
  msg.textContent = texto;
  msg.classList.toggle('aviso', !!aviso);
}

async function ejecutarBusquedaFull(textoOverride) {
  const input = document.querySelector('[data-busca-full-input]');
  const btn = document.querySelector('[data-busca-full-lanzar]');
  const intro = document.querySelector('[data-busca-full-intro]');
  const texto =
    textoOverride !== undefined ? String(textoOverride).trim() : (input?.value || '').trim();
  if (!texto) {
    setMsgBuscaFull('Escribe qué repuesto buscas (marca, modelo o año pueden ir en el texto).', true);
    return;
  }
  if (!consultaBusquedaOk(texto)) {
    setMsgBuscaFull('Escribe al menos una palabra clave de 2 caracteres o más.', true);
    return;
  }
  if (input) input.value = texto;
  const api = window.GeomotorCatalogoMaqueta;
  if (!api?.buscarProductosTexto) {
    setMsgBuscaFull('No se cargó el cliente de catálogo. Recarga la página.', true);
    return;
  }
  const token = ++buscaEstado.token;
  buscaEstado.cargando = true;
  buscaEstado.items = [];
  buscaEstado.hayMas = false;
  buscaEstado.total = null;
  buscaEstado.textoEjecutado = texto;
  if (intro) intro.hidden = true;
  setMsgBuscaFull('Buscando…', true);
  if (btn) btn.disabled = true;
  cerrarSugerenciasBusca('full');
  renderResultadosBuscaFull();
  pedirGpsBusca();

  const res = await api.buscarProductosTexto({
    vertical: buscaEstado.vertical,
    texto,
    offset: 0,
  });
  if (token !== buscaEstado.token) return;
  buscaEstado.cargando = false;
  if (btn) btn.disabled = false;
  if (!res.ok) {
    setMsgBuscaFull(res.error || 'No se pudo completar la búsqueda.', true);
    renderResultadosBuscaFull();
    return;
  }
  let items = res.items || [];
  if (buscaEstado.userLoc && window.GeomotorGuiaMaqueta?.ordenarPorCercania) {
    items = window.GeomotorGuiaMaqueta.ordenarPorCercania(items, buscaEstado.userLoc);
  }
  buscaEstado.items = items;
  buscaEstado.total = res.total;
  buscaEstado.hayMas = !!res.hayMas;
  buscaEstado.textoUsado = res.textoUsado || texto;
  if (!items.length) {
    setMsgBuscaFull('No hay repuestos que coincidan con tu búsqueda.', true);
  } else if (res.nota) {
    setMsgBuscaFull(res.nota, false);
  } else {
    setMsgBuscaFull('');
  }
  renderResultadosBuscaFull();
}

async function cargarMasBuscaFull() {
  if (!buscaEstado.hayMas || buscaEstado.cargando) return;
  const api = window.GeomotorCatalogoMaqueta;
  if (!api?.buscarProductosTexto) return;
  buscaEstado.cargando = true;
  renderResultadosBuscaFull();
  const res = await api.buscarProductosTexto({
    vertical: buscaEstado.vertical,
    texto: buscaEstado.textoUsado || buscaEstado.textoEjecutado,
    offset: buscaEstado.items.length,
  });
  buscaEstado.cargando = false;
  if (!res.ok) {
    setMsgBuscaFull(res.error || 'No se pudieron cargar más resultados.', true);
    renderResultadosBuscaFull();
    return;
  }
  let chunk = res.items || [];
  if (buscaEstado.userLoc && window.GeomotorGuiaMaqueta?.ordenarPorCercania) {
    chunk = window.GeomotorGuiaMaqueta.ordenarPorCercania(chunk, buscaEstado.userLoc);
  }
  buscaEstado.items = buscaEstado.items.concat(chunk);
  buscaEstado.hayMas = !!res.hayMas;
  renderResultadosBuscaFull();
}

function abrirCapaBusca(texto, vertical) {
  buscaEstado.vertical = vertical === 'moto' ? 'moto' : 'auto';
  const capa = document.querySelector('[data-capa-busca]');
  const input = document.querySelector('[data-busca-full-input]');
  const intro = document.querySelector('[data-busca-full-intro]');
  if (!capa) return;
  if (input) {
    input.value = texto || '';
    input.placeholder =
      buscaEstado.vertical === 'moto'
        ? 'Ej: kit de frenos, cadena, batería, espejo, casco…'
        : 'Ej: bomba de gasolina, sensor de oxígeno, pastillas de freno...';
  }
  if (intro) intro.hidden = Boolean(texto && String(texto).trim());
  capa.hidden = false;
  document.body.style.overflow = 'hidden';
  cerrarSugerenciasBusca('auto');
  cerrarSugerenciasBusca('moto');
  if (texto && String(texto).trim()) void ejecutarBusquedaFull(String(texto).trim());
  else {
    buscaEstado.items = [];
    buscaEstado.textoEjecutado = '';
    setMsgBuscaFull('');
    renderResultadosBuscaFull();
    input?.focus();
  }
}

function cerrarCapaBusca() {
  const capa = document.querySelector('[data-capa-busca]');
  if (capa) capa.hidden = true;
  if (document.querySelector('[data-capa-guia]')?.hidden !== false &&
      document.querySelector('[data-capa-zona]')?.hidden !== false) {
    document.body.style.overflow = '';
  }
  cerrarSugerenciasBusca('full');
  buscaEstado.token += 1;
}

function lanzarDesdeCompacto(vertical) {
  const input = document.querySelector(`[data-busca-input="${vertical}"]`);
  const st = buscaEstado.sugerencias[vertical];
  const desdeSug =
    st && st.indice >= 0 && st.items[st.indice] ? st.items[st.indice].nombre : null;
  const texto = (desdeSug || input?.value || '').trim();
  if (!texto) {
    mostrarMsgBuscaCompact(vertical, 'Escribe qué repuesto buscas.');
    return;
  }
  mostrarMsgBuscaCompact(vertical, '');
  abrirCapaBusca(texto, vertical);
}

['auto', 'moto', 'full'].forEach((clave) => {
  const inputSel = clave === 'full' ? '[data-busca-full-input]' : `[data-busca-input="${clave}"]`;
  const input = document.querySelector(inputSel);
  if (!input) return;
  input.addEventListener('input', () => {
    if (clave !== 'full') mostrarMsgBuscaCompact(clave, '');
    programarSugerenciasBusca(clave);
  });
  input.addEventListener('focus', () => {
    const st = buscaEstado.sugerencias[clave];
    if ((input.value || '').trim().length >= 2 && st?.items?.length) {
      pintarSugerenciasBusca(clave, input.value.trim());
    }
  });
  input.addEventListener('keydown', (evento) => {
    const st = buscaEstado.sugerencias[clave];
    if (evento.key === 'Escape') {
      cerrarSugerenciasBusca(clave);
      return;
    }
    if (evento.key === 'ArrowDown' && st?.items?.length) {
      evento.preventDefault();
      st.indice = st.indice < st.items.length - 1 ? st.indice + 1 : 0;
      pintarSugerenciasBusca(clave, input.value.trim());
      return;
    }
    if (evento.key === 'ArrowUp' && st?.items?.length) {
      evento.preventDefault();
      st.indice = st.indice > 0 ? st.indice - 1 : st.items.length - 1;
      pintarSugerenciasBusca(clave, input.value.trim());
      return;
    }
    if (evento.key !== 'Enter') return;
    evento.preventDefault();
    if (clave === 'full') {
      const desdeSug =
        st && st.indice >= 0 && st.items[st.indice] ? st.items[st.indice].nombre : null;
      void ejecutarBusquedaFull(desdeSug || undefined);
      return;
    }
    lanzarDesdeCompacto(clave);
  });
});

document.querySelectorAll('[data-busca-lanzar]').forEach((btn) => {
  btn.addEventListener('click', () => lanzarDesdeCompacto(btn.getAttribute('data-busca-lanzar')));
});
document.querySelector('[data-busca-full-lanzar]')?.addEventListener('click', () => {
  void ejecutarBusquedaFull();
});
document.querySelector('[data-cerrar-busca]')?.addEventListener('click', cerrarCapaBusca);
document.querySelector('[data-capa-busca]')?.addEventListener('click', (evento) => {
  if (evento.target === evento.currentTarget) cerrarCapaBusca();
});
function onSugerenciaPointer(clave, evento) {
  const sug = evento.target.closest(`[data-busca-sug-item="${clave}"]`);
  if (sug) {
    evento.preventDefault();
    const idx = Number(sug.getAttribute('data-idx'));
    const item = buscaEstado.sugerencias[clave].items[idx];
    if (!item) return;
    if (clave === 'full') void ejecutarBusquedaFull(item.nombre);
    else abrirCapaBusca(item.nombre, clave);
    return;
  }
  if (evento.target.closest(`[data-busca-sug-mas="${clave}"]`)) {
    evento.preventDefault();
    void cargarSugerenciasBusca(clave, true);
  }
}

['auto', 'moto'].forEach((clave) => {
  const wrap = document.querySelector(`[data-busca-wrap="${clave}"]`);
  wrap?.addEventListener('mousedown', (evento) => onSugerenciaPointer(clave, evento));
});
document.querySelector('[data-busca-wrap="full"]')?.addEventListener('mousedown', (evento) => {
  onSugerenciaPointer('full', evento);
});

document.addEventListener('mousedown', (evento) => {
  ['auto', 'moto', 'full'].forEach((clave) => {
    const wrap = document.querySelector(`[data-busca-wrap="${clave}"]`);
    if (wrap && !wrap.contains(evento.target)) cerrarSugerenciasBusca(clave);
  });
});

document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape') return;
  const capa = document.querySelector('[data-capa-busca]');
  if (capa && !capa.hidden) cerrarCapaBusca();
});

document.querySelector('.galeria')?.addEventListener('click', (evento) => {
  const tarjeta = evento.target.closest('[data-cat-mas]');
  if (!tarjeta) return;
  evento.preventDefault();
  // Igual que Landing.tsx: ir a carros + abrir categoría (aquí: piezas?cat=… con catálogo real).
  const cat = String(tarjeta.getAttribute('data-cat-mas') || '').trim();
  if (!cat) return;
  location.hash = `piezas?cat=${encodeURIComponent(cat)}`;
});

document.querySelector('.menu-btn').addEventListener('click', () => {
  const menu = document.getElementById('menu');
  const abierto = menu.classList.toggle('abierto');
  document.querySelector('.menu-btn').setAttribute('aria-expanded', abierto ? 'true' : 'false');
});

document.querySelectorAll('[data-ver-clave]').forEach((boton) => {
  boton.addEventListener('click', () => {
    const campo = boton.parentElement.querySelector('input');
    const visible = campo.type === 'text';
    campo.type = visible ? 'password' : 'text';
    boton.textContent = visible ? 'Mostrar' : 'Ocultar';
  });
});

function pasoAcceso(raiz, nombre) {
  raiz.querySelectorAll('[data-paso]').forEach((paso) => {
    paso.hidden = paso.dataset.paso !== nombre;
  });
}

document.querySelector('[data-vista="sesion"]').addEventListener('click', (evento) => {
  const destino = evento.target.closest('[data-ir-paso]');
  if (!destino) return;
  pasoAcceso(evento.currentTarget, destino.dataset.irPaso);
});

document.querySelector('[data-vista="registro"]').addEventListener('click', (evento) => {
  const persona = evento.target.closest('[data-persona]');
  if (persona) {
    persona.parentElement.querySelectorAll('button').forEach((boton) => boton.classList.remove('activo'));
    persona.classList.add('activo');
    return;
  }
  const tipo = evento.target.closest('[data-tipo]');
  if (tipo) {
    const etiqueta = tipo.dataset.tipo;
    const clave =
      etiqueta === 'Taller' ? 'taller' : etiqueta === 'Grúa' ? 'grua' : 'vendedor';
    evento.currentTarget.querySelector('[data-tipo-elegido]').textContent = etiqueta.toLowerCase();
    evento.currentTarget.querySelector('[data-extra-taller]').hidden = clave !== 'taller';
    evento.currentTarget.querySelector('[data-extra-grua]').hidden = clave !== 'grua';
    const formReg = document.getElementById('form-registro');
    if (formReg) formReg.dataset.tipoCuenta = clave;
    const vertWrap = evento.currentTarget.querySelector('[data-reg-vertical-wrap]');
    if (vertWrap) vertWrap.hidden = clave === 'grua';
    if (clave === 'taller') {
      const vert = formReg?.querySelector('[data-reg-vertical]')?.value || 'auto';
      pintarChipsEspecialidadTaller(vert);
    }
    pasoAcceso(evento.currentTarget, 'datos');
    return;
  }
  const destino = evento.target.closest('[data-ir-paso]');
  if (destino) pasoAcceso(evento.currentTarget, destino.dataset.irPaso);
});

/** Códigos VE (paridad FormRegistro / BloqueTelefonoRegistro). */
const TEL_MOVIL = [
  { codigo: '0412', hint: 'Digitel' },
  { codigo: '0422', hint: 'Digitel' },
  { codigo: '0414', hint: 'Movistar' },
  { codigo: '0416', hint: 'Movilnet' },
  { codigo: '0424', hint: 'Movistar' },
  { codigo: '0426', hint: 'Movilnet' },
];
const TEL_FIJO = [
  { codigo: '0212', hint: 'Caracas' },
  { codigo: '0241', hint: 'Valencia' },
  { codigo: '0261', hint: 'Maracaibo' },
  { codigo: '0251', hint: 'Barquisimeto' },
  { codigo: '0243', hint: 'Maracay' },
  { codigo: '0281', hint: 'Barcelona' },
  { codigo: '0291', hint: 'Maturín' },
  { codigo: '0276', hint: 'San Cristóbal' },
  { codigo: '0242', hint: 'Puerto Cabello' },
  { codigo: '0287', hint: 'Ciudad Guayana' },
];

function pintarOpcionesTel(select, lista, codigoActual) {
  if (!select) return;
  const elegido =
    lista.some((item) => item.codigo === codigoActual) ? codigoActual : lista[0].codigo;
  select.innerHTML = lista
    .map(
      (item) =>
        `<option value="${item.codigo}" data-hint="${escapeHtml(item.hint)}"${
          item.codigo === elegido ? ' selected' : ''
        }>${item.codigo}</option>`
    )
    .join('');
}

function actualizarVistaTel(bloque) {
  const select = bloque.querySelector('[data-tel-codigo]');
  const resto = bloque.querySelector('[data-tel-resto]');
  const hint = bloque.querySelector('[data-tel-hint]');
  const preview = bloque.querySelector('[data-tel-preview]');
  const opcion = select?.selectedOptions?.[0];
  const digitos = String(resto?.value || '').replace(/\D/g, '').slice(0, 7);
  if (resto && resto.value !== digitos) resto.value = digitos;
  if (hint) {
    const texto = opcion?.dataset?.hint || '';
    const fijo = bloque.querySelector('[data-tel-tipo="fijo"]')?.classList.contains('activo');
    hint.textContent = texto ? (fijo ? `Ciudad: ${texto}` : texto) : '';
  }
  if (preview) {
    if (digitos) {
      preview.textContent = `Se verá como: ${select.value}-${digitos}`;
      preview.classList.remove('tel-preview--vacio');
    } else {
      preview.textContent = bloque.dataset.telRequerido === '1' ? 'Se verá como: —' : 'Opcional';
      preview.classList.add('tel-preview--vacio');
    }
  }
}

function inicializarBloquesTelefono(raiz) {
  (raiz || document).querySelectorAll('[data-tel-bloque]').forEach((bloque) => {
    if (bloque.dataset.telListo === '1') return;
    bloque.dataset.telListo = '1';
    const select = bloque.querySelector('[data-tel-codigo]');
    pintarOpcionesTel(select, TEL_MOVIL);
    actualizarVistaTel(bloque);

    bloque.querySelector('.tel-tipo')?.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-tel-tipo]');
      if (!boton) return;
      bloque.querySelectorAll('[data-tel-tipo]').forEach((b) => b.classList.remove('activo'));
      boton.classList.add('activo');
      pintarOpcionesTel(select, boton.dataset.telTipo === 'fijo' ? TEL_FIJO : TEL_MOVIL);
      actualizarVistaTel(bloque);
    });
    select?.addEventListener('change', () => actualizarVistaTel(bloque));
    const resto = bloque.querySelector('[data-tel-resto]');
    resto?.addEventListener('input', () => actualizarVistaTel(bloque));
    resto?.addEventListener('focus', () => {
      try {
        resto.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } catch (_) {
        /* ignore */
      }
    });
  });
}

function parseCoordReg(valor) {
  const n = parseFloat(String(valor || '').replace(',', '.').trim());
  return Number.isFinite(n) ? n : null;
}

function actualizarMapaRegistro() {
  const caja = document.querySelector('[data-reg-ubicacion]');
  if (!caja) return;
  const latEl = caja.querySelector('[data-reg-lat]');
  const lngEl = caja.querySelector('[data-reg-lng]');
  const frame = caja.querySelector('[data-reg-mapa]');
  const txt = caja.querySelector('[data-reg-coords-txt]');
  const lat = parseCoordReg(latEl?.value);
  const lng = parseCoordReg(lngEl?.value);
  const ok =
    lat != null &&
    lng != null &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    !(lat === 0 && lng === 0);
  if (frame) {
    if (ok) {
      frame.src = `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}&z=17&hl=es&output=embed`;
    } else {
      frame.src = 'https://maps.google.com/maps?q=8.0,-66.0&z=6&hl=es&output=embed';
    }
  }
  if (txt) {
    txt.textContent = ok
      ? `Punto del negocio: ${lat.toFixed(6)}, ${lng.toFixed(6)}`
      : 'Coloca el punto de tu negocio en Venezuela';
  }
}

function mensajeGpsRegistro(texto, ok) {
  const msg = document.querySelector('[data-reg-gps-msg]');
  if (!msg) return;
  if (!texto) {
    msg.hidden = true;
    msg.textContent = '';
    msg.classList.remove('ok');
    return;
  }
  msg.hidden = false;
  msg.textContent = texto;
  msg.classList.toggle('ok', !!ok);
}

function inicializarUbicacionRegistro() {
  const caja = document.querySelector('[data-reg-ubicacion]');
  if (!caja || caja.dataset.regListo === '1') return;
  caja.dataset.regListo = '1';
  const latEl = caja.querySelector('[data-reg-lat]');
  const lngEl = caja.querySelector('[data-reg-lng]');
  const boton = caja.querySelector('[data-reg-gps]');
  const alCambiar = () => actualizarMapaRegistro();
  latEl?.addEventListener('change', alCambiar);
  lngEl?.addEventListener('change', alCambiar);
  latEl?.addEventListener('blur', alCambiar);
  lngEl?.addEventListener('blur', alCambiar);
  boton?.addEventListener('click', () => {
    if (!navigator.geolocation) {
      mensajeGpsRegistro('Tu navegador no soporta geolocalización. Escribe las coordenadas a mano.', false);
      return;
    }
    boton.disabled = true;
    const etiqueta = boton.textContent;
    boton.textContent = 'Obteniendo ubicación…';
    mensajeGpsRegistro('Estamos obteniendo tu ubicación actual, espera unos segundos.', false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        boton.disabled = false;
        boton.textContent = etiqueta;
        if (latEl) latEl.value = pos.coords.latitude.toFixed(6);
        if (lngEl) lngEl.value = pos.coords.longitude.toFixed(6);
        actualizarMapaRegistro();
        mensajeGpsRegistro('Ubicación capturada. Verifica que el punto coincida con tu negocio.', true);
      },
      () => {
        boton.disabled = false;
        boton.textContent = etiqueta;
        mensajeGpsRegistro(
          'No se pudo obtener la ubicación. Permite el GPS o escribe latitud y longitud a mano.',
          false
        );
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  });
  actualizarMapaRegistro();
}

inicializarBloquesTelefono(document.querySelector('[data-vista="registro"]'));
inicializarUbicacionRegistro();

function alAbrirCategoria(lista, desde) {
  document.querySelector(`[data-lista="${lista}"]`).addEventListener('click', (evento) => {
    const ficha = evento.target.closest('.ficha-categoria');
    if (!ficha) return;
    const nombre = ficha.querySelector('h3').textContent.trim();
    const extra = desde ? `&desde=${desde}` : '';
    location.hash = `piezas?cat=${encodeURIComponent(nombre)}${extra}`;
  });
}

alAbrirCategoria('carros');
alAbrirCategoria('motos', 'moto');

function alAbrirEspecialidad(lista) {
  document.querySelector(`[data-lista="${lista}"]`)?.addEventListener('click', (evento) => {
    const ficha = evento.target.closest('.ficha-chica');
    if (!ficha) return;
    const nombre = ficha.querySelector('h3')?.textContent.trim();
    if (!nombre) return;
    void abrirListadoEspecialidad(
      nombre,
      ficha.dataset.espTipo || (lista === 'gruas' ? 'grua' : 'taller')
    );
  });
}

alAbrirEspecialidad('talleres');
alAbrirEspecialidad('gruas');

document.querySelectorAll('[data-cerrar-esp]').forEach((boton) => {
  boton.addEventListener('click', () => {
    const capa = document.querySelector('[data-capa-esp]');
    if (capa) capa.hidden = true;
  });
});
document.querySelector('[data-capa-esp]')?.addEventListener('click', (evento) => {
  if (evento.target === evento.currentTarget) evento.currentTarget.hidden = true;
});

document.addEventListener('click', (evento) => {
  const negocio = evento.target.closest('[data-abrir-negocio]');
  if (!negocio) return;
  const latRaw = negocio.dataset.lat;
  const lngRaw = negocio.dataset.lng;
  abrirFichaNegocio({
    tipo: negocio.dataset.tipo || 'taller',
    nombre: negocio.dataset.nombre,
    detalle: negocio.dataset.detalle,
    rif: negocio.dataset.rif || '',
    direccion: negocio.dataset.direccion || '',
    telefono: negocio.dataset.telefono || '',
    telefono_2: negocio.dataset.telefono2 || '',
    telefono_3: negocio.dataset.telefono3 || '',
    telefono_4: negocio.dataset.telefono4 || '',
    lat: latRaw !== '' && latRaw != null ? Number(latRaw) : null,
    lng: lngRaw !== '' && lngRaw != null ? Number(lngRaw) : null,
    km: negocio.dataset.km,
  });
});

function enlazarListaProductos(selector, onMas) {
  const caja = document.querySelector(selector);
  if (!caja) return;
  caja.addEventListener('click', (evento) => {
    if (onMas && onMas(evento)) return;
    manejarClickListaProductos(evento);
  });
  caja.addEventListener('mouseover', (evento) => {
    const thumb = evento.target.closest('[data-producto-thumb]');
    if (!thumb || !caja.contains(thumb)) return;
    const tarjeta = thumb.closest('.producto');
    const src = thumb.dataset.fotoSrc || thumb.querySelector('img')?.getAttribute('src') || '';
    activarFotoProducto(tarjeta, src, thumb);
  });
  caja.addEventListener('focusin', (evento) => {
    const thumb = evento.target.closest('[data-producto-thumb]');
    if (!thumb || !caja.contains(thumb)) return;
    const tarjeta = thumb.closest('.producto');
    const src = thumb.dataset.fotoSrc || thumb.querySelector('img')?.getAttribute('src') || '';
    activarFotoProducto(tarjeta, src, thumb);
  });
}

enlazarListaProductos('[data-lista-productos]', (evento) => {
  if (!evento.target.closest('[data-piezas-mas]')) return false;
  evento.preventDefault();
  if (!piezasEstado.cargando && piezasEstado.hayMas) void cargarPiezasPagina(false);
  return true;
});
enlazarListaProductos('[data-busca-full-lista]', (evento) => {
  if (!evento.target.closest('[data-busca-full-mas]')) return false;
  evento.preventDefault();
  void cargarMasBuscaFull();
  return true;
});
enlazarListaProductos('[data-tienda-lista]', (evento) => {
  if (!evento.target.closest('[data-tienda-mas]')) return false;
  evento.preventDefault();
  if (!tiendaEstado.cargando && tiendaEstado.hayMas) void cargarProductosTiendaPagina(false);
  return true;
});

document.querySelector('[data-cortina]').addEventListener('click', (evento) => {
  if (evento.target === evento.currentTarget || evento.target.closest('[data-cerrar-hoja]')) {
    evento.currentTarget.hidden = true;
  }
});

const TEXTO_POLITICA = `
  <h3>1. Objeto</h3>
  <p>Al marcar la casilla de aceptación, el usuario otorga su consentimiento expreso, libre, informado y específico para que sus datos de contacto y la información de su inventario sean publicados en el portal web y las aplicaciones de Geomotor.</p>
  <h3>2. Datos objeto de divulgación</h3>
  <p>La plataforma publicará, para conectar vendedores y compradores:</p>
  <ul>
    <li>Nombre del establecimiento o razón social.</li>
    <li>Ubicación geográfica exacta (geolocalización).</li>
    <li>Números de contacto telefónico y enlaces directos a WhatsApp.</li>
    <li>Imágenes y precios de los productos cargados por el usuario.</li>
  </ul>
  <h3>3. Finalidad</h3>
  <p>Permitir que potenciales compradores localicen el repuesto y se comuniquen directo con el usuario para concretar la transacción.</p>
  <h3>4. Responsabilidad del usuario</h3>
  <p>El usuario garantiza que la información es veraz y que tiene facultades para comercializar lo que ofrece. Geomotor actúa como conector. No responde por la calidad, la garantía ni la entrega de los productos.</p>
  <h3>5. Derechos del titular (ARCO)</h3>
  <p>El usuario puede pedir en cualquier momento la actualización, corrección o supresión de sus datos de contacto de la vista pública, escribiendo al soporte de Geomotor o dando de baja su cuenta.</p>
  <h3>6. Aceptación</h3>
  <p>Al marcar «Acepto los Términos y Condiciones y la Divulgación de Datos de Contacto», el usuario declara haber leído y aceptado este documento. Versión 2026-04-14.</p>
  <p><strong>GEOMOTOR</strong> — Conectando el mercado automotriz de Venezuela.</p>`;

const TEXTO_BAJA = `
  <h3>1. Cómo solicitarlo</h3>
  <p>Si ya no quieres estar en Geomotor, escribe desde el correo con el que te registraste a <a href="mailto:geomotorvzla@gmail.com?subject=Solicitud%20de%20eliminaci%C3%B3n%20de%20cuenta%20%E2%80%94%20Geomotor">geomotorvzla@gmail.com</a> con el asunto «Solicitud de eliminación de cuenta — Geomotor». Indica ese correo y, si puedes, el tipo de cuenta: vendedor, taller o grúa.</p>
  <h3>2. Lo que borraremos</h3>
  <p>Tras verificar tu identidad, se elimina la cuenta y el perfil público ligado a ella: ficha comercial e inventario que solo se mostraban por estar registrado. Pueden quedar datos anonimizados con fin estadístico, sin identificarte. Lo que la ley obligue a conservar, por ejemplo obligaciones tributarias, se mantiene.</p>
  <h3>3. Plazos</h3>
  <p>Confirmamos cuando el trámite está en curso. El cierre efectivo suele hacerse en un plazo de hasta <strong>30 días naturales</strong> desde la solicitud, salvo un problema técnico o un conflicto entre usuarios que haya que aclarar primero.</p>
  <h3>4. Dudas y derechos</h3>
  <p>Para rectificar datos o reclamar por el tratamiento de tu información, escribe también a <a href="mailto:geomotorvzla@gmail.com">geomotorvzla@gmail.com</a>.</p>`;

function bloquePolitica() {
  return `<details class="legal-doc" open>
    <summary>Términos y condiciones y divulgación de datos</summary>
    ${TEXTO_POLITICA}
    <p><a href="#legal-divulgacion">Abrir el documento completo</a></p>
  </details>`;
}

function bloqueBaja() {
  return `<details class="legal-doc" open>
    <summary>Cómo darte de baja si ya no quieres estar en Geomotor</summary>
    ${TEXTO_BAJA}
    <p><a href="#legal-baja">Abrir la página de eliminación de cuenta</a></p>
  </details>`;
}

function pintarLegales() {
  document.querySelectorAll('[data-legal="aceptar"]').forEach((nodo) => {
    nodo.innerHTML = `<div class="legal-bloque">
      ${bloquePolitica()}
      ${bloqueBaja()}
      <label class="check-linea">
        <input type="checkbox" required />
        <span>Acepto los <a href="#legal-divulgacion">Términos y Condiciones y la Divulgación de Datos de Contacto</a>. Declaro haber leído el documento y autorizo la publicación de mis datos e inventario según lo indicado allí.</span>
      </label>
    </div>`;
  });
  document.querySelectorAll('[data-legal="cuenta"]').forEach((nodo) => {
    nodo.innerHTML = `<div class="legal-bloque">
      ${bloquePolitica()}
      ${bloqueBaja()}
      <p class="pista">Esta cuenta ya aceptó la divulgación al registrarse. Si quieres salir, usa el correo de arriba.</p>
      <a class="btn btn-fantasma" href="mailto:geomotorvzla@gmail.com?subject=Solicitud%20de%20eliminaci%C3%B3n%20de%20cuenta%20%E2%80%94%20Geomotor">Solicitar eliminación de cuenta</a>
    </div>`;
  });
  document.querySelectorAll('[data-legal="baja"]').forEach((nodo) => {
    nodo.innerHTML = `<div class="legal-bloque">${bloqueBaja()}</div>`;
  });
  const divulgacion = document.querySelector('[data-legal-pagina="divulgacion"]');
  if (divulgacion) {
    divulgacion.innerHTML = `<a class="volver" href="#registro">← Volver al registro</a>
      <h1>Términos y condiciones de uso y autorización para el tratamiento de datos personales</h1>
      <p>El presente documento establece los términos bajo los cuales Geomotor recolecta, almacena y utiliza la información de los usuarios que se registran como vendedores o comercios.</p>
      ${TEXTO_POLITICA}`;
  }
  const baja = document.querySelector('[data-legal-pagina="baja"]');
  if (baja) {
    baja.innerHTML = `<a class="volver" href="#registro">← Volver al registro</a>
      <h1>Eliminación de cuenta y datos asociados</h1>
      <p>En Geomotor (sitio web y aplicaciones iOS y Android) puedes solicitar que eliminemos tu cuenta y los datos personales ligados a ella cuando ya no quieras usar el servicio.</p>
      ${TEXTO_BAJA}`;
  }
}

/** Lista mutable: demo al inicio; si hay sesión de vendedor se reemplaza con Supabase. */
const PUBLICACIONES = [];
window.PUBLICACIONES_MAQUETA = PUBLICACIONES;

/** Estado de paginación Editar productos (filtros ya aplicados en servidor). */
const ESTADO_PUB = { hayMas: false, pageSize: 20, cargando: false };

function notaProductos(texto, tipo) {
  const nota = document.querySelector('[data-nota="productos"]');
  if (!nota) return;
  nota.hidden = !texto;
  nota.textContent = texto || '';
  nota.classList.toggle('error', tipo === 'error');
  nota.classList.toggle('ok', tipo === 'ok');
}

function pintarPublicaciones(meta) {
  if (meta && typeof meta === 'object') {
    if (meta.hayMas != null) ESTADO_PUB.hayMas = !!meta.hayMas;
    if (meta.pageSize != null) ESTADO_PUB.pageSize = meta.pageSize;
  }
  const lista = document.querySelector('[data-lista-pub]');
  const conteo = document.querySelector('[data-conteo-pub]');
  const mas = document.querySelector('[data-pub-mas]');
  if (!lista) return;
  // Lista ya viene filtrada desde el servidor (MisProductos).
  const visibles = PUBLICACIONES;
  if (conteo) {
    const extra = ESTADO_PUB.hayMas ? '+' : '';
    conteo.textContent =
      visibles.length === 1 ? `1 publicación${extra}` : `${visibles.length} publicaciones${extra}`;
  }
  if (mas) {
    mas.hidden = !ESTADO_PUB.hayMas;
    mas.disabled = ESTADO_PUB.cargando;
    mas.textContent = ESTADO_PUB.cargando
      ? 'Cargando…'
      : `Cargar más (${ESTADO_PUB.pageSize || 20})`;
  }
  lista.innerHTML = visibles.length
    ? visibles.map((item) => `
      <article class="pub-card">
        <img src="${item.foto}" alt="" />
        <div>
          <h3>${item.nombre}</h3>
          <p>${item.codigo} · ${item.categoria} · ${item.vehiculo}</p>
          <p>${item.precio} · ${item.stock == null ? 'Sin cantidad' : `Stock ${item.stock}`} · ${item.disponibilidad}</p>
          <div class="pub-meta">
            <span class="pub-chip ${item.activo ? '' : 'pausado'}">${item.activo ? 'Activo' : 'Pausado'}</span>
            <span class="pub-chip ${item.web === 'Pendiente web' ? 'pendiente' : ''}">${item.web}</span>
            ${item.oferta ? '<span class="pub-chip oferta">OFERTA</span>' : ''}
            ${item.vencido ? '<span class="pub-chip pausado">Stock vencido</span>' : ''}
            <span class="pub-chip">Stock confirmado: ${item.confirmado}</span>
          </div>
          <div class="pub-acciones">
            <button type="button" data-abrir-pub="${item.id}">Ver detalle</button>
            <button type="button" data-accion-pub="stock" data-id="${item.id}">${item.activo ? 'Confirmar stock' : 'Activar y confirmar stock'}</button>
            <button type="button" data-accion-pub="${item.activo ? 'pausar' : 'activar'}" data-id="${item.id}">${item.activo ? 'Pausar' : 'Activar'}</button>
            <button type="button" data-accion-pub="editar" data-id="${item.id}">Editar</button>
            <button type="button" class="pub-btn-eliminar" data-accion-pub="eliminar" data-id="${item.id}">Eliminar</button>
          </div>
        </div>
      </article>`).join('')
    : '<p class="pantalla-texto">No hay publicaciones con ese filtro.</p>';
}

async function aplicarFiltrosPublicaciones(mas) {
  const api = window.GeomotorPanelVendedor;
  const q = (document.querySelector('[data-q-pub]')?.value || '').trim();
  const estado = document.querySelector('[data-estado-pub]')?.value || 'todos';
  if (!api?.aplicarFiltrosEditar) {
    pintarPublicaciones();
    return;
  }
  if (ESTADO_PUB.cargando) return;
  ESTADO_PUB.cargando = true;
  pintarPublicaciones();
  if (!mas) notaProductos('Buscando en tu catálogo…');
  try {
    const res = await api.aplicarFiltrosEditar({
      texto: q,
      estado,
      offset: mas ? PUBLICACIONES.length : 0,
    });
    if (!res.ok) {
      notaProductos(res.error || 'No se pudo cargar el catálogo.', 'error');
      if (!mas) {
        PUBLICACIONES.length = 0;
        pintarPublicaciones({ hayMas: false });
      }
      return;
    }
    notaProductos(
      q
        ? `Filtro «${q}»: ${res.acumulados || PUBLICACIONES.length} mostrado(s)${res.hayMas ? ' (hay más)' : ''}.`
        : '',
      ''
    );
    pintarPublicaciones({ hayMas: !!res.hayMas, pageSize: res.pageSize || api.pageEditar || 20 });
  } finally {
    ESTADO_PUB.cargando = false;
    pintarPublicaciones();
  }
}

function publicarPorId(id) {
  return PUBLICACIONES.find((item) => item.id === id);
}

const LIMITE_DESCRIPCION_PUB = 2000;

const CATEGORIAS_EDITAR_AUTO = [
  'Filtros', 'Frenos', 'Baterías', 'Cauchos y rines', 'Amortiguadores y suspensiones',
  'Correas y bandas', 'Bujías y encendido', 'Aceites y lubricantes', 'Luces y faros',
  'Embrague', 'Aire acondicionado Automotriz', 'Tren Delantero', 'Transmisiones',
  'Autosonido', 'Accesorios', 'Carrocería', 'Motores y componentes',
  'Sensores automotrices', 'Conectores', 'Vidrios', 'Motores a diesel y componentes',
  'Cajas y componentes', 'Componentes de tapicería', 'Componentes de puertas', 'Otros',
];

const CATEGORIAS_EDITAR_MOTO = [
  'Frenos', 'Transmisión', 'Motor', 'Aceites y lubricantes', 'Cauchos y tripas',
  'Iluminación', 'Manubrios y puños', 'Asientos y Carrocería', 'Maletas', 'Cascos y Ropa',
  'Alarmas', 'Amortiguadores', 'Bastones', 'Componentes eléctricos', 'Accesorios',
];

function escapeAttrPub(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function codigoDispDesdeItem(item) {
  const raw = item?._raw?.disponibilidad_aviso;
  if (raw === 'unica' || raw === 'pocas' || raw === 'muchas') return raw;
  const t = String(item?.disponibilidad || '').toUpperCase();
  if (t.includes('ÚNICA') || t.includes('UNICA')) return 'unica';
  if (t.includes('POCAS')) return 'pocas';
  if (t.includes('MUCHAS')) return 'muchas';
  return '';
}

function monedaDesdeItem(item) {
  const m = String(item?._raw?.moneda ?? item?.moneda ?? 'USD').trim().toUpperCase();
  return m === 'BS' || m.includes('BOLIV') || m === 'VES' ? 'BS' : 'USD';
}

function precioNumeroDesdeItem(item) {
  const n = item?._raw?.precio_usd ?? item?.precio_usd;
  if (n != null && Number.isFinite(Number(n))) return String(n);
  const txt = String(item?.precio || '').replace(/[^\d.,]/g, '');
  return txt || '';
}

function opcionesCategoriaEditar(item) {
  const vertical =
    item?._raw?.vertical === 'moto' || window.GeomotorPanelVendedor?.getVertical?.() === 'moto'
      ? 'moto'
      : 'auto';
  const lista = vertical === 'moto' ? CATEGORIAS_EDITAR_MOTO : CATEGORIAS_EDITAR_AUTO;
  const actual = String(item?.categoria || '').trim();
  const opts = [...lista];
  if (actual && !opts.includes(actual)) opts.unshift(actual);
  return opts
    .map(
      (c) =>
        `<option value="${escapeAttrPub(c)}"${c === actual ? ' selected' : ''}>${escapeAttrPub(c)}</option>`
    )
    .join('');
}

function avisoDesdeStockPub(stock) {
  if (stock <= 0) return '';
  if (stock === 1) return 'unica';
  if (stock <= 3) return 'pocas';
  if (stock >= 6) return 'muchas';
  return '';
}

function enlazarFormEditarPublicacion(form) {
  if (!form || form.dataset.editarListo === '1') return;
  form.dataset.editarListo = '1';
  const nombre = form.querySelector('[name="nombre"]');
  const stock = form.querySelector('[name="stock"]');
  const disp = form.querySelector('[name="disponibilidad"]');
  const precio = form.querySelector('[name="precio"]');
  nombre?.addEventListener('input', () => {
    const start = nombre.selectionStart;
    nombre.value = nombre.value.toLocaleUpperCase('es');
    try {
      nombre.setSelectionRange(start, start);
    } catch {
      /* ignore */
    }
  });
  precio?.addEventListener('input', () => {
    precio.value = precio.value
      .replace(/[^\d.,]/g, '')
      .replace(/([.,].*)[.,]/g, '$1')
      .replace(/^([.,])/, '0$1')
      .replace(/^(\d+)([.,]\d{0,2}).*$/, '$1$2');
  });
  stock?.addEventListener('input', () => {
    stock.value = stock.value.replace(/[^\d]/g, '');
    if (!disp) return;
    if (stock.value.trim()) {
      const n = Number.parseInt(stock.value, 10);
      const auto = Number.isFinite(n) ? avisoDesdeStockPub(n) : '';
      if (auto) disp.value = auto;
      disp.disabled = true;
    } else {
      disp.disabled = false;
    }
  });
  if (stock?.value?.trim() && disp) disp.disabled = true;
}

function abrirPublicacion(id, modo) {
  const item = publicarPorId(id);
  const capa = document.querySelector('[data-capa-pub]');
  const cuerpo = document.querySelector('[data-pub-cuerpo]');
  if (!item || !capa || !cuerpo) return;
  const editando = modo === 'editar';
  const borrando = modo === 'eliminar';
  const mon = monedaDesdeItem(item);
  const dispCode = codigoDispDesdeItem(item);
  const stockVal = item.stock == null ? '' : String(item.stock);
  const esMoto =
    item?._raw?.vertical === 'moto' || window.GeomotorPanelVendedor?.getVertical?.() === 'moto';

  // Como EditarProducto: al editar se muestra el formulario (no el detalle de lectura).
  if (editando) {
    cuerpo.innerHTML = `
      <form class="pub-editar" data-form-pub="${escapeAttrPub(item.id)}">
        <h3 class="pub-editar-titulo">${esMoto ? 'Editar repuesto (moto)' : 'Editar repuesto'}</h3>
        <label>Categoría del producto
          <select name="categoria" required>
            <option value="">Categoría del producto</option>
            ${opcionesCategoriaEditar(item)}
          </select>
        </label>
        <label>Nombre del repuesto
          <input name="nombre" type="text" value="${escapeAttrPub(item.nombre)}" required spellcheck="false" autocomplete="off" />
        </label>
        <label>Descripción del producto (máx. ${LIMITE_DESCRIPCION_PUB} caracteres)
          <textarea name="descripcion" rows="6" maxlength="${LIMITE_DESCRIPCION_PUB}" spellcheck="false">${escapeAttrPub(item.descripcion || '')}</textarea>
        </label>
        <div class="pub-editar-precio">
          <div class="pub-editar-moneda" role="group" aria-label="Moneda">
            <label class="check-linea"><input type="radio" name="moneda" value="BS"${mon === 'BS' ? ' checked' : ''} /> Bolívares (Bs)</label>
            <label class="check-linea"><input type="radio" name="moneda" value="USD"${mon === 'USD' ? ' checked' : ''} /> USD</label>
          </div>
          <label>Precio
            <input name="precio" type="text" inputmode="decimal" value="${escapeAttrPub(precioNumeroDesdeItem(item))}" required placeholder="Precio (${mon === 'BS' ? 'Bs' : 'USD'}) *" autocomplete="off" />
          </label>
        </div>
        <label>Cantidad disponible (opcional)
          <input name="stock" type="text" inputmode="numeric" value="${escapeAttrPub(stockVal)}" placeholder="Vacío = sin control · 0 = agotar/pausar · ≥1 = unidades" autocomplete="off" />
        </label>
        <p class="pantalla-texto pub-editar-ayuda">Si indicas cantidad: 1 = única, 2–3 = pocas, 6+ = muchas. Con 0 se pausa y se oculta al público.</p>
        <label>Disponibilidad en la publicación${stockVal ? ' (automática por cantidad)' : ' *'}
          <select name="disponibilidad"${stockVal ? ' disabled' : ''}>
            <option value="">Elige disponibilidad</option>
            <option value="unica"${dispCode === 'unica' ? ' selected' : ''}>ÚNICA DISPONIBLE</option>
            <option value="pocas"${dispCode === 'pocas' ? ' selected' : ''}>POCAS PIEZAS DISPONIBLES</option>
            <option value="muchas"${dispCode === 'muchas' ? ' selected' : ''}>MUCHAS DISPONIBLES</option>
          </select>
        </label>
        <label class="check-linea pub-editar-oferta">
          <input type="checkbox" name="oferta"${item.oferta ? ' checked' : ''} />
          <span>Marcar como <strong>OFERTA</strong> (se verá titilando en la búsqueda)</span>
        </label>
        <p class="form-nota" data-pub-editar-nota hidden></p>
        <div class="fila-acciones pub-editar-acciones">
          <button class="btn btn-solido" type="submit">Guardar cambios</button>
          <button class="btn btn-fantasma" type="button" data-abrir-pub="${escapeAttrPub(item.id)}">Cancelar</button>
        </div>
      </form>`;
    enlazarFormEditarPublicacion(cuerpo.querySelector('[data-form-pub]'));
    capa.hidden = false;
    return;
  }

  cuerpo.innerHTML = `
    <div class="pub-detalle" ${borrando ? 'hidden' : ''}>
      <img src="${escapeAttrPub(item.foto)}" alt="" />
      <div>
        <div class="pub-detalle-cabeza">
          <div>
            <p class="etiqueta">${escapeAttrPub(item.categoria)}</p>
            <h3>${escapeAttrPub(item.nombre)}</h3>
          </div>
          <button type="button" class="pub-detalle-x" data-cerrar-pub aria-label="Cerrar detalle">×</button>
        </div>
        <p><strong>Código:</strong> ${escapeAttrPub(item.codigo)}</p>
        <p><strong>Vehículo:</strong> ${escapeAttrPub(item.vehiculo && item.vehiculo !== '—' ? item.vehiculo : 'No especificado')}</p>
        <p><strong>Precio:</strong> ${escapeAttrPub(item.precio)}</p>
        <p><strong>Cantidad:</strong> ${item.stock == null ? 'Sin control de unidades' : escapeAttrPub(item.stock)}</p>
        <p><strong>Disponibilidad:</strong> ${escapeAttrPub(item.disponibilidad || 'Sin aviso')}</p>
        <p><strong>Oferta:</strong> ${item.oferta ? 'Sí, se muestra destacada' : 'No'}</p>
        <p><strong>Venta:</strong> ${item.activo ? 'Activo' : 'Pausado'}${item.vencido ? ' · stock vencido' : ''}</p>
        <p><strong>Web:</strong> ${escapeAttrPub(item.web)}</p>
        <p><strong>Stock confirmado:</strong> ${escapeAttrPub(item.confirmado)}</p>
        <p><strong>Descripción:</strong> ${escapeAttrPub(item.descripcion || '')}</p>
        <p><strong>Contactos de esta publicación:</strong> ${item.contactos ?? 0}</p>
      </div>
    </div>
    <div data-borrar-pub ${borrando ? '' : 'hidden'}>
      <p>¿Eliminar <strong>${escapeAttrPub(item.nombre)}</strong>? Esta acción no se puede deshacer.</p>
      <div class="fila-acciones">
        <button type="button" class="btn btn-solido" data-confirmar-borrar="${escapeAttrPub(item.id)}">Sí, eliminar</button>
        <button type="button" class="btn btn-fantasma" data-abrir-pub="${escapeAttrPub(item.id)}">Cancelar</button>
      </div>
    </div>`;
  capa.hidden = false;
}

async function aplicarAccionPublicacion(id, accion) {
  const item = publicarPorId(id);
  if (!item) return;
  if (accion === 'editar' || accion === 'eliminar') {
    abrirPublicacion(id, accion);
    return;
  }
  const api = window.GeomotorPanelVendedor;
  if (api) {
    try {
      if (accion === 'stock') {
        await api.confirmarStock(id);
        notaProductos('Stock confirmado en Supabase. La publicación vuelve a la búsqueda si estaba pausada por fecha.');
      } else if (accion === 'activar') {
        await api.setActivo(id, true);
        notaProductos('Publicación activada en Supabase.');
      } else if (accion === 'pausar') {
        await api.setActivo(id, false);
        notaProductos('Publicación pausada en Supabase (sale de la búsqueda).');
      }
      if (!document.querySelector('[data-capa-pub]').hidden) abrirPublicacion(id);
    } catch (e) {
      notaProductos(e instanceof Error ? e.message : 'No se pudo actualizar.');
    }
    return;
  }
  if (accion === 'stock' || accion === 'activar') {
    item.activo = true;
    item.vencido = false;
    item.sinFecha = false;
    item.dias = 0;
    item.confirmado = 'Hoy';
    notaProductos('Cambio solo local (sin sesión de vendedor).');
  }
  if (accion === 'pausar') {
    item.activo = false;
    notaProductos('Pausada solo en esta sesión (sin API).');
  }
  pintarPublicaciones();
  if (!document.querySelector('[data-capa-pub]').hidden) abrirPublicacion(id);
}

pintarLegales();
window.pintarPublicacionesMaqueta = pintarPublicaciones;
pintarPublicaciones();

document.querySelector('[data-filtro-publicaciones]')?.addEventListener('submit', (evento) => {
  evento.preventDefault();
  void aplicarFiltrosPublicaciones(false);
});

document.querySelector('[data-pub-mas]')?.addEventListener('click', () => {
  void aplicarFiltrosPublicaciones(true);
});

document.querySelector('[data-capa-pub]')?.addEventListener('click', (evento) => {
  const confirmarBorrar = evento.target.closest('[data-confirmar-borrar]');
  if (confirmarBorrar) {
    void (async () => {
      const id = confirmarBorrar.dataset.confirmarBorrar;
      const api = window.GeomotorPanelVendedor;
      if (api?.eliminarProducto) {
        try {
          await api.eliminarProducto(id);
          evento.currentTarget.hidden = true;
          notaProductos('Producto eliminado en Supabase.');
        } catch (e) {
          notaProductos(e instanceof Error ? e.message : 'No se pudo eliminar.');
        }
        return;
      }
      const indice = PUBLICACIONES.findIndex((item) => item.id === id);
      if (indice >= 0) PUBLICACIONES.splice(indice, 1);
      evento.currentTarget.hidden = true;
      pintarPublicaciones();
      notaProductos('Publicación eliminada solo en esta sesión (sin API).');
    })();
    return;
  }
  const accionPub = evento.target.closest('[data-accion-pub]');
  if (accionPub) {
    void aplicarAccionPublicacion(accionPub.dataset.id, accionPub.dataset.accionPub);
    return;
  }
  const abrir = evento.target.closest('[data-abrir-pub]');
  if (abrir) {
    abrirPublicacion(abrir.dataset.abrirPub);
    return;
  }
  if (evento.target === evento.currentTarget || evento.target.closest('[data-cerrar-pub]')) {
    evento.currentTarget.hidden = true;
  }
});

document.querySelector('[data-capa-pub]')?.addEventListener('submit', (evento) => {
  const formulario = evento.target.closest('[data-form-pub]');
  if (!formulario) return;
  evento.preventDefault();
  const item = publicarPorId(formulario.dataset.formPub);
  if (!item) return;
  const notaEdit = formulario.querySelector('[data-pub-editar-nota]');
  const setNotaEdit = (texto, tipo) => {
    if (!notaEdit) return;
    notaEdit.hidden = !texto;
    notaEdit.textContent = texto || '';
    notaEdit.classList.toggle('error', tipo === 'error');
    notaEdit.classList.toggle('ok', tipo === 'ok');
  };
  // Select disabled no entra en FormData: habilitarlo un instante (como producción con stock).
  const disp = formulario.querySelector('[name="disponibilidad"]');
  const dispWasDisabled = Boolean(disp?.disabled);
  if (disp && dispWasDisabled) disp.disabled = false;
  const datos = new FormData(formulario);
  if (disp && dispWasDisabled) disp.disabled = true;

  const api = window.GeomotorPanelVendedor;
  const boton = formulario.querySelector('button[type="submit"]');
  if (api?.guardarEdicionProducto) {
    void (async () => {
      if (boton) boton.disabled = true;
      setNotaEdit('Guardando cambios del repuesto…');
      try {
        await api.guardarEdicionProducto(item.id, datos);
        setNotaEdit('Repuesto actualizado correctamente.', 'ok');
        notaProductos('Cambios guardados en Supabase.', 'ok');
        abrirPublicacion(item.id);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'No se pudo guardar.';
        setNotaEdit(msg, 'error');
        notaProductos(msg, 'error');
      } finally {
        if (boton) boton.disabled = false;
      }
    })();
    return;
  }
  item.nombre = String(datos.get('nombre') || item.nombre).toLocaleUpperCase('es');
  item.categoria = String(datos.get('categoria') || item.categoria);
  const mon = String(datos.get('moneda') || 'USD').toUpperCase() === 'BS' ? 'Bs' : 'USD';
  item.precio = `${mon} ${String(datos.get('precio') || '').trim()}`;
  item.moneda = mon === 'Bs' ? 'BS' : 'USD';
  const dispVal = String(datos.get('disponibilidad') || '');
  item.disponibilidad =
    dispVal === 'unica'
      ? 'ÚNICA DISPONIBLE'
      : dispVal === 'pocas'
        ? 'POCAS PIEZAS DISPONIBLES'
        : dispVal === 'muchas'
          ? 'MUCHAS DISPONIBLES'
          : item.disponibilidad;
  item.descripcion = String(datos.get('descripcion') || item.descripcion);
  item.oferta = datos.get('oferta') === 'on';
  const crudo = String(datos.get('stock') || '').trim();
  item.stock = crudo === '' ? null : Number(crudo);
  notaProductos('Detalle actualizado en esta pantalla.');
  pintarPublicaciones();
  abrirPublicacion(item.id);
});

document.querySelector('[data-vista="panel"]').addEventListener('click', (evento) => {
  const tab = evento.target.closest('[data-tab]');
  if (tab) {
    const caja = tab.closest('[data-rol]');
    const tabId = tab.dataset.tab;
    caja.querySelectorAll('[data-tab]').forEach((boton) => {
      boton.classList.toggle('activo', boton.dataset.tab === tabId);
    });
    caja.querySelectorAll('[data-panel]').forEach((bloque) => {
      bloque.hidden = bloque.dataset.panel !== tabId;
    });
    if (caja.dataset.rol === 'admin' && tab.dataset.tab === 'apify') void prepararApifyAdmin();
    if (caja.dataset.rol === 'admin' && tab.dataset.tab === 'mostrador') void window.GeomotorPanelAdminMostrador?.prepararMostrador();
    if (caja.dataset.rol === 'admin' && tab.dataset.tab === 'descarga') void window.GeomotorPanelAdminMostrador?.prepararDescarga();
    if (caja.dataset.rol === 'admin') window.GeomotorPanelAdminOps?.abrir(tab.dataset.tab);
    if (caja.dataset.rol === 'admin') window.GeomotorPanelAdminExtras?.abrir(tab.dataset.tab);
    if (caja.dataset.rol === 'vendedor' && tab.dataset.tab === 'mostrador') {
      void window.GeomotorPanelAdminMostrador?.prepararMostradorVendedor();
    }
    if (caja.dataset.rol === 'vendedor' && tab.dataset.tab === 'fotos') {
      void window.GeomotorPanelVendedorFotos?.preparar();
    }
    return;
  }
  const kpi = evento.target.closest('[data-kpi]');
  if (kpi) {
    const panel = kpi.closest('[data-panel]');
    const detalle = panel?.querySelector('[data-kpi-detalle]');
    if (detalle) detalle.hidden = false;
    kpi.closest('.kpis')?.querySelectorAll('[data-kpi]').forEach((boton) => {
      boton.classList.toggle('activo', boton === kpi);
    });
    const id = kpi.dataset.kpiId || '';
    if (window.GeomotorPanelAdmin?.abrirDetalleKpi) {
      void window.GeomotorPanelAdmin.abrirDetalleKpi(
        id,
        kpi.dataset.kpiTitulo || '',
        kpi.dataset.kpiTexto || ''
      );
    } else if (detalle) {
      detalle.querySelector('[data-kpi-titulo-vista]').textContent = kpi.dataset.kpiTitulo;
      detalle.querySelector('[data-kpi-texto-vista]').textContent = kpi.dataset.kpiTexto;
      const tabla = detalle.querySelector('[data-kpi-tabla-vista]');
      if (tabla) tabla.innerHTML = '';
    }
    return;
  }
  const aviso = evento.target.closest('[data-cerrar-aviso]');
  if (aviso) {
    aviso.closest('[data-aviso-normas]').hidden = true;
    return;
  }
  const confirmarBorrar = evento.target.closest('[data-confirmar-borrar]');
  if (confirmarBorrar) {
    const indice = PUBLICACIONES.findIndex((item) => item.id === confirmarBorrar.dataset.confirmarBorrar);
    if (indice >= 0) PUBLICACIONES.splice(indice, 1);
    document.querySelector('[data-capa-pub]').hidden = true;
    pintarPublicaciones();
    notaProductos('Publicación eliminada de la lista.');
    return;
  }
  const abrir = evento.target.closest('[data-abrir-pub]');
  if (abrir) {
    abrirPublicacion(abrir.dataset.abrirPub);
    return;
  }
  const accionPub = evento.target.closest('[data-accion-pub]');
  if (accionPub) {
    aplicarAccionPublicacion(accionPub.dataset.id, accionPub.dataset.accionPub);
    return;
  }
  const authTodos = evento.target.closest('[data-auth-todos]');
  if (authTodos) {
    const panel = authTodos.closest('[data-panel]');
    panel.querySelectorAll('[data-fila-auth][data-pendiente]').forEach((fila) => {
      const celda = fila.querySelector('[data-estado-web]');
      if (!celda || celda.textContent.trim() !== 'Pendiente') return;
      celda.textContent = authTodos.dataset.authTodos;
      delete fila.dataset.pendiente;
    });
    const nota = panel.querySelector('.form-nota');
    if (nota) {
      nota.hidden = false;
      nota.textContent = 'Los pendientes visibles pasaron a Aprobado.';
    }
    return;
  }
  const auth = evento.target.closest('[data-auth]');
  if (auth) {
    const fila = auth.closest('[data-fila-auth]');
    const celda = fila?.querySelector('[data-estado-web]');
    if (celda) {
      celda.textContent = auth.dataset.auth;
      if (auth.dataset.auth === 'Pendiente') fila.dataset.pendiente = '1';
      else delete fila.dataset.pendiente;
    }
    const nota = auth.closest('[data-panel]')?.querySelector('.form-nota');
    if (nota) {
      nota.hidden = false;
      nota.textContent = `Esta fila queda en «${auth.dataset.auth}».`;
    }
    return;
  }
  const demo = evento.target.closest('[data-nota-demo]');
  if (demo) {
    const nota = demo.closest('[data-panel]')?.querySelector('.form-nota');
    if (nota) {
      if (demo.dataset.notaTexto) nota.textContent = demo.dataset.notaTexto;
      nota.hidden = false;
    }
  }
  if (evento.target.closest('[data-nota-fila]')) {
    evento.currentTarget.querySelector('[data-nota="productos"]').hidden = false;
  }
});

document.querySelectorAll('[data-demo-form]').forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nota = formulario.parentElement.querySelector('.form-nota') || formulario.nextElementSibling;
    if (nota) nota.hidden = false;
  });
});

function notaMaqueta(formulario, clave) {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nota = formulario.parentElement.querySelector(`[data-nota="${clave}"]`);
    if (nota) nota.hidden = false;
  });
}

/* form-recuperar y form-registro: cableados a Supabase más abajo (paridad producción). */

document.getElementById('form-publicar')?.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const form = evento.currentTarget;
  const nota = form.parentElement.querySelector('[data-nota="publicar"]');
  const api = window.GeomotorPanelVendedor;
  if (!api?.publicarDesdeForm) {
    if (nota) {
      nota.hidden = false;
      nota.textContent = 'Inicia sesión como vendedor para publicar de verdad.';
    }
    return;
  }
  if (nota) {
    nota.hidden = false;
    nota.textContent = 'Publicando en Supabase…';
    nota.classList.remove('error');
  }
  try {
    await api.publicarDesdeForm(form);
    form.reset();
    if (nota) nota.textContent = 'Producto publicado. Ya aparece en Editar productos e Inicio.';
    const tabProductos = document.querySelector('[data-rol="vendedor"] [data-tab="productos"]');
    tabProductos?.click();
  } catch (e) {
    if (nota) {
      nota.textContent = e instanceof Error ? e.message : 'No se pudo publicar.';
      nota.classList.add('error');
    }
  }
});

document.getElementById('form-perfil-vendedor')?.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const form = evento.currentTarget;
  const nota = form.parentElement.querySelector('[data-nota="perfil-vendedor"]');
  const api = window.GeomotorPanelVendedor;
  if (!api?.guardarPerfilDesdeForm) {
    if (nota) {
      nota.hidden = false;
      nota.textContent = 'Inicia sesión como vendedor para guardar el perfil.';
    }
    return;
  }
  if (nota) {
    nota.hidden = false;
    nota.textContent = 'Guardando…';
    nota.classList.remove('error');
  }
  try {
    await api.guardarPerfilDesdeForm(form);
    if (nota) nota.textContent = 'Perfil guardado en Supabase.';
    const tienda = api.getTienda?.();
    if (tienda && window.__geomotorPerfilMaqueta) {
      const nom = tienda.nombre_comercial || tienda.nombre || '';
      window.__geomotorPerfilMaqueta.subtitulo =
        (nom ? `${nom} · ` : '') + (window.__geomotorPerfilMaqueta.email || '');
      pintarPanelCabezaConSesion(window.__geomotorPerfilMaqueta);
    }
  } catch (e) {
    if (nota) {
      nota.textContent = e instanceof Error ? e.message : 'No se pudo guardar el perfil.';
      nota.classList.add('error');
    }
  }
});

async function sincronizarPanelVendedorSiAplica(perfil) {
  if (!perfil || perfil.rol !== 'vendedor') return;
  const api = window.GeomotorPanelVendedor;
  if (!api?.refrescar) return;
  // Quitar datos de maqueta de inmediato (correo/KPIs de ejemplo).
  if (typeof api.pintarCargaInicial === 'function') {
    api.pintarCargaInicial(perfil.email || '');
  }
  const res = await api.refrescar();
  const avisoInicio = document.querySelector('[data-rol="vendedor"] [data-panel="inicio"] .aviso-cuenta');
  if (!res.ok) {
    const msg = res.error || 'No se pudo cargar tu catálogo.';
    if (avisoInicio) {
      avisoInicio.textContent = msg;
      avisoInicio.classList.add('error');
    }
    const nota = document.querySelector('[data-nota="productos"]');
    if (nota) {
      nota.hidden = false;
      nota.textContent = msg;
    }
  } else {
    if (avisoInicio) avisoInicio.classList.remove('error');
    const tienda = api.getTienda?.() || res.tienda;
    const vertical = api.getVertical?.() === 'moto' ? 'motocicleta' : 'automóvil';
    const nombre = (tienda?.nombre_comercial || tienda?.nombre || '').trim();
    const pubs = res.conteos?.publicados;
    const totalTxt =
      pubs != null ? `${Number(pubs).toLocaleString('es-VE')} productos` : `${(res.items || []).length} productos`;
    if (perfil) {
      perfil.subtitulo = `${nombre || 'Tu tienda'} · catálogo de ${vertical} · ${totalTxt}`;
      pintarPanelCabezaConSesion(perfil);
    }
  }
  const panelMostrador = document.querySelector('[data-rol="vendedor"] [data-panel="mostrador"]');
  if (panelMostrador && !panelMostrador.hidden) {
    void window.GeomotorPanelAdminMostrador?.prepararMostradorVendedor();
  }
}

async function sincronizarPanelAdminSiAplica(perfil) {
  const api = window.GeomotorPanelAdmin;
  if (!api || typeof api.refrescar !== 'function') return;
  // Exige perfil admin real (JWT app_metadata.role). Sin eso no llamar RPCs.
  if (!perfil || perfil.rol !== 'admin') {
    const estado = document.querySelector('[data-admin-resumen-estado]');
    if (estado) {
      estado.hidden = false;
      estado.classList.add('error');
      estado.textContent = perfil
        ? `Esta sesión es «${perfil.rol}», no admin. Entra con una cuenta que tenga app_metadata.role = admin.`
        : 'Inicia sesión como admin para ver los indicadores reales.';
    }
    return;
  }
  void prepararApifyAdmin();
  await api.refrescar();
  window.GeomotorPanelAdminOps?.reiniciar();
  window.GeomotorPanelAdminExtras?.reiniciar();
}

function abrirVisorAdmin({ userId, vertical, nombre }) {
  const caja = document.querySelector('[data-rol="admin"]');
  if (!caja) return;
  // El visor carga el catálogo real de ese usuario (sin compartir: son enlaces del catálogo público).
  window.GeomotorPanelAdminMostrador?.abrirVisor({ userId, vertical, nombre, ocultarCompartir: true });
  caja.querySelector('[data-tab="mostrador"]')?.click();
  caja.querySelector('[data-panel="mostrador"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function quitarVitrinaDelVisorAdmin({ userId }) {
  window.GeomotorPanelAdminMostrador?.vitrinaReiniciada({ userId });
}
let apifyCargando = null;

async function prepararApifyAdmin() {
  const api = window.GeomotorPanelAdminApify;
  const raiz = document.querySelector('[data-rol="admin"] [data-apify]');
  if (!api || !raiz) return;
  api.init({
    raiz,
    onAbrirVisor: abrirVisorAdmin,
    onImportado: () => {
      window.GeomotorPanelAdminMostrador?.invalidarTiendas();
      void window.GeomotorPanelAdmin?.refrescar();
    },
    onVitrinaReiniciada: quitarVitrinaDelVisorAdmin,
  });
  const perfil = window.__geomotorPerfilMaqueta;
  if (!window.GeomotorAuthMaqueta?.leerSesion() || (perfil && perfil.rol !== 'admin')) {
    api.refrescar([], 'Inicia sesión como administrador para usar Apify con datos reales.');
    return;
  }
  if (apifyCargando) return apifyCargando;
  apifyCargando = (async () => {
    const res = await api.cargarVendedores();
    api.refrescar(res.vendedores, res.ok ? '' : res.error);
  })().finally(() => {
    apifyCargando = null;
  });
  return apifyCargando;
}

function htmlCabeceraSinSesion() {
  return `
      <a class="btn btn-fantasma" href="#sesion" data-nav="sesion">Iniciar sesión</a>
      <a class="btn btn-solido" href="#registro" data-nav="registro">Crear cuenta</a>`;
}

function htmlCabeceraConSesion(perfil) {
  const rol = perfil?.rol && perfil.rol !== 'comprador' ? perfil.rol : 'vendedor';
  const email = escapeHtml(perfil?.email || 'Cuenta');
  return `
      <span class="cabecera-sesion-email" title="${email}">${email}</span>
      <a class="btn btn-solido" href="#panel?rol=${encodeURIComponent(rol)}">Mi panel</a>
      <button type="button" class="btn btn-fantasma" data-cerrar-sesion>Cerrar sesión</button>`;
}

function pintarPanelCabezaConSesion(perfil) {
  if (!perfil || perfil.rol === 'comprador') return;
  const bloque = document.querySelector(`[data-rol="${perfil.rol}"] .panel-cabeza > div`);
  if (!bloque) return;
  const kicker = bloque.querySelector('.kicker');
  const h1 = bloque.querySelector('h1');
  const p = bloque.querySelector('p');
  if (kicker) kicker.textContent = perfil.rol === 'admin' ? 'Administración' : 'Tu cuenta';
  if (h1) h1.textContent = perfil.titulo || h1.textContent;
  if (p) p.textContent = perfil.subtitulo || p.textContent;
  const correo = document.querySelector(`[data-rol="${perfil.rol}"] .panel-correo`);
  if (correo && perfil.email) correo.textContent = perfil.email;
}

function aplicarSesionEnMaqueta(perfil) {
  const caja = document.querySelector('.cabecera-auth');
  if (!caja) return;
  if (!perfil) {
    caja.innerHTML = htmlCabeceraSinSesion();
    return;
  }
  caja.innerHTML = htmlCabeceraConSesion(perfil);
  pintarPanelCabezaConSesion(perfil);
  window.__geomotorPerfilMaqueta = perfil;
}

async function restaurarSesionMaqueta() {
  const auth = window.GeomotorAuthMaqueta;
  if (!auth?.leerSesion) return;
  let sesion = auth.leerSesion();
  if (!sesion) {
    aplicarSesionEnMaqueta(null);
    return;
  }
  // Renovar JWT solo si hace falta; si el refresh falla pero el access sigue vivo, continuar.
  if (typeof auth.asegurarSesion === 'function') {
    const viva = await auth.asegurarSesion();
    if (viva?.ok) {
      sesion = viva.session || auth.leerSesion() || sesion;
    } else if (!auth.leerSesion()?.access_token) {
      aplicarSesionEnMaqueta(null);
      const nota = document.querySelector('[data-nota="sesion"]');
      if (nota) {
        nota.hidden = false;
        nota.textContent = viva?.error || 'Tu sesión caducó. Vuelve a iniciar sesión.';
        nota.classList.add('error');
      }
      return;
    }
  }
  try {
    const perfil = await auth.resolverPerfilPanel(sesion);
    aplicarSesionEnMaqueta(perfil);
    await sincronizarPanelVendedorSiAplica(perfil);
    await sincronizarPanelAdminSiAplica(perfil);
  } catch {
    // No degradar un admin real a «vendedor» si falló una consulta de perfil.
    const esAdmin =
      typeof auth.esAdmin === 'function'
        ? auth.esAdmin(sesion.user)
        : (sesion.user?.app_metadata?.role || '').toString().toLowerCase() === 'admin';
    const perfilFallback = esAdmin
      ? {
          rol: 'admin',
          email: sesion.user?.email || '',
          titulo: 'Panel admin',
          subtitulo: (sesion.user?.email || '') + ' · control Geomotor',
        }
      : {
          rol: 'vendedor',
          email: sesion.user?.email || '',
          titulo: 'Panel',
          subtitulo: sesion.user?.email || '',
        };
    aplicarSesionEnMaqueta(perfilFallback);
    if (esAdmin) await sincronizarPanelAdminSiAplica(perfilFallback);
  }
}

document.getElementById('form-sesion').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const form = evento.currentTarget;
  const nota = form.parentElement.querySelector('[data-nota="sesion"]');
  const boton = form.querySelector('[data-entrar-real]');
  const email = String(new FormData(form).get('email') || '').trim();
  const password = String(new FormData(form).get('password') || '');
  const auth = window.GeomotorAuthMaqueta;

  if (nota) {
    nota.hidden = false;
    nota.textContent = 'Entrando…';
    nota.classList.remove('error');
  }
  if (boton) boton.disabled = true;

  if (!auth || typeof auth.signInConPassword !== 'function') {
    if (nota) nota.textContent = 'No se cargó el cliente de auth. Recarga la página.';
    if (boton) boton.disabled = false;
    return;
  }

  const resultado = await auth.signInConPassword(email, password);
  if (!resultado.ok) {
    if (nota) {
      nota.textContent =
        window.GeomotorAuthMaqueta?.mensajeErrorCorreoAuth?.(resultado.error) ||
        resultado.error ||
        'No se pudo iniciar sesión.';
      nota.classList.add('error');
    }
    if (boton) boton.disabled = false;
    return;
  }

  await asegurarNegocioTrasSesion(resultado.session);
  const perfil =
    (await auth.resolverPerfilPanel?.(resultado.session)) || resultado.perfil;
  aplicarSesionEnMaqueta(perfil);

  if (perfil?.rol === 'comprador') {
    if (nota) {
      nota.textContent =
        'Sesión iniciada, pero esta cuenta no tiene tienda, taller o grúa asociada.';
      nota.classList.remove('error');
    }
    if (boton) boton.disabled = false;
    location.hash = '#inicio';
    return;
  }

  if (nota) nota.textContent = 'Listo. Cargando tu panel…';
  await sincronizarPanelVendedorSiAplica(perfil);
  await sincronizarPanelAdminSiAplica(perfil);
  location.hash = `#panel?rol=${encodeURIComponent(perfil.rol)}`;
  if (boton) boton.disabled = false;
});

document.querySelector('[data-aviso="sesion"]').addEventListener('click', () => {
  const nota = document.querySelector('[data-nota="sesion"]');
  if (nota) {
    nota.hidden = false;
    nota.textContent =
      'El acceso con Google aún no está disponible. Entra con correo y contraseña.';
  }
});

document.querySelector('.cabecera-auth')?.addEventListener('click', (evento) => {
  const btn = evento.target.closest('[data-cerrar-sesion]');
  if (!btn) return;
  window.GeomotorAuthMaqueta?.cerrarSesion();
  window.__geomotorPerfilMaqueta = null;
  window.GeomotorPanelAdminApify?.refrescar([], 'Inicia sesión como administrador para usar Apify con datos reales.');
  window.GeomotorPanelAdminMostrador?.limpiar();
  window.GeomotorPanelAdminOps?.reiniciar();
  window.GeomotorPanelAdminExtras?.reiniciar();
  aplicarSesionEnMaqueta(null);
  location.hash = '#inicio';
});

void restaurarSesionMaqueta();

document.getElementById('form-contacto').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const datos = new FormData(evento.currentTarget);
  const nombre = String(datos.get('nombre') || '').trim();
  const correo = String(datos.get('correo') || '').trim();
  const mensaje = String(datos.get('mensaje') || '').trim();
  const texto = `Mi nombre es ${nombre}, mi correo es ${correo} y me comunico por ${mensaje}`;
  document.getElementById('form-nota').hidden = false;
  window.open(wa(texto), '_blank', 'noopener');
});

const ESTADOS_VENEZUELA = ['Distrito Capital','Amazonas','Anzoátegui','Apure','Aragua','Barinas','Bolívar','Carabobo','Cojedes','Delta Amacuro','Falcón','Guárico','La Guaira','Lara','Mérida','Miranda','Monagas','Nueva Esparta','Portuguesa','Sucre','Táchira','Trujillo','Yaracuy','Zulia'];
const CIUDADES_POR_ESTADO = {
  'Distrito Capital': ['Caracas'],
  Amazonas: ['Puerto Ayacucho', 'San Carlos de Río Negro', 'Maroa'],
  Anzoátegui: ['Barcelona', 'Puerto La Cruz', 'Lechería', 'El Tigre', 'Anaco'],
  Apure: ['San Fernando de Apure', 'Guasdualito', 'Biruaca'],
  Aragua: ['Maracay', 'Turmero', 'La Victoria', 'Cagua', 'Villa de Cura'],
  Barinas: ['Barinas', 'Socopó', 'Barinitas'],
  Bolívar: ['Ciudad Guayana', 'Ciudad Bolívar', 'Upata'],
  Carabobo: ['Valencia', 'Puerto Cabello', 'Guacara', 'Naguanagua', 'San Diego'],
  Cojedes: ['San Carlos', 'Tinaquillo', 'Tinaco'],
  'Delta Amacuro': ['Tucupita', 'Pedernales'],
  Falcón: ['Coro', 'Punto Fijo', 'Tucacas'],
  Guárico: ['San Juan de los Morros', 'Calabozo', 'Valle de La Pascua'],
  'La Guaira': ['La Guaira', 'Catia La Mar', 'Maiquetía'],
  Lara: ['Barquisimeto', 'Carora', 'Cabudare', 'El Tocuyo'],
  Mérida: ['Mérida', 'El Vigía', 'Ejido'],
  Miranda: ['Los Teques', 'Guatire', 'Guarenas', 'Petare', 'Charallave', 'Baruta', 'Chacao', 'El Hatillo'],
  Monagas: ['Maturín', 'Punta de Mata', 'Caripe'],
  'Nueva Esparta': ['Porlamar', 'La Asunción', 'Pampatar'],
  Portuguesa: ['Guanare', 'Acarigua', 'Araure'],
  Sucre: ['Cumaná', 'Carúpano', 'Güiria'],
  Táchira: ['San Cristóbal', 'Rubio', 'Táriba', 'Ureña'],
  Trujillo: ['Valera', 'Trujillo', 'Boconó'],
  Yaracuy: ['San Felipe', 'Chivacoa', 'Yaritagua'],
  Zulia: ['Maracaibo', 'Cabimas', 'Ciudad Ojeda', 'San Francisco'],
};

const POLITICA_DIVULGACION_VERSION_MAQUETA = '2026-04-14';
const VE_LAT_MIN = 0.5;
const VE_LAT_MAX = 12.6;
const VE_LNG_MIN = -73.4;
const VE_LNG_MAX = -59.8;

/** Paridad src/data/registroVenezuela.ts (solo nombres; el listado visual usa ESPECIALIDADES_TALLER). */
const ESPECIALIDADES_TALLER_MOTO = [
  'Mecánica Ligera',
  'Mecánica Pesada',
  'Electroauto',
  'Latonería y Pintura',
];

function pintarChipsEspecialidadTaller(vertical) {
  const caja = document.querySelector('[data-reg-chips-especialidad]');
  if (!caja) return;
  const lista =
    vertical === 'moto'
      ? ESPECIALIDADES_TALLER_MOTO
      : ESPECIALIDADES_TALLER.map((item) => item.nombre);
  const previas = new Set(
    Array.from(caja.querySelectorAll('input[name="especialidad"]:checked')).map((el) => el.value)
  );
  caja.innerHTML = lista
    .map((nombre, i) => {
      const marcado = previas.size > 0 ? previas.has(nombre) : i === 0;
      return `<label><input type="checkbox" name="especialidad" value="${escapeHtml(nombre)}"${
        marcado ? ' checked' : ''
      } /> ${escapeHtml(nombre)}</label>`;
    })
    .join('');
}

function opcionesSelect(select, lista, placeholder) {
  if (!select) return;
  select.innerHTML =
    `<option value="">${placeholder}</option>` +
    lista.map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join('');
}

function inicializarSelectsRegistroUbicacion() {
  const estado = document.querySelector('[data-reg-estado]');
  const ciudad = document.querySelector('[data-reg-ciudad]');
  if (!estado || estado.dataset.listo === '1') return;
  estado.dataset.listo = '1';
  opcionesSelect(estado, ESTADOS_VENEZUELA, 'Selecciona el estado');
  opcionesSelect(ciudad, [], 'Selecciona municipio');
  ciudad.disabled = true;
  estado.addEventListener('change', () => {
    const lista = CIUDADES_POR_ESTADO[estado.value] || [];
    opcionesSelect(ciudad, lista, 'Selecciona municipio');
    ciudad.disabled = !estado.value;
  });
}

function telefonoDesdeBloque(bloque) {
  if (!bloque) return null;
  const codigo = bloque.querySelector('[data-tel-codigo]')?.value || '';
  const resto = String(bloque.querySelector('[data-tel-resto]')?.value || '').replace(/\D/g, '');
  if (!resto) return null;
  return `${codigo}${resto}`;
}

function esRestoTel7(resto) {
  return /^\d{7}$/.test(String(resto || '').replace(/\D/g, ''));
}

function esCoordVe(lat, lng) {
  if (lat == null || lng == null) return false;
  if (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001) return false;
  return lat >= VE_LAT_MIN && lat <= VE_LAT_MAX && lng >= VE_LNG_MIN && lng <= VE_LNG_MAX;
}

function mostrarNotaAcceso(selector, texto, esError) {
  const nota = document.querySelector(selector);
  if (!nota) return;
  nota.hidden = false;
  nota.textContent = texto || '';
  nota.classList.toggle('error', !!esError);
}

function valoresCheck(form, name) {
  return Array.from(form.querySelectorAll(`input[name="${name}"]:checked`)).map((el) => el.value);
}

async function asegurarNegocioTrasSesion(session) {
  const auth = window.GeomotorAuthMaqueta;
  if (!auth?.ensureNegocioDesdeMetadata || !session) return;
  try {
    await auth.ensureNegocioDesdeMetadata(session);
    if (session.access_token) {
      const perfil = await auth.resolverPerfilPanel(session);
      if (perfil) {
        aplicarSesionEnMaqueta(perfil);
        return perfil;
      }
    }
  } catch (_) {
    /* no bloquear login */
  }
  return null;
}

document.getElementById('form-recuperar')?.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const form = evento.currentTarget;
  const email = String(new FormData(form).get('email') || '').trim();
  const boton = form.querySelector('button[type="submit"]');
  const auth = window.GeomotorAuthMaqueta;
  mostrarNotaAcceso('[data-nota="recuperar"]', 'Enviando enlace…', false);
  if (boton) boton.disabled = true;
  if (!auth?.resetPasswordForEmail) {
    mostrarNotaAcceso('[data-nota="recuperar"]', 'No se cargó el cliente de auth. Recarga la página.', true);
    if (boton) boton.disabled = false;
    return;
  }
  const res = await auth.resetPasswordForEmail(email);
  if (!res.ok) {
    mostrarNotaAcceso('[data-nota="recuperar"]', res.error || 'No se pudo enviar el correo.', true);
    if (boton) boton.disabled = false;
    return;
  }
  mostrarNotaAcceso(
    '[data-nota="recuperar"]',
    'Te enviamos un enlace para restablecer tu contraseña. Revisa tu correo (y spam).',
    false
  );
  if (boton) boton.disabled = false;
});

document.getElementById('form-restablecer')?.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const form = evento.currentTarget;
  const datos = new FormData(form);
  const password = String(datos.get('password') || '');
  const password2 = String(datos.get('password2') || '');
  const boton = form.querySelector('button[type="submit"]');
  const auth = window.GeomotorAuthMaqueta;
  if (password.length < 6) {
    mostrarNotaAcceso('[data-nota="restablecer"]', 'La contraseña debe tener al menos 6 caracteres.', true);
    return;
  }
  if (password !== password2) {
    mostrarNotaAcceso('[data-nota="restablecer"]', 'Las contraseñas no coinciden.', true);
    return;
  }
  mostrarNotaAcceso('[data-nota="restablecer"]', 'Guardando…', false);
  if (boton) boton.disabled = true;
  const res = await auth.updatePassword(password);
  if (!res.ok) {
    mostrarNotaAcceso('[data-nota="restablecer"]', res.error || 'No se pudo actualizar la contraseña.', true);
    if (boton) boton.disabled = false;
    return;
  }
  mostrarNotaAcceso(
    '[data-nota="restablecer"]',
    'Contraseña actualizada. Ya puedes iniciar sesión con la nueva clave.',
    false
  );
  if (boton) boton.disabled = false;
  form.reset();
});

document.getElementById('form-registro')?.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const form = evento.currentTarget;
  const auth = window.GeomotorAuthMaqueta;
  const boton = form.querySelector('[data-reg-submit]');
  const tipo = form.dataset.tipoCuenta || 'vendedor';
  const persona =
    form.querySelector('[data-persona].activo')?.dataset.persona === 'juridico' ? 'juridico' : 'natural';
  const nombreJuridico = String(form.nombre_juridico?.value || '').trim();
  const nombreComercial = String(form.nombre_comercial?.value || '').trim();
  const email = String(form.email?.value || '').trim();
  const password = String(form.password?.value || '');
  const password2 = String(form.password2?.value || '');
  const tipoRif = String(form.tipo_rif?.value || 'J').trim();
  const numeroRif = String(form.numero_rif?.value || '').trim();
  const rif = `${tipoRif}${numeroRif}`.trim() || null;
  const vertical = String(form.vertical?.value || 'auto') === 'moto' ? 'moto' : 'auto';
  const estado = String(form.estado?.value || '').trim();
  const ciudad = String(form.ciudad?.value || '').trim();
  const lat = parseCoordReg(form.latitud?.value);
  const lng = parseCoordReg(form.longitud?.value);
  const bloques = form.querySelectorAll('[data-tel-bloque]');
  const telPrincipal = telefonoDesdeBloque(bloques[0]);
  const extras = [1, 2, 3].map((i) => telefonoDesdeBloque(bloques[i]));
  const metodos = valoresCheck(form, 'metodo_pago');
  const especialidades = valoresCheck(form, 'especialidad');
  const tiposGrua = valoresCheck(form, 'tipo_grua');
  const servicio24h = form.querySelector('input[name="servicio_24h"]')?.checked === true;
  const auxilioVial = form.querySelector('input[name="auxilio_vial"]')?.checked === true;
  const acepta = form.querySelector('input[type="checkbox"][name="acepta_politica"], input[data-acepta-politica], .check-linea input[type="checkbox"]');

  const avisar = (msg, err) => mostrarNotaAcceso('[data-nota="registro"]', msg, err);

  if (!auth?.signUp) {
    avisar('No se cargó el cliente de auth. Recarga la página.', true);
    return;
  }
  if (password.length < 6) {
    avisar('La contraseña debe tener al menos 6 caracteres.', true);
    return;
  }
  if (password !== password2) {
    avisar('Las contraseñas no coinciden.', true);
    return;
  }
  if (nombreJuridico.length < 2 && nombreComercial.length < 2) {
    avisar('Indica el nombre jurídico o comercial del negocio (mínimo 2 caracteres).', true);
    return;
  }
  if (!esRestoTel7(bloques[0]?.querySelector('[data-tel-resto]')?.value)) {
    avisar('Indica el teléfono de empresa completo (7 dígitos después del código de área).', true);
    return;
  }
  for (let i = 0; i < extras.length; i += 1) {
    const resto = bloques[i + 1]?.querySelector('[data-tel-resto]')?.value || '';
    if (String(resto).replace(/\D/g, '') && !esRestoTel7(resto)) {
      avisar(`El teléfono ${i + 2} debe tener 7 dígitos, o déjalo vacío.`, true);
      return;
    }
  }
  if (!rif || !/[a-zA-Z0-9]/.test(rif)) {
    avisar('Indica un RIF (tipo y valor alfanumérico).', true);
    return;
  }
  if (!estado) {
    avisar('Selecciona el estado.', true);
    return;
  }
  if (!ciudad) {
    avisar('Selecciona la ciudad o municipio.', true);
    return;
  }
  if (!esCoordVe(lat, lng)) {
    avisar('Indica la ubicación en el mapa o con GPS (coordenadas válidas en Venezuela; no se acepta 0,0).', true);
    return;
  }
  if (tipo === 'taller' && !especialidades.length) {
    avisar('Selecciona al menos una especialidad del taller.', true);
    return;
  }
  if (tipo === 'grua' && !tiposGrua.length) {
    avisar('Selecciona al menos un tipo de grúa o servicio.', true);
    return;
  }
  if (acepta && !acepta.checked) {
    avisar('Debes leer y aceptar la Política de divulgación de datos para completar el registro.', true);
    return;
  }

  const politica = {
    politica_divulgacion_aceptada: true,
    politica_divulgacion_version: POLITICA_DIVULGACION_VERSION_MAQUETA,
    politica_divulgacion_aceptada_en: new Date().toISOString(),
  };
  const telefonosExtraMeta = {
    telefono_2: extras[0],
    telefono_3: extras[1],
    telefono_4: extras[2],
  };
  const nombreBase = nombreJuridico || nombreComercial || 'Mi negocio';
  const comercialBase = nombreComercial || nombreJuridico || 'Mi negocio';

  let metadata = {};
  if (tipo === 'vendedor') {
    metadata = {
      tipo_cuenta: 'vendedor',
      perfil_vendedor: {
        nombre: nombreBase,
        nombre_comercial: comercialBase,
        vertical,
        rif,
        estado,
        ciudad,
        telefono: telPrincipal,
        ...telefonosExtraMeta,
        latitud: lat,
        longitud: lng,
        metodos_pago: metodos.length ? metodos : null,
        ...politica,
      },
    };
  } else if (tipo === 'taller') {
    metadata = {
      tipo_cuenta: 'taller',
      perfil_taller: {
        nombre: nombreBase,
        nombre_comercial: comercialBase,
        vertical,
        tipo_persona: persona,
        rif,
        especialidad: especialidades,
        marca_vehiculo: null,
        acerca_de: null,
        estado,
        ciudad,
        telefono: telPrincipal,
        ...telefonosExtraMeta,
        email,
        latitud: lat,
        longitud: lng,
        metodos_pago: metodos.length ? metodos : null,
        ...politica,
      },
    };
  } else {
    metadata = {
      tipo_cuenta: 'grua',
      perfil_grua: {
        nombre: nombreBase,
        nombre_comercial: comercialBase,
        tipo_persona: persona,
        rif,
        tipos: tiposGrua,
        servicio_24h: servicio24h,
        auxilio_vial: auxilioVial,
        acerca_de: null,
        estado,
        ciudad,
        telefono: telPrincipal,
        ...telefonosExtraMeta,
        email,
        latitud: lat,
        longitud: lng,
        metodos_pago: metodos.length ? metodos : null,
        ...politica,
      },
    };
  }

  avisar('Creando cuenta y enviando correo de confirmación…', false);
  if (boton) boton.disabled = true;

  const res = await auth.signUp(email, password, metadata);
  if (!res.ok) {
    avisar(res.error || 'No se pudo registrar.', true);
    if (boton) boton.disabled = false;
    return;
  }

  void auth.allowGoogleEmail?.(email);

  const sessionUserId = res.session?.user?.id || null;
  if (!sessionUserId) {
    avisar(
      'Te enviamos un correo de confirmación. Ábrelo y pulsa el enlace; luego inicia sesión con tu usuario y clave. Tu negocio se registrará automáticamente con los datos que ya ingresaste.',
      false
    );
    if (boton) boton.disabled = false;
    return;
  }

  await auth.ensureNegocioDesdeMetadata?.(res.session);
  const perfil = await auth.resolverPerfilPanel(res.session);
  if (perfil) aplicarSesionEnMaqueta(perfil);
  avisar(
    tipo === 'vendedor'
      ? 'Vendedor registrado exitosamente. Revisa tu correo si pide confirmación.'
      : tipo === 'taller'
        ? 'Taller registrado exitosamente. Revisa tu correo si pide confirmación.'
        : 'Grúa registrada exitosamente. Revisa tu correo si pide confirmación.',
    false
  );
  if (boton) boton.disabled = false;
  if (perfil && perfil.rol !== 'comprador') {
    await sincronizarPanelVendedorSiAplica(perfil);
    await sincronizarPanelAdminSiAplica(perfil);
    location.hash = `#panel?rol=${encodeURIComponent(perfil.rol)}`;
  }
});

inicializarSelectsRegistroUbicacion();
pintarChipsEspecialidadTaller(
  document.querySelector('[data-reg-vertical]')?.value || 'auto'
);
document.querySelector('[data-reg-vertical]')?.addEventListener('change', (evento) => {
  const form = document.getElementById('form-registro');
  if (form?.dataset.tipoCuenta !== 'taller') return;
  pintarChipsEspecialidadTaller(evento.currentTarget.value === 'moto' ? 'moto' : 'auto');
});

void (async function arrancarAuthCorreoMaqueta() {
  const auth = window.GeomotorAuthMaqueta;
  if (!auth?.consumirEnlaceCorreo) return;
  const enlace = await auth.consumirEnlaceCorreo();
  if (!enlace.ok) return;
  if (enlace.type === 'recovery') {
    location.hash = '#sesion';
    const raiz = document.querySelector('[data-vista="sesion"]');
    if (raiz) pasoAcceso(raiz, 'restablecer');
    mostrarNotaAcceso(
      '[data-nota="restablecer"]',
      'Enlace verificado. Escribe tu nueva contraseña.',
      false
    );
    return;
  }
  const perfilTras = await asegurarNegocioTrasSesion(enlace.session);
  if (perfilTras && perfilTras.rol && perfilTras.rol !== 'comprador') {
    await sincronizarPanelVendedorSiAplica(perfilTras);
    await sincronizarPanelAdminSiAplica(perfilTras);
    location.hash = `#panel?rol=${encodeURIComponent(perfilTras.rol)}`;
    return;
  }
  mostrarNotaAcceso(
    '[data-nota="sesion"]',
    'Correo confirmado. Ya puedes iniciar sesión con tu usuario y clave.',
    false
  );
  location.hash = '#sesion';
})();

const guiaEstado = {
  vertical: 'carros',
  userLoc: null,
  gpsPedido: false,
  topCargando: false,
  topToken: 0,
  buscaToken: 0,
  topPorPieza: {},
  resultados: [],
  relacionados: [],
  ficha: null,
};

function apiGuia() {
  return window.GeomotorGuiaMaqueta;
}

function marcasDe(vertical) {
  return apiGuia()?.marcasMap(vertical) || {};
}

function vehiculoGuiaActual() {
  return {
    marca: document.querySelector('[data-guia-marca]')?.value || '',
    modelo: document.querySelector('[data-guia-modelo]')?.value || '',
    anio: document.querySelector('[data-guia-anio]')?.value || '',
  };
}

function vehiculoGuiaListo() {
  const v = vehiculoGuiaActual();
  if (!v.marca) return false;
  const modelos = marcasDe(guiaEstado.vertical)[v.marca] || [];
  return modelos.length === 0 || Boolean(v.modelo);
}

function pedirGpsGuia() {
  if (guiaEstado.gpsPedido) return;
  guiaEstado.gpsPedido = true;
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      guiaEstado.userLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (vehiculoGuiaListo()) void refrescarTop15Guia();
      if (guiaEstado.resultados.length) {
        guiaEstado.resultados = apiGuia().ordenarPorCercania(guiaEstado.resultados, guiaEstado.userLoc);
        pintarResultadosGuia();
      }
    },
    () => {},
    { enableHighAccuracy: true }
  );
}

function htmlMiniGuia(producto) {
  const nombre = escapeHtml(producto.nombre);
  const precio = escapeHtml(producto.precio);
  const foto = escapeHtml(producto.foto || '');
  const id = escapeHtml(producto.id || '');
  const vertical = normalizarVerticalCompartir(
    producto.vertical || guiaEstado.vertical
  );
  return `<div class="guia-mini">
    <button type="button" class="mini-vend mini-vend-btn guia-mini-cuerpo" data-guia-abrir-ficha data-id="${id}">
      ${foto ? `<img src="${foto}" alt="" />` : ''}
      <span><strong>${nombre}</strong><small>${escapeHtml(producto.vehiculo || '')}</small></span>
      <em class="guia-mini-precio">${precio}</em>
    </button>
    <button type="button" class="guia-mini-compartir btn-compartir" data-guia-compartir data-id="${id}" data-nombre="${nombre}" data-vertical="${vertical}" aria-label="Compartir este repuesto por WhatsApp" title="Compartir">${ICONO_COMPARTIR}</button>
  </div>`;
}

function productoGuiaPorId(id) {
  return (
    guiaEstado.resultados.find((p) => p.id === id) ||
    guiaEstado.relacionados.find((r) => r.producto?.id === id)?.producto ||
    Object.values(guiaEstado.topPorPieza).find((p) => p?.id === id) ||
    guiaEstado.ficha
  );
}

function pintarFichaGuia(producto) {
  const caja = document.querySelector('[data-guia-ficha]');
  if (!caja) return;
  if (!producto) {
    caja.innerHTML = '';
    caja.hidden = true;
    return;
  }
  guiaEstado.ficha = producto;
  caja.hidden = false;
  const verticalGuia =
    producto.vertical === 'moto' ||
    guiaEstado.vertical === 'moto' ||
    guiaEstado.vertical === 'motos'
      ? 'moto'
      : 'auto';
  caja.innerHTML =
    htmlTarjetaProducto(
      { ...producto, vertical: verticalGuia },
      {
        nombreContacto: producto.nombreContacto,
        km: '',
      }
    ) +
    '<button type="button" class="btn-texto" data-guia-cerrar-ficha>Cerrar ficha</button>';
  const tarjeta = caja.querySelector('.producto');
  if (tarjeta) {
    tarjeta.classList.add('abierta');
    const resumen = tarjeta.querySelector('.producto-resumen');
    if (resumen) resumen.setAttribute('aria-expanded', 'true');
  }
}

function pintarResultadosGuia() {
  const caja = document.querySelector('[data-guia-cerca]');
  if (!caja) return;
  const lista = guiaEstado.resultados;
  if (!lista.length) {
    caja.innerHTML = '';
    return;
  }
  const gpsNota = guiaEstado.userLoc ? ' (más cercanos primero)' : '';
  caja.innerHTML = `
    <section class="guia-bloque">
      <h3>Resultados${gpsNota}</h3>
      <p class="guia-nota">Hasta 5 vendedores más cercanos</p>
      <div class="mini-lista">${lista.map(htmlMiniGuia).join('')}</div>
    </section>
    ${
      guiaEstado.relacionados.length
        ? `<section class="guia-bloque"><h3>Repuestos relacionados a tu búsqueda</h3><div class="mini-lista">${guiaEstado.relacionados
            .map((r) =>
              r.producto
                ? htmlMiniGuia(r.producto)
                : `<article class="mini-vend"><strong>${escapeHtml(r.etiqueta)}</strong><span class="guia-nota">Sin publicación</span></article>`
            )
            .join('')}</div></section>`
        : ''
    }`;
}

async function cargarRelacionadosGuia(pieza) {
  const api = apiGuia();
  if (!api || !pieza) {
    guiaEstado.relacionados = [];
    return;
  }
  const rel = (api.relaciones(guiaEstado.vertical)[pieza.id] || []).slice().sort((a, b) => a.prioridad - b.prioridad);
  const v = vehiculoGuiaActual();
  const bloques = await Promise.all(
    rel.map(async (sug) => {
      const destino = api.piezaPorId(sug.piezaId, guiaEstado.vertical);
      if (!destino) return null;
      const res = await api.productoMasCercanoPorPieza({
        pieza: destino,
        marca: v.marca,
        modelo: v.modelo,
        anio: v.anio,
        vertical: guiaEstado.vertical,
        userLoc: guiaEstado.userLoc,
      });
      return { etiqueta: destino.etiqueta, producto: res.producto || null };
    })
  );
  guiaEstado.relacionados = bloques.filter(Boolean);
}

async function refrescarTop15Guia() {
  const api = apiGuia();
  const caja = document.querySelector('[data-guia-top]');
  if (!api || !caja) return;
  if (!vehiculoGuiaListo()) {
    guiaEstado.topPorPieza = {};
    const esMoto = guiaEstado.vertical === 'motos';
    caja.innerHTML = `<section class="guia-bloque"><h3>Los 15 más reemplazados</h3><p class="guia-nota">${
      esMoto
        ? 'Elige marca (y modelo si está listado): se muestra un repuesto cercano de cada tipo.'
        : 'Elige marca y modelo: se muestra un repuesto cercano de cada tipo.'
    }</p></section>`;
    return;
  }
  const token = ++guiaEstado.topToken;
  guiaEstado.topCargando = true;
  caja.innerHTML =
    '<section class="guia-bloque"><h3>Los 15 más reemplazados</h3><p class="guia-nota">Buscando un repuesto cercano de cada tipo…</p></section>';
  const piezas = api.top15(guiaEstado.vertical);
  const v = vehiculoGuiaActual();
  const vacio =
    guiaEstado.vertical === 'motos' ? 'Sin publicación para esta moto' : 'Sin publicación para este vehículo';
  const resultados = await Promise.all(
    piezas.map(async (pieza) => {
      const res = await api.productoMasCercanoPorPieza({
        pieza,
        marca: v.marca,
        modelo: v.modelo,
        anio: v.anio,
        vertical: guiaEstado.vertical,
        userLoc: guiaEstado.userLoc,
      });
      return { pieza, producto: res.producto || null };
    })
  );
  if (token !== guiaEstado.topToken) return;
  guiaEstado.topCargando = false;
  const mapa = {};
  resultados.forEach((r) => {
    if (r.producto) mapa[r.pieza.id] = r.producto;
  });
  guiaEstado.topPorPieza = mapa;
  caja.innerHTML = `<section class="guia-bloque"><h3>Los 15 más reemplazados</h3><div class="top15">${resultados
    .map(({ pieza, producto }) => {
      return `<article>
        <button type="button" data-elegir-pieza="${escapeHtml(pieza.id)}" data-pieza-etiqueta="${escapeHtml(pieza.etiqueta)}">${escapeHtml(pieza.etiqueta)}</button>
        ${
          producto
            ? `<div class="guia-mini guia-mini--top15">
                <button type="button" class="guia-top15-prod guia-mini-cuerpo" data-guia-abrir-ficha data-id="${escapeHtml(producto.id)}">
                  <span class="guia-top15-nombre">${escapeHtml(producto.nombre)}</span>
                  <span class="guia-top15-precio">${escapeHtml(producto.precio)}</span>
                </button>
                <button type="button" class="guia-mini-compartir btn-compartir" data-guia-compartir data-id="${escapeHtml(producto.id)}" data-nombre="${escapeHtml(producto.nombre)}" data-vertical="${normalizarVerticalCompartir(producto.vertical || guiaEstado.vertical)}" aria-label="Compartir este repuesto por WhatsApp" title="Compartir">${ICONO_COMPARTIR}</button>
              </div>`
            : `<p class="guia-top15-vacio">${escapeHtml(vacio)}</p>`
        }
      </article>`;
    })
    .join('')}</div></section>`;
}

async function buscarGuia(texto, piezaForzada) {
  const aviso = document.querySelector('[data-guia-aviso]');
  const caja = document.querySelector('[data-guia-cerca]');
  const api = apiGuia();
  aviso.hidden = true;
  pintarFichaGuia(null);
  if (!vehiculoGuiaListo()) {
    aviso.hidden = false;
    aviso.textContent =
      guiaEstado.vertical === 'motos'
        ? 'Elige la marca. El modelo hace falta solo si esa marca tiene modelos listados.'
        : 'Elige marca y modelo.';
    caja.innerHTML = '';
    void refrescarTop15Guia();
    return;
  }
  void refrescarTop15Guia();
  const buscado = String(texto || '').trim();
  if (!piezaForzada && !buscado) {
    caja.innerHTML = '';
    guiaEstado.resultados = [];
    guiaEstado.relacionados = [];
    return;
  }
  if (!piezaForzada && !consultaBusquedaOk(buscado)) {
    aviso.hidden = false;
    aviso.textContent = 'Escribe al menos 2 letras del repuesto (sin contar “de”, “para”, etc.).';
    caja.innerHTML = '';
    return;
  }
  if (!api) {
    aviso.hidden = false;
    aviso.textContent = 'No se cargó el módulo de guía. Recarga la página.';
    return;
  }
  const token = ++guiaEstado.buscaToken;
  caja.innerHTML = '<p class="guia-nota">Buscando publicaciones reales…</p>';
  const v = vehiculoGuiaActual();
  let res;
  if (piezaForzada) {
    res = await api.buscarPorPieza({
      pieza: piezaForzada,
      marca: v.marca,
      modelo: v.modelo,
      anio: v.anio,
      vertical: guiaEstado.vertical,
      userLoc: guiaEstado.userLoc,
    });
    await cargarRelacionadosGuia(piezaForzada);
  } else {
    res = await api.buscarLibre({
      texto: buscado,
      marca: v.marca,
      modelo: v.modelo,
      anio: v.anio,
      vertical: guiaEstado.vertical,
      userLoc: guiaEstado.userLoc,
    });
    if (res.ok && !res.items.length) {
      const codigo = api.textoCodigoEnBusqueda(buscado);
      if (codigo) {
        res = await api.buscarLibre({
          texto: codigo,
          marca: '',
          modelo: '',
          anio: v.anio,
          vertical: guiaEstado.vertical,
          userLoc: guiaEstado.userLoc,
        });
      }
    }
    guiaEstado.relacionados = [];
  }
  if (token !== guiaEstado.buscaToken) return;
  if (!res.ok) {
    aviso.hidden = false;
    aviso.textContent = res.error || 'No se pudo buscar.';
    caja.innerHTML = '';
    return;
  }
  guiaEstado.resultados = res.items || [];
  if (!guiaEstado.resultados.length) {
    aviso.hidden = false;
    aviso.textContent = piezaForzada
      ? `Nadie tiene publicado «${piezaForzada.etiqueta}» para ${v.marca} ${v.modelo} todavía.`
      : `No hay publicados que coincidan con «${buscado}» para ${v.marca} ${v.modelo}.`;
  }
  pintarResultadosGuia();
}

function abrirGuia(vertical) {
  guiaEstado.vertical = vertical;
  guiaEstado.resultados = [];
  guiaEstado.relacionados = [];
  guiaEstado.topPorPieza = {};
  guiaEstado.ficha = null;
  const mapa = marcasDe(vertical);
  const marcas = Object.keys(mapa).sort((a, b) => a.localeCompare(b, 'es'));
  opciones(document.querySelector('[data-guia-marca]'), marcas, 'Selecciona');
  opciones(document.querySelector('[data-guia-modelo]'), [], 'Selecciona');
  document.querySelector('[data-guia-modelo]').disabled = true;
  document.querySelector('[data-guia-texto]').value = '';
  document.querySelector('[data-guia-texto]').placeholder =
    vertical === 'motos'
      ? 'Ej. kit de arrastre, pastillas, bujía'
      : 'Ej. pastillas, bomba de agua, kit de tiempo';
  document.querySelector('[data-guia-intro]').textContent =
    vertical === 'motos'
      ? 'Indica tu moto y el repuesto. Mostramos primero a los vendedores más cercanos (si autorizas la ubicación).'
      : 'Indica tu carro y el repuesto. Mostramos primero a los vendedores más cercanos (si autorizas la ubicación).';
  document.querySelector('[data-guia-aviso]').hidden = true;
  document.querySelector('[data-guia-cerca]').innerHTML = '';
  pintarFichaGuia(null);
  const anioSel = document.querySelector('[data-guia-anio]');
  const listaAnios = (apiGuia()?.anos() || []).map(String);
  opciones(anioSel, listaAnios, 'Cualquiera');
  void refrescarTop15Guia();
  pedirGpsGuia();
  document.querySelector('[data-capa-guia]').hidden = false;
}

const zonaEstado = {
  vertical: 'carros',
  estado: '',
  ciudad: '',
  nombre: '',
  gps: false,
  gpsCoords: null,
  gpsObteniendo: false,
  gpsError: '',
  items: [],
  total: null,
  hayMas: false,
  cargando: false,
  error: '',
  token: 0,
};

function opciones(select, valores, vacio) {
  select.innerHTML = `<option value="">${vacio}</option>` + valores.map((v) => `<option>${v}</option>`).join('');
}

/** Distancia aproximada en km (Haversine), igual que producción. */
function distanciaKmHaversine(lat1, lng1, lat2, lng2) {
  const a1 = Number(lat1);
  const o1 = Number(lng1);
  const a2 = Number(lat2);
  const o2 = Number(lng2);
  if (![a1, o1, a2, o2].every((n) => Number.isFinite(n))) return null;
  const R = 6371;
  const dLat = ((a2 - a1) * Math.PI) / 180;
  const dLon = ((o2 - o1) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((a1 * Math.PI) / 180) *
      Math.cos((a2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function formatearKm(km) {
  if (km == null || !Number.isFinite(Number(km))) return '';
  return `${Number(km).toFixed(1)} km`;
}

function listaZonaMostrar() {
  let list = [...zonaEstado.items];
  if (zonaEstado.gps && zonaEstado.gpsCoords) {
    list = list.map((v) => {
      const km = distanciaKmHaversine(
        zonaEstado.gpsCoords.lat,
        zonaEstado.gpsCoords.lng,
        v.lat,
        v.lng
      );
      return { ...v, km };
    });
    list.sort((a, b) => {
      if (a.km == null && b.km == null) return 0;
      if (a.km == null) return 1;
      if (b.km == null) return -1;
      return a.km - b.km;
    });
  }
  return list;
}

function attrEsc(valor) {
  return escapeHtml(valor == null ? '' : String(valor));
}

function pintarZona() {
  const lista = listaZonaMostrar();
  const lugar = zonaEstado.ciudad ? `${zonaEstado.ciudad}, ${zonaEstado.estado}` : zonaEstado.estado;
  const totalTxt =
    zonaEstado.total != null ? zonaEstado.total : lista.length;
  document.querySelector('[data-zona-titulo]').textContent = lugar
    ? `Vendedores en ${lugar} (${totalTxt})`
    : `Vendedores (${totalTxt})`;
  const nota = document.querySelector('[data-zona-nombre-nota]');
  if (zonaEstado.error) {
    nota.textContent = zonaEstado.error;
  } else if (zonaEstado.gpsError) {
    nota.textContent = zonaEstado.gpsError;
  } else if (zonaEstado.nombre) {
    nota.textContent = lista.length
      ? `Mostrando coincidencias para «${zonaEstado.nombre}».`
      : (zonaEstado.cargando ? '' : 'Ningún vendedor coincide con ese nombre en esta zona.');
  } else {
    nota.textContent = '';
  }
  document.querySelector('[data-zona-gps-nota]').hidden = !zonaEstado.gps;
  const gpsBtn = document.querySelector('[data-zona-gps]');
  if (zonaEstado.gpsObteniendo) gpsBtn.textContent = 'Obteniendo ubicación…';
  else gpsBtn.textContent = zonaEstado.gps ? 'Quitar orden por cercanía' : 'Ordenar por cercanía';
  gpsBtn.disabled = zonaEstado.gpsObteniendo;

  const caja = document.querySelector('[data-zona-lista]');
  if (zonaEstado.cargando && !lista.length) {
    caja.innerHTML = '<p class="guia-nota">Cargando vendedores reales…</p>';
    return;
  }
  if (!lista.length) {
    caja.innerHTML = `<p class="guia-nota">${
      zonaEstado.nombre
        ? 'No hay vendedores que coincidan con ese nombre en esta zona. Prueba otras palabras.'
        : 'No hay vendedores con ese filtro de zona. Prueba con otro estado o municipio.'
    }</p>`;
    return;
  }
  caja.innerHTML =
    lista
      .map((v) => {
        const kmTxt = zonaEstado.gps && v.km != null ? formatearKm(v.km) : '';
        const lugar = `${v.ciudad || ''}${v.ciudad && v.estado ? ', ' : ''}${v.estado || ''}`.trim();
        let metaExtra = '';
        if (kmTxt) metaExtra = `<em class="zona-card-distancia">${attrEsc(kmTxt)}</em>`;
        else if (zonaEstado.gpsObteniendo) metaExtra = '<span class="zona-card-subtitulo">Calculando distancia…</span>';
        else if (zonaEstado.gps) metaExtra = '<span class="zona-card-subtitulo">Sin ubicación en mapa</span>';
        else metaExtra = '<span class="zona-card-subtitulo">Vendedor de repuestos</span>';
        return `<article class="zona-card">
        <button type="button" class="zona-card-compartir btn-compartir" data-compartir-tienda
          data-id="${attrEsc(v.id)}"
          data-nombre="${attrEsc(v.nombre)}"
          data-vertical="${attrEsc(normalizarVerticalCompartir(zonaEstado.vertical))}"
          title="Compartir catálogo de este vendedor por WhatsApp"
          aria-label="Compartir catálogo de ${attrEsc(v.nombre)} por WhatsApp">${ICONO_COMPARTIR}</button>
        <strong>${attrEsc(v.nombre)}</strong>
        <div class="zona-card-meta">
          ${lugar ? `<span class="zona-card-ubicacion">${attrEsc(lugar)}</span>` : ''}
          ${metaExtra}
        </div>
        <div class="zona-card-botones">
          <button type="button" class="btn btn-solido zona-card-btn" data-abrir-negocio
            data-tipo="vendedor"
            data-id="${attrEsc(v.id)}"
            data-nombre="${attrEsc(v.nombre)}"
            data-rif="${attrEsc(v.rif)}"
            data-detalle="Venta de repuestos"
            data-direccion="${attrEsc(v.direccion)}"
            data-telefono="${attrEsc(v.telefono)}"
            data-telefono-2="${attrEsc(v.telefono_2 || '')}"
            data-telefono-3="${attrEsc(v.telefono_3 || '')}"
            data-telefono-4="${attrEsc(v.telefono_4 || '')}"
            data-lat="${v.lat != null ? v.lat : ''}"
            data-lng="${v.lng != null ? v.lng : ''}"
            data-km="${attrEsc(kmTxt || '')}">Contactar vendedor</button>
          <button type="button" class="btn btn-azul zona-card-btn" data-abrir-tienda
            data-id="${attrEsc(v.id)}"
            data-nombre="${attrEsc(v.nombre)}"
            data-km="${attrEsc(kmTxt || '')}">Ver productos de este vendedor</button>
        </div>
      </article>`;
      })
      .join('') +
    htmlConteoMas({
      mostrados: lista.length,
      total: zonaEstado.total,
      hayMas: zonaEstado.hayMas,
      cargando: zonaEstado.cargando,
      attrMas: 'data-zona-mas',
    })
}

async function cargarZona(reset) {
  const api = window.GeomotorCatalogoMaqueta;
  if (!api || !api.cargarVendedoresZona) {
    zonaEstado.error = 'Catálogo no disponible. Recarga la página.';
    zonaEstado.cargando = false;
    pintarZona();
    return;
  }
  if (reset) {
    zonaEstado.items = [];
    zonaEstado.total = null;
    zonaEstado.hayMas = false;
    zonaEstado.error = '';
  }
  const token = ++zonaEstado.token;
  zonaEstado.cargando = true;
  pintarZona();
  const res = await api.cargarVendedoresZona({
    vertical: zonaEstado.vertical,
    estado: zonaEstado.estado,
    ciudad: zonaEstado.ciudad,
    nombre: zonaEstado.nombre,
    offset: reset ? 0 : zonaEstado.items.length,
  });
  if (token !== zonaEstado.token) return;
  zonaEstado.cargando = false;
  if (!res.ok) {
    zonaEstado.error = res.error || 'No se pudieron cargar los vendedores.';
    if (reset) zonaEstado.items = [];
    pintarZona();
    return;
  }
  zonaEstado.error = '';
  zonaEstado.items = reset ? res.items : zonaEstado.items.concat(res.items);
  zonaEstado.total = res.total;
  zonaEstado.hayMas = !!res.hayMas;
  pintarZona();
}

const tiendaEstado = {
  id: '',
  nombre: '',
  km: '',
  productos: [],
  busca: '',
  token: 0,
  total: null,
  hayMas: false,
  cargando: false,
  tienda: null,
};

function pintarListaTienda() {
  const lista = document.querySelector('[data-tienda-lista]');
  const nota = document.querySelector('[data-tienda-busca-nota]');
  if (!lista) return;
  const q = tiendaEstado.busca.trim();
  if (q && !consultaBusquedaOk(q)) {
    if (nota) nota.textContent = 'Escribe al menos 2 letras del repuesto (sin contar “de”, “para”, etc.).';
    lista.innerHTML = '';
    return;
  }
  if (tiendaEstado.cargando && !tiendaEstado.productos.length) {
    lista.innerHTML = '<p class="pantalla-texto">Cargando productos reales…</p>';
    return;
  }
  const filtrados = !q
    ? tiendaEstado.productos
    : tiendaEstado.productos.filter((item) =>
        coincideBusquedaCanon([item.nombre, item.vehiculo, item.detalle], q)
      );
  if (nota) {
    nota.textContent = q
      ? filtrados.length
        ? `Mostrando coincidencias para «${q}».`
        : 'No hay productos de este vendedor que coincidan con tu búsqueda.'
      : '';
  }
  const cuerpo = filtrados.length
    ? filtrados
        .map((item) =>
          htmlTarjetaProducto(item, { nombreContacto: tiendaEstado.nombre, km: tiendaEstado.km || 'cerca' })
        )
        .join('')
    : !q
      ? '<p class="guia-nota">Este vendedor no tiene productos publicados en este momento.</p>'
      : '';
  const conteo = q
    ? ''
    : htmlConteoMas({
        mostrados: tiendaEstado.productos.length,
        total: tiendaEstado.total,
        hayMas: tiendaEstado.hayMas,
        cargando: tiendaEstado.cargando,
        attrMas: 'data-tienda-mas',
      });
  lista.innerHTML = cuerpo + conteo;
}

async function cargarProductosTiendaPagina(reset) {
  const api = window.GeomotorCatalogoMaqueta;
  if (!api || !api.cargarProductosTienda || !tiendaEstado.id) {
    const lista = document.querySelector('[data-tienda-lista]');
    if (lista) {
      lista.innerHTML = '<p class="guia-nota">No se pudo cargar el catálogo de este vendedor.</p>';
    }
    return;
  }
  if (reset) {
    tiendaEstado.productos = [];
    tiendaEstado.total = null;
    tiendaEstado.hayMas = false;
  }
  const token = ++tiendaEstado.token;
  tiendaEstado.cargando = true;
  pintarListaTienda();
  const res = await api.cargarProductosTienda({
    tiendaId: tiendaEstado.id,
    vertical: zonaEstado.vertical,
    tienda: tiendaEstado.tienda,
    offset: reset ? 0 : tiendaEstado.productos.length,
  });
  if (token !== tiendaEstado.token) return;
  tiendaEstado.cargando = false;
  if (!res.ok) {
    const lista = document.querySelector('[data-tienda-lista]');
    if (lista) lista.innerHTML = `<p class="guia-nota">${attrEsc(res.error || 'Error al cargar')}</p>`;
    return;
  }
  tiendaEstado.productos = reset ? res.items || [] : tiendaEstado.productos.concat(res.items || []);
  if (reset && res.total != null) tiendaEstado.total = res.total;
  tiendaEstado.hayMas = !!res.hayMas;
  pintarListaTienda();
}

async function abrirTiendaVendedor({ id, nombre, km }) {
  const capa = document.querySelector('[data-capa-tienda]');
  const titulo = document.querySelector('[data-tienda-titulo]');
  const intro = document.querySelector('[data-tienda-intro]');
  const busca = document.querySelector('[data-tienda-busca]');
  if (!capa) return;
  if (titulo) titulo.textContent = `Productos de ${nombre}`;
  if (intro) intro.textContent = `Catálogo publicado de ${nombre}.`;
  tiendaEstado.id = id || '';
  tiendaEstado.nombre = nombre;
  tiendaEstado.km = km || '';
  tiendaEstado.busca = '';
  tiendaEstado.tienda =
    zonaEstado.items.find((v) => v.id === id) || {
      id,
      nombre,
      rif: '',
      direccion: '',
      telefono: '',
      lat: null,
      lng: null,
    };
  if (busca) busca.value = '';
  const nota = document.querySelector('[data-tienda-busca-nota]');
  if (nota) nota.textContent = '';
  capa.hidden = false;
  await cargarProductosTiendaPagina(true);
}

document.querySelectorAll('[data-zona-estado]').forEach((select) => {
  opciones(select, ESTADOS_VENEZUELA, 'Selecciona el estado');
  select.addEventListener('change', () => {
    const ciudad = select.form.querySelector('[data-zona-ciudad]');
    const aviso = select.form.parentElement.querySelector('[data-zona-aviso]');
    opciones(ciudad, CIUDADES_POR_ESTADO[select.value] || [], 'Selecciona municipio');
    ciudad.disabled = !select.value;
    if (aviso) aviso.hidden = true;
  });
});

function pedirGpsZona() {
  if (zonaEstado.gpsObteniendo) return;
  zonaEstado.gpsError = '';
  zonaEstado.gpsObteniendo = true;
  pintarZona();
  if (!navigator.geolocation) {
    zonaEstado.gpsObteniendo = false;
    zonaEstado.gpsError = 'Tu navegador no soporta geolocalización.';
    pintarZona();
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      zonaEstado.gpsCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      zonaEstado.gps = true;
      zonaEstado.gpsObteniendo = false;
      zonaEstado.gpsError = '';
      pintarZona();
    },
    () => {
      zonaEstado.gpsObteniendo = false;
      zonaEstado.gpsError = 'No se pudo obtener tu ubicación. Revisa los permisos del navegador.';
      pintarZona();
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
  );
}

document.querySelectorAll('[data-form-zona]').forEach((form) => {
  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const estado = form.querySelector('[data-zona-estado]').value;
    const aviso = form.parentElement.querySelector('[data-zona-aviso]');
    if (!estado) {
      aviso.hidden = false;
      aviso.textContent = 'Debes seleccionar un estado';
      return;
    }
    aviso.hidden = true;
    zonaEstado.vertical = form.dataset.formZona;
    zonaEstado.estado = estado;
    zonaEstado.ciudad = form.querySelector('[data-zona-ciudad]').value;
    zonaEstado.nombre = '';
    zonaEstado.gps = false;
    zonaEstado.gpsCoords = null;
    zonaEstado.gpsError = '';
    document.querySelector('[data-zona-nombre]').value = '';
    document.querySelector('[data-capa-zona]').hidden = false;
    void cargarZona(true);
    // Igual que producción: pedir GPS al abrir la zona para mostrar km en las tarjetas.
    pedirGpsZona();
  });
});

document.querySelector('[data-zona-nombre-form]').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const raw = document.querySelector('[data-zona-nombre]').value.trim();
  if (raw && !consultaBusquedaOk(raw)) {
    const nota = document.querySelector('[data-zona-nombre-nota]');
    if (nota) nota.textContent = 'Escribe al menos 2 letras del nombre (sin contar “de”, “para”, etc.).';
    return;
  }
  zonaEstado.nombre = raw;
  void cargarZona(true);
});

document.querySelector('[data-zona-gps]').addEventListener('click', () => {
  if (zonaEstado.gps) {
    zonaEstado.gps = false;
    zonaEstado.gpsCoords = null;
    zonaEstado.gpsError = '';
    pintarZona();
    return;
  }
  pedirGpsZona();
});

document.querySelector('[data-cerrar-zona]').addEventListener('click', () => {
  document.querySelector('[data-capa-zona]').hidden = true;
});
document.querySelector('[data-capa-zona]').addEventListener('click', (evento) => {
  const mas = evento.target.closest('[data-zona-mas]');
  if (mas) {
    evento.preventDefault();
    evento.stopPropagation();
    if (!zonaEstado.cargando && zonaEstado.hayMas) void cargarZona(false);
    return;
  }
  const compartirTienda = evento.target.closest('[data-compartir-tienda]');
  if (compartirTienda) {
    evento.preventDefault();
    evento.stopPropagation();
    const id = compartirTienda.dataset.id?.trim() || '';
    if (!id) return;
    const nombre = compartirTienda.dataset.nombre?.trim() || 'este vendedor';
    const vertical = normalizarVerticalCompartir(
      compartirTienda.dataset.vertical || zonaEstado.vertical
    );
    abrirWhatsappCompartir(mensajeCompartirCatalogo(nombre, urlPublicaTienda(id, vertical)));
    return;
  }
  const tienda = evento.target.closest('[data-abrir-tienda]');
  if (tienda) {
    evento.preventDefault();
    evento.stopPropagation();
    abrirTiendaVendedor({
      id: tienda.dataset.id,
      nombre: tienda.dataset.nombre,
      km: tienda.dataset.km,
    });
    return;
  }
  if (evento.target === evento.currentTarget) evento.currentTarget.hidden = true;
});

document.querySelectorAll('[data-cerrar-tienda]').forEach((boton) => {
  boton.addEventListener('click', () => {
    const capa = document.querySelector('[data-capa-tienda]');
    if (capa) capa.hidden = true;
  });
});
document.querySelector('[data-capa-tienda]')?.addEventListener('click', (evento) => {
  if (evento.target === evento.currentTarget) evento.currentTarget.hidden = true;
});
document.querySelector('[data-tienda-busca-form]')?.addEventListener('submit', (evento) => {
  evento.preventDefault();
  tiendaEstado.busca = document.querySelector('[data-tienda-busca]')?.value || '';
  pintarListaTienda();
});

document.querySelectorAll('[data-abrir-guia]').forEach((boton) => {
  boton.addEventListener('click', () => abrirGuia(boton.dataset.abrirGuia));
});

document.querySelector('[data-guia-marca]').addEventListener('change', () => {
  const marca = document.querySelector('[data-guia-marca]').value;
  const modelos = marcasDe(guiaEstado.vertical)[marca] || [];
  const modelo = document.querySelector('[data-guia-modelo]');
  opciones(modelo, modelos, 'Selecciona');
  modelo.disabled = !marca;
  document.querySelector('[data-guia-cerca]').innerHTML = '';
  pintarFichaGuia(null);
  void refrescarTop15Guia();
});

document.querySelector('[data-guia-modelo]').addEventListener('change', () => {
  document.querySelector('[data-guia-cerca]').innerHTML = '';
  pintarFichaGuia(null);
  void refrescarTop15Guia();
});

document.querySelector('[data-guia-anio]').addEventListener('change', () => {
  document.querySelector('[data-guia-cerca]').innerHTML = '';
  pintarFichaGuia(null);
  if (vehiculoGuiaListo()) void refrescarTop15Guia();
});

document.querySelector('[data-guia-form]').addEventListener('submit', (evento) => {
  evento.preventDefault();
  void buscarGuia(document.querySelector('[data-guia-texto]').value);
});

function manejarCompartirGuiaMini(evento) {
  const btn = evento.target.closest('[data-guia-compartir]');
  if (!btn) return false;
  evento.preventDefault();
  evento.stopPropagation();
  const id = btn.dataset.id?.trim() || '';
  if (!id) return true;
  const nombre = btn.dataset.nombre?.trim() || 'este repuesto';
  const vertical = normalizarVerticalCompartir(btn.dataset.vertical || guiaEstado.vertical);
  abrirWhatsappCompartir(mensajeCompartirRepuesto(nombre, urlPublicaRepuesto(id, vertical)));
  return true;
}

document.querySelector('[data-guia-top]').addEventListener('click', (evento) => {
  if (manejarCompartirGuiaMini(evento)) return;
  const ficha = evento.target.closest('[data-guia-abrir-ficha]');
  if (ficha) {
    const prod = productoGuiaPorId(ficha.dataset.id);
    if (prod) pintarFichaGuia(prod);
    return;
  }
  const boton = evento.target.closest('[data-elegir-pieza]');
  if (!boton) return;
  const api = apiGuia();
  const pieza = api?.piezaPorId(boton.dataset.elegirPieza, guiaEstado.vertical);
  document.querySelector('[data-guia-texto]').value = boton.dataset.piezaEtiqueta || boton.textContent.trim();
  void buscarGuia(boton.dataset.piezaEtiqueta || '', pieza || null);
});

document.querySelector('[data-guia-cerca]')?.addEventListener('click', (evento) => {
  if (manejarCompartirGuiaMini(evento)) return;
  const ficha = evento.target.closest('[data-guia-abrir-ficha]');
  if (!ficha) return;
  const prod = productoGuiaPorId(ficha.dataset.id);
  if (prod) pintarFichaGuia(prod);
});

document.querySelector('[data-guia-ficha]')?.addEventListener('click', (evento) => {
  if (evento.target.closest('[data-guia-cerrar-ficha]')) {
    pintarFichaGuia(null);
    return;
  }
  manejarClickListaProductos(evento);
});
document.querySelector('[data-guia-ficha]')?.addEventListener('mouseover', (evento) => {
  const thumb = evento.target.closest('[data-producto-thumb]');
  if (!thumb) return;
  const tarjeta = thumb.closest('.producto');
  const src = thumb.dataset.fotoSrc || thumb.querySelector('img')?.getAttribute('src') || '';
  activarFotoProducto(tarjeta, src, thumb);
});

document.querySelector('[data-cerrar-guia]').addEventListener('click', () => {
  document.querySelector('[data-capa-guia]').hidden = true;
});
document.querySelector('[data-capa-guia]').addEventListener('click', (evento) => {
  if (evento.target === evento.currentTarget) evento.currentTarget.hidden = true;
});

window.GeomotorVisorFoto = {
  abrir: abrirVisorFotoProducto,
  cerrar: cerrarVisorFotoProducto,
};

/** Deep links de producción React → hash maqueta (/motos, ?zona=, ?repuesto=, ?tienda=…). */
function aplicarDeepLinksProduccion() {
  const path = (location.pathname || '/').replace(/\/+$/, '') || '/';
  const q = new URLSearchParams(location.search || '');
  const zona = (q.get('zona') || '').trim().toLowerCase();
  let destinoHash = null;

  if (path === '/motos' || path.endsWith('/motos')) destinoHash = 'motos';
  else if (zona === 'motos' || zona === 'moto') destinoHash = 'motos';
  else if (zona === 'carros' || zona === 'auto' || zona === 'autos') destinoHash = 'carros';
  else if (zona === 'talleres' || zona === 'taller') destinoHash = 'talleres';
  else if (zona === 'gruas' || zona === 'grua') destinoHash = 'gruas';

  const hashActual = hashId();
  if (destinoHash && (hashActual === 'inicio' || !location.hash || location.hash === '#')) {
    history.replaceState(null, '', `${location.pathname}${location.search}#${destinoHash}`);
  }
}

async function abrirDeepLinkConsultas() {
  const q = new URLSearchParams(location.search || '');
  const path = (location.pathname || '/').replace(/\/+$/, '') || '/';
  const esMoto = path === '/motos' || path.endsWith('/motos') || hashId() === 'motos';
  const vertical = esMoto ? 'moto' : 'auto';

  const repuestoId = (q.get('repuesto') || '').trim();
  if (repuestoId) {
    const api = window.GeomotorCatalogoMaqueta;
    abrirCapaBusca('', vertical);
    setMsgBuscaFull('Cargando repuesto…', true);
    if (!api?.cargarProductoPorId) {
      setMsgBuscaFull('No se pudo cargar el repuesto compartido.', true);
      return;
    }
    const res = await api.cargarProductoPorId(repuestoId, vertical);
    if (!res.ok || !res.item) {
      setMsgBuscaFull('No encontramos ese repuesto. Puede no estar publicado.', true);
      return;
    }
    buscaEstado.vertical = res.item.vertical === 'moto' ? 'moto' : 'auto';
    buscaEstado.items = [res.item];
    buscaEstado.total = 1;
    buscaEstado.hayMas = false;
    buscaEstado.textoEjecutado = res.item.nombre || '';
    buscaEstado.textoUsado = res.item.nombre || '';
    const input = document.querySelector('[data-busca-full-input]');
    if (input) input.value = res.item.nombre || '';
    const intro = document.querySelector('[data-busca-full-intro]');
    if (intro) intro.hidden = true;
    setMsgBuscaFull('');
    renderResultadosBuscaFull();
    return;
  }

  const tiendaId = (q.get('tienda') || '').trim();
  if (tiendaId) {
    await abrirTiendaVendedor({ id: tiendaId, nombre: 'Vendedor', km: '' });
  }
}

window.addEventListener('hashchange', mostrarVista);
aplicarDeepLinksProduccion();
mostrarVista();
void abrirDeepLinkConsultas();
