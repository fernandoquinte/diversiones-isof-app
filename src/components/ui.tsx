import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

export const COLORES = {
  azul: '#1E3A8A',
  naranja: '#F97316',
  fondo: '#F1F5F9',
  texto: '#0F172A',
  gris: '#64748B',
  borde: '#CBD5E1',
  rojo: '#DC2626',
  verde: '#16A34A',
};

export function Boton({ texto, onPress, cargando, variante = 'principal', deshabilitado }: {
  texto: string;
  onPress: () => void;
  cargando?: boolean;
  variante?: 'principal' | 'secundario' | 'peligro';
  deshabilitado?: boolean;
}) {
  const fondo = variante === 'principal' ? COLORES.naranja : variante === 'peligro' ? COLORES.rojo : '#fff';
  const color = variante === 'secundario' ? COLORES.azul : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={cargando || deshabilitado}
      style={[estilos.boton, { backgroundColor: fondo }, variante === 'secundario' && estilos.botonSecundario, (cargando || deshabilitado) && { opacity: 0.6 }]}
    >
      {cargando ? <ActivityIndicator color={color} /> : <Text style={[estilos.textoBoton, { color }]}>{texto}</Text>}
    </Pressable>
  );
}

export function Campo({ etiqueta, ...props }: { etiqueta: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <TextInput style={estilos.input} placeholderTextColor="#94A3B8" {...props} />
    </View>
  );
}

export function Tarjeta({ children, onPress }: { children: ReactNode; onPress?: () => void }) {
  if (onPress) return <Pressable style={estilos.tarjeta} onPress={onPress}>{children}</Pressable>;
  return <View style={estilos.tarjeta}>{children}</View>;
}

export function MensajeError({ texto }: { texto: string }) {
  if (!texto) return null;
  return <Text style={estilos.error}>{texto}</Text>;
}

export function Cargando() {
  return <ActivityIndicator size="large" color={COLORES.azul} style={{ marginTop: 40 }} />;
}

export function Vacio({ texto }: { texto: string }) {
  return <Text style={estilos.vacio}>{texto}</Text>;
}

const COLOR_ESTADO: Record<string, string> = {
  Agendada: '#2563EB',
  Entregada: COLORES.naranja,
  Finalizada: COLORES.verde,
  Cancelada: COLORES.gris,
};

export function Estado({ estado }: { estado: string }) {
  return (
    <View style={[estilos.estado, { backgroundColor: COLOR_ESTADO[estado] ?? COLORES.gris }]}>
      <Text style={estilos.textoEstado}>{estado}</Text>
    </View>
  );
}

export const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES.fondo },
  contenido: { padding: 16 },
  boton: { padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  botonSecundario: { borderWidth: 1, borderColor: COLORES.azul },
  textoBoton: { fontWeight: 'bold', fontSize: 16 },
  etiqueta: { fontWeight: '600', color: '#334155', marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: COLORES.borde, borderRadius: 8, padding: 12, fontSize: 16 },
  tarjeta: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 10 },
  titulo: { fontWeight: '700', fontSize: 16, color: COLORES.texto },
  texto: { color: '#475569', marginTop: 2 },
  seccion: { fontSize: 18, fontWeight: 'bold', color: COLORES.texto, marginTop: 12, marginBottom: 8 },
  error: { color: COLORES.rojo, marginVertical: 8 },
  vacio: { color: COLORES.gris, textAlign: 'center', marginTop: 24 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  estado: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  textoEstado: { color: '#fff', fontWeight: '600', fontSize: 12 },
});