import { useCallback, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { listarReservaciones } from '../../src/services/reservacionesService';
import { mensajeDeError } from '../../src/services/api';
import { EstadoReservacion, Reservacion } from '../../src/types';
import { dinero } from '../../src/utils/formato';
import { Boton, Cargando, Chip, COLORES, Encabezado, Estado, estilos, MensajeError, Tarjeta, Vacio } from '../../src/components/ui';

const FILTROS: (EstadoReservacion | undefined)[] = [undefined, 'Agendada', 'Entregada', 'Finalizada', 'Cancelada'];

export default function ReservacionesScreen() {
  const params = useLocalSearchParams<{ estado?: EstadoReservacion }>();
  const [reservaciones, setReservaciones] = useState<Reservacion[] | null>(null);
  const [filtro, setFiltro] = useState<EstadoReservacion | undefined>(params.estado);
  const [buscar, setBuscar] = useState('');
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      setError('');
      listarReservaciones(filtro).then(setReservaciones).catch((e) => setError(mensajeDeError(e)));
    }, [filtro])
  );

  // Búsqueda por nombre del cliente
  const lista = (reservaciones ?? []).filter((r) => r.cliente.toLowerCase().includes(buscar.trim().toLowerCase()));

  return (
    <View style={estilos.pantalla}>
      <Encabezado titulo="Reservaciones" buscar={buscar} onBuscar={setBuscar} placeholder="Buscar por cliente" />
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {FILTROS.map((f) => <Chip key={f ?? 'todas'} texto={f ?? 'Todas'} activo={filtro === f} onPress={() => setFiltro(f)} />)}
        </ScrollView>
        <Boton texto="+ Nueva reservación" onPress={() => router.push('/reservacion-nueva')} />
        <MensajeError texto={error} />
      </View>

      {!reservaciones && !error ? <Cargando /> : (
        <FlatList
          data={lista}
          keyExtractor={(r) => String(r.id)}
          contentContainerStyle={{ padding: 16, paddingTop: 8 }}
          ListEmptyComponent={<Vacio texto="No hay reservaciones." />}
          renderItem={({ item }) => (
            <Tarjeta onPress={() => router.push(`/reservacion/${item.id}`)}>
              <View style={estilos.fila}>
                <Text style={estilos.titulo}>{item.cliente}</Text>
                <Estado estado={item.estado} />
              </View>
              <View style={styles.dato}>
                <MaterialCommunityIcons name="party-popper" size={15} color={COLORES.gris} />
                <Text style={estilos.texto}>Evento {item.fechaEvento}</Text>
              </View>
              <View style={styles.dato}>
                <MaterialCommunityIcons name="truck-delivery-outline" size={15} color={COLORES.gris} />
                <Text style={estilos.texto}>{item.fechaEntrega} al {item.fechaDevolucion}</Text>
              </View>
              <Text style={styles.total}>{dinero(item.total)}</Text>
            </Tarjeta>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dato: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  total: { fontSize: 17, fontWeight: 'bold', color: COLORES.naranja, marginTop: 6 },
});