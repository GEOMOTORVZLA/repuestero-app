/* Generado por scripts/gen-apify-maqueta.mjs desde src/utils. No editar a mano. */
var GeomotorApifyUtils = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/utils/apify-maqueta.ts
  var apify_maqueta_exports = {};
  __export(apify_maqueta_exports, {
    LIMITE_DESCRIPCION_PRODUCTO: () => LIMITE_DESCRIPCION_PRODUCTO,
    MAX_FILAS_APIFY: () => MAX_FILAS_APIFY,
    RIF_VITRINA_AUTO: () => RIF_VITRINA_AUTO,
    RIF_VITRINA_MOTO: () => RIF_VITRINA_MOTO,
    adaptarFilasApify: () => adaptarFilasApify,
    categoriaRespaldoImportacion: () => categoriaRespaldoImportacion,
    clasificarCategoriaPorNombre: () => clasificarCategoriaPorNombre,
    columnasExcelApify: () => columnasExcelApify,
    esTiendaVitrina: () => esTiendaVitrina,
    filasApifyParaExcel: () => filasApifyParaExcel,
    leerFilasExcelApify: () => leerFilasExcelApify,
    normalizarMonedaImport: () => normalizarMonedaImport,
    parsePrecioProducto: () => parsePrecioProducto,
    parseStockActualInput: () => parseStockActualInput,
    patchDesdeStockActual: () => patchDesdeStockActual,
    pathStorageDesdeUrlPublicaProducto: () => pathStorageDesdeUrlPublicaProducto,
    pathStorageMiniaturaDesdePath: () => pathStorageMiniaturaDesdePath,
    permitirAccionCliente: () => permitirAccionCliente,
    resolverCodigosRepetidos: () => resolverCodigosRepetidos,
    resumenClasificacionImportacion: () => resumenClasificacionImportacion,
    rifVitrina: () => rifVitrina,
    urlsFotosProducto: () => urlsFotosProducto
  });

  // xlsx-global:xlsx
  function hoja() {
    if (!window.XLSX) throw new Error("Falta cargar vendor/xlsx.full.min.js");
    return window.XLSX;
  }
  function read(datos, opciones) {
    return hoja().read(datos, opciones);
  }
  var utils = {
    sheet_to_json: (h, o) => hoja().utils.sheet_to_json(h, o),
    aoa_to_sheet: (f, o) => hoja().utils.aoa_to_sheet(f, o),
    book_new: () => hoja().utils.book_new(),
    book_append_sheet: (l, h, n) => hoja().utils.book_append_sheet(l, h, n)
  };

  // src/data/piezasGuiaAuto.ts
  var PIEZAS_GUIA_AUTO = [
    {
      id: "pastillas_freno",
      etiqueta: "Pastillas de freno",
      categoriaGeomotor: "Frenos",
      alias: ["pastilla", "pastillas", "pads", "balata", "balatas"],
      top15: true
    },
    {
      id: "filtro_aceite",
      etiqueta: "Filtro de aceite",
      categoriaGeomotor: "Filtros",
      alias: ["filtro de aceite", "filtro aceite"],
      top15: true
    },
    {
      id: "filtro_aire",
      etiqueta: "Filtro de aire de motor",
      categoriaGeomotor: "Filtros",
      alias: ["filtro de aire", "filtro aire", "filtro motor"],
      top15: true
    },
    {
      id: "bujias",
      etiqueta: "Bujías de encendido",
      categoriaGeomotor: "Bujías y encendido",
      alias: ["bujia", "bujias", "spark"],
      top15: true
    },
    {
      id: "pila_gasolina",
      etiqueta: "Filtro de gasolina / pila",
      categoriaGeomotor: "Filtros",
      alias: ["pila de gasolina", "pila gasolina", "bomba de gasolina", "filtro de gasolina", "filtro gasolina"],
      top15: true
    },
    {
      id: "amortiguadores",
      etiqueta: "Amortiguadores",
      categoriaGeomotor: "Amortiguadores y suspensiones",
      alias: ["amortiguador", "amortiguadores", "gaba", "strut"],
      top15: true
    },
    {
      id: "munones_rotulas",
      etiqueta: "Muñones / rótulas",
      categoriaGeomotor: "Tren Delantero",
      alias: ["munon", "muñon", "rotula", "rótula", "rotulas", "ball joint"],
      top15: true
    },
    {
      id: "terminales_direccion",
      etiqueta: "Terminales de dirección y axiales",
      categoriaGeomotor: "Tren Delantero",
      alias: ["terminal", "terminales", "axial", "axiales", "direccion"],
      top15: true
    },
    {
      id: "bujes_meseta",
      etiqueta: "Bujes de meseta",
      categoriaGeomotor: "Tren Delantero",
      alias: ["buje", "bujes", "meseta", "tijera"],
      top15: true
    },
    {
      id: "bomba_agua",
      etiqueta: "Bomba de agua",
      categoriaGeomotor: "Motores y componentes",
      alias: ["bomba de agua", "bomba agua", "water pump"],
      top15: true
    },
    {
      id: "kit_tiempo",
      etiqueta: "Kit de correa / cadena de tiempo",
      categoriaGeomotor: "Correas y bandas",
      alias: ["kit de tiempo", "correa de tiempo", "cadena de tiempo", "timing"],
      top15: true
    },
    {
      id: "correa_unica",
      etiqueta: "Correa única / accesorios",
      categoriaGeomotor: "Correas y bandas",
      alias: ["correa unica", "correa única", "multi rib", "alternador", "accesorios"],
      top15: true
    },
    {
      id: "termostato",
      etiqueta: "Termostato y tomas de agua",
      categoriaGeomotor: "Motores y componentes",
      alias: ["termostato", "toma de agua", "tomas de agua"],
      top15: true
    },
    {
      id: "bobinas_encendido",
      etiqueta: "Bobinas de encendido",
      categoriaGeomotor: "Bujías y encendido",
      alias: ["bobina", "bobinas", "coil"],
      top15: true
    },
    {
      id: "rodamientos_rueda",
      etiqueta: "Rodamientos de rueda",
      categoriaGeomotor: "Tren Delantero",
      alias: ["rodamiento", "rodamientos", "mozo", "ruleman"],
      top15: true
    },
    {
      id: "discos_freno",
      etiqueta: "Discos de freno",
      categoriaGeomotor: "Frenos",
      alias: ["disco", "discos", "rotor"],
      top15: false
    },
    {
      id: "liquido_frenos",
      etiqueta: "Líquido de frenos",
      categoriaGeomotor: "Frenos",
      alias: ["liquido de freno", "líquido de freno", "dot3", "dot4", "dot 4"],
      top15: false
    },
    {
      id: "kit_caliper",
      etiqueta: "Kit de pistón / caliper",
      categoriaGeomotor: "Frenos",
      alias: ["caliper", "calipers", "piston de freno", "pistón"],
      top15: false
    },
    {
      id: "mangueras_freno",
      etiqueta: "Mangueras flexibles de freno",
      categoriaGeomotor: "Frenos",
      alias: ["manguera de freno", "mangueras de freno", "flexible de freno"],
      top15: false
    },
    {
      id: "bandas_freno",
      etiqueta: "Bandas / zapatas de freno",
      categoriaGeomotor: "Frenos",
      alias: ["banda de freno", "bandas de freno", "zapata", "zapatas"],
      top15: false
    },
    {
      id: "tambores_freno",
      etiqueta: "Tambores de freno",
      categoriaGeomotor: "Frenos",
      alias: ["tambor", "tambores"],
      top15: false
    },
    {
      id: "cilindros_rueda",
      etiqueta: "Cilindros de rueda",
      categoriaGeomotor: "Frenos",
      alias: ["cilindro de rueda", "cilindros de rueda"],
      top15: false
    },
    {
      id: "herrajes_freno",
      etiqueta: "Kit de resortes y herrajes",
      categoriaGeomotor: "Frenos",
      alias: ["herraje", "herrajes", "resorte de freno"],
      top15: false
    },
    {
      id: "bases_amortiguador",
      etiqueta: "Bases de amortiguador",
      categoriaGeomotor: "Amortiguadores y suspensiones",
      alias: ["base de amortiguador", "bases de amortiguador", "copa amortiguador"],
      top15: false
    },
    {
      id: "guardapolvos_amortiguador",
      etiqueta: "Guardapolvos con topes",
      categoriaGeomotor: "Amortiguadores y suspensiones",
      alias: ["guardapolvo", "guardapolvos", "fuelle amortiguador", "tope amortiguador"],
      top15: false
    },
    {
      id: "espirales",
      etiqueta: "Espirales de suspensión",
      categoriaGeomotor: "Amortiguadores y suspensiones",
      alias: ["espiral", "espirales", "resorte de suspension"],
      top15: false
    },
    {
      id: "mesetas_suspension",
      etiqueta: "Mesetas / tijeras",
      categoriaGeomotor: "Tren Delantero",
      alias: ["meseta", "mesetas", "tijera", "tijeras", "control arm"],
      top15: false
    },
    {
      id: "tornillos_estabilizadores",
      etiqueta: "Tornillos estabilizadores",
      categoriaGeomotor: "Tren Delantero",
      alias: ["estabilizador", "muñequito", "muleta", "link estabilizador"],
      top15: false
    },
    {
      id: "refrigerante",
      etiqueta: "Refrigerante / anticongelante",
      categoriaGeomotor: "Aceites y lubricantes",
      alias: ["refrigerante", "anticongelante", "coolant"],
      top15: false
    },
    {
      id: "mangueras_radiador",
      etiqueta: "Mangueras de radiador",
      categoriaGeomotor: "Motores y componentes",
      alias: ["manguera de radiador", "mangueras de radiador"],
      top15: false
    },
    {
      id: "tensores_tiempo",
      etiqueta: "Tensores y poleas locas",
      categoriaGeomotor: "Correas y bandas",
      alias: ["tensor", "tensores", "polea loca", "poleas locas"],
      top15: false
    },
    {
      id: "estoperas_motor",
      etiqueta: "Estoperas de levas y cigüeñal",
      categoriaGeomotor: "Motores y componentes",
      alias: ["estopera", "estoperas", "retén", "reten cigüeñal"],
      top15: false
    },
    {
      id: "kit_embrague",
      etiqueta: "Kit de embrague",
      categoriaGeomotor: "Embrague",
      alias: ["embrague", "croche", "clutch", "kit de embrague"],
      top15: false
    },
    {
      id: "collarin_embrague",
      etiqueta: "Collarín de embrague",
      categoriaGeomotor: "Embrague",
      alias: ["collarin", "collarín", "release bearing"],
      top15: false
    },
    {
      id: "bombines_embrague",
      etiqueta: "Bombín de embrague",
      categoriaGeomotor: "Embrague",
      alias: ["bombin", "bombín", "bombines", "cilindro embrague"],
      top15: false
    },
    {
      id: "estopera_ciguenal_trasera",
      etiqueta: "Estopera trasera de cigüeñal",
      categoriaGeomotor: "Motores y componentes",
      alias: ["estopera trasera", "reten trasero"],
      top15: false
    },
    {
      id: "filtro_gasolina_linea",
      etiqueta: "Filtro de gasolina externo",
      categoriaGeomotor: "Filtros",
      alias: ["filtro de linea", "filtro en linea", "filtro gasolina externo"],
      top15: false
    },
    {
      id: "tamiz_tanque",
      etiqueta: "Filtro tamiz / cedazo",
      categoriaGeomotor: "Filtros",
      alias: ["tamiz", "cedazo", "filtro de tanque"],
      top15: false
    },
    {
      id: "regulador_presion",
      etiqueta: "Regulador de presión",
      categoriaGeomotor: "Motores y componentes",
      alias: ["regulador de presion", "regulador de presión"],
      top15: false
    },
    {
      id: "cables_bujia",
      etiqueta: "Cables de bujía",
      categoriaGeomotor: "Bujías y encendido",
      alias: ["cable de bujia", "cables de bujia", "cables bujia"],
      top15: false
    },
    {
      id: "mozos_rueda",
      etiqueta: "Mozos de rueda",
      categoriaGeomotor: "Tren Delantero",
      alias: ["mozo", "mozos", "bocallave", "hub"],
      top15: false
    },
    {
      id: "estoperas_rueda",
      etiqueta: "Estoperas de rueda",
      categoriaGeomotor: "Tren Delantero",
      alias: ["estopera de rueda", "estoperas de rueda"],
      top15: false
    },
    {
      id: "tuerca_tripoide",
      etiqueta: "Tuerca de punta de tripoide",
      categoriaGeomotor: "Tren Delantero",
      alias: ["tuerca tripoide", "tuerca de punta", "axle nut"],
      top15: false
    }
  ];
  var PIEZAS_TOP15_AUTO = PIEZAS_GUIA_AUTO.filter((p) => p.top15);
  var POR_ID = new Map(PIEZAS_GUIA_AUTO.map((p) => [p.id, p]));

  // src/data/piezasGuiaMoto.ts
  var PIEZAS_GUIA_MOTO = [
    {
      "id": "kit_arrastre",
      "etiqueta": "Kit de arrastre (cadena, corona y piñón)",
      "categoriaGeomotor": "Transmisión",
      "alias": [
        "kit de arrastre",
        "cadena",
        "corona",
        "piñón",
        "pinon",
        "kit de transmisión",
        "kit transmision"
      ],
      "top15": true
    },
    {
      "id": "bandas_freno_traseras",
      "etiqueta": "Bandas de freno traseras (zapatas)",
      "categoriaGeomotor": "Frenos",
      "alias": [
        "bandas de freno",
        "zapatas",
        "zapatas traseras",
        "bandas traseras"
      ],
      "top15": true
    },
    {
      "id": "pastillas_freno_delanteras",
      "etiqueta": "Pastillas de freno delanteras",
      "categoriaGeomotor": "Frenos",
      "alias": [
        "pastillas",
        "pastillas delanteras",
        "pastilla de freno"
      ],
      "top15": true
    },
    {
      "id": "bujia_moto",
      "etiqueta": "Bujía de encendido",
      "categoriaGeomotor": "Motor",
      "alias": [
        "bujía",
        "bujia",
        "spark",
        "bujía de moto"
      ],
      "top15": true
    },
    {
      "id": "tripas_camaras",
      "etiqueta": "Tripas / cámaras de caucho",
      "categoriaGeomotor": "Cauchos y tripas",
      "alias": [
        "tripa",
        "cámara",
        "camara",
        "cámara de aire",
        "inner tube"
      ],
      "top15": true
    },
    {
      "id": "guaya_croche",
      "etiqueta": "Guaya de croche (embrague)",
      "categoriaGeomotor": "Manubrios y puños",
      "alias": [
        "guaya de croche",
        "guaya de embrague",
        "cable de clutch",
        "guaya clutch"
      ],
      "top15": true
    },
    {
      "id": "guaya_acelerador",
      "etiqueta": "Guaya de acelerador",
      "categoriaGeomotor": "Manubrios y puños",
      "alias": [
        "guaya de acelerador",
        "cable de acelerador",
        "guaya gas"
      ],
      "top15": true
    },
    {
      "id": "discos_embrague_moto",
      "etiqueta": "Discos de embrague (croche)",
      "categoriaGeomotor": "Transmisión",
      "alias": [
        "discos de embrague",
        "discos de croche",
        "clutch discs",
        "disco clutch"
      ],
      "top15": true
    },
    {
      "id": "cauchos_moto",
      "etiqueta": "Cauchos / neumáticos",
      "categoriaGeomotor": "Cauchos y tripas",
      "alias": [
        "caucho",
        "neumático",
        "neumatico",
        "llanta",
        "caucho trasero",
        "caucho delantero"
      ],
      "top15": true
    },
    {
      "id": "rodamientos_rueda_moto",
      "etiqueta": "Rodamientos de rueda (6202, 6302)",
      "categoriaGeomotor": "Accesorios",
      "alias": [
        "rodamiento",
        "rolinera",
        "rosca 6202",
        "rosca 6302",
        "bearing"
      ],
      "top15": true
    },
    {
      "id": "bateria_moto",
      "etiqueta": "Batería de moto (12V gel/ácido)",
      "categoriaGeomotor": "Componentes eléctricos",
      "alias": [
        "batería",
        "bateria",
        "bateria 12v",
        "bateria gel"
      ],
      "top15": true
    },
    {
      "id": "filtro_aire_moto",
      "etiqueta": "Filtro de aire (espuma/papel)",
      "categoriaGeomotor": "Motor",
      "alias": [
        "filtro de aire",
        "filtro de espuma",
        "filtro papel moto"
      ],
      "top15": true
    },
    {
      "id": "amortiguadores_traseros_moto",
      "etiqueta": "Amortiguadores traseros",
      "categoriaGeomotor": "Amortiguadores",
      "alias": [
        "amortiguador trasero",
        "amortiguadores",
        "suspensión trasera"
      ],
      "top15": true
    },
    {
      "id": "bombillos_faro_moto",
      "etiqueta": "Bombillos / focos de faro (LED / halógeno)",
      "categoriaGeomotor": "Iluminación",
      "alias": [
        "bombillo",
        "foco",
        "faro",
        "led moto",
        "halógeno"
      ],
      "top15": true
    },
    {
      "id": "carburador_moto",
      "etiqueta": "Carburador / kit de reparación",
      "categoriaGeomotor": "Motor",
      "alias": [
        "carburador",
        "kit carburador",
        "gicles",
        "jets",
        "aguja flotante"
      ],
      "top15": true
    },
    {
      "id": "gomas_impacto_corona",
      "etiqueta": "Gomas de impacto (manzana / porta corona)",
      "categoriaGeomotor": "Transmisión",
      "alias": [
        "gomas de impacto",
        "cauchos de manzana",
        "porta corona",
        "rubber damper"
      ],
      "top15": false
    },
    {
      "id": "eslabon_candado_cadena",
      "etiqueta": "Eslabón candado de cadena",
      "categoriaGeomotor": "Transmisión",
      "alias": [
        "eslabón candado",
        "candado de cadena",
        "master link"
      ],
      "top15": false
    },
    {
      "id": "grasa_cadenas",
      "etiqueta": "Grasa para cadenas",
      "categoriaGeomotor": "Aceites y lubricantes",
      "alias": [
        "grasa de cadena",
        "lubricante de cadena"
      ],
      "top15": false
    },
    {
      "id": "eje_trasero_moto",
      "etiqueta": "Eje trasero",
      "categoriaGeomotor": "Transmisión",
      "alias": [
        "eje trasero",
        "eje de rueda",
        "eje rin"
      ],
      "top15": false
    },
    {
      "id": "disco_freno_delantero_moto",
      "etiqueta": "Disco de freno delantero",
      "categoriaGeomotor": "Frenos",
      "alias": [
        "disco de freno",
        "disco delantero",
        "rotor"
      ],
      "top15": false
    },
    {
      "id": "liquido_frenos_moto",
      "etiqueta": "Líquido de frenos DOT3/DOT4",
      "categoriaGeomotor": "Frenos",
      "alias": [
        "líquido de frenos",
        "dot3",
        "dot4",
        "brake fluid"
      ],
      "top15": false
    },
    {
      "id": "manilla_freno_moto",
      "etiqueta": "Manilla de freno",
      "categoriaGeomotor": "Manubrios y puños",
      "alias": [
        "manilla de freno",
        "palanca de freno"
      ],
      "top15": false
    },
    {
      "id": "kit_gomas_caliper_moto",
      "etiqueta": "Kit de gomas de mordaza / caliper",
      "categoriaGeomotor": "Frenos",
      "alias": [
        "gomas de caliper",
        "kit caliper",
        "mordaza",
        "caliper"
      ],
      "top15": false
    },
    {
      "id": "resorte_pedal_freno",
      "etiqueta": "Resorte de pedal de freno",
      "categoriaGeomotor": "Frenos",
      "alias": [
        "resorte de pedal",
        "resorte freno"
      ],
      "top15": false
    },
    {
      "id": "varilla_freno_moto",
      "etiqueta": "Varilla de freno",
      "categoriaGeomotor": "Frenos",
      "alias": [
        "varilla de freno",
        "varilla freno trasero"
      ],
      "top15": false
    },
    {
      "id": "leva_freno_trasera",
      "etiqueta": "Leva de freno trasera",
      "categoriaGeomotor": "Frenos",
      "alias": [
        "leva de freno",
        "leva trasera"
      ],
      "top15": false
    },
    {
      "id": "separadores_embrague",
      "etiqueta": "Separadores de metal (embrague)",
      "categoriaGeomotor": "Transmisión",
      "alias": [
        "separadores",
        "steels clutch",
        "separadores de croche"
      ],
      "top15": false
    },
    {
      "id": "resortes_prensa_embrague",
      "etiqueta": "Resortes de prensa",
      "categoriaGeomotor": "Transmisión",
      "alias": [
        "resortes de prensa",
        "resortes clutch"
      ],
      "top15": false
    },
    {
      "id": "empacadura_tapa_croche",
      "etiqueta": "Empacadura de tapa de croche",
      "categoriaGeomotor": "Transmisión",
      "alias": [
        "empacadura de croche",
        "junta tapa embrague"
      ],
      "top15": false
    },
    {
      "id": "aceite_20w50_moto",
      "etiqueta": "Aceite 20W50 de moto",
      "categoriaGeomotor": "Aceites y lubricantes",
      "alias": [
        "aceite 20w50",
        "aceite de moto",
        "20w50"
      ],
      "top15": false
    },
    {
      "id": "manilla_croche",
      "etiqueta": "Manilla de croche",
      "categoriaGeomotor": "Manubrios y puños",
      "alias": [
        "manilla de croche",
        "manilla de embrague",
        "palanca clutch"
      ],
      "top15": false
    },
    {
      "id": "base_manilla",
      "etiqueta": "Base / soporte de manilla",
      "categoriaGeomotor": "Manubrios y puños",
      "alias": [
        "base de manilla",
        "soporte de manilla",
        "perch clutch"
      ],
      "top15": false
    },
    {
      "id": "tensor_guaya",
      "etiqueta": "Tensor de guaya",
      "categoriaGeomotor": "Manubrios y puños",
      "alias": [
        "tensor de guaya",
        "tensor cable"
      ],
      "top15": false
    },
    {
      "id": "protector_rin_corbata",
      "etiqueta": "Protector de rin (corbata)",
      "categoriaGeomotor": "Cauchos y tripas",
      "alias": [
        "corbata",
        "protector de rin",
        "rim strip"
      ],
      "top15": false
    },
    {
      "id": "parchos_pega",
      "etiqueta": "Parchos y pega",
      "categoriaGeomotor": "Cauchos y tripas",
      "alias": [
        "parchos",
        "pega de tripa",
        "parche"
      ],
      "top15": false
    },
    {
      "id": "valvula_camara",
      "etiqueta": "Válvula",
      "categoriaGeomotor": "Cauchos y tripas",
      "alias": [
        "válvula",
        "valvula",
        "niple"
      ],
      "top15": false
    },
    {
      "id": "amortiguadores_delanteros_barras",
      "etiqueta": "Amortiguadores delanteros (barras / telescópicas)",
      "categoriaGeomotor": "Bastones",
      "alias": [
        "barras",
        "telescópicas",
        "horquilla",
        "amortiguador delantero"
      ],
      "top15": false
    },
    {
      "id": "retenes_barra",
      "etiqueta": "Retenes de barra",
      "categoriaGeomotor": "Bastones",
      "alias": [
        "retenes de barra",
        "retenes horquilla"
      ],
      "top15": false
    },
    {
      "id": "guardapolvos_barra",
      "etiqueta": "Guardapolvos de barra",
      "categoriaGeomotor": "Bastones",
      "alias": [
        "guardapolvo",
        "guardapolvos de barra"
      ],
      "top15": false
    },
    {
      "id": "aceite_barras_fork",
      "etiqueta": "Aceite hidráulico para barras (fork oil)",
      "categoriaGeomotor": "Aceites y lubricantes",
      "alias": [
        "fork oil",
        "aceite de barras",
        "aceite horquilla"
      ],
      "top15": false
    },
    {
      "id": "capuchon_bujia",
      "etiqueta": "Capuchón de bujía (cachimba)",
      "categoriaGeomotor": "Motor",
      "alias": [
        "capuchón",
        "cachimba",
        "pipa de bujía"
      ],
      "top15": false
    },
    {
      "id": "bobina_alta_moto",
      "etiqueta": "Bobina de alta",
      "categoriaGeomotor": "Componentes eléctricos",
      "alias": [
        "bobina",
        "bobina de alta",
        "coil"
      ],
      "top15": false
    },
    {
      "id": "cdi_moto",
      "etiqueta": "CDI",
      "categoriaGeomotor": "Componentes eléctricos",
      "alias": [
        "cdi",
        "caja cdi",
        "ignition cdi"
      ],
      "top15": false
    },
    {
      "id": "regulador_rectificador",
      "etiqueta": "Regulador / rectificador de corriente",
      "categoriaGeomotor": "Componentes eléctricos",
      "alias": [
        "regulador",
        "rectificador",
        "regulador de voltaje"
      ],
      "top15": false
    },
    {
      "id": "solenoide_arranque",
      "etiqueta": "Solenoide de arranque (chanchito)",
      "categoriaGeomotor": "Componentes eléctricos",
      "alias": [
        "solenoide",
        "chanchito",
        "relé de arranque",
        "rele arranque"
      ],
      "top15": false
    },
    {
      "id": "fusibles_moto",
      "etiqueta": "Fusibles",
      "categoriaGeomotor": "Componentes eléctricos",
      "alias": [
        "fusible",
        "fusibles"
      ],
      "top15": false
    },
    {
      "id": "filtro_gasolina_moto",
      "etiqueta": "Filtro de gasolina para moto",
      "categoriaGeomotor": "Motor",
      "alias": [
        "filtro de gasolina",
        "filtro de nafta"
      ],
      "top15": false
    },
    {
      "id": "tobera_admision",
      "etiqueta": "Tobera / múltiple de admisión",
      "categoriaGeomotor": "Motor",
      "alias": [
        "tobera",
        "múltiple de admisión",
        "intake boot"
      ],
      "top15": false
    }
  ];
  var PIEZAS_TOP15_MOTO = PIEZAS_GUIA_MOTO.filter((p) => p.top15);
  var POR_ID2 = new Map(PIEZAS_GUIA_MOTO.map((p) => [p.id, p]));

  // src/utils/verticalVehiculo.ts
  var VERTICAL_MOTO = "moto";

  // src/utils/clasificarCategoriaProducto.ts
  var RELLENO = /* @__PURE__ */ new Set(["de", "del", "la", "el", "los", "las", "para", "con", "y", "e", "en", "al"]);
  var EXCLUIR_AUTO = /* @__PURE__ */ new Set([
    "axial",
    "axiales",
    "direccion",
    "piston",
    "alternador",
    "accesorios",
    "herraje",
    "herrajes"
  ]);
  var EXCLUIR_MOTO = /* @__PURE__ */ new Set(["jets"]);
  function normalizarTexto(valor) {
    return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
  }
  function tokensDe(valor) {
    return normalizarTexto(valor).split(" ").filter((token) => token && !RELLENO.has(token));
  }
  function mismaPalabra(a, b) {
    if (a === b) return true;
    const corta = a.length <= b.length ? a : b;
    const larga = a.length <= b.length ? b : a;
    if (corta.length < 3 || !larga.startsWith(corta)) return false;
    const resto = larga.slice(corta.length);
    return resto === "s" || resto === "es";
  }
  function contieneFrase(tokens, frase) {
    const n = frase.length;
    if (n === 0 || n > tokens.length) return false;
    for (let i = 0; i <= tokens.length - n; i += 1) {
      let coincide = true;
      for (let j = 0; j < n; j += 1) {
        if (!mismaPalabra(tokens[i + j], frase[j])) {
          coincide = false;
          break;
        }
      }
      if (coincide) return true;
    }
    return false;
  }
  function construirFrases(extras, piezas, excluir) {
    const frases = [];
    const vistas = /* @__PURE__ */ new Set();
    let orden = 0;
    const agregar = (texto, categoria, respetarExclusion) => {
      const tokens = tokensDe(texto);
      if (tokens.length === 0) return;
      if (respetarExclusion && tokens.length === 1 && excluir.has(tokens[0])) return;
      const clave = `${categoria}|${tokens.join(" ")}`;
      if (vistas.has(clave)) return;
      vistas.add(clave);
      frases.push({ tokens, categoria, orden });
      orden += 1;
    };
    for (const [texto, categoria] of extras) agregar(texto, categoria, false);
    for (const pieza of piezas) {
      agregar(pieza.etiqueta, pieza.categoriaGeomotor, true);
      for (const alias of pieza.alias) agregar(alias, pieza.categoriaGeomotor, true);
    }
    return frases;
  }
  var EXTRAS_AUTO = [
    ["sensor", "Sensores automotrices"],
    ["sensores", "Sensores automotrices"],
    ["diesel", "Motores a diesel y componentes"],
    ["bomba de inyeccion", "Motores a diesel y componentes"],
    ["filtro", "Filtros"],
    ["conector", "Conectores"],
    ["conectores", "Conectores"],
    ["conexion electrica", "Conectores"],
    ["arnes", "Conectores"],
    ["homocinetica", "Transmisiones"],
    ["tripoide", "Transmisiones"],
    ["cardan", "Transmisiones"],
    ["cruceta", "Transmisiones"],
    ["semieje", "Transmisiones"],
    ["punta de eje", "Transmisiones"],
    ["guardapolvo de homocinetica", "Transmisiones"],
    ["sincronico", "Cajas y componentes"],
    ["selectora", "Cajas y componentes"],
    ["caja de velocidad", "Cajas y componentes"],
    ["axial de direccion", "Tren Delantero"],
    ["bomba de direccion", "Tren Delantero"],
    ["caja de direccion", "Tren Delantero"],
    ["cremallera", "Tren Delantero"],
    ["terminal de bateria", "Baterías"],
    ["borne de bateria", "Baterías"],
    ["piston de freno", "Frenos"],
    ["disco de embrague", "Embrague"],
    ["rodamiento de embrague", "Embrague"],
    ["prensa de embrague", "Embrague"],
    ["bombin de freno", "Frenos"],
    ["bomba de freno", "Frenos"],
    ["bomba de aceite", "Motores y componentes"],
    ["resorte de valvula", "Motores y componentes"],
    ["asiento de valvula", "Motores y componentes"],
    ["goma de valvula", "Motores y componentes"],
    ["sello de bujia", "Bujías y encendido"],
    ["asiento de motor", "Motores y componentes"],
    ["soporte de motor", "Motores y componentes"],
    ["base de motor", "Motores y componentes"],
    ["rotor de distribuidor", "Bujías y encendido"],
    ["tapa de distribuidor", "Bujías y encendido"],
    ["piston", "Motores y componentes"],
    ["anillo", "Motores y componentes"],
    ["concha", "Motores y componentes"],
    ["ciguenal", "Motores y componentes"],
    ["empacadura", "Motores y componentes"],
    ["kit empacadura", "Motores y componentes"],
    ["tornillo de camara", "Motores y componentes"],
    ["taquete", "Motores y componentes"],
    ["porta taquete", "Motores y componentes"],
    ["axial", "Motores y componentes"],
    ["culata", "Motores y componentes"],
    ["bulon", "Motores y componentes"],
    ["camisa", "Motores y componentes"],
    ["valvula", "Motores y componentes"],
    ["radiador", "Motores y componentes"],
    ["carburador", "Motores y componentes"],
    ["inyector", "Motores y componentes"],
    ["multiple de admision", "Motores y componentes"],
    ["multiple de escape", "Motores y componentes"],
    ["tapa de valvula", "Motores y componentes"],
    ["alternador", "Motores y componentes"],
    ["motor de arranque", "Motores y componentes"],
    ["junta", "Motores y componentes"],
    ["correa", "Correas y bandas"],
    ["banda", "Correas y bandas"],
    ["aceite", "Aceites y lubricantes"],
    ["lubricante", "Aceites y lubricantes"],
    ["valvulina", "Aceites y lubricantes"],
    ["grasa", "Aceites y lubricantes"],
    ["bateria", "Baterías"],
    ["caucho", "Cauchos y rines"],
    ["neumatico", "Cauchos y rines"],
    ["llanta", "Cauchos y rines"],
    ["rin", "Cauchos y rines"],
    ["faro", "Luces y faros"],
    ["farola", "Luces y faros"],
    ["bombillo", "Luces y faros"],
    ["cocuyo", "Luces y faros"],
    ["exploradora", "Luces y faros"],
    ["neblinero", "Luces y faros"],
    ["aire acondicionado", "Aire acondicionado Automotriz"],
    ["evaporador", "Aire acondicionado Automotriz"],
    ["condensador", "Aire acondicionado Automotriz"],
    ["compresor de aire", "Aire acondicionado Automotriz"],
    ["parabrisas", "Vidrios"],
    ["vidrio", "Vidrios"],
    ["luneta", "Vidrios"],
    ["tapiceria", "Componentes de tapicería"],
    ["tapiz", "Componentes de tapicería"],
    ["vestidura", "Componentes de tapicería"],
    ["forro de asiento", "Componentes de tapicería"],
    ["asiento", "Componentes de tapicería"],
    ["puerta", "Componentes de puertas"],
    ["cerradura", "Componentes de puertas"],
    ["manija", "Componentes de puertas"],
    ["elevavidrio", "Componentes de puertas"],
    ["radio", "Autosonido"],
    ["corneta", "Autosonido"],
    ["estereo", "Autosonido"],
    ["autostereo", "Autosonido"],
    ["amplificador", "Autosonido"],
    ["parachoque", "Carrocería"],
    ["paragolpe", "Carrocería"],
    ["guardafango", "Carrocería"],
    ["bomper", "Carrocería"],
    ["estribo", "Carrocería"],
    ["capot", "Carrocería"],
    ["accesorio", "Accesorios"]
  ];
  var EXTRAS_MOTO = [
    ["casco", "Cascos y Ropa"],
    ["guante", "Cascos y Ropa"],
    ["impermeable", "Cascos y Ropa"],
    ["maleta", "Maletas"],
    ["maletero", "Maletas"],
    ["baul", "Maletas"],
    ["alarma", "Alarmas"],
    ["manubrio", "Manubrios y puños"],
    ["puño", "Manubrios y puños"],
    ["guaya", "Manubrios y puños"],
    ["asiento", "Asientos y Carrocería"],
    ["carenaje", "Asientos y Carrocería"],
    ["carenado", "Asientos y Carrocería"],
    ["aceite", "Aceites y lubricantes"],
    ["lubricante", "Aceites y lubricantes"],
    ["filtro", "Motor"]
  ];
  var FRASES_AUTO = construirFrases(EXTRAS_AUTO, PIEZAS_GUIA_AUTO, EXCLUIR_AUTO);
  var FRASES_MOTO = construirFrases(EXTRAS_MOTO, PIEZAS_GUIA_MOTO, EXCLUIR_MOTO);
  function fraseGanadora(frases, tokens) {
    let ganadora = null;
    for (const frase of frases) {
      if (!contieneFrase(tokens, frase.tokens)) continue;
      if (!ganadora || frase.tokens.length > ganadora.tokens.length || frase.tokens.length === ganadora.tokens.length && frase.orden < ganadora.orden) {
        ganadora = frase;
      }
    }
    return ganadora;
  }
  function clasificarCategoriaPorNombre(nombre, vertical) {
    const tokens = tokensDe(nombre);
    if (tokens.length === 0) return null;
    const frases = vertical === VERTICAL_MOTO ? FRASES_MOTO : FRASES_AUTO;
    const ganadora = fraseGanadora(frases, tokens);
    if (ganadora) return ganadora.categoria;
    if (vertical !== VERTICAL_MOTO && tokens.some((token) => /^\d+pk\d*$/.test(token))) {
      return "Correas y bandas";
    }
    return null;
  }
  function categoriaRespaldoImportacion(vertical) {
    return vertical === VERTICAL_MOTO ? "Accesorios" : "Otros";
  }
  function resumenClasificacionImportacion(vertical, porNombre, enRespaldo) {
    const partes = [];
    if (porNombre > 0) {
      partes.push(
        porNombre === 1 ? "Clasificamos 1 por el nombre." : `Clasificamos ${porNombre} por el nombre.`
      );
    }
    if (enRespaldo > 0) {
      const destino = categoriaRespaldoImportacion(vertical);
      partes.push(enRespaldo === 1 ? `1 quedó en ${destino}.` : `${enRespaldo} quedaron en ${destino}.`);
    }
    return partes.join(" ");
  }

  // src/utils/limiteDescripcionProducto.ts
  var LIMITE_DESCRIPCION_PRODUCTO = 2e3;

  // src/utils/monedaProducto.ts
  function sinAcentos(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function normalizarMonedaImport(valor) {
    if (valor == null) return null;
    const raw = valor.trim();
    if (!raw) return null;
    const t = sinAcentos(raw.toLowerCase());
    if (t === "bs" || t === "ves" || t === "bsf") return "BS";
    if (t.startsWith("bs") && t.length <= 8 && !t.includes("usd")) return "BS";
    if (t.includes("bolivar") && !t.includes("dolar")) return "BS";
    if (t === "usd" || t === "us$" || t === "u$s" || t === "$" || t.includes("usd") || t.includes("dolar") || t.includes("dollar") || t.includes("estadounidense")) {
      return "USD";
    }
    return null;
  }

  // src/utils/precioProducto.ts
  var PRECIO_DECIMAL_RE = /^\d+(?:[.,]\d{1,2})?$/;
  function parsePrecioProducto(valor) {
    const limpio = valor.trim();
    if (!limpio || !PRECIO_DECIMAL_RE.test(limpio)) return null;
    const n = Number(limpio.replace(",", "."));
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.round(n * 100) / 100;
  }

  // src/utils/stockActualInventario.ts
  function parseStockActualInput(raw) {
    const t = raw.trim();
    if (!t) return { ok: true, value: null };
    if (!/^\d+$/.test(t)) {
      return { ok: false, error: "La cantidad debe ser un numero entero (0 o mas), o dejala vacia." };
    }
    const n = Number.parseInt(t, 10);
    if (!Number.isFinite(n) || n < 0 || n > 999999) {
      return { ok: false, error: "La cantidad no es valida." };
    }
    return { ok: true, value: n };
  }
  function avisoDesdeStockActual(stock) {
    if (stock <= 0) return null;
    if (stock === 1) return "unica";
    if (stock <= 3) return "pocas";
    if (stock >= 6) return "muchas";
    return null;
  }
  function patchDesdeStockActual(stock, opts) {
    var _a;
    if (stock == null) {
      const patch = { stock_actual: null };
      if (opts && "avisoManualSiSinStock" in (opts != null ? opts : {})) {
        patch.disponibilidad_aviso = (_a = opts == null ? void 0 : opts.avisoManualSiSinStock) != null ? _a : null;
      }
      return patch;
    }
    if (stock <= 0) {
      return {
        stock_actual: 0,
        disponibilidad_aviso: null,
        activo: false,
        pausado_por_stock_vencido: false
      };
    }
    return {
      stock_actual: stock,
      disponibilidad_aviso: avisoDesdeStockActual(stock),
      activo: true,
      stock_confirmado_at: (/* @__PURE__ */ new Date()).toISOString(),
      pausado_por_stock_vencido: false
    };
  }

  // src/utils/adaptarExcelApify.ts
  var MAX_FILAS_APIFY = 1e3;
  var CODIGO_RE = /^[A-Z0-9][A-Z0-9._-]{0,63}$/;
  var COLUMNAS_LISTAS = [
    "codigo",
    "nombre",
    "categoria",
    "comentarios",
    "precio",
    "moneda",
    "cantidad",
    "imagen_url"
  ];
  function normalizarCodigo(raw) {
    return raw.trim().toUpperCase().replace(/\s+/g, "-");
  }
  function textoCelda(valor) {
    if (valor == null) return "";
    if (typeof valor === "number" && Number.isFinite(valor)) {
      if (Number.isInteger(valor)) return String(valor);
      return String(Math.round(valor * 100) / 100);
    }
    if (typeof valor === "string") return valor.trim();
    return "";
  }
  function leerCampo(row, nombre) {
    const buscado = nombre.toLowerCase();
    for (const clave of Object.keys(row)) {
      if (clave.toLowerCase() === buscado) return textoCelda(row[clave]);
    }
    return "";
  }
  function fotosDeFila(row) {
    const urls = [];
    for (let i = 0; i < 4; i += 1) {
      const url = leerCampo(row, `images/${i}`);
      if (!url.startsWith("http")) continue;
      if (!urls.includes(url)) urls.push(url);
    }
    if (urls.length === 0) {
      const mini = leerCampo(row, "thumbnail");
      if (mini.startsWith("http")) urls.push(mini);
    }
    return urls;
  }
  function leerFilasExcelApify(buffer) {
    const libro = read(buffer, { type: "array" });
    const hoja2 = libro.SheetNames[0];
    if (!hoja2) return [];
    const filas = utils.sheet_to_json(libro.Sheets[hoja2], {
      defval: null,
      raw: true
    });
    return filas;
  }
  function adaptarFilasApify(rows, vertical) {
    const vacio = {
      filas: [],
      errores: [],
      omitidasSinFoto: 0,
      descripcionesRecortadas: 0,
      clasificadosPorNombre: 0,
      quedaronEnRespaldo: 0
    };
    if (rows.length === 0) {
      vacio.errores.push("El archivo no tiene publicaciones.");
      return vacio;
    }
    const tieneItem = Object.keys(rows[0]).some((clave) => clave.toLowerCase() === "itemid");
    if (!tieneItem) {
      vacio.errores.push("Este archivo no parece de Apify: falta la columna itemId.");
      return vacio;
    }
    const filas = [];
    const errores = [];
    let omitidasSinFoto = 0;
    let descripcionesRecortadas = 0;
    let clasificadosPorNombre = 0;
    let quedaronEnRespaldo = 0;
    rows.forEach((row, indice) => {
      var _a;
      const rowNumber = indice + 2;
      const codigo = normalizarCodigo(leerCampo(row, "itemId"));
      const nombreRaw = leerCampo(row, "title");
      if (!codigo && !nombreRaw) return;
      if (!codigo || !CODIGO_RE.test(codigo)) {
        errores.push(`Fila ${rowNumber}: el código de Mercado Libre no es válido (${codigo || "vacío"}).`);
        return;
      }
      if (!nombreRaw) {
        errores.push(`Fila ${rowNumber}: falta el título.`);
        return;
      }
      const fotos = fotosDeFila(row);
      if (fotos.length === 0) {
        omitidasSinFoto += 1;
        return;
      }
      const precio = parsePrecioProducto(leerCampo(row, "price"));
      if (precio == null) {
        errores.push(`Fila ${rowNumber}: el precio no es válido.`);
        return;
      }
      const moneda = (_a = normalizarMonedaImport(leerCampo(row, "currency"))) != null ? _a : "USD";
      const cantidadParsed = parseStockActualInput(leerCampo(row, "availableQuantity"));
      if (!cantidadParsed.ok) {
        errores.push(`Fila ${rowNumber}: ${cantidadParsed.error}`);
        return;
      }
      let comentarios = leerCampo(row, "description");
      if (comentarios.length > LIMITE_DESCRIPCION_PRODUCTO) {
        comentarios = comentarios.slice(0, LIMITE_DESCRIPCION_PRODUCTO);
        descripcionesRecortadas += 1;
      }
      const porNombre = clasificarCategoriaPorNombre(nombreRaw, vertical);
      const origenCategoria = porNombre ? "nombre" : "respaldo";
      if (porNombre) clasificadosPorNombre += 1;
      else quedaronEnRespaldo += 1;
      filas.push({
        rowNumber,
        codigo,
        nombre: nombreRaw.toUpperCase(),
        categoria: porNombre != null ? porNombre : categoriaRespaldoImportacion(vertical),
        origenCategoria,
        comentarios: comentarios || null,
        precio,
        moneda,
        cantidad: cantidadParsed.value,
        imagenesUrl: fotos
      });
    });
    if (filas.length > MAX_FILAS_APIFY) {
      return {
        ...vacio,
        errores: [
          `Hay ${filas.length} publicaciones con foto. Esta pantalla prepara hasta ${MAX_FILAS_APIFY}. En Apify usa Max results ${MAX_FILAS_APIFY} o menos.`
        ]
      };
    }
    return {
      filas,
      errores,
      omitidasSinFoto,
      descripcionesRecortadas,
      clasificadosPorNombre,
      quedaronEnRespaldo
    };
  }
  function filasApifyParaExcel(filas) {
    return filas.map((fila) => {
      var _a;
      return [
        fila.codigo,
        fila.nombre,
        fila.categoria,
        (_a = fila.comentarios) != null ? _a : "",
        Number.isInteger(fila.precio) ? String(fila.precio) : fila.precio.toFixed(2),
        fila.moneda,
        fila.cantidad == null ? "" : String(fila.cantidad),
        fila.imagenesUrl.join(";")
      ];
    });
  }
  function columnasExcelApify() {
    return COLUMNAS_LISTAS;
  }

  // src/utils/codigosImportacionDuplicados.ts
  var MAX_FOTOS = 4;
  function normalizarNombreClaveImport(nombre) {
    return nombre.trim().toUpperCase().replace(/\s+/g, " ");
  }
  function numeroSufijo(base, codigo) {
    const prefijo = `${base}-`;
    if (!codigo.startsWith(prefijo)) return null;
    const resto = codigo.slice(prefijo.length);
    if (!/^[1-9]\d*$/.test(resto)) return null;
    const n = Number(resto);
    return n >= 2 ? n : null;
  }
  function unirFotos(filas) {
    const urls = [];
    const vistas = /* @__PURE__ */ new Set();
    for (const fila of filas) {
      for (const url of fila.imagenesUrl) {
        const limpia = url.trim();
        if (!limpia || vistas.has(limpia)) continue;
        vistas.add(limpia);
        urls.push(limpia);
      }
    }
    if (urls.length <= MAX_FOTOS) return { urls, sobraron: 0 };
    return { urls: urls.slice(0, MAX_FOTOS), sobraron: urls.length - MAX_FOTOS };
  }
  function siguienteCodigoLibre(base, ocupados, porCodigo) {
    if (!ocupados.has(base) && !porCodigo.has(base)) return base;
    for (let n = 2; n < 1e3; n += 1) {
      const candidato = `${base}-${n}`;
      if (!ocupados.has(candidato) && !porCodigo.has(candidato)) return candidato;
    }
    return `${base}-${Date.now()}`;
  }
  function resolverCodigosRepetidos(filas, existentes) {
    var _a, _b;
    const avisos = [];
    let unidos = 0;
    let separados = 0;
    const porCodigo = /* @__PURE__ */ new Map();
    for (const existente of existentes) {
      const codigo = existente.codigo.trim();
      if (!codigo || porCodigo.has(codigo)) continue;
      porCodigo.set(codigo, normalizarNombreClaveImport(existente.nombre));
    }
    const sueltas = [];
    const grupos = /* @__PURE__ */ new Map();
    filas.forEach((fila, indice) => {
      var _a2, _b2;
      const codigo = (_b2 = (_a2 = fila.codigo) == null ? void 0 : _a2.trim()) != null ? _b2 : "";
      if (!codigo) {
        sueltas.push({ indice, fila });
        return;
      }
      let grupo = grupos.get(codigo);
      if (!grupo) {
        grupo = { indice, filas: [] };
        grupos.set(codigo, grupo);
      }
      grupo.filas.push({ indice, fila });
    });
    const simples = [];
    const multiples = [];
    for (const [codigo, grupo] of grupos) {
      const baldes = /* @__PURE__ */ new Map();
      const ordenNombres = [];
      for (const entrada of grupo.filas) {
        const nombreClave = normalizarNombreClaveImport(entrada.fila.nombre);
        const lista = baldes.get(nombreClave);
        if (!lista) {
          baldes.set(nombreClave, [entrada]);
          ordenNombres.push(nombreClave);
        } else {
          lista.push(entrada);
        }
      }
      const piezas = ordenNombres.map((nombreClave) => {
        const entradas = baldes.get(nombreClave);
        const ultima = entradas[entradas.length - 1].fila;
        const fotos = unirFotos(entradas.map((e) => e.fila));
        if (fotos.sobraron > 0) {
          avisos.push(
            `Código ${codigo} («${ultima.nombre}»): había más de 4 fotos; se guardan las primeras 4.`
          );
        }
        if (entradas.length > 1) {
          unidos += entradas.length - 1;
          const nums = entradas.map((e) => e.fila.rowNumber).join(", ");
          avisos.push(
            `Código ${codigo} («${ultima.nombre}»): las filas ${nums} son el mismo repuesto y se unieron en uno.`
          );
        }
        return {
          indice: entradas[0].indice,
          nombreClave,
          fila: {
            ...ultima,
            rowNumber: entradas[0].fila.rowNumber,
            codigo,
            imagenesUrl: fotos.urls
          }
        };
      });
      if (piezas.length === 1) simples.push(piezas[0]);
      else multiples.push({ codigo, piezas });
    }
    const ocupados = /* @__PURE__ */ new Set();
    const salida = [...sueltas];
    for (const pieza of simples) {
      const codigo = (_b = (_a = pieza.fila.codigo) == null ? void 0 : _a.trim()) != null ? _b : "";
      if (codigo) ocupados.add(codigo);
      salida.push({ indice: pieza.indice, fila: pieza.fila });
    }
    for (const grupo of multiples) {
      const { codigo, piezas } = grupo;
      const pendientes = [];
      const asignadas = [];
      for (const pieza of piezas) {
        if (porCodigo.get(codigo) === pieza.nombreClave && !ocupados.has(codigo)) {
          ocupados.add(codigo);
          porCodigo.set(codigo, pieza.nombreClave);
          asignadas.push({ indice: pieza.indice, fila: { ...pieza.fila, codigo } });
          continue;
        }
        let sufijoHallado = null;
        for (const [cod, nombre] of porCodigo) {
          if (nombre !== pieza.nombreClave || ocupados.has(cod)) continue;
          if (numeroSufijo(codigo, cod) == null) continue;
          sufijoHallado = cod;
          break;
        }
        if (sufijoHallado) {
          ocupados.add(sufijoHallado);
          porCodigo.set(sufijoHallado, pieza.nombreClave);
          asignadas.push({ indice: pieza.indice, fila: { ...pieza.fila, codigo: sufijoHallado } });
          continue;
        }
        pendientes.push(pieza);
      }
      for (const pieza of pendientes) {
        const asignado = siguienteCodigoLibre(codigo, ocupados, porCodigo);
        ocupados.add(asignado);
        porCodigo.set(asignado, pieza.nombreClave);
        asignadas.push({ indice: pieza.indice, fila: { ...pieza.fila, codigo: asignado } });
        if (asignado !== codigo) {
          separados += 1;
          avisos.push(
            `Código ${codigo} repetido con otro nombre («${pieza.fila.nombre}») se guardará como ${asignado}.`
          );
        }
      }
      if (porCodigo.has(codigo) && !ocupados.has(codigo)) {
        avisos.push(
          `El código ${codigo} ya existe con otro nombre y se dejó como está. Los repetidos del archivo se guardaron aparte.`
        );
      }
      salida.push(...asignadas);
    }
    salida.sort((a, b) => a.indice - b.indice);
    const partes = [];
    if (unidos > 0) {
      partes.push(
        `${unidos} fila(s) con el mismo código y nombre se unieron en un solo producto.`
      );
    }
    if (separados > 0) {
      partes.push(
        `${separados} código(s) repetido(s) con otro nombre se guardarán con un sufijo.`
      );
    }
    return { filas: salida.map((s) => s.fila), avisos, resumen: partes.join(" ") };
  }

  // src/utils/imagenProducto.ts
  var MAX_MB_FOTO_PRODUCTO = 2;
  var MAX_BYTES_FOTO_PRODUCTO = MAX_MB_FOTO_PRODUCTO * 1024 * 1024;
  var TARGET_BYTES_FOTO_PRODUCTO = 1200 * 1024;
  var THUMB_TARGET_BYTES_PRODUCTO = 90 * 1024;
  var MARKER_OBJECT_PUBLIC = "/storage/v1/object/public/";
  function pathStorageMiniaturaDesdePath(path) {
    const p = path.trim();
    if (!p || /-thumb\./i.test(p)) return null;
    const next = p.replace(/(\.[a-z0-9]+)$/i, "-thumb$1");
    return next === p ? null : next;
  }
  function pathStorageDesdeUrlPublicaProducto(url) {
    if (typeof url !== "string" || !url.trim()) return null;
    const u = url.trim();
    const i = u.indexOf(MARKER_OBJECT_PUBLIC);
    if (i === -1) return null;
    let rest = u.slice(i + MARKER_OBJECT_PUBLIC.length);
    const q = rest.indexOf("?");
    if (q !== -1) rest = rest.slice(0, q);
    rest = rest.replace(/^\/+/, "");
    if (rest.startsWith("productos/")) rest = rest.slice("productos/".length);
    return rest || null;
  }

  // src/utils/productoImagenesExtra.ts
  function urlsFotosProducto(p) {
    const out = [];
    const principal = typeof p.imagen_url === "string" ? p.imagen_url.trim() : "";
    if (principal) out.push(principal);
    const extras = Array.isArray(p.imagenes_extra) ? p.imagenes_extra : [];
    for (const u of extras) {
      if (typeof u !== "string") continue;
      const t = u.trim();
      if (t && !out.includes(t)) out.push(t);
    }
    return out;
  }

  // src/utils/rateLimitCliente.ts
  var PREFIJO = "geomotor:rl:";
  function leerEstado(clave) {
    try {
      const raw = localStorage.getItem(PREFIJO + clave);
      if (!raw) return { marcas: [] };
      const parsed = JSON.parse(raw);
      return {
        marcas: Array.isArray(parsed.marcas) ? parsed.marcas.filter((n) => Number.isFinite(n)) : [],
        bloqueadoHasta: Number.isFinite(parsed.bloqueadoHasta) ? parsed.bloqueadoHasta : void 0
      };
    } catch {
      return { marcas: [] };
    }
  }
  function guardarEstado(clave, estado) {
    try {
      localStorage.setItem(PREFIJO + clave, JSON.stringify(estado));
    } catch {
    }
  }
  function formatearSegundos(ms) {
    const s = Math.max(1, Math.ceil(ms / 1e3));
    if (s < 60) return `${s}s`;
    const m = Math.ceil(s / 60);
    return `${m} min`;
  }
  function permitirAccionCliente(clave, { maxIntentos, ventanaMs, bloqueoMs = 0 }) {
    const ahora = Date.now();
    const estado = leerEstado(clave);
    if (estado.bloqueadoHasta && ahora < estado.bloqueadoHasta) {
      return {
        ok: false,
        mensaje: `Demasiados intentos. Intenta de nuevo en ${formatearSegundos(
          estado.bloqueadoHasta - ahora
        )}.`
      };
    }
    const desde = ahora - ventanaMs;
    const marcasVigentes = estado.marcas.filter((t) => t >= desde);
    if (marcasVigentes.length >= maxIntentos) {
      const bloqueadoHasta = bloqueoMs > 0 ? ahora + bloqueoMs : void 0;
      guardarEstado(clave, { marcas: marcasVigentes, bloqueadoHasta });
      return {
        ok: false,
        mensaje: bloqueoMs ? `Demasiados intentos. Intenta de nuevo en ${formatearSegundos(bloqueoMs)}.` : "Demasiados intentos. Espera un momento e intenta de nuevo."
      };
    }
    marcasVigentes.push(ahora);
    guardarEstado(clave, { marcas: marcasVigentes });
    return { ok: true };
  }

  // src/utils/vitrinaVisita.ts
  var RIF_VITRINA_AUTO = "VITRINA-AUTO";
  var RIF_VITRINA_MOTO = "VITRINA-MOTO";
  function esTiendaVitrina(rif) {
    const valor = (rif != null ? rif : "").trim().toUpperCase();
    return valor === RIF_VITRINA_AUTO || valor === RIF_VITRINA_MOTO;
  }
  function rifVitrina(vertical) {
    return vertical === "moto" ? RIF_VITRINA_MOTO : RIF_VITRINA_AUTO;
  }
  return __toCommonJS(apify_maqueta_exports);
})();
