import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import { Alert } from 'react-native';
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // <--- Estado para splash



  
  // Función para verificar expiración del token
  const isTokenExpired = (token) => {
    try {
      const { exp } = jwtDecode(token);
      const now = Date.now() / 1000;

      if( exp < now){
        Alert.alert("Sesion caducada","Inicia Sesión de nuevo");
        return true
      }else {
        return false
        }
    } catch (error) {
      return true; // si falla al decodificar, consideramos expirado
    }
  };

  // Restaurar sesión al iniciar app
  useEffect(() => {
    const loadSession = async () => {
      try {
        const savedToken = await AsyncStorage.getItem('token');
        const savedRol = await AsyncStorage.getItem('rol');
        const savedNumero = await AsyncStorage.getItem('numeroCelular');
        if (savedToken && !isTokenExpired(savedToken)) {
          setToken(savedToken);
          setUser({ rol: savedRol, numeroCelular: savedNumero });
        }else {
          await logout(); // si expiró al iniciar, cerrar sesión
        }
      } catch (e) {
        console.error('Error cargando sesión', e);
      } finally {
        setLoading(false);
      }
    };
    loadSession();
  }, []);

  // Login: guarda token y rol
 const login = async (jwt, rol, numeroCelular) => {
    await AsyncStorage.setItem('token', jwt);
    await AsyncStorage.setItem('rol', rol);
    await AsyncStorage.setItem('numeroCelular', numeroCelular);
    setToken(jwt);
    setUser({ rol, numeroCelular });
  };

  // Logout: borra
const logout = async () => {
  try {
    await AsyncStorage.multiRemove(['token', 'rol', 'numeroCelular']);
    setToken(null);
    setUser(null);
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
};


  return (
    <AuthContext.Provider value={{ token, user, login, logout, loading ,isTokenExpired }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
