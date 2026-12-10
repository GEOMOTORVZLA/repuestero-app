import fs from 'fs';

const src = `import { categoriasEquivalentesConsulta } from './categoriasProducto';

/** Ficha de pieza (id estable). No es \`productos.categoria\`. */
export type PiezaGuiaMoto = {
  id: string;
  etiqueta: string;
  categoriaGeomotor: string;
  alias: string[];
  top15: boolean;
};

export type SugerenciaPiezaGuiaMoto = {
  piezaId: string;
  prioridad: 1 | 2 | 3;
};

export const PIEZAS_GUIA_MOTO: PiezaGuiaMoto[] = [
  {
    id: 'kit_arrastre',
    etiqueta: 'Kit de arrastre (cadena, corona y piñón)',
    categoriaGeomotor: 'Transmisión',
    alias: ['kit de arrastre', 'kit arrastre', 'cadena', 'corona', 'piñon', 'pinon', 'sprocket'],
    top15: true,
  },
  {
    id: 'bandas_freno_traseras',
    etiqueta: 'Bandas de freno traseras (zapatas)',
    categoriaGeomotor: 'Frenos',
    alias: ['bandas de freno', 'zapatas', 'bandas traseras', 'freno trasero'],
    top15: true,
  },
  {
    id: 'pastillas_freno_delanteras',
    etiqueta: 'Pastillas de freno delanteras',
    categoriaGeomotor: 'Frenos',
    alias: ['pastillas', 'pastilla', 'pad', 'pads', 'pastillas delanteras'],
    top15: true,
  },
  {
    id: 'bujia_moto',
    etiqueta: 'Bujía de encendido',
    categoriaGeomotor: 'Motor',
    alias: ['bujia', 'bujías', 'spark', 'bujia moto'],
    top15: true,
  },
  {
    id: 'tripas_camaras',
    etiqueta: 'Tripas / cámaras de caucho',
    categoriaGeomotor: 'Cauchos y tripas',
    alias: ['tripa', 'tripas', 'camara', 'cámaras', 'camara de caucho', 'inner tube'],
    top15: true,
  },
  {
    id: 'guaya_croche',
    etiqueta: 'Guaya de croche (embrague)',
    categoriaGeomotor: 'Transmisión',
    alias: ['guaya de croche', 'guaya croche', 'cable embrague', 'guaya embrague', 'clutch cable'],
    top15: true,
  },
  {
    id: 'guaya_acelerador',
    etiqueta: 'Guaya de acelerador',
    categoriaGeomotor: 'Accesorios',
    alias: ['guaya de acelerador', 'guaya acelerador', 'cable acelerador', 'throttle cable'],
    top15: true,
  },
  {
    id: 'discos_embrague_moto',
    etiqueta: 'Discos de embrague (croche)',
    categoriaGeomotor: 'Transmisión',
    alias: ['discos de embrague', 'discos croche', 'clutch disc', 'disco croche', 'embrague moto'],
    top15: true,
  },
  {
    id: 'cauchos_moto',
    etiqueta: 'Cauchos / neumáticos',
    categoriaGeomotor: 'Cauchos y tripas',
    alias: ['caucho', 'cauchos', 'neumatico', 'neumáticos', 'llanta', 'goma'],
    top15: true,
  },
  {
    id: 'rodamientos_rueda_moto',
    etiqueta: 'Rodamientos de rueda (roscas / rolineras)',
    categoriaGeomotor: 'Accesorios',
    alias: ['rodamiento', 'rodamientos', 'rolinera', 'rosca 6202', '6302', 'bearing'],
    top15: true,
  },
  {
    id: 'bateria_moto',
    etiqueta: 'Batería de moto (12V gel/ácido)',
    categoriaGeomotor: 'Componentes eléctricos',
    alias: ['bateria', 'batería', 'battery', 'bateria 12v', 'bateria gel'],
    top15: true,
  },
  {
    id: 'filtro_aire_moto',
    etiqueta: 'Filtro de aire (espuma/papel)',
    categoriaGeomotor: 'Motor',
    alias: ['filtro de aire', 'filtro aire', 'air filter', 'filtro espuma'],
    top15: true,
  },
  {
    id: 'amortiguadores_traseros_moto',
    etiqueta: 'Amortiguadores traseros',
    categoriaGeomotor: 'Amortiguadores',
    alias: ['amortiguador', 'amortiguadores', 'shock', 'amortiguador trasero'],
    top15: true,
  },
  {
    id: 'bombillos_faro_moto',
    etiqueta: 'Bombillos / focos de faro (LED / halógeno)',
    categoriaGeomotor: 'Iluminación',
    alias: ['bombillo', 'bombillos', 'foco', 'faro', 'led', 'halogeno'],
    top15: true,
  },
  {
    id: 'carburador_moto',
    etiqueta: 'Carburador / kit de reparación',
    categoriaGeomotor: 'Motor',
    alias: ['carburador', 'carb', 'kit carburador', 'gicleur', 'aguja flotante'],
    top15: true,
  },
  {
    id: 'gomas_impacto_corona',
    etiqueta: 'Gomas de impacto (cauchos de manzana / porta corona)',
    categoriaGeomotor: 'Transmisión',
    alias: ['gomas de impacto', 'cauchos de manzana', 'porta corona', 'damper'],
    top15: false,
  },
  {
    id: 'eslabon_candado',
    etiqueta: 'Eslabón candado de cadena',
    categoriaGeomotor: 'Transmisión',
    alias: ['eslabon', 'candado de cadena', 'master link', 'union de cadena'],
    top15: false,
  },
  {
    id: 'grasa_cadena',
    etiqueta: 'Grasa para cadenas',
    categoriaGeomotor: 'Transmisión',
    alias: ['grasa cadena', 'lubricante cadena', 'chain lube', 'aceite cadena'],
    top15: false,
  },
  {
    id: 'eje_trasero',
    etiqueta: 'Eje trasero',
    categoriaGeomotor: 'Transmisión',
    alias: ['eje trasero', 'eje de rueda', 'eje rin', 'axle'],
    top15: false,
  },
  {
    id: 'disco_freno_delantero_moto',
    etiqueta: 'Disco de freno delantero',
    categoriaGeomotor: 'Frenos',
    alias: ['disco de freno', 'disco delantero', 'rotor'],
    top15: false,
  },
  {
    id: 'liquido_frenos_moto',
    etiqueta: 'Líquido de frenos DOT3 / DOT4',
    categoriaGeomotor: 'Frenos',
    alias: ['liquido de frenos', 'dot3', 'dot4', 'brake fluid'],
    top15: false,
  },
  {
    id: 'manilla_freno',
    etiqueta: 'Manilla de freno',
    categoriaGeomotor: 'Manubrios y puños',
    alias: ['manilla de freno', 'manilla freno', 'palanca freno', 'brake lever'],
    top15: false,
  },
  {
    id: 'kit_gomas_caliper_moto',
    etiqueta: 'Kit de gomas de mordaza / caliper',
    categoriaGeomotor: 'Frenos',
    alias: ['gomas de caliper', 'gomas mordaza', 'kit caliper', 'retenes caliper'],
    top15: false,
  },
  {
    id: 'resorte_pedal_freno',
    etiqueta: 'Resorte de pedal de freno',
    categoriaGeomotor: 'Frenos',
    alias: ['resorte pedal', 'resorte de freno', 'muelle pedal'],
    top15: false,
  },
  {
    id: 'varilla_freno',
    etiqueta: 'Varilla de freno',
    categoriaGeomotor: 'Frenos',
    alias: ['varilla de freno', 'varilla freno', 'varilla trasera'],
    top15: false,
  },
  {
    id: 'leva_freno_trasera',
    etiqueta: 'Leva de freno trasera',
    categoriaGeomotor: 'Frenos',
    alias: ['leva de freno', 'leva trasera', 'leva zapatas'],
    top15: false,
  },
  {
    id: 'separadores_embrague',
    etiqueta: 'Separadores de metal (embrague)',
    categoriaGeomotor: 'Transmisión',
    alias: ['separadores', 'separador de embrague', 'steel plate clutch'],
    top15: false,
  },
  {
    id: 'resortes_prensa',
    etiqueta: 'Resortes de prensa',
    categoriaGeomotor: 'Transmisión',
    alias: ['resortes de prensa', 'resortes croche', 'clutch springs'],
    top15: false,
  },
  {
    id: 'empacadura_tapa_croche',
    etiqueta: 'Empacadura de tapa de croche',
    categoriaGeomotor: 'Transmisión',
    alias: ['empacadura croche', 'junta tapa embrague', 'empaque tapa croche'],
    top15: false,
  },
  {
    id: 'aceite_moto_20w50',
    etiqueta: 'Aceite 20W50 mineral / semisintético de moto',
    categoriaGeomotor: 'Motor',
    alias: ['aceite 20w50', 'aceite moto', '20w50', 'aceite mineral moto'],
    top15: false,
  },
  {
    id: 'manilla_croche',
    etiqueta: 'Manilla de croche',
    categoriaGeomotor: 'Manubrios y puños',
    alias: ['manilla de croche', 'manilla embrague', 'palanca croche', 'clutch lever'],
    top15: false,
  },
  {
    id: 'soporte_manilla',
    etiqueta: 'Base / soporte de manilla',
    categoriaGeomotor: 'Manubrios y puños',
    alias: ['soporte de manilla', 'base manilla', ' perch clutch'],
    top15: false,
  },
  {
    id: 'tensor_guaya',
    etiqueta: 'Tensor de guaya',
    categoriaGeomotor: 'Transmisión',
    alias: ['tensor de guaya', 'tensor cable', 'ajustador guaya'],
    top15: false,
  },
  {
    id: 'protector_rin',
    etiqueta: 'Protector de rin (corbata)',
    categoriaGeomotor: 'Cauchos y tripas',
    alias: ['protector de rin', 'corbata', 'rim tape', 'cinta de rin'],
    top15: false,
  },
  {
    id: 'parchos_pega',
    etiqueta: 'Parchos y pega',
    categoriaGeomotor: 'Cauchos y tripas',
    alias: ['parcho', 'parches', 'pega de caucho', 'kit parche'],
    top15: false,
  },
  {
    id: 'valvula_camara',
    etiqueta: 'Válvula de cámara',
    categoriaGeomotor: 'Cauchos y tripas',
    alias: ['valvula', 'válvula', 'niple', 'valve'],
    top15: false,
  },
  {
    id: 'barras_delanteras',
    etiqueta: 'Amortiguadores delanteros (barras / telescópicas)',
    categoriaGeomotor: 'Bastones',
    alias: ['barras', 'telescopicas', 'horquilla', 'bastones', 'fork'],
    top15: false,
  },
  {
    id: 'retenes_barra',
    etiqueta: 'Retenes de barra',
    categoriaGeomotor: 'Bastones',
    alias: ['retenes de barra', 'retenes horquilla', 'fork seals'],
    top15: false,
  },
  {
    id: 'guardapolvos_barra',
    etiqueta: 'Guardapolvos de barra',
    categoriaGeomotor: 'Bastones',
    alias: ['guardapolvo', 'guardapolvos', 'fuelle barra', 'fork boot'],
    top15: false,
  },
  {
    id: 'aceite_barras',
    etiqueta: 'Aceite hidráulico para barras (fork oil)',
    categoriaGeomotor: 'Bastones',
    alias: ['aceite de barras', 'fork oil', 'aceite horquilla'],
    top15: false,
  },
  {
    id: 'capuchon_bujia',
    etiqueta: 'Capuchón de bujía (cachimba)',
    categoriaGeomotor: 'Componentes eléctricos',
    alias: ['capuchon', 'cachimba', 'pipa de bujia', 'spark cap'],
    top15: false,
  },
  {
    id: 'bobina_alta_moto',
    etiqueta: 'Bobina de alta',
    categoriaGeomotor: 'Componentes eléctricos',
    alias: ['bobina de alta', 'bobina moto', 'ignition coil'],
    top15: false,
  },
  {
    id: 'cdi',
    etiqueta: 'CDI',
    categoriaGeomotor: 'Componentes eléctricos',
    alias: ['cdi', 'modulo cdi', 'caja cdi'],
    top15: false,
  },
  {
    id: 'regulador_rectificador',
    etiqueta: 'Regulador / rectificador de corriente',
    categoriaGeomotor: 'Componentes eléctricos',
    alias: ['regulador', 'rectificador', 'regulador de voltaje'],
    top15: false,
  },
  {
    id: 'solenoide_arranque',
    etiqueta: 'Solenoide de arranque (chanchito)',
    categoriaGeomotor: 'Componentes eléctricos',
    alias: ['solenoide', 'chanchito', 'relay arranque', 'starter relay'],
    top15: false,
  },
  {
    id: 'fusibles_moto',
    etiqueta: 'Fusibles',
    categoriaGeomotor: 'Componentes eléctricos',
    alias: ['fusible', 'fusibles', 'fuse'],
    top15: false,
  },
  {
    id: 'filtro_gasolina_moto',
    etiqueta: 'Filtro de gasolina para moto',
    categoriaGeomotor: 'Motor',
    alias: ['filtro de gasolina', 'filtro nafta', 'fuel filter moto'],
    top15: false,
  },
  {
    id: 'tobera_admision',
    etiqueta: 'Tobera / múltiple de admisión',
    categoriaGeomotor: 'Motor',
    alias: ['tobera', 'multiple de admision', 'intake manifold', 'boquilla admision'],
    top15: false,
  },
];

export const RELACIONES_PIEZAS_MOTO: Record<string, SugerenciaPiezaGuiaMoto[]> = {
  kit_arrastre: [
    { piezaId: 'gomas_impacto_corona', prioridad: 1 },
    { piezaId: 'eslabon_candado', prioridad: 1 },
    { piezaId: 'grasa_cadena', prioridad: 2 },
    { piezaId: 'eje_trasero', prioridad: 2 },
  ],
  pastillas_freno_delanteras: [
    { piezaId: 'disco_freno_delantero_moto', prioridad: 1 },
    { piezaId: 'liquido_frenos_moto', prioridad: 1 },
    { piezaId: 'manilla_freno', prioridad: 2 },
    { piezaId: 'kit_gomas_caliper_moto', prioridad: 2 },
  ],
  bandas_freno_traseras: [
    { piezaId: 'resorte_pedal_freno', prioridad: 1 },
    { piezaId: 'varilla_freno', prioridad: 1 },
    { piezaId: 'leva_freno_trasera', prioridad: 2 },
    { piezaId: 'rodamientos_rueda_moto', prioridad: 2 },
  ],
  discos_embrague_moto: [
    { piezaId: 'separadores_embrague', prioridad: 1 },
    { piezaId: 'resortes_prensa', prioridad: 1 },
    { piezaId: 'empacadura_tapa_croche', prioridad: 2 },
    { piezaId: 'aceite_moto_20w50', prioridad: 2 },
  ],
  guaya_croche: [
    { piezaId: 'manilla_croche', prioridad: 1 },
    { piezaId: 'soporte_manilla', prioridad: 2 },
    { piezaId: 'tensor_guaya', prioridad: 2 },
    { piezaId: 'guaya_acelerador', prioridad: 3 },
  ],
  tripas_camaras: [
    { piezaId: 'cauchos_moto', prioridad: 1 },
    { piezaId: 'protector_rin', prioridad: 1 },
    { piezaId: 'parchos_pega', prioridad: 2 },
    { piezaId: 'valvula_camara', prioridad: 2 },
  ],
  barras_delanteras: [
    { piezaId: 'retenes_barra', prioridad: 1 },
    { piezaId: 'guardapolvos_barra', prioridad: 1 },
    { piezaId: 'aceite_barras', prioridad: 2 },
  ],
  bujia_moto: [
    { piezaId: 'capuchon_bujia', prioridad: 1 },
    { piezaId: 'bobina_alta_moto', prioridad: 1 },
    { piezaId: 'cdi', prioridad: 2 },
  ],
  bateria_moto: [
    { piezaId: 'regulador_rectificador', prioridad: 1 },
    { piezaId: 'solenoide_arranque', prioridad: 1 },
    { piezaId: 'fusibles_moto', prioridad: 2 },
  ],
  carburador_moto: [
    { piezaId: 'filtro_gasolina_moto', prioridad: 1 },
    { piezaId: 'tobera_admision', prioridad: 1 },
    { piezaId: 'filtro_aire_moto', prioridad: 2 },
  ],
  cauchos_moto: [{ piezaId: 'tripas_camaras', prioridad: 1 }],
  guaya_acelerador: [{ piezaId: 'guaya_croche', prioridad: 2 }],
  filtro_aire_moto: [{ piezaId: 'carburador_moto', prioridad: 2 }],
  amortiguadores_traseros_moto: [{ piezaId: 'barras_delanteras', prioridad: 2 }],
};

export const PIEZAS_TOP15_MOTO = PIEZAS_GUIA_MOTO.filter((p) => p.top15);

const POR_ID = new Map(PIEZAS_GUIA_MOTO.map((p) => [p.id, p]));

export function piezaGuiaMotoPorId(id: string): PiezaGuiaMoto | undefined {
  return POR_ID.get(id);
}

export function categoriasConsultaPiezaMoto(pieza: PiezaGuiaMoto): string[] {
  return categoriasEquivalentesConsulta(pieza.categoriaGeomotor);
}

export function sugerenciasDePiezaMoto(piezaId: string): SugerenciaPiezaGuiaMoto[] {
  return [...(RELACIONES_PIEZAS_MOTO[piezaId] ?? [])].sort((a, b) => a.prioridad - b.prioridad);
}
`;

fs.writeFileSync('src/data/piezasGuiaMoto.ts', src, 'utf8');
console.log('wrote piezasGuiaMoto.ts', src.length);
`