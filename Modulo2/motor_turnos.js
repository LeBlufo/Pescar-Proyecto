'use strict';

// =====================================================================
// Dado Volteado - Ludoteca
// Motor de turnos
// =====================================================================

const readline = require('node:readline/promises');

// DICCIONARIO DE DATOS

// Parámetros del local (configurables)
const capacidadPorMesa = 2;           // personas por mesa
const porcentajeSena = 30;            // % del total que se cobra como seña
const precioExtension = 9000;         // por mesa y por bloque de 30 min
const maximoMesasPorReserva = 6;      // más de 6 mesas se consulta como evento
const codigoCuponValido = 'PROMO20';  // cupón vigente
const porcentajeDescuento = 20;       // % de descuento del cupón

// Catálogo de servicios
const catalogoServicios = {
  1: { nombre: 'Partida Rápida', precioPorMesa: 16000, duracionMinutos: 60 },
  2: { nombre: 'Media Tarde', precioPorMesa: 28000, duracionMinutos: 120 },
  3: { nombre: 'Tarde de Juegos', precioPorMesa: 39000, duracionMinutos: 180 },
};

// Agenda simulada para el modo interactivo (FUTURO: reemplazar por la agenda real)
const agendaSimulada = { cuposDisponiblesDia: 14, mesasSinReservaSiguiente: 12 };

// Datos de cada solicitud: nombreCliente, telefonoCliente, cantidadPersonas,
// opcionServicio, fechaTurno, horaTurno, cantidadExtensiones, esClienteVIP,
// codigoCuponIngresado, cuposDisponiblesDia, mesasSinReservaSiguiente, senaPagada.

// Validaciones de cada campo: [función que verifica, mensaje de error]
const validaciones = {
  nombreCliente: [(v) => typeof v === 'string' && v.trim() !== '', 'El nombre es obligatorio.'],
  telefonoCliente: [(v) => /^\+\d{10,15}$/.test(v), 'El WhatsApp debe tener formato +5491122334455.'],
  cantidadPersonas: [(v) => Number.isInteger(v) && v >= 1, 'La cantidad de personas debe ser un entero mayor o igual a 1.'],
  opcionServicio: [(v) => catalogoServicios[v] !== undefined, 'El servicio debe ser 1, 2 o 3.'],
  fechaTurno: [(v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v)) && new Date(v).toISOString().slice(0, 10) === v, 'La fecha debe ser real y tener formato AAAA-MM-DD.'],
  horaTurno: [(v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v), 'La hora debe tener formato HH:MM de 24 h.'],
  cantidadExtensiones: [(v) => Number.isInteger(v) && v >= 0, 'Las extensiones deben ser un entero mayor o igual a 0.'],
};

// ---------FUNCIONES---------

function formatearPesos(monto) {
  return `$${monto.toLocaleString('es-AR')}`;
}

// Valida la solicitud, aplica la REGLA 1 y calcula los montos (REGLA 2: descuento).
// Devuelve los datos de la reserva, o null si el turno no es viable.
function calcularReserva(solicitud) {
  const { cantidadPersonas, opcionServicio, cantidadExtensiones, esClienteVIP,
    codigoCuponIngresado, cuposDisponiblesDia, mesasSinReservaSiguiente } = solicitud;

  // ---- Validación de datos ----
  for (const campo in validaciones) {
    const [esValido, mensaje] = validaciones[campo];
    if (!esValido(solicitud[campo])) {
      console.log(`Dato inválido: ${mensaje}`);
      return null;
    }
  }

  const servicio = catalogoServicios[opcionServicio];
  const mesasReservadas = Math.ceil(cantidadPersonas / capacidadPorMesa);

  // ---- REGLA 1: viabilidad del turno ----
  const excedeMaximo = mesasReservadas > maximoMesasPorReserva;
  const hayCupo = cuposDisponiblesDia >= mesasReservadas;
  const extensionPosible = cantidadExtensiones === 0 || mesasSinReservaSiguiente >= mesasReservadas;

  if (excedeMaximo) {
    console.log(`El grupo necesita ${mesasReservadas} mesas. El máximo por reserva es ${maximoMesasPorReserva}; para grupos mayores consulte por evento.`);
  } else if (!hayCupo) {
    console.log(`No hay mesas disponibles en ese horario (necesarias: ${mesasReservadas}, libres: ${cuposDisponiblesDia}).`);
  } else if (!extensionPosible) {
    console.log('Las mesas tienen otra reserva a continuación: no se puede extender.');
  }
  if (excedeMaximo || !hayCupo || !extensionPosible) {
    console.log('Por favor, elija otro turno.');
    return null;
  }

  // ---- Total de la reserva ----
  const duracionTotalMinutos = servicio.duracionMinutos + cantidadExtensiones * 30;
  const totalSinDescuento = mesasReservadas * (servicio.precioPorMesa + cantidadExtensiones * precioExtension);

  // ---- REGLA 2: descuento solo para VIP con cupón vigente ----
  const cupon = codigoCuponIngresado.trim().toUpperCase();
  const aplicaDescuento = esClienteVIP && cupon === codigoCuponValido;
  const montoDescuento = aplicaDescuento ? Math.round((totalSinDescuento * porcentajeDescuento) / 100) : 0;

  if (cupon !== '' && !aplicaDescuento) {
    console.log('El cupón ingresado no pudo aplicarse (requiere ser cliente VIP y un código vigente).');
  }

  const totalReserva = totalSinDescuento - montoDescuento;
  const montoSena = Math.round((totalReserva * porcentajeSena) / 100);

  // ---- Resumen y pedido de seña ----
  console.log(`Servicio: ${servicio.nombre} | Mesas: ${mesasReservadas} | Total: ${formatearPesos(totalReserva)}`);
  if (aplicaDescuento) {
    console.log(`Descuento aplicado (${porcentajeDescuento}%): -${formatearPesos(montoDescuento)}`);
  }
  console.log(`Seña a pagar (${porcentajeSena}%): ${formatearPesos(montoSena)}`);

  return { servicio, mesasReservadas, duracionTotalMinutos, totalReserva, montoSena };
}

// REGLA 2 (cont.): confirma solo si el turno es viable y la seña fue acreditada.
function confirmarReserva(solicitud, reserva, senaPagada) {
  const turnoConfirmado = reserva !== null && senaPagada;

  if (turnoConfirmado) {
    // FUTURO: bloquear las mesas en la agenda real y enviar el WhatsApp real.
    console.log(`[WhatsApp a ${solicitud.telefonoCliente}] Hola ${solicitud.nombreCliente}, tu reserva está confirmada: ` +
      `${reserva.servicio.nombre}, ${reserva.mesasReservadas} mesa(s), el ${solicitud.fechaTurno} ` +
      `a las ${solicitud.horaTurno} por ${reserva.duracionTotalMinutos} min.`);
    console.log('Fin: Reserva confirmada');
  } else if (reserva !== null) {
    console.log('Reserva no confirmada: no se acreditó la seña.');
  }
  return turnoConfirmado;
}

// ---------------- Modo interactivo ----------------

// Repite la pregunta hasta que la respuesta sea válida.
async function preguntar(rl, pregunta, esValido, convertir = (texto) => texto) {
  while (true) {
    const respuesta = convertir((await rl.question(`${pregunta} `)).trim());
    if (esValido(respuesta)) {
      return respuesta;
    }
    console.log('Dato inválido, intente nuevamente.');
  }
}

const esSiNo = (texto) => texto === 'S' || texto === 'N';
const aMayusculas = (texto) => texto.toUpperCase();

async function reservaInteractiva(rl) {
  console.log('\n=== Dado Volteado - Reserva de mesas ===');

  const nombreCliente = await preguntar(rl, 'Nombre y apellido:', validaciones.nombreCliente[0]);
  const telefonoCliente = await preguntar(rl, 'WhatsApp (ej: +5491122334455):', validaciones.telefonoCliente[0]);
  const esClienteVIP = (await preguntar(rl, '¿Es cliente VIP? (S/N):', esSiNo, aMayusculas)) === 'S';
  const codigoCuponIngresado = (await rl.question('Código de cupón (Enter si no tiene): ')).trim();

  // Se repite hasta que el turno sea viable
  let solicitud;
  let reserva = null;
  while (reserva === null) {
    solicitud = {
      nombreCliente, telefonoCliente, esClienteVIP, codigoCuponIngresado, ...agendaSimulada,
      cantidadPersonas: await preguntar(rl, 'Cantidad de personas:', validaciones.cantidadPersonas[0], Number),
      opcionServicio: await preguntar(rl, 'Servicio (1 Partida Rápida, 2 Media Tarde, 3 Tarde de Juegos):', validaciones.opcionServicio[0], Number),
      fechaTurno: await preguntar(rl, 'Fecha (AAAA-MM-DD):', validaciones.fechaTurno[0]),
      horaTurno: await preguntar(rl, 'Hora de inicio (HH:MM):', validaciones.horaTurno[0]),
      cantidadExtensiones: await preguntar(rl, 'Extensiones de 30 min (0 si no desea):', validaciones.cantidadExtensiones[0], Number),
    };
    reserva = calcularReserva(solicitud);
  }

  const pago = await preguntar(rl, '¿Se acreditó el pago de la seña? (S/N):', esSiNo, aMayusculas);
  confirmarReserva(solicitud, reserva, pago === 'S');
}


// =====================================================================
// 4. ESCENARIOS DE PRUEBA
// =====================================================================

function ejecutarEscenarios() {
    // ---------- Escenario A: cliente estándar con cupo ----------
  console.log('\n --- Escenario A: Cliente estándar con cupo ---');

  const solicitudA = {
    nombreCliente: 'Lucas Benítez',
    telefonoCliente: '+5491122334455',
    cantidadPersonas: 3,
    opcionServicio: 2,
    fechaTurno: '2026-12-26',
    horaTurno: '18:00',
    cantidadExtensiones: 0,
    esClienteVIP: false,
    codigoCuponIngresado: '',
    cuposDisponiblesDia: 2,
    mesasSinReservaSiguiente: 2,
  };
  const reservaA = calcularReserva(solicitudA);
  confirmarReserva(solicitudA, reservaA, true);

  // ---------- Escenario B: cliente VIP con descuento ----------
  console.log('\n --- Escenario B: Cliente VIP con descuento ---');

  const solicitudB = {
    nombreCliente: 'Lucas Benítez',
    telefonoCliente: '+5491122334455',
    cantidadPersonas: 5,
    opcionServicio: 3,
    fechaTurno: '2026-12-26',
    horaTurno: '18:00',
    cantidadExtensiones: 2,
    esClienteVIP: true,
    codigoCuponIngresado: 'PROMO20',
    cuposDisponiblesDia: 5,
    mesasSinReservaSiguiente: 4,
  };
  const reservaB = calcularReserva(solicitudB);
  confirmarReserva(solicitudB, reservaB, true);

  // ---------- Escenario C: sin disponibilidad ----------
  console.log('\n--- Escenario C: Sin disponibilidad ---');

  const solicitudC = {
    nombreCliente: 'Lucas Benítez',
    telefonoCliente: '+5491122334455',
    cantidadPersonas: 4,
    opcionServicio: 1,
    fechaTurno: '2026-12-26',
    horaTurno: '18:00',
    cantidadExtensiones: 0,
    esClienteVIP: false,
    codigoCuponIngresado: '',
    cuposDisponiblesDia: 0,
    mesasSinReservaSiguiente: 0,
  };
  const reservaC = calcularReserva(solicitudC);
  confirmarReserva(solicitudC, reservaC, true);
}



// ---------PROGRAMA PRINCIPAL---------


async function main() {
    let salir = false;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

do{
console.clear();
  console.log('\n=== Dado Volteado - Ludoteca ===');
  const opcion = await preguntar(rl, '1) Nueva reserva  2) Escenarios de prueba. 3)Salir \n Elija una opción:', (v) => v >= 1 || v <= 3, Number);
switch(opcion){
case 1:
    await reservaInteractiva(rl);
break;
case 2:
    ejecutarEscenarios();
break;
case 3:
salir=true;
console.log('\nSaliendo...')
break;
default:
console.log('Error desconocido.');
break;
}
}while(salir===false);
return;
}

main();