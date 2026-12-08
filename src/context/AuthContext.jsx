import React, { createContext, useContext, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/services';
import {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  setStoredSession,
} from '../api/axiosClient';
import { ORDER_QUERY_KEYS } from '../hooks/useOrders';

const AuthContext = createContext(null);

export const AUTH_QUERY_KEY = ['auth', 'me'];

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(() => getStoredToken());
  const [cachedUser, setCachedUser] = useState(() => getStoredUser());

  const sessionQuery = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: authApi.getCurrentUser,
    enabled: Boolean(token),
    initialData: cachedUser || undefined,
    retry: false,
    staleTime: 1000 * 60 * 10,
  });

  const handleAuthSuccess = ({ user, token: newToken }, remember = true) => {
    setStoredSession(newToken, user, remember);
    setToken(newToken);
    setCachedUser(user);
    queryClient.setQueryData(AUTH_QUERY_KEY, user);
    queryClient.invalidateQueries({ queryKey: ORDER_QUERY_KEYS.all });
  };

  const loginMutation = useMutation({
    mutationFn: ({ method, identifier, secret }) => authApi.login({ method, identifier, secret }),
    onSuccess: (data, variables) => {
      handleAuthSuccess(data, variables.remember ?? true);
    },
  });

  const registerMutation = useMutation({
    mutationFn: payload => authApi.register(payload),
    onSuccess: data => {
      handleAuthSuccess(data, true);
    },
  });

  const diiaMutation = useMutation({
    mutationFn: authApi.loginWithDiia,
    onSuccess: data => {
      handleAuthSuccess(data, true);
    },
  });

  const otpMutation = useMutation({
    mutationFn: authApi.requestOtp,
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      clearStoredSession();
      setToken(null);
      setCachedUser(null);
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.removeQueries({ queryKey: ORDER_QUERY_KEYS.all });
    },
  });

  const user = token ? sessionQuery.data || cachedUser : null;

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isCheckingSession: Boolean(token) && sessionQuery.isLoading,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    resetLoginError: loginMutation.reset,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    resetRegisterError: registerMutation.reset,
    loginWithDiia: diiaMutation.mutateAsync,
    isDiiaLoading: diiaMutation.isPending,
    diiaError: diiaMutation.error,
    requestOtp: otpMutation.mutateAsync,
    isRequestingOtp: otpMutation.isPending,
    otpResult: otpMutation.data,
    otpError: otpMutation.error,
    logout: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth має використовуватися всередині AuthProvider');
  }
  return ctx;
}
