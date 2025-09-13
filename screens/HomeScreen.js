import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import DropDownPicker from 'react-native-dropdown-picker';
import { useFocusEffect } from '@react-navigation/native';

const HomeScreen = () => {
  const navigation = useNavigation();
  const { logout, user,token } = useAuth();


  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(null);
  const [items, setItems] = useState([]);

  useFocusEffect(
  React.useCallback(() => {
    setValue(null);      // O '' si estás usando string vacío por defecto
    setOpen(false);    
  }, [])
);

  useEffect(() => {
  if (user?.rol === 'ADMIN') {
    fetch('http://192.168.1.68:8080/usuarios/con-pedidos', {
      headers: {
        Authorization: token,
      },
    })
      .then(response => {
        if (!response.ok) throw new Error('Error en la respuesta');
        return response.json();
      })
      .then(data => {
        
       
           const opciones = data.map(usuario => ({
            label: `${usuario.nombre} - ${usuario.numeroCelular}`,
            value: usuario.numeroCelular,
          }));
          setItems(opciones);


      })
      .catch(error => {
        console.error('Error al obtener usuarios con pedidos:', error);
      });
  }
}, [user, token]);


 useEffect(() => {
    if (value) {
      navigation.navigate('UsuarioPedidos', { numeroCelular: value });
    }

  }, [value]);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Bienvenido</Text>
 {user?.rol === 'USER' && (
  <>
<TouchableOpacity style={styles.boton} onPress={() => navigation.navigate('RegistroPedido')}>
        <Text style={styles.textoBoton}>Registrar Pedido</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.boton} onPress={() => navigation.navigate('UsuarioPedidos')}>
          <Text style={styles.textoBoton}>Ver Mis Pedidos</Text>
        </TouchableOpacity>

   </>
      )}
      
      {user?.rol === 'ADMIN' && (
        <>

   <DropDownPicker
        placeholder="Seleccione un usuario"
        open={open}
        value={value}
        items={items}
        setOpen={setOpen}
        setValue={setValue}
        setItems={setItems}
        containerStyle={{ width: '100%' }}
      />
      
        <TouchableOpacity style={styles.boton} onPress={() => navigation.navigate('AllPedidos')}>
          <Text style={styles.textoBoton}>Ver Todos los Pedidos</Text>
        </TouchableOpacity>
        </>
      )}
   

      <TouchableOpacity style={[styles.boton, styles.botonCerrar]}  onPress={logout}>
        <Text style={styles.textoBoton}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    padding: 20,
  },
  titulo: {
    fontSize: 24,
    marginBottom: 30,
    fontWeight: 'bold',
  },
  boton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
  },
  botonCerrar: {
    backgroundColor: '#f44336',
  },
  textoBoton: {
    color: 'white',
    fontSize: 18,
  },
   picker: {
    height: 50,
    backgroundColor: '#f31a1aff',
  },
});
