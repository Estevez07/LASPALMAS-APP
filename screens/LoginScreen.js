import React, { useState } from 'react';
import { View, TextInput, Button, Alert } from 'react-native';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext'; 
export default function LoginScreen({ navigation }) {
  const [numeroCelular, setNumeroCelular] = useState('');
  const [contraseña, setContraseña] = useState('');
  const { login } = useAuth();

  const handleLogin = async () => {
  try {
    const response = await axios.post('http://192.168.1.68:8080/auth/login', {
      numeroCelular,
      contraseña,
    });

    const { token, rol } = response.data;
    await login(token, rol,numeroCelular);
  } catch (error) {
    Alert.alert('Error de login', 'Credenciales incorrectas');
  }
};

  return (
    <View>
      <TextInput placeholder="Celular" onChangeText={setNumeroCelular} />
      <TextInput placeholder="Contraseña" secureTextEntry onChangeText={setContraseña} />
      <Button title="Iniciar sesión" onPress={handleLogin} />
      <Button title="Registrarse" onPress={() => navigation.navigate('Register')} />
    </View>
  );
}
