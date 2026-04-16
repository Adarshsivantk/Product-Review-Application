import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your computer's IP on the phone hotspot network
const BASE_URL = 'http://10.23.143.145:3001';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;