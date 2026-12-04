import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { listarReservaciones } from '../../src/services/reservacionesService';
import { mensajeDeError } from '../../src/services/api';
import { EstadoReservacion, Reservacion } from '../../src/types';
import { dinero } from '../../src/utils/formato';
import { Boton, Cargando, COLORES, Estado, estilos, MensajeError, Tarjeta, Vacio } from '../../src/components/ui';

const FILTROS: (EstadoReservacion | undefined)[] = [undefined, 'Agendada', 'Entregada', 'Finalizada', 'Cancelada'];

export default function ReservacionesScreen() {
  const [reservaciones, setReservaciones] = useState<Reservacion[] | null>(null);
  const [filtro, setFiltro] = useState<EstadoReservacion | undefined>(undefined);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      setError('');
      listarReservaciones(filtro).then(setReservaciones).catch((e) => setError(mensajeDeError(e)));
    }, [filtro])
  );

  return (
    <View style={estilos.pantalla}>
      <View style={estilos.contenido}>
        <Boton texto="+ Nueva reservación" onPress={() => router.push('/reservacion-nueva')} />
        {/* Filtro por estado */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
          {FILTROS.map((f) => (
            <Pressable key={f ?? 'todas'} onPress={() => setFiltro(f)} style={[styles.chip, filtro === f && styles.chipActivo]}>
              <Text style={[styles.textoChip, filtro === f && { color: '#fff' }]}>{f ?? 'Todas'}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <MensajeError texto={error} />
      </View>

      {!reservaciones && !error ? <Cargando /> : (
        <FlatList
          data={reservaciones ?? []}
          keyExtractor={(r) => String(r.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          ListEmptyComponent={<Vacio texto="No hay reservaciones." />}
          renderItem={({ item }) => (
            <Tarjeta onPress={() => router.push(`/reservacion/${item.id}`)}>
              <View style={estilos.fila}>
                <Text style={estilos.titulo}>{item.cliente}</Text>
                <Estado estado={item.estado} />
              </View>
              <Text style={estilos.texto}>Evento: {item.fechaEvento}</Text>
              <Text style={estilos.texto}>Entrega {item.fechaEntrega} · Devolución {item.fechaDevolucion}</Text>
              <Text style={[estilos.titulo, { marginTop: 4 }]}>{dinero(item.total)}</Text>
            </Tarjeta>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: 1, borderColor: COLORES.azul, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: COLORES.azul },
  textoChip: { color: COLORES.azul, fontWeight: '600' },
});