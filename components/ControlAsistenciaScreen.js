import {
  addDoc, collection, deleteDoc,
  doc, onSnapshot, updateDoc
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert, Modal, SafeAreaView,
  ScrollView, StyleSheet, Text,
  TextInput, TouchableOpacity, View
} from 'react-native';
import { db } from '../firebaseConfig';
import ControlAsistencia from './ControlAsistencia';
import EstudianteItem from './EstudianteItem';

export default function ControlAsistenciaScreen() {
  const [estudiantes, setEstudiantes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalAgregar, setModalAgregar] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  const [estudianteEditar, setEstudianteEditar] = useState(null);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoCodigo, setNuevoCodigo] = useState('');

  const hoy = new Date().toLocaleDateString('es-CO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  // Cargar estudiantes desde Firebase en tiempo real
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'estudiantes'), (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setEstudiantes(data);
    });
    return () => unsub();
  }, []);

  // Toggle asistencia
  const toggleAsistencia = async (id) => {
    const estudiante = estudiantes.find(e => e.id === id);
    await updateDoc(doc(db, 'estudiantes', id), { asistio: !estudiante.asistio });
  };

  // Agregar estudiante
  const agregarEstudiante = async () => {
    if (!nuevoNombre.trim() || !nuevoCodigo.trim()) {
      Alert.alert('Error', 'Por favor complete todos los campos');
      return;
    }
    await addDoc(collection(db, 'estudiantes'), {
      nombre: nuevoNombre.trim(),
      codigo: nuevoCodigo.trim(),
      asistio: false,
    });
    setNuevoNombre('');
    setNuevoCodigo('');
    setModalAgregar(false);
  };

  // Eliminar estudiante
  const eliminarEstudiante = (id, nombre) => {
    Alert.alert(
      'Eliminar estudiante',
      `¿Está seguro de eliminar a ${nombre}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: async () => {
          await deleteDoc(doc(db, 'estudiantes', id));
        }},
      ]
    );
  };

  // Abrir modal editar
  const abrirEditar = (estudiante) => {
    setEstudianteEditar(estudiante);
    setNuevoNombre(estudiante.nombre);
    setNuevoCodigo(estudiante.codigo);
    setModalEditar(true);
  };

  // Guardar edición
  const guardarEdicion = async () => {
    if (!nuevoNombre.trim() || !nuevoCodigo.trim()) {
      Alert.alert('Error', 'Por favor complete todos los campos');
      return;
    }
    await updateDoc(doc(db, 'estudiantes', estudianteEditar.id), {
      nombre: nuevoNombre.trim(),
      codigo: nuevoCodigo.trim(),
    });
    setModalEditar(false);
    setEstudianteEditar(null);
  };

  const estudiantesFiltrados = estudiantes.filter(e =>
    e.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    e.codigo.includes(busqueda)
  );

  const asistieron = estudiantes.filter(e => e.asistio).length;
  const faltaron = estudiantes.length - asistieron;

  return (
    <SafeAreaView style={styles.container}>
      <ControlAsistencia curso="Desarrollo Móvil" grupo="Grupo A - 2026" fecha={hoy} />

      <View style={styles.contadorContainer}>
        <View style={[styles.contadorBox, { backgroundColor: '#2ecc71' }]}>
          <Text style={styles.contadorNum}>{asistieron}</Text>
          <Text style={styles.contadorLabel}>Asistieron</Text>
        </View>
        <View style={[styles.contadorBox, { backgroundColor: '#e74c3c' }]}>
          <Text style={styles.contadorNum}>{faltaron}</Text>
          <Text style={styles.contadorLabel}>Faltaron</Text>
        </View>
      </View>

      {/* Búsqueda */}
      <TextInput
        style={styles.buscador}
        placeholder="🔍 Buscar por nombre o código..."
        placeholderTextColor="#888"
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <ScrollView style={styles.lista}>
        {estudiantesFiltrados.map(estudiante => (
          <EstudianteItem
            key={estudiante.id}
            estudiante={estudiante}
            onToggle={toggleAsistencia}
            onEditar={abrirEditar}
            onEliminar={eliminarEstudiante}
          />
        ))}
      </ScrollView>

      {/* Botones inferiores */}
      <View style={styles.botonesRow}>
        <TouchableOpacity style={styles.botonAgregar} onPress={() => setModalAgregar(true)}>
          <Text style={styles.botonTexto}>➕ Agregar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botonFinalizar} onPress={() => setModalVisible(true)}>
          <Text style={styles.botonTexto}>✅ Finalizar</Text>
        </TouchableOpacity>
      </View>

      {/* Modal resumen */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitulo}>📊 Resumen Final</Text>
            <View style={styles.modalFila}>
              <Text style={styles.modalLabel}>Total estudiantes:</Text>
              <Text style={styles.modalValor}>{estudiantes.length}</Text>
            </View>
            <View style={styles.modalFila}>
              <Text style={styles.modalLabel}>✅ Asistieron:</Text>
              <Text style={[styles.modalValor, { color: '#2ecc71' }]}>{asistieron}</Text>
            </View>
            <View style={styles.modalFila}>
              <Text style={styles.modalLabel}>❌ Faltaron:</Text>
              <Text style={[styles.modalValor, { color: '#e74c3c' }]}>{faltaron}</Text>
            </View>
            <TouchableOpacity style={styles.botonCerrar} onPress={() => setModalVisible(false)}>
              <Text style={styles.botonTexto}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal agregar */}
      <Modal visible={modalAgregar} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitulo}>➕ Nuevo Estudiante</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre completo"
              placeholderTextColor="#888"
              value={nuevoNombre}
              onChangeText={setNuevoNombre}
            />
            <TextInput
              style={styles.input}
              placeholder="Código"
              placeholderTextColor="#888"
              value={nuevoCodigo}
              onChangeText={setNuevoCodigo}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.botonCerrar} onPress={agregarEstudiante}>
              <Text style={styles.botonTexto}>Guardar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.botonCerrar, { backgroundColor: '#555', marginTop: 8 }]} onPress={() => setModalAgregar(false)}>
              <Text style={styles.botonTexto}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal editar */}
      <Modal visible={modalEditar} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitulo}>✏️ Editar Estudiante</Text>
            <TextInput
              style={styles.input}
              placeholder="Nombre completo"
              placeholderTextColor="#888"
              value={nuevoNombre}
              onChangeText={setNuevoNombre}
            />
            <TextInput
              style={styles.input}
              placeholder="Código"
              placeholderTextColor="#888"
              value={nuevoCodigo}
              onChangeText={setNuevoCodigo}
              keyboardType="numeric"
            />
            <TouchableOpacity style={styles.botonCerrar} onPress={guardarEdicion}>
              <Text style={styles.botonTexto}>Actualizar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.botonCerrar, { backgroundColor: '#555', marginTop: 8 }]} onPress={() => setModalEditar(false)}>
              <Text style={styles.botonTexto}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#12121f' },
  lista: { flex: 1, marginTop: 8 },
  contadorContainer: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 16, paddingHorizontal: 20, marginTop: 14,
  },
  contadorBox: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
  contadorNum: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  contadorLabel: { fontSize: 13, color: '#fff', marginTop: 2 },
  buscador: {
    backgroundColor: '#1e1e2e', color: '#fff',
    marginHorizontal: 16, marginTop: 12,
    borderRadius: 10, padding: 10, fontSize: 14,
  },
  botonesRow: {
    flexDirection: 'row', gap: 10,
    marginHorizontal: 16, marginBottom: 16, marginTop: 8,
  },
  botonAgregar: {
    flex: 1, backgroundColor: '#2ecc71',
    padding: 14, borderRadius: 14, alignItems: 'center',
  },
  botonFinalizar: {
    flex: 1, backgroundColor: '#0D8ABC',
    padding: 14, borderRadius: 14, alignItems: 'center',
  },
  botonTexto: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center', alignItems: 'center',
  },
  modalBox: {
    backgroundColor: '#1e1e2e', borderRadius: 20,
    padding: 28, width: '80%',
  },
  modalTitulo: {
    fontSize: 20, fontWeight: 'bold', color: '#fff',
    textAlign: 'center', marginBottom: 20,
  },
  modalFila: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 8 },
  modalLabel: { color: '#aaa', fontSize: 15 },
  modalValor: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  botonCerrar: {
    backgroundColor: '#0D8ABC', marginTop: 20,
    padding: 12, borderRadius: 10, alignItems: 'center',
  },
  input: {
    backgroundColor: '#2a2a3e', color: '#fff',
    borderRadius: 10, padding: 12,
    marginBottom: 12, fontSize: 14,
  },
});