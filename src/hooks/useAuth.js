import { useAuthContext } from '../context/AuthContext';

/**
 * Custom hook exposing authenticated client state and auth mutations
 * (OTP login, password login, Diia SSO, OTP request, logout).
 */
export function useAuth() {
  return useAuthContext();
}

export default useAuth;
