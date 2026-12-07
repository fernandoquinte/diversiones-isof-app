import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { listarReservaciones } from '../src/services/reservacionesService';
import { mensajeDeError } from '../src/services/api';
import { Reservacion } from '../src/types';
import { dinero } from '../src/utils/formato';
import { Cargando, COLORES, Estado, estilos, Icono, MensajeError, Tarjeta, Vacio } from '../src/components/ui';

type Tipo = 'activas' | 'hoy' | 'ingresos';

// Fecha de hoy como AAAA-MM-DD
function hoy() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Qué muestra cada tipo de resumen (las mismas reglas que el dashboard de la API)
const CONFIG: Record<Tipo, { titulo: string; icono: Icono; color: string; vacio: string; filtro: (r: Reservacion) => boolean }> = {
  activas: {
    titulo: 'Reservas activas', icono: 'clipboard-list-outline', color: COLORES.azul,
    vacio: 'No hay reservaciones agendadas ni entregadas.',
    filtro: (r) => r.estado === 'Agendada' || r.estado === 'Entregada',
  },
  hoy: {
    titulo: 'Eventos de hoy', icono: 'party-popper', color: COLORES.naranja,
    vacio: 'Hoy no hay eventos.',
    filtro: (r) => r.fechaEvento === hoy() && r.estado !== 'Cancelada',
  },
  ingresos: {
    titulo: 'Ingresos del mes', icono: 'cash-multiple', color: COLORES.verde,
    vacio: 'Este mes todavía no hay reservaciones.',
    filtro: (r) => r.fechaRegistro.startsWith(hoy().slice(0, 7)) && r.estado !== 'Cancelada',
  },
};

export default function ResumenScreen() {
  const { tipo } = useLocalSearchParams<{ tipo: Tipo }>();
  const config = CONFIG[tipo ?? 'activas'] ?? CONFIG.activas;
  const [lista, setLista] = useState<Reservacion[] | null>(null);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      listarReservaciones()
        .then((todas) => setLista(todas.filter(config.filtro)))
        .catch((e) => setError(mensajeDeError(e)));
    }, [tipo])
  );

  const total = (lista ?? []).reduce((suma, r) => suma + r.total, 0);

  return (
    <View style={estilos.pantalla}>
      <Stack.Screen options={{ title: config.titulo }} />
      <MensajeError texto={error} />
      {!lista && !error ? <Cargando /> : (
        <FlatList
          data={lista ?? []}
          keyExtractor={(r) => String(r.id)}
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={
            <View style={[styles.cabecera, { backgroundColor: config.color }]}>
              <MaterialCommunityIcons name={config.icono} size={30} color="#fff" />
              <View>
                <Text style={styles.cifra}>{tipo === 'ingresos' ? dinero(total) : (lista ?? []).length}</Text>
                <Text style={styles.etiqueta}>
                  {tipo === 'ingresos' ? `${(lista ?? []).length} reservaciones este mes` : `Suman ${dinero(total)}`}
                </Text>
              </View>
            </View>
          }
          ListEmptyComponent={<Vacio texto={config.vacio} />}
          renderItem={({ item }) => (
            <Tarjeta onPress={() => router.push(`/reservacion/${item.id}`)}>
              <View style={estilos.fila}>
                <Text style={estilos.titulo}>{item.cliente}</Text>
                <Estado estado={item.estado} />
              </View>
              <Text style={estilos.texto}>Evento {item.fechaEvento} · Entrega {item.fechaEntrega}</Text>
              <Text style={styles.total}>{dinero(item.total)}</Text>
            </Tarjeta>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 16, padding: 18, marginBottom: 14 },
  cifra: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  etiqueta: { color: '#fff', opacity: 0.9, marginTop: 2 },
  total: { fontSize: 17, fontWeight: 'bold', color: COLORES.naranja, marginTop: 6 },
});