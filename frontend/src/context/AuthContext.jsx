/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react';

import {
  AUTH_STORAGE_KEYS,
  getFriendlyErrorMessage,
  login as loginRequest,
  signup as signupRequest,
} from '../services/api';

const AuthContext = createContext(null);

const isBrowser = () => typeof window !== 'undefined' && Boolean(window.localStorage);

const safeJsonParse = (value, fallback = null) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const readStoredAuth = () => {
  if (!isBrowser()) {
    return {
      token: '',
      user: null,
    };
  }

  return {
    token: window.localStorage.getItem(AUTH_STORAGE_KEYS.token) || '',
    user: safeJsonParse(window.localStorage.getItem(AUTH_STORAGE_KEYS.user), null),
  };
};

const storeAuth = (token, user) => {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEYS.token, token);
  window.localStorage.setItem(AUTH_STORAGE_KEYS.user, JSON.stringify(user));
};

const clearStoredAuth = () => {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEYS.token);
  window.localStorage.removeItem(AUTH_STORAGE_KEYS.user);
};

const normalizeUser = (payload, fallbackEmail = '') => ({
  _id: payload?._id || payload?.id || '',
  username: payload?.username || payload?.name || fallbackEmail.split('@')[0] || '',
  email: payload?.email || fallbackEmail || '',
});

const parseAuthResponse = (data, fallbackEmail = '') => {
  const token = data?.token || data?.accessToken || data?.data?.token || data?.data?.accessToken || '';
  const userPayload = data?.user || data?.data?.user || data?.profile || data?.data?.profile || {};

  return {
    token,
    user: normalizeUser(userPayload, fallbackEmail),
  };
};

export const AuthProvider = ({ children }) => {
  const initialAuth = readStoredAuth();
  const [user, setUser] = useState(initialAuth.user);
  const [token, setToken] = useState(initialAuth.token);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const persistAuth = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    storeAuth(nextToken, nextUser);
  };

  const clearError = () => setError('');

  const runAuthRequest = async (requestFn, payload) => {
    setLoading(true);
    setError('');

    try {
      const response = await requestFn(payload);
      const { token: nextToken, user: nextUser } = parseAuthResponse(response, payload.email);

      if (!nextToken) {
        throw new Error('Authentication succeeded, but no token was returned by the server.');
      }

      persistAuth(nextToken, nextUser);
      return {
        token: nextToken,
        user: nextUser,
      };
    } catch (caughtError) {
      const message = getFriendlyErrorMessage(caughtError, 'Authentication failed.');
      setError(message);
      throw new Error(message, { cause: caughtError });
    } finally {
      setLoading(false);
    }
  };

  const login = (payload) => runAuthRequest(loginRequest, payload);

  const signup = (payload) => runAuthRequest(signupRequest, payload);

  const logout = () => {
    setUser(null);
    setToken('');
    setError('');
    clearStoredAuth();
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token),
    loading,
    error,
    clearError,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
