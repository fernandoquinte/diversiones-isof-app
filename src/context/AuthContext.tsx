import { createContext, ReactNode, useContext, useState } from 'react';
import { login } from '../services/authService';
import { setToken } from '../services/api';

interface Sesion {
  nombre: string;
  rol: string;
}

interface AuthValue {
  sesion: Sesion | null;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => void;
}

const AuthContext = createContext<AuthValue | undefined>(undefined);

// Guarda la sesión y la comparte con toda la app
export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);

  async function iniciarSesion(correo: string, contrasena: string) {
    const respuesta = await login(correo, contrasena);
    setToken(respuesta.token);
    setSesion({ nombre: respuesta.nombre, rol: respuesta.rol });
  }

  function cerrarSesion() {
    setToken(null);
    setSesion(null);
  }

  return (
    <AuthContext.Provider value={{ sesion, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}