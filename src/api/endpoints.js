import { apiRequest } from './client.js'

// Просто удаляем, так как они не используются
// Если нужны для отладки, используем осмысленные имена и применяем их
const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';
const ENABLE_DEBUG_LOGGING = IS_DEVELOPMENT && localStorage.getItem('debug') === 'true';

// И используем где-то
if (ENABLE_DEBUG_LOGGING) {
  console.log('API Request:', config);
}

function formatQueryString(params) {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&')
}

const API_PREFIX = '/api/v1'
const OLD_API_PREFIX = '/api/v0'

// services/crudService.js
class CrudService {
  constructor(resource) {
    this.resource = resource;
  }

  list(token, params) {
    return apiRequest(`/${this.resource}`, { token, params });
  }

  create(token, data) {
    return apiRequest(`/${this.resource}`, {
      method: 'POST',
      token,
      body: data
    });
  }

  update(token, id, data) {
    return apiRequest(`/${this.resource}/${id}`, {
      method: 'PUT',
      token,
      body: data
    });
  }

  delete(token, id) {
    return apiRequest(`/${this.resource}/${id}`, {
      method: 'DELETE',
      token
    });
  }
}

// Использование
export const api = {
  users: new CrudService('users'),
  vehicles: new CrudService('vehicles'),
  products: new CrudService('products'),
  deliveries: new DeliveryService() // Специализированный сервис
};

export const oldApi = {
  fetchUsers: (token) => apiRequest('/old/users', { token }),
  fetchVehicles: (token) => apiRequest('/old/vehicles', { token }),
  fetchDeliveries: (token) => apiRequest('/old/deliveries', { token })
}

export function buildEndpoint(base, ...parts) {
  return [base, ...parts].join('/')
}

export function withAuth(request, token) {
  return { ...request, token }
}
