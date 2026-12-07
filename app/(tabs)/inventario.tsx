import { useCallback, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { listarProductos } from '../../src/services/productosService';
import { mensajeDeError } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { Producto } from '../../src/types';
import { dinero } from '../../src/utils/formato';
import { Boton, Cargando, Chip, COLORES, Encabezado, estilos, Icono, MensajeError, Vacio } from '../../src/components/ui';

// Icono y color según el tipo de mobiliario
function estiloDe(nombre: string): { icono: Icono; fondo: string; color: string } {
  const n = nombre.toLowerCase();
  if (n.includes('silla')) return { icono: 'seat', fondo: '#E0E7FF', color: COLORES.azul };
  if (n.includes('mesa')) return { icono: 'table-furniture', fondo: '#FFEDD5', color: '#EA580C' };
  if (n.includes('brincol') || n.includes('inflable')) return { icono: 'castle', fondo: '#DCFCE7', color: COLORES.verde };
  if (n.includes('toldo') || n.includes('carpa')) return { icono: 'tent', fondo: '#FCE7F3', color: '#BE185D' };
  return { icono: 'package-variant', fondo: '#F1F5F9', color: COLORES.gris };
}

const FILTROS = ['Todo', 'Sillas', 'Mesas', 'Otros'];
function pasaFiltro(p: Producto, filtro: string) {
  const n = p.nombre.toLowerCase();
  if (filtro === 'Sillas') return n.includes('silla');
  if (filtro === 'Mesas') return n.includes('mesa');
  if (filtro === 'Otros') return !n.includes('silla') && !n.includes('mesa');
  return true;
}

export default function InventarioScreen() {
  const { esAdmin } = useAuth();
  const params = useLocalSearchParams<{ buscar?: string }>();
  const [productos, setProductos] = useState<Producto[] | null>(null);
  const [buscar, setBuscar] = useState(params.buscar ?? '');
  const [filtro, setFiltro] = useState('Todo');
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      setError('');
      listarProductos(buscar).then(setProductos).catch((e) => setError(mensajeDeError(e)));
    }, [buscar])
  );

  const lista = (productos ?? []).filter((p) => pasaFiltro(p, filtro));

  return (
    <View style={estilos.pantalla}>
      <Encabezado titulo="Inventario" buscar={buscar} onBuscar={setBuscar} placeholder="Silla, mesa, toldo..." />

      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {FILTROS.map((f) => <Chip key={f} texto={f} activo={filtro === f} onPress={() => setFiltro(f)} />)}
        </ScrollView>
        {/* Solo el administrador puede dar de alta mobiliario */}
        {esAdmin && <Boton texto="+ Nuevo producto" onPress={() => router.push('/producto-form')} />}
        <MensajeError texto={error} />
      </View>

      {!productos && !error ? <Cargando /> : (
        <FlatList
          data={lista}
          numColumns={2}
          keyExtractor={(p) => String(p.id)}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ padding: 16, paddingTop: 8 }}
          ListEmptyComponent={<Vacio texto="No hay mobiliario con ese nombre." />}
          renderItem={({ item }) => {
            const e = estiloDe(item.nombre);
            return (
              <Pressable
                style={[estilos.tarjeta, styles.producto]}
                disabled={!esAdmin}
                onPress={() => router.push({ pathname: '/producto-form', params: { id: item.id } })}
              >
                <View style={[styles.imagen, { backgroundColor: e.fondo }]}>
                  <MaterialCommunityIcons name={e.icono} size={36} color={e.color} />
                </View>
                <Text style={styles.nombre} numberOfLines={2}>{item.nombre}</Text>
                <Text style={styles.precio}>{dinero(item.precioRenta)}</Text>
                <Text style={estilos.texto}>{item.stockTotal} en total</Text>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  producto: { flex: 1, maxWidth: '48.5%' },
  imagen: { height: 80, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  nombre: { fontWeight: '700', color: COLORES.texto, marginTop: 8 },
  precio: { fontSize: 17, fontWeight: 'bold', color: COLORES.naranja, marginTop: 2 },
});