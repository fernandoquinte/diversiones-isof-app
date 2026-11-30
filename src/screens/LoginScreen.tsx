import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { mensajeDeError } from '../services/api';

export default function LoginScreen() {
  const { iniciarSesion } = useAuth();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function entrar() {
  
    if (!correo.trim() || !contrasena) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(correo.trim())) {
      setError('El correo no es válido.');
      return;
    }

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
        <Text style={styles.etiqueta}>Correo</Text>
        <TextInput
          style={styles.input}
          value={correo}
          onChangeText={setCorreo}
          placeholder="correo@isof.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.etiqueta}>Contraseña</Text>
        <TextInput
          style={styles.input}
          value={contrasena}
          onChangeText={setContrasena}
          placeholder="••••••••"
          secureTextEntry
          onSubmitEditing={entrar}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={[styles.boton, cargando && styles.botonDeshabilitado]} onPress={entrar} disabled={cargando}>
          {cargando ? <ActivityIndicator color="#fff" /> : <Text style={styles.textoBoton}>Iniciar sesión</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: '#F1F5F9' },
  encabezado: { backgroundColor: '#1E3A8A', paddingTop: 80, paddingBottom: 60, alignItems: 'center' },
  titulo: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  subtitulo: { color: '#BFDBFE', marginTop: 6 },
  tarjeta: { backgroundColor: '#fff', margin: 24, marginTop: -30, padding: 24, borderRadius: 12, elevation: 3, shadowOpacity: 0.1, shadowRadius: 8 },
  etiqueta: { fontWeight: '600', color: '#334155', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  error: { color: '#DC2626', marginBottom: 12 },
  boton: { backgroundColor: '#F97316', padding: 14, borderRadius: 8, alignItems: 'center' },
  botonDeshabilitado: { opacity: 0.6 },
  textoBoton: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});