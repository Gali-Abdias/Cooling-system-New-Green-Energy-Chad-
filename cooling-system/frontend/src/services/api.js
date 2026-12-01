
import axios from 'axios';
import { Capacitor } from '@capacitor/core';

const baseURL = Capacitor.isNativePlatform()
    ? 'http://10.0.2.2:8080/api'
    : 'http://localhost:8080/api';

const api = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const auth = {
    login: (credentials) => api.post('/auth/login', credentials),
    signup: (userData) => api.post('/auth/signup', userData),
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
    resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

export const users = {
    update: (id, userData) => api.put(`/users/${id}`, userData),
};

export default api;
