import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { Cargando, COLORES } from '../src/components/ui';

function Rutas() {
  const { sesion, cargando } = useAuth();
  if (cargando) return <Cargando />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORES.azul },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
                headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Protected guard={!sesion}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!!sesion}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="cliente-form" options={{ title: 'Cliente' }} />
        <Stack.Screen name="producto-form" options={{ title: 'Producto' }} />
        <Stack.Screen name="reservacion-nueva" options={{ title: 'Nueva reservación' }} />
        <Stack.Screen name="reservacion/[id]" options={{ title: 'Detalle de reservación' }} />
        <Stack.Screen name="resumen" options={{ title: 'Resumen' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Rutas />
    </AuthProvider>
  );
}