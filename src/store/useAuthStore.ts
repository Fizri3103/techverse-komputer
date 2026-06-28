import { create } from 'zustand';
import { User } from '../types';

interface AuthState {
  currentUser: User | null;
  gasUrl: string;
  setCurrentUser: (user: User | null) => void;
  setGasUrl: (url: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Try to load initial state from localStorage
  const savedUser = localStorage.getItem('techverse_user');
  const savedUrl = localStorage.getItem('techverse_gas_url');
  
  // Try to fallback to env variable if no local storage URL is saved
  const initialUrl = savedUrl || (import.meta as any).env.VITE_GAS_API_URL || '';

  let parsedUser: User | null = null;
  if (savedUser) {
    try {
      parsedUser = JSON.parse(savedUser);
    } catch (e) {
      console.error('Error parsing saved user', e);
    }
  }

  return {
    currentUser: parsedUser,
    gasUrl: initialUrl,
    setCurrentUser: (user) => {
      set({ currentUser: user });
      if (user) {
        localStorage.setItem('techverse_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('techverse_user');
      }
    },
    setGasUrl: (url) => {
      const trimmedUrl = url.trim();
      set({ gasUrl: trimmedUrl });
      localStorage.setItem('techverse_gas_url', trimmedUrl);
    },
    logout: () => {
      set({ currentUser: null });
      localStorage.removeItem('techverse_user');
    }
  };
});
