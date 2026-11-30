import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import InicioScreen from './src/screens/InicioScreen';

// Si hay sesión muestra el inicio; si no, el login
function Contenido() {
  const { sesion } = useAuth();
  return sesion ? <InicioScreen /> : <LoginScreen />;
}

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Contenido />
    </AuthProvider>
  );
}