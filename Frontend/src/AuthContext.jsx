import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [userRole, setUserRole] = useState(null);
  const [useremail, setUseremail] = useState(null);
  const [userId, setUserid] = useState(localStorage.getItem('userId') || null);

  const login = (userData) => {
    setAuthenticated(true);
    setUsername(userData.username);
    setUserRole(userData.role);
    setUseremail(userData.email);
    setUserid(userData.userId);
    localStorage.setItem('userId', userData.userId);
    localStorage.setItem('userRole', userData.role); 
    console.log('User logged in with id:', userData.userId);
  };

  const logout = () => {
    setAuthenticated(false);
    setUsername('');
    setUserRole(null);
    setUseremail(null);
    setUserid(null);
    localStorage.removeItem('userId'); 
    localStorage.removeItem('userRole');
    console.log('User logged out with id:', userData.userId);
  };

  return (
    <AuthContext.Provider value={{ authenticated, username, userRole, useremail, userId, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
