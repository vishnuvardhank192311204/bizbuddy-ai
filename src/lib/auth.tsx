'use client';

import { onAuthChange } from '@/services/authService';
import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { User } from 'firebase/auth';

export type AuthUser = User;

type AuthContextType = {
  authUser: AuthUser | null;
  isLoading: boolean;
};

const AuthContext = createContext<AuthContextType>({
  authUser: null,
  isLoading: true,
});

export const useAuth = () => useContext(AuthContext);

export function AuthUserProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setAuthUser(user);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ authUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}
