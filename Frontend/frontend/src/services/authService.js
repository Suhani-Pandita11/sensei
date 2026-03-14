import api from './api';

// Matches the @router.post("/login") in your auth.py
export const loginUser = async (credentials) => {
  // credentials = { email: "...", password: "..." }
  const response = await api.post('/auth/login', credentials);
  
  // Your backend returns: { access_token, token_type, name, mode, streak, xp, ... }
  if (response.data.access_token) {
    localStorage.setItem('token', response.data.access_token);
    localStorage.setItem('user', JSON.stringify(response.data)); // Optional: Cache user info
  }
  
  return response.data;
};

// Matches the @router.post("/register") in your auth.py
export const registerUser = async (userData) => {
  // userData must match UserCreate schema: { name: "...", email: "...", password: "..." }
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getCurrentUser = () => {
  return JSON.parse(localStorage.getItem('user'));
};