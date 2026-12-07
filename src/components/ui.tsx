import { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type Icono = keyof typeof MaterialCommunityIcons.glyphMap;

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
    tarjeta: { backgroundColor: '#fff', padding: 14, borderRadius: 14, marginBottom: 10, shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  titulo: { fontWeight: '700', fontSize: 16, color: COLORES.texto },
  texto: { color: '#475569', marginTop: 2 },
  seccion: { fontSize: 18, fontWeight: 'bold', color: COLORES.texto, marginTop: 12, marginBottom: 8 },
  error: { color: COLORES.rojo, marginVertical: 8 },
  vacio: { color: COLORES.gris, textAlign: 'center', marginTop: 24 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  estado: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  textoEstado: { color: '#fff', fontWeight: '600', fontSize: 12 },
});
// Encabezado azul con buscador, igual en todas las pestañas
export function Encabezado({ titulo, subtitulo, buscar, onBuscar, placeholder, onEnviar }: {
  titulo?: string;
  subtitulo?: string;
  buscar?: string;
  onBuscar?: (t: string) => void;
  placeholder?: string;
  onEnviar?: () => void;
}) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[enc.fondo, { paddingTop: top + 10 }]}>
      {subtitulo ? <Text style={enc.subtitulo}>{subtitulo}</Text> : null}
      {titulo ? <Text style={enc.titulo}>{titulo}</Text> : null}
      {onBuscar && (
        <View style={enc.buscador}>
          <MaterialCommunityIcons name="magnify" size={20} color={COLORES.gris} />
          <TextInput style={enc.input} value={buscar} onChangeText={onBuscar} placeholder={placeholder}
            placeholderTextColor="#94A3B8" returnKeyType="search" onSubmitEditing={onEnviar} />
        </View>
      )}
    </View>
  );
}

// Acceso rápido: bloque de color con icono + texto
export function Acceso({ icono, texto, color, onPress }: { icono: Icono; texto: string; color: string; onPress: () => void }) {
  return (
    <Pressable style={enc.acceso} onPress={onPress}>
      <View style={[enc.accesoIcono, { backgroundColor: color }]}>
        <MaterialCommunityIcons name={icono} size={22} color="#fff" />
      </View>
      <Text style={enc.accesoTexto}>{texto}</Text>
    </Pressable>
  );
}

// Filtro tipo píldora
export function Chip({ texto, activo, onPress }: { texto: string; activo: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[enc.chip, activo && enc.chipActivo]}>
      <Text style={[enc.chipTexto, activo && { color: '#fff' }]}>{texto}</Text>
    </Pressable>
  );
}

const enc = StyleSheet.create({
  fondo: { backgroundColor: COLORES.azul, paddingHorizontal: 16, paddingBottom: 14 },
  subtitulo: { color: '#BFDBFE', fontSize: 13 },
  titulo: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  buscador: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, marginTop: 10 },
  input: { flex: 1, paddingVertical: 11, fontSize: 15, color: COLORES.texto },
  acceso: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', marginRight: 10, elevation: 2, shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  accesoIcono: { padding: 12 },
  accesoTexto: { paddingHorizontal: 12, fontWeight: '600', color: COLORES.texto },
  chip: { borderWidth: 1, borderColor: COLORES.azul, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8, backgroundColor: '#fff' },
  chipActivo: { backgroundColor: COLORES.azul },
  chipTexto: { color: COLORES.azul, fontWeight: '600' },
});