import axios from 'axios';
import { auth } from './firebase';

const API_BASE = 'http://127.0.0.1:5000';
export { API_BASE };

const api = axios.create({ baseURL: API_BASE });

// Attach Firebase JWT to every request
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
