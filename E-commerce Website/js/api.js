// API Service for LUX WEAR

const API_URL = 'http://localhost:5000/api';

// Helper function for making API requests
async function apiRequest(endpoint, method = 'GET', data = null, token = null) {
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['x-auth-token'] = token;
  }
  
  const config = {
    method,
    headers
  };
  
  if (data) {
    config.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const responseData = await response.json();
    
    if (!response.ok) {
      throw new Error(responseData.msg || 'Something went wrong');
    }
    
    return responseData;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Auth functions
const auth = {
  register: async (userData) => {
    return await apiRequest('/users/register', 'POST', userData);
  },
  
  login: async (credentials) => {
    const data = await apiRequest('/users/login', 'POST', credentials);
    if (data.token) {
      localStorage.setItem('token', data.token);
    }
    return data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
  },
  
  getProfile: async () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    try {
      return await apiRequest('/users/profile', 'GET', null, token);
    } catch (error) {
      localStorage.removeItem('token');
      return null;
    }
  },
  
  toggleWishlist: async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Not authenticated');
    
    return await apiRequest('/users/wishlist', 'PUT', { productId }, token);
  }
};

// Product functions
const products = {
  getAll: async (params = {}) => {
    const queryParams = new URLSearchParams();
    
    if (params.category) queryParams.append('category', params.category);
    if (params.search) queryParams.append('search', params.search);
    if (params.sort) queryParams.append('sort', params.sort);
    
    const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return await apiRequest(`/products${queryString}`);
  },
  
  getById: async (id) => {
    return await apiRequest(`/products/${id}`);
  }
};

// Add these cart functions to your existing API.js file

// Cart functions
const cart = {
  getCart: async () => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication required');
    
    return await apiRequest('/cart', 'GET', null, token);
  },
  
  addToCart: async (productId, quantity = 1, size = null, color = null) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication required');
    
    return await apiRequest('/cart', 'POST', {
      productId,
      quantity,
      size,
      color
    }, token);
  },
  
  updateQuantity: async (productId, change) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication required');
    
    return await apiRequest('/cart/quantity', 'PUT', {
      productId,
      change
    }, token);
  },
  
  removeItem: async (productId) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication required');
    
    return await apiRequest(`/cart/${productId}`, 'DELETE', null, token);
  },
  
  clearCart: async () => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication required');
    
    return await apiRequest('/cart', 'DELETE', null, token);
  }
};

// Add cart to the API object
 API = {
  auth,
  products,
  cart
  // Add other API modules as needed
};

// Order functions
const orders = {
  create: async (orderData) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Not authenticated');
    
    return await apiRequest('/orders', 'POST', orderData, token);
  },
  
  getMyOrders: async () => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Not authenticated');
    
    return await apiRequest('/orders/myorders', 'GET', null, token);
  },
  
  getById: async (id) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Not authenticated');
    
    return await apiRequest(`/orders/${id}`, 'GET', null, token);
  },
  
  pay: async (id, paymentResult) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Not authenticated');
    
    return await apiRequest(`/orders/${id}/pay`, 'PUT', paymentResult, token);
  }
};

// Export all API functions
const API = {
  auth,
  products,
  cart,
  orders
};

window.API = API; // Make API available globally