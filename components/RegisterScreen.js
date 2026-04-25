import { Formik } from 'formik';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Yup from 'yup';

import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';

const schema = Yup.object().shape({
  email: Yup.string().email().required(),
  password: Yup.string().min(6).required(),
});

export default function RegisterScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>

      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={schema}
        onSubmit={async (values) => {
          try {
            await createUserWithEmailAndPassword(auth, values.email, values.password);
            Alert.alert("Listo", "Cuenta creada");
            navigation.replace('Login');
          } catch (e) {
            Alert.alert("Error", "No se pudo registrar");
          }
        }}
      >
        {({ handleChange, handleSubmit }) => (
          <>
            <TextInput placeholder="Email" onChangeText={handleChange('email')} />
            <TextInput placeholder="Contraseña" secureTextEntry onChangeText={handleChange('password')} />

            <TouchableOpacity onPress={handleSubmit}>
              <Text>Registrar</Text>
            </TouchableOpacity>
          </>
        )}
      </Formik>

    </View>
  );
}