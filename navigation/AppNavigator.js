import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import RegisterPedidoScreen from '../screens/RegisterPedidoScreen'; 
import AllPedidosScreen from '../screens/AllPedidosScreen';
import SplashScreen from '../screens/SplashScreen';
import UsuariosPedidosScreen from '../screens/UsuariosPedidosScreen';
import { useAuth } from '../contexts/AuthContext';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { token, loading } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {token ? (
          <>
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ headerShown: false }} // Opcional: oculta header en Home
            />
            <Stack.Screen 
              name="RegistroPedido" 
              component={RegisterPedidoScreen} 
              options={{ title: 'Registrar Pedido' }} 
            />
            <Stack.Screen name="AllPedidos" component={AllPedidosScreen} />
            <Stack.Screen name="UsuarioPedidos" component={UsuariosPedidosScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
