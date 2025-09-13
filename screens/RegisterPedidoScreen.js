import React, { useState } from 'react';
import { View, Button, Text, Alert, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPedidoScreen({ navigation }) {
  const [archivos, setArchivos] = useState([]);
  const { token,logout,isTokenExpired } = useAuth();

  const pickDocuments = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      copyToCacheDirectory: true,
    });

    if (!result.canceled) {
      const seleccionados = result.assets.slice(0, 6 - archivos.length);
      setArchivos(prev => [...prev, ...seleccionados]);
    }
  };

  const removeFile = (index) => {
    const nuevos = [...archivos];
    nuevos.splice(index, 1);
    setArchivos(nuevos);
  };

  const uploadFiles = async () => {

      if (isTokenExpired(token)) {
    await logout();
   return; 
    }

    if (archivos.length === 0) {
      Alert.alert('Debes seleccionar al menos un archivo');
      return;
    }

    const formData = new FormData();

    archivos.forEach((file, index) => {
      formData.append('archivos', {
        uri: file.uri,
        name: file.name || `archivo_${index}`,
        type: file.mimeType || 'application/octet-stream',
      });
    });

    try {
    
      const response = await fetch('http://192.168.1.68:8080/pedidos', {
        method: 'POST',
        headers: {
       'Authorization': token, 
         
        },
        body: formData,
      });

      const respuestaTexto = await response.text(); // o .json() si esperas JSON

      if (!response.ok) {
        console.log('Respuesta error:', respuestaTexto);
        throw new Error(respuestaTexto || 'Error del servidor');
      }

      Alert.alert('Éxito', 'Pedido subido correctamente');
      setArchivos([]);
      navigation.navigate('Home');
    } catch (error) {
      console.error('Error al subir archivos:', error);
      Alert.alert('Error', error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Button title="Seleccionar hasta 6 archivos" onPress={pickDocuments} />
      {archivos.map((file, i) => (
        <View key={i} style={styles.fileRow}>
          <Text style={styles.fileName}>{file.name}</Text>
          <TouchableOpacity onPress={() => removeFile(i)}>
            <Text style={styles.removeButton}>❌</Text>
          </TouchableOpacity>
        </View>
      ))}
      <Button title="Subir pedido" onPress={uploadFiles} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 4,
    padding: 4,
    backgroundColor: '#f2f2f2',
    borderRadius: 5,
  },
  fileName: {
    flex: 1,
  },
  removeButton: {
    fontSize: 20,
    paddingHorizontal: 10,
    color: 'red',
  },
});
