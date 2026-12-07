import { useCallback, useState } from 'react';
import { Dimensions, NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { obtenerDashboard } from '../../src/services/dashboardService';
import { mensajeDeError } from '../../src/services/api';
import { Dashboard } from '../../src/types';
import { dinero } from '../../src/utils/formato';
import { Acceso, Boton, Cargando, COLORES, Encabezado, estilos, MensajeError } from '../../src/components/ui';

const ANCHO_BANNER = Dimensions.get('window').width - 32;

export default function InicioScreen() {
  const { sesion, cerrarSesion } = useAuth();
  const [datos, setDatos] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');
  const [buscar, setBuscar] = useState('');
  const [pagina, setPagina] = useState(0);

  // Se recarga cada vez que se regresa a esta pestaña
  useFocusEffect(
    useCallback(() => {
      obtenerDashboard().then(setDatos).catch((e) => setError(mensajeDeError(e)));
    }, [])
  );

  const verResumen = (tipo: string) => router.push({ pathname: '/resumen', params: { tipo } });

  function alDeslizar(e: NativeSyntheticEvent<NativeScrollEvent>) {
    setPagina(Math.round(e.nativeEvent.contentOffset.x / ANCHO_BANNER));
  }

  return (
    <View style={estilos.pantalla}>
      <Encabezado
        subtitulo={`Hola, ${sesion?.nombre} · ${sesion?.rol}`}
        buscar={buscar}
        onBuscar={setBuscar}
        placeholder="Buscar mobiliario"
        onEnviar={() => router.push({ pathname: '/inventario', params: { buscar } })}
      />

      <ScrollView>
        {/* Accesos rápidos */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 4 }}>
          <Acceso icono="calendar-plus" texto="Nueva reserva" color={COLORES.naranja} onPress={() => router.push('/reservacion-nueva')} />
          <Acceso icono="account-plus-outline" texto="Nuevo cliente" color={COLORES.azul} onPress={() => router.push('/cliente-form')} />
          <Acceso icono="truck-delivery-outline" texto="Entregadas" color={COLORES.verde}
            onPress={() => router.push({ pathname: '/reservaciones', params: { estado: 'Entregada' } })} />
        </ScrollView>

        <View style={estilos.contenido}>
          <MensajeError texto={error} />
          {!datos && !error && <Cargando />}

          {datos && (
            <>
              {/* Banner con las próximas entregas, se desliza de lado */}
              {datos.proximasEntregas.length === 0 ? (
                <View style={[styles.banner, { width: ANCHO_BANNER }]}>
                  <MaterialCommunityIcons name="party-popper" size={28} color="#BFDBFE" />
                  <Text style={styles.bannerTitulo}>Sin entregas esta semana</Text>
                  <Text style={styles.bannerTexto}>Las próximas entregas aparecerán aquí.</Text>
                </View>
              ) : (
                <>
                  <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={alDeslizar}
                    snapToInterval={ANCHO_BANNER} decelerationRate="fast">
                    {datos.proximasEntregas.map((e) => (
                      <View key={e.reservacionId} style={[styles.banner, { width: ANCHO_BANNER }]}>
                        <Text style={styles.bannerEtiqueta}>Próxima entrega · {e.fechaEntrega}</Text>
                        <Text style={styles.bannerTitulo}>{e.cliente}</Text>
                        <View style={styles.bannerPie}>
                          <Text style={styles.bannerTotal}>{dinero(e.total)}</Text>
                          <Pressable style={styles.bannerBoton} onPress={() => router.push(`/reservacion/${e.reservacionId}`)}>
                            <Text style={styles.bannerBotonTexto}>Ver detalle</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))}
                  </ScrollView>
                  {datos.proximasEntregas.length > 1 && (
                    <View style={styles.puntos}>
                      {datos.proximasEntregas.map((e, i) => (
                        <View key={e.reservacionId} style={[styles.punto, i === pagina && styles.puntoActivo]} />
                      ))}
                    </View>
                  )}
                </>
              )}

              {/* Resumen: cada tarjeta abre la pantalla de detalle */}
              <View style={styles.fila}>
                <Pressable style={[estilos.tarjeta, styles.resumen]} onPress={() => verResumen('activas')}>
                  <MaterialCommunityIcons name="clipboard-list-outline" size={22} color={COLORES.azul} />
                  <Text style={styles.numero}>{datos.reservacionesActivas}</Text>
                  <Text style={estilos.texto}>Reservas activas</Text>
                </Pressable>
                <Pressable style={[estilos.tarjeta, styles.resumen]} onPress={() => verResumen('hoy')}>
                  <MaterialCommunityIcons name="party-popper" size={22} color={COLORES.naranja} />
                  <Text style={styles.numero}>{datos.eventosHoy}</Text>
                  <Text style={estilos.texto}>Eventos hoy</Text>
                </Pressable>
              </View>
              <Pressable style={[estilos.tarjeta, styles.ingresos]} onPress={() => verResumen('ingresos')}>
                <MaterialCommunityIcons name="cash-multiple" size={26} color={COLORES.verde} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.numero}>{dinero(datos.ingresosMes)}</Text>
                  <Text style={estilos.texto}>Ingresos del mes</Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={COLORES.gris} />
              </Pressable>

              {/* Alertas */}
              {datos.alertasInventario.map((a) => (
                <View key={a.productoId} style={styles.alerta}>
                  <MaterialCommunityIcons name="alert-outline" size={24} color="#EA580C" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertaTitulo}>Poco inventario</Text>
                    <Text style={styles.alertaTexto}>{a.nombre}: {a.disponibles} de {a.stockTotal} libres</Text>
                  </View>
                </View>
              ))}
            </>
          )}

          <View style={{ marginTop: 8, marginBottom: 32 }}>
            <Boton texto="Cerrar sesión" variante="secundario" onPress={cerrarSesion} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: COLORES.azul, borderRadius: 16, padding: 18, minHeight: 140, justifyContent: 'center' },
  bannerEtiqueta: { color: '#BFDBFE', fontSize: 12 },
  bannerTitulo: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginTop: 4 },
  bannerTexto: { color: '#BFDBFE', marginTop: 4 },
  bannerPie: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  bannerTotal: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  bannerBoton: { backgroundColor: COLORES.naranja, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  bannerBotonTexto: { color: '#fff', fontWeight: 'bold' },
  puntos: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  punto: { width: 8, height: 8, borderRadius: 4, borderWidth: 1, borderColor: COLORES.azul },
  puntoActivo: { backgroundColor: COLORES.azul },
  fila: { flexDirection: 'row', gap: 12, marginTop: 14 },
  resumen: { flex: 1 },
  numero: { fontSize: 22, fontWeight: 'bold', color: COLORES.azul, marginTop: 4 },
  ingresos: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  alerta: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFF7ED', borderWidth: 1, borderColor: '#FDBA74', borderRadius: 12, padding: 12, marginBottom: 10 },
  alertaTitulo: { fontWeight: 'bold', color: '#9A3412' },
  alertaTexto: { color: '#C2410C', marginTop: 2 },
});