import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { obtenerDashboard } from '../services/dashboardService';
import { mensajeDeError } from '../services/api';
import { Dashboard } from '../types';

const dinero = (n: number) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function InicioScreen() {
  const { sesion, cerrarSesion } = useAuth();
  const [datos, setDatos] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerDashboard()
      .then(setDatos)
      .catch((e) => setError(mensajeDeError(e)));
  }, []);

  return (
    <ScrollView style={styles.fondo}>
      <View style={styles.encabezado}>
        <Text style={styles.saludo}>Hola, {sesion?.nombre}</Text>
        <Text style={styles.rol}>{sesion?.rol}</Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!datos && !error ? <ActivityIndicator size="large" style={{ marginTop: 40 }} /> : null}

      {datos && (
        <View style={styles.contenido}>
          <View style={styles.fila}>
            <View style={styles.tarjeta}>
              <Text style={styles.numero}>{datos.reservacionesActivas}</Text>
              <Text style={styles.texto}>Reservaciones activas</Text>
            </View>
            <View style={styles.tarjeta}>
              <Text style={styles.numero}>{datos.eventosHoy}</Text>
              <Text style={styles.texto}>Eventos hoy</Text>
            </View>
          </View>
          <View style={styles.tarjeta}>
            <Text style={styles.numero}>{dinero(datos.ingresosMes)}</Text>
            <Text style={styles.texto}>Ingresos del mes</Text>
          </View>

          <Text style={styles.seccion}>Próximas entregas</Text>
          {datos.proximasEntregas.length === 0 ? (
            <Text style={styles.vacio}>No hay entregas en los próximos 7 días.</Text>
          ) : (
            datos.proximasEntregas.map((e) => (
              <View key={e.reservacionId} style={styles.item}>
                <Text style={styles.itemTitulo}>{e.cliente}</Text>
                <Text style={styles.texto}>Entrega: {e.fechaEntrega} · {dinero(e.total)}</Text>
              </View>
            ))
          )}

          <Text style={styles.seccion}>Alertas de inventario</Text>
          {datos.alertasInventario.length === 0 ? (
            <Text style={styles.vacio}>Todo el mobiliario tiene buena disponibilidad.</Text>
          ) : (
            datos.alertasInventario.map((a) => (
              <View key={a.productoId} style={[styles.item, styles.alerta]}>
                <Text style={styles.itemTitulo}>{a.nombre}</Text>
                <Text style={styles.texto}>Disponibles: {a.disponibles} de {a.stockTotal}</Text>
              </View>
            ))
          )}

          <Pressable style={styles.boton} onPress={cerrarSesion}>
            <Text style={styles.textoBoton}>Cerrar sesión</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#F1F5F9' },
  encabezado: { backgroundColor: '#1E3A8A', paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20 },
  saludo: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  rol: { color: '#BFDBFE', marginTop: 4 },
  contenido: { padding: 16 },
  fila: { flexDirection: 'row', gap: 12 },
  tarjeta: { flex: 1, backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 12 },
  numero: { fontSize: 24, fontWeight: 'bold', color: '#1E3A8A' },
  texto: { color: '#475569', marginTop: 2 },
  seccion: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginTop: 12, marginBottom: 8 },
  vacio: { color: '#64748B', marginBottom: 8 },
  item: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 8 },
  alerta: { borderLeftWidth: 4, borderLeftColor: '#F97316' },
  itemTitulo: { fontWeight: '600', color: '#0F172A' },
  error: { color: '#DC2626', margin: 16 },
  boton: { backgroundColor: '#F97316', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 16, marginBottom: 32 },
  textoBoton: { color: '#fff', fontWeight: 'bold' },
});