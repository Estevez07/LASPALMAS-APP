import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { FileSystem } from 'react-native-file-access';
import { useAuth } from '../contexts/AuthContext';
import { useRoute } from '@react-navigation/native';

export default function UsuariosPedidosScreen() {
    const route = useRoute();
  const { numeroCelular: numeroDesdeRuta } = route.params || {};
  const { token, user,logout,isTokenExpired } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const fetchPedidos = async () => {
     if (isTokenExpired(token)) {
    await logout();
   return; 
    }
    let numeroFinal=null;
    if(user?.rol === 'ADMIN' ){
        if(!numeroDesdeRuta){
             Alert.alert('Error', 'No se pudo obtener tu número de celular.');
      return;
        }
numeroFinal= numeroDesdeRuta;
    }else{
    if (!user?.numeroCelular) {
      Alert.alert('Error', 'No se pudo obtener tu número de celular.');
      return;
    }
numeroFinal=user?.numeroCelular;
}
    try {
      const res = await fetch(`http://192.168.1.68:8080/pedidos/${numeroFinal}`, {
        headers: {
          Authorization: token,
        },
      });

      if (!res.ok) throw new Error('No se pudieron obtener los pedidos');

      const data = await res.json();
      setPedidos(data);
    } catch (err) {
      console.error('Error al obtener pedidos:', err);
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const checkIfExists = async (path) => {
    try {
      await FileSystem.stat(path);
      return true;
    } catch {
      return false;
    }
  };

  const descargarArchivo = async (archivo, numeroCelular, idPedido) => {
    if (!archivo?.base64 || !archivo?.nombre || !archivo?.tipo) {
      Alert.alert('Archivo inválido', 'No se puede descargar este archivo.');
      return;
    }

    try {
      setDownloading(true);

      const downloadPath = '/storage/emulated/0/Download/Pedidos';
      const folderPath = `${downloadPath}/${numeroCelular}/${idPedido}`;

      const folderExists = await checkIfExists(folderPath);
      if (!folderExists) {
        await FileSystem.mkdir(folderPath);
      }

      const filePath = `${folderPath}/${archivo.nombre}`;
      await FileSystem.writeFile(filePath, archivo.base64, 'base64');

      Alert.alert('Éxito', `Archivo guardado en:\n${filePath}`);
    } catch (error) {
      console.error('Error al guardar el archivo:', error);
      Alert.alert('Error', 'No se pudo guardar el archivo ' + error);
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  if (loading) return <ActivityIndicator style={{ marginTop: 20 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
  {user?.rol === 'ADMIN'
    ? `Pedidos de ${pedidos[0]?.usuario?.nombre ?? 'Cliente'}`
    : 'Mis Pedidos'}
</Text>
      <FlatList
        data={pedidos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.pedidoItem}>
            <Text style={styles.info}>🆔 {item.id}</Text>
            <Text style={styles.info}>📞 {item.usuario.numeroCelular}</Text>
            <Text style={styles.info}>👤 {item.usuario.nombre}</Text>

            {item.archivos.map((archivo, idx) => {
              const isImage = archivo.tipo?.startsWith('image/');
              return (
                <View key={idx} style={styles.archivoContainer}>
                  <Text>📎 {archivo.nombre} ({archivo.tipo})</Text>
                  {isImage && archivo.base64 && (
                    <Image
                      source={{ uri: `data:${archivo.tipo};base64,${archivo.base64}` }}
                      style={styles.image}
                    />
                  )}
                  <TouchableOpacity
                    style={styles.downloadButton}
                    onPress={() =>
                      descargarArchivo(archivo, item.usuario.numeroCelular, item.id)
                    }
                  >
                    <Text style={styles.downloadText}>📥 Descargar archivo</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      />
      {downloading && <ActivityIndicator style={{ marginVertical: 10 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  pedidoItem: {
    borderBottomWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 10,
  },
  info: {
    fontWeight: 'bold',
    color: '#444',
    marginBottom: 4,
  },
  archivoContainer: {
    marginTop: 6,
    marginBottom: 10,
  },
  image: {
    width: 200,
    height: 150,
    resizeMode: 'contain',
    marginTop: 4,
    borderRadius: 8,
  },
  downloadButton: {
    backgroundColor: '#2e86de',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  downloadText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
