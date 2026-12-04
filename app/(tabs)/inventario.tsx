import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { listarProductos } from '../../src/services/productosService';
import { mensajeDeError } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { Producto } from '../../src/types';
import { dinero } from '../../src/utils/formato';
import { Boton, Campo, Cargando, estilos, MensajeError, Tarjeta, Vacio } from '../../src/components/ui';

export default function InventarioScreen() {
  const { esAdmin } = useAuth();
  const [productos, setProductos] = useState<Producto[] | null>(null);
  const [buscar, setBuscar] = useState('');
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      setError('');
      listarProductos(buscar).then(setProductos).catch((e) => setError(mensajeDeError(e)));
    }, [buscar])
  );

  return (
    <View style={estilos.pantalla}>
      <View style={estilos.contenido}>
        <Campo etiqueta="Buscar mobiliario" value={buscar} onChangeText={setBuscar} placeholder="Silla, mesa, toldo..." />
        {/* Solo el administrador puede dar de alta mobiliario */}
        {esAdmin && <Boton texto="+ Nuevo producto" onPress={() => router.push('/producto-form')} />}
        <MensajeError texto={error} />
      </View>

      {!productos && !error ? <Cargando /> : (
        <FlatList
          data={productos ?? []}
          keyExtractor={(p) => String(p.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          ListEmptyComponent={<Vacio texto="No hay mobiliario con ese nombre." />}
          renderItem={({ item }) => (
            <Tarjeta onPress={esAdmin ? () => router.push({ pathname: '/producto-form', params: { id: item.id } }) : undefined}>
              <View style={estilos.fila}>
                <Text style={estilos.titulo}>{item.nombre}</Text>
                <Text style={estilos.titulo}>{dinero(item.precioRenta)}</Text>
              </View>
              {item.descripcion ? <Text style={estilos.texto}>{item.descripcion}</Text> : null}
              <Text style={estilos.texto}>Total en inventario: {item.stockTotal}</Text>
            </Tarjeta>
          )}
        />
      )}
    </View>
  );
}