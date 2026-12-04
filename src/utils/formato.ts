export const dinero = (n: number) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export function fechaValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const f = new Date(texto + 'T00:00:00');
  return !isNaN(f.getTime()) && f.toISOString().startsWith(texto);
}
export function formatearFecha(texto: string): string {
  const d = texto.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 4) return d;
  if (d.length <= 6) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
}