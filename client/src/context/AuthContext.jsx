import { createContext, useContext, useState, useEffect } from 'react';
import { applyTheme, applyDarkMode } from '../utils/helpers';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const applyUserAppearance = (userData) => {
  applyTheme(userData.theme || 'indigo', userData.customColor || '');
  applyDarkMode(userData.darkMode || false);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);
      applyUserAppearance(parsed);
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    applyUserAppearance(userData);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    applyTheme('indigo');
    applyDarkMode(false);
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
