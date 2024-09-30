import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [userRole, setUserRole] = useState(null);
  const [userEmail, setUserEmail] = useState(null); // Corrected to camelCase
  const [userId, setUserId] = useState(null); // Corrected to camelCase

  // Function to handle login
  const login = (userData) => {
    setAuthenticated(true);
    setUsername(userData.username);
    setUserRole(userData.role);
    setUserEmail(userData.email); // Corrected to camelCase
    setUserId(userData.userId); // Corrected to camelCase
    localStorage.setItem('userId', userData.userId);
    localStorage.setItem('userRole', userData.role); 
    console.log('User logged in with id:', userData.userId);
  };

  // Effect to initialize user role and ID from local storage
  useEffect(() => {
    const storedRole = localStorage.getItem('userRole');
    const storedUserId = localStorage.getItem('userId');
    
    if (storedRole) {
      setUserRole(storedRole);
    }
    if (storedUserId) {
      setUserId(storedUserId); // Corrected to camelCase
    }
  }, []); // Runs only on mount

  // Function to handle logout
  const logout = () => {
    setAuthenticated(false);
    setUsername('');
    setUserRole(null);
    setUserEmail(null); // Corrected to camelCase
    setUserId(null); // Corrected to camelCase
    localStorage.removeItem('userId'); 
    localStorage.removeItem('userRole');
    console.log('User logged out');
  };

  return (
    <AuthContext.Provider value={{ authenticated, username, userRole, userEmail, userId, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
