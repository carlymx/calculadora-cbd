function arkanoCalcularCBD() {const percent =
parseFloat(
document.getElementById('arkano-cbd-percent').value
);const ml =
parseFloat(
document.getElementById('arkano-bottle-ml').value
);const dropsPerMl =
parseFloat(
document.getElementById('arkano-drops-ml').value
);if (
!Number.isFinite(percent) ||
!Number.isFinite(ml) ||
!Number.isFinite(dropsPerMl) ||
percent <= 0 ||
ml <= 0 ||
dropsPerMl <= 0
) {
alert('Introduce valores válidos para realizar el cálculo.');
return;
}/*
* 1 % = 10 mg/ml
*/
const mgPerMl =
percent * 10;const totalMg =
mgPerMl * ml;const mgPerDrop =
mgPerMl / dropsPerMl;document.getElementById(
'arkano-total-mg'
).textContent =
arkanoFormatoNumero(totalMg) + ' mg';document.getElementById(
'arkano-mg-ml'
).textContent =
arkanoFormatoNumero(mgPerMl) + ' mg/ml';document.getElementById(
'arkano-mg-drop'
).textContent =
arkanoFormatoNumero(mgPerDrop) + ' mg';document.getElementById(
'arkano-calc-result'
).style.display =
'block';
}function arkanoFormatoNumero(number) {return Number(number.toFixed(2))
.toLocaleString(
'es-ES',
{
maximumFractionDigits: 2
}
);
}
