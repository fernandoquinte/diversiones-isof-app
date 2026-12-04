import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { actualizarProducto, crearProducto, eliminarProducto, obtenerProducto } from '../src/services/productosService';
import { mensajeDeError } from '../src/services/api';
import { Boton, Campo, Cargando, estilos, MensajeError } from '../src/components/ui';

export default function ProductoFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = !!id;

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [cargando, setCargando] = useState(editando);
  const [guardando, setGuardando] = useState(false);
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editando) return;
    obtenerProducto(Number(id))
      .then((p) => {
        setNombre(p.nombre);
        setDescripcion(p.descripcion ?? '');
        setPrecio(String(p.precioRenta));
        setStock(String(p.stockTotal));
      })
      .catch((e) => setError(mensajeDeError(e)))
      .finally(() => setCargando(false));
  }, [id, editando]);

  async function guardar() {
    const precioNum = Number(precio);
    const stockNum = Number(stock);
    if (!nombre.trim()) return setError('El nombre es obligatorio.');
    if (!precio || isNaN(precioNum) || precioNum <= 0) return setError('El precio de renta debe ser mayor a 0.');
    if (stock === '' || !Number.isInteger(stockNum) || stockNum < 0) return setError('El stock debe ser un número entero de 0 o más.');

    setError('');
    setGuardando(true);
    const datos = { nombre, descripcion: descripcion.trim() || null, precioRenta: precioNum, stockTotal: stockNum };
    try {
      if (editando) await actualizarProducto(Number(id), datos);
      else await crearProducto(datos);
      router.back();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!confirmarBorrar) return setConfirmarBorrar(true);
    try {
      await eliminarProducto(Number(id));
      router.back();
    } catch (e) {
      setError(mensajeDeError(e));
      setConfirmarBorrar(false);
    }
  }

  if (cargando) return <Cargando />;

  return (
    <ScrollView style={estilos.pantalla} contentContainerStyle={estilos.contenido}>
      <Stack.Screen options={{ title: editando ? 'Editar producto' : 'Nuevo producto' }} />
      <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Ej. Silla plegable blanca" />
      <Campo etiqueta="Descripción (opcional)" value={descripcion} onChangeText={setDescripcion} placeholder="Detalles del mobiliario" />
      <Campo etiqueta="Precio de renta por pieza" value={precio} onChangeText={setPrecio} placeholder="0.00" keyboardType="decimal-pad" />
      <Campo etiqueta="Cantidad total en inventario" value={stock} onChangeText={setStock} placeholder="0" keyboardType="number-pad" />
      <MensajeError texto={error} />
      <Boton texto={editando ? 'Guardar cambios' : 'Registrar producto'} onPress={guardar} cargando={guardando} />
      {editando && (
        <Boton texto={confirmarBorrar ? 'Toca otra vez para confirmar' : 'Eliminar producto'} variante="peligro" onPress={borrar} />
      )}
    </ScrollView>
  );
}