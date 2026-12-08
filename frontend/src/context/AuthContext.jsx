import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function savedSession() {
  try { return JSON.parse(sessionStorage.getItem('medislot-auth')) || {}; }
  catch { return {}; }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(savedSession);
  function login(data) {
    const session = { user: data.user, token: data.token, role: data.user.role };
    sessionStorage.setItem('medislot-auth', JSON.stringify(session));
    setAuth(session);
  }
  function logout() {
    sessionStorage.removeItem('medislot-auth');
    setAuth({});
  }
  return <AuthContext.Provider value={{ user: auth.user, token: auth.token, role: auth.role, login, logout }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
