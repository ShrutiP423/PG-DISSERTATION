import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [userRole, setUserRole] = useState(null);
  const [useremail, setUseremail] = useState(null);
  const [userid, setUserid] = useState(localStorage.getItem('userid') || null);

  const login = (userData) => {
    setAuthenticated(true);
    setUsername(userData.username);
    setUserRole(userData.role);
    setUseremail(userData.email);
    setUserid(userData.userId);
    localStorage.setItem('userid', userData.userId); // Save userId to localStorage
    console.log('User logged in with id:', userData.userId);
  };

  const logout = () => {
    setAuthenticated(false);
    setUsername('');
    setUserRole(null);
    setUseremail(null);
    setUserid(null);
    localStorage.removeItem('userid'); // Remove userId from localStorage
  };

  return (
    <AuthContext.Provider value={{ authenticated, username, userRole, useremail, userid, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
