export const dinero = (n: number) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export function fechaValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const f = new Date(texto + 'T00:00:00');
  return !isNaN(f.getTime()) && f.toISOString().startsWith(texto);
}