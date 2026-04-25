import {
  addDoc, collection, deleteDoc,
  doc, onSnapshot, updateDoc
} from 'firebase/firestore';

import { signOut } from 'firebase/auth';
import { auth, db } from '../firebaseConfig';

import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import {
  Alert, Modal, SafeAreaView,
  ScrollView, StyleSheet, Text,
  TextInput, TouchableOpacity, View
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import * as Yup from 'yup';

import ControlAsistencia from './ControlAsistencia';
import EstudianteItem from './EstudianteItem';

// ─── ESQUEMAS DE VALIDACIÓN ─────────────────────────────

const estudianteSchema = Yup.object().shape({
  nombre: Yup.string().trim().required('Requerido').min(3).max(60),
  codigo: Yup.string().trim().required('Requerido').matches(/^\d+$/, 'Solo números'),
});

const loginSchema = Yup.object().shape({
  usuario: Yup.string().required('El usuario es obligatorio'),
  password: Yup.string().required('La contraseña es obligatoria'),
});

const registroSchema = Yup.object().shape({
  nombre: Yup.string().required('El nombre es obligatorio'),
  correo: Yup.string().email('Email inválido').required('El correo es obligatorio'),
  password: Yup.string().min(6, 'Mínimo 6 caracteres').required('Requerido'),
  confirmarPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Las contraseñas no coinciden')
    .required('Debes confirmar tu contraseña'),
});

// ─── COMPONENTE PRINCIPAL ───────────────────────────────

export default function ControlAsistenciaScreen() {
  const navigation = useNavigation();

  const [estudiantes, setEstudiantes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [modalAgregar, setModalAgregar] = useState(false);
  
  // Estados para el Modal de Cuenta Único
  const [modalCuentaVisible, setModalCuentaVisible] = useState(false);
  const [esRegistro, setEsRegistro] = useState(false); // Determina si muestra Login o Registro

  const hoy = new Date().toLocaleDateString('es-CO', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'estudiantes'), (snapshot) => {
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setEstudiantes(data);
    });
    return () => unsub();
  }, []);

  const toggleAsistencia = async (id) => {
    const estudiante = estudiantes.find(e => e.id === id);
    await updateDoc(doc(db, 'estudiantes', id), { asistio: !estudiante.asistio });
  };

  const agregarEstudiante = async (values, { resetForm }) => {
    await addDoc(collection(db, 'estudiantes'), {
      nombre: values.nombre.trim(),
      codigo: values.codigo.trim(),
      asistio: false,
    });
    resetForm();
    setModalAgregar(false);
  };

  const eliminarEstudiante = (id, nombre) => {
    Alert.alert('Eliminar', `¿Eliminar a ${nombre}?`, [
      { text: 'Cancelar' },
      { text: 'Eliminar', onPress: () => deleteDoc(doc(db, 'estudiantes', id)) }
    ]);
  };

  // ─── HANDLERS DE FORMULARIOS ───────────────────────────

  const manejarLogin = (values) => {
    Alert.alert("Acceso", "Bienvenido");
    setModalCuentaVisible(false);
  };

  const manejarRegistro = (values) => {
    Alert.alert("Registro", "Ya te registraste");
    setEsRegistro(false); // Al registrar, lo devolvemos al login
  };

  const cerrarSesionTotal = async () => {
    try {
      await signOut(auth);
      setModalCuentaVisible(false);
      navigation.replace('Login');
    } catch (e) {
      Alert.alert("Error", "No se pudo cerrar sesión");
    }
  };

  const estudiantesFiltrados = estudiantes.filter(e =>
    e.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    e.codigo.includes(busqueda)
  );

  return (
    <SafeAreaView style={styles.container}>

      {/* 👤 BOTÓN CUENTA (Arriba a la derecha) */}
      <TouchableOpacity 
        style={styles.botonCuentaHeader} 
        onPress={() => {
          setEsRegistro(false); // Resetear a Iniciar Sesión al abrir
          setModalCuentaVisible(true);
        }}
      >
        <Text style={styles.botonTextoCuenta}>👤 Cuenta</Text>
      </TouchableOpacity>

      <ControlAsistencia curso="Desarrollo Móvil" grupo="Grupo A - 2026" fecha={hoy} />

      <View style={styles.contadorContainer}>
        <View style={[styles.contadorBox, { backgroundColor: '#2ecc71' }]}>
          <Text style={styles.contadorNum}>{estudiantes.filter(e => e.asistio).length}</Text>
          <Text style={styles.contadorLabel}>Asistieron</Text>
        </View>
        <View style={[styles.contadorBox, { backgroundColor: '#e74c3c' }]}>
          <Text style={styles.contadorNum}>{estudiantes.length - estudiantes.filter(e => e.asistio).length}</Text>
          <Text style={styles.contadorLabel}>Faltaron</Text>
        </View>
      </View>

      <TextInput
        style={styles.buscador}
        placeholder="Buscar estudiante..."
        placeholderTextColor="#888"
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        {estudiantesFiltrados.map(e => (
          <EstudianteItem key={e.id} estudiante={e} onToggle={toggleAsistencia} onEliminar={eliminarEstudiante} />
        ))}
      </ScrollView>

      <TouchableOpacity style={styles.botonAgregar} onPress={() => setModalAgregar(true)}>
         <Text style={styles.botonTexto}>+ Agregar Estudiante</Text>
      </TouchableOpacity>

      {/* 🔐 MODAL ÚNICO DE CUENTA (LOGIN Y REGISTRO) */}
      <Modal visible={modalCuentaVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <Text style={styles.modalTitulo}>
              {esRegistro ? 'Crear Cuenta' : 'Iniciar Sesión'}
            </Text>

            {!esRegistro ? (
              /* FORMULARIO DE LOGIN */
              <Formik
                initialValues={{ usuario: '', password: '' }}
                validationSchema={loginSchema}
                onSubmit={manejarLogin}
              >
                {({ handleChange, handleSubmit, values, errors }) => (
                  <View>
                    <TextInput 
                      style={styles.inputModal} 
                      placeholder="Usuario" 
                      placeholderTextColor="#aaa"
                      onChangeText={handleChange('usuario')} 
                      value={values.usuario} 
                    />
                    {errors.usuario && <Text style={styles.errorText}>{errors.usuario}</Text>}

                    <TextInput 
                      style={styles.inputModal} 
                      placeholder="Contraseña" 
                      placeholderTextColor="#aaa"
                      secureTextEntry 
                      onChangeText={handleChange('password')} 
                      value={values.password} 
                    />
                    {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

                    <TouchableOpacity style={[styles.btnAccion, { backgroundColor: '#3498db' }]} onPress={handleSubmit}>
                      <Text style={styles.botonTexto}>Entrar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setEsRegistro(true)} style={styles.linkContainer}>
                      <Text style={styles.linkTexto}>¿No tienes cuenta? Regístrate</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </Formik>
            ) : (
              /* FORMULARIO DE REGISTRO */
              <Formik
                initialValues={{ nombre: '', correo: '', password: '', confirmarPassword: '' }}
                validationSchema={registroSchema}
                onSubmit={manejarRegistro}
              >
                {({ handleChange, handleSubmit, values, errors }) => (
                  <ScrollView showsVerticalScrollIndicator={false}>
                    <TextInput style={styles.inputModal} placeholder="Nombre" placeholderTextColor="#aaa" onChangeText={handleChange('nombre')} value={values.nombre} />
                    {errors.nombre && <Text style={styles.errorText}>{errors.nombre}</Text>}

                    <TextInput style={styles.inputModal} placeholder="Correo" placeholderTextColor="#aaa" keyboardType="email-address" onChangeText={handleChange('correo')} value={values.correo} />
                    {errors.correo && <Text style={styles.errorText}>{errors.correo}</Text>}

                    <TextInput style={styles.inputModal} placeholder="Contraseña" placeholderTextColor="#aaa" secureTextEntry onChangeText={handleChange('password')} value={values.password} />
                    {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

                    <TextInput style={styles.inputModal} placeholder="Confirmar Contraseña" placeholderTextColor="#aaa" secureTextEntry onChangeText={handleChange('confirmarPassword')} value={values.confirmarPassword} />
                    {errors.confirmarPassword && <Text style={styles.errorText}>{errors.confirmarPassword}</Text>}

                    <TouchableOpacity style={[styles.btnAccion, { backgroundColor: '#9b59b6' }]} onPress={handleSubmit}>
                      <Text style={styles.botonTexto}>Registrarme</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setEsRegistro(false)} style={styles.linkContainer}>
                      <Text style={styles.linkTexto}>Ya tengo cuenta, iniciar sesión</Text>
                    </TouchableOpacity>
                  </ScrollView>
                )}
              </Formik>
            )}

            <View style={styles.separador} />

            <TouchableOpacity style={styles.btnCerrarSesion} onPress={cerrarSesionTotal}>
              <Text style={styles.btnCerrarSesionTexto}>Cerrar Sesión de App</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btnCancelar} onPress={() => setModalCuentaVisible(false)}>
              <Text style={styles.botonTexto}>Volver</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

      {/* 📝 MODAL AGREGAR ESTUDIANTE (Existente) */}
      <Modal visible={modalAgregar} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitulo}>Nuevo Estudiante</Text>
            <Formik
              initialValues={{ nombre: '', codigo: '' }}
              validationSchema={estudianteSchema}
              onSubmit={agregarEstudiante}
            >
              {({ handleChange, handleSubmit, values, errors }) => (
                <>
                  <TextInput style={styles.inputModal} placeholder="Nombre completo" placeholderTextColor="#888" onChangeText={handleChange('nombre')} value={values.nombre} />
                  {errors.nombre && <Text style={styles.errorText}>{errors.nombre}</Text>}
                  <TextInput style={styles.inputModal} placeholder="Código" placeholderTextColor="#888" keyboardType="numeric" onChangeText={handleChange('codigo')} value={values.codigo} />
                  {errors.codigo && <Text style={styles.errorText}>{errors.codigo}</Text>}
                  <View style={styles.modalBotones}>
                    <TouchableOpacity style={[styles.btnModal, { backgroundColor: '#444' }]} onPress={() => setModalAgregar(false)}>
                      <Text style={styles.botonTexto}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btnModal, { backgroundColor: '#2ecc71' }]} onPress={handleSubmit}>
                      <Text style={styles.botonTexto}>Guardar</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </Formik>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#12121f' },
  botonCuentaHeader: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: '#0D8ABC',
    padding: 10,
    borderRadius: 12,
    zIndex: 10,
    elevation: 5
  },
  botonTextoCuenta: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  contadorContainer: { flexDirection: 'row', gap: 10, padding: 20 },
  contadorBox: { flex: 1, padding: 15, borderRadius: 12, alignItems: 'center' },
  contadorNum: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  contadorLabel: { color: '#fff', fontSize: 12 },
  buscador: { backgroundColor: '#1e1e2e', color: '#fff', margin: 15, padding: 15, borderRadius: 12 },
  botonAgregar: { backgroundColor: '#2ecc71', padding: 15, margin: 15, borderRadius: 12, alignItems: 'center' },
  botonTexto: { color: '#fff', fontWeight: 'bold' },
  
  // Estilos de Modales
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: '#000000aa', padding: 20 },
  modalContent: { backgroundColor: '#1e1e2e', padding: 25, borderRadius: 24, maxHeight: '85%' },
  modalTitulo: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  inputModal: { backgroundColor: '#2a2a3d', color: '#fff', padding: 15, borderRadius: 10, marginTop: 12 },
  errorText: { color: '#e74c3c', fontSize: 11, marginTop: 4, marginLeft: 5 },
  
  btnAccion: { padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  linkContainer: { marginTop: 15, alignItems: 'center' },
  linkTexto: { color: '#0D8ABC', fontSize: 14, textDecorationLine: 'underline' },
  
  separador: { height: 1, backgroundColor: '#333', marginVertical: 20 },
  btnCerrarSesion: { padding: 10, alignItems: 'center' },
  btnCerrarSesionTexto: { color: '#e74c3c', fontWeight: 'bold' },
  btnCancelar: { marginTop: 10, padding: 15, alignItems: 'center' },

  modalBotones: { flexDirection: 'row', gap: 10, marginTop: 20 },
  btnModal: { flex: 1, padding: 15, borderRadius: 10, alignItems: 'center' }
});