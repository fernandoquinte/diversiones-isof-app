import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { login } from '../services/authService';
import { setAlExpirarSesion, setToken } from '../services/api';
import { borrarSesion, guardarSesion, leerSesion } from '../services/storage';

interface Sesion {
  token: string;
  nombre: string;
  rol: string;
}

interface AuthValue {
  sesion: Sesion | null;
  cargando: boolean;
  esAdmin: boolean;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [cargando, setCargando] = useState(true);

  async function cerrarSesion() {
    setToken(null);
    setSesion(null);
    await borrarSesion();
  }

  useEffect(() => {
    setAlExpirarSesion(() => { cerrarSesion(); });
    leerSesion()
      .then((guardada) => {
        if (!guardada) return;
        const s: Sesion = JSON.parse(guardada);
        setToken(s.token);
        setSesion(s);
      })
      .finally(() => setCargando(false));
    return () => setAlExpirarSesion(null);
  }, []);

  async function iniciarSesion(correo: string, contrasena: string) {
    const r = await login(correo, contrasena);
    const nueva: Sesion = { token: r.token, nombre: r.nombre, rol: r.rol };
    setToken(nueva.token);
    await guardarSesion(JSON.stringify(nueva));
    setSesion(nueva);
  }

  return (
    <AuthContext.Provider
      value={{ sesion, cargando, esAdmin: sesion?.rol === 'Administrador', iniciarSesion, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}