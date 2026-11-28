/** Conversión de fechas manuales DD/MM/AAAA y máscara visual editable. */
export function fechaIsoDesdeTexto(texto: string): string | null {
  const valor = texto.trim();
  if (!valor) return '';
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor);
  if (!partes) return null;
  const dia = +partes[1], mes = +partes[2], anio = +partes[3];
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  if (fecha.getUTCFullYear() !== anio || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== dia) return null;
  return `${String(anio).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export function textoDesdeIso(iso: string): string {
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return partes ? `${partes[3]}/${partes[2]}/${partes[1]}` : '';
}

const POSICIONES = [0, 1, 3, 4, 6, 7, 8, 9] as const;
const PLANTILLA = '__/__/____';

/** Regresa una máscara completa, dejando huecos visibles hasta terminar de escribir. */
export function fechaConMascara(texto: string): string {
  const digitos = texto.replace(/\D/g, '').slice(0, 8);
  if (!digitos) return '';
  const resultado = PLANTILLA.split('');
  for (let i = 0; i < digitos.length; i++) resultado[POSICIONES[i]] = digitos[i];
  return resultado.join('');
}

/** El usuario puede escribir, pegar, borrar y mover el cursor como en un campo normal. */
export function actualizarEntradaFecha(evento: Event): string {
  const input = evento.target as HTMLInputElement;
  const posicion = input.selectionStart ?? input.value.length;
  const previos = (input.value.slice(0, posicion).match(/\d/g) ?? []).length;
  const texto = fechaConMascara(input.value);
  input.value = texto;
  if (texto) {
    // Situar el cursor justo después del último dígito escrito, saltando las barras.
    const siguiente = previos >= 8 ? 10 : POSICIONES[previos];
    input.setSelectionRange(siguiente, siguiente);
  }
  return texto;
}

/** Trata el retroceso justo detrás de /, sin que las barras queden bloqueadas. */
export function retrocesoEnFecha(evento: KeyboardEvent): boolean {
  const input = evento.target as HTMLInputElement;
  const inicio = input.selectionStart ?? 0;
  if (evento.key !== 'Backspace' || inicio !== input.selectionEnd ||
      inicio < 2 || input.value[inicio - 1] !== '/') return false;
  evento.preventDefault();
  const antes = input.value.slice(0, inicio - 2);
  const despues = input.value.slice(inicio);
  input.value = antes + despues;
  input.setSelectionRange(inicio - 2, inicio - 2);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
}

/** La fecha local de la PC del usuario; se recalcula al abrir el formulario. */
export function fechaLocalIso(fecha = new Date()): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth()+1).padStart(2,'0')}-${String(fecha.getDate()).padStart(2,'0')}`;
}
