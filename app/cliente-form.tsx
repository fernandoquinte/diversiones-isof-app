import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { actualizarCliente, crearCliente, eliminarCliente, obtenerCliente } from '../src/services/clientesService';
import { mensajeDeError } from '../src/services/api';
import { useAuth } from '../src/context/AuthContext';
import { Boton, Campo, Cargando, estilos, MensajeError } from '../src/components/ui';

export default function ClienteFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { esAdmin } = useAuth();
  const editando = !!id;

  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [direccion, setDireccion] = useState('');
  const [cargando, setCargando] = useState(editando);
  const [guardando, setGuardando] = useState(false);
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editando) return;
    obtenerCliente(Number(id))
      .then((c) => {
        setNombre(c.nombre);
        setTelefono(c.telefono);
        setCorreo(c.correo ?? '');
        setDireccion(c.direccion);
      })
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, [id, editando]);

  function validar(): string {
    if (!nombre.trim()) return 'El nombre es obligatorio.';
    if (!/^\d{10}$/.test(telefono.trim())) return 'El teléfono debe tener 10 dígitos.';
    if (correo.trim() && !/^\S+@\S+\.\S+$/.test(correo.trim())) return 'El correo no es válido.';
    if (!direccion.trim()) return 'La dirección es obligatoria.';
    return '';
  }

  async function guardar() {
    const mensaje = validar();
    if (mensaje) return setError(mensaje);

    setError('');
    setGuardando(true);
    const datos = { nombre, telefono, correo: correo.trim() || null, direccion };
    try {
      if (editando) await actualizarCliente(Number(id), datos);
      else await crearCliente(datos);
      router.back();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    // Primer toque pide confirmación, el segundo elimina
    if (!confirmarBorrar) return setConfirmarBorrar(true);
    try {
      await eliminarCliente(Number(id));
      router.back();
    } catch (e) {
      setError(mensajeDeError(e));
      setConfirmarBorrar(false);
    }
  }

  if (cargando) return <Cargando />;

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Stack.Screen options={{ title: editando ? 'Editar cliente' : 'Nuevo cliente' }} />
      <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Nombre completo" />
      <Campo etiqueta="Teléfono" value={telefono} onChangeText={setTelefono} placeholder="10 dígitos" keyboardType="phone-pad" maxLength={10} />
      <Campo etiqueta="Correo (opcional)" value={correo} onChangeText={setCorreo} placeholder="correo@ejemplo.com" autoCapitalize="none" keyboardType="email-address" />
      <Campo etiqueta="Dirección" value={direccion} onChangeText={setDireccion} placeholder="Calle, número y colonia" />
      <MensajeError texto={error} />
      <Boton texto={editando ? 'Guardar cambios' : 'Registrar cliente'} onPress={guardar} cargando={guardando} />
      {editando && esAdmin && (
        <Boton texto={confirmarBorrar ? 'Toca otra vez para confirmar' : 'Eliminar cliente'} variante="peligro" onPress={borrar} />
      )}
    </ScrollView>
  );
}