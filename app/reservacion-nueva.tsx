import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { listarClientes } from '../src/services/clientesService';
import { consultarDisponibilidad, listarProductos } from '../src/services/productosService';
import { crearReservacion } from '../src/services/reservacionesService';
import { mensajeDeError } from '../src/services/api';
import { Cliente, Disponibilidad, Producto } from '../src/types';
import { dinero, fechaValida, formatearFecha } from '../src/utils/formato';
import { Boton, Campo, COLORES, estilos, MensajeError, Tarjeta } from '../src/components/ui';

export default function NuevaReservacionScreen() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clienteId, setClienteId] = useState<number | null>(null);
  const [buscarCliente, setBuscarCliente] = useState('');
  const [entrega, setEntrega] = useState('');
  const [evento, setEvento] = useState('');
  const [devolucion, setDevolucion] = useState('');
  const [disponibilidad, setDisponibilidad] = useState<Disponibilidad[] | null>(null);
  const [cantidades, setCantidades] = useState<Record<number, number>>({});
  const [consultando, setConsultando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([listarClientes(), listarProductos()])
      .then(([c, p]) => { setClientes(c); setProductos(p); })
      .catch((e) => setError(mensajeDeError(e)));
  }, []);

  const clientesFiltrados = clientes.filter((c) => c.nombre.toLowerCase().includes(buscarCliente.toLowerCase()));
  const precio = (productoId: number) => productos.find((p) => p.id === productoId)?.precioRenta ?? 0;

  // El total se va calculando mientras se agregan piezas
  const total = useMemo(
    () => Object.entries(cantidades).reduce((suma, [pid, cant]) => suma + cant * precio(Number(pid)), 0),
    [cantidades, productos]
  );

  function validarFechas(): string {
    if (![entrega, evento, devolucion].every(fechaValida)) return 'Escribe las fechas con el formato AAAA-MM-DD.';
    if (devolucion < entrega) return 'La devolución no puede ser antes de la entrega.';
    if (evento < entrega || evento > devolucion) return 'El evento debe estar entre la entrega y la devolución.';
    return '';
  }

  async function verDisponibilidad() {
    const mensaje = validarFechas();
    if (mensaje) return setError(mensaje);
    setError('');
    setConsultando(true);
    try {
      setDisponibilidad(await consultarDisponibilidad(entrega, devolucion));
      setCantidades({});
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setConsultando(false);
    }
  }

  function cambiarCantidad(d: Disponibilidad, cambio: number) {
    setCantidades((actual) => {
      const nueva = Math.min(Math.max((actual[d.productoId] ?? 0) + cambio, 0), d.disponibles);
      const copia = { ...actual };
      if (nueva === 0) delete copia[d.productoId];
      else copia[d.productoId] = nueva;
      return copia;
    });
  }

  async function guardar() {
    if (!clienteId) return setError('Selecciona un cliente.');
    const mensaje = validarFechas();
    if (mensaje) return setError(mensaje);
    const lista = Object.entries(cantidades).map(([pid, cant]) => ({ productoId: Number(pid), cantidad: cant }));
    if (lista.length === 0) return setError('Agrega al menos un producto.');

    setError('');
    setGuardando(true);
    try {
      const creada = await crearReservacion({ clienteId, fechaEntrega: entrega, fechaEvento: evento, fechaDevolucion: devolucion, productos: lista });
      router.replace(`/reservacion/${creada.id}`);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}
      automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
      <Text style={estilos.seccion}>1. Cliente</Text>
      <Campo etiqueta="Buscar cliente" value={buscarCliente} onChangeText={setBuscarCliente} placeholder="Nombre" />
      {clientesFiltrados.slice(0, 5).map((c) => (
        <Pressable key={c.id} onPress={() => setClienteId(c.id)} style={[styles.opcion, clienteId === c.id && styles.opcionActiva]}>
          <Text style={[estilos.titulo, clienteId === c.id && { color: '#fff' }]}>{c.nombre}</Text>
        </Pressable>
      ))}

      <Text style={estilos.seccion}>2. Fechas</Text>
      <Campo etiqueta="Entrega (AAAA-MM-DD)" value={entrega} onChangeText={(t) => setEntrega(formatearFecha(t))}
        placeholder="2026-12-10" keyboardType="number-pad" maxLength={10} />
      <Campo etiqueta="Evento (AAAA-MM-DD)" value={evento} onChangeText={(t) => setEvento(formatearFecha(t))}
        placeholder="2026-12-11" keyboardType="number-pad" maxLength={10} />
      <Campo etiqueta="Devolución (AAAA-MM-DD)" value={devolucion} onChangeText={(t) => setDevolucion(formatearFecha(t))}
        placeholder="2026-12-12" keyboardType="number-pad" maxLength={10} />
      <Boton texto="Ver disponibilidad" variante="secundario" onPress={verDisponibilidad} cargando={consultando} />

      {disponibilidad && (
        <>
          <Text style={estilos.seccion}>3. Mobiliario</Text>
          {disponibilidad.map((d) => (
            <Tarjeta key={d.productoId}>
              <View style={estilos.fila}>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.titulo}>{d.nombre}</Text>
                  <Text style={estilos.texto}>{dinero(precio(d.productoId))} · Disponibles: {d.disponibles}</Text>
                </View>
                <View style={styles.contador}>
                  <Pressable style={styles.botonContador} onPress={() => cambiarCantidad(d, -1)}><Text style={styles.signo}>−</Text></Pressable>
                  <Text style={styles.cantidad}>{cantidades[d.productoId] ?? 0}</Text>
                  <Pressable style={styles.botonContador} onPress={() => cambiarCantidad(d, 1)}><Text style={styles.signo}>+</Text></Pressable>
                  <Pressable style={styles.botonContador} onPress={() => cambiarCantidad(d, 10)}><Text style={styles.signo}>+10</Text></Pressable>
                </View>
              </View>
            </Tarjeta>
          ))}

          <Tarjeta>
            <View style={estilos.fila}>
              <Text style={[estilos.titulo, { fontSize: 18 }]}>Total</Text>
              <Text style={[estilos.titulo, { fontSize: 18 }]}>{dinero(total)}</Text>
            </View>
          </Tarjeta>
        </>
      )}

      <MensajeError texto={error} />
      <Boton texto="Guardar reservación" onPress={guardar} cargando={guardando} deshabilitado={!disponibilidad} />
      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  opcion: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 6, borderWidth: 1, borderColor: COLORES.borde },
  opcionActiva: { backgroundColor: COLORES.azul, borderColor: COLORES.azul },
  contador: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  botonContador: { backgroundColor: COLORES.fondo, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 },
  signo: { fontWeight: 'bold', color: COLORES.azul },
  cantidad: { minWidth: 28, textAlign: 'center', fontWeight: 'bold' },
});