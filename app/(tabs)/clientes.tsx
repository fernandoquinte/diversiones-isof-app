import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { listarClientes } from '../../src/services/clientesService';
import { mensajeDeError } from '../../src/services/api';
import { Cliente } from '../../src/types';
import { Boton, Campo, Cargando, estilos, MensajeError, Tarjeta, Vacio } from '../../src/components/ui';

export default function ClientesScreen() {
  const [clientes, setClientes] = useState<Cliente[] | null>(null);
  const [buscar, setBuscar] = useState('');
  const [error, setError] = useState('');

  const cargar = useCallback((texto: string) => {
    setError('');
    listarClientes(texto).then(setClientes).catch((e) => setError(mensajeDeError(e)));
  }, []);

  useFocusEffect(useCallback(() => { cargar(buscar); }, [cargar, buscar]));

  return (
    <View style={estilos.pantalla}>
      <View style={estilos.contenido}>
        <Campo etiqueta="Buscar cliente" value={buscar} onChangeText={setBuscar} placeholder="Nombre del cliente" />
        <Boton texto="+ Nuevo cliente" onPress={() => router.push('/cliente-form')} />
        <MensajeError texto={error} />
      </View>

      {!clientes && !error ? <Cargando /> : (
        <FlatList
          data={clientes ?? []}
          keyExtractor={(c) => String(c.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          ListEmptyComponent={<Vacio texto="No hay clientes con ese nombre." />}
          renderItem={({ item }) => (
            <Tarjeta onPress={() => router.push({ pathname: '/cliente-form', params: { id: item.id } })}>
              <Text style={estilos.titulo}>{item.nombre}</Text>
              <Text style={estilos.texto}>{item.telefono}{item.correo ? ` · ${item.correo}` : ''}</Text>
              <Text style={estilos.texto}>{item.direccion}</Text>
            </Tarjeta>
          )}
        />
      )}
    </View>
  );
}