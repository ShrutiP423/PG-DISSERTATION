import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import {jwtDecode} from 'jwt-decode'; // Add this if you're checking token expiry

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [admin, setAdmin] = useState('');
  const [token, setToken] = useState('');
  const [userRole, setUserRole] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = (userData, token, admin) => {
    setAuthenticated(true);
    setUsername(userData.username);
    setUserRole(userData.role);
    setUserEmail(userData.email);
    setUserId(userData.userId);
    setToken(token);
    setAdmin(admin)
    localStorage.setItem('userId', userData.userId);
    localStorage.setItem('userRole', userData.role);
    localStorage.setItem('admin', admin);
    localStorage.setItem('jwt', token);
    console.log('User logged in with id:', userData.userId);
  };

  const verifyToken = async () => {
    const token = localStorage.getItem('jwt');
    if (!token) {
      setLoading(false);
      return;
    }

    const decodedToken = jwtDecode(token);
    if (decodedToken.exp * 1000 < Date.now()) {
      console.log('Token expired');
      logout();
      return;
    }

    try {
      const response = await axios.get('/protected-route', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 200) {
        setAuthenticated(true);
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole');
    const storedUserId = localStorage.getItem('userId');
    const storedToken = localStorage.getItem('jwt');
    const storedAdmin = localStorage.getItem('admin')

    if (storedRole) {
      setUserRole(storedRole);
    }
    if (storedUserId) {
      setUserId(storedUserId);
    }
    if(storedAdmin){
      setAdmin(storedAdmin)
    }
    if (storedToken) {
      setToken(storedToken);
    }

    verifyToken();
  }, []);

  const logout = () => {
    setAuthenticated(false);
    setUsername('');
    setUserRole(null);
    setUserEmail(null);
    setUserId(null);
    setAdmin(null)
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('admin')
    localStorage.removeItem('jwt');
    console.log('User logged out');
  };

  return (
    <AuthContext.Provider value={{ authenticated, username, userRole, userEmail, userId, login, logout, admin, loading }}>
      {!loading ? children : <div>Loading...</div>}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
