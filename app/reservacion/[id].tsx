import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { cambiarEstado, obtenerReservacion } from '../../src/services/reservacionesService';
import { mensajeDeError } from '../../src/services/api';
import { EstadoReservacion, Reservacion } from '../../src/types';
import { dinero } from '../../src/utils/formato';
import { Boton, Cargando, Estado, estilos, MensajeError, Tarjeta } from '../../src/components/ui';

const ACCIONES: Record<EstadoReservacion, { texto: string; estado: EstadoReservacion; peligro?: boolean }[]> = {
  Agendada: [
    { texto: 'Marcar como entregada', estado: 'Entregada' },
    { texto: 'Cancelar reservación', estado: 'Cancelada', peligro: true },
  ],
  Entregada: [{ texto: 'Marcar como finalizada (mobiliario devuelto)', estado: 'Finalizada' }],
  Finalizada: [],
  Cancelada: [],
};

export default function DetalleReservacionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reservacion, setReservacion] = useState<Reservacion | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerReservacion(Number(id)).then(setReservacion).catch((e) => setError(mensajeDeError(e)));
  }, [id]);

  async function actualizar(estado: EstadoReservacion) {
    setError('');
    setProcesando(true);
    try {
      setReservacion(await cambiarEstado(Number(id), estado));
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setProcesando(false);
    }
  }

  if (!reservacion) return error ? <MensajeError texto={error} /> : <Cargando />;

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Tarjeta>
        <View style={estilos.fila}>
          <Text style={[estilos.titulo, { fontSize: 18 }]}>{reservacion.cliente}</Text>
          <Estado estado={reservacion.estado} />
        </View>
        <Text style={estilos.texto}>Reservación #{reservacion.id}</Text>
        <Text style={estilos.texto}>Evento: {reservacion.fechaEvento}</Text>
        <Text style={estilos.texto}>Entrega: {reservacion.fechaEntrega}</Text>
        <Text style={estilos.texto}>Devolución: {reservacion.fechaDevolucion}</Text>
      </Tarjeta>

      <Text style={estilos.seccion}>Mobiliario</Text>
      {reservacion.productos.map((p) => (
        <Tarjeta key={p.productoId}>
          <Text style={estilos.titulo}>{p.producto}</Text>
          <View style={estilos.fila}>
            <Text style={estilos.texto}>{p.cantidad} × {dinero(p.precioUnitario)}</Text>
            <Text style={estilos.titulo}>{dinero(p.subtotal)}</Text>
          </View>
        </Tarjeta>
      ))}

      <Tarjeta>
        <View style={estilos.fila}>
          <Text style={[estilos.titulo, { fontSize: 18 }]}>Total</Text>
          <Text style={[estilos.titulo, { fontSize: 18 }]}>{dinero(reservacion.total)}</Text>
        </View>
      </Tarjeta>

      <MensajeError texto={error} />
      {ACCIONES[reservacion.estado].map((a) => (
        <Boton key={a.estado} texto={a.texto} variante={a.peligro ? 'peligro' : 'principal'}
          cargando={procesando} onPress={() => actualizar(a.estado)} />
      ))}
    </ScrollView>
  );
}