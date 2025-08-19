import { useState, useEffect } from 'react';
import api from '../../Utils/axios';

export function useAuth() {
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const storedUser = localStorage.getItem('user');

    // Restore authorization header
    if (token) {
      api.defaults.headers['Authorization'] = `Bearer ${token}`;
    }

    // Restore user data
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (e) {
        setUser(null);
      }
    } else {
      setUser(null);
    }

    // Auth state is now fully restored
    setLoading(false);
  }, []);

  interface LoginData {
    token: string;
    user: { name: string };
    role: string;
  }

  const login = (data: LoginData) => {
    const { token, user: userInfo, role } = data;

    // Save to persistent storage
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user', JSON.stringify({ name: userInfo.name, role }));

    // Set in Axios for future requests
    api.defaults.headers['Authorization'] = `Bearer ${token}`;

    // Update React state
    setUser({ name: userInfo.name, role });
  };

  const logout = () => {
    // Clear auth state
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    delete api.defaults.headers['Authorization'];
    setUser(null);
  };

  return { user, loading, login, logout };
}