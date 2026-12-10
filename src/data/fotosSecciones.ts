export type FotoSeccion = {
  sm: string;
  lg: string;
  pos?: string;
};

function par(id: string, pos?: string): FotoSeccion {
  return {
    sm: `/rediseno/${id}-480.webp`,
    lg: `/rediseno/${id}-960.webp`,
    pos,
  };
}

const alto = 'center 22%';
const izq = '12% center';
const der = '78% center';
const bajo = 'center 72%';
const asiento = '22% 30%';
const moto = 'center 42%';

export const FOTOS_CARRO: Record<string, FotoSeccion> = {
  Filtros: par('carros-filtros'),
  Frenos: par('carros-frenos'),
  Baterías: par('carros-baterias'),
  'Cauchos y rines': par('carros-cauchos'),
  'Amortiguadores y suspensiones': par('carros-amortiguadores'),
  'Correas y bandas': par('carros-correas'),
  'Bujías y encendido': par('carros-bujias'),
  'Aceites y lubricantes': par('carros-aceites', alto),
  'Luces y faros': par('carros-luces', alto),
  Embrague: par('carros-embrague', izq),
  'Aire acondicionado Automotriz': par('carros-aire'),
  'Tren Delantero': par('carros-tren'),
  Transmisiones: par('carros-embrague', der),
  Autosonido: par('carros-autosonido'),
  Accesorios: par('carros-accesorios'),
  Carrocería: par('carros-carroceria'),
  'Motores y componentes': par('carros-motores'),
  'Motores a diesel y componentes': par('carros-diesel'),
};

export const FOTOS_MOTO: Record<string, FotoSeccion> = {
  Frenos: par('motos-frenos'),
  Transmisión: par('motos-transmision'),
  Motor: par('motos-motor'),
  'Aceites y lubricantes': par('carros-aceites', alto),
  'Cauchos y tripas': par('motos-cauchos'),
  Iluminación: par('motos-iluminacion'),
  'Manubrios y puños': par('motos-manubrios'),
  'Asientos y Carrocería': par('motos-asientos', asiento),
  Maletas: par('motos-maletas', izq),
  'Cascos y Ropa': par('motos-cascos'),
  Alarmas: par('motos-alarmas'),
  Amortiguadores: par('motos-amortiguadores'),
  Bastones: par('motos-bastones', bajo),
  'Componentes eléctricos': par('carros-baterias'),
  Accesorios: par('motos-accesorios'),
};

export const FOTOS_TALLER: Record<string, FotoSeccion> = {
  'Mecánica Ligera': par('carros-motores'),
  'Mecánica Pesada': par('carros-diesel'),
  Frenos: par('carros-frenos'),
  Inyección: par('carros-correas'),
  'Latonería y Pintura': par('carros-carroceria'),
  'Reparación de Cajas AT/Sinc': par('carros-embrague', der),
  Electroauto: par('carros-baterias'),
  Suspensiones: par('carros-amortiguadores'),
  'Cajetines de dirección': par('carros-tren'),
  Personalización: par('talleres-personalizacion'),
  Camiones: par('talleres-camiones'),
  'Tapicería automotriz': par('carros-accesorios'),
  'Aire acondicionado': par('carros-aire'),
  Autolavados: par('talleres-lavado'),
  'Reparación de computadoras': par('talleres-computadoras'),
  'Codificación de llaves': par('talleres-llaves'),
  'Instalación de sonido': par('carros-autosonido'),
  'Alineación y balanceo de cauchos': par('carros-cauchos'),
  'Reparación de chasis y compacto': par('talleres-chasis'),
  'Reparación de mecanismos eleva vidrios': par('talleres-vidrios', izq),
};

export const FOTOS_GRUA: Record<string, FotoSeccion> = {
  plataforma: par('gruas-plataforma'),
  tiro_gancho: par('gruas-gancho', izq),
  motos: par('gruas-motos', moto),
  pesada: par('gruas-pesada'),
};
