import axios from 'axios';

// Create a configured axios instance
const api = axios.create({
  baseURL: 'http://localhost:8000', // Your backend URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// 2. Add the Request Interceptor (The fix)
api.interceptors.request.use(
  (config) => {
    // Check local storage for the token
    const token = localStorage.getItem('token'); 
    
    // If token exists, attach it to the header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;