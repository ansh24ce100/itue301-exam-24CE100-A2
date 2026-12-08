import { createContext, useContext, useState } from 'react';

export const AuthContext = createContext(null);

function getInitialAuth() {
  try {
    const saved = localStorage.getItem('swiftparcel_auth');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Ignore invalid JSON in localStorage
  }
  return { customer: null, token: null, role: null };
}

export function AuthProvider({ children }) {
  const initial = getInitialAuth();
  const [customer, setCustomer] = useState(initial.customer);
  const [token, setToken] = useState(initial.token);
  const [role, setRole] = useState(initial.role);

  const login = ({ customer: nextCustomer, token: nextToken, role: nextRole }) => {
    const resolvedRole = nextRole || nextCustomer?.role || null;
    setCustomer(nextCustomer);
    setToken(nextToken);
    setRole(resolvedRole);
    localStorage.setItem(
      'swiftparcel_auth',
      JSON.stringify({ customer: nextCustomer, token: nextToken, role: resolvedRole })
    );
  };

  const logout = () => {
    setCustomer(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('swiftparcel_auth');
  };

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
