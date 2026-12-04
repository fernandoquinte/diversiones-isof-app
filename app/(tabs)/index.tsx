import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { obtenerDashboard } from '../../src/services/dashboardService';
import { mensajeDeError } from '../../src/services/api';
import { Dashboard } from '../../src/types';
import { dinero } from '../../src/utils/formato';
import { Boton, Cargando, COLORES, estilos, MensajeError, Tarjeta } from '../../src/components/ui';

export default function InicioScreen() {
  const { sesion, cerrarSesion } = useAuth();
  const [datos, setDatos] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      obtenerDashboard().then(setDatos).catch((e) => setError(mensajeDeError(e)));
    }, [])
  );

  return (
    <ScrollView style={estilos.pantalla}>
      <View style={styles.encabezado}>
        <Text style={styles.saludo}>Hola, {sesion?.nombre}</Text>
        <Text style={styles.rol}>{sesion?.rol}</Text>
      </View>

      <View style={estilos.contenido}>
        <MensajeError texto={error} />
        {!datos && !error && <Cargando />}

        {datos && (
          <>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={[estilos.tarjeta, { flex: 1 }]}>
                <Text style={styles.numero}>{datos.reservacionesActivas}</Text>
                <Text style={estilos.texto}>Reservaciones activas</Text>
              </View>
              <View style={[estilos.tarjeta, { flex: 1 }]}>
                <Text style={styles.numero}>{datos.eventosHoy}</Text>
                <Text style={estilos.texto}>Eventos hoy</Text>
              </View>
            </View>
            <View style={estilos.tarjeta}>
              <Text style={styles.numero}>{dinero(datos.ingresosMes)}</Text>
              <Text style={estilos.texto}>Ingresos del mes</Text>
            </View>

            <Text style={estilos.seccion}>Próximas entregas</Text>
            {datos.proximasEntregas.length === 0 ? (
              <Text style={estilos.texto}>No hay entregas en los próximos 7 días.</Text>
            ) : (
              datos.proximasEntregas.map((e) => (
                <Tarjeta key={e.reservacionId} onPress={() => router.push(`/reservacion/${e.reservacionId}`)}>
                  <Text style={estilos.titulo}>{e.cliente}</Text>
                  <Text style={estilos.texto}>Entrega: {e.fechaEntrega} · {dinero(e.total)}</Text>
                </Tarjeta>
              ))
            )}

            <Text style={estilos.seccion}>Alertas de inventario</Text>
            {datos.alertasInventario.length === 0 ? (
              <Text style={estilos.texto}>Todo el mobiliario tiene buena disponibilidad.</Text>
            ) : (
              datos.alertasInventario.map((a) => (
                <View key={a.productoId} style={[estilos.tarjeta, styles.alerta]}>
                  <Text style={estilos.titulo}>{a.nombre}</Text>
                  <Text style={estilos.texto}>Disponibles: {a.disponibles} de {a.stockTotal}</Text>
                </View>
              ))
            )}
          </>
        )}

        <View style={{ marginTop: 16, marginBottom: 32 }}>
          <Boton texto="Cerrar sesión" variante="secundario" onPress={cerrarSesion} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  encabezado: { backgroundColor: COLORES.azul, paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20 },
  saludo: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  rol: { color: '#BFDBFE', marginTop: 4 },
  numero: { fontSize: 24, fontWeight: 'bold', color: COLORES.azul },
  alerta: { borderLeftWidth: 4, borderLeftColor: COLORES.naranja },
});