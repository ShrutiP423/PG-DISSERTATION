import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [admin, setAdmin] = useState('');
  const [token, setToken] = useState('')
  const [userRole, setUserRole] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true); // Add loading state

  const login = (userData, token) => {
    setAuthenticated(true);
    setUsername(userData.username);
    setUserRole(userData.role);
    setUserEmail(userData.email);
    setUserId(userData.userId);
    setToken(token)
    localStorage.setItem('userId', userData.userId);
    localStorage.setItem('userRole', userData.role);
    localStorage.setItem('jwt', token); 
    console.log('User logged in with id:', userData.userId);
  };

  const verifyToken = async () => {
    const token = localStorage.getItem('jwt');
    if (!token) {
        setLoading(false);
        return; // No token found
    }

    try {
        const response = await axios.get('/protected-route', { // Replace with your protected route
            headers: { Authorization: `Bearer ${token}` },
        });
        // If response is successful, set authenticated state
        if(response.status === 200){

          console.log('authen')
        setAuthenticated(true);}
        // setUsername(response.data.username); // Adjust based on your backend response
        // setUserRole(response.data.role); // Adjust based on your backend response
    } catch (error) {
        console.error('Token verification failed:', error);
        setAuthenticated(false); // Set authenticated to false on failure
    } finally {
        setLoading(false); // Set loading to false after verification
    }
};


  useEffect(() => {
    const storedRole = localStorage.getItem('userRole');
    const storedUserId = localStorage.getItem('userId');
    const storedToken = localStorage.getItem('jwt');

    if (storedRole) {
      setUserRole(storedRole);
    }
    if (storedUserId) {
      setUserId(storedUserId);
    }

    if (storedToken) {
      setToken(token);
    }

    verifyToken()
    setLoading(false); // Set loading to false after fetching from localStorage
  }, []);

  const logout = () => {
    setAuthenticated(false);
    setUsername('');
    setUserRole(null);
    setUserEmail(null);
    setUserId(null);
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('jwt'); // Corrected to jwt
    console.log('User logged out');
  };

  return (
    <AuthContext.Provider value={{ authenticated, username, userRole, userEmail, userId, login, logout, admin, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
