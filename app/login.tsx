import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../src/context/AuthContext';
import { mensajeDeError } from '../src/services/api';
import { Boton, Campo, COLORES, MensajeError } from '../src/components/ui';

export default function LoginScreen() {
  const { iniciarSesion } = useAuth();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function entrar() {
    if (!correo.trim() || !contrasena) return setError('Escribe tu correo y tu contraseña.');
    if (!/^\S+@\S+\.\S+$/.test(correo.trim())) return setError('El correo no es válido.');

    setError('');
    setCargando(true);
    try {
      await iniciarSesion(correo.trim(), contrasena);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setCargando(false);
    }
  }

  return (
    <View style={styles.fondo}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Diversiones ISOF</Text>
        <Text style={styles.subtitulo}>Renta de mobiliario para eventos</Text>
      </View>
      <View style={styles.tarjeta}>
        <Campo etiqueta="Correo" value={correo} onChangeText={setCorreo} placeholder="correo@isof.com"
          autoCapitalize="none" keyboardType="email-address" />
        <Campo etiqueta="Contraseña" value={contrasena} onChangeText={setContrasena} placeholder="••••••••"
          secureTextEntry onSubmitEditing={entrar} />
        <MensajeError texto={error} />
        <Boton texto="Iniciar sesión" onPress={entrar} cargando={cargando} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: COLORES.fondo },
  encabezado: { backgroundColor: COLORES.azul, paddingTop: 80, paddingBottom: 60, alignItems: 'center' },
  titulo: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  subtitulo: { color: '#BFDBFE', marginTop: 6 },
  tarjeta: { backgroundColor: '#fff', margin: 24, marginTop: -30, padding: 24, borderRadius: 12, elevation: 3, shadowOpacity: 0.1, shadowRadius: 8 },
});