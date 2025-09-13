// screens/RegisterScreen.js
import React, { useState } from 'react';
import { View, TextInput, Button, Alert } from 'react-native';
import axios from 'axios';

export default function RegisterScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [numeroCelular, setNumeroCelular] = useState('');
  const [contraseña, setContraseña] = useState('');

  const handleRegister = async () => {
    try {
      await axios.post('http://192.168.1.68:8080/auth/register', {
        nombre,
        numeroCelular,
        contraseña,
      });
      Alert.alert('Registro exitoso', 'Ahora puedes iniciar sesión');
      navigation.navigate('Login');
    } catch (error) {
      Alert.alert('Error al registrar', error.response?.data || 'Intenta de nuevo');
    }
  };

  return (
    <View>
      <TextInput placeholder="Nombre" onChangeText={setNombre} />
      <TextInput placeholder="Número celular" onChangeText={setNumeroCelular} />
      <TextInput placeholder="Contraseña" secureTextEntry onChangeText={setContraseña} />
      <Button title="Registrarse" onPress={handleRegister} />
    </View>
  );
}
