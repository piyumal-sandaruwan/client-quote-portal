import { createContext } from 'react';
import type { AdminUser } from '../types/api';

export interface AuthValue {
  user: AdminUser | null;
  loading: boolean;
  refresh: () => Promise<AdminUser | null>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthValue | null>(null);
