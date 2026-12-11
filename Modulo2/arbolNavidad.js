//es opcional usarlo, cualquier duda me contactan por discord o zoom

let altura = 7;
let esValido = true;


if (altura < 3 || altura > 20) {
  esValido = false;
}

switch (esValido) {
  case true:
    let ancho = (2 * altura - 1);
    // dibujar el árbol
    for (let fila = 1; fila <= altura; fila++) {
      let linea = "*";

      //  los espacios a la izquierda
      //  los caracteres de la copa 
      linea++;
      console.log(linea);
    }

    for (let fila = 1; fila <= 2; fila++) {
      let linea = "";
    }
    break;
  case false:
    console.log("Error: la altura debe estar entre 3 y 20.");
    break;
  default:
    console.log("Error desconocido,");
}