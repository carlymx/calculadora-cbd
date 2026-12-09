jQuery(function($){
	$("#boton").on("click", function(event) {
		event.preventDefault();
		var peso = $("#peso").val();
		var minMyCBD3 = Math.round((peso / 2)/3);
		var maxMyCBD3 = Math.round(peso / 3);
		var minMyCBD6 = Math.round((peso / 2)/6);
		var maxMyCBD6 = Math.round(peso / 6);
		var minMyCBD10 = Math.round((peso / 2)/10);
		var maxMyCBD10 = Math.round(peso / 10);
		var minMyCBD20 = Math.round((peso / 2)/20);
		var maxMyCBD20 = Math.round(peso / 20);
		var minMyCBD2 = Math.round((peso / 2)/2);
		var maxMyCBD2 = Math.round(peso / 2);
		var totalP10Min = Math.round(minMyCBD10 * 3);
		var totalP10Max = Math.round(maxMyCBD10 * 3);
		var totalP2Min = Math.round(minMyCBD2 * 3);
		var totalP2Max = Math.round(maxMyCBD2 * 3);
		var totalP3Min = Math.round(minMyCBD3 * 3);
		var totalP3Max = Math.round(maxMyCBD3 * 3);
		var totalP6Min = Math.round(minMyCBD6 * 3);
		var totalP6Max = Math.round(maxMyCBD6 * 3);
		var totalP20Min = Math.round(minMyCBD20 * 3);
		var totalP20Max = Math.round(maxMyCBD20 * 3);
		$("#resultadoP3Min").html(minMyCBD3 + calculadora_texts.times_day_calculadora );
		$("#resultadoP3Max").html(maxMyCBD3 + calculadora_texts.times_day_calculadora );
		$("#resultadoP6Min").html(minMyCBD6 + calculadora_texts.times_day_calculadora );
		$("#resultadoP6Max").html(maxMyCBD6 + calculadora_texts.times_day_calculadora );
		$("#resultadoP10Min").html(minMyCBD10 + calculadora_texts.times_day_calculadora );
		$("#resultadoP10Max").html(maxMyCBD10 + calculadora_texts.times_day_calculadora );
		$("#resultadoP20Min").html(minMyCBD20 + calculadora_texts.times_day_calculadora );
		$("#resultadoP20Max").html(maxMyCBD20 + calculadora_texts.times_day_calculadora );
		$("#resultadoP2Min").html(minMyCBD2 + calculadora_texts.times_day_calculadora );
		$("#resultadoP2Max").html(maxMyCBD2 + calculadora_texts.times_day_calculadora );
		$("#totalP10Min").html( calculadora_texts.total_day_calculadora + totalP10Min + calculadora_texts.drops_calculadora );
		$("#totalP10Max").html( calculadora_texts.total_day_calculadora + totalP10Max + calculadora_texts.drops_calculadora );
		$("#totalP2Min").html( calculadora_texts.total_day_calculadora + totalP2Min + calculadora_texts.drops_calculadora );
		$("#totalP2Max").html( calculadora_texts.total_day_calculadora + totalP2Max + calculadora_texts.drops_calculadora );
		$("#totalP3Min").html( calculadora_texts.total_day_calculadora + totalP3Min + calculadora_texts.drops_calculadora );
		$("#totalP3Max").html( calculadora_texts.total_day_calculadora + totalP3Max + calculadora_texts.drops_calculadora );
		$("#totalP6Min").html( calculadora_texts.total_day_calculadora + totalP6Min + calculadora_texts.drops_calculadora );
		$("#totalP6Max").html( calculadora_texts.total_day_calculadora + totalP6Max + calculadora_texts.drops_calculadora );
		$("#totalP20Min").html( calculadora_texts.total_day_calculadora + totalP20Min + calculadora_texts.drops_calculadora );
		$("#totalP20Max").html( calculadora_texts.total_day_calculadora + totalP20Max + calculadora_texts.drops_calculadora );
	});
	
	$("#peso").keypress(function(event) {
		var key = window.event ? event.keyCode : event.which;
		if (event.keyCode === 8) {
			return true;
		} else if ( key < 48 || key > 57 ) {
			return false;
		} else {
			return true;
		}
	});
});
