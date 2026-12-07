import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { listarClientes } from '../../src/services/clientesService';
import { mensajeDeError } from '../../src/services/api';
import { Cliente } from '../../src/types';
import { Boton, Cargando, COLORES, Encabezado, estilos, MensajeError, Tarjeta, Vacio } from '../../src/components/ui';

// Iniciales para el avatar: "María López" -> "ML"
const iniciales = (nombre: string) =>
  nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');

export default function ClientesScreen() {
  const [clientes, setClientes] = useState<Cliente[] | null>(null);
  const [buscar, setBuscar] = useState('');
  const [error, setError] = useState('');

  // Recarga al volver del formulario
  useFocusEffect(
    useCallback(() => {
      setError('');
      listarClientes(buscar).then(setClientes).catch((e) => setError(mensajeDeError(e)));
    }, [buscar])
  );

  return (
    <View style={estilos.pantalla}>
      <Encabezado titulo="Clientes" buscar={buscar} onBuscar={setBuscar} placeholder="Nombre del cliente" />
      <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
        <Boton texto="+ Nuevo cliente" onPress={() => router.push('/cliente-form')} />
        <MensajeError texto={error} />
      </View>

      {!clientes && !error ? <Cargando /> : (
        <FlatList
          data={clientes ?? []}
          keyExtractor={(c) => String(c.id)}
          contentContainerStyle={{ padding: 16, paddingTop: 8 }}
          ListEmptyComponent={<Vacio texto="No hay clientes con ese nombre." />}
          renderItem={({ item }) => (
            <Tarjeta onPress={() => router.push({ pathname: '/cliente-form', params: { id: item.id } })}>
              <View style={styles.fila}>
                <View style={styles.avatar}><Text style={styles.avatarTexto}>{iniciales(item.nombre)}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.titulo}>{item.nombre}</Text>
                  <View style={styles.dato}>
                    <MaterialCommunityIcons name="phone-outline" size={15} color={COLORES.gris} />
                    <Text style={estilos.texto}>{item.telefono}</Text>
                  </View>
                  <View style={styles.dato}>
                    <MaterialCommunityIcons name="map-marker-outline" size={15} color={COLORES.gris} />
                    <Text style={[estilos.texto, { flex: 1 }]} numberOfLines={1}>{item.direccion}</Text>
                  </View>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={COLORES.gris} />
              </View>
            </Tarjeta>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#E0E7FF', alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { color: COLORES.azul, fontWeight: 'bold', fontSize: 16 },
  dato: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
});