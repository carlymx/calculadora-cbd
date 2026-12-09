function mostrarResultados() {
    var potencia = document.getElementById('potencia').value;
    var espectro = document.getElementById('espectro').value;

    var recomendacion = calcularRecomendacion(potencia, espectro);
    document.getElementById('resultadosComparativa').innerHTML = recomendacion;
}

function calcularRecomendacion(potencia, espectro) {
    var resultados = {
        '60W': {
            'azul': "Ideal para pequeñas plantas en fase inicial.",
            'rojo': "Bueno para floración en espacios reducidos.",
            'completo': "Versátil para todas las etapas, pero en espacios limitados."
        },
        '100W': {
            'azul': "Perfecto para crecimiento vegetativo en áreas medianas.",
            'rojo': "Excelente para impulsar la floración en áreas medianas.",
            'completo': "Gran balance para todas las etapas en áreas medianas."
        },
        '200W': {
            'azul': "Óptimo para crecimiento rápido en áreas amplias.",
            'rojo': "Ideal para una floración intensa en áreas grandes.",
            'completo': "Completo espectro para ciclos completos en grandes cultivos."
        }
        // Puedes agregar más configuraciones aquí
    };

    return resultados[potencia][espectro] || "Configuración no soportada.";
}





// Funciones para la Calculadora de Dosis
let progresoActual = 0;
let respuestas = {};

function siguientePaso(paso, respuesta) {
    respuestas['paso' + paso] = respuesta;
    document.getElementById('paso' + paso).style.display = 'none';

    progresoActual += 33;  // Ajusta según el número de pasos
    document.getElementById('progreso').style.width = progresoActual + '%';

    let siguientePaso = paso + 1;
    if (siguientePaso <= 3) {
        document.getElementById('paso' + siguientePaso).style.display = 'block';
    } else {
        calcularDosisFinal();
    }
}

function calcularDosisFinal() {
    let peso = parseFloat(document.getElementById('peso').value);
    let dosis = calcularDosisSegunRespuestas(peso, respuestas);

    mostrarResultadosDosis(dosis, peso);
    document.getElementById('paso3').style.display = 'none';
    document.getElementById('resultadoCalculadora').style.display = 'block';
}

function calcularDosisSegunRespuestas(peso, respuestas) {
    // Asumiendo que deseas devolver un objeto con diferentes concentraciones
    let factor = 1;
    if (respuestas.paso1 === 'Leves') factor = 1.5;
    else if (respuestas.paso1 === 'Medios') factor = 1;
    else if (respuestas.paso1 === 'Graves') factor = 0.5;

    // Calcula la dosis basándose en el peso y el factor, y la aplica a diferentes concentraciones
    return {
        "5%": peso * factor * 1.5, // Estos son valores de ejemplo
        "10%": peso * factor * 1,
        "15%": peso * factor * 0.5,
        // Agrega más concentraciones según sea necesario
    };
    console.log('Dosis calculada:', dosisCalculada);
    return dosisCalculada;
}

function mostrarResultadosDosis(dosis, peso) {
    let resultadoHTML = `
        <h3>Tu dosis recomendada</h3>
        <p>Según tu peso (${peso} Kg) y tus necesidades, te recomendamos la siguiente cantidad de gotas, repartidas en 2 o 3 tomas:</p>
        <table>
            <tr>
                <th>Concentración</th>
                <th>Gotas/día</th>
                <th>Info</th>
            </tr>`;

    // Diccionario con las URLs de cada concentración
    let urls = {
        "5%": "https://eurogrow.es/549-aceite-de-cbd-5",
        "10%": "https://eurogrow.es/548-aceite-cbd-10-por-ciento",
        "15%": "https://eurogrow.es/550-aceite-de-cbd-15",
        "20%": "https://eurogrow.es/551-aceite-de-cbd-20",
        "30%": "https://eurogrow.es/552-aceite-de-cbd-30",
        "40%": "https://eurogrow.es/580-aceite-de-cbd-40"
    };

    for (let concentracion in dosis) {
        resultadoHTML += `
            <tr>
                <td>${concentracion}</td>
                <td>${dosis[concentracion]}</td>
                <td><a href='${urls[concentracion]}' target='_blank'>Ver productos</a></td>
            </tr>`;
    }

    resultadoHTML += `</table>
        <p>¿No has introducido bien tus datos? <a href='javascript:reiniciarCalculadora();'>Vuelve a empezar</a></p>`;

    console.log('HTML de resultados:', resultadoHTML);
    document.getElementById('detalleResultado').innerHTML = resultadoHTML;
}


function reiniciarCalculadora() {
    // Reiniciar los valores y mostrar el primer paso
    respuestas = {};
    progresoActual = 0;
    document.getElementById('progreso').style.width = progresoActual + '%';
    document.getElementById('paso1').style.display = 'block';
    document.getElementById('resultado').style.display = 'none';
}



// Funciones para la Calculadora de Vapeo
let progresoActualVapeo = 0;
let respuestasVapeo = {};

function siguientePasoVapeo(paso, respuesta) {
    respuestasVapeo['paso' + paso] = respuesta;
    document.getElementById('paso' + paso + 'Vapeo').style.display = 'none';

    progresoActualVapeo += 33;
    document.getElementById('progresoVapeo').style.width = progresoActualVapeo + '%';

    let siguientePaso = paso + 1;
    if (siguientePaso <= 3) {
        document.getElementById('paso' + siguientePaso + 'Vapeo').style.display = 'block';
    } else {
        calcularDosisVapeo();
    }
}

function calcularDosisVapeo() {
    let potencia = parseFloat(document.getElementById('potencia').value);
    let dosisRecomendada = calcularDosisSegunRespuestasVapeo(potencia, respuestasVapeo);

    mostrarResultadosDosisVapeo(dosisRecomendada);
    document.getElementById('paso3Vapeo').style.display = 'none';
    document.getElementById('resultadoVapeo').style.display = 'block';
}

function calcularDosisSegunRespuestasVapeo(potencia, respuestas) {
    let factorFrecuencia = 1;
    if (respuestas.paso1 === 'Ocasional') factorFrecuencia = 0.5;
    else if (respuestas.paso1 === 'Regular') factorFrecuencia = 1;
    else if (respuestas.paso1 === 'Frecuente') factorFrecuencia = 1.5;

    let factorTipo = 1;
    if (respuestas.paso2 === 'Normal') factorTipo = 1;
    else if (respuestas.paso2 === 'CBD') factorTipo = 1.2;
    else if (respuestas.paso2 === 'Nicotina') factorTipo = 1.5;

    let dosisCalculada = potencia * factorFrecuencia * factorTipo;
    return dosisCalculada;
}

function mostrarResultadosDosisVapeo(dosis) {
    let resultadoHTML = `
        <h3>Tu dosis recomendada para vapear</h3>
        <p>Según tus preferencias y la potencia de tu dispositivo, te recomendamos consumir aproximadamente ${dosis.toFixed(2)} ml por día.</p>
        <p>Recuerda que esto es solo una guía y debes ajustar según tu experiencia y necesidades.</p>`;

    document.getElementById('detalleResultadoVapeo').innerHTML = resultadoHTML;
}

function reiniciarCalculadoraVapeo() {
    respuestasVapeo = {};
    progresoActualVapeo = 0;
    document.getElementById('progresoVapeo').style.width = progresoActualVapeo + '%';
    document.getElementById('paso1Vapeo').style.display = 'block';
    document.getElementById('resultadoVapeo').style.display = 'none';
}





// Funciones para la Calculadora de CBD para Perros
let progresoActualPerros = 0;
let respuestasPerros = {};

function siguientePasoPerros(paso, respuesta) {
    respuestasPerros['paso' + paso] = respuesta;
    document.getElementById('paso' + paso + 'Perros').style.display = 'none';

    progresoActualPerros += 50; // Asumiendo que hay 2 pasos
    document.getElementById('progresoPerros').style.width = progresoActualPerros + '%';

    let siguientePaso = paso + 1;
    if (siguientePaso <= 2) {
        document.getElementById('paso' + siguientePaso + 'Perros').style.display = 'block';
    } else {
        calcularDosisPerros();
    }
}

function calcularDosisPerros() {
    let pesoPerro = parseFloat(document.getElementById('pesoPerro').value);
    let dosis = calcularDosisSegunRespuestasPerros(pesoPerro, respuestasPerros);

    mostrarResultadosDosisPerros(dosis, pesoPerro);
    document.getElementById('paso2Perros').style.display = 'none';
    document.getElementById('resultadoPerros').style.display = 'block';
}

function calcularDosisSegunRespuestasPerros(pesoPerro, respuestas) {
    let factor;
    if (respuestas.paso1 === 'Leves') factor = 0.2;
    else if (respuestas.paso1 === 'Medios') factor = 0.4;
    else if (respuestas.paso1 === 'Graves') factor = 0.6;

    // Dosis calculada en mg de CBD
    let dosis = pesoPerro * factor;
    return dosis; // Devuelve la dosis en mg
}

function mostrarResultadosDosisPerros(dosis, pesoPerro) {
    let resultadoHTML = `<h3>Dosis recomendada para tu perro</h3>
                         <p>Para un perro con un peso de ${pesoPerro} Kg, recomendamos ${dosis} mg de CBD al día.</p>
                         <p>¿Quieres calcular otra dosis? <a href='javascript:reiniciarCalculadoraPerros();'>Reiniciar</a></p>`;
    document.getElementById('detalleResultadoPerros').innerHTML = resultadoHTML;
}

function reiniciarCalculadoraPerros() {
    respuestasPerros = {};
    progresoActualPerros = 0;
    document.getElementById('progresoPerros').style.width = progresoActualPerros + '%';
    document.getElementById('paso1Perros').style.display = 'block';
    document.getElementById('resultadoPerros').style.display = 'none';
}




