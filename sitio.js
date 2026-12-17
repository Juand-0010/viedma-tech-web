'use strict';
const registros = [
  ['DEMO-01','CC','Coincide'], ['DEMO-02','NIT','Coincide'],
  ['DEMO-03','CE','Revisar datos'], ['DEMO-04','CC','Coincide'],
  ['DEMO-05','PA','Falta documento'], ['DEMO-06','CC','Coincide']
];
const id = key => document.getElementById(key);
const estados = registros.map(([placa,tipo]) => {
  const fila = id('filas').insertRow();
  fila.insertCell().textContent = placa;
  fila.insertCell().textContent = tipo;
  const estado = fila.insertCell();
  estado.textContent = 'Pendiente';
  return estado;
});
const iniciar = id('ejecutar');
const descargar = id('descargar');
function avance(n) {
  id('contador').textContent = n + ' de ' + registros.length + ' procesados';
  id('barra').value = n;
}
iniciar.addEventListener('click',async () => {
  iniciar.disabled = true;
  iniciar.textContent = 'Procesando…';
  descargar.hidden = true;
  avance(0);
  estados.forEach(e => { e.className = ''; e.textContent = 'Pendiente'; });
  for (const [i,[placa,,resultado]] of registros.entries()) {
    const e = estados[i];
    e.textContent = 'En revisión';
    e.className = 'activo';
    id('aviso').textContent = 'Simulación en curso. Revisando el registro ' + placa + '.';
    await new Promise(resolve => setTimeout(resolve, 620));
    e.textContent = resultado;
    e.className = resultado === 'Coincide' ? 'ok' : 'revisar';
    avance(i+1);
  }
  id('aviso').textContent = '4 coincidencias y 2 casos para revisar. Descarga el reporte de ejemplo para abrirlo en Excel.';
  descargar.hidden = false;
  iniciar.textContent = 'Repetir demo';
  iniciar.disabled = false;
});
descargar.addEventListener('click', () => {
  const csv = [['Placa ficticia','Tipo','Resultado simulado'],...registros].map(fila => fila.join(';')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff',csv], {type:'text/csv;charset=utf-8'}));
  link.download = 'Viedma-Tech-ejemplo.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),1000);
});
id('copiar').addEventListener('click',async () => {
  try {
    await navigator.clipboard.writeText(id('email').textContent);
    id('copiar').textContent = 'Correo copiado';
  } catch {
    const r = document.createRange();
    r.selectNodeContents(id('email'));
    const sel = window.getSelection();
    sel.removeAllRanges();sel.addRange(r);
    id('copiar').textContent = 'Copia el texto seleccionado';
  }
});
