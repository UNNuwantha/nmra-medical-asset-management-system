import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user,setUser] = useState(null), [loading,setLoading] = useState(true);
  useEffect(() => { if (localStorage.getItem('nmra_token')) api('/auth/me').then(r=>setUser(r.user)).catch(()=>localStorage.removeItem('nmra_token')).finally(()=>setLoading(false)); else setLoading(false); }, []);
  async function login(email,password) { const r = await api('/auth/login',{method:'POST',body:JSON.stringify({email,password})}); localStorage.setItem('nmra_token',r.token); setUser(r.user); }
  function logout() { localStorage.removeItem('nmra_token'); setUser(null); }
  return <AuthContext.Provider value={{user,loading,login,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
