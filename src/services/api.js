import axios from 'axios';
import toast from 'react-hot-toast';

const BASE_URL = 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post(`${BASE_URL}/token/refresh/`, {
          refresh: refreshToken,
        });

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (username, password) => {
    try {
      const response = await api.post('/token/', { username, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  register: async (username, email, password) => {
    try {
      const response = await api.post('/users/register/', {
        username,
        email,
        password,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  logout: async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        await api.post('/auth/logout/', { refresh: refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    }
  },
};

// Devices API
export const devicesAPI = {
  getDevices: async () => {
    try {
      const response = await api.get('/devices/');
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch devices');
      throw error.response?.data || error.message;
    }
  },

  createDevice: async (name, deviceType) => {
    try {
      const response = await api.post('/devices/', {
        name,
        device_type: deviceType,
      });
      toast.success('Device added successfully!');
      return response.data;
    } catch (error) {
      toast.error('Failed to create device');
      throw error.response?.data || error.message;
    }
  },

  toggleDevice: async (deviceId) => {
    try {
      const response = await api.post(`/devices/${deviceId}/toggle/`);
      toast.success('Device toggled successfully!');
      return response.data;
    } catch (error) {
      toast.error('Failed to toggle device');
      throw error.response?.data || error.message;
    }
  },

  setBrightness: async (deviceId, brightness) => {
    try {
      const response = await api.post(`/devices/${deviceId}/set-brightness/`, {
        brightness,
      });
      return response.data;
    } catch (error) {
      toast.error('Failed to set brightness');
      throw error.response?.data || error.message;
    }
  },

  getSensorData: async (deviceId) => {
    try {
      const response = await api.get(`/sensor-readings/?sensor__device__id=${deviceId}`);
      return response.data;
    } catch (error) {
      toast.error('Failed to fetch sensor data');
      throw error.response?.data || error.message;
    }
  },
};

export default api;