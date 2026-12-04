import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const CLAVE = 'isof_sesion';

export async function guardarSesion(valor: string) {
  if (Platform.OS === 'web') localStorage.setItem(CLAVE, valor);
  else await SecureStore.setItemAsync(CLAVE, valor);
}

export async function leerSesion(): Promise<string | null> {
  if (Platform.OS === 'web') return localStorage.getItem(CLAVE);
  return SecureStore.getItemAsync(CLAVE);
}

export async function borrarSesion() {
  if (Platform.OS === 'web') localStorage.removeItem(CLAVE);
  else await SecureStore.deleteItemAsync(CLAVE);
}