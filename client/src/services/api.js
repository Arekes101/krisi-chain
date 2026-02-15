/**
 * API Service - Handles all HTTP requests to the backend
 */
import axios from 'axios';
import { API_CONFIG } from '../config';

// Create axios instance
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: API_CONFIG.TIMEOUT,
  withCredentials: true // Enable httpOnly cookies
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle different error types
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      
      if (status === 401) {
        // Token expired or invalid
        localStorage.removeItem('user');
        window.location.href = '/login';
      } else if (status === 429) {
        // Rate limit exceeded
        console.error('Rate limit exceeded. Please try again later.');
      } else if (status >= 500) {
        // Server error
        console.error('Server error:', data?.message || 'Internal server error');
      }
      
      // Format error for better handling
      const customError = new Error(data?.message || 'An error occurred');
      customError.response = error.response;
      customError.status = status;
      return Promise.reject(customError);
    } else if (error.request) {
      // Request made but no response received
      const networkError = new Error('Network error. Please check your connection.');
      networkError.request = error.request;
      return Promise.reject(networkError);
    }
    
    // Something else happened
    return Promise.reject(error);
  }
);

// User API
export const userAPI = {
  register: (data) => api.post('/user/register', data),
  login: (data) => api.post('/user/login', data),
  logout: () => api.post('/user/logout'),
  getCurrentUser: () => api.get('/user/me'),
  getUser: (id) => api.get(`/user/${id}`),
  getByRole: (role) => api.get(`/user/role/${role}`),
  getAllUsers: () => api.get('/user/all')
};

// Batch API
export const batchAPI = {
  create: (data) => api.post('/batch/create', data),
  uploadImage: (formData) => api.post('/batch/upload-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  search: (params) => api.get('/batch/search', { params }),
  getById: (id) => api.get(`/batch/${id}`),
  getHistory: (id) => api.get(`/batch/${id}/history`),
  getFarmerBatches: (farmerId) => api.get(`/batch/farmer/${farmerId}`),
  getOwnedBatches: (userId) => api.get(`/batch/owner/${userId}`)
};

// Transaction API
export const transactionAPI = {
  add: (data) => api.post('/transaction/add', data),
  // New request-based transaction flow
  createRequest: (data) => api.post('/transaction/request', data),
  getSellerRequests: (sellerId) => api.get(`/transaction/requests/seller/${sellerId}`),
  getBuyerRequests: (buyerId) => api.get(`/transaction/requests/buyer/${buyerId}`),
  respondToRequest: (data) => api.post('/transaction/respond', data),
  getUserTransactions: (userId, role) => api.get(`/transaction/user/${userId}?role=${role || ''}`)
};

// QR Code API
export const qrAPI = {
  generate: (data) => api.post('/qr/generate', data),
  getByBatch: (batchId) => api.get(`/qr/${batchId}`)
};

// Health check
export const healthCheck = () => api.get('/health');

export default api;
