import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AuthUser, authService } from '../services/api';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string, remember: boolean) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authService.me()
      .then(({ data }) => setUser(data))
      .catch((requestError: unknown) => {
        if (typeof requestError === 'object' && requestError !== null && 'response' in requestError) {
          const response = requestError.response;
          if (typeof response === 'object' && response !== null && 'status' in response && response.status === 401) {
            return;
          }
        }
        setError('No se pudo validar la sesión. Comprueba que el servidor esté disponible e inténtalo de nuevo.');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string, remember: boolean) => {
    const { data } = await authService.login(email, password, remember);
    setUser(data.user);
    setError(null);
  };

  const register = async (fullName: string, email: string, password: string) => {
    const { data } = await authService.register(fullName, email, password);
    setUser(data.user);
    setError(null);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return context;
}