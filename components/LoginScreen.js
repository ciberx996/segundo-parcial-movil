import { Formik } from 'formik';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Yup from 'yup';

import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';

const schema = Yup.object().shape({
  email: Yup.string().email().required(),
  password: Yup.string().min(6).required(),
});

export default function LoginScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>

      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={schema}
        onSubmit={async (values) => {
          try {
            await signInWithEmailAndPassword(auth, values.email, values.password);
            navigation.replace('Home');
          } catch (e) {
            Alert.alert("Error", "Credenciales incorrectas");
          }
        }}
      >
        {({ handleChange, handleSubmit, values }) => (
          <>
            <TextInput placeholder="Email" onChangeText={handleChange('email')} />
            <TextInput placeholder="Contraseña" secureTextEntry onChangeText={handleChange('password')} />

            <TouchableOpacity onPress={handleSubmit}>
              <Text>Ingresar</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text>Crear cuenta</Text>
            </TouchableOpacity>
          </>
        )}
      </Formik>

    </View>
  );
}export default function LoginScreen({ navigation }) {
  return}