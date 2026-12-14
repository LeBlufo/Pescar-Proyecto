'use strict';

// =====================================================================
// Dado Volteado - Ludoteca
// Reserva de mesas en caja
// =====================================================================

// Único módulo necesario: leer datos escritos en la consola
const readline = require('node:readline/promises');

// ---------------------------------------------------------------------
// DATOS DE ENTRADA - CONSTANTES
// ---------------------------------------------------------------------

// Nombre comercial
const nombreComercial = 'Dado Volteado';

// Precios fijos de los servicios (por mesa)
const precioPartidaRapida = 16000;   // 60 min
const precioMediaTarde = 28000;      // 120 min
const precioTardeDeJuegos = 39000;   // 180 min

// Duración de cada servicio en minutos
const duracionPartidaRapida = 60;
const duracionMediaTarde = 120;
const duracionTardeDeJuegos = 180;

// Parámetros del local
const capacidadPorMesa = 2;           // personas por mesa
const precioExtension = 9000;         // por mesa y por bloque de 30 min
const minutosPorExtension = 30;
const maximoMesasPorReserva = 6;      // más de 6 mesas se consulta como evento
const porcentajeSena = 30;            // % del total que se cobra como seña
const codigoCuponValido = 'PROMO20';  // cupón vigente (solo clientes VIP)
const porcentajeDescuento = 20;       // % de descuento del cupón

// Agenda simulada (FUTURO: reemplazar por la agenda real)
const mesasLibres = 14;                // mesas libres en el horario pedido
const mesasSinReservaSiguiente = 12;   // mesas libres sin otra reserva a continuación

// ---------------------------------------------------------------------
// DATOS DE ENTRADA - VARIABLES (se completan por consola)
// ---------------------------------------------------------------------

let cliente = '';
let telefono = '';
let esClienteVIP = false;
let codigoCupon = '';
let cantidadPersonas = 0;
let servicioElegido = 0;
let fechaTurno = '';
let horaTurno = '';
let cantidadExtensiones = 0;
let dineroIngresado = 0;

// ---------------------------------------------------------------------
// FUNCIONES PARA PEDIR DATOS
// ---------------------------------------------------------------------

// Pregunta un texto y repite hasta que no esté vacío
async function preguntarTexto(rl, pregunta) {
  let respuesta = (await rl.question(pregunta + ' ')).trim();
  while (respuesta === '') {
    console.log('Dato inválido: no puede estar vacío.');
    respuesta = (await rl.question(pregunta + ' ')).trim();
  }
  return respuesta;
}

// Pregunta un número entero y repite hasta que sea válido y >= minimo
async function preguntarEntero(rl, pregunta, minimo) {
  let respuesta = Number(await rl.question(pregunta + ' '));
  while (!Number.isInteger(respuesta) || respuesta < minimo) {
    console.log('Dato inválido: ingrese un número entero mayor o igual a ' + minimo + '.');
    respuesta = Number(await rl.question(pregunta + ' '));
  }
  return respuesta;
}

// Pregunta un monto de dinero y repite hasta que sea un número >= 0
async function preguntarMonto(rl, pregunta) {
  let respuesta = Number(await rl.question(pregunta + ' '));
  while (isNaN(respuesta) || respuesta < 0) {
    console.log('Dato inválido: ingrese un monto mayor o igual a 0.');
    respuesta = Number(await rl.question(pregunta + ' '));
  }
  return respuesta;
}

// Pregunta S/N y devuelve true si responde S
async function preguntarSiNo(rl, pregunta) {
  let respuesta = (await rl.question(pregunta + ' ')).trim().toUpperCase();
  while (respuesta !== 'S' && respuesta !== 'N') {
    console.log('Dato inválido: responda S o N.');
    respuesta = (await rl.question(pregunta + ' ')).trim().toUpperCase();
  }
  return respuesta === 'S';
}

// ---------------------------------------------------------------------
// PROGRAMA PRINCIPAL
// ---------------------------------------------------------------------

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log('=== ' + nombreComercial + ' - Reserva de mesas ===');

  // ---- Carga de datos en caja ----
  cliente = await preguntarTexto(rl, 'Nombre y apellido:');
  telefono = await preguntarTexto(rl, 'WhatsApp (ej: +5491122334455):');
  esClienteVIP = await preguntarSiNo(rl, '¿Es cliente VIP? (S/N):');
  codigoCupon = (await rl.question('Código de cupón (Enter si no tiene): ')).trim().toUpperCase();

  // Indica si la reserva puede seguir avanzando
  let reservaViable = false;

  // Datos del servicio elegido (se completan en el if / else if / else)
  let nombreServicio = '';
  let precioPorMesa = 0;
  let duracionMinutos = 0;
  let mesasReservadas = 0;
  // ---- Mesas necesarias y viabilidad del turno ----
  while (reservaViable === false) {
    cantidadPersonas = await preguntarEntero(rl, 'Cantidad de personas:', 1);
    console.log('Servicios: 1) Partida Rápida  2) Media Tarde  3) Tarde de Juegos');
    servicioElegido = Number(await rl.question('Servicio elegido (1, 2 o 3): '));
    fechaTurno = await preguntarTexto(rl, 'Fecha (AAAA-MM-DD):');
    horaTurno = await preguntarTexto(rl, 'Hora de inicio (HH:MM):');
    cantidadExtensiones = await preguntarEntero(rl, 'Extensiones de 30 min (0 si no desea):', 0);
    reservaViable = true;
    // ---- Evaluación del servicio elegido ----
    if (servicioElegido === 1) {
      nombreServicio = 'Partida Rápida';
      precioPorMesa = precioPartidaRapida;
      duracionMinutos = duracionPartidaRapida;
    } else if (servicioElegido === 2) {
      nombreServicio = 'Media Tarde';
      precioPorMesa = precioMediaTarde;
      duracionMinutos = duracionMediaTarde;
    } else if (servicioElegido === 3) {
      nombreServicio = 'Tarde de Juegos';
      precioPorMesa = precioTardeDeJuegos;
      duracionMinutos = duracionTardeDeJuegos;
    } else {
      // Servicio inexistente
      console.log('Error: el servicio ' + servicioElegido + ' no existe. Elija 1, 2 o 3.');
      reservaViable = false;
    }


    if (reservaViable) {
      // Se redondea hacia arriba: 3 personas necesitan 2 mesas
      mesasReservadas = Math.ceil(cantidadPersonas / capacidadPorMesa);

      if (mesasReservadas > maximoMesasPorReserva) {
        console.log('El grupo necesita ' + mesasReservadas + ' mesas. El máximo por reserva es ' + maximoMesasPorReserva + '; para grupos mayores consulte por evento.');
        reservaViable = false;
      } else if (mesasLibres < mesasReservadas) {
        console.log('No hay mesas disponibles en ese horario (necesarias: ' + mesasReservadas + ', libres: ' + mesasLibres + ').');
        reservaViable = false;
      } else if (cantidadExtensiones > 0 && mesasSinReservaSiguiente < mesasReservadas) {
        console.log('Las mesas tienen otra reserva a continuación: no se puede extender.');
        reservaViable = false;
      }
    }

    // ---- Cálculo de montos, cobro y confirmación ----
    if (reservaViable) {
      // Total antes del descuento
      const precioMesaConExtensiones = precioPorMesa + cantidadExtensiones * precioExtension;
      const totalSinDescuento = mesasReservadas * precioMesaConExtensiones;
      const duracionTotal = duracionMinutos + cantidadExtensiones * minutosPorExtension;

      // Descuento: solo clientes VIP con cupón vigente
      let montoDescuento = 0;
      if (esClienteVIP && codigoCupon === codigoCuponValido) {
        montoDescuento = Math.round(totalSinDescuento * porcentajeDescuento / 100);
      } else if (codigoCupon !== '') {
        console.log('El cupón no pudo aplicarse (requiere ser cliente VIP y un código vigente).');
      }

      const totalReserva = totalSinDescuento - montoDescuento;
      const montoSena = Math.round(totalReserva * porcentajeSena / 100);

      // Resumen
      console.log('\nServicio: ' + nombreServicio + ' | Mesas: ' + mesasReservadas + ' | Total: $' + totalReserva);
      if (montoDescuento > 0) {
        console.log('Descuento aplicado (' + porcentajeDescuento + '%): -$' + montoDescuento);
      }
      console.log('Seña a pagar (' + porcentajeSena + '%): $' + montoSena);

      // Dinero ingresado en caja
      dineroIngresado = await preguntarMonto(rl, 'Dinero ingresado en caja: $');

      // Comparación financiera: ¿el dinero cubre la seña?
      if (dineroIngresado >= montoSena) {
        const vuelto = dineroIngresado - montoSena;
        console.log('\nReserva confirmada. Vuelto: $' + vuelto);
        console.log('[WhatsApp a ' + telefono + '] Hola ' + cliente + ', tu reserva en ' + nombreComercial + ' está confirmada: ' +
          nombreServicio + ', ' + mesasReservadas + ' mesa(s), el ' + fechaTurno +
          ' a las ' + horaTurno + ' por ' + duracionTotal + ' min.');
      } else {
        const faltante = montoSena - dineroIngresado;
        console.log('\nALERTA: el dinero ingresado no alcanza para la seña. Faltan $' + faltante + '.');
        console.log('Reserva no confirmada.');
      }
    } else {
      console.log('Por favor, elija otro turno.');
    }
  }


  rl.close();
}

main();