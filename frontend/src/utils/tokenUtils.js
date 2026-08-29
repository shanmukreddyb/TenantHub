// Token / auth persistence — localStorage only
const TOKEN_KEY = 'tenanthub_token';
const USER_KEY  = 'tenanthub_user';

export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

export const setUser = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user));
export const getUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};
export const removeUser = () => localStorage.removeItem(USER_KEY);

export const clearAuth = () => { removeToken(); removeUser(); };

export const isAuthenticated = () => !!getToken();
