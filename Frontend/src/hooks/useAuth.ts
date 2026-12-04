import { useState } from 'react';
import { UserProfile } from '../interfaces';

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>({
    name: 'Laura García',
    email: 'laura@empresa.com',
    role: 'Analista',
  });

  const logout = () => setUser(null);

  return { user, setUser, logout };
}