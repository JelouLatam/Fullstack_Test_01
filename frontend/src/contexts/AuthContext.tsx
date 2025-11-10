import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Función para cargar usuario desde localStorage
  const loadUserFromStorage = () => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (error) {
        console.error('Error parsing saved user:', error);
        return null;
      }
    }
    return null;
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      const savedUser = loadUserFromStorage();

      console.log('🔐 Init Auth - Token:', token ? 'Present' : 'Missing');
      console.log('🔐 Init Auth - User:', savedUser);

      if (token && savedUser) {
        try {
          console.log('🔄 Verificando token con backend...');
          const { user: currentUser } = await authService.getProfile();
          console.log('✅ Token válido, usuario:', currentUser);
          setUser(currentUser);
        } catch (error) {
          console.error('❌ Token inválido:', error);
          // Limpiar datos inválidos
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      } else {
        // No hay token o usuario guardado
        setUser(null);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    console.log('🔐 AuthContext - Iniciando login...');
    const { user, token } = await authService.login(email, password);
    console.log('✅ AuthContext - Login exitoso:', { 
      user: { id: user.id, email: user.email, name: user.name },
      token: token ? `Present (${token.length} chars)` : 'Missing' 
    });
    
    // Guardar en localStorage
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    // Actualizar estado
    setUser(user);
    
    console.log('💾 Datos guardados en localStorage');
    console.log('🔄 Estado user actualizado:', user);
  };

  const register = async (email: string, password: string, name: string) => {
    console.log('🔐 AuthContext - Iniciando registro...');
    const { user, token } = await authService.register(email, password, name);
    console.log('✅ AuthContext - Registro exitoso:', { 
      user: { id: user.id, email: user.email, name: user.name },
      token: token ? `Present (${token.length} chars)` : 'Missing' 
    });
    
//    localStorage.setItem('token', token);
//    localStorage.setItem('user', JSON.stringify(user));
//    setUser(user);
};

  const logout = () => {
    console.log('🔐 AuthContext - Cerrando sesión');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};