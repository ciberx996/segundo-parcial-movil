import { Image, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

export default function EstudianteItem({ estudiante, onToggle, onEditar, onEliminar }) {
  return (
    <View style={styles.card}>
      <Image
        source={{ uri: `https://ui-avatars.com/api/?name=${estudiante.nombre}&background=0D8ABC&color=fff&size=60` }}
        style={styles.avatar}
      />
      <View style={styles.info}>
        <Text style={styles.nombre}>{estudiante.nombre}</Text>
        <Text style={styles.codigo}>Código: {estudiante.codigo}</Text>
        <Text style={[styles.estado, { color: estudiante.asistio ? '#2ecc71' : '#e74c3c' }]}>
          {estudiante.asistio ? '✅ Presente' : '❌ Ausente'}
        </Text>
        <View style={styles.botones}>
          <TouchableOpacity style={styles.btnEditar} onPress={() => onEditar(estudiante)}>
            <Text style={styles.btnTexto}>✏️ Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnEliminar} onPress={() => onEliminar(estudiante.id, estudiante.nombre)}>
            <Text style={styles.btnTexto}>🗑️ Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
      <Switch
        value={estudiante.asistio}
        onValueChange={() => onToggle(estudiante.id)}
        trackColor={{ false: '#e74c3c', true: '#2ecc71' }}
        thumbColor={'#fff'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1e1e2e', borderRadius: 12,
    padding: 12, marginVertical: 6, marginHorizontal: 16, elevation: 4,
  },
  avatar: { width: 55, height: 55, borderRadius: 28, marginRight: 12 },
  info: { flex: 1 },
  nombre: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  codigo: { fontSize: 13, color: '#aaa', marginTop: 2 },
  estado: { fontSize: 13, marginTop: 3, fontWeight: '600' },
  botones: { flexDirection: 'row', gap: 8, marginTop: 8 },
  btnEditar: {
    backgroundColor: '#f39c12', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 6,
  },
  btnEliminar: {
    backgroundColor: '#e74c3c', paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 6,
  },
  btnTexto: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
});