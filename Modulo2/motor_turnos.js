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
const cuposAgendaSimulada = 14;           // mesas libres
const mesasSinReservaAgendaSimulada = 12; // mesas libres sin otra reserva a continuación

// Agenda simulada para el modo interactivo (FUTURO: reemplazar por la agenda real)
const agendaSimulada = { cuposDisponiblesDia: 14, mesasSinReservaSiguiente: 12 };

// ---------------- Validación de datos ----------------

function esNombreValido(nombre) {
  return typeof nombre === 'string' && nombre.trim() !== '';
}

function esTelefonoValido(telefono) {
  // Formato internacional: + y entre 10 y 15 dígitos
  return /^\+\d{10,15}$/.test(telefono);
}

function esCantidadPersonasValida(cantidad) {
  return Number.isInteger(cantidad) && cantidad >= 1;
}

function esServicioValido(opcion) {
  return opcion === 1 || opcion === 2 || opcion === 3;
}

function esFechaValida(fecha) {
  // Formato AAAA-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return false;
  }
  const objetoFecha = new Date(fecha);
  // Fecha imposible (ej: mes 26)
  if (isNaN(objetoFecha)) {
    return false;
  }
  // Día inexistente (ej: 2026-02-31): JavaScript lo corre al mes siguiente
  return objetoFecha.toISOString().slice(0, 10) === fecha;
}

function esHoraValida(hora) {
  // Formato HH:MM de 24 h
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);
}

function esCantidadExtensionesValida(cantidad) {
  return Number.isInteger(cantidad) && cantidad >= 0;
}

// Revisa todos los datos de la solicitud. Informa el primer error encontrado.
function validarSolicitud(solicitud) {
  if (!esNombreValido(solicitud.nombreCliente)) {
    console.log('Dato inválido: el nombre es obligatorio.');
    return false;
  }
  if (!esTelefonoValido(solicitud.telefonoCliente)) {
    console.log('Dato inválido: el WhatsApp debe tener formato +5491122334455.');
    return false;
  }
  if (!esCantidadPersonasValida(solicitud.cantidadPersonas)) {
    console.log('Dato inválido: la cantidad de personas debe ser un entero mayor o igual a 1.');
    return false;
  }
  if (!esServicioValido(solicitud.opcionServicio)) {
    console.log('Dato inválido: el servicio debe ser 1, 2 o 3.');
    return false;
  }
  if (!esFechaValida(solicitud.fechaTurno)) {
    console.log('Dato inválido: la fecha debe ser real y tener formato AAAA-MM-DD.');
    return false;
  }
  if (!esHoraValida(solicitud.horaTurno)) {
    console.log('Dato inválido: la hora debe tener formato HH:MM de 24 h.');
    return false;
  }
  if (!esCantidadExtensionesValida(solicitud.cantidadExtensiones)) {
    console.log('Dato inválido: las extensiones deben ser un entero mayor o igual a 0.');
    return false;
  }
  return true;
}

// ---------------- Flujo de reserva ----------------

function formatearPesos(monto) {
  return `$${monto.toLocaleString('es-AR')}`;
}

// Valida la solicitud, aplica la REGLA 1 y calcula los montos (REGLA 2: descuento).
// Devuelve los datos de la reserva, o null si no se puede reservar.
function calcularReserva(solicitud) {
  // ---- Validación de datos ----
  if (!validarSolicitud(solicitud)) {
    return null;
  }

  const cantidadPersonas = solicitud.cantidadPersonas;
  const cantidadExtensiones = solicitud.cantidadExtensiones;
  const cuposDisponiblesDia = solicitud.cuposDisponiblesDia;
  const mesasSinReservaSiguiente = solicitud.mesasSinReservaSiguiente;
  const servicio = catalogoServicios[solicitud.opcionServicio];

  // ---- Mesas necesarias (redondeado hacia arriba) ----
  const mesasReservadas = Math.ceil(cantidadPersonas / capacidadPorMesa);

  // ---- REGLA 1: viabilidad del turno ----
  const excedeMaximo = mesasReservadas > maximoMesasPorReserva;
  const hayCupo = cuposDisponiblesDia >= mesasReservadas;
  const extensionPosible = cantidadExtensiones === 0 || mesasSinReservaSiguiente >= mesasReservadas;

  if (excedeMaximo) {
    console.log(`El grupo necesita ${mesasReservadas} mesas. El máximo por reserva es ${maximoMesasPorReserva}; para grupos mayores consulte por evento.`);
    console.log('Por favor, elija otro turno.');
    return null;
  } else if (!hayCupo) {
    console.log(`No hay mesas disponibles en ese horario (necesarias: ${mesasReservadas}, libres: ${cuposDisponiblesDia}).`);
    console.log('Por favor, elija otro turno.');
    return null;
  } else if (!extensionPosible) {
    console.log('Las mesas tienen otra reserva a continuación: no se puede extender.');
    console.log('Por favor, elija otro turno.');
    return null;
  }

  // ---- Total de la reserva ----
  const duracionTotalMinutos = servicio.duracionMinutos + cantidadExtensiones * 30;
  const precioMesaConExtensiones = servicio.precioPorMesa + cantidadExtensiones * precioExtension;
  const totalSinDescuento = mesasReservadas * precioMesaConExtensiones;

  // ---- REGLA 2: descuento solo para VIP con cupón vigente ----
  const cupon = solicitud.codigoCuponIngresado.trim().toUpperCase();
  const aplicaDescuento = solicitud.esClienteVIP && cupon === codigoCuponValido;
  let montoDescuento = 0;

  if (aplicaDescuento) {
    montoDescuento = Math.round((totalSinDescuento * porcentajeDescuento) / 100);
  } else if (cupon !== '') {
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

  return {
    servicio: servicio,
    mesasReservadas: mesasReservadas,
    duracionTotalMinutos: duracionTotalMinutos,
  };
}

// REGLA 2 (cont.): confirma solo si el turno es viable y la seña fue acreditada.
function confirmarReserva(solicitud, reserva, senaPagada) {
  if (reserva === null) {
    return;
  }

  if (senaPagada) {
    // FUTURO: bloquear las mesas en la agenda real y enviar el WhatsApp real.
    console.log(`[WhatsApp a ${solicitud.telefonoCliente}] Hola ${solicitud.nombreCliente}, tu reserva está confirmada: ` +
      `${reserva.servicio.nombre}, ${reserva.mesasReservadas} mesa(s), el ${solicitud.fechaTurno} ` +
      `a las ${solicitud.horaTurno} por ${reserva.duracionTotalMinutos} min.`);
    console.log('Fin: Reserva confirmada');
  } else {
    console.log('Reserva no confirmada: no se acreditó la seña.');
  }
}

// ---------------- Modo interactivo ----------------

// Pregunta un texto y repite la pregunta hasta que sea válido.
async function preguntarTexto(rl, pregunta, esValido) {
  let respuesta = (await rl.question(`${pregunta} `)).trim();
  while (!esValido(respuesta)) {
    console.log('Dato inválido, intente nuevamente.');
    respuesta = (await rl.question(`${pregunta} `)).trim();
  }
  return respuesta;
}

// Pregunta un número y repite la pregunta hasta que sea válido.
async function preguntarNumero(rl, pregunta, esValido) {
  let respuesta = Number((await rl.question(`${pregunta} `)).trim());
  while (!esValido(respuesta)) {
    console.log('Dato inválido, intente nuevamente.');
    respuesta = Number((await rl.question(`${pregunta} `)).trim());
  }
  return respuesta;
}

// Pregunta Sí/No. Devuelve true si responde S.
async function preguntarSiNo(rl, pregunta) {
  let respuesta = (await rl.question(`${pregunta} `)).trim().toUpperCase();
  while (respuesta !== 'S' && respuesta !== 'N') {
    console.log('Dato inválido, responda S o N.');
    respuesta = (await rl.question(`${pregunta} `)).trim().toUpperCase();
  }
  return respuesta === 'S';
}

async function reservaInteractiva(rl) {
  console.log('\n=== Dado Volteado - Reserva de mesas ===');

  // ---- Datos del cliente ----
  const nombreCliente = await preguntarTexto(rl, 'Nombre y apellido:', esNombreValido);
  const telefonoCliente = await preguntarTexto(rl, 'WhatsApp (ej: +5491122334455):', esTelefonoValido);
  const esClienteVIP = await preguntarSiNo(rl, '¿Es cliente VIP? (S/N):');
  const codigoCuponIngresado = (await rl.question('Código de cupón (Enter si no tiene): ')).trim();

  // ---- Seleccionar turno (se repite hasta que el turno sea viable) ----
  let solicitud = null;
  let reserva = null;

  while (reserva === null) {
    const cantidadPersonas = await preguntarNumero(rl, 'Cantidad de personas:', esCantidadPersonasValida);
    const opcionServicio = await preguntarNumero(rl, 'Servicio (1 Partida Rápida, 2 Media Tarde, 3 Tarde de Juegos):', esServicioValido);
    const fechaTurno = await preguntarTexto(rl, 'Fecha (AAAA-MM-DD):', esFechaValida);
    const horaTurno = await preguntarTexto(rl, 'Hora de inicio (HH:MM):', esHoraValida);
    const cantidadExtensiones = await preguntarNumero(rl, 'Extensiones de 30 min (0 si no desea):', esCantidadExtensionesValida);

    solicitud = {
      nombreCliente: nombreCliente,
      telefonoCliente: telefonoCliente,
      cantidadPersonas: cantidadPersonas,
      opcionServicio: opcionServicio,
      fechaTurno: fechaTurno,
      horaTurno: horaTurno,
      cantidadExtensiones: cantidadExtensiones,
      esClienteVIP: esClienteVIP,
      codigoCuponIngresado: codigoCuponIngresado,
      cuposDisponiblesDia: cuposAgendaSimulada,
      mesasSinReservaSiguiente: mesasSinReservaAgendaSimulada,
    };
    reserva = calcularReserva(solicitud);
  }

  // ---- Pago de la seña y confirmación ----
  const senaPagada = await preguntarSiNo(rl, '¿Se acreditó el pago de la seña? (S/N):');
  confirmarReserva(solicitud, reserva, senaPagada);
}

function ejecutarEscenarios() {

  // ---------- Escenario A: cliente estándar con cupo ----------
  console.log('\n--- Escenario A: Cliente estándar con cupo ---');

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
  console.log('\n--- Escenario B: Cliente VIP con descuento ---');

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


// =====================================================================
// PROGRAMA PRINCIPAL
// =====================================================================

function esOpcionMenuValida(opcion) {
  return opcion <= 3 && opcion >= 1;
}



// ---------PROGRAMA PRINCIPAL---------


async function main() {
  let salir = false;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  do {
    console.clear();
    console.log('\n=== Dado Volteado - Ludoteca ===');
    const opcion = await preguntarNumero(rl, '1) Nueva reserva  2) Escenarios de prueba. 3) Salir \n Elija una opción:', esOpcionMenuValida);
    switch (opcion) {
      case 1:
        await reservaInteractiva(rl);
        break;
      case 2:
        ejecutarEscenarios();
        break;
      case 3:
        salir = true;
        console.log('\nSaliendo...')
        break;
      default:
        console.log('Error, fuera de rango.');
        break;
    }
    await rl.question('Presione Enter para continuar...');
  } while (salir === false);
  rl.close();
}

main();