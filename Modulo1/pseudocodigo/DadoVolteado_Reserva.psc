// =====================================================================
// Dado Volteado - Ludoteca
// Flujo de reserva de turno (pseudocodigo PSeInt, perfil Laboratorio)
// Basado en: Diagrama de flujo, Diccionario de variables y Definicion
// del producto y modelo de negocio.
// =====================================================================

Algoritmo DadoVolteadoReserva

	// ---------------- Variables del diccionario ----------------
	Definir nombreCliente, telefonoCliente, servicioSeleccionado, fechaTurno, horaTurno Como Texto
	Definir cantidadPersonas, cantidadExtensiones, capacidadPorMesa, precioPorMesa, duracionMinutos Como Entero
	Definir porcentajeSena, mesasReservadas, mesasDisponibles, totalReserva Como Entero
	Definir montoSena Como Real
	Definir senaPagada, turnoConfirmado Como Logico
	
	// ---------------- Variables nuevas ----------------
	Definir opcionServicio, cantidadMesasLocal, maximoMesasPorReserva, precioExtension, duracionTotalMinutos Como Entero
	Definir extensionDisponible, turnoViable Como Logico
	Definir respuestaPago, mensajeConfirmacion Como Texto
	Definir mesaOcupada, mesaConReservaSiguiente Como Logico
	
	// ---------------- Inicializacion (perfil: force_init_vars) ----------------
	nombreCliente <- ""
	telefonoCliente <- ""
	servicioSeleccionado <- ""
	fechaTurno <- ""
	horaTurno <- ""
	respuestaPago <- ""
	mensajeConfirmacion <- ""
	cantidadPersonas <- 0
	cantidadExtensiones <- 0
	precioPorMesa <- 0
	duracionMinutos <- 0
	duracionTotalMinutos <- 0
	mesasReservadas <- 0
	mesasDisponibles <- 0
	totalReserva <- 0
	montoSena <- 0
	opcionServicio <- 0
	senaPagada <- Falso
	turnoConfirmado <- Falso
	extensionDisponible <- Falso
	turnoViable <- Falso
	
	// ---------------- Parametros del local (configurables) ----------------
	capacidadPorMesa <- 2
	porcentajeSena <- 30
	precioExtension <- 9000       // precio por mesa, por cada bloque de 30 min
	maximoMesasPorReserva <- 6    // mas de 6 mesas se consulta como evento
	cantidadMesasLocal <- 20
	
	// ---------------- Agenda simulada ----------------
	// FUTURO: esta agenda simulada se reemplazara por la agenda real
	// del local (consulta por fecha, hora y duracion del turno).
	Dimension mesaOcupada[cantidadMesasLocal]
	Dimension mesaConReservaSiguiente[cantidadMesasLocal]
	inicializarAgenda(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal)
	
	// ================= INICIO DE LA RESERVA =================
	Escribir "=== Dado Volteado - Reserva de mesas ==="
	
	// ---- Ingresar datos del cliente: Nombre y WhatsApp ----
	Escribir "Ingrese su nombre y apellido:"
	Leer nombreCliente
	Escribir "Ingrese su numero de WhatsApp (ej: +5491122334455):"
	Leer telefonoCliente
	
	// Bucle: si el turno no es viable se vuelve a "Seleccionar turno"
	Repetir
		
		// ---- Seleccionar turno: personas, servicio, fecha, hora y extensiones ----
		Repetir
			Escribir "Cantidad de personas del grupo:"
			Leer cantidadPersonas
		Mientras Que cantidadPersonas < 1
		
		Repetir
			Escribir "Servicio: 1) Partida Rapida  2) Media Tarde  3) Tarde de Juegos"
			Leer opcionServicio
		Mientras Que opcionServicio < 1 O opcionServicio > 3
		
		// FUTURO: agregar validacion de fecha (formato y calendario).
		Escribir "Fecha del turno (AAAA-MM-DD):"
		Leer fechaTurno
		// FUTURO: agregar validacion de hora y horarios de atencion del local.
		Escribir "Hora de inicio del turno (HH:MM, 24 h):"
		Leer horaTurno
		
		Repetir
			Escribir "Cantidad de extensiones de 30 min (0 si no desea):"
			Leer cantidadExtensiones
		Mientras Que cantidadExtensiones < 0
		
		// ---- Obtener parametros y calcular mesas: capacidad, precio y duracion ----
		obtenerParametrosServicio(opcionServicio, servicioSeleccionado, precioPorMesa, duracionMinutos)
		mesasReservadas <- calcularMesasReservadas(cantidadPersonas, capacidadPorMesa)
		turnoViable <- Verdadero
		
		Si mesasReservadas > maximoMesasPorReserva Entonces
			Escribir "El grupo necesita ", mesasReservadas, " mesas. El maximo por reserva es ", maximoMesasPorReserva, "; para grupos mayores consulte por evento."
			turnoViable <- Falso
		SiNo
			
			// ---- Solicito extensiones? ----
			Si cantidadExtensiones > 0 Entonces
				// SI -> Validar extension (se repite mientras no haya disponibilidad)
				Repetir
					extensionDisponible <- validarExtension(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal, mesasReservadas)
					// Disponible?
					Si NO extensionDisponible Entonces
						// NO -> Modificar solicitud
						Escribir "Las mesas tienen otra reserva a continuacion: no se puede extender."
						Escribir "Modifique la cantidad de extensiones (0 para no extender):"
						Leer cantidadExtensiones
						Si cantidadExtensiones <= 0 Entonces
							cantidadExtensiones <- 0
							extensionDisponible <- Verdadero
						FinSi
					FinSi
				Mientras Que NO extensionDisponible
			FinSi
			// NO (o extension ya validada) -> Continuar calculo
			
			// ---- Calcular total de reserva ----
			totalReserva <- calcularTotalReserva(mesasReservadas, precioPorMesa, cantidadExtensiones, precioExtension)
			duracionTotalMinutos <- duracionMinutos + cantidadExtensiones * 30
			
			// ---- Hay mesas disponibles? ----
			mesasDisponibles <- contarMesasDisponibles(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal, Falso)
			Si mesasDisponibles < mesasReservadas Entonces
				// NO -> Informar indisponibilidad
				Escribir "No hay mesas disponibles en ese horario (necesarias: ", mesasReservadas, ", libres: ", mesasDisponibles, ")."
				turnoViable <- Falso
			FinSi
			
		FinSi
		
		Si NO turnoViable Entonces
			// ---- Elegir otro turno (vuelve a Seleccionar turno) ----
			Escribir "Por favor, elija otro turno."
		FinSi
		
	Mientras Que NO turnoViable
	
	// SI hay mesas -> Calcular sena
	montoSena <- calcularMontoSena(totalReserva, porcentajeSena)
	
	// ---- Solicitar pago de sena ----
	Escribir "Servicio: ", servicioSeleccionado, " | Mesas: ", mesasReservadas, " | Total: $", totalReserva
	Escribir "Sena a pagar (", porcentajeSena, "%): $", montoSena
	Escribir "Realice el pago de la sena para confirmar su reserva."
	
	// ---- Se acredito el pago? ----
	// FUTURO: esta consulta manual se reemplazara por la verificacion
	// automatica del pago desde la plataforma de cobro.
	Repetir
		Escribir "Se acredito el pago? (S/N):"
		Leer respuestaPago
		respuestaPago <- Mayusculas(respuestaPago)
	Mientras Que respuestaPago <> "S" Y respuestaPago <> "N"
	senaPagada <- (respuestaPago = "S")
	
	turnoConfirmado <- senaPagada Y (mesasDisponibles >= mesasReservadas)
	
	Si turnoConfirmado Entonces
		// SI -> Confirmar y bloquear mesas
		bloquearMesas(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal, mesasReservadas, cantidadExtensiones > 0)
		
		// ---- Enviar WhatsApp ----
		mensajeConfirmacion <- "Hola " + nombreCliente + ", tu reserva esta confirmada: " + servicioSeleccionado + ", " + ConvertirATexto(mesasReservadas) + " mesa(s), el " + fechaTurno + " a las " + horaTurno + " por " + ConvertirATexto(duracionTotalMinutos) + " min."
		enviarWhatsApp(telefonoCliente, mensajeConfirmacion)
		
		Escribir "Fin: Reserva confirmada"
	SiNo
		// NO -> Reserva no confirmada
		Escribir "Reserva no confirmada: no se acredito la sena."
	FinSi
	
FinAlgoritmo


// =====================================================================
// FUNCIONES
// =====================================================================

// Carga la agenda simulada del turno pedido.
// FUTURO: reemplazar por la consulta a la agenda real del local.
Funcion inicializarAgenda(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal)
	Definir indiceMesa Como Entero
	indiceMesa <- 0
	Para indiceMesa <- 0 Hasta cantidadMesasLocal - 1 Con Paso 1 Hacer
		mesaOcupada[indiceMesa] <- Falso
		mesaConReservaSiguiente[indiceMesa] <- Falso
	FinPara
	// Ejemplo: 6 mesas ocupadas (quedan 14 libres) y 2 mesas libres
	// que tienen otra reserva a continuacion.
	Para indiceMesa <- 0 Hasta 5 Con Paso 1 Hacer
		mesaOcupada[indiceMesa] <- Verdadero
	FinPara
	mesaConReservaSiguiente[6] <- Verdadero
	mesaConReservaSiguiente[7] <- Verdadero
FinFuncion

// Obtiene nombre, precio por mesa y duracion del servicio elegido (catalogo).
Funcion obtenerParametrosServicio(opcionServicio Por Valor, servicioSeleccionado Por Referencia, precioPorMesa Por Referencia, duracionMinutos Por Referencia)
	Segun opcionServicio Hacer
		1:
			servicioSeleccionado <- "Partida Rapida"
			precioPorMesa <- 16000
			duracionMinutos <- 60
		2:
			servicioSeleccionado <- "Media Tarde"
			precioPorMesa <- 28000
			duracionMinutos <- 120
		3:
			servicioSeleccionado <- "Tarde de Juegos"
			precioPorMesa <- 39000
			duracionMinutos <- 180
	FinSegun
FinFuncion

// Mesas necesarias: personas / capacidad, redondeado hacia arriba.
Funcion mesas <- calcularMesasReservadas(cantidadPersonas, capacidadPorMesa)
	Definir mesas Como Entero
	mesas <- 0
	Si cantidadPersonas MOD capacidadPorMesa = 0 Entonces
		mesas <- trunc(cantidadPersonas / capacidadPorMesa)
	SiNo
		mesas <- trunc(cantidadPersonas / capacidadPorMesa) + 1
	FinSi
FinFuncion

// Cuenta mesas libres. Si requiereSinReservaSiguiente es Verdadero,
// solo cuenta las que ademas no tienen otra reserva a continuacion.
Funcion cantidadLibres <- contarMesasDisponibles(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal, requiereSinReservaSiguiente)
	Definir cantidadLibres, indiceMesa Como Entero
	cantidadLibres <- 0
	indiceMesa <- 0
	Para indiceMesa <- 0 Hasta cantidadMesasLocal - 1 Con Paso 1 Hacer
		Si NO mesaOcupada[indiceMesa] Entonces
			Si NO requiereSinReservaSiguiente O NO mesaConReservaSiguiente[indiceMesa] Entonces
				cantidadLibres <- cantidadLibres + 1
			FinSi
		FinSi
	FinPara
FinFuncion

// Valida la extension: hacen falta tantas mesas libres sin reserva a
// continuacion como mesas reservadas.
// FUTURO: con la agenda real, la validacion dependera tambien de la
// cantidad de bloques extra solicitados.
Funcion extensionPosible <- validarExtension(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal, mesasReservadas)
	Definir extensionPosible Como Logico
	Definir mesasSinReservaSiguiente Como Entero
	extensionPosible <- Falso
	mesasSinReservaSiguiente <- contarMesasDisponibles(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal, Verdadero)
	extensionPosible <- (mesasSinReservaSiguiente >= mesasReservadas)
FinFuncion

// Total = mesas x precio por mesa + extensiones (por mesa y por bloque).
Funcion total <- calcularTotalReserva(mesasReservadas, precioPorMesa, cantidadExtensiones, precioExtension)
	Definir total Como Entero
	total <- 0
	total <- mesasReservadas * precioPorMesa + mesasReservadas * cantidadExtensiones * precioExtension
FinFuncion

// Sena = total x porcentaje / 100.
Funcion sena <- calcularMontoSena(totalReserva, porcentajeSena)
	Definir sena Como Real
	sena <- 0
	sena <- totalReserva * porcentajeSena / 100
FinFuncion

// Marca como ocupadas las mesas de la reserva.
// Si hay extensiones, usa solo mesas sin reserva a continuacion.
Funcion bloquearMesas(mesaOcupada, mesaConReservaSiguiente, cantidadMesasLocal, mesasReservadas, requiereSinReservaSiguiente)
	Definir indiceMesa, mesasPendientes Como Entero
	indiceMesa <- 0
	mesasPendientes <- mesasReservadas
	Mientras indiceMesa < cantidadMesasLocal Y mesasPendientes > 0 Hacer
		Si NO mesaOcupada[indiceMesa] Entonces
			Si NO requiereSinReservaSiguiente O NO mesaConReservaSiguiente[indiceMesa] Entonces
				mesaOcupada[indiceMesa] <- Verdadero
				mesasPendientes <- mesasPendientes - 1
			FinSi
		FinSi
		indiceMesa <- indiceMesa + 1
	FinMientras
FinFuncion

// Envio de WhatsApp simulado por pantalla.
// FUTURO: reemplazar por la integracion real con WhatsApp.
Funcion enviarWhatsApp(telefonoCliente, mensaje)
	Escribir "[WhatsApp a ", telefonoCliente, "] ", mensaje
FinFuncion
