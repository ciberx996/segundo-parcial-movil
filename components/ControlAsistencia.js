import { StyleSheet, Text, View } from 'react-native';

export default function ControlAsistencia({ curso, grupo, fecha }) {
  return (
    <View style={styles.header}>
      <Text style={styles.titulo}>📚 Control de Asistencia</Text>
      <View style={styles.infoRow}>
        <Text style={styles.label}>Curso:</Text>
        <Text style={styles.valor}>{curso}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.label}>Grupo:</Text>
        <Text style={styles.valor}>{grupo}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.label}>Fecha:</Text>
        <Text style={styles.valor}>{fecha}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#0D8ABC',
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 10,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  label: {
    color: '#d0f0ff',
    fontWeight: 'bold',
    fontSize: 14,
    width: 60,
  },
  valor: {
    color: '#fff',
    fontSize: 14,
  },
});