/**
 * Centralized Configuration
 * All hardcoded values and environment variables
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3
};

// Blockchain Configuration
export const BLOCKCHAIN_CONFIG = {
  CONTRACT_ADDRESS: import.meta.env.VITE_CONTRACT_ADDRESS || '',
  RPC_URL: import.meta.env.VITE_RPC_URL || 'http://127.0.0.1:8545',
  CHAIN_ID: 31337, // Hardhat local network
  EXPLORER_URL: 'https://sepolia.etherscan.io'
};

// App Configuration
export const APP_CONFIG = {
  NAME: 'KrishiChain',
  VERSION: '1.0.0',
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  SUPPORTED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  DEFAULT_PAGINATION_LIMIT: 20,
  MAX_PAGINATION_LIMIT: 100
};

// Map Configuration
export const MAP_CONFIG = {
  DEFAULT_CENTER: [20.5937, 78.9629], // India center
  DEFAULT_ZOOM: 5,
  TILE_URL: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
};

// User Roles
export const USER_ROLES = {
  FARMER: 'farmer',
  TRADER: 'trader',
  RETAILER: 'retailer',
  CONSUMER: 'consumer'
};

// Crop Types
export const CROP_TYPES = [
  'Wheat',
  'Rice',
  'Tomato',
  'Potato',
  'Onion',
  'Apple',
  'Mango',
  'Banana',
  'Other'
];

// Quality Grades
export const QUALITY_GRADES = [
  { value: 1, label: 'Poor' },
  { value: 2, label: 'Fair' },
  { value: 3, label: 'Good' },
  { value: 4, label: 'Very Good' },
  { value: 5, label: 'Excellent' }
];

// Transport Types
export const TRANSPORT_TYPES = [
  { value: 'truck', label: 'Truck', icon: '🚛' },
  { value: 'tempo', label: 'Tempo', icon: '🚐' },
  { value: 'tractor', label: 'Tractor', icon: '🚜' },
  { value: 'bicycle', label: 'Bicycle', icon: '🚲' },
  { value: 'walking', label: 'Walking', icon: '🚶' }
];

// Storage Conditions
export const STORAGE_CONDITIONS = [
  { value: 'normal', label: 'Normal' },
  { value: 'cold', label: 'Cold Storage' },
  { value: 'refrigerated', label: 'Refrigerated' }
];

export default {
  API_CONFIG,
  BLOCKCHAIN_CONFIG,
  APP_CONFIG,
  MAP_CONFIG,
  USER_ROLES,
  CROP_TYPES,
  QUALITY_GRADES,
  TRANSPORT_TYPES,
  STORAGE_CONDITIONS
};
