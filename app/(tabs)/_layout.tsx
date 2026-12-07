import { useEffect, useState } from 'react';
import { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORES, Icono } from '../../src/components/ui';
import { listarReservaciones } from '../../src/services/reservacionesService';

const icono = (nombre: Icono) => ({ color, size }: { color: ColorValue; size: number }) =>
  <MaterialCommunityIcons name={nombre} color={color as string} size={size} />;

// Barra de pestañas con iconos; Reservas muestra cuántas están agendadas
export default function TabsLayout() {
  const [pendientes, setPendientes] = useState(0);

  useEffect(() => {
    const contar = () => listarReservaciones('Agendada').then((r) => setPendientes(r.length)).catch(() => {});
    contar();
    const t = setInterval(contar, 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORES.naranja,
        tabBarInactiveTintColor: COLORES.gris,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: icono('home-outline') }} />
      <Tabs.Screen name="inventario" options={{ title: 'Inventario', tabBarIcon: icono('sofa-outline') }} />
      <Tabs.Screen name="reservaciones" options={{ title: 'Reservas', tabBarIcon: icono('calendar-month-outline'),
        tabBarBadge: pendientes > 0 ? pendientes : undefined, tabBarBadgeStyle: { backgroundColor: COLORES.rojo } }} />
      <Tabs.Screen name="clientes" options={{ title: 'Clientes', tabBarIcon: icono('account-group-outline') }} />
    </Tabs>
  );
}